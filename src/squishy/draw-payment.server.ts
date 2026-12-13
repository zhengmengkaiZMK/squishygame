import { env } from 'cloudflare:workers';
import Stripe from 'stripe';
import { serverEnv } from '@/env/server';
import { base } from './catalog';
import { packs } from './draw';

export function stripeClient() {
  const { STRIPE_SECRET_KEY: key, STRIPE_WEBHOOK_SECRET: secret } = serverEnv;
  return key && secret
    ? new Stripe(key, { httpClient: Stripe.createFetchHttpClient() })
    : null;
}

export async function startPack(
  user: string,
  count: number,
  requestId: string
) {
  const stripe = stripeClient();
  const pack = packs.find((p) => p.count === count);
  if (!pack || !stripe) return null;
  const session = await stripe.checkout.sessions.create(
    {
      mode: 'payment',
      payment_method_types: ['card'],
      client_reference_id: user,
      metadata: { product: 'squishy-draw-pack', quantity: String(count) },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: pack.cents,
            product_data: {
              name: 'Squishy · ' + count + ' mystery box draws',
              description:
                'One-time digital pack. Each draw has a 1 in 3 chance of a virtual toy. Duplicates possible. No cash or gift value.',
            },
          },
        },
      ],
      success_url: base + '/#draw?order={CHECKOUT_SESSION_ID}',
      cancel_url: base + '/#draw?cancel=1',
    },
    { idempotencyKey: 'pack-' + user + '-' + requestId }
  );
  if (!session.url) return null;
  await env.DB.prepare(
    'INSERT INTO draw_order(purchase,user_id,quantity,price_cents) VALUES(?,?,?,?) ON CONFLICT(purchase) DO NOTHING'
  )
    .bind(session.id, user, count, pack.cents)
    .run();
  return session.url;
}

// Called only after verification by the existing Advent Stripe webhook.
export async function settlePack(
  session: Stripe.Checkout.Session,
  expired: boolean
) {
  if (expired) {
    await env.DB.prepare(
      "UPDATE draw_order SET state='expired' WHERE purchase=? AND state='pending'"
    )
      .bind(session.id)
      .run();
    return true;
  }
  const pack = packs.find(
    (p) => String(p.count) === session.metadata?.quantity
  );
  if (
    !pack ||
    !session.client_reference_id ||
    session.mode !== 'payment' ||
    session.payment_status !== 'paid' ||
    session.currency !== 'usd' ||
    session.amount_total !== pack.cents
  )
    return false;
  // The paid order is the credit itself. Duplicate notifications cannot add credits.
  const row = await env.DB.prepare(
    "UPDATE draw_order SET state='paid' WHERE purchase=? AND user_id=? AND quantity=? AND price_cents=? AND state IN ('pending','paid') RETURNING purchase"
  )
    .bind(session.id, session.client_reference_id, pack.count, pack.cents)
    .first();
  return !!row;
}
