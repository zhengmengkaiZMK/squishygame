import { tr, pageUrl } from '@/squishy/language';
import {
  createFileRoute,
  Outlet,
  useRouterState,
} from '@tanstack/react-router';
import { adminRouteMiddleware } from '@/middlewares/admin-middleware';
import { Frame, pageMeta } from '@/squishy/frame';
import { Toaster } from 'sonner';
export const Route = createFileRoute('/admin')({
  server: { middleware: [adminRouteMiddleware] },
  head: () => pageMeta(tr('Administration')),
  component: Admin,
});
function Admin() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <Frame title={tr('Admin')}>
      <div className="admin">
        <div className="admin-links">
          {[
            ['/admin/studio', tr('Squishy Studio')],
            ['/admin/posts', tr('Blog posts')],
            ['/admin/users', tr('Users')],
            ['/admin/feedback', tr('User feedback')],
            ['/admin/insights', tr('Data insights')],
            ['/admin/settings', tr('Site settings')],
          ].map(([href, label]) => (
            <a
              key={href}
              href={pageUrl(href)}
              aria-current={path === href ? 'page' : undefined}
            >
              {label}
            </a>
          ))}
        </div>
        <div className="panel">
          <Outlet />
        </div>
      </div>
      <Toaster richColors />
    </Frame>
  );
}
