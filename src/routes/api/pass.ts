import { createFileRoute } from '@tanstack/react-router';
import { handlePass } from '@/squishy/pass.server';

export const Route = createFileRoute('/api/pass')({
  server: { handlers: { POST: ({ request }) => handlePass(request) } },
});
