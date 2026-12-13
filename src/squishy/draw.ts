import { tr } from '@/squishy/language';
export const packs = [
  { count: 5, cents: 990 },
  { count: 12, cents: 1990 },
  { count: 30, cents: 3990 },
] as const;

export type Wallet = {
  member: boolean;
  free: boolean;
  credits: number;
  collection: string[];
  unclaimed: string | null;
  checkout: boolean;
  order?: 'paid' | 'expired' | 'pending' | 'unknown';
};
export type Outcome = { box: number; prize: string | null };
export async function drawRequest<T>(data: object): Promise<T> {
  const response = await fetch('/api/draw', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const result = (await response.json().catch(() => null)) as
    | (T & { error?: string })
    | null;
  if (!response.ok || !result)
    throw Error(
      (result?.error && tr(result.error)) ||
        tr('Could not reach the toy box. Try again.')
    );
  return result;
}
