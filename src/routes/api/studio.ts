import { createFileRoute } from '@tanstack/react-router';
import { handleStudio } from '@/squishy/studio.server';
export const Route = createFileRoute('/api/studio')({
  server: {
    handlers: {
      GET: ({ request }) => handleStudio(request),
      POST: ({ request }) => handleStudio(request),
    },
  },
});
