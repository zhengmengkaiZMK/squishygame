import { env } from 'cloudflare:workers';
import type Stripe from 'stripe';
import { stripeClient } from './draw-payment.server';
import { base } from './catalog';
import { pageUrl, type codes } from './language';

export const studioProduct = 'squishy-studio';
export async function buyStudio(
  user: string,
  id: string,
  locale: (typeof codes)[number],
  referral?: string
) {
  const stripe = stripeClient();
  if (!stripe) return null;
  const url = base + pageUrl('/create', locale);
  const session = await stripe.checkout.sessions.create(
    {
      mode: 'payment',
      payment_method_types: ['card'],
      client_reference_id: user,
      metadata: { product: studioProduct, quantity: '3' },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: 990,
            product_data: {
              name: 'Squishy Studio · 3 creations',
              description:
                'One-time pack for three custom 3D toys. No subscription.',
            },
          },
        },
      ],
      success_url: url + '#order={CHECKOUT_SESSION_ID}',
      cancel_url: url + '#make',
    },
    { idempotencyKey: 'studio-' + user + '-' + id }
  );
  if (!session.url) return null;
  await env.DB.prepare(
    "INSERT INTO studio_order(purchase,user_id,quantity,state,referred_job) VALUES(?,?,3,'pending',(SELECT id FROM studio_job WHERE code=? AND user_id<>? AND state='ready')) ON CONFLICT(purchase) DO NOTHING"
  )
    .bind(session.id, user, referral ?? null, user)
    .run();
  return session.url;
}
export async function settleStudio(
  s: Stripe.Checkout.Session,
  expired = false
) {
  if (
    s.metadata?.product !== studioProduct ||
    s.metadata.quantity !== '3' ||
    !s.client_reference_id ||
    s.mode !== 'payment' ||
    s.currency !== 'usd' ||
    s.amount_total !== 990
  )
    return false;
  const intent =
    typeof s.payment_intent === 'string'
      ? s.payment_intent
      : s.payment_intent?.id;
  if (!expired && (s.payment_status !== 'paid' || !intent)) return false;
  const row =
    await env.DB.prepare(`UPDATE studio_order SET state=CASE WHEN state='pending' THEN ? ELSE state END,
 intent=coalesce(intent,?) WHERE purchase=? AND user_id=? AND quantity=3 RETURNING state`)
      .bind(
        expired ? 'expired' : 'paid',
        intent ?? null,
        s.id,
        s.client_reference_id
      )
      .first<{ state: string }>();
  return !!row && (expired || row.state === 'paid' || row.state === 'refunded');
}
