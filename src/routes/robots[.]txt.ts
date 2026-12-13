import { createFileRoute } from '@tanstack/react-router';
import { base } from '@/squishy/catalog';
export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () =>
        new Response(
          ['Googlebot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', '*']
            .map((bot) => 'User-agent: ' + bot)
            .join('\n') +
            '\nAllow: /\nDisallow: /api/\n\nSitemap: ' +
            base +
            '/sitemap.xml\n',
          { headers: { 'Content-Type': 'text/plain' } }
        ),
    },
  },
});
