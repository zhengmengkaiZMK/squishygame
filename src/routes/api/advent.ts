import { createFileRoute } from '@tanstack/react-router';
import { handleAdvent } from '@/squishy/advent.server';
export const Route = createFileRoute('/api/advent')({
  server: { handlers: { POST: ({ request }) => handleAdvent(request) } },
});
