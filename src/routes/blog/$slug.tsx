import {
  tr,
  languageTag,
  pageUrl,
  codes,
  languageLinks,
} from '@/squishy/language';
import { createFileRoute, notFound } from '@tanstack/react-router';
import { Frame, pageMeta } from '@/squishy/frame';
import { base } from '@/squishy/catalog';
import { fetchBlogPost } from '@/api/content';
export const Route = createFileRoute('/blog/$slug')({
  loader: async ({ params }) => {
    const post = await fetchBlogPost({ data: params.slug });
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData: p }) =>
    p
      ? {
          ...pageMeta(
            p.title,
            '/blog/' + p.slug,
            p.description,
            p.image || undefined
          ),
          links: languageLinks(
            '/blog/' + p.slug,
            p.locales,
            codes.find((code) => code === p.locale)
          ),
          scripts: [
            {
              type: 'application/ld+json',
              children: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'BlogPosting',
                headline: p.title,
                description: p.description,
                image: p.image ? base + p.image : base + '/og/home.png',
                datePublished: new Date(p.date).toISOString(),
                url: base + pageUrl('/blog/' + p.slug),
                inLanguage: p.locale,
                author: { '@type': 'Organization', name: 'Squishy' },
                publisher: { '@type': 'Organization', name: 'Squishy' },
                isPartOf: { '@id': base + '/#site' },
              }).replaceAll('<', '\\u003c'),
            },
          ],
        }
      : pageMeta(tr('Story not found')),
  component: Story,
});
function Story() {
  const p = Route.useLoaderData();
  return (
    <Frame active="blog">
      <article className="panel story">
        <a href={pageUrl('/blog')}>{tr('← Squishy Blog')}</a>
        <div className="story-top">
          <div>
            <strong>{p.category}</strong>
            <h1>{p.title}</h1>
            <time>
              {new Date(p.date).toLocaleDateString(languageTag(), {
                dateStyle: 'long',
                timeZone: 'UTC',
              })}
            </time>
          </div>
          <img src={p.image || '/toys/dumpling.webp'} alt={p.title} />
        </div>
        <div
          lang={p.locale}
          dangerouslySetInnerHTML={{ __html: p.markdown.markup }}
        />
        <a
          href={pageUrl(
            p.slug === 'three-ways-to-squeeze' ? '/dumpling-squishy' : '/'
          )}
          className="primary"
        >
          {tr('Back to play')}
        </a>
      </article>
    </Frame>
  );
}
