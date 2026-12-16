import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { adminApiMiddleware } from '@/middlewares/admin-middleware';
import { authApiMiddleware } from '@/middlewares/auth-middleware';

export const feedbackLimit = 2000;
const message = z.string().trim().min(1).max(feedbackLimit);
const page = z.number().int().min(0).max(1000000);
const request = z.object({ id: z.uuid(), message });
export type FeedbackItem = {
  id: string;
  message: string;
  created_at: number;
  reply: string | null;
  replied_at: number | null;
  name?: string;
  email?: string;
};
const pageSize = 10;
function pageResult(rows: FeedbackItem[]) {
  return { items: rows.slice(0, pageSize), more: rows.length > pageSize };
}

export const submitFeedback = createServerFn({ method: 'POST' })
  .middleware([authApiMiddleware])
  .validator(request)
  .handler(async ({ context, data }) => {
    const { env } = await import('cloudflare:workers');
    const now = Date.now();
    // A retry of the same form must not create a second ticket.
    const saved = await env.DB.prepare(`
    INSERT INTO feedback (id,user_id,message,created_at)
    SELECT ?,?,?,? WHERE (SELECT count(*) FROM feedback WHERE user_id=? AND created_at>?) < 5
    ON CONFLICT(id) DO NOTHING RETURNING id`)
      .bind(
        data.id,
        context.userId,
        data.message,
        now,
        context.userId,
        now - 600000
      )
      .first();
    if (saved) return true;
    return !!(await env.DB.prepare(
      'SELECT 1 FROM feedback WHERE id=? AND user_id=? AND message=?'
    )
      .bind(data.id, context.userId, data.message)
      .first());
  });

export const myFeedback = createServerFn({ method: 'GET' })
  .middleware([authApiMiddleware])
  .validator(z.object({ page }))
  .handler(async ({ context, data }) => {
    const { env } = await import('cloudflare:workers');
    const result = await env.DB.prepare(`
    SELECT id,message,created_at,reply,replied_at FROM feedback
    WHERE user_id=? ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?`)
      .bind(context.userId, pageSize + 1, pageSize * data.page)
      .all<FeedbackItem>();
    return pageResult(result.results);
  });

export const adminFeedback = createServerFn({ method: 'GET' })
  .middleware([adminApiMiddleware])
  .validator(z.object({ page, filter: z.enum(['all', 'pending', 'answered']) }))
  .handler(async ({ data }) => {
    const { env } = await import('cloudflare:workers');
    const filter = {
      all: '',
      pending: 'WHERE (f.replied_at IS NULL)=1',
      answered: 'WHERE (f.replied_at IS NULL)=0',
    }[data.filter];
    const result = await env.DB.prepare(`
    SELECT f.id,f.message,f.created_at,f.reply,f.replied_at,u.name,u.email
    FROM feedback f JOIN user u ON u.id=f.user_id ${filter}
    ORDER BY f.created_at DESC,f.id DESC LIMIT ? OFFSET ?`)
      .bind(pageSize + 1, pageSize * data.page)
      .all<FeedbackItem>();
    return pageResult(result.results);
  });

export const replyFeedback = createServerFn({ method: 'POST' })
  .middleware([adminApiMiddleware])
  .validator(request)
  .handler(async ({ context, data }) => {
    const { env } = await import('cloudflare:workers');
    const saved = await env.DB.prepare(`
    UPDATE feedback SET reply=?,replied_at=?,replied_by=?
    WHERE id=? AND replied_at IS NULL RETURNING id`)
      .bind(data.message, Date.now(), context.userId, data.id)
      .first();
    return !!saved;
  });
