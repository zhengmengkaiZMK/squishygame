/**
 * One-shot IndexNow bulk submission: reads the live sitemap and submits
 * every URL to IndexNow (Bing, Yandex, Seznam, Naver, Ecosia).
 *
 * Usage: tsx scripts/indexnow-submit.ts [https://squishygame.org]
 */
import { INDEXNOW_KEY } from '../src/squishy/indexnow';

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
  console.log(
    `submitted ${urls.length} URLs => HTTP ${submit.status} ${submit.statusText}`
  );
  if (submit.status !== 200 && submit.status !== 202) {
    console.log(await submit.text());
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
