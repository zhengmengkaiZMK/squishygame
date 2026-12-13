import { createHmac } from 'node:crypto';
import { describe, it, expect, vi } from 'vitest';
import { handleAdvent } from '@/squishy/advent.server';
import { cents, rareCents, rares } from '@/squishy/catalog';

const { prepare, bind, run } = vi.hoisted(() => ({
  prepare: vi.fn(),
  bind: vi.fn(),
  run: vi.fn(),
}));
vi.mock('cloudflare:workers', () => ({ env: { DB: { prepare } } }));
vi.mock('@/env/server', () => ({
  serverEnv: {
    STRIPE_SECRET_KEY: 'sk_test_stub',
    STRIPE_WEBHOOK_SECRET: 'whsec_local',
  },
}));

function event(type: string, amount = cents, secret = 'whsec_local') {
  const body = JSON.stringify({
    type: 'checkout.session.' + type,
    data: {
      object: {
        id: 'cs_123',
        metadata: { product: 'squishy-gift' },
        payment_status: 'paid',
        amount_total: amount,
        currency: 'usd',
      },
    },
  });
  const t = Math.floor(Date.now() / 1000);
  const sig = createHmac('sha256', secret)
    .update(t + '.' + body)
    .digest('hex');
  prepare.mockReturnValue({ bind });
  bind.mockReturnValue({ run });
  run.mockResolvedValue({ meta: { changes: 1 } });
  return handleAdvent(
    new Request('https://example.test/api/advent?webhook', {
      method: 'POST',
      body,
      headers: { 'stripe-signature': 't=' + t + ',v1=' + sig },
    })
  );
}
describe('Advent checkout webhook', () => {
  it('validates signatures and totals before touching reservations', async () => {
    expect((await event('completed', cents, 'wrong')).status).toBe(400);
    await event('completed', 1);
    expect(prepare).not.toHaveBeenCalled();
  });
  it('marks the reserved session paid and accepts duplicate deliveries', async () => {
    for (let i = 0; i < 2; i++)
      expect((await event('completed')).ok).toBe(true);
    expect(bind).toHaveBeenCalledWith('cs_123', cents);
    expect(prepare).toHaveBeenCalledWith(
      expect.stringContaining('SET paid=1 WHERE purchase=?')
    );
  });
  it('requires the signed total to match the price stored on that order', async () => {
    run.mockResolvedValueOnce({ meta: { changes: 0 } });
    expect((await event('completed', cents)).status).toBe(503);
    expect(prepare).toHaveBeenLastCalledWith(
      expect.stringContaining('purchase=? AND price_cents=?')
    );
    expect(bind).toHaveBeenLastCalledWith('cs_123', 199);
    expect((await event('completed', rareCents)).ok).toBe(true);
    expect(bind).toHaveBeenLastCalledWith('cs_123', 990);
  });
  it('releases an expired checkout only if unpaid', async () => {
    expect((await event('expired')).ok).toBe(true);
    expect(prepare).toHaveBeenCalledWith(
      expect.stringContaining('purchase=? AND paid=0')
    );
  });
});

describe('Advent pricing', () => {
  it.each([
    ...rares.map((t) => ({ toy: t.id, expected: 990 })),
    { toy: 'berry', expected: 199 },
  ])('prices $toy on the server and reserves it unpaid', async ({
    toy,
    expected,
  }) => {
    const id = crypto.randomUUID();
    const first = vi
      .fn()
      .mockResolvedValueOnce({
        name: 'Max',
        starts: Date.now(),
        door_count: 12,
      })
      .mockResolvedValueOnce(null);
    prepare.mockReturnValue({ bind });
    bind.mockReturnValue({ first, run });
    run.mockResolvedValue({ meta: { changes: 1 } });
    const fetchStub = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 'cs_test',
          url: 'https://checkout.stripe.com/test',
        }),
        { headers: { 'Content-Type': 'application/json' } }
      )
    );
    try {
      const res = await handleAdvent(
        new Request('https://example.test/api/advent', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Origin: 'https://example.test',
          },
          body: JSON.stringify({
            action: 'send',
            id,
            door: 1,
            toy,
            name: 'Sam',
            note: '',
            amount: 1,
            paid: 1,
          }),
        })
      );
      expect(res.ok).toBe(true);
      const [target, init] = fetchStub.mock.calls[0];
      const form = new URLSearchParams(
        target instanceof Request ? await target.text() : String(init?.body)
      );
      expect(form.get('line_items[0][price_data][unit_amount]')).toBe(
        String(expected)
      );
      expect(form.get('line_items[0][price_data][currency]')).toBe('usd');
      expect(bind).toHaveBeenLastCalledWith(
        id,
        1,
        toy,
        'Sam',
        '',
        'cs_test',
        0,
        expected
      );
    } finally {
      fetchStub.mockRestore();
    }
  });
});
