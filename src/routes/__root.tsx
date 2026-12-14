import { tr, languageTag, pageUrl } from '@/squishy/language';
import type { QueryClient } from '@tanstack/react-query';
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
} from '@tanstack/react-router';
import { ClarityAnalytics } from '@/components/analytics/clarity-analytics';
import { base } from '@/squishy/catalog';
import css from '@/squishy/site.css?url';
// Keep local previews out of the live project unless explicitly configured.
const clarityId =
  import.meta.env.VITE_CLARITY_PROJECT_ID ??
  (base === 'https://squishygame.org' ? 'zsqejrqkgy' : undefined);

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    head: () => ({
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#12b6f5' },
      ],
      links: [
        { rel: 'stylesheet', href: css },
        { rel: 'icon', href: '/toys/dumpling-sm.webp' },
      ],
    }),
    shellComponent: ({ children }) => (
      <html lang={languageTag()}>
        <head>
          <HeadContent />
          <script
            defer
            src="https://www.pvuv.ai/f.js"
            data-site="UyXSDk5z"
            data-api="https://in.pvuv.ai"
          />
          <ClarityAnalytics projectId={clarityId} />
        </head>
        <body>
          {children}
          <Scripts />
        </body>
      </html>
    ),
    component: Outlet,
    notFoundComponent: () => (
      <main>
        <h1>{tr('Page not found')}</h1>
        <a href={pageUrl('/')}>{tr('Back to Squishy')}</a>
      </main>
    ),
  }
);
