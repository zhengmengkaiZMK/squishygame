import { createServerFn } from '@tanstack/react-start';
import { getRequestHeaders } from '@tanstack/react-start/server';
import { z } from 'zod';
import { auth } from '@/auth/auth';
import { resolveSetting, saveSettings } from '@/settings';
import { authApiMiddleware } from '@/middlewares/auth-middleware';
import { adminApiMiddleware } from '@/middlewares/admin-middleware';
import { products } from '@/squishy/products';
import { serverEnv } from '@/env/server';

export const membership = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await auth.api.getSession({ headers: getRequestHeaders() });
    if (!session?.user) return null;
    const { id, name, email, role, image } = session.user;
    return { id, name, email, role, image };
  }
);
export const signInOptions = createServerFn({ method: 'GET' }).handler(
  async () => ({
    google: Boolean(
      serverEnv.GOOGLE_CLIENT_ID && serverEnv.GOOGLE_CLIENT_SECRET
    ),
    local: import.meta.env.DEV && !process.env.MAIL_FROM,
  })
);
export const getIntros = createServerFn({ method: 'GET' }).handler(
  async () => ({
    shop: await resolveSetting('SHOP_INTRO'),
    blog: await resolveSetting('BLOG_INTRO'),
  })
);
export const updateIntros = createServerFn({ method: 'POST' })
  .middleware([adminApiMiddleware])
  .validator(z.object({ shop: z.string().max(160), blog: z.string().max(160) }))
  .handler(async ({ data }) => {
    await saveSettings({ SHOP_INTRO: data.shop, BLOG_INTRO: data.blog });
    return true;
  });
export const savedItems = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await auth.api.getSession({ headers: getRequestHeaders() });
    if (!session?.user) return null;
    const { env } = await import('cloudflare:workers');
    const rows = await env.DB.prepare(
      'SELECT product FROM shop_favorites WHERE user_id=? ORDER BY created_at DESC'
    )
      .bind(session.user.id)
      .all<{ product: string }>();
    return rows.results.map((r) => r.product);
  }
);
export const setSaved = createServerFn({ method: 'POST' })
  .middleware([authApiMiddleware])
  .validator(
    z.object({ product: z.enum(products.map((p) => p.id)), saved: z.boolean() })
  )
  .handler(async ({ data, context }) => {
    const { env } = await import('cloudflare:workers');
    if (data.saved)
      await env.DB.prepare(
        'INSERT OR IGNORE INTO shop_favorites VALUES (?,?,?)'
      )
        .bind(context.userId, data.product, Date.now())
        .run();
    else
      await env.DB.prepare(
        'DELETE FROM shop_favorites WHERE user_id=? AND product=?'
      )
        .bind(context.userId, data.product)
        .run();
    return true;
  });
