// Tells Bing and the other IndexNow search engines (not Google) which pages changed. Run after a deploy: node scripts/indexnow.mjs
// The key is public by design: it must match the file public/<key>.txt on the live site.
const key = 'f0689b3988626ebe8675c7704de4ac1f', host = 'varnastays.com';
const locs = async (f) => { const r = await fetch(`https://${host}/${f}`); if (!r.ok) throw new Error(`${f}: ${r.status}`); return [...(await r.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]); };
const urls = (await Promise.all(['sitemap.xml', 'blog-sitemap.xml'].map(locs))).flat();
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList: urls }) });
console.log(r.status, r.statusText, urls.length, 'pages');
