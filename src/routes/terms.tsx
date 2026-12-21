import { createFileRoute } from '@tanstack/react-router';
import { Frame, pageMeta } from '@/squishy/frame';
import { pageUrl, tr } from '@/squishy/language';
import { tosDoc } from '@/squishy/legal';
import { LegalBody } from '@/squishy/legal-view';

export const Route = createFileRoute('/terms')({
  head: () => ({
    ...pageMeta(tr('Terms of Service'), '/terms'),
  }),
  component: Terms,
});

function Terms() {
  const doc = tosDoc();
  return (
    <Frame title={doc.title}>
      <LegalBody
        doc={doc}
        otherHref={pageUrl('/privacy')}
        otherLabel={tr('Privacy Policy')}
      />
    </Frame>
  );
}
