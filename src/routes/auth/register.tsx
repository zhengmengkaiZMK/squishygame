import { tr } from '@/squishy/language';
import { createFileRoute } from '@tanstack/react-router';
import { guestRouteMiddleware } from '@/middlewares/guest-middleware';
import { signInOptions } from '@/api/club';
import { pageMeta } from '@/squishy/frame';
import { SignIn } from '@/squishy/sign-in';
export const Route = createFileRoute('/auth/register')({
  server: { middleware: [guestRouteMiddleware] },
  head: () => pageMeta(tr('Register')),
  loader: () => signInOptions(),
  validateSearch: (
    s: Record<string, unknown>
  ): { next?: string; token?: string; error?: string } => ({
    next:
      s.next === 'studio' ||
      s.next === 'feedback' ||
      s.next === 'shop' ||
      s.next === 'draw'
        ? s.next
        : undefined,
    token: typeof s.token === 'string' ? s.token : undefined,
    error: typeof s.error === 'string' ? s.error : undefined,
  }),
  component: AuthPage,
});
function AuthPage() {
  const { next, token, error } = Route.useSearch();
  return (
    <SignIn
      {...Route.useLoaderData()}
      mode="register"
      token={token}
      shop={next === 'shop'}
      draw={next === 'draw'}
      studio={next === 'studio'}
      feedback={next === 'feedback'}
      error={error}
    />
  );
}
