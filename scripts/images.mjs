// Image SEO, run on the finished pages in dist/ so every page (new ones too) is covered automatically:
//  - width and height on every local <img> (no layout jumps while loading), lazy loading for the flying objects
//  - the lighter 800px copy for phones, where there is one
//  - schema.org ImageObject data for each photo with a real description
//  - description, credit and copyright written inside the photo files themselves (XMP, no re-compression)
//  - returns the photos of each page for the sitemap
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { site } from '../src/data.js';
import { SITE, jsonLd } from './seo.mjs';

// Concept pictures and decoration are not photos of a real home, so they are never described to Google as such.
const CONCEPT = /^images\/(hero|bedroom-door|parallax-\d|dusk-\d|exp-charminar|varna-mark)\.|^images\/(objects|brand|og)\//;
const YEAR = new Date().getFullYear();
const NOTICE = `© ${YEAR} ${site.name}`;

const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const attr = (tag, n) => (tag.match(new RegExp(`\\s${n}="([^"]*)"`)) || [])[1];
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

/* ---------- WebP: read the size, add an XMP block ---------- */
const chunks = (b) => {
  if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return null;
  const out = [];
  for (let p = 12; p + 8 <= b.length;) { const n = b.readUInt32LE(p + 4); out.push([b.toString('latin1', p, p + 4), b.subarray(p + 8, p + 8 + n)]); p += 8 + n + (n % 2); }
  return out;
};
const info = (cs) => {
  const [id, d] = cs[0];
  if (id === 'VP8X') return { w: d.readUIntLE(4, 3) + 1, h: d.readUIntLE(7, 3) + 1 };
  if (id === 'VP8 ') return { w: d.readUInt16LE(6) & 0x3fff, h: d.readUInt16LE(8) & 0x3fff };
  if (id === 'VP8L') { const v = d.readUInt32LE(1); return { w: (v & 0x3fff) + 1, h: ((v >>> 14) & 0x3fff) + 1, alpha: !!((v >>> 28) & 1) }; }
  return null;
};
const sizes = new Map();
const sizeOf = (file) => {
  if (!sizes.has(file)) { const cs = file.endsWith('.webp') && existsSync(file) ? chunks(readFileSync(file)) : null; sizes.set(file, cs && info(cs)); }
  return sizes.get(file);
};
const xmp = (text) => `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/" xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/" photoshop:Credit="${xml(site.name)}" photoshop:City="Hyderabad" photoshop:State="Telangana" photoshop:Country="India" xmpRights:Marked="True"><dc:creator><rdf:Seq><rdf:li>${xml(site.name)}</rdf:li></rdf:Seq></dc:creator><dc:rights><rdf:Alt><rdf:li xml:lang="x-default">${xml(NOTICE)}</rdf:li></rdf:Alt></dc:rights><dc:description><rdf:Alt><rdf:li xml:lang="x-default">${xml(text)}</rdf:li></rdf:Alt></dc:description></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`;
const embed = (file, text) => {
  const cs = chunks(readFileSync(file)), i = info(cs);
  let list = cs.filter(([id]) => id !== 'XMP ');
  if (list[0][0] === 'VP8X') { const h = Buffer.from(list[0][1]); h[0] |= 0x04; list[0] = ['VP8X', h]; } else {
    const h = Buffer.alloc(10); h[0] = 0x04 | (i.alpha ? 0x10 : 0); h.writeUIntLE(i.w - 1, 4, 3); h.writeUIntLE(i.h - 1, 7, 3); list = [['VP8X', h], ...list];
  }
  list.push(['XMP ', Buffer.from(xmp(text), 'utf8')]);
  const body = Buffer.concat(list.flatMap(([id, d]) => { const h = Buffer.alloc(8); h.write(id, 0, 'latin1'); h.writeUInt32LE(d.length, 4); return [h, d, Buffer.alloc(d.length % 2)]; }));
  const head = Buffer.alloc(12); head.write('RIFF', 0, 'latin1'); head.writeUInt32LE(body.length + 4, 4); head.write('WEBP', 8, 'latin1');
  writeFileSync(file, Buffer.concat([head, body]));
};

/* ---------- pages ---------- */
export function finishImages(out) {
  const text = new Map(), pages = {};
  for (const file of walk(out).filter((f) => f.endsWith('.html'))) {
    const seen = new Map();
    let html = readFileSync(file, 'utf8').replace(/<img\b[^>]*>/g, (tag, at, all) => {
      const src = attr(tag, 'src');
      if (!src || /^(https?:|data:|\/\/)/.test(src)) return tag;
      const path = relative(out, join(dirname(file), src.split('?')[0])), s = sizeOf(join(out, path));
      if (!s) return tag;
      let add = '';
      if (!attr(tag, 'width')) add += ` width="${s.w}" height="${s.h}"`;
      if (path.startsWith('images/objects/') && !attr(tag, 'loading')) add += ' loading="lazy"';
      // Phones load the 800px copy (scripts/phone-photos.py), except where a photo fills a tall frame and would look soft.
      const small = path.replace(/\.webp$/, '-800.webp');
      if (!/ data-full\b/.test(tag) && !/class="(pimg-frame|s-desc-img)"[^]*$/.test(all.slice(Math.max(0, at - 110), at)) && existsSync(join(out, small))) {
        add += ` srcset="${src.replace(/\.webp$/, '-800.webp')} 800w, ${src} ${s.w}w" sizes="(max-width: 760px) 62vw, 100vw"`;
      }
      const alt = unesc(attr(tag, 'alt') || '');
      if (alt && !CONCEPT.test(path)) { if (!seen.has(path)) seen.set(path, { alt, ...s }); if (!text.has(path)) text.set(path, alt); }
      return tag.replace(/\s*\/?>$/, `${add}>`);
    });
    const page = `/${relative(out, file).replace(/\.html$/, '').replace(/^index$/, '')}`;
    pages[page] = [...seen.keys()];
    if (seen.size && !/name="robots" content="noindex/.test(html)) {
      const nodes = [...seen].map(([p, i]) => ({
        '@type': 'ImageObject', contentUrl: `${SITE}/${p}`, name: i.alt, caption: i.alt, width: i.w, height: i.h,
        creditText: site.name, copyrightNotice: NOTICE, license: `${SITE}/imprint`, acquireLicensePage: `${SITE}/contact`, creator: { '@type': 'Organization', name: site.name, url: `${SITE}/` },
      }));
      html = html.replace('</head>', () => `${jsonLd(nodes)}\n</head>`);
    }
    writeFileSync(file, html);
  }
  for (const [p, t] of text) embed(join(out, p), t);
  console.log(`photos described: ${text.size}`);
  return pages;
}
