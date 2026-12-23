import { build } from 'esbuild';
import { mkdirSync, writeFileSync, cpSync, rmSync, existsSync } from 'node:fs';
import { stays } from '../src/data.js';
import { guides } from '../src/guides.js';
import * as P from './pages.mjs';
import { sitemap, robots } from './seo.mjs';
import { finishImages } from './images.mjs';

const out = 'dist';
if (existsSync(out)) rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/stays`, { recursive: true });
cpSync('public', out, { recursive: true });

await build({
  entryPoints: { app: 'src/main.js', auth: 'src/auth.js', admin: 'src/admin/admin.js' },
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2019',
  outdir: `${out}/assets`,
  loader: { '.woff': 'file', '.woff2': 'file', '.png': 'file' },
  assetNames: '[name]-[hash]',
  logLevel: 'info',
  define: { __PREVIEW__: process.env.VARNA_PREVIEW ? 'true' : 'false' },
});

const write = (p, html) => writeFileSync(`${out}/${p}`, html);
write('index.html', P.home());
for (const g of guides) write(`${g.slug}.html`, P.guide(g));
write('robots.txt', robots());
write('book.html', P.book());
write('stays.html', P.staysPage());
write('about.html', P.about());
write('contact.html', P.contact());
write('imprint.html', P.legal('Imprint'));
write('terms.html', P.legal('Terms'));
write('privacy.html', P.legal('Privacy'));
write('_blog/list.html', P.blogList());
write('_blog/post.html', P.blogPost());
write('account.html', P.account());
write('admin.html', P.admin());
write('checkout.html', P.checkout());
for (const s of stays) write(`stays/${s.slug}.html`, P.stay(s));
// keep this last: it works on every page written above
write('sitemap.xml', sitemap(finishImages(out)));
console.log('pages written');
