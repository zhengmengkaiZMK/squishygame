import { useQuery } from '@tanstack/react-query';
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
