import { websiteConfig } from '@/config/website';
import { getPricingOverride } from '@/settings/pricing-cache';
import type { Price, PricePlan } from '@/payment/types';

/**
 * Get price plans: admin-managed PRICING_JSON override merged over the
 * websiteConfig defaults (override wins per plan, partial plans supported).
 */
export const getPricePlans = (): Record<string, PricePlan> => {
  const defaults = (websiteConfig.payment?.price?.plans ?? {}) as Record<
    string,
    PricePlan
  >;
  const override = getPricingOverride();
  if (!override) return defaults;

  const merged: Record<string, PricePlan> = { ...defaults };
  for (const [planId, patch] of Object.entries(override)) {
    const base = defaults[planId];
    if (base) {
      merged[planId] = {
        ...base,
        ...patch,
        // prices replaced wholesale when provided in the override
        prices: patch.prices ?? base.prices,
      };
    } else {
      merged[planId] = patch as PricePlan;
    }
  }
  return merged;
};

/**
 * Merge a raw PRICING_JSON string over default plans (client-side variant;
 * tolerates invalid JSON by falling back to defaults).
 */
export function mergePricingJson(
  defaults: Record<string, PricePlan>,
  rawJson: string | undefined | null
): Record<string, PricePlan> {
  if (!rawJson || rawJson.trim() === '') return defaults;
  let override: Record<string, Partial<PricePlan>>;
  try {
    override = JSON.parse(rawJson);
  } catch {
    return defaults;
  }
  if (!override || typeof override !== 'object') return defaults;

  const merged: Record<string, PricePlan> = { ...defaults };
  for (const [planId, patch] of Object.entries(override)) {
    const base = defaults[planId];
    if (base) {
      merged[planId] = {
        ...base,
        ...patch,
        prices: patch.prices ?? base.prices,
      };
    } else {
      merged[planId] = patch as PricePlan;
    }
  }
  return merged;
}

/**
 * Get all price plans as an array
 */
export function getAllPricePlans(): PricePlan[] {
  return Object.values(getPricePlans());
}

/**
 * Get plan by plan ID
 */
export function findPlanByPlanId(planId: string): PricePlan | undefined {
  return getAllPricePlans().find((plan) => plan.id === planId);
}

/**
 * Find plan by price ID
 */
export function findPlanByPriceId(priceId: string): PricePlan | undefined {
  const plans = getAllPricePlans();
  for (const plan of plans) {
    const matchingPrice = plan.prices.find((p) => p.priceId === priceId);
    if (matchingPrice) return plan;
  }
  return undefined;
}

/**
 * Find price by price ID and plan ID
 */
export function findPriceInPlan(
  planId: string,
  priceId: string
): Price | undefined {
  const plan = findPlanByPlanId(planId);
  if (!plan) return undefined;
  return plan.prices.find((p) => p.priceId === priceId);
}
