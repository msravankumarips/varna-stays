// Tells Bing and the other IndexNow search engines (not Google) which pages changed. Run after a deploy: node scripts/indexnow.mjs
// The key is public by design: it must match the file public/<key>.txt on the live site.
import { readFileSync, existsSync } from 'node:fs';
const key = 'f0689b3988626ebe8675c7704de4ac1f', host = 'varnastays.com';
const urls = ['dist/sitemap.xml', 'dist/blog-sitemap.xml'].filter(existsSync).flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]));
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList: urls }) });
console.log(r.status, r.statusText, urls.length, 'pages');
