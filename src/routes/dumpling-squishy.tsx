import { createFileRoute } from '@tanstack/react-router';
import { Playground } from '@/squishy/playground';
import { info } from '@/squishy/seo';
export const Route = createFileRoute('/dumpling-squishy')({
  head: () => info(true).head,
  component: () => <Playground special={true} />,
});
