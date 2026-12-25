import { verifyWebhook, WebhookEventType } from '@waffo/pancake-ts';
import { createFileRoute } from '@tanstack/react-router';
import { env } from 'cloudflare:workers';
import { settleGiftWaffo } from '@/squishy/advent.server';
import { settlePackWaffo } from '@/squishy/draw-payment.server';
import {
  expectedWaffoMode,
  normalizeWaffoOrder,
  waffoClient,
  type WaffoEvent,
} from '@/squishy/payment.server';
import { settlePassWaffo } from '@/squishy/pass.server';
import { settleStudioWaffo } from '@/squishy/studio-payment.server';

/**
 * Waffo Pancake webhook endpoint. Mirrors the Stripe webhook contract of
 * /api/advent?webhook: verify the signature, then settle pass, draw-pack,
 * gift and studio orders. Settlement handlers are idempotent; mismatches
 * answer 503 so Waffo retries while an order is still unresolved.
 */
async function handleWaffoWebhook(request: Request): Promise<Response> {
  if (!(await waffoClient()))
    return Response.json({ error: 'Payments disabled' }, { status: 503 });
  const mode = await expectedWaffoMode();
  let event: WaffoEvent;
  try {
    event = verifyWebhook(
      await request.text(),
      request.headers.get('x-waffo-signature'),
      {
        environment: mode,
        // Waffo retries reuse the original signature timestamp, so the
        // past-facing window must cover the whole retry schedule.
        toleranceMs: 2_700_000,
      }
    );
  } catch {
    return Response.json({ error: 'Invalid signature' }, { status: 400 });
  }
  // A production Worker must not act on sandbox events (and vice versa).
  if (event.mode !== mode) return Response.json({ ignored: true });
  const data = event.data;
  if (event.eventType === WebhookEventType.OrderCompleted) {
    const order = normalizeWaffoOrder(data);
    switch (order.metadata.product) {
      case 'squishy-regular-pass':
        if (!(await settlePassWaffo(order)))
          return Response.json(
            { error: 'Pass order mismatch' },
            { status: 503 }
          );
        break;
      case 'squishy-draw-pack':
        if (!(await settlePackWaffo(order)))
          return Response.json(
            { error: 'Draw order mismatch' },
            { status: 503 }
          );
        break;
      case 'squishy-gift':
        if (!(await settleGiftWaffo(order)))
          return Response.json({ error: 'Order unavailable' }, { status: 503 });
        break;
      case 'squishy-studio':
        if (!(await settleStudioWaffo(order)))
          return Response.json(
            { error: 'Studio order mismatch' },
            { status: 503 }
          );
        break;
      default:
        return Response.json({ ignored: true });
    }
    return Response.json({ received: true });
  }
  if (event.eventType === WebhookEventType.RefundSucceeded) {
    // Same full-refund semantics as the Stripe charge.refunded handler: any
    // successful refund revokes pass and studio access (draw packs have no
    // refund state, matching Stripe). Matched by the payment reference we
    // stored at settlement time.
    if (data.paymentId) {
      await env.DB.prepare(
        "UPDATE pass_order SET state='refunded' WHERE payment_intent=?"
      )
        .bind(data.paymentId)
        .run();
      await env.DB.prepare(
        "UPDATE studio_order SET state='refunded' WHERE intent=?"
      )
        .bind(data.paymentId)
        .run();
    }
    return Response.json({ received: true });
  }
  return Response.json({ ignored: true });
}

export const Route = createFileRoute('/api/webhooks/waffo')({
  server: { handlers: { POST: ({ request }) => handleWaffoWebhook(request) } },
});
