import { INDEXNOW_KEY } from './indexnow-key';

/**
 * Notify IndexNow (Bing, Yandex, Seznam, Naver, Ecosia) that the given
 * absolute URLs changed. Fire-and-forget: submission failures never block
 * or fail the caller, and engines also recrawl via sitemap anyway.
 *
 * Uses one GET request per URL. Bing's batch POST endpoint intermittently
 * returns 400 "services unavailable" while single-URL GET keeps working.
 */
export function pingIndexNow(urls: string[]) {
  for (const url of urls.slice(0, 10)) {
    void fetch(
      'https://api.indexnow.org/indexnow?url=' +
        encodeURIComponent(url) +
        '&key=' +
        INDEXNOW_KEY
    ).catch(() => {});
  }
}
