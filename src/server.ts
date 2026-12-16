import { codes, pageUrl } from '@/squishy/language';
import { cookieName, deLocalizeUrl } from '@/locale/paraglide/runtime';
import handler from '@tanstack/react-start/server-entry';
import { localeMiddleware } from '@/locale/middleware';

export default {
  async scheduled() {
    const { runStudio } = await import('./squishy/studio-queue.server');
    await runStudio();
  },
  async fetch(request: Request) {
    const url = new URL(request.url);
    // Send the www subdomain to the apex domain, preserving path and query.
    if (url.hostname === 'www.squishygame.org') {
      return new Response(null, {
        status: 301,
        headers: {
          Location: 'https://squishygame.org' + url.pathname + url.search,
        },
      });
    }
    // Remember the last language when returning to the bare homepage, including
    // checkout callbacks. A locale in the URL always takes precedence.
    if (
      request.method === 'GET' &&
      url.pathname === '/' &&
      request.headers.get('Sec-Fetch-Dest') === 'document'
    ) {
      const cookie = request.headers
        .get('Cookie')
        ?.split(';')
        .map((pair) => pair.trim())
        .find((pair) => pair.startsWith(cookieName + '='));
      const preferred = codes.find(
        (code) => cookie === cookieName + '=' + code
      );
      if (preferred && preferred !== 'en')
        return new Response(null, {
          status: 302,
          headers: {
            Location: pageUrl('/', preferred) + url.search,
            'Cache-Control': 'private, no-store',
            Vary: 'Cookie',
          },
        });
    }
    const response = await localeMiddleware(request, () =>
      handler.fetch(request, { context: { fromFetch: true } })
    );
    const path = deLocalizeUrl(url).pathname;
    const privateRoute =
      /^\/(admin|auth|dashboard|settings|api|_serverFn)(\/|$)/.test(path);
    // The shop loader also includes the visitor's saved product IDs.
    if (!privateRoute && path !== '/shop') return response;
    const headers = new Headers(response.headers);
    headers.set('Cache-Control', 'private, no-store');
    if (privateRoute) headers.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
