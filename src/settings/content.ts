import { setPricingCache } from './pricing-cache';
import type { PricePlan } from '@/payment/types';

/**
 * Server-side runtime content overrides (parsed from site_settings values).
 * JSON content keys — pricing, social links, footer links, legal markdown —
 * are cached so synchronous consumers (getPricePlans) and async loaders
 * can share one parse per settings refresh.
 *
 * NOTE: this module is server-only (it touches the settings/db layer via a
 * lazy import). Client-safe pieces live in ./pricing-cache and @/lib/json-utils.
 */
export { getPricingOverride } from './pricing-cache';

export function refreshContentCache(overrides: Record<string, string>): void {
  let pricing: Record<string, Partial<PricePlan>> | null = null;
  const rawPricing = overrides.PRICING_JSON ?? process.env.PRICING_JSON;
  if (rawPricing && rawPricing.trim() !== '') {
    try {
      const parsed = JSON.parse(rawPricing);
      if (parsed && typeof parsed === 'object') {
        pricing = parsed as Record<string, Partial<PricePlan>>;
      }
    } catch {
      // Invalid JSON in admin panel — fall back to defaults rather than
      // breaking the pricing page.
    }
  }
  setPricingCache(pricing);
}

/** Async accessor for legal-page markdown overrides. */
export async function getLegalPageOverride(
  slug: 'privacy' | 'terms' | 'cookie',
  locale: string
): Promise<string | null> {
  const { resolveSetting } = await import('./index');
  const key = `LEGAL_${slug.toUpperCase()}_MD_${locale.toUpperCase()}`;
  const value = await resolveSetting(key);
  return value.trim() !== '' ? value : null;
}
