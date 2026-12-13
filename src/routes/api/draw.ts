import { createFileRoute } from '@tanstack/react-router';
import { handleDraw } from '@/squishy/draw.server';
export const Route = createFileRoute('/api/draw')({
  server: { handlers: { POST: ({ request }) => handleDraw(request) } },
});
