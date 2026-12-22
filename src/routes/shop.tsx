import { tr, pageUrl } from '@/squishy/language';
import { createFileRoute } from '@tanstack/react-router';
import { Frame, pageMeta } from '@/squishy/frame';
import { getIntros } from '@/api/club';
export const Route = createFileRoute('/shop')({
  head: () => ({
    ...pageMeta(
      tr('Squishy Shop'),
      '/shop',
      tr(
        'The Squishy shop is empty right now — nothing is on sale. Play free 3D squishy games in your browser instead.'
      ),
      '/og/shop.png',
      tr('Squishy Toys')
    ),
  }),
  loader: async () => {
    const intro = await getIntros();
    return { intro: intro.shop };
  },
  component: Shop,
});
function Shop() {
  const { intro } = Route.useLoaderData();
  return (
    <Frame
      title={tr('Squishy Shop')}
      active="shop"
      intro={
        intro ||
        tr(
          'The Squishy shop is empty right now — nothing is on sale. Play free 3D squishy games in your browser instead.'
        )
      }
    >
      <div className="panel info">
        <h2>{tr('Nothing here yet')}</h2>
        <p>
          {tr(
            'We are restocking the shop. Check back soon, or squeeze a free toy right now.'
          )}
        </p>
        <a className="primary" href={pageUrl('/')}>
          {tr('Play free squishy games')} →
        </a>
      </div>
    </Frame>
  );
}
