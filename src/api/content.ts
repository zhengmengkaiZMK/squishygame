import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getPaginatedPosts, getPostBySlug, getPostLocales } from '@/lib/blog';
import { getLegalPage } from '@/lib/pages';
import { renderMarkdown } from '@/lib/markdown';

/**
 * Public, client-safe data accessors for routes. Route modules ship to the
 * browser, so they must never statically import @/lib/blog (which reaches
 * the D1 database). These server functions keep the db on the server;
 * during SSR they execute in-process, during client navigation they run
 * as RPC.
 */

/** Paginated blog list for the current locale. */
export const fetchBlogPosts = createServerFn({ method: 'GET' })
  .validator(z.number().int().min(1))
  .handler(async ({ data }) => getPaginatedPosts(data));

/** Blog detail (with rendered markdown + available locales) or null. */
export const fetchBlogPost = createServerFn({ method: 'GET' })
  .validator(z.string().min(1))
  .handler(async ({ data }) => {
    const post = await getPostBySlug(data);
    if (!post) return null;
    const markdown = await renderMarkdown(post.content);
    const locales = await getPostLocales(data);
    return { ...post, markdown, locales };
  });

/** Legal page (privacy/terms/cookie) with admin override support, or null. */
export const fetchLegalPage = createServerFn({ method: 'GET' })
  .validator(z.enum(['privacy', 'terms', 'cookie']))
  .handler(async ({ data }) => (await getLegalPage(data)) ?? null);
