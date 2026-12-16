export const finishes = ['Soft mochi', 'Crystal jelly', 'Glitter'] as const;
export type Finish = (typeof finishes)[number];
export const samples = [
  'orange-cat',
  'strawberry',
  'sailor',
  'chick',
  'golden-bao',
  'star',
  'seal',
] as const;
export type Sample = (typeof samples)[number];
export const codePattern = /^[A-F0-9]{16}$/;
export type Creation = {
  id: string;
  finish: Finish;
  state:
    | 'sending'
    | 'styling'
    | 'modeling'
    | 'ready'
    | 'failed'
    | 'removed'
    | 'blocked';
  created_at: number;
  code: string | null;
  source: Sample | null;
  featured: Sample | null;
};
export type StudioState = {
  member: boolean;
  admin: boolean;
  active: boolean;
  checkout: boolean;
  credits: number;
  paid?: boolean;
  jobs: Creation[];
  examples: { source: Sample; code: string; finish: Finish }[];
};
export type AdminJob = Creation & {
  email: string;
  cost: number;
  problem: string | null;
  plays: number;
};
export type Report = {
  keyStatus: 'ok' | 'missing' | 'rejected' | 'unavailable';
  jobs: AdminJob[];
  stats: {
    seeded: number;
    jobs: number;
    ready: number;
    failed: number;
    cost: number;
    plays: number;
    packs: number;
    published: number;
    referrals: number;
  };
  orders: {
    email: string;
    purchase: string;
    quantity: number;
    state: string;
    created_at: number;
  }[];
};
export function pending(job: Creation) {
  return ['styling', 'modeling', 'sending'].includes(job.state);
}
export function asset(key: string, thumb = false) {
  return (
    '/api/studio?key=' + encodeURIComponent(key) + (thumb ? '&preview=1' : '')
  );
}
export class StudioError extends Error {
  constructor(readonly status: number) {
    super(String(status));
  }
}

export async function studio<T = StudioState>(
  action: string,
  data: Record<string, unknown> = {}
): Promise<T> {
  const res = await fetch('/api/studio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...data }),
  });
  if (!res.ok) throw new StudioError(res.status);
  return res.json();
}

export function samplePhoto(id: Sample) {
  return id === 'orange-cat' || id === 'strawberry' || id === 'sailor'
    ? '/studio/' + id + '.jpg'
    : '/shop/' + id + '.webp';
}
