import { createFileRoute } from '@tanstack/react-router';
import { Playground } from '@/squishy/playground';
import { info } from '@/squishy/seo';
export const Route = createFileRoute('/')({
  head: () => info(false).head,
  component: () => <Playground special={false} />,
});
