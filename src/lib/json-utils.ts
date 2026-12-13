/**
 * Client-safe helpers shared between server and browser bundles.
 * Must never import server-only modules (db, env, etc.).
 */

/** Parse a JSON content setting from public settings (client side helper). */
export function parseJsonSetting<T>(
  raw: string | undefined | null,
  fallback: T
): T {
  if (!raw || raw.trim() === '') return fallback;
  try {
    const parsed = JSON.parse(raw);
    return (parsed ?? fallback) as T;
  } catch {
    return fallback;
  }
}
