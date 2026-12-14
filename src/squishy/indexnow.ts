import { base } from './catalog';

// Bing IndexNow shared key. The matching plain-text key file is served at
// /<key>.txt so engines can verify host ownership before accepting pings.
export const INDEXNOW_KEY = '42b62cb382a4446a81ab8023af5acf8c';

/**
 * Notify IndexNow (Bing, Yandex, Seznam, Naver, Ecosia) that the given
 * absolute URLs changed. Fire-and-forget: submission failures never block
 * or fail the caller, and engines also recrawl via sitemap anyway.
 */
export function pingIndexNow(urls: string[]) {
  if (!urls.length) return;
  void fetch('https://api.indexnow.org/indexnow.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: new URL(base).host,
      key: INDEXNOW_KEY,
      urlList: urls.slice(0, 10000),
    }),
  }).catch(() => {});
}
