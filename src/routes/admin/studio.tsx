import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { languageTag, tr, pageUrl } from '@/squishy/language';
import { studio, type Report } from '@/squishy/studio';
import { stateLabel } from '@/squishy/studio-shelf';

export const Route = createFileRoute('/admin/studio')({
  ssr: false,
  component: AdminStudio,
});
function AdminStudio() {
  const [page, go] = useState(0);
  const [busy, wait] = useState(false);
  const [notice, tell] = useState('');
  const { data, isError, refetch } = useQuery({
    queryKey: ['studio-report', page],
    queryFn: () => studio<Report>('report', { page }),
    retry: 1,
  });
  async function change(id: string, action: string) {
    if (!confirm(tr('Confirm this action?'))) return;
    wait(true);
    try {
      await studio(action, { id });
      tell(tr('Done'));
      await refetch();
    } catch {
      tell(tr('Please try again.'));
    } finally {
      wait(false);
    }
  }
  if (!data) return <p>{tr(isError ? 'Please try again.' : 'Loading…')}</p>;
  const s = data.stats;
  const date = (n: number) => new Date(n * 1000).toLocaleString(languageTag());
  return (
    <div className="studio-report">
      <h2>{tr('Squishy Studio')}</h2>
      <p>
        {tr('Jobs · {0}', s.jobs)} · {tr('Ready')} {s.ready || 0} (
        {Math.round((100 * s.ready) / (s.jobs || 1))}%) · {tr('Failed')}{' '}
        {s.failed || 0} · {tr('Estimated AI cost')} $
        {((s.cost || 0) / 10000).toFixed(2)}
      </p>
      <p>
        {tr('Shared')} {s.published || 0} · {tr('Opens')} {s.plays || 0} ·{' '}
        {tr('Paid packs')} {s.packs} · ${(s.packs * 9.9).toFixed(2)}
      </p>
      <p>
        {tr('Orders from shared toys')} · {s.referrals} / {s.packs}
      </p>
      {data.keyStatus !== 'ok' ? (
        <p role="alert">
          {tr(
            data.keyStatus === 'missing'
              ? 'Missing secret'
              : data.keyStatus === 'rejected'
                ? 'fal.ai rejected this API key.'
                : 'Could not verify the fal.ai key.'
          )}{' '}
          · STUDIO_FAL_KEY{' '}
          <button type="button" className="soft" onClick={() => void refetch()}>
            {tr('Refresh')}
          </button>
        </p>
      ) : !s.seeded ? (
        <button
          type="button"
          className="soft"
          disabled={busy}
          onClick={() => change('', 'samples')}
        >
          {tr('Claim 2 sample credits once')}
        </button>
      ) : (
        <a href={pageUrl('/create#make')}>{tr('Create my squishy')} →</a>
      )}
      <output>{notice}</output>
      {data.jobs.map((j) => (
        <article key={j.id}>
          <b>{j.email}</b> · {date(j.created_at)} · {tr(j.finish)} ·{' '}
          {stateLabel(j)} {j.problem} · ${(j.cost / 10000).toFixed(4)}
          <div>
            {j.code && (
              <a href={pageUrl('/create#play=' + j.code)}>
                {tr('Play')} ({j.plays})
              </a>
            )}
            {j.state === 'ready' && (
              <button
                type="button"
                className="soft"
                disabled={busy}
                onClick={() => change(j.id, 'block')}
              >
                {tr('Block')}
              </button>
            )}
            {['ready', 'blocked'].includes(j.state) && (
              <button
                type="button"
                className="soft"
                disabled={busy}
                onClick={() => change(j.id, 'grant')}
              >
                {tr('Restore one credit')}
              </button>
            )}
          </div>
        </article>
      ))}
      <h3>{tr('Orders')}</h3>
      {data.orders.map((o) => (
        <article key={o.purchase}>
          {o.email} · {date(o.created_at)} · {tr(o.state)} · ×{o.quantity}
          <br />
          <small>{o.purchase}</small>
        </article>
      ))}
      <div className="admin-tools">
        <button type="button" disabled={!page} onClick={() => go(page - 1)}>
          ←
        </button>{' '}
        {page + 1}{' '}
        <button
          type="button"
          disabled={Math.max(data.orders.length, data.jobs.length) < 20}
          onClick={() => go(page + 1)}
        >
          →
        </button>
      </div>
    </div>
  );
}
