import { createFileRoute } from '@tanstack/react-router';
import { Frame, pageMeta } from '@/squishy/frame';
import { tr } from '@/squishy/language';
import { Studio, studioFaq } from '@/squishy/studio-page';
import css from '@/squishy/studio.css?url';

export const Route = createFileRoute('/create')({
  head: () => {
    const meta = pageMeta(
      tr('Make your own 3D squishy'),
      '/create',
      tr('Turn a photo into a 3D squishy to play with and share.'),
      '/og/home.png',
      tr('Custom squishy')
    );
    return {
      ...meta,
      links: [...meta.links, { rel: 'stylesheet', href: css }],
      scripts: [
        {
          type: 'application/ld+json',
          children: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: studioFaq().map(([name, text]) => ({
              '@type': 'Question',
              name,
              acceptedAnswer: { '@type': 'Answer', text },
            })),
          }),
        },
      ],
    };
  },
  component: () => (
    <Frame active="create">
      <Studio />
    </Frame>
  ),
});
