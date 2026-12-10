import { build } from 'esbuild';
import { mkdirSync, writeFileSync, cpSync, rmSync, existsSync } from 'node:fs';
import { stays } from '../src/data.js';
import * as P from './pages.mjs';

const out = 'dist';
if (existsSync(out)) rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/stays`, { recursive: true });
cpSync('public', out, { recursive: true });

await build({
  entryPoints: { app: 'src/main.js' },
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2019',
  outdir: `${out}/assets`,
  loader: { '.woff': 'file', '.woff2': 'file', '.png': 'file' },
  assetNames: '[name]-[hash]',
  logLevel: 'info',
});

const write = (p, html) => writeFileSync(`${out}/${p}`, html);
write('index.html', P.home());
write('book.html', P.book());
write('stays.html', P.staysPage());
write('about.html', P.about());
write('contact.html', P.contact());
write('imprint.html', P.legal('Imprint'));
write('terms.html', P.legal('Terms'));
write('privacy.html', P.legal('Privacy'));
for (const s of stays) write(`stays/${s.slug}.html`, P.stay(s));
console.log('pages written');
