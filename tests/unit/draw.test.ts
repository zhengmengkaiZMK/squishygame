import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { ranked, themes, odds, prizeAt, ticketCount } from '@/squishy/rarity';
import { priceOf } from '@/squishy/catalog';
import { handleDraw } from '@/squishy/draw.server';
import { handleAdvent } from '@/squishy/advent.server';

const mocks = vi.hoisted(() => ({
  db: {} as Record<string, unknown>,
  user: null as string | null,
}));
vi.mock('cloudflare:workers', () => ({ env: { DB: mocks.db } }));
vi.mock('@/auth/auth', () => ({
  auth: {
    api: {
      getSession: async () =>
        mocks.user ? { user: { id: mocks.user } } : null,
    },
  },
}));
vi.mock('@/env/server', () => ({
  serverEnv: {
    BETTER_AUTH_SECRET: 'mock-signing-key',
    STRIPE_SECRET_KEY: 'sk_test_local',
    STRIPE_WEBHOOK_SECRET: 'whsec_packs',
  },
}));
let sql: DatabaseSync;
let cookie = '';
beforeEach(() => {
  sql = new DatabaseSync(':memory:');
  sql.exec(
    "CREATE TABLE user(id TEXT PRIMARY KEY); INSERT INTO user VALUES('alice'),('bob');"
  );
  sql.exec(readFileSync('src/db/migrations/0012_rare_draw.sql', 'utf8'));
  mocks.db.prepare = (query: string) => ({
    bind: (...args: (number | string | null)[]) => {
      const stmt = sql.prepare(query);
      return {
        run: () => stmt.run(...args),
        first: () => stmt.get(...args) ?? null,
        all: () => ({ results: stmt.all(...args) }),
      };
    },
  });
  mocks.db.batch = (list: { all: () => unknown }[]) =>
    list.map((item) => item.all());
  mocks.user = null;
  cookie = '';
});
afterEach(() => sql.close());
const origin = 'https://example.test';
async function request(data: object) {
  const r = await handleDraw(
    new Request(origin + '/api/draw', {
      method: 'POST',
      headers: { origin, cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
  );
  const token = r.headers.get('set-cookie');
  if (token) cookie = token.split(';')[0];
  return r;
}
const status = async () => (await request({ action: 'status' })).json();
const pick = async (free = true, box = 0, id = crypto.randomUUID()) =>
  (await request({ action: 'pick', free, box, id })).json();
function event(
  overrides: Record<string, unknown> = {},
  expired = false,
  secret = 'whsec_packs'
) {
  const object = {
    id: 'cs_draw',
    client_reference_id: 'alice',
    metadata: { product: 'squishy-draw-pack', quantity: '5' },
    mode: 'payment',
    payment_status: 'paid',
    amount_total: 990,
    currency: 'usd',
    ...overrides,
  };
  const body = JSON.stringify({
    type: expired ? 'checkout.session.expired' : 'checkout.session.completed',
    data: { object },
  });
  const t = Math.floor(Date.now() / 1000);
  const sig = createHmac('sha256', secret)
    .update(t + '.' + body)
    .digest('hex');
  return handleAdvent(
    new Request(origin + '/api/advent?webhook', {
      method: 'POST',
      headers: { 'stripe-signature': 't=' + t + ',v1=' + sig },
      body,
    })
  );
}
it('ranks every collectible by the actual chance per eligible pick, including misses', () => {
  const counts: Record<string, number> = {};
  expect(themes.map((t) => t.wrap)).toEqual(['steamer', 'chest', 'christmas']);
  for (const { wrap } of themes) {
    expect(ticketCount(wrap)).toBe(1000);
    expect(() => prizeAt(wrap, -1)).toThrow();
    expect(() => prizeAt(wrap, 1000)).toThrow();
    for (let ticket = 0; ticket < 1000; ticket++) {
      const toy = prizeAt(wrap, ticket);
      expect(toy.wrap).toBe(wrap);
      counts[toy.id] = (counts[toy.id] ?? 0) + 1;
    }
  }
  expect(ranked.map((t) => [t.id, counts[t.id], odds(t), priceOf(t)])).toEqual([
    ['eclipse', 3, '0.10%', 990],
    ['noel', 15, '0.50%', 990],
    ['aurora', 60, '2.00%', 990],
    ['sakura', 150, '5.00%', 990],
    ['holly', 235, '7.83%', 990],
    ['nova', 750, '25.00%', 990],
    ['royal', 847, '28.23%', 990],
    ['prism', 940, '31.33%', 990],
  ]);
});
it.each([
  ['steamer', 847, 'eclipse'],
  ['steamer', 850, 'sakura'],
  ['christmas', 750, 'noel'],
  ['christmas', 765, 'holly'],
  ['chest', 999, 'aurora'],
] as const)('awards a winning %s ticket %i to the collection as %s only once', async (wrap, ticket, prize) => {
  mocks.user = 'alice';
  await status();
  const values = [1, ticket, 0, 0];
  vi.spyOn(crypto, 'getRandomValues').mockImplementation((a) => {
    (a as Uint32Array).fill(values.shift() ?? 0);
    return a;
  });
  const args = {
    action: 'pick',
    id: crypto.randomUUID(),
    wrap,
    box: 1,
    free: true,
    prize: 'royal',
  };
  for (const box of [1, 0]) {
    const result = await (await request({ ...args, box })).json();
    expect(result.outcome).toEqual({ box: 1, prize });
    expect(result.wallet.collection).toEqual([prize]);
  }
});
for (const [wrap, toy] of Object.entries({
  steamer: 'royal',
  christmas: 'nova',
  chest: 'prism',
})) {
  for (const box of [0, 1, 2])
    for (const winner of [0, 1, 2]) {
      it(`${wrap} offers ${toy} in slot ${box} when winner is ${winner}`, async () => {
        await status();
        vi.spyOn(crypto, 'getRandomValues').mockImplementation((a) => {
          (a as Uint32Array).fill(winner);
          return a;
        });
        const { outcome, wallet } = await (
          await request({
            action: 'pick',
            id: crypto.randomUUID(),
            free: true,
            box,
            wrap,
          })
        ).json();
        expect(outcome).toEqual({ box, prize: winner === box ? toy : null });
        expect(wallet.free).toBe(false);
      });
    }
}
it('returns only the selected empty box, consumes the guest trial and carries it through signup', async () => {
  expect((await status()).free).toBe(true);
  vi.spyOn(crypto, 'getRandomValues').mockImplementation((a) => {
    (a as Uint32Array).fill(1);
    return a;
  });
  const id = crypto.randomUUID();
  const first = await pick(true, 0, id);
  expect(first.outcome).toEqual({ box: 0, prize: null });
  expect((await pick(true, 2, id)).outcome).toEqual(first.outcome);
  expect((await pick()).outcome).toBeNull();
  mocks.user = 'alice';
  expect(await status()).toMatchObject({
    free: false,
    credits: 0,
    collection: [],
  });
  cookie = '';
  expect((await status()).free).toBe(false);
  expect((await pick()).outcome).toBeNull();
});
it('claims a real guest win exactly once and restores the collection on another device', async () => {
  await status();
  vi.spyOn(crypto, 'getRandomValues').mockImplementation((a) => {
    (a as Uint32Array).fill(1);
    return a;
  });
  expect((await pick(true, 1)).outcome).toEqual({ box: 1, prize: 'prism' });
  expect((await status()).unclaimed).toBe('prism');
  mocks.user = 'alice';
  expect((await status()).collection).toEqual(['prism']);
  mocks.user = 'bob';
  expect((await status()).collection).toEqual([]);
  cookie = '';
  mocks.user = 'alice';
  expect(await status()).toMatchObject({ free: false, collection: ['prism'] });
});
it('does not charge or grant any paid draw to guests', async () => {
  await status();
  expect(
    (await request({ action: 'checkout', count: 5, id: crypto.randomUUID() }))
      .status
  ).toBe(401);
  expect(
    (
      await request({
        action: 'pick',
        box: 0,
        free: false,
        id: crypto.randomUUID(),
      })
    ).status
  ).toBe(401);
  mocks.user = 'alice';
  expect(
    (await request({ action: 'checkout', count: 100, id: crypto.randomUUID() }))
      .status
  ).toBe(400);
});
it.each([
  [5, 990],
  [12, 1990],
  [30, 3990],
])('prices a single %i-draw checkout server-side and only credits a matching signed event', async (count, cents) => {
  mocks.user = 'alice';
  const stub = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(
      JSON.stringify({
        id: 'cs_draw',
        url: 'https://checkout.stripe.com/mock',
      }),
      { headers: { 'Content-Type': 'application/json' } }
    )
  );
  const r = await request({
    action: 'checkout',
    id: crypto.randomUUID(),
    count,
    cents: 1,
    user: 'bob',
  });
  expect(r.ok).toBe(true);
  const [url, init] = stub.mock.calls[0];
  const params = new URLSearchParams(
    url instanceof Request ? await url.text() : String(init?.body)
  );
  expect(params.get('line_items[0][price_data][unit_amount]')).toBe(
    String(cents)
  );
  expect(params.get('line_items[0][quantity]')).toBe('1');
  expect(params.get('mode')).toBe('payment');
  expect(params.get('client_reference_id')).toBe('alice');
  expect(params.get('metadata[quantity]')).toBe(String(count));
  expect(params.get('success_url')).toContain('order={CHECKOUT_SESSION_ID}');
  const valid = {
    amount_total: cents,
    metadata: { product: 'squishy-draw-pack', quantity: String(count) },
  };
  expect((await event(valid, false, 'forged')).status).toBe(400);
  for (const bad of [
    { payment_status: 'unpaid' },
    { amount_total: 1 },
    { currency: 'eur' },
    { client_reference_id: 'bob' },
    { id: 'cs_other' },
  ]) {
    expect((await event({ ...valid, ...bad })).ok).toBe(false);
  }
  expect((await status()).credits).toBe(0);
  expect((await event(valid)).ok).toBe(true);
  expect((await event(valid)).ok).toBe(true);
  await event(valid, true);
  expect((await status()).credits).toBe(count);
  mocks.user = 'bob';
  expect((await status()).credits).toBe(0);
});
it('serializes simultaneous picks at the last credit and never spends a replay twice', async () => {
  mocks.user = 'alice';
  await status();
  sql.exec(
    "INSERT INTO draw_order(purchase,user_id,quantity,price_cents,state) VALUES ('cs_draw','alice',5,990,'paid')"
  );
  await pick();
  const id = crypto.randomUUID();
  const first = await pick(false, 1, id);
  expect((await pick(false, 2, id)).outcome).toEqual(first.outcome);
  expect((await status()).credits).toBe(4);
  const results = await Promise.all(
    Array.from({ length: 9 }, () => pick(false))
  );
  expect(results.filter((x) => x.outcome)).toHaveLength(4);
  expect((await status()).credits).toBe(0);
});
it('does not fulfill expired orders or credit a success-page visit', async () => {
  mocks.user = 'alice';
  sql.exec(
    "INSERT INTO draw_order(purchase,user_id,quantity,price_cents) VALUES ('cs_draw','alice',5,990)"
  );
  expect(
    await (await request({ action: 'status', order: 'cs_draw' })).json()
  ).toMatchObject({ order: 'pending', credits: 0 });
  await event({}, true);
  expect((await event()).ok).toBe(false);
  expect((await status()).credits).toBe(0);
});
