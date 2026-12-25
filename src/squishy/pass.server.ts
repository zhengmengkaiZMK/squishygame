import { env } from 'cloudflare:workers';
import type Stripe from 'stripe';
import { z } from 'zod';
import { auth } from '@/auth/auth';
import { serverEnv } from '@/env/server';
import { base, passCents, passToys } from './catalog';
import { stripeClient } from './draw-payment.server';
import {
  pickPaymentChannel,
  startWaffoCheckout,
  type WaffoOrderData,
} from './payment.server';
import { codes, pageUrl } from './language';

const product = 'squishy-regular-pass';
const description = {
  en: 'One payment for all current and future regular digital toys. Rare toys, draws and gifts are separate.',
  zh: '一次付费，畅玩现有和未来新增的所有普通款数字捏捏乐。稀有款、抽盲盒及送礼另计。',
  ja: '一度のお支払いで、今後追加される通常版を含むすべての通常版スクイーズで遊べます。レア版、くじ、ギフトは別です。',
  pt: 'Pagamento único por todos os brinquedos digitais comuns, atuais e futuros. Raros, sorteios e presentes à parte.',
  es: 'Un solo pago por todos los juguetes digitales normales, actuales y futuros. Los raros, sorteos y regalos van aparte.',
  fr: 'Un seul paiement pour tous les jouets numériques classiques actuels et à venir. Jouets rares, tirages et cadeaux à part.',
};
const input = z.discriminatedUnion('action', [
  z.object({ action: z.literal('status'), order: z.uuid().optional() }),
  z.object({ action: z.literal('claim') }),
  z.object({
    action: z.literal('restore'),
    email: z.string().trim().max(254).email(),
  }),
  z.object({
    action: z.literal('checkout'),
    id: z.uuid(),
    locale: z.enum(codes),
    toy: z.enum(passToys.map((t) => t.id)),
  }),
]);

async function fingerprint(value: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(serverEnv.BETTER_AUTH_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const bytes = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode('pass:' + value)
  );
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}
const emailHash = (email: string) =>
  fingerprint('email:' + email.trim().toLowerCase());

// Only use signed webhook events or server-to-server Stripe lookups.
export async function settlePass(s: Stripe.Checkout.Session) {
  if (s.metadata?.product !== product || !s.client_reference_id) return false;
  if (s.status === 'expired') {
    await env.DB.prepare(
      "UPDATE pass_order SET state='expired' WHERE purchase=? AND state='pending'"
    )
      .bind(s.id)
      .run();
    return true;
  }
  const email = s.customer_details?.email || s.customer_email;
  if (
    !email ||
    s.mode !== 'payment' ||
    s.payment_status !== 'paid' ||
    s.amount_total !== passCents ||
    s.currency !== 'usd' ||
    !s.payment_intent
  )
    return false;
  const intent =
    typeof s.payment_intent === 'string'
      ? s.payment_intent
      : s.payment_intent.id;
  const row =
    await env.DB.prepare(`UPDATE pass_order SET state=CASE WHEN state='refunded' THEN state ELSE 'paid' END,email_hash=?,payment_intent=?
 WHERE purchase=? AND reference=? AND price_cents=? AND state IN ('pending','paid','refunded') RETURNING purchase`)
      .bind(
        await emailHash(email),
        intent,
        s.id,
        s.client_reference_id,
        passCents
      )
      .first();
  return !!row;
}

/**
 * Settle a Waffo pass order from a verified OrderCompleted webhook.
 * Waffo has no server-to-server session lookup, so the buyer's email from
 * the event stands in for the Stripe customer_details email.
 */
export async function settlePassWaffo(order: WaffoOrderData) {
  if (!order.purchase) return false;
  if (order.priceCents !== passCents || order.currency !== 'USD') return false;
  const reference = order.metadata.reference;
  if (!reference) return false;
  const row =
    await env.DB.prepare(`UPDATE pass_order SET state=CASE WHEN state='refunded' THEN state ELSE 'paid' END,email_hash=?,payment_intent=?
 WHERE purchase=? AND reference=? AND price_cents=? AND state IN ('pending','paid','refunded') RETURNING purchase`)
      .bind(
        await emailHash(order.buyerEmail),
        order.paymentId,
        order.purchase,
        reference,
        passCents
      )
      .first();
  return !!row;
}

// Limit email-only restores and checkout creation without storing raw addresses.
async function allowed(action: string, ip: string, limit: number) {
  const now = Math.floor(Date.now() / 1000);
  const bucket = await fingerprint(
    action + ':' + ip + ':' + Math.floor(now / 900)
  );
  const [, result] = await env.DB.batch<{ attempts: number }>([
    env.DB.prepare('DELETE FROM pass_attempt WHERE expires<?').bind(now),
    env.DB.prepare(
      'INSERT INTO pass_attempt VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 RETURNING attempts'
    ).bind(bucket, now + 900),
  ]);
  return Number(result.results[0].attempts) <= limit;
}

export async function handlePass(request: Request) {
  const url = new URL(request.url);
  const headers = new Headers({ 'Cache-Control': 'private, no-store' });
  const reply = (data: object, status = 200) =>
    Response.json(data, { status, headers });
  if (
    request.headers.get('origin') !== url.origin ||
    !request.headers.get('content-type')?.startsWith('application/json')
  )
    return reply({}, 403);
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reply({}, 400);
  const data = parsed.data;
  const db = env.DB;
  const session = await auth.api.getSession({ headers: request.headers });
  const user = session?.user.id ?? null;
  const cookie = url.protocol === 'https:' ? '__Host-sq_pass' : 'sq_pass';
  const raw = request.headers
    .get('cookie')
    ?.split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(cookie + '='))
    ?.slice(cookie.length + 1);
  const token = z.uuid().safeParse(raw).success ? raw : undefined;
  const age = 34560000;
  const issue = async () => {
    const id = crypto.randomUUID();
    headers.set(
      'Set-Cookie',
      cookie +
        '=' +
        id +
        '; Path=/; Max-Age=' +
        age +
        '; HttpOnly; SameSite=Lax' +
        (url.protocol === 'https:' ? '; Secure' : '')
    );
    return fingerprint('browser:' + id);
  };
  let device = token ? await fingerprint('browser:' + token) : null;
  const state = async () => {
    const account =
      user &&
      (await db
        .prepare(
          "SELECT 1 FROM pass_order WHERE user_id=? AND state='paid' LIMIT 1"
        )
        .bind(user)
        .first());
    if (account) return { active: true, account: true, claimable: false };
    if (device) {
      const original = await db
        .prepare(
          "SELECT user_id FROM pass_order WHERE device=? AND state='paid' AND user_id IS NULL LIMIT 1"
        )
        .bind(device)
        .first();
      if (original) return { active: true, account: false, claimable: true };
      const restored = await db
        .prepare(
          "SELECT 1 FROM pass_restore r JOIN pass_order o ON o.purchase=r.purchase WHERE r.device=? AND r.expires>unixepoch() AND o.state='paid'"
        )
        .bind(device)
        .first();
      if (restored) return { active: true, account: false, claimable: false };
    }
    return { active: false, account: false, claimable: false };
  };
  const status = async () => reply({ ...(await state()), member: !!user });
  if (data.action === 'status') {
    if (data.order) {
      const order = await db
        .prepare(
          'SELECT purchase,state FROM pass_order WHERE reference=? AND (user_id=? OR device=?)'
        )
        .bind(data.order, user, device)
        .first<{ purchase: string; state: string }>();
      if (!order) return reply({}, 404);
      // Only Stripe purchases carry a cs_… session id to poll; Waffo orders
      // settle through the /api/webhooks/waffo route instead.
      const stripe =
        order.state === 'pending' &&
        /^cs_/.test(order.purchase) &&
        stripeClient();
      if (stripe) {
        const payment = await stripe.checkout.sessions
          .retrieve(order.purchase)
          .catch(() => null);
        if (payment) await settlePass(payment);
      }
    }
    return status();
  }
  if (data.action === 'claim') {
    if (!user || !device) return reply({}, 403);
    // A recovery cookie can never become proof of original purchase.
    await db
      .prepare(
        "UPDATE pass_order SET user_id=? WHERE device=? AND user_id IS NULL AND state='paid'"
      )
      .bind(user, device)
      .run();
    return status();
  }
  if ((await state()).active) return status();
  const ip = request.headers.get('cf-connecting-ip') || 'local';
  if (!(await allowed(data.action, ip, data.action === 'restore' ? 6 : 20)))
    return reply({}, 429);
  if (data.action === 'restore') {
    const order = await db
      .prepare(
        "SELECT purchase FROM pass_order WHERE email_hash=? AND state='paid' LIMIT 1"
      )
      .bind(await emailHash(data.email))
      .first<{ purchase: string }>();
    if (!order) return reply({ active: false });
    device = await issue();
    await db
      .prepare('INSERT INTO pass_restore VALUES(?,?,unixepoch()+?)')
      .bind(device, order.purchase, age)
      .run();
    return status();
  }
  const channel = await pickPaymentChannel('WAFFO_PRODUCT_PASS');
  if (!channel) return reply({}, 503);
  if (!device) device = await issue();
  const destination =
    base + pageUrl('/', data.locale) + '#pass?toy=' + data.toy;
  const stripe = channel === 'stripe' ? stripeClient() : null;
  if (channel === 'stripe' && !stripe) return reply({}, 503);
  try {
    let purchase = '';
    let url: string | null = null;
    if (channel === 'waffo') {
      purchase = crypto.randomUUID();
      url = await startWaffoCheckout({
        productSettingKey: 'WAFFO_PRODUCT_PASS',
        purchase,
        amountCents: passCents,
        currency: 'USD',
        metadata: {
          product,
          reference: data.id,
          ...(user ? { userId: user } : {}),
        },
        successUrl: destination + '&order=' + data.id,
        buyerEmail: session?.user.email ?? undefined,
        buyerIdentity: user ?? device,
        locale: data.locale,
      });
    } else if (stripe) {
      const checkout = await stripe.checkout.sessions.create(
        {
          mode: 'payment',
          locale: data.locale,
          payment_method_types: ['card'],
          client_reference_id: data.id,
          metadata: { product },
          customer_email: session?.user.email,
          line_items: [
            {
              quantity: 1,
              price_data: {
                currency: 'usd',
                unit_amount: passCents,
                product_data: {
                  name: 'Squishy Pass',
                  description: description[data.locale],
                },
              },
            },
          ],
          success_url: destination + '&order=' + data.id,
          cancel_url: destination + '&cancel=1',
        },
        { idempotencyKey: 'pass-' + (user ?? device) + '-' + data.id }
      );
      purchase = checkout.id;
      url = checkout.url;
    }
    if (!url) return reply({}, 503);
    const row = await db
      .prepare(`INSERT INTO pass_order(purchase,reference,device,user_id,price_cents) VALUES (?,?,?,?,?)
  ON CONFLICT(purchase) DO UPDATE SET purchase=excluded.purchase WHERE pass_order.device=excluded.device AND pass_order.state='pending' RETURNING purchase`)
      .bind(purchase, data.id, device, user, passCents)
      .first();
    if (row) return reply({ url });
  } catch {
    /* Do not expose provider errors. */
  }
  return reply({}, 503);
}
