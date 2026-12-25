import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { auth } from '@/auth/auth';
import { serverEnv } from '@/env/server';
import { themes, prizeAt, ticketCount } from './rarity';
import type { Wallet, Outcome } from './draw';
import { startPack } from './draw-payment.server';
import { paymentsAvailable, pickPaymentChannel } from './payment.server';

const input = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('status'),
    order: z.string().max(256).optional(),
  }),
  z.object({
    action: z.literal('pick'),
    id: z.uuid(),
    wrap: z.enum(['steamer', 'christmas', 'chest']).optional(),
    box: z.number().int().min(0).max(2),
    free: z.boolean(),
  }),
  z.object({
    action: z.literal('checkout'),
    id: z.uuid(),
    count: z.union([z.literal(5), z.literal(12), z.literal(30)]),
  }),
]);

// The browser can present this trial token, but cannot issue it or read it from JS.
async function signature(id: string) {
  const encode = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encode.encode(serverEnv.BETTER_AUTH_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const bytes = await crypto.subtle.sign(
    'HMAC',
    key,
    encode.encode('draw:' + id)
  );
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}
function randomIndex(size: number) {
  const n = new Uint32Array(1);
  do {
    crypto.getRandomValues(n);
  } while (n[0] >= Math.floor(2 ** 32 / size) * size);
  return n[0] % size;
}
const available = `(SELECT coalesce(sum(quantity),0) FROM draw_order WHERE user_id=? AND state='paid') -
 (SELECT count(*) FROM draw_play WHERE user_id=? AND trial=0)`;

async function wallet(
  device: string,
  user: string | null,
  order?: string
): Promise<Wallet> {
  const db = env.DB;
  const trial = await db
    .prepare(
      'SELECT user_id,prize FROM draw_play WHERE trial=1 AND (device=? OR user_id=?) LIMIT 1'
    )
    .bind(device, user)
    .first<{ user_id: string | null; prize: string | null }>();
  const state: Wallet = {
    free: !trial,
    member: !!user,
    collection: [],
    credits: 0,
    unclaimed: !user && !trial?.user_id ? (trial?.prize ?? null) : null,
    checkout: await paymentsAvailable(),
  };
  if (user) {
    const [balance, owned] = await db.batch<Record<string, unknown>>([
      db.prepare('SELECT ' + available + ' AS remaining').bind(user, user),
      db
        .prepare(
          'SELECT DISTINCT prize FROM draw_play WHERE user_id=? AND prize IS NOT NULL'
        )
        .bind(user),
    ]);
    state.credits = Number(balance.results[0].remaining);
    state.collection = owned.results.map((row) => String(row.prize));
    if (order)
      state.order =
        (
          await db
            .prepare(
              'SELECT state FROM draw_order WHERE purchase=? AND user_id=?'
            )
            .bind(order, user)
            .first<{ state: 'pending' | 'paid' | 'expired' }>()
        )?.state ?? 'unknown';
  }
  return state;
}
export async function handleDraw(request: Request) {
  const url = new URL(request.url);
  const headers = new Headers({ 'Cache-Control': 'private, no-store' });
  const reply = (value: unknown, status = 200) =>
    Response.json(value, { status, headers });
  if (
    request.headers.get('origin') !== url.origin ||
    !request.headers.get('content-type')?.startsWith('application/json')
  )
    return reply({ error: 'Invalid origin' }, 403);
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reply({ error: 'Invalid draw request.' }, 400);
  const data = parsed.data;
  const session = await auth.api.getSession({ headers: request.headers });
  const user = session?.user.id ?? null;
  const raw = request.headers
    .get('cookie')
    ?.match(/(?:^|;\s*)sq_draw=([^;]+)/)?.[1];
  const [token, mac] = raw?.split('.') ?? [];
  let device = token;
  if (
    !device ||
    !z.uuid().safeParse(device).success ||
    (await signature(device)) !== mac
  ) {
    if (data.action === 'pick')
      return reply(
        { error: 'Enable cookies and reopen Rare draw before choosing.' },
        409
      );
    device = crypto.randomUUID();
    headers.set(
      'Set-Cookie',
      'sq_draw=' +
        device +
        '.' +
        (await signature(device)) +
        '; Path=/api/draw; Max-Age=34560000; HttpOnly; SameSite=Lax' +
        (url.protocol === 'https:' ? '; Secure' : '')
    );
  }
  const db = env.DB;
  if (user && raw) {
    // Claim both a win and a miss. There is no second free turn after signup.
    await db
      .prepare(
        `UPDATE OR IGNORE draw_play SET user_id=? WHERE device=? AND trial=1 AND user_id IS NULL`
      )
      .bind(user, device)
      .run();
  }
  if (data.action === 'status')
    return reply(await wallet(device, user, data.order));
  if (data.action === 'checkout') {
    if (!user) return reply({ error: 'Log in to buy a pack.' }, 401);
    try {
      const channel = await pickPaymentChannel(
        'WAFFO_PRODUCT_PACK_' + data.count
      );
      const link = channel
        ? await startPack(user, data.count, data.id, channel)
        : null;
      if (link) return reply({ url: link });
    } catch {
      /* No credit is issued without the signed checkout event. */
    }
    return reply(
      { error: 'Checkout unavailable. Please try again later.' },
      503
    );
  }
  if (!data.free && !user)
    return reply({ error: 'Log in to use a draw pack.' }, 401);
  // Only the selected outcome is recorded or returned. A single conditional
  // INSERT consumes a turn even if there are concurrent requests from other tabs.
  // Previous clients identify the toy by slot. New rounds have one theme
  // across all three slots. The server always chooses the winning slot.
  const wrap = data.wrap ?? themes[data.box].wrap;
  const prize =
    randomIndex(3) === data.box
      ? prizeAt(wrap, randomIndex(ticketCount(wrap))).id
      : null;
  const fields = [data.id, device, user, data.free ? 1 : 0, data.box, prize];
  if (data.free) {
    await db
      .prepare(
        'INSERT OR IGNORE INTO draw_play(request_id,device,user_id,trial,box,prize) VALUES (?,?,?,?,?,?)'
      )
      .bind(...fields)
      .run();
  } else {
    await db
      .prepare(`INSERT OR IGNORE INTO draw_play(request_id,device,user_id,trial,box,prize)
    SELECT ?,?,?,?,?,? WHERE (${available})>0`)
      .bind(...fields, user, user)
      .run();
  }
  const outcome = await db
    .prepare(
      'SELECT box,prize FROM draw_play WHERE request_id=? AND device=? AND user_id IS ?'
    )
    .bind(data.id, device, user)
    .first<Outcome>();
  return reply({ outcome, wallet: await wallet(device, user) });
}
