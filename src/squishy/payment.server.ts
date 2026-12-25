import {
  type CashierLanguage,
  WaffoPancake,
  WaffoPancakeError,
  type WebhookEvent,
  type WebhookEventData,
} from '@waffo/pancake-ts';
import { serverEnv } from '@/env/server';
import { logOperationalEvent } from '@/lib/observability';
import { resolveSetting } from '@/settings';

/**
 * Payment channel plumbing shared by every Squishy purchase flow
 * (pass, draw packs, advent gifts, studio credits).
 *
 * The active channel is a runtime setting (`PAYMENT_PROVIDER`, admin panel)
 * and defaults to Waffo. Checkout always tries the resolved channel first;
 * when it is not configured (missing credentials or product ID) the other
 * channel is used as a fallback so a misconfiguration cannot take the store
 * offline. Webhooks settle orders for both channels independently.
 */

export type PaymentChannel = 'stripe' | 'waffo';
export const DEFAULT_PAYMENT_CHANNEL: PaymentChannel = 'waffo';

/** Resolve the admin-selected checkout channel ('' and 'waffo' → waffo). */
export async function resolvePaymentChannel(): Promise<PaymentChannel> {
  const raw = (await resolveSetting('PAYMENT_PROVIDER')).trim().toLowerCase();
  return raw === 'stripe' ? 'stripe' : DEFAULT_PAYMENT_CHANNEL;
}

export function stripeReady(): boolean {
  return !!(serverEnv.STRIPE_SECRET_KEY && serverEnv.STRIPE_WEBHOOK_SECRET);
}

let waffoCache: { signature: string; client: WaffoPancake } | null = null;

/** Waffo Pancake client built from runtime settings; null when unconfigured. */
export async function waffoClient(): Promise<WaffoPancake | null> {
  const merchantId = (await resolveSetting('WAFFO_MERCHANT_ID')).trim();
  const privateKey = (await resolveSetting('WAFFO_PRIVATE_KEY')).trim();
  if (!merchantId || !privateKey) return null;
  const signature = merchantId + '|' + privateKey;
  if (!waffoCache || waffoCache.signature !== signature) {
    try {
      waffoCache = {
        signature,
        client: new WaffoPancake({ merchantId, privateKey }),
      };
    } catch (error) {
      // The SDK validates ID formats at construction (e.g. MER_/PROD_
      // prefixes); a malformed setting must degrade to "channel not ready"
      // instead of crashing every checkout and webhook request.
      logOperationalEvent.error(
        'Waffo client rejected its configuration:',
        error
      );
      return null;
    }
  }
  return waffoCache.client;
}

/** Waffo product ID for a purchase item; null until the admin fills it in. */
export async function waffoProductId(key: string): Promise<string | null> {
  const id = (await resolveSetting(key)).trim();
  return id || null;
}

/**
 * Whether a checkout can actually be created on the given channel. When a
 * product setting key is given, Waffo additionally needs that product ID.
 */
export async function channelReady(
  channel: PaymentChannel,
  productSettingKey?: string
): Promise<boolean> {
  if (channel === 'stripe') return stripeReady();
  if (!(await waffoClient())) return false;
  if (productSettingKey && !(await waffoProductId(productSettingKey)))
    return false;
  return true;
}

/**
 * Pick the channel a checkout should run on: the admin-selected default when
 * it is configured (including the product ID for the item being bought),
 * otherwise the other channel as a fallback, otherwise null (payments
 * disabled for that item).
 */
export async function pickPaymentChannel(
  productSettingKey?: string
): Promise<PaymentChannel | null> {
  const primary = await resolvePaymentChannel();
  if (await channelReady(primary, productSettingKey)) return primary;
  const fallback: PaymentChannel = primary === 'stripe' ? 'waffo' : 'stripe';
  if (await channelReady(fallback, productSettingKey)) {
    logOperationalEvent.warn(
      `Payment channel ${primary} is not fully configured${
        productSettingKey ? ' for ' + productSettingKey : ''
      }; falling back to ${fallback}`
    );
    return fallback;
  }
  return null;
}

/**
 * Whether any checkout entry point should be offered to the buyer
 * (used by the client-facing `checkout`/`mode` status flags).
 */
export async function paymentsAvailable(): Promise<boolean> {
  return (await pickPaymentChannel()) !== null;
}

export interface WaffoCheckoutInput {
  /** Setting key holding the Waffo product ID (e.g. WAFFO_PRODUCT_PASS). */
  productSettingKey: string;
  /** Merchant-side order reference; stored as the order row's purchase id. */
  purchase: string;
  amountCents: number;
  currency: string;
  metadata: Record<string, string>;
  successUrl: string;
  buyerEmail?: string;
  buyerIdentity?: string;
  expiresInSeconds?: number;
  locale?: string;
}

/** Application locale → Waffo hosted checkout language. */
const WAFFO_LANGUAGES: Record<string, CashierLanguage> = {
  en: 'en',
  zh: 'zh-Hans',
};

/**
 * Create a Waffo hosted checkout for a fixed-price product. Returns the
 * redirect URL, or null when Waffo is unconfigured or the API call fails
 * (callers answer 503 without leaking provider errors).
 */
export async function startWaffoCheckout(
  input: WaffoCheckoutInput
): Promise<string | null> {
  const client = await waffoClient();
  if (!client) {
    logOperationalEvent.warn('Waffo checkout skipped: credentials missing');
    return null;
  }
  const productId = await waffoProductId(input.productSettingKey);
  if (!productId) {
    logOperationalEvent.warn(
      `Waffo checkout skipped: ${input.productSettingKey} is not set`
    );
    return null;
  }
  const language = input.locale
    ? (WAFFO_LANGUAGES[input.locale] ??
      WAFFO_LANGUAGES[input.locale.split('-')[0]])
    : undefined;
  const params = {
    productId,
    currency: input.currency,
    metadata: input.metadata,
    successUrl: input.successUrl,
    orderMerchantExternalId: input.purchase,
    ...(input.buyerEmail ? { buyerEmail: input.buyerEmail } : {}),
    ...(input.expiresInSeconds
      ? { expiresInSeconds: input.expiresInSeconds }
      : {}),
    ...(language ? { language } : {}),
  };
  try {
    const result = input.buyerIdentity
      ? await client.checkout.authenticated.create({
          ...params,
          buyerIdentity: input.buyerIdentity,
        })
      : await client.checkout.anonymous.create(params);
    return result.checkoutUrl;
  } catch (error) {
    if (error instanceof WaffoPancakeError) {
      logOperationalEvent.error(
        `Waffo checkout error [status=${error.status}]:`,
        error.errors.map((e) => ({
          layer: e.layer,
          message: e.message,
          aiHint: e.aiHint,
        }))
      );
    } else {
      logOperationalEvent.error('Waffo checkout error:', error);
    }
    return null;
  }
}

export type WaffoMode = 'test' | 'prod';

/**
 * Waffo delivers test and prod events to the same endpoint, so a production
 * Worker must reject sandbox events or test purchases would grant access.
 * Set WAFFO_DEBUG=true (admin setting or env) to accept test events in
 * production while testing with sandbox credentials.
 */
export async function expectedWaffoMode(): Promise<WaffoMode> {
  if (!import.meta.env.PROD) return 'test';
  const debug = (await resolveSetting('WAFFO_DEBUG')).trim().toLowerCase();
  return debug === 'true' ? 'test' : 'prod';
}

/** Normalized fields the Waffo webhook handlers need from an event. */
export interface WaffoOrderData {
  /** orderMerchantExternalId — the purchase id stored on the order row. */
  purchase: string | null;
  orderId: string;
  paymentId: string | null;
  /** Product price in cents (subtotal before tax, falling back to amount). */
  priceCents: number | null;
  currency: string;
  buyerEmail: string;
  /** Order-level metadata from the checkout session. */
  metadata: Record<string, string>;
  /** merchantProvidedBuyerIdentity — set to the user id at checkout. */
  userId: string | null;
}

export function normalizeWaffoOrder(data: WebhookEventData): WaffoOrderData {
  const toCents = (display?: string) => {
    if (!display) return null;
    const value = Number(display);
    return Number.isFinite(value) ? Math.round(value * 100) : null;
  };
  return {
    purchase: data.orderMerchantExternalId ?? null,
    orderId: data.orderId,
    paymentId: data.paymentId ?? null,
    priceCents: toCents(data.subtotal ?? data.amount),
    currency: (data.currency ?? '').toUpperCase(),
    buyerEmail: data.buyerEmail ?? '',
    metadata: data.orderMetadata ?? {},
    userId:
      data.orderMetadata?.userId ?? data.merchantProvidedBuyerIdentity ?? null,
  };
}

export type WaffoEvent = WebhookEvent<WebhookEventData>;
