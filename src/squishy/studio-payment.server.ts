import { env } from 'cloudflare:workers';
import type Stripe from 'stripe';
import { stripeClient } from './draw-payment.server';
import { startWaffoCheckout, type WaffoOrderData } from './payment.server';
import { base } from './catalog';
import { pageUrl, type codes } from './language';

export const studioProduct = 'squishy-studio';
export async function buyStudio(
  user: string,
  id: string,
  locale: (typeof codes)[number],
  referral?: string,
  channel: 'stripe' | 'waffo' = 'stripe'
) {
  const url = base + pageUrl('/create', locale);
  if (channel === 'waffo') {
    const purchase = crypto.randomUUID();
    const checkoutUrl = await startWaffoCheckout({
      productSettingKey: 'WAFFO_PRODUCT_STUDIO',
      purchase,
      amountCents: 990,
      currency: 'USD',
      metadata: {
        product: studioProduct,
        quantity: '3',
        userId: user,
        ...(referral ? { referral } : {}),
      },
      successUrl: url + '#order=' + purchase,
      buyerIdentity: user,
      locale,
      expiresInSeconds: 1860,
    });
    if (!checkoutUrl) return null;
    await env.DB.prepare(
      "INSERT INTO studio_order(purchase,user_id,quantity,state,referred_job) VALUES(?,?,3,'pending',(SELECT id FROM studio_job WHERE code=? AND user_id<>? AND state='ready')) ON CONFLICT(purchase) DO NOTHING"
    )
      .bind(purchase, user, referral ?? null, user)
      .run();
    return checkoutUrl;
  }
  const stripe = stripeClient();
  if (!stripe) return null;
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

/**
 * Settle a Waffo Studio order from a verified OrderCompleted webhook.
 * The Waffo paymentId is stored in the intent column so a later
 * refund.succeeded event can flip the order to refunded.
 */
export async function settleStudioWaffo(order: WaffoOrderData) {
  if (
    order.metadata.product !== studioProduct ||
    !order.purchase ||
    !order.userId ||
    order.currency !== 'USD' ||
    order.priceCents !== 990
  )
    return false;
  const row =
    await env.DB.prepare(`UPDATE studio_order SET state=CASE WHEN state='pending' THEN 'paid' ELSE state END,
 intent=coalesce(intent,?) WHERE purchase=? AND user_id=? AND quantity=3 RETURNING state`)
      .bind(order.paymentId, order.purchase, order.userId)
      .first<{ state: string }>();
  return !!row && row.state !== 'pending' && row.state !== 'expired';
}
