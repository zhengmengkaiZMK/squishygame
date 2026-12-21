import { createFileRoute } from '@tanstack/react-router';
import { Frame, pageMeta } from '@/squishy/frame';
import { pageUrl, tr } from '@/squishy/language';
import { privacyDoc } from '@/squishy/legal';
import { LegalBody } from '@/squishy/legal-view';

export const Route = createFileRoute('/privacy')({
  head: () => ({
    ...pageMeta(tr('Privacy Policy'), '/privacy'),
  }),
  component: Privacy,
});

function Privacy() {
  const doc = privacyDoc();
  return (
    <Frame title={doc.title}>
      <LegalBody
        doc={doc}
        otherHref={pageUrl('/terms')}
        otherLabel={tr('Terms of Service')}
      />
    </Frame>
  );
}
