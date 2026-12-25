import { env } from 'cloudflare:workers';
import Stripe from 'stripe';
import { z } from 'zod';
import { auth } from '@/auth/auth';
import { settlePass } from './pass.server';
import { studioProduct, settleStudio } from './studio-payment.server';
import { settlePack, stripeClient } from './draw-payment.server';
import { normalizeCode } from './calendar-code';
import { serverEnv } from '@/env/server';
import {
  pickPaymentChannel,
  startWaffoCheckout,
  type WaffoOrderData,
} from './payment.server';
import {
  base,
  cents,
  isRare,
  rareCents,
  doors,
  gifts,
  priceOf,
} from './catalog';

const name = z.string().trim().min(1).max(32);
// The calendar's stored length determines which of these slots are available.
const slot = z.number().int().min(1).max(24);
const access = { id: z.uuid(), key: z.uuid().optional() };
const day = 86400000;
const input = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('create'),
    name,
    starts: z
      .number()
      .int()
      .refine((t) => t > Date.now() - day * 2 && t < Date.now() + day * 366),
  }),
  z.object({
    action: z.literal('resolve'),
    code: z
      .string()
      .max(48)
      .transform(normalizeCode)
      .pipe(z.string().regex(/^[A-F0-9]{12}$/)),
  }),
  z.object({ action: z.literal('read'), ...access }),
  z.object({ action: z.literal('open'), ...access, door: slot }),
  z.object({
    action: z.literal('send'),
    ...access,
    door: slot,
    toy: z.enum(gifts.map((t) => t.id)),
    name,
    note: z.string().trim().max(200),
  }),
]);
async function digest(secret: string) {
  return Array.from(
    new Uint8Array(
      await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret))
    )
  ).join('-');
}
function reply(value: unknown, status = 200) {
  return Response.json(value, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
function fail(error: string, status = 400) {
  return reply({ error }, status);
}

/**
 * Releases a door held by an unpaid checkout so the sender can retry.
 * The abandoned session is expired at Stripe first: an expired session can
 * never be paid, so the release cannot race a completing payment. Sessions
 * that are complete (paid, webhook pending) keep holding the door.
 */
async function releaseAbandonedCheckout(
  stripe: Stripe,
  db: D1Database,
  calendar: string,
  door: number,
  purchase: string
): Promise<boolean> {
  const session = await stripe.checkout.sessions
    .retrieve(purchase)
    .catch(() => null);
  if (!session || session.status === 'complete') return false;
  if (session.status === 'open') {
    const expired = await stripe.checkout.sessions
      .expire(session.id)
      .then(() => true)
      .catch(() => false);
    // Expiry can fail when a payment is completing right now; let the
    // webhook settle that case instead of releasing the door.
    if (!expired) return false;
  }
  const result = await db
    .prepare(
      'DELETE FROM gift WHERE calendar=? AND door=? AND purchase=? AND paid=0'
    )
    .bind(calendar, door, purchase)
    .run();
  return !!result.meta.changes;
}

async function webhook(request: Request, stripe: Stripe, secret: string) {
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      await request.text(),
      request.headers.get('stripe-signature') || '',
      secret,
      undefined,
      Stripe.createSubtleCryptoProvider()
    );
  } catch {
    return fail('Invalid signature');
  }
  if (event.type === 'charge.refunded') {
    const charge = event.data.object;
    const intent = charge.payment_intent;
    if (charge.refunded && intent)
      await env.DB.prepare(
        "UPDATE studio_order SET state='refunded' WHERE intent=?"
      )
        .bind(typeof intent === 'string' ? intent : intent.id)
        .run();
    if (charge.refunded && intent)
      await env.DB.prepare(
        "UPDATE pass_order SET state='refunded' WHERE payment_intent=?"
      )
        .bind(typeof intent === 'string' ? intent : intent.id)
        .run();
    return reply({ received: true });
  }
  if (
    event.type === 'checkout.session.completed' ||
    event.type === 'checkout.session.expired'
  ) {
    const session = event.data.object;
    if (session.metadata?.product === studioProduct)
      return (await settleStudio(
        session,
        event.type === 'checkout.session.expired'
      ))
        ? reply({ received: true })
        : fail('Studio order mismatch', 503);
    if (session.metadata?.product === 'squishy-regular-pass')
      return (await settlePass(session))
        ? reply({ received: true })
        : fail('Pass order mismatch', 503);
    if (session.metadata?.product === 'squishy-draw-pack') {
      const settled = await settlePack(
        session,
        event.type === 'checkout.session.expired'
      );
      return settled
        ? reply({ received: true })
        : fail('Draw order mismatch', 503);
    }
    if (session.metadata?.product !== 'squishy-gift')
      return reply({ ignored: true });
    if (event.type === 'checkout.session.expired') {
      await env.DB.prepare('DELETE FROM gift WHERE purchase=? AND paid=0')
        .bind(session.id)
        .run();
    } else if (
      session.payment_status === 'paid' &&
      (session.amount_total === cents || session.amount_total === rareCents) &&
      session.currency === 'usd'
    ) {
      const result = await env.DB.prepare(
        'UPDATE gift SET paid=1 WHERE purchase=? AND price_cents=?'
      )
        .bind(session.id, session.amount_total)
        .run();
      if (!result.meta.changes) return fail('Order unavailable', 503);
    }
  }
  return reply({ received: true });
}

export async function handleAdvent(request: Request) {
  const url = new URL(request.url);
  const { STRIPE_SECRET_KEY: apiKey, STRIPE_WEBHOOK_SECRET: secret } =
    serverEnv;
  const stripe = stripeClient();
  if (url.searchParams.has('webhook')) {
    if (!stripe || !secret) return fail('Payments disabled', 503);
    return webhook(request, stripe, secret);
  }
  const demo =
    import.meta.env.DEV &&
    !apiKey &&
    !secret &&
    ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (
    request.headers.get('origin') !== url.origin ||
    !request.headers.get('content-type')?.startsWith('application/json')
  )
    return fail('Invalid origin', 403);
  const data = input.safeParse(await request.json().catch(() => null));
  if (!data.success) return fail('Check your details and try again.');
  const p = data.data;
  const db = env.DB;
  if (p.action === 'resolve') {
    const result = await db
      .prepare('SELECT id FROM advent WHERE share_code=?')
      .bind(p.code)
      .first<{ id: string }>();
    return result
      ? reply({ id: result.id })
      : fail('No calendar found. Check the code and try again.', 404);
  }
  if (p.action === 'create') {
    const id = crypto.randomUUID(),
      key = crypto.randomUUID();
    // Attribute the calendar to the signed-in user when there is one;
    // anonymous visitors keep a NULL user_id (admin insights counts both).
    const session = await auth.api
      .getSession({ headers: request.headers })
      .catch(() => null);
    await db
      .prepare(
        'INSERT INTO advent (id,owner_hash,name,starts,share_code,door_count,user_id) VALUES (?,?,?,?,hex(randomblob(6)),?,?)'
      )
      .bind(
        id,
        await digest(key),
        p.name,
        p.starts,
        doors,
        session?.user?.id ?? null
      )
      .run();
    return reply({ id, key });
  }
  const calendar = await db
    .prepare('SELECT * FROM advent WHERE id=?')
    .bind(p.id)
    .first<{
      owner_hash: string;
      share_code: string;
      door_count: number;
      name: string;
      starts: number;
    }>();
  if (!calendar)
    return fail('Calendar not found. Check the link with your friend.', 404);
  const owner = !!p.key && (await digest(p.key)) === calendar.owner_hash;
  if (p.action === 'read') {
    const gifts = await db
      .prepare('SELECT door,paid,opened FROM gift WHERE calendar=?')
      .bind(p.id)
      .all<{ door: number; paid: number; opened: number }>();
    return reply({
      name: calendar.name,
      code: owner ? calendar.share_code : undefined,
      starts: calendar.starts,
      doors: calendar.door_count,
      owner,
      gifts: gifts.results,
      mode: demo ? 'demo' : ((await pickPaymentChannel()) ?? 'off'),
      today: Math.floor((Date.now() - calendar.starts) / day) + 1,
    });
  }
  if (p.door > calendar.door_count)
    return fail('Check your details and try again.');
  if (p.action === 'open') {
    if (!owner) return fail('Only the calendar owner can open gifts.', 403);
    if (Date.now() < calendar.starts + (p.door - 1) * day)
      return fail('This door is still locked.', 403);
    const gift = await db
      .prepare(
        'UPDATE gift SET opened=1 WHERE calendar=? AND door=? AND paid=1 RETURNING toy,sender,note'
      )
      .bind(p.id, p.door)
      .first();
    return gift ? reply(gift) : fail('This gift is not ready yet.', 409);
  }
  const product = gifts.find((t) => t.id === p.toy);
  if (!product) return fail('Unknown toy.');
  const channel = demo
    ? null
    : await pickPaymentChannel(
        isRare(product)
          ? 'WAFFO_PRODUCT_GIFT_RARE'
          : 'WAFFO_PRODUCT_GIFT_CLASSIC'
      );
  if (!demo && !channel) return fail('Checkout is unavailable.', 503);
  const taken = await db
    .prepare('SELECT purchase,paid FROM gift WHERE calendar=? AND door=?')
    .bind(p.id, p.door)
    .first<{ purchase: string; paid: number }>();
  if (taken) {
    // Unpaid reservations (abandoned checkouts) must not block the door.
    let released = false;
    if (!taken.paid) {
      if (channel === 'stripe' && stripe) {
        released = await releaseAbandonedCheckout(
          stripe,
          db,
          p.id,
          p.door,
          taken.purchase
        );
      } else if (channel !== 'stripe') {
        // Waffo orders have no server-to-server lookup, so a reservation is
        // only released once its checkout session (31 minutes) can no longer
        // be paid by anyone.
        const result = await db
          .prepare(
            'DELETE FROM gift WHERE calendar=? AND door=? AND purchase=? AND paid=0 AND created_at>0 AND created_at<unixepoch()-3600'
          )
          .bind(p.id, p.door, taken.purchase)
          .run();
        released = !!result.meta.changes;
      }
    }
    if (!released) return fail('That door was taken. Pick another one.', 409);
  }
  const amount = priceOf(product);
  const back = base + '/#advent=' + p.id;
  let purchase: string;
  let checkoutUrl: string | null = null;
  if (channel === 'waffo') {
    purchase = crypto.randomUUID();
    checkoutUrl = await startWaffoCheckout({
      productSettingKey: isRare(product)
        ? 'WAFFO_PRODUCT_GIFT_RARE'
        : 'WAFFO_PRODUCT_GIFT_CLASSIC',
      purchase,
      amountCents: amount,
      currency: 'USD',
      metadata: {
        product: 'squishy-gift',
        toy: p.toy,
        calendar: p.id,
        door: String(p.door),
      },
      successUrl: back + '&sent=' + p.door,
      expiresInSeconds: 1860,
    });
    if (!url) return fail('Could not start checkout. Try again later.', 503);
  } else if (stripe) {
    try {
      const checkout = await stripe.checkout.sessions.create({
        mode: 'payment',
        payment_method_types: ['card'],
        metadata: { product: 'squishy-gift', toy: p.toy },
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: 'usd',
              unit_amount: amount,
              product_data: {
                name: product.name + ' Squishy · Digital Advent gift',
              },
            },
          },
        ],
        success_url: back + '&sent=' + p.door,
        cancel_url: back + '&cancel=' + p.door,
        expires_at: Math.floor(Date.now() / 1000) + 1860,
      });
      if (!checkout.url) return fail('Checkout is unavailable.', 503);
      purchase = checkout.id;
      checkoutUrl = checkout.url;
    } catch {
      return fail('Could not start checkout. Try again later.', 503);
    }
  } else {
    // Demo mode: the gift is granted without a checkout.
    purchase = crypto.randomUUID();
  }
  // Release a Stripe reservation only on a signed expiry event. The browser
  // redirect alone never delivers a gift. Concurrent checkouts have one winner.
  const result = await db
    .prepare(
      'INSERT INTO gift (calendar,door,toy,sender,note,purchase,paid,price_cents,created_at) VALUES (?,?,?,?,?,?,?,?,unixepoch()) ON CONFLICT(calendar,door) DO NOTHING'
    )
    .bind(p.id, p.door, p.toy, p.name, p.note, purchase, demo ? 1 : 0, amount)
    .run();
  if (!result.meta.changes) {
    if (channel === 'stripe' && stripe)
      await stripe.checkout.sessions.expire(purchase).catch(() => {});
    return fail('That door was taken. Pick another one.', 409);
  }
  return reply({ url: checkoutUrl });
}

/**
 * Settle a Waffo advent gift from a verified OrderCompleted webhook.
 */
export async function settleGiftWaffo(order: WaffoOrderData) {
  if (!order.purchase || order.currency !== 'USD') return false;
  const toy = gifts.find((t) => t.id === order.metadata.toy);
  if (!toy || !order.priceCents || order.priceCents !== priceOf(toy))
    return false;
  const existing = await env.DB.prepare(
    'SELECT paid FROM gift WHERE purchase=?'
  )
    .bind(order.purchase)
    .first<{ paid: number }>();
  if (!existing) return false;
  if (existing.paid) return true; // already settled
  const result = await env.DB.prepare(
    'UPDATE gift SET paid=1 WHERE purchase=? AND price_cents=? AND paid=0'
  )
    .bind(order.purchase, order.priceCents)
    .run();
  return !!result.meta.changes;
}
