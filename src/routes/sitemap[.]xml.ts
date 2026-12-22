import { createFileRoute } from '@tanstack/react-router';
import { codes, pageUrl } from '@/squishy/language';
import { base } from '@/squishy/catalog';
import { getSortedPosts } from '@/lib/blog';
export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const paths: string[] = [];
        // Let the first locale populate the shared published-post cache.
        for (const code of codes) {
          const posts = await getSortedPosts(code);
          const localized = [
            '/',
            '/dumpling-squishy',
            '/create',
            '/pricing',
            '/shop',
            '/blog',
            '/terms',
            '/privacy',
            ...posts
              .filter((p) => p.locale === code)
              .map((p) => '/blog/' + encodeURIComponent(p.slug)),
          ];
          paths.push(...localized.map((path) => pageUrl(path, code)));
        }
        return new Response(
          '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
            paths
              .map((path) => '<url><loc>' + base + path + '</loc></url>')
              .join('') +
            '</urlset>',
          { headers: { 'Content-Type': 'application/xml' } }
        );
      },
    },
  },
});
