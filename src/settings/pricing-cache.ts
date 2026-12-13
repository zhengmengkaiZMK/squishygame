import type { PricePlan } from '@/payment/types';

/**
 * Client-safe pricing override cache. Must never import server-only
 * modules (db, env, settings/index) — it is part of the browser bundle
 * via price-plan.ts / pricing components.
 */

interface ContentCache {
  pricing: Record<string, Partial<PricePlan>> | null;
  loadedAt: number;
}

let contentCache: ContentCache | null = null;

/** Called by the server settings layer after parsing DB overrides. */
export function setPricingCache(
  pricing: Record<string, Partial<PricePlan>> | null
): void {
  contentCache = { pricing, loadedAt: Date.now() };
}

/** Parsed pricing override (null = no override configured). */
export function getPricingOverride(): Record<
  string,
  Partial<PricePlan>
> | null {
  return contentCache?.pricing ?? null;
}
