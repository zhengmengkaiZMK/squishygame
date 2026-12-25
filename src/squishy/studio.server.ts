import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { auth } from '@/auth/auth';
import { codes } from './language';
import { finishes, codePattern, samples, type Creation } from './studio';
import {
  configured,
  beginStudio,
  runStudio,
  studioKeyStatus,
} from './studio-queue.server';
import { stripeClient } from './draw-payment.server';
import { buyStudio, settleStudio } from './studio-payment.server';
import { paymentsAvailable, pickPaymentChannel } from './payment.server';

const job = z.object({ id: z.uuid() });
const input = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('status'),
    // Stripe session ids (cs_…) or Waffo purchase UUIDs from the #order hash.
    order: z
      .string()
      .regex(
        /^(cs_[\w]{5,220}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/
      )
      .optional(),
  }),
  z.object({ action: z.literal('samples') }),
  z.object({ action: z.literal('sync') }),
  z.object({ action: z.literal('open'), code: z.string().regex(codePattern) }),
  z.object({
    action: z.literal('checkout'),
    id: z.uuid(),
    locale: z.enum(codes),
    referral: z.string().regex(codePattern).optional(),
  }),
  z.object({
    action: z.literal('generate'),
    id: z.uuid(),
    consent: z.literal(true),
    finish: z.enum(finishes),
    source: z.enum(samples).optional(),
    image: z
      .string()
      .min(256)
      .max(1500000)
      .regex(/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/),
  }),
  ...(
    ['publish', 'revoke', 'remove', 'block', 'grant', 'feature'] as const
  ).map((action) => job.extend({ action: z.literal(action) })),
  z.object({
    action: z.literal('report'),
    page: z.number().int().min(0).max(10000),
  }),
]);
const balance = `(SELECT coalesce(sum(quantity),0) FROM studio_order WHERE user_id=? AND state IN ('paid','grant')) -
 (SELECT count(*) FROM studio_job WHERE user_id=? AND state!='failed')`;
const fields = 'id,state,created_at,code,finish,source,featured';
const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
const bad = (status = 400) => reply({ ok: false }, status);
export async function handleStudio(request: Request) {
  const url = new URL(request.url);
  const db = env.DB;
  const getUser = async () =>
    (await auth.api.getSession({ headers: request.headers }))?.user;
  if (request.method === 'GET') {
    const key = url.searchParams.get('key');
    if (!key) return bad();
    const shared = codePattern.test(key);
    if (!shared && !z.uuid().safeParse(key).success) return bad();
    const user = shared ? null : await getUser();
    const work = await db
      .prepare(
        `SELECT id FROM studio_job WHERE state='ready' AND ${shared ? 'code=?' : 'id=? AND user_id=?'}`
      )
      .bind(...(shared ? [key] : [key, user?.id ?? '']))
      .first<{ id: string }>();
    if (!work) return bad(404);
    const thumb = url.searchParams.has('preview');
    const object = await env.STUDIO.get(work.id + (thumb ? '.jpg' : '.glb'));
    return object
      ? new Response(object.body, {
          headers: {
            'Content-Type': thumb ? 'image/jpeg' : 'model/gltf-binary',
            'X-Content-Type-Options': 'nosniff',
            'Cache-Control': 'private,no-store',
            'Cross-Origin-Resource-Policy': 'same-origin',
          },
        })
      : bad(404);
  }
  if (
    request.headers.get('origin') !== url.origin ||
    !request.headers.get('content-type')?.startsWith('application/json')
  )
    return bad(403);
  if (Number(request.headers.get('content-length') ?? Infinity) > 1510000)
    return bad(413);
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return bad();
  const data = parsed.data;
  if (data.action === 'open') {
    const work = await db
      .prepare(
        "UPDATE studio_job SET plays=plays+1 WHERE code=? AND state='ready' RETURNING finish"
      )
      .bind(data.code)
      .first();
    return work ? reply(work) : bad(404);
  }
  const user = await getUser();
  const admin = user?.role === 'admin' && user.emailVerified;
  if (
    data.action === 'status' ||
    data.action === 'checkout' ||
    data.action === 'generate'
  ) {
    const { results: examples } = await db
      .prepare(
        "SELECT featured AS source,code,finish FROM studio_job WHERE featured IS NOT NULL AND state='ready' AND code IS NOT NULL"
      )
      .all();
    const enabled = configured() && examples.length > 0;
    if (data.action === 'status') {
      const info = {
        member: !!user,
        admin: !!admin,
        examples,
        active: configured(),
        checkout: enabled && (await paymentsAvailable()),
      };
      if (!user) return reply({ ...info, credits: 0, jobs: [] });
      let paid = false;
      if (data.order) {
        const order = await db
          .prepare(
            'SELECT state FROM studio_order WHERE user_id=? AND purchase=?'
          )
          .bind(user.id, data.order)
          .first<{ state: string }>();
        paid = order?.state === 'paid';
        // Only Stripe purchases carry a cs_… session id to poll; Waffo
        // orders settle through the /api/webhooks/waffo route instead.
        const stripe = stripeClient();
        if (stripe && order?.state === 'pending' && /^cs_/.test(data.order)) {
          const session = await stripe.checkout.sessions
            .retrieve(data.order)
            .catch(() => null);
          if (session && session.payment_status === 'paid')
            paid = await settleStudio(session);
        }
      }
      const credits = await db
        .prepare('SELECT ' + balance + ' AS n')
        .bind(user.id, user.id)
        .first<number>('n');
      const jobs = await db
        .prepare(
          'SELECT ' +
            fields +
            " FROM studio_job WHERE user_id=? AND state!='removed' ORDER BY created_at DESC"
        )
        .bind(user.id)
        .all<Creation>();
      return reply({
        ...info,
        credits: Math.max(0, credits ?? 0),
        paid,
        jobs: jobs.results,
      });
    }
    if (!user) return bad(401);
    if (data.action === 'checkout') {
      if (!enabled || (await studioKeyStatus()) !== 'ok') return bad(503);
      const channel = await pickPaymentChannel('WAFFO_PRODUCT_STUDIO');
      const href = channel
        ? await buyStudio(user.id, data.id, data.locale, data.referral, channel)
        : null;
      return href ? reply({ url: href }) : bad(503);
    }
    if (!configured()) return bad(503);
    if (data.source && !admin) return bad(403);
    const id = crypto.randomUUID();
    const result = await db
      .prepare(`INSERT INTO studio_job(id,user_id,nonce,finish,source)
 SELECT ?,?,?,?,? WHERE (${balance})>0
 AND NOT EXISTS(SELECT 1 FROM studio_job WHERE user_id=? AND state IN ('sending','styling','modeling'))
 AND (SELECT count(*) FROM studio_job WHERE user_id=? AND state='failed' AND created_at>unixepoch()-3600)<5
 ON CONFLICT(user_id,nonce) DO NOTHING`)
      .bind(
        id,
        user.id,
        data.id,
        data.finish,
        data.source ?? null,
        user.id,
        user.id,
        user.id,
        user.id
      )
      .run();
    if (!result.meta.changes) return bad(409);
    await beginStudio(id, data.image, data.finish);
    return reply({ id });
  }
  if (!user) return bad(401);
  if (data.action === 'sync') {
    await runStudio(user.id);
    return reply({ ok: true });
  }
  if (data.action === 'samples') {
    if (!admin) return bad(403);
    if (!configured()) return bad(503);
    // One bootstrap allocation per site. Only a later Generate request calls the provider.
    await db
      .prepare(
        "INSERT INTO studio_order(purchase,user_id,quantity,state,granted_by) VALUES('studio-samples-1',?,2,'grant',?) ON CONFLICT DO NOTHING"
      )
      .bind(user.id, user.id)
      .run();
    return reply({ ok: true });
  }
  if (data.action === 'report') {
    if (!admin) return bad(403);
    const [jobs, stats, orders] = await db.batch([
      db
        .prepare(
          `SELECT j.id,j.state,j.created_at,j.code,j.finish,j.source,j.featured,j.cost,j.problem,j.plays,u.email FROM studio_job j JOIN user u ON u.id=j.user_id ORDER BY j.created_at DESC,j.id LIMIT 20 OFFSET ?`
        )
        .bind(data.page * 20),
      db.prepare(
        `SELECT (SELECT count(*) FROM studio_order WHERE purchase='studio-samples-1') seeded,count(*) jobs,sum(state='ready') ready,sum(state='failed') failed,sum(cost) cost,sum(plays) plays,sum(code IS NOT NULL) published,(SELECT count(*) FROM studio_order WHERE state='paid') packs,(SELECT count(*) FROM studio_order WHERE state='paid' AND referred_job IS NOT NULL) referrals FROM studio_job`
      ),
      db
        .prepare(
          'SELECT o.purchase,o.quantity,o.state,o.created_at,u.email FROM studio_order o JOIN user u ON u.id=o.user_id ORDER BY o.created_at DESC LIMIT 20 OFFSET ?'
        )
        .bind(data.page * 20),
    ]);
    return reply({
      keyStatus: await studioKeyStatus(),
      jobs: jobs.results,
      stats: stats.results[0],
      orders: orders.results,
    });
  }
  if (['block', 'grant', 'feature'].includes(data.action) && !admin)
    return bad(403);
  if (data.action === 'grant') {
    const grant = await db
      .prepare(
        `INSERT INTO studio_order(purchase,user_id,quantity,state,granted_by) SELECT 'grant-'||id,user_id,1,'grant',? FROM studio_job WHERE id=? AND state IN ('ready','blocked') ON CONFLICT DO NOTHING`
      )
      .bind(user.id, data.id)
      .run();
    return grant.meta.changes ? reply({ ok: true }) : bad(409);
  }
  const code = Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) =>
    n.toString(16).padStart(2, '0')
  )
    .join('')
    .toUpperCase();
  if (data.action === 'feature') {
    const row = await db
      .prepare(
        "UPDATE studio_job SET featured=source,code=coalesce(code,?) WHERE id=? AND user_id=? AND state='ready' AND source IS NOT NULL RETURNING id"
      )
      .bind(code, data.id, user.id)
      .first();
    return row ? reply({ ok: true }) : bad(409);
  }
  const query =
    data.action === 'publish'
      ? db
          .prepare(
            "UPDATE studio_job SET code=coalesce(code,?) WHERE id=? AND user_id=? AND state='ready'"
          )
          .bind(code, data.id, user.id)
      : data.action === 'revoke'
        ? db
            .prepare(
              "UPDATE studio_job SET code=NULL,featured=NULL WHERE id=? AND user_id=? AND state='ready'"
            )
            .bind(data.id, user.id)
        : data.action === 'block'
          ? db
              .prepare(
                "UPDATE studio_job SET code=NULL,featured=NULL,state='blocked' WHERE id=? AND state='ready'"
              )
              .bind(data.id)
          : db
              .prepare(
                "UPDATE studio_job SET code=NULL,featured=NULL,state='removed' WHERE id=? AND user_id=? AND state='ready'"
              )
              .bind(data.id, user.id);
  return (await query.run()).meta.changes ? reply({ ok: true }) : bad(404);
}
