import { createFileRoute } from '@tanstack/react-router';
import { Frame, pageMeta } from '@/squishy/frame';
import { tr } from '@/squishy/language';
import { Studio, studioFaq } from '@/squishy/studio-page';
import css from '@/squishy/studio.css?url';

export const Route = createFileRoute('/create')({
  head: () => {
    const meta = pageMeta(
      tr('Squishy Maker – Make Your Own 3D Squishy Online'),
      '/create',
      tr(
        'Squishy maker online: turn a photo into a 3D squishy toy to squeeze and share. AI-powered, plays right in your browser.'
      ),
      '/og/home.png',
      tr('squishy maker, custom squishy, 3D squishy maker')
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
