import { tr } from '@/squishy/language';
import { createFileRoute } from '@tanstack/react-router';
import { Frame, pageMeta } from '@/squishy/frame';
import { Shelf } from '@/squishy/shelf';
import { products } from '@/squishy/products';
import { getIntros, savedItems } from '@/api/club';
export const Route = createFileRoute('/shop')({
  head: () => ({
    ...pageMeta(
      tr('Squishy Toys – Shop Dumplings, Animals & More'),
      '/shop',
      tr(
        'Compare physical squishy toys from TabaSquishy and Funny Squishy. Browse dumplings, animals and food designs and shop directly with each seller.'
      ),
      '/og/shop.png',
      tr('Squishy Toys')
    ),
    scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: tr('Squishy Toys'),
          itemListElement: products.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: tr(p.name),
            url: p.link,
          })),
        }),
      },
    ],
  }),
  loader: async () => {
    const [saved, intro] = await Promise.all([savedItems(), getIntros()]);
    return { saved, intro: intro.shop };
  },
  component: Shop,
});
function Shop() {
  const { saved, intro } = Route.useLoaderData();
  return (
    <Frame
      title={tr('Squishy Toys')}
      active="shop"
      intro={
        intro ||
        tr(
          'Real squishies for your shelf. Pick a toy to shop directly with its seller.'
        )
      }
    >
      <Shelf initial={saved} />
      <div className="panel info">
        <h2>{tr('Where do I buy these toys?')}</h2>
        <p>
          {tr(
            'Each toy opens its listing at TabaSquishy or Funny Squishy. Check the current price, stock and shipping there. The seller handles checkout, delivery and returns.'
          )}
        </p>
        <h2>{tr('Can I send one through Advent?')}</h2>
        <p>
          {tr(
            'Advent gifts are digital. To send a physical toy, enter your friend’s shipping address at the seller’s checkout.'
          )}
        </p>
      </div>
    </Frame>
  );
}
