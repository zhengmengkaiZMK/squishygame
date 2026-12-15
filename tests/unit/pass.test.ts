import { createHmac, randomUUID } from 'node:crypto';
import { beforeEach, describe, it, expect, vi } from 'vitest';
import { handlePass } from '@/squishy/pass.server';
import { handleAdvent } from '@/squishy/advent.server';
import { freeToys, needsPass, passToys, rares } from '@/squishy/catalog';
import { codes } from '@/squishy/language';

const { db, create, first, run, bind } = vi.hoisted(() => ({
  db: { prepare: vi.fn(), batch: vi.fn() },
  create: vi.fn(),
  first: vi.fn(),
  run: vi.fn(),
  bind: vi.fn(),
}));
vi.mock('cloudflare:workers', () => ({ env: { DB: db } }));
vi.mock('@/env/server', () => ({
  serverEnv: {
    BETTER_AUTH_SECRET: 'test-secret',
    STRIPE_SECRET_KEY: 'sk_test_stub',
    STRIPE_WEBHOOK_SECRET: 'whsec_local',
  },
}));
vi.mock('@/auth/auth', () => ({
  auth: { api: { getSession: async () => null } },
}));
vi.mock('@/squishy/draw-payment.server', async (importActual) => {
  const actual =
    await importActual<typeof import('@/squishy/draw-payment.server')>();
  return {
    ...actual,
    stripeClient: () => {
      const stripe = actual.stripeClient()!;
      stripe.checkout.sessions.create = create;
      return stripe;
    },
  };
});
const origin = 'https://example.test';
const request = (data: object) =>
  handlePass(
    new Request(origin + '/api/pass', {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify(data),
    })
  );
const id = randomUUID();
const session = {
  id: 'cs_test',
  mode: 'payment',
  payment_intent: 'pi_test',
  payment_status: 'paid',
  currency: 'usd',
  amount_total: 499,
  metadata: { product: 'squishy-regular-pass' },
  client_reference_id: id,
  customer_details: { email: 'E2E-Buyer@example.test' },
};
function notify(
  data: object,
  type = 'checkout.session.completed',
  key = 'whsec_local'
) {
  const body = JSON.stringify({ type, data: { object: data } });
  const t = Math.floor(Date.now() / 1000);
  const sig = createHmac('sha256', key)
    .update(t + '.' + body)
    .digest('hex');
  return handleAdvent(
    new Request(origin + '/api/advent?webhook', {
      method: 'POST',
      body,
      headers: { 'stripe-signature': 't=' + t + ',v1=' + sig },
    })
  );
}
beforeEach(() => {
  db.prepare.mockReturnValue({ bind });
  bind.mockReturnValue({ first, run });
  db.batch.mockResolvedValue([{}, { results: [{ attempts: 1 }] }]);
  first.mockResolvedValue({ purchase: 'cs_test' });
  create.mockResolvedValue({
    id: 'cs_test',
    url: 'https://checkout.stripe.com/test',
  });
});
describe('regular collection', () => {
  it('separates free, pass and rare toys', () => {
    expect(freeToys.map((t) => t.id)).toEqual(['dumpling', 'berry', 'cat']);
    expect(passToys.every(needsPass)).toBe(true);
    expect([...rares, ...freeToys].some(needsPass)).toBe(false);
  });
  it.each(
    codes
  )('creates a localized one-time guest checkout (%s)', async (locale) => {
    const res = await request({
      action: 'checkout',
      locale,
      id,
      toy: 'soap',
      amount: 1,
    });
    expect(res.headers.get('Set-Cookie')).toMatch(
      /__Host-sq_pass=.*HttpOnly.*Secure/
    );
    expect(await res.json()).toEqual({
      url: 'https://checkout.stripe.com/test',
    });
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: 'payment',
        locale,
        client_reference_id: id,
        metadata: session.metadata,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: 'usd',
              unit_amount: 499,
              product_data: expect.any(Object),
            },
          },
        ],
        success_url: expect.stringContaining(
          (locale === 'en' ? '' : '/' + locale) + '/#pass?toy=soap&order=' + id
        ),
      }),
      expect.objectContaining({ idempotencyKey: expect.stringContaining(id) })
    );
    expect(bind).toHaveBeenCalledWith(
      'cs_test',
      id,
      expect.any(String),
      null,
      499
    );
  });
  it('limits email guesses before looking up a purchase', async () => {
    db.batch.mockResolvedValueOnce([{}, { results: [{ attempts: 7 }] }]);
    expect(
      (await request({ action: 'restore', email: 'e2e-user@example.test' }))
        .status
    ).toBe(429);
    expect(first).not.toHaveBeenCalled();
  });
  it('settles matching signed checkouts with a normalized HMAC and revokes full refunds', async () => {
    const hash = createHmac('sha256', 'test-secret')
      .update('pass:email:e2e-buyer@example.test')
      .digest('base64');
    expect((await notify(session)).ok).toBe(true);
    expect(bind).toHaveBeenCalledWith(hash, 'pi_test', 'cs_test', id, 499);
    expect(
      (await notify({ ...session, refunded: true }, 'charge.refunded')).ok
    ).toBe(true);
    expect(bind).toHaveBeenLastCalledWith('pi_test');
    expect(db.prepare).toHaveBeenLastCalledWith(
      expect.stringContaining("state='refunded'")
    );
  });
  it('rejects invalid signatures, unpaid, incorrect amounts or currencies and unknown orders', async () => {
    expect((await notify(session, undefined, 'wrong')).ok).toBe(false);
    for (const diff of [
      { amount_total: 1 },
      { currency: 'eur' },
      { payment_status: 'unpaid' },
      { customer_details: null },
    ])
      expect((await notify({ ...session, ...diff })).ok).toBe(false);
    expect(db.prepare).not.toHaveBeenCalled();
    first.mockResolvedValueOnce(null);
    expect((await notify(session)).ok).toBe(false);
  });
});
