import { allBlogs } from 'content-collections';
import type { Blog } from 'content-collections';
import { eq } from 'drizzle-orm';
import { websiteConfig } from '@/config/website';
import { getDb } from '@/db';
import { blogPosts } from '@/db/app.schema';
import { baseLocale, getLocale, type Locale } from '@/lib/locale';

export type BlogPost = Blog & { locale: Locale; slug: string };

const DEFAULT_PAGE_SIZE = 6;

function getPageSize(): number {
  return websiteConfig.blog?.paginationSize ?? DEFAULT_PAGE_SIZE;
}

/**
 * DB-backed blog overrides (admin panel /admin/posts), merged over the
 * static content-collections posts. Cached briefly per isolate; invalidated
 * on admin save.
 */
interface BlogCache {
  rows: BlogPost[];
  loadedAt: number;
}

const CACHE_TTL_MS = 30_000;
let cache: BlogCache | null = null;

export function invalidateBlogCache(): void {
  cache = null;
}

function rowToPost(row: typeof blogPosts.$inferSelect): BlogPost {
  return {
    slug: row.slug,
    locale: row.locale as Locale,
    title: row.title,
    description: row.description ?? '',
    category: row.category ?? '',
    image: row.image ?? '',
    content: row.content,
    date: row.date,
    _meta: {
      fileName: `${row.slug}.${row.locale}.md`,
      filePath: `blog/${row.slug}.${row.locale}.md`,
      relativePath: `blog/${row.slug}.${row.locale}.md`,
      extension: 'md',
      directory: 'blog',
    },
  } as unknown as BlogPost;
}

async function getDbPosts(): Promise<BlogPost[]> {
  if (cache && Date.now() - cache.loadedAt < CACHE_TTL_MS) {
    return cache.rows;
  }
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.published, true));
    const rows_ = rows.map(rowToPost);
    cache = { rows: rows_, loadedAt: Date.now() };
    return rows_;
  } catch {
    return cache?.rows ?? [];
  }
}

function sortPosts(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

/**
 * All published posts for a locale: DB overrides replace static posts with
 * the same slug, remaining static posts are kept.
 */
export async function getSortedPosts(
  locale: Locale = getLocale()
): Promise<BlogPost[]> {
  const [dbPosts] = await Promise.all([getDbPosts()]);
  const staticPosts = allBlogs as BlogPost[];

  const merged = new Map<string, BlogPost>();
  if (locale !== baseLocale) {
    for (const post of [...staticPosts, ...dbPosts])
      if (post.locale === baseLocale) merged.set(post.slug, post);
  }
  for (const post of staticPosts) {
    if (post.locale !== locale) continue;
    merged.set(post.slug, post);
  }
  for (const post of dbPosts) {
    if (post.locale !== locale) continue;
    merged.set(post.slug, post);
  }
  return sortPosts([...merged.values()]);
}

export async function getPostBySlug(
  slug: string,
  locale: Locale = getLocale()
): Promise<BlogPost | undefined> {
  const [dbPosts] = await Promise.all([getDbPosts()]);
  const posts = allBlogs as BlogPost[];
  return (
    dbPosts.find((p) => p.slug === slug && p.locale === locale) ??
    posts.find((p) => p.slug === slug && p.locale === locale) ??
    dbPosts.find((p) => p.slug === slug && p.locale === baseLocale) ??
    posts.find((p) => p.slug === slug && p.locale === baseLocale)
  );
}

export async function getPaginatedPosts(page: number): Promise<{
  posts: BlogPost[];
  totalPages: number;
  currentPage: number;
}> {
  const pageSize = getPageSize();
  const sorted = await getSortedPosts();
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.max(1, Math.min(page, totalPages));
  const start = (currentPage - 1) * pageSize;
  return {
    posts: sorted.slice(start, start + pageSize),
    totalPages,
    currentPage,
  };
}

export async function getPostLocales(slug: string): Promise<Locale[]> {
  const [dbPosts] = await Promise.all([getDbPosts()]);
  const staticLocales = (allBlogs as BlogPost[])
    .filter((item) => item.slug === slug)
    .map((item) => item.locale);
  const dbLocales = dbPosts
    .filter((item) => item.slug === slug)
    .map((item) => item.locale);
  return [...new Set([...staticLocales, ...dbLocales])];
}
