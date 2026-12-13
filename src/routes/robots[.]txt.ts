import { createFileRoute } from '@tanstack/react-router';
import { base } from '@/squishy/catalog';
export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () =>
        new Response(
          (
            [
              // Search engines
              'Googlebot',
              'Bingbot',
              // AI answer engines and model crawlers (GEO)
              'GPTBot',
              'ChatGPT-User',
              'OAI-SearchBot',
              'ClaudeBot',
              'Claude-User',
              'Claude-Search',
              'anthropic-ai',
              'PerplexityBot',
              'Perplexity-User',
              'Google-Extended',
              'Applebot-Extended',
              'Meta-ExternalAgent',
              'Amazonbot',
              'CCBot',
              'Bytespider',
              // Everything else
              '*',
            ] as const
          )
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
