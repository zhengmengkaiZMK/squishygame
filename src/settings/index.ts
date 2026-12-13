import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { siteSettings } from '@/db/app.schema';
import {
  PUBLIC_SETTING_KEYS,
  SETTING_DEFINITIONS,
  isAllowedSettingKey,
} from './keys';

/**
 * Server-side site-settings runtime.
 *
 * Resolution order for every key: DB override → process.env → ''.
 * DB overrides are also mirrored into `process.env` (see applyRuntimeSettings)
 * so that consumers reading `process.env` directly at call time — payment
 * providers, mail/notification providers after the runtime refactor — pick up
 * admin changes without a redeploy.
 */

interface SettingsCache {
  overrides: Record<string, string>;
  loadedAt: number;
}

const CACHE_TTL_MS = 30_000;

let cache: SettingsCache | null = null;

async function loadOverrides(): Promise<Record<string, string>> {
  if (cache && Date.now() - cache.loadedAt < CACHE_TTL_MS) {
    return cache.overrides;
  }

  try {
    const db = getDb();
    const rows = await db.select().from(siteSettings);
    const overrides: Record<string, string> = {};
    for (const row of rows) {
      if (row.value !== null && row.value !== undefined) {
        overrides[row.key] = row.value;
      }
    }
    cache = { overrides, loadedAt: Date.now() };
    return overrides;
  } catch {
    // Table may not exist yet (fresh env before migrations). Fall back to env.
    return cache?.overrides ?? {};
  }
}

/** Invalidate the in-memory cache (call after writes). */
export function invalidateSettingsCache(): void {
  cache = null;
}

/**
 * Resolve a single setting: DB override → process.env → ''.
 */
export async function resolveSetting(key: string): Promise<string> {
  const overrides = await loadOverrides();
  if (key in overrides) return overrides[key];
  return process.env[key] ?? '';
}

/**
 * Resolve all managed settings to their effective values.
 */
export async function resolveAllSettings(): Promise<Record<string, string>> {
  const overrides = await loadOverrides();
  const resolved: Record<string, string> = {};
  for (const definition of SETTING_DEFINITIONS) {
    const key = definition.key;
    resolved[key] =
      key in overrides ? overrides[key] : (process.env[key] ?? '');
  }
  return resolved;
}

/**
 * Upsert a batch of settings. Empty string deletes the override so the env
 * value takes effect again.
 */
export async function saveSettings(
  values: Record<string, string>
): Promise<void> {
  const db = getDb();
  const now = new Date();

  for (const [key, value] of Object.entries(values)) {
    if (!isAllowedSettingKey(key)) continue;
    const trimmed = value.trim();
    if (trimmed === '') {
      await db.delete(siteSettings).where(eqKey(key));
    } else {
      await db
        .insert(siteSettings)
        .values({ key, value: trimmed, updatedAt: now })
        .onConflictDoUpdate({
          target: siteSettings.key,
          set: { value: trimmed, updatedAt: now },
        });
    }
  }

  invalidateSettingsCache();
}

// drizzle `eq` imported at top of file.
function eqKey(key: string) {
  return eq(siteSettings.key, key);
}

/**
 * Mirror DB overrides into process.env. Called once per request from the
 * server entry (cached) so call-time `process.env` readers — payment
 * providers, mail/notification providers — see admin changes immediately.
 */
export async function applyRuntimeSettings(): Promise<void> {
  const overrides = await loadOverrides();
  for (const [key, value] of Object.entries(overrides)) {
    process.env[key] = value;
  }
  // Refresh parsed content caches (pricing override etc.) so synchronous
  // consumers like getPricePlans see admin changes immediately.
  const { refreshContentCache } = await import('./content');
  refreshContentCache(overrides);
}

/**
 * Public (non-secret) settings for client-side scripts such as analytics and
 * the Crisp chat widget. Only whitelisted public keys are returned.
 */
export async function getPublicSettings(): Promise<Record<string, string>> {
  const overrides = await loadOverrides();
  const result: Record<string, string> = {};
  for (const key of PUBLIC_SETTING_KEYS) {
    result[key] = key in overrides ? overrides[key] : (process.env[key] ?? '');
  }
  return result;
}
