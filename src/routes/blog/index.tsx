import { tr, languageTag, pageUrl } from '@/squishy/language';
import { createFileRoute } from '@tanstack/react-router';
import { IconArrowRight } from '@tabler/icons-react';
import { Frame, pageMeta } from '@/squishy/frame';
import { fetchBlogPosts } from '@/api/content';
import { getIntros } from '@/api/club';
export const Route = createFileRoute('/blog/')({
  head: () =>
    pageMeta(
      tr('Squishy Blog'),
      '/blog',
      tr(
        'Play tips, Advent gift ideas and guides for playing with squishies and making your own online.'
      )
    ),
  validateSearch: (s: Record<string, unknown>) => ({
    page:
      Number.isSafeInteger(s.page) && Number(s.page) > 1
        ? Number(s.page)
        : undefined,
  }),
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: async ({ deps }) => {
    const [data, intros] = await Promise.all([
      fetchBlogPosts({ data: deps.page ?? 1 }),
      getIntros(),
    ]);
    return { ...data, intro: intros.blog };
  },
  component: Blog,
});
function Blog() {
  const { posts, currentPage, totalPages, intro } = Route.useLoaderData();
  return (
    <Frame
      active="blog"
      title={tr('Squishy Blog')}
      intro={
        intro ||
        tr('Play tips, little gift ideas and stories from the toy shelf.')
      }
    >
      <div className="posts">
        {posts.map((p) => (
          <a key={p.slug} href={pageUrl('/blog/' + p.slug)} className="post">
            <div className="cover">
              <img src={p.image || '/toys/dumpling.webp'} alt="" />
            </div>
            <div className="post-copy">
              <span>
                {p.category || tr('Stories')} ·{' '}
                {new Date(p.date).toLocaleDateString(languageTag(), {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  timeZone: 'UTC',
                })}
              </span>
              <h2>{p.title}</h2>
              <p>{p.description}</p>
              <strong>
                {tr('Read story')} <IconArrowRight size={19} />
              </strong>
            </div>
          </a>
        ))}
      </div>
      {!posts.length && <p className="panel">{tr('No stories yet.')}</p>}
      {totalPages > 1 && (
        <div className="pills">
          {currentPage > 1 && (
            <a href={pageUrl('/blog?page=' + (currentPage - 1))}>
              {tr('Previous')}
            </a>
          )}
          {currentPage < totalPages && (
            <a href={pageUrl('/blog?page=' + (currentPage + 1))}>
              {tr('Next')}
            </a>
          )}
        </div>
      )}
    </Frame>
  );
}
