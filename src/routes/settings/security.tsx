import { tr } from '@/squishy/language';
import { createFileRoute, redirect } from '@tanstack/react-router';
import { authRouteMiddleware } from '@/middlewares/auth-middleware';
import { membership } from '@/api/club';
import { pageMeta } from '@/squishy/frame';
import { Profile } from '@/squishy/profile';
export const Route = createFileRoute('/settings/security')({
  server: { middleware: [authRouteMiddleware] },
  head: () => pageMeta(tr('My account')),
  loader: async () => {
    const user = await membership();
    if (!user) throw redirect({ to: '/auth/login' });
    return { user, saved: [] };
  },
  component: () => <Profile {...Route.useLoaderData()} tab="security" />,
});
