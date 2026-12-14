/**
 * One-shot IndexNow bulk submission: reads the live sitemap and submits
 * every URL to IndexNow (Bing, Yandex, Seznam, Naver, Ecosia).
 *
 * Usage: tsx scripts/indexnow-submit.ts [https://squishygame.org]
 */
import { INDEXNOW_KEY } from '../src/squishy/indexnow-key';

const base = process.argv[2] ?? 'https://squishygame.org';

async function main() {
  const res = await fetch(base + '/sitemap.xml');
  if (!res.ok) throw new Error(`sitemap fetch failed: HTTP ${res.status}`);
  const xml = await res.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (!urls.length) throw new Error('sitemap has no <loc> entries');

  const submit = await fetch('https://api.indexnow.org/indexnow.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: new URL(base).host,
      key: INDEXNOW_KEY,
      urlList: urls,
    }),
  });
  if (submit.status === 200 || submit.status === 202) {
    console.log(
      `submitted ${urls.length} URLs in one batch => HTTP ${submit.status}`
    );
    return;
  }

  // Bing's batch POST endpoint intermittently rejects requests with a
  // 400 "services unavailable" page while single-URL GET keeps working.
  console.log(
    `batch POST => HTTP ${submit.status}, falling back to per-URL GET`
  );
  let ok = 0;
  for (const url of urls) {
    const r = await fetch(
      'https://api.indexnow.org/indexnow?url=' +
        encodeURIComponent(url) +
        '&key=' +
        INDEXNOW_KEY
    );
    if (r.status === 200 || r.status === 202) ok++;
    else console.log(`  ${url} => HTTP ${r.status}`);
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  console.log(`submitted ${ok}/${urls.length} URLs via GET`);
  if (ok < urls.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
