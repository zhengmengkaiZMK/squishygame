import { createServerFn } from '@tanstack/react-start';
import { nanoid } from 'nanoid';
import { z } from 'zod';
import { desc, eq } from 'drizzle-orm';
import { adminApiMiddleware } from '@/middlewares/admin-middleware';
import { getDb } from '@/db';
import { blogPosts } from '@/db/app.schema';
import { invalidateBlogCache } from '@/lib/blog';
import { base } from '@/squishy/catalog';
import { pingIndexNow } from '@/squishy/indexnow';

const savePostSchema = z.object({
  id: z.string().optional(), // present = edit existing
  slug: z
    .string()
    .min(1)
    .max(120)
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/i,
      'Only letters, numbers and hyphens are allowed.'
    ),
  locale: z.enum(['en', 'zh', 'ja', 'es', 'fr', 'pt', 'de', 'it']),
  title: z.string().trim().min(1).max(300),
  description: z.string().max(1000).optional().default(''),
  category: z.string().max(100).optional().default(''),
  image: z.string().max(500).optional().default(''),
  content: z.string().trim().min(1).max(90000),
  date: z.string(), // yyyy-mm-dd
  published: z.boolean().default(true),
});

/**
 * Admin: list all blog posts (any locale, published or not).
 */
export const adminListPosts = createServerFn({ method: 'GET' })
  .middleware([adminApiMiddleware])
  .handler(async () => {
    const db = getDb();
    const rows = await db
      .select()
      .from(blogPosts)
      .orderBy(desc(blogPosts.updatedAt));
    return rows;
  });

/**
 * Admin: create or update a blog post.
 */
export const adminSavePost = createServerFn({ method: 'POST' })
  .middleware([adminApiMiddleware])
  .validator(savePostSchema)
  .handler(async ({ data }) => {
    const db = getDb();
    const now = new Date();
    const date = new Date(`${data.date}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) {
      throw new Error('Invalid date. Use yyyy-mm-dd.');
    }

    // Reject duplicate slug+locale (excluding the post being edited).
    const existing = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.slug, data.slug));
    const duplicate = existing.find(
      (row) => row.locale === data.locale && row.id !== data.id
    );
    if (duplicate) {
      throw new Error(`slug "${data.slug}" in ${data.locale} already exists`);
    }

    if (data.id) {
      await db
        .update(blogPosts)
        .set({
          slug: data.slug,
          locale: data.locale,
          title: data.title,
          description: data.description || null,
          category: data.category || null,
          image: data.image || null,
          content: data.content,
          date,
          published: data.published,
          updatedAt: now,
        })
        .where(eq(blogPosts.id, data.id));
    } else {
      await db.insert(blogPosts).values({
        id: nanoid(21),
        slug: data.slug,
        locale: data.locale,
        title: data.title,
        description: data.description || null,
        category: data.category || null,
        image: data.image || null,
        content: data.content,
        date,
        published: data.published,
        createdAt: now,
        updatedAt: now,
      });
    }

    invalidateBlogCache();
    const prefix = data.locale === 'en' ? '' : '/' + data.locale;
    pingIndexNow([
      base + prefix + '/blog/' + encodeURIComponent(data.slug),
      base + prefix + '/blog',
    ]);
    return { success: true };
  });

/**
 * Admin: delete a blog post by id.
 */
export const adminDeletePost = createServerFn({ method: 'POST' })
  .middleware([adminApiMiddleware])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const db = getDb();
    await db.delete(blogPosts).where(eq(blogPosts.id, data.id));
    invalidateBlogCache();
    return { success: true };
  });
