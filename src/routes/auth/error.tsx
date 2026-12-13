import { createFileRoute, redirect } from '@tanstack/react-router';
export const Route = createFileRoute('/auth/error')({
  beforeLoad: () => {
    throw redirect({ to: '/auth/login', search: { error: 'invalid_link' } });
  },
});
