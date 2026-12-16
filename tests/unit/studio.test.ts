import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { handleStudio } from '@/squishy/studio.server';
import { runStudio } from '@/squishy/studio-queue.server';
import { testMesh } from '../e2e/fixtures/studio-glb';
import { handleAdvent } from '@/squishy/advent.server';

const mocks = vi.hoisted(() => ({
  files: new Map(),
  db: {} as Record<string, unknown>,
  user: null as string | null,
}));
vi.mock('cloudflare:workers', () => ({
  env: {
    DB: mocks.db,
    STUDIO: {
      put: (key: string, v: unknown) => mocks.files.set(key, v),
      delete: (keys: string[]) =>
        keys.forEach((k) => {
          mocks.files.delete(k);
        }),
    },
  },
}));
vi.mock('@/auth/auth', () => ({
  auth: {
    api: {
      getSession: async () =>
        mocks.user
          ? {
              user: {
                id: mocks.user,
                role: mocks.user === 'admin' ? 'admin' : 'user',
                emailVerified: true,
              },
            }
          : null,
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

beforeEach(() => {
  sql = new DatabaseSync(':memory:');
  sql.exec(
    "CREATE TABLE user(id TEXT PRIMARY KEY,email TEXT); INSERT INTO user(id) VALUES('alice'),('bob'),('admin');"
  );
  sql.exec(readFileSync('src/db/migrations/0020_studio.sql', 'utf8'));
  sql.exec(readFileSync('src/db/migrations/0021_studio_referrals.sql', 'utf8'));
  mocks.db.prepare = (q: string) => {
    const exec = (...args: unknown[]) => {
      const stmt = sql.prepare(q);
      return {
        run: () => ({ meta: stmt.run(...args) }),
        first: (key?: string) => {
          const r = stmt.get(...args);
          return key ? r?.[key] : r;
        },
        all: () => ({ results: stmt.all(...args) }),
      };
    };
    return { ...exec(), bind: exec };
  };
  mocks.db.batch = (list: { all: () => unknown }[]) =>
    list.map((item) => item.all());
  mocks.user = null;
  vi.stubEnv('STUDIO_FAL_KEY', 'local');
  mocks.files.clear();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  sql.close();
});
const origin = 'https://example.test';
async function request(data: object) {
  const body = JSON.stringify(data);
  return handleStudio(
    new Request(origin + '/api/studio', {
      method: 'POST',
      headers: {
        origin,
        'content-length': String(body.length),
        'content-type': 'application/json',
      },
      body,
    })
  );
}
const status = async () => (await request({ action: 'status' })).json();
function event(
  overrides: Record<string, unknown> = {},
  expired = false,
  secret = 'whsec_packs'
) {
  const object = {
    id: 'cs_studio',
    payment_intent: 'pi_studio',
    client_reference_id: 'alice',
    metadata: { product: 'squishy-studio', quantity: '3' },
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
const generate = () => ({
  action: 'generate',
  finish: 'Glitter',
  consent: true,
  id: crypto.randomUUID(),
  image: 'data:image/jpeg;base64,/9j/' + 'A'.repeat(400),
});
it('only credits a signed matching checkout once and keeps Studio balances separate', async () => {
  mocks.user = 'alice';
  sql.exec(
    "INSERT INTO studio_order(purchase,user_id,state,quantity) VALUES('cs_studio','alice','pending',3)"
  );
  for (const wrong of [
    { client_reference_id: 'bob' },
    { currency: 'eur' },
    { amount_total: 499 },
    { payment_status: 'unpaid' },
  ]) {
    expect((await event(wrong)).ok).toBe(false);
  }
  expect((await event({}, false, 'invalid')).ok).toBe(false);
  expect((await status()).credits).toBe(0);
  expect((await event()).ok).toBe(true);
  expect((await event()).ok).toBe(true);
  expect((await status()).credits).toBe(3);
  mocks.user = 'bob';
  expect((await status()).credits).toBe(0);
});
it('reserves once, queues both models, publishes and revokes, cleans up, and releases failed credits', async () => {
  mocks.user = 'admin';
  sql.exec(
    "INSERT INTO studio_order(purchase,user_id,state,quantity) VALUES('grant','admin','grant',3)"
  );
  const fake = vi.fn(async (url: string, options: RequestInit) => {
    if (String(url).includes('fal.media'))
      return new Response(
        String(url).endsWith('.jpg')
          ? new Uint8Array([255, 216, 255])
          : new Uint8Array(testMesh())
      );
    if (options.method === 'POST') return Response.json({ request_id: 'task' });
    if (url.endsWith('/status')) return Response.json({ status: 'COMPLETED' });
    return Response.json({
      images: [{ url: 'https://v3.fal.media/output.jpg' }],
      model_glb: { url: 'https://v3.fal.media/output.glb' },
    });
  });
  vi.stubGlobal('fetch', fake);
  const work = { ...generate(), source: 'orange-cat' };
  const { id } = await (await request(work)).json();
  expect(id).toBeTruthy();
  expect((await request(work)).status).toBe(409);
  expect((await request(generate())).status).toBe(409);
  expect((await status()).credits).toBe(2);
  await runStudio();
  expect((await status()).jobs[0].state).toBe('modeling');
  await runStudio();
  expect((await status()).jobs[0].state).toBe('ready');
  expect(mocks.files.size).toBe(2);
  expect((await request({ action: 'feature', id })).ok).toBe(true);
  const { code } = (await status()).examples[0];
  mocks.user = 'bob';
  expect((await request({ action: 'revoke', id })).status).toBe(404);
  expect((await request({ action: 'block', id })).status).toBe(403);
  expect((await request(generate())).status).toBe(409);
  mocks.user = null;
  expect(await (await request({ action: 'open', code })).json()).toEqual({
    finish: 'Glitter',
  });
  expect((await request(generate())).status).toBe(401);
  mocks.user = 'admin';
  await request({ action: 'revoke', id });
  expect((await request({ action: 'open', code })).status).toBe(404);
  await request({ action: 'remove', id });
  await runStudio();
  expect(mocks.files.size).toBe(0);
  expect((await status()).credits).toBe(2);
  fake.mockResolvedValueOnce(new Response(null, { status: 422 }));
  await request(generate());
  expect((await status()).credits).toBe(2);
  expect((await status()).jobs[0].state).toBe('failed');
});

it('reserves the one-time two-example allowance for an administrator and gates checkout until review', async () => {
  mocks.user = 'alice';
  expect((await request({ action: 'samples' })).status).toBe(403);
  expect(
    (
      await request({
        action: 'checkout',
        locale: 'en',
        id: crypto.randomUUID(),
      })
    ).status
  ).toBe(503);
  expect((await request({ action: 'report', page: 0 })).status).toBe(403);
  mocks.user = 'admin';
  await request({ action: 'samples' });
  await request({ action: 'samples' });
  expect((await status()).credits).toBe(2);
  expect((await status()).checkout).toBe(false);
});

it('refuses an expired job and releases its reserved credit without another model call', async () => {
  mocks.user = 'alice';
  sql.exec(
    "INSERT INTO studio_order(purchase,user_id,state,quantity) VALUES('grant','alice','grant',1); INSERT INTO studio_job(id,user_id,nonce,finish,created_at) VALUES('test','alice','n','Glitter',unixepoch()-1900)"
  );
  const mock = vi.fn();
  vi.stubGlobal('fetch', mock);
  expect((await status()).credits).toBe(0);
  await runStudio();
  expect((await status()).credits).toBe(1);
  expect(mock).not.toHaveBeenCalled();
});
it('counts a referred pack only after payment and excludes the creator', async () => {
  const code = 'FE0123456789ABCD';
  sql.exec(
    `INSERT INTO studio_job(id,user_id,nonce,finish,state,code,featured) VALUES('original','bob','n','Glitter','ready','${code}','orange-cat')`
  );
  let session = 'cs_studio';
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      Response.json({
        id: session,
        url: 'https://checkout.stripe.test/session',
      })
    )
  );
  const checkout = () =>
    request({
      action: 'checkout',
      locale: 'zh',
      referral: code,
      id: crypto.randomUUID(),
    });
  const stats = async () => {
    mocks.user = 'admin';
    return (await (await request({ action: 'report', page: 0 })).json()).stats;
  };
  mocks.user = 'alice';
  expect((await checkout()).ok).toBe(true);
  expect((await stats()).referrals).toBe(0);
  expect((await event()).ok).toBe(true);
  expect((await stats()).referrals).toBe(1);
  mocks.user = 'bob';
  session = 'cs_self';
  expect((await checkout()).ok).toBe(true);
  expect(
    (
      await event({
        client_reference_id: 'bob',
        id: session,
        payment_intent: 'pi_self',
      })
    ).ok
  ).toBe(true);
  expect(await stats()).toMatchObject({ packs: 2, referrals: 1 });
});

it('checks the provider without creating a job or opening checkout on authentication failure', async () => {
  sql.exec(
    "INSERT INTO studio_job(id,user_id,nonce,finish,state,code,featured) VALUES('demo','admin','n','Glitter','ready','ABCDEF0123456789','orange-cat')"
  );
  const mock = vi.fn(async () => new Response(null, { status: 401 }));
  vi.stubGlobal('fetch', mock);
  mocks.user = 'admin';
  expect(
    await (await request({ action: 'report', page: 0 })).json()
  ).toMatchObject({ keyStatus: 'rejected' });
  mocks.user = 'alice';
  expect(
    (
      await request({
        action: 'checkout',
        locale: 'en',
        id: crypto.randomUUID(),
      })
    ).status
  ).toBe(503);
  expect(mock).toHaveBeenCalledTimes(2);
  expect(mock).toHaveBeenCalledWith(
    expect.stringMatching(/^https:\/\/api\.fal\.ai\/v1\/models\/pricing\?/),
    expect.not.objectContaining({ method: 'POST' })
  );
  expect(
    sql.prepare('SELECT count(*) as count FROM studio_order').get()?.count
  ).toBe(0);
});
