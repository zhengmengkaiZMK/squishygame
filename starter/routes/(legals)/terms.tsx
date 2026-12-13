import { createFileRoute, notFound } from '@tanstack/react-router';
import Container from '@/components/layout/container';
import { MarkdownPage } from '@/components/page/markdown-page';
import { getPageLocales } from '@/lib/pages';
import { fetchLegalPage } from '@/api/content';
import { renderMarkdown } from '@/lib/markdown';
import { websiteConfig } from '@/config/website';
import { seo } from '@/lib/seo';

export const Route = createFileRoute('/(legals)/terms')({
  loader: async () => {
    const page = await fetchLegalPage({ data: 'terms' });
    if (!page) throw notFound();
    return { page, markdown: await renderMarkdown(page.content) };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.page;
    if (!p) return {};
    return seo('/terms', {
      title: `${p.title} | ${websiteConfig.metadata?.name}`,
      description: p.description,
      canonicalLocale: p.locale,
      alternateLocales: getPageLocales('terms'),
    });
  },
  component: TermsPage,
});

function TermsPage() {
  const { page, markdown } = Route.useLoaderData();
  if (!page) throw notFound();
  return (
    <Container className="py-16 px-4">
      <MarkdownPage page={page} markdown={markdown} />
    </Container>
  );
}
