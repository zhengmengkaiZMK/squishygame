import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { tr, pageUrl, languageTag } from './language';
import { studio, asset, pending, type Creation } from './studio';

export function useStudio(order?: string) {
  return useQuery({
    queryKey: ['studio', order],
    queryFn: () => studio('status', { order }),
    retry: 1,
    enabled: typeof window !== 'undefined',
    refetchInterval: (q) => (q.state.data?.jobs.some(pending) ? 8000 : false),
  });
}
export function stateLabel(job: Creation) {
  return tr(
    {
      sending: 'Preparing…',
      styling: 'Sculpting the character…',
      modeling: 'Building the 3D toy…',
      ready: 'Ready',
      failed: 'Creation failed. Credit returned.',
      removed: 'Deleted',
      blocked: 'Blocked',
    }[job.state]
  );
}

// Estimated stage cutoffs, in seconds since the job started, with the
// percentage shown when each stage completes. Percentages creep toward 97%
// while work is in flight; only a finished job ever shows 100%.
const STAGES: [number, number][] = [
  [15, 12],
  [105, 55],
  [345, 97],
];
function progressPercent(created: number, now: number) {
  const t = Math.max(0, now / 1000 - created);
  let at = 0;
  let percent = 3;
  for (const [end, reach] of STAGES) {
    if (t < end)
      return Math.round(percent + ((t - at) / (end - at)) * (reach - percent));
    at = end;
    percent = reach;
  }
  return 97;
}
export function StudioProgress({ job }: { job: Creation }) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const moving =
    job.state === 'sending' ||
    job.state === 'styling' ||
    job.state === 'modeling';
  if (!moving && job.state !== 'ready')
    return <output>{stateLabel(job)}</output>;
  const percent =
    job.state === 'ready'
      ? 100
      : now
        ? progressPercent(job.created_at, now)
        : 0;
  return (
    <output className="studio-progress">
      <span className="studio-progress-label">
        {stateLabel(job)} · {percent}%
      </span>
      <div className="studio-progress-bar" aria-hidden="true">
        <i style={{ width: percent + '%' }} />
      </div>
    </output>
  );
}
export function StudioShelf() {
  const { data } = useStudio();
  return (
    <section className="panel studio-shelf">
      <h2>{tr('My creations')}</h2>
      {data && <p>{tr('Creations left · {0}', data.credits)}</p>}
      <div>
        {data?.jobs.map((j) => (
          <a key={j.id} href={pageUrl('/create#mine=' + j.id)}>
            {j.state === 'ready' && (
              <img
                width="88"
                height="88"
                src={asset(j.id, true)}
                alt={tr(j.finish)}
                loading="lazy"
              />
            )}
            {stateLabel(j)} ·{' '}
            {new Date(j.created_at * 1000).toLocaleDateString(languageTag())}
          </a>
        ))}
      </div>
      <a className="primary" href={pageUrl('/create#make')}>
        {tr('Squishy Studio')} →
      </a>
    </section>
  );
}
