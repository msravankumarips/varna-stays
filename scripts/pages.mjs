const VER = Date.now().toString(36);
import { site, stays, landmarks, apartmentTypes, reviews as reviewData } from '../src/data.js';
import { guides } from '../src/guides.js';
import { legalText } from '../src/legal.js';
import { SITE, jsonLd, organization, website, breadcrumbs, faqPage, stayList, vacationRental, nearbyPlaces, guidePage } from './seo.mjs';
import { readFileSync, existsSync } from 'node:fs';
const WM = JSON.parse(readFileSync(new URL('../src/wordmark.json', import.meta.url)));
const mark = (n, cls = '') => `<svg class="wm wm-${n} ${cls}" viewBox="0 0 ${WM[n].w} ${WM[n].h}" aria-hidden="true" focusable="false" overflow="visible">${WM[n].letters.map((d) => `<path class="ch" fill="currentColor" fill-rule="evenodd" d="${d}"/>`).join('')}</svg>`;
const logo = () => `${mark('varna')}${mark('stays')}`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const arrow = '↗';
const perNight = (s) => `About ₹${s.price.toLocaleString('en-IN')} a night`;
// only a real profile link, never the bare instagram.com placeholder
const insta = new URL(site.instagram).pathname.length > 1 ? site.instagram : '';
const icoArea = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M1.5 5V1.5H5M11 1.5h3.5V5M14.5 11v3.5H11M5 14.5H1.5V11"/></svg>';
const icoGuest = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="8" cy="5" r="2.6"/><path d="M2.8 14.5c.6-3 2.6-4.6 5.2-4.6s4.6 1.6 5.2 4.6"/></svg>';

const head = (title, desc, root, path = '/', image = 'default', { schema = [], noindex = false, imageAlt = 'Varna Stays: warm, design-led apartment stays in Hyderabad' } = {}) => {
  const url = SITE + path, img = `${SITE}/images/og/${image}.jpg`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'max-image-preview:large'}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Varna Stays">
<meta property="og:locale" content="en_IN">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${img}">
<meta property="og:image:secure_url" content="${img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${img}">
<meta name="theme-color" content="#0e1201">
<link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${root}images/brand/touch-icon-180.png">
<link rel="stylesheet" href="${root}assets/app.css?v=${VER}">${schema.length ? `\n${jsonLd(schema)}` : ''}
</head>`;
};

const chrome = (root, { hideLogo = false, intro = false } = {}) => `
<div class="bg-layer" aria-hidden="true"></div>
<div class="preloader" aria-hidden="true">
  <style>.preloader{position:fixed;left:0;right:0;bottom:0;height:34vh;z-index:9999;pointer-events:none;transition:opacity .9s cubic-bezier(.12,.23,.5,1),visibility .9s}.preloader.is-done{opacity:0;visibility:hidden}.pl-glow{position:absolute;inset:0;background:radial-gradient(120% 100% at 50% 115%,rgba(243,223,174,.30),rgba(243,223,174,.08) 45%,rgba(243,223,174,0) 70%);animation:plg 2.6s ease-in-out infinite}.pl-eq{position:absolute;left:0;right:0;bottom:0;height:100%;display:flex;align-items:flex-end;justify-content:center;gap:.6vw;padding:0 4vw;filter:blur(14px);opacity:.75}.pl-eq i{flex:1;height:calc(var(--h)*100%);background:linear-gradient(to top,rgba(243,223,174,.55),rgba(188,111,69,.18) 70%,rgba(243,223,174,0));border-radius:999px 999px 0 0;transform-origin:50% 100%;animation:pleq 1.4s ease-in-out infinite alternate}@keyframes pleq{0%{transform:scaleY(.18);opacity:.35}50%{transform:scaleY(.75);opacity:.9}100%{transform:scaleY(.4);opacity:.6}}@keyframes plg{50%{opacity:.55}}</style>
  <div class="pl-glow"></div>
  <div class="pl-eq"><i style="--h:0.35;animation-delay:-0.00s;animation-duration:1.10s"></i><i style="--h:0.40;animation-delay:-0.14s;animation-duration:1.44s"></i><i style="--h:0.48;animation-delay:-0.27s;animation-duration:1.78s"></i><i style="--h:0.54;animation-delay:-0.41s;animation-duration:1.27s"></i><i style="--h:0.53;animation-delay:-0.55s;animation-duration:1.61s"></i><i style="--h:0.45;animation-delay:-0.69s;animation-duration:1.10s"></i><i style="--h:0.39;animation-delay:-0.82s;animation-duration:1.44s"></i><i style="--h:0.55;animation-delay:-0.96s;animation-duration:1.78s"></i><i style="--h:0.67;animation-delay:-1.10s;animation-duration:1.27s"></i><i style="--h:0.70;animation-delay:-1.23s;animation-duration:1.61s"></i><i style="--h:0.62;animation-delay:-0.07s;animation-duration:1.10s"></i><i style="--h:0.44;animation-delay:-0.21s;animation-duration:1.44s"></i><i style="--h:0.48;animation-delay:-0.34s;animation-duration:1.78s"></i><i style="--h:0.69;animation-delay:-0.48s;animation-duration:1.27s"></i><i style="--h:0.81;animation-delay:-0.62s;animation-duration:1.61s"></i><i style="--h:0.80;animation-delay:-0.76s;animation-duration:1.10s"></i><i style="--h:0.65;animation-delay:-0.89s;animation-duration:1.44s"></i><i style="--h:0.39;animation-delay:-1.03s;animation-duration:1.78s"></i><i style="--h:0.60;animation-delay:-1.17s;animation-duration:1.27s"></i><i style="--h:0.83;animation-delay:-0.00s;animation-duration:1.61s"></i><i style="--h:0.93;animation-delay:-0.14s;animation-duration:1.10s"></i><i style="--h:0.86;animation-delay:-0.28s;animation-duration:1.44s"></i><i style="--h:0.63;animation-delay:-0.41s;animation-duration:1.78s"></i><i style="--h:0.40;animation-delay:-0.55s;animation-duration:1.27s"></i><i style="--h:0.73;animation-delay:-0.69s;animation-duration:1.61s"></i><i style="--h:0.94;animation-delay:-0.83s;animation-duration:1.10s"></i><i style="--h:0.96;animation-delay:-0.96s;animation-duration:1.44s"></i><i style="--h:0.80;animation-delay:-1.10s;animation-duration:1.78s"></i><i style="--h:0.53;animation-delay:-1.24s;animation-duration:1.27s"></i><i style="--h:0.49;animation-delay:-0.07s;animation-duration:1.61s"></i><i style="--h:0.74;animation-delay:-0.21s;animation-duration:1.10s"></i><i style="--h:0.86;animation-delay:-0.35s;animation-duration:1.44s"></i><i style="--h:0.83;animation-delay:-0.48s;animation-duration:1.78s"></i><i style="--h:0.67;animation-delay:-0.62s;animation-duration:1.27s"></i><i style="--h:0.42;animation-delay:-0.76s;animation-duration:1.61s"></i><i style="--h:0.53;animation-delay:-0.89s;animation-duration:1.10s"></i><i style="--h:0.70;animation-delay:-1.03s;animation-duration:1.44s"></i><i style="--h:0.76;animation-delay:-1.17s;animation-duration:1.78s"></i><i style="--h:0.69;animation-delay:-0.01s;animation-duration:1.27s"></i><i style="--h:0.54;animation-delay:-0.14s;animation-duration:1.61s"></i><i style="--h:0.35;animation-delay:-0.28s;animation-duration:1.10s"></i><i style="--h:0.51;animation-delay:-0.42s;animation-duration:1.44s"></i><i style="--h:0.60;animation-delay:-0.55s;animation-duration:1.78s"></i><i style="--h:0.60;animation-delay:-0.69s;animation-duration:1.27s"></i><i style="--h:0.53;animation-delay:-0.83s;animation-duration:1.61s"></i><i style="--h:0.42;animation-delay:-0.97s;animation-duration:1.10s"></i><i style="--h:0.37;animation-delay:-1.10s;animation-duration:1.44s"></i><i style="--h:0.41;animation-delay:-1.24s;animation-duration:1.78s"></i></div>
</div>
<div class="curtain is-cover" aria-hidden="true"></div>
<div class="cursor is-hidden" aria-hidden="true"><div class="cursor-dot"></div><div class="cursor-pill"><span class="cursor-label"></span> ${arrow}</div></div>
<a class="sr-only" href="#main">Skip to content</a>
<header class="nav${hideLogo ? ' hide-logo' : ''}">
  <a class="nav-logo" href="${root || './'}" aria-label="Varna Stays home">${logo()}</a>
  <div class="nav-right${intro ? ' nav-intro' : ''}">
    <nav class="nav-links" aria-label="Main">
      <a data-roll href="${root}stays">Stays</a>
      <a data-roll href="${root}about">About</a>
      <a data-roll href="${root}blog">Blog</a>
      <a data-roll href="${root}contact">Contact</a>
    </nav>
    <a class="btn" data-roll href="${root}book">Book Now ${arrow}</a>
    <button class="btn nav-menu-btn" data-menu-open aria-expanded="false">Menu</button>
  </div>
</header>
<div class="menu" aria-hidden="true">
  <button class="btn btn-cream menu-close" data-menu-close>Close</button>
  <div class="menu-group"><div class="chips"><span class="chip chip-n">1</span><span class="chip">Menu</span></div>
    <a href="${root}stays">Stays</a><a href="${root}about">About</a><a href="${root}blog">Blog</a><a href="${root}contact">Contact</a><a href="${root}book">Book Now ${arrow}</a></div>
  <div class="menu-group"><div class="chips"><span class="chip chip-n">2</span><span class="chip">Socials</span></div>
    ${insta ? `<a href="${insta}">Instagram</a>` : ''}<a href="${site.whatsapp}">WhatsApp</a></div>
  <div class="menu-group"><div class="chips"><span class="chip chip-n">3</span><span class="chip">Contact</span></div>
    <a href="mailto:${site.email}" style="font-size:22px">${site.email}</a><a href="tel:${site.phone.replace(/\s/g, '')}" style="font-size:22px">${site.phone}</a></div>
</div>`;

const footer = (root) => `
<footer class="footer" data-bg="terracotta">
  <div class="footer-cols">
    <div><div class="chips"><span class="chip chip-n">1</span><span class="chip">Menu</span></div>
      <ul><li><a data-roll href="${root}stays">Stays</a></li><li><a data-roll href="${root}about">About</a></li><li><a data-roll href="${root}blog">Blog</a></li><li><a data-roll href="${root}contact">Contact</a></li></ul>
      <ul class="footer-guides">${guides.map((g) => `<li><a data-roll href="${root}${g.slug}">${esc(g.nav)}</a></li>`).join('')}</ul></div>
    <div><div class="chips"><span class="chip chip-n">2</span><span class="chip">Socials</span></div>
      <ul>${insta ? `<li><a data-roll href="${insta}">Instagram</a></li>` : ''}<li><a data-roll href="${site.whatsapp}">WhatsApp</a></li></ul></div>
    <div class="right"><div class="chips"><span class="chip chip-n">3</span><span class="chip">Contact</span></div>
      <ul><li><a data-roll href="mailto:${site.email}">${site.email}</a></li><li><a data-roll href="tel:${site.phone.replace(/\s/g, '')}">${site.phone}</a></li></ul></div>
  </div>
  <div class="footer-mark" aria-hidden="true"><div class="fm-track">${Array.from({ length: 4 }, () => `<div class="fm-item">${logo()}</div>`).join('')}</div></div>
  <div class="footer-bottom">
    <span>©2026 Varna Stays · ${site.city}</span>
    <nav aria-label="Legal"><a data-roll href="${root}imprint">Imprint</a><a data-roll href="${root}terms">Terms</a><a data-roll href="${root}privacy">Privacy</a></nav>
  </div>
</footer>`;

const tail = (root, page) => `
<script>window.__PAGE__=${JSON.stringify(page)};window.__ROOT__=${JSON.stringify(root)};</script>
<script src="${root}assets/app.js?v=${VER}" defer></script>
</body></html>`;

const card = (s, root) => `
<a class="stay-card" href="${root}stays/${s.slug}" data-cursor="Stay Details" data-type="${s.type}">
  <div class="stay-card-img" data-par><img src="${root}images/stays/${s.slug}-1.webp" alt="${esc(s.images[0][2] || `${s.name}: ${s.images[0][0]}`)}" loading="lazy" decoding="async"></div>
  <div class="stay-card-meta"><h3>${esc(s.name)}</h3>
    <div class="chips"><span class="chip">${esc(s.type)}</span>${s.size ? `<span class="chip">${icoArea}${s.size} m²</span>` : ''}<span class="chip">${icoGuest}${s.guests}</span><span class="chip">${esc(s.tag)}</span></div></div>
</a>`;

const statement = (lines, bg) => `
<section class="statement" data-bg="${bg}">
  <p class="statement-text" data-words>${lines.map(([indent, t]) => `<span class="ln">${t}</span>`).join('')}</p>
</section>`;

const pimg = (src, alt, n, label, bg) => `
<section class="pimg" data-bg="${bg}" data-pimg>
  <div class="pimg-frame"><img src="${src}" alt="${esc(alt)}" loading="lazy" decoding="async"></div>
  <div class="pimg-info chips"><span class="chip chip-n chip-solid">${esc(n)}</span><span class="chip">${esc(label)}</span></div>
</section>`;

const philosophy = () => `
<section class="philo" data-bg="cream">
  <div class="sec-head"><h2 class="sec-title fade-in">Our Philosophy</h2></div>
  <div class="philo-grid">
    <article class="box box-1 fade-in"><div class="box-top"><svg viewBox="0 0 80 80"><circle cx="34" cy="46" r="26"/><circle cx="34" cy="46" r="17"/><circle cx="46" cy="34" r="26"/><path d="M8 72h64"/></svg><span class="chip chip-n">1</span></div>
      <div><h3>Design</h3><p>Lived-in, not styled for a photo. Old Hyderabad craft, honest materials and a few good pieces, so every room feels calm the moment you walk in.</p></div></article>
    <article class="box box-2 fade-in"><div class="box-top"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="12"/>${Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return `<path d="M${(40 + Math.cos(a) * 18).toFixed(1)} ${(40 + Math.sin(a) * 18).toFixed(1)}L${(40 + Math.cos(a) * 34).toFixed(1)} ${(40 + Math.sin(a) * 34).toFixed(1)}"/>`; }).join('')}</svg><span class="chip chip-n">2</span></div>
      <div><h3>Warmth</h3><p>Lamps instead of ceiling lights, cotton that softens with every wash, chai things in the kitchen. Each stay is set up to feel like someone’s home, because it is.</p></div></article>
    <article class="box box-3 fade-in"><div class="box-top"><svg viewBox="0 0 80 80"><path d="M14 76V34a26 26 0 0 1 52 0v42z"/><path d="M24 76V36a16 16 0 0 1 32 0v40"/><path d="M40 20v56M24 46h32M24 60h32"/><circle cx="32" cy="38" r="3"/><circle cx="48" cy="38" r="3"/><circle cx="32" cy="53" r="3"/><circle cx="48" cy="53" r="3"/></svg><span class="chip chip-n">3</span></div>
      <div><h3>Heritage</h3><p>Jaali screens, terracotta, block prints and brass. Small nods to the city outside, mixed with modern comfort so you sleep well and wake up curious.</p></div></article>
  </div>
</section>`;

/* ---------------- HOME ---------------- */
export function home() {
  const root = '';
  const objects = ['lamp', 'cushion', 'plant', 'teacup', 'chair', 'lantern', 'vase', 'stool'];
  const reviews = reviewData.map((r) => `
    <article class="rev-card"><div class="rev-stars"><span class="stars">${'★'.repeat(r.rating)}<i>${'★'.repeat(5 - r.rating)}</i></span><span>${r.rating}.0/5</span></div>
      <blockquote>“${esc(r.text)}”</blockquote>
      <div class="rev-who"><span>${esc(r.name[0])}</span><span>${esc(r.name)}</span><span class="rev-stay">${esc(r.stay)}</span>${r.sample ? '<span class="rev-sample">Sample</span>' : r.source ? `<span class="rev-src">${esc(r.source)}</span>` : ''}</div></article>`).join('');
  return `${head('Varna Stays | Boutique Service Apartments in Hyderabad', 'Warm, fully furnished apartment stays in Hyderabad with self check-in and 100% booking confirmation. Stay at The Sunleaf, a private 1BHK in Gachibowli.', root, '/', 'default', { schema: [organization(), website()] })}
<body data-theme="olive">
${chrome(root, { hideLogo: true, intro: true })}
<main id="main">
  <section class="hero" data-bg="olive" data-hero>
    <div class="hero-media"><div class="hero-slides">
      <picture><source media="(max-width: 760px) and (orientation: portrait)" srcset="images/home/hero-1-p.webp"><img class="hs is-on" src="images/home/hero-1.webp" alt="Living room with a teal sofa, mustard throw and warm wall art at The Sunleaf by Varna Stays, Hyderabad" fetchpriority="high" decoding="async"></picture>
      <img class="hs" data-slide="images/home/hero-2" alt="" decoding="async">
      <img class="hs" data-slide="images/home/hero-3" alt="" decoding="async">
      <img class="hs" data-slide="images/home/hero-4" alt="" decoding="async">
      <img class="hs" data-slide="images/home/hero-5" alt="" decoding="async">
      <img class="hs" data-slide="images/home/hero-6" alt="" decoding="async">
    </div></div>
    <h1 class="sr-only">Varna Stays: boutique service apartments in Hyderabad</h1>
    <div class="hero-word w1" aria-hidden="true">${mark('varna')}</div>
    <div class="hero-word w2" aria-hidden="true">${mark('stays')}</div>
    <div class="hero-tag fade-up"><p>Private furnished apartment stays in Gachibowli, Hyderabad</p><a class="btn btn-cream" data-roll href="book">Book Your Stay ${arrow}</a></div>
  </section>

  ${statement([[0, 'Between'], [0, 'heritage charm and warm'], [0, 'comfort, a home appears'], [0, 'where you can unwind,'], [0, 'slow down and stay.']], 'olive')}

  ${pimg('images/home/corner.webp', 'Warm living room with a teal sofa, floor lamp and plants at The Sunleaf, Varna Stays', 'Varna', 'Living Room', 'olive')}

  <section class="stays" id="stays" data-bg="olive">
    <div class="sec-head"><div class="chips fade-in"><span class="chip chip-n">${stays.length}</span><span class="chip">Stays</span></div><h2 class="sec-title fade-in">Stays</h2></div>
    <div class="stays-grid">${stays.map((s) => card(s, root)).join('')}</div>
    <div class="stays-more fade-in"><a class="btn btn-lg" data-roll href="stays">View All Stays ${arrow}</a></div>
  </section>

  <section class="hood" data-bg="olive">
    <div class="hood-text fade-in">
      <div class="chips"><span class="chip chip-n">HYD</span><span class="chip">Neighbourhood</span></div>
      <h2 class="sec-title">Close to everything, far from the noise</h2>
      <p>The Sunleaf is in Gachibowli, about 9 minutes by car from the US Consulate and the Infosys campus, and 7 from ISB. Step out for biryani and Irani chai, come back to a home that is all yours.</p>
      <a class="btn" data-roll href="about">About Varna ${arrow}</a>
    </div>
    <div class="hood-img" data-par><img src="images/home/balcony.webp" alt="Private balcony with two olive-green chairs and hanging plants at The Sunleaf, Varna Stays" loading="lazy" decoding="async"></div>
  </section>

  <section class="tunnel" data-bg="olive" data-tunnel>
    <div class="tunnel-sticky">
      <svg class="tunnel-arch" viewBox="0 0 400 600" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke">
        <path vector-effect="non-scaling-stroke" d="M30 560V240C30 120 110 40 200 12C290 40 370 120 370 240V560Z"/>
        <path vector-effect="non-scaling-stroke" d="M62 540V250C62 150 125 85 200 56C275 85 338 150 338 250V540Z"/>
        <path vector-effect="non-scaling-stroke" d="M200 56V540M62 300H338M62 420H338"/>
        <path vector-effect="non-scaling-stroke" d="M94 288V258C94 190 140 135 190 110V288ZM306 288V258C306 190 260 135 210 110V288Z"/>
        <path vector-effect="non-scaling-stroke" d="M86 320H182V404H86ZM218 320H314V404H218ZM86 440H182V524H86ZM218 440H314V524H218Z"/>
        <path vector-effect="non-scaling-stroke" d="M10 560H390V592H10Z"/>
      </svg>
      <div class="tunnel-head"><h2>${'Slow mornings. Warm evenings.'.split(' ').map((w) => `<span class="twm"><span class="tw">${w}</span></span>`).join(' ')}</h2></div>
      ${(() => {
        // photo cut-outs; amenity images are included automatically once their files exist in public/images/objects/
        const decor = ['lamp', 'cushion', 'plant', 'teacup', 'chair', 'lantern', 'vase', 'stool'];
        const amen = ['sofa', 'tv', 'ac', 'wifi', 'fan', 'fridge', 'cooktop'].filter((n) => existsSync(`public/images/objects/${n}.webp`));
        const list = [];
        const max = Math.max(decor.length, amen.length);
        for (let i = 0; i < max; i++) { if (decor[i]) list.push(decor[i]); if (amen[i]) list.push(amen[i]); }
        const frames = { [Math.floor(list.length * 0.3)]: 'frame', [Math.floor(list.length * 0.72)]: 'frame2' };
        return list.map((o, i) => (frames[i] ? `<div class="tobj" data-kind="frame"><img src="images/objects/${frames[i]}.webp" alt="" decoding="async"></div>` : '') +
          `<div class="tobj" data-kind="obj"${['sofa', 'tv', 'ac', 'cooktop', 'fan'].includes(o) ? ' data-wide' : ''}><img src="images/objects/${o}.webp" alt="" decoding="async"></div>`).join('');
      })()}
    </div>
  </section>

  ${statement([[0, 'Every'], [0, 'corner chosen slowly:'], [0, 'brass that glows at dusk,'], [0, 'cotton that softens and'], [0, 'a window on the city.']], 'cream')}

  ${pimg('images/home/bedroom.webp', 'Bedroom with floral bedding, a warm bedside lamp and a big wardrobe at The Sunleaf, Varna Stays', 'Varna', 'The Bedroom', 'cream')}

  ${philosophy()}

  <section class="reviews" data-bg="cream">
    ${reviewData.length ? `<div class="marquee" aria-hidden="true"><div class="marquee-track">${Array.from({ length: 6 }, () => '<span>Guest Reviews <i>✦</i></span>').join('')}</div></div>
    <h2 class="sr-only">Guest reviews</h2>
    <div class="rev-row" data-drag>${reviews}</div>` : ''}
    ${reviewData.some((r) => r.sample) ? '<p class="rev-note">Sample reviews for preview. Replace with real guest reviews in src/data.js before launch.</p>' : ''}
    <div class="rev-stats">
      <div><strong>1–7</strong>Guests per stay</div>
      <div><strong>100%</strong>Booking confirmation</div>
      <div><strong>24/7</strong>Self check-in, any time from 12 PM</div>
    </div>
  </section>

  <section class="cta" data-bg="cream">
    <div class="cta-img" data-par><img src="images/home/bedroom-wide.webp" alt="Calm bedroom with fresh linen and a mosaic lamp at The Sunleaf, Varna Stays" loading="lazy" decoding="async"></div>
    <div class="cta-text fade-in"><h2>Your room is ready when you are.</h2><a class="btn btn-lg" data-roll href="book">Check Availability ${arrow}</a></div>
  </section>
  ${footer(root)}
</main>
${tail(root, 'home')}`;
}

/* ---------------- STAY ---------------- */
const mapSvg = (s) => `
<svg viewBox="0 0 680 560" role="img" aria-label="Illustrated map of Hyderabad with ${esc(s.name)}">
  <g fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="1">
    <path d="M0 455 C120 430 200 470 300 440 S470 455 560 420 S640 440 680 430"/>
    <path d="M40 120 L640 120 M60 0 L250 560 M380 0 L420 560 M0 260 L680 230 M0 380 L680 360 M600 0 L520 560 M150 0 L120 560"/>
    <circle cx="340" cy="290" r="200" stroke-dasharray="3 6"/>
  </g>
  <path d="M0 455 C120 430 200 470 300 440 S470 455 560 420 S640 440 680 430" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>
  <path d="M440 270 q30 -30 62 -10 q28 22 10 56 q-22 34 -58 20 q-34 -20 -14 -66z" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-opacity=".4"/>
  <g font-size="13" fill="currentColor">
    ${landmarks.map(([n, x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill-opacity=".55"/><text x="${x + 9}" y="${y + 4}" fill-opacity=".75">${esc(n)}</text>`).join('')}
    <text x="40" y="490" fill-opacity=".5" font-size="12">Musi River</text>
  </g>
  <g transform="translate(${s.pin[0]} ${s.pin[1]})">
    <circle r="26" fill="#bc6f45" fill-opacity=".22"><animate attributeName="r" values="14;30;14" dur="2.6s" repeatCount="indefinite"/></circle>
    <circle r="8" fill="#bc6f45"/>
    <rect x="14" y="-30" rx="3" width="${s.name.length * 8 + 24}" height="26" fill="#0e1201"/>
    <text x="26" y="-12" font-size="13" fill="#fff0ca">${esc(s.name)}</text>
  </g>
</svg>`;

/* nearby diagram: The Sunleaf in the middle, every place in its real direction (north is up),
   distance from the centre = drive time. Labels are spread at build time so they never overlap. */
const NB_GROUPS = [
  ['work', 'Companies', '#fff0ca'],
  ['gov', 'Consulate & visa', '#e8b48a'],
  ['edu', 'Colleges', '#f3dfae'],
  ['health', 'Hospitals', '#bc6f45'],
  ['food', 'Restaurants', '#d9a05b'],
  ['cafe', 'Cafes', '#c98a5e'],
  ['mart', 'Supermarkets', '#a3a865'],
  ['shop', 'Shopping', '#a3a865'],
  ['travel', 'Metro & airport', '#e8b48a'],
  ['sights', 'Sights', '#a3a865'],
];
const minTxt = (m) => (m >= 60 ? 'about 1 hr' : `${m} min`);
let nbId = 0;
const nearbyDiagram = (list) => {
  const gid = `nbSweep${++nbId}`;
  // Calm, evenly spaced rings: each ring is a drive-time band, and the places on it are spaced
  // equally around it (not by map direction), each labelled with its name and minutes.
  const W = 1200, H = 1040, CX = 600, CY = 520;
  const BANDS = [[10, 150, '10 min'], [15, 228, '15 min'], [20, 306, '20 min'], [26, 384, '25 min'], [999, 462, '30+ min']];
  // place ring by ring, turning each ring to the angle where its labels clash least with what is already placed
  const pts = [], boxes = BANDS.map(([, r, l]) => ({ x0: CX - 34, x1: CX + 34, y0: CY - r - 10, y1: CY - r + 10 }));
  boxes.push({ x0: CX - 70, x1: CX + 70, y0: CY - 70, y1: CY + 70 });
  // a label can sit below, above, right or left of its dot; we pick the side that clashes least
  const SIDES = ['b', 't', 'r', 'l'];
  const boxOf = (x, y, label, m, side) => {
    const w = label.length * 10.6 + String(m).length * 9.5 + 26, dot = { x0: x - 10, x1: x + 10, y0: y - 10, y1: y + 10 };
    const lb = side === 'b' ? { x0: x - w / 2 - 6, x1: x + w / 2 + 6, y0: y + 11, y1: y + 39 }
      : side === 't' ? { x0: x - w / 2 - 6, x1: x + w / 2 + 6, y0: y - 39, y1: y - 11 }
      : side === 'r' ? { x0: x + 10, x1: x + w + 20, y0: y - 14, y1: y + 14 }
      : { x0: x - w - 20, x1: x - 10, y0: y - 14, y1: y + 14 };
    return [dot, lb];
  };
  const over = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
  BANDS.forEach(([max, r], bi) => {
    const lo = bi ? BANDS[bi - 1][0] : -1;
    const items = list.filter((n) => n[1] > lo && n[1] <= max);
    if (!items.length) return;
    const step = 360 / items.length;
    let best = null;
    for (let shift = 0; shift < step; shift += 1) {
      let cost = 0;
      const cand = items.map((n, i) => {
        const deg = ((i + 0.5) * step + shift) % 360, t = (deg * Math.PI) / 180;
        const x = CX + Math.sin(t) * r, y = CY - Math.cos(t) * r, label = n[2] || n[0];
        return { n, deg, x, y, label, side: 'b', bx: boxOf(x, y, label, n[1], 'b') };
      });
      const costOf = (c, bx, others) => {
        let k = 0;
        for (const b of bx) {
          for (const o of boxes) k += over(b, o);
          for (const d of others) if (d !== c) for (const e of d.bx) k += over(b, e);
          if (b.x0 < 10 || b.x1 > W - 10 || b.y0 < 4 || b.y1 > H - 4) k += 5000;
        }
        return k;
      };
      const done = [];
      for (const c of cand) {
        let bestSide = null;
        for (const side of SIDES) {
          const bx = boxOf(c.x, c.y, c.label, c.n[1], side), k = costOf(c, bx, done) + (side === 'b' ? 0 : side === 't' ? 40 : 120);
          if (!bestSide || k < bestSide.k) bestSide = { k, side, bx };
        }
        c.side = bestSide.side; c.bx = bestSide.bx; cost += bestSide.k; done.push(c);
      }
      if (!best || cost < best.cost) best = { cost, cand };
    }
    best.cand.forEach((c) => { boxes.push(...c.bx); pts.push({ ...c, col: NB_GROUPS.find((g) => g[0] === c.n[3])[2] }); });
  });
  return `<svg class="nb-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Diagram of ${pts.length} places around The Sunleaf, grouped in rings by drive time.">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#bc6f45" stop-opacity="0"/><stop offset="1" stop-color="#bc6f45" stop-opacity=".3"/></linearGradient></defs>
    <g class="nb-rings">${BANDS.map(([, r, l]) => `<circle cx="${CX}" cy="${CY}" r="${r}"/>`).join('')}${BANDS.map(([, r, l]) => `<text x="${CX}" y="${CY - r + 5}" text-anchor="middle">${l}</text>`).join('')}</g>
    <path class="nb-sweep" d="M${CX} ${CY} L${CX} ${CY - 462} A462 462 0 0 1 ${(CX + 462 * Math.sin(Math.PI / 5)).toFixed(1)} ${(CY - 462 * Math.cos(Math.PI / 5)).toFixed(1)} Z" fill="url(#${gid})"/>
    <g class="nb-pts">${pts.map((p) => `<g class="nb-pt" data-g="${p.n[3]}" data-b="${p.deg.toFixed(1)}" data-name="${esc(p.n[0])}" data-min="${minTxt(p.n[1])}" tabindex="0" style="--c:${p.col}">
        <circle class="nb-hit" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="22"/>
        <circle class="nb-dot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="7" fill="${p.col}"/>
        <text class="nb-label" x="${(p.side === 'r' ? p.x + 16 : p.side === 'l' ? p.x - 16 : p.x).toFixed(1)}" y="${(p.side === 'b' ? p.y + 29 : p.side === 't' ? p.y - 19 : p.y + 7).toFixed(1)}" text-anchor="${p.side === 'r' ? 'start' : p.side === 'l' ? 'end' : 'middle'}">${esc(p.label)}<tspan class="nb-min" dx="7">${p.n[1] >= 60 ? '1 hr' : `${p.n[1]}m`}</tspan></text>
      </g>`).join('')}</g>
    <g class="nb-home"><circle class="nb-pulse" cx="${CX}" cy="${CY}" r="62"/><circle cx="${CX}" cy="${CY}" r="62" fill="#bc6f45"/><text x="${CX}" y="${CY - 5}" text-anchor="middle">The</text><text x="${CX}" y="${CY + 19}" text-anchor="middle">Sunleaf</text></g>
  </svg>`;
};
const nearbySection = (s) => `
  <section class="s-near" data-bg="olive">
    <div class="nb-head">
      <span class="label fade-in">What’s nearby</span>
      <h2 class="sec-title fade-in">Minutes from<br>everything.</h2>
      <p class="nb-sub fade-in">Pick what you need. Each ring is a drive time, so the closer the ring, the quicker you are there.</p>
    </div>
    <div class="nb-wrap">
      <div class="nb-pick fade-in"><span class="nb-pick-l">Show</span><div class="nb-dd">
        <button type="button" class="nb-dd-btn" aria-haspopup="listbox" aria-expanded="false"><span class="nb-dd-v">${NB_GROUPS.find(([g]) => s.nearby.some((n) => n[3] === g))[1]}</span><svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button>
        <ul class="nb-dd-list" role="listbox" hidden>${NB_GROUPS.filter(([g]) => s.nearby.some((n) => n[3] === g)).map(([g, l, c], i) => `<li role="option" class="nb-cat${i === 0 ? ' is-on' : ''}" data-cat="${g}" aria-selected="${i === 0}" tabindex="-1"><i style="background:${c}"></i>${l}<span>${s.nearby.filter((n) => n[3] === g).length}</span></li>`).join('')}</ul>
      </div></div>
      <p class="nb-hint fade-in">Pick a category from the list to see what’s near The Sunleaf.</p>
      <div class="nb-chart" data-nb>${NB_GROUPS.filter(([g]) => s.nearby.some((n) => n[3] === g)).map(([g], i) => `<div class="nb-view${i === 0 ? ' is-on' : ''}" data-cat="${g}"${i === 0 ? '' : ' hidden'}>${nearbyDiagram(s.nearby.filter((n) => n[3] === g))}</div>`).join('')}<div class="nb-tipbox" role="status" aria-live="polite"></div></div>
      <div class="nb-side">
        <div class="nb-highlights fade-in">${[['US Consulate', 'US Consulate, Nanakramguda'], ['ISB', 'Indian School of Business (ISB)'], ['Airport', 'Rajiv Gandhi International Airport']].map(([l, full]) => { const n = s.nearby.find((x) => x[0] === full); return n ? `<div><strong>${n[1]}<small> min</small></strong><span>${l}</span></div>` : ''; }).join('')}</div>
        <p class="note">Approx. midday drive times. Allow extra time at peak hours.</p>
      </div>
    </div>
  </section>`;

// The same drive times as readable text. The diagram above keeps the names in attributes, which Google does not read as page text.
const NEAR_GUIDE = { work: 'stay-near-financial-district-hyderabad', gov: 'stay-near-us-consulate-hyderabad', edu: 'stay-near-iiit-university-of-hyderabad', health: 'stay-near-aig-hospital-gachibowli', sights: 'stay-near-gachibowli-stadium' };
const NEAR_TITLE = { work: 'Stay near offices and IT parks', gov: 'Stay near the US Consulate and visa centre', edu: 'Stay near ISB, IIIT and the University of Hyderabad', health: 'Stay near hospitals', food: 'Restaurants close by', cafe: 'Cafes close by', mart: 'Supermarkets close by', shop: 'Malls and shopping', travel: 'Metro and airport', sights: 'Stay near Gachibowli Stadium and the sights' };
const distances = (s, block, root) => block('How Far Is It?', `<div class="faq faq-compact">${NB_GROUPS.filter(([g]) => s.nearby.some((n) => n[3] === g)).map(([g], i) => {
    const guide = guides.find((x) => x.slug === NEAR_GUIDE[g] && x.stay === s.slug);
    return `<details class="faq-item"${i === 0 ? ' open' : ''}><summary>${esc(NEAR_TITLE[g])}<span aria-hidden="true">+</span></summary><div class="far-list">${s.nearby.filter((n) => n[3] === g).map((n) => `<div class="f-row"><span>${esc(n[0])}</span><span>${minTxt(n[1])}</span></div>`).join('')}${guide ? `<a href="${root}${guide.slug}">${esc(guide.crumb)}</a>` : ''}</div></details>`;
  }).join('')}</div>`, `Drive times from ${esc(s.name)}. Approx. at midday, so allow extra time at peak hours.`);

export function stay(s) {
  const root = '../';
  const others = stays.filter((o) => o.slug !== s.slug);
  const [first, ...rest] = (s.display || s.name).split(' ');
  const list = (rows, cls = '') => `<div class="f-list${cls}">${rows.map(([k, v]) => `<div class="f-row"><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}</div>`;
  const block = (title, body, note = '', id = '') => `
  <section class="s-features"${id ? ` id="${id}"` : ''} data-bg="cream">
    <div><h2 class="sec-title fade-in">${title}</h2>${note ? `<p class="note">${note}</p>` : ''}</div>
    ${body}
  </section>`;
  const links = [s.airbnb && ['Book on Airbnb', s.airbnb], s.bookingCom && ['Book on Booking.com', s.bookingCom]].filter(Boolean);
  const linkBtns = links.map(([t, u]) => `<a class="btn" data-roll target="_blank" rel="noopener" href="${esc(u)}">${t} ${arrow}</a>`).join('');
  const reviews = reviewData.filter((r) => r.stay === s.name && r.source && !r.sample);
  const faqs = s.faqs || [];
  const schema = [vacationRental(s), ...(s.nearby ? [nearbyPlaces(s)] : []), breadcrumbs([['Stays', '/stays'], [s.name, `/stays/${s.slug}`]]), ...(faqs.length ? [faqPage(faqs)] : [])];
  const title = s.seoTitle || `${s.name} • Boutique Stay in Hyderabad • Varna Stays`;
  return `${head(title, s.seoDescription || s.blurb, root, `/stays/${s.slug}`, s.slug, { schema, imageAlt: s.images[0][2] })}
<body data-theme="olive">
${chrome(root)}
<a class="btn btn-lg sticky-cta" data-roll href="#book">Book This Stay ${arrow}</a>
<main id="main">
  <section class="s-top" data-bg="olive">
    <div class="s-sticky">
      <span class="chip fade-up">↓ Scroll to Explore</span>
      <div class="s-title fade-up" aria-hidden="true">${esc(first)}<br>${esc(rest.join(' ') || '')}</div>
      <h1 class="s-sub fade-up">${esc(s.heading || 'Boutique apartment stay in Hyderabad')}</h1>
    </div>
    <div class="s-gallery">
      ${(s.gallery ? s.gallery.map((k) => s.images[k]) : s.images).map(([cap, img, alt], i, arr) => `<figure class="g-item" data-gitem><div data-par style="position:relative;overflow:hidden"><img src="../images/stays/${img}.webp" alt="${esc(alt || `${s.name}: ${cap}`)}" loading="lazy"${i ? '' : ' data-full'} decoding="async"></div><figcaption><span>${esc(cap)}</span><span>${i + 1} / ${arr.length}</span></figcaption></figure>`).join('')}
    </div>
  </section>
  <section class="s-desc" data-bg="cream">
    <div class="fade-in">
      <span class="label">Welcome</span>
      ${s.intro ? `<p>${esc(s.intro)}</p>` : ''}
      <p class="s-desc-more">${esc(s.description)}</p>
      ${s.suits ? `<span class="label s-suits-label">Ideal for</span><div class="chips s-suits">${s.suits.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>` : ''}
    </div>
    <div class="s-desc-img" data-par><img src="../images/stays/${s.images[2][1]}.webp" alt="${esc(s.images[2][2] || s.name)}" loading="lazy" decoding="async"></div>
  </section>
  <section class="s-glance" data-bg="cream">
    <div class="glance fade-in">${[...(s.price ? [['Price', perNight(s)]] : []), ...s.features].map(([k, v]) => `<div class="g-tile"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('')}</div>
  </section>
  ${s.rooms ? `
  <section class="s-rooms" data-bg="cream">
    <div class="sec-head"><h2 class="sec-title fade-in">Room by Room</h2>
      <nav class="chips rooms-nav fade-in" aria-label="Rooms">${s.rooms.map((r) => `<a class="chip" data-roll href="#room-${r.name.toLowerCase().replace(/\s+/g, '-')}">${esc(r.name)}</a>`).join('')}</nav></div>
    ${s.rooms.map((r, ri) => `
    <article class="room" id="room-${r.name.toLowerCase().replace(/\s+/g, '-')}">
      <div class="room-head fade-in">
        <div class="chips"><span class="chip chip-n">${String(ri + 1).padStart(2, '0')}</span><span class="chip">${esc(r.name)}</span><span class="chip">${r.photos.length} photo${r.photos.length > 1 ? 's' : ''}</span></div>
        <p>${esc(r.text)}</p>
        ${r.photos.length > 2 ? '<span class="room-hint" aria-hidden="true">Swipe or drag →</span>' : ''}
      </div>
      <div class="room-row fade-in"${r.photos.length > 2 ? ' data-drag' : ''}>${r.photos.map(([img, alt, w, h]) => `<figure class="room-ph" style="aspect-ratio:${w}/${h}"><img src="../images/stays/${img}.webp" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async" draggable="false"></figure>`).join('')}</div>
    </article>`).join('')}
  </section>` : ''}
  ${s.space ? block('The Space', `<div class="faq">${s.space.map(([k, v], i) => `<details class="faq-item"${i === 0 ? ' open' : ''}><summary>${esc(k)}<span aria-hidden="true">+</span></summary><p>${esc(v)}</p></details>`).join('')}</div>`, 'Everything in the home, room by room. Tap to open.') : ''}
  ${s.nearby ? nearbySection(s) + distances(s, block, root) : ''}
  ${s.rules ? block('House Rules', `<div class="rules">
      <div class="glance rules-times">${s.rules.slice(0, 2).map(([k, v]) => `<div class="g-tile"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('')}</div>
      ${list(s.rules.slice(2), ' one')}</div>`) : ''}
  ${reviews.length ? `
  <section class="reviews s-reviews" data-bg="cream">
    <div class="sec-head"><h2 class="sec-title fade-in">Guest Reviews</h2>${linkBtns ? `<div class="s-book-links">${linkBtns.replace(/Book on/g, 'Reviews on')}</div>` : ''}</div>
    <div class="rev-row" data-drag>${reviews.map((r) => `
      <article class="rev-card"><div class="rev-stars"><span class="stars">${'★'.repeat(r.rating)}<i>${'★'.repeat(5 - r.rating)}</i></span><span>${r.rating}.0/5</span></div>
      <blockquote>“${esc(r.text)}”</blockquote>
      <div class="rev-who"><span>${esc(r.name[0])}</span><span>${esc(r.name)}</span><span class="rev-src">${esc(r.source)}</span></div></article>`).join('')}</div>
  </section>` : ''}
  ${faqs.length ? (() => { const item = ([q, a]) => `<details class="faq-item"><summary>${esc(q)}<span aria-hidden="true">+</span></summary><p>${esc(a)}</p></details>`; const more = faqs.slice(3); return block('FAQs', `<div class="faq faq-compact">${faqs.slice(0, 3).map(item).join('')}${more.length ? `<details class="faq-more"><summary><span class="fm-open">${more.length} more questions</span><span class="fm-close">Show fewer</span><i aria-hidden="true">+</i></summary>${more.map(item).join('')}</details>` : ''}</div>`); })() : ''}
  <section class="s-map" data-bg="cream">
    <div class="sec-head"><h2 class="sec-title fade-in">Location</h2></div>
    <div class="map-wrap fade-in"><div class="vmap" data-lat="${s.geo[0]}" data-lng="${s.geo[1]}" data-name="${esc(s.name)}" data-area="${esc(s.area)}" role="img" aria-label="Map of ${esc(s.area)}, Hyderabad, showing ${esc(s.name)}"></div><a class="btn map-btn" data-roll target="_blank" rel="noopener" href="${s.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${s.geo[0]},${s.geo[1]}`}">Open in Maps ${arrow}</a></div>
    <p class="note">Approximate area. The exact address is shared after booking.</p>
    ${guides.some((g) => g.stay === s.slug) ? `<p class="s-guides">Guides for your trip: ${guides.filter((g) => g.stay === s.slug).map((g) => `<a href="${root}${g.slug}">${esc(g.crumb)}</a>`).join(', ')}, and our <a href="${root}blog">Hyderabad blog</a>.</p>` : ''}
  </section>
  ${others.length ? `
  <section class="s-others" data-bg="olive">
    <div class="sec-head"><h2 class="sec-title fade-in">Other Places to Stay</h2><a class="btn" data-roll href="../stays">All Stays ${arrow}</a></div>
    <div class="others-grid">${others.map((o) => card(o, root)).join('')}</div>
  </section>` : ''}
  <section class="s-reserve" id="book" data-bg="olive">
    <div class="rs-intro fade-in">
      <span class="label">Book your stay</span>
      <h2 class="sec-title">Stay at<br>The Sunleaf.</h2>
      <p>Pick your dates and guests. We’ll confirm on WhatsApp within minutes. Weekly and monthly stays welcome.</p>
    </div>
    <form class="rs-form fade-in" id="stay-book" data-name="${esc(s.name)}" data-type="${s.type}" data-area="${esc(s.area)}" data-max="${s.guests}" novalidate>
      <div class="field"><label for="b-from">CHECK-IN</label><input id="b-from" type="date" required></div>
      <div class="field"><label for="b-to">CHECK-OUT</label><input id="b-to" type="date" required></div>
      <div class="field"><label for="b-guests">GUESTS</label><select id="b-guests">${Array.from({ length: s.guests }, (_, i) => `<option value="${i + 1}"${i === Math.min(1, s.guests - 1) ? ' selected' : ''}>${i + 1} guest${i ? 's' : ''}</option>`).join('')}</select></div>
      <button class="btn btn-lg btn-cream" data-roll type="submit">Book Now ${arrow}</button>
      <p class="rs-msg" id="b-msg-out" role="status"></p>
    </form>
    ${linkBtns ? `<div class="s-book-links rs-links fade-in">${linkBtns}</div>` : ''}
  </section>
  ${footer(root)}
</main>
${tail(root, 'stay')}`;
}

/* ---------------- GUIDES (one page per real guest search) ---------------- */
export function guide(g) {
  const root = '';
  const s = stays.find((x) => x.slug === g.stay);
  const [img, label] = g.image;
  const photo = s.images.find((x) => x[1] === img);
  const place = (name) => { const n = s.nearby.find((x) => x[0] === name); if (!n) throw new Error(`${g.slug}: "${name}" is not in ${s.slug}'s nearby list`); return [n[0], minTxt(n[1])]; };
  const rows = (x) => (x.rows || x.places.map(place)).map(([k, v]) => `<div class="f-row"><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('');
  return `${head(g.title, g.description, root, `/${g.slug}`, s.slug, { schema: [guidePage(g, s), breadcrumbs([[g.crumb, `/${g.slug}`]]), faqPage(g.faqs)], imageAlt: s.images[0][2] })}
<body data-theme="olive">
${chrome(root)}
<main id="main">
  <section class="page-hero" data-bg="olive"><h1 class="page-title g-title fade-up">${g.h1.map(esc).join('<br>')}</h1></section>
  <section class="prose g-intro" data-bg="olive">
    <div class="fade-in"><span class="label">${esc(s.area)}, Hyderabad</span></div>
    <div class="fade-in">${g.intro.map((p) => `<p>${esc(p)}</p>`).join('')}<a class="btn btn-lg" data-roll href="${root}stays/${s.slug}">See ${esc(s.name)} ${arrow}</a></div>
  </section>
  ${pimg(`images/stays/${img}.webp`, photo[2], s.name, label, 'olive')}
  ${g.sections.map((x) => `
  <section class="s-features" data-bg="cream">
    <div><h2 class="sec-title fade-in">${esc(x.title)}</h2>${x.note ? `<p class="note">${esc(x.note)}</p>` : ''}</div>
    <div class="f-list one fade-in">${rows(x)}</div>
  </section>`).join('')}
  <section class="s-features" data-bg="cream">
    <div><h2 class="sec-title fade-in">FAQs</h2></div>
    <div class="faq faq-compact">${g.faqs.map(([q, a], i) => `<details class="faq-item"${i === 0 ? ' open' : ''}><summary>${esc(q)}<span aria-hidden="true">+</span></summary><p>${esc(a)}</p></details>`).join('')}</div>
  </section>
  <section class="sx-end" data-bg="terracotta">
    <p class="sx-end-kicker fade-in"><a href="${root}${g.also[0]}">${esc(g.also[1])} ${arrow}</a></p>
    <h2 class="sx-end-title fade-in">Stay at ${esc(s.name)}.</h2>
    <a class="btn btn-lg fade-in" data-roll href="${root}stays/${s.slug}#book">Check Dates ${arrow}</a>
  </section>
  ${footer(root)}
</main>
${tail(root, 'guide')}`;
}

/* ---------------- BOOK ---------------- */
export function book() {
  const root = '';
  const purposes = ['US visa interview', 'Work trip', 'Hospital visit', 'Relocating to Hyderabad', 'Family visit', 'Holiday', 'Long stay', 'Other'];
  return `${head('Book a Short or Long Stay in Hyderabad | Varna Stays', 'Tell us your dates, guests and reason for visiting. Varna Stays suggests the right furnished apartment in Hyderabad and sends the details on WhatsApp.', root, '/book', 'default', { schema: [breadcrumbs([['Book', '/book']])] })}
<body data-theme="olive">
${chrome(root)}
<main id="main">
  <section class="page-hero" data-bg="olive"><h1 class="page-title fade-up">Book<br>Your Stay</h1></section>
  <section class="prose bk" data-bg="olive">
    <div class="fade-in bk-intro">
      <p>Tell us what you need. We’ll suggest the right home and send you the details on WhatsApp.</p>
      <ol class="bk-steps">
        <li><span class="chip chip-n">1</span>Share your purpose, guests and dates</li>
        <li><span class="chip chip-n">2</span>We suggest the best home for you</li>
        <li><span class="chip chip-n">3</span>Photos, price and details arrive on WhatsApp</li>
      </ol>
    </div>
    <form class="form fade-in" id="book-form" novalidate>
      <div class="field"><label for="r-purpose">PURPOSE OF STAY</label><select id="r-purpose">${purposes.map((x) => `<option>${x}</option>`).join('')}</select></div>
      <div class="form-row"><div class="field"><label for="r-guests">GUESTS</label><select id="r-guests">${Array.from({ length: 7 }, (_, i) => `<option value="${i + 1}"${i === 1 ? ' selected' : ''}>${i + 1} guest${i ? 's' : ''}</option>`).join('')}</select></div>
      <div class="field"><label for="r-type">TYPE OF HOME</label><select id="r-type"><option value="">Any, suggest one</option>${apartmentTypes.map((t) => `<option value="${t}">${t}</option>`).join('')}</select></div></div>
      <div class="form-row"><div class="field"><label for="r-from">CHECK-IN</label><input id="r-from" type="date" required></div>
      <div class="field"><label for="r-to">CHECK-OUT</label><input id="r-to" type="date" required></div></div>
      <div class="form-row"><div class="field"><label for="r-name">YOUR NAME</label><input id="r-name" required autocomplete="name"></div>
      <div class="field"><label for="r-phone">PHONE / WHATSAPP</label><input id="r-phone" type="tel" required autocomplete="tel" placeholder="+91"></div></div>
      <div class="field"><label for="r-msg">ANYTHING ELSE (OPTIONAL)</label><textarea id="r-msg" placeholder="Preferred area, arrival time, special requests"></textarea></div>
      <button class="btn btn-lg" data-roll type="submit">Send Request on WhatsApp ${arrow}</button>
      <p class="form-msg" id="r-out" role="status"></p>
    </form>
  </section>
  ${footer(root)}
</main>
${tail(root, 'book')}`;
}

/* ---------------- ABOUT ---------------- */
export function about() {
  const root = '';
  return `${head('About Varna Stays | Homely Apartment Stays in Hyderabad', 'Varna Stays offers design-led, homely apartments in Hyderabad for short and long stays. Warm lamps, honest materials and a home that is all yours.', root, '/about', 'default', { schema: [organization(), breadcrumbs([['About', '/about']])] })}
<body data-theme="olive">
${chrome(root)}
<main id="main">
  <section class="page-hero" data-bg="olive"><h1 class="page-title fade-up">About<br>Varna</h1></section>
  ${statement([[0, 'Varna'], [0, 'began with one wish:'], [0, 'to give every visitor'], [0, 'to Hyderabad a home,'], [0, 'not just a room.']], 'olive')}
  ${pimg('images/home/living-wide.webp', 'Open living room with a teal sofa, dining nook and mirror at The Sunleaf, Varna Stays', 'Varna', 'Our Stays', 'olive')}
  <section class="prose" data-bg="cream">
    <h2 class="sec-title fade-in">Our story</h2>
    <div class="fade-in"><p>Varna Stays is a small stay business in Hyderabad. We offer private, furnished apartments, with the kitchen, the lamps and the quiet that a hotel room rarely gives you.</p><p>Our first home on this site is <a href="stays/sunleaf">The Sunleaf</a>, a 1BHK in Gachibowli with a teal sofa, a practical kitchen and a private balcony. It suits US visa interviews, hospital visits, work trips and longer stays.</p><p>You message us directly on WhatsApp, and we help you find the right home for your dates.</p></div>
  </section>
  ${philosophy()}
  ${footer(root)}
</main>
${tail(root, 'about')}`;
}

/* ---------------- CONTACT ---------------- */
export function contact() {
  const root = '';
  return `${head('Contact Varna Stays | Apartment Stays in Hyderabad', 'Ask Varna Stays about dates, long stays or the right apartment in Hyderabad. Send your enquiry and get a reply on WhatsApp.', root, '/contact', 'default', { schema: [organization(), breadcrumbs([['Contact', '/contact']])] })}
<body data-theme="olive">
${chrome(root)}
<main id="main">
  <section class="page-hero" data-bg="olive"><h1 class="page-title fade-up">Say<br>Hello</h1></section>
  <section class="prose" data-bg="olive">
    <div class="contact-list fade-in"><a data-roll href="mailto:${site.email}">${site.email}</a><a data-roll href="tel:${site.phone.replace(/\s/g, '')}">${site.phone}</a><a data-roll href="${site.whatsapp}">WhatsApp ${arrow}</a></div>
    <form class="form fade-in" id="contact-form" novalidate>
      <div class="form-row"><div class="field"><label for="c-name">NAME</label><input id="c-name" required autocomplete="name"></div>
      <div class="field"><label for="c-phone">PHONE / WHATSAPP</label><input id="c-phone" type="tel" required autocomplete="tel" placeholder="+91"></div></div>
      <div class="field"><label for="c-email">EMAIL</label><input id="c-email" type="email" autocomplete="email"></div>
      <div class="form-row form-or"><div class="field"><label for="c-stay">STAY</label><select id="c-stay"><option value="">Any stay</option>${stays.map((s) => `<option value="${s.slug}" data-type="${s.type}">${esc(s.name)} (${s.type})</option>`).join('')}</select></div>
      <span class="or-word" aria-hidden="true">or</span>
      <div class="field"><label for="c-type">APARTMENT TYPE</label><select id="c-type"><option value="">Any type</option>${apartmentTypes.map((t) => `<option value="${t}">${t}</option>`).join('')}</select></div></div>
      <div class="form-row"><div class="field"><label for="c-from">CHECK-IN</label><input id="c-from" type="date"></div>
      <div class="field"><label for="c-to">CHECK-OUT</label><input id="c-to" type="date"></div></div>
      <div class="field"><label for="c-guests">GUESTS</label><select id="c-guests">${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}"${i === 1 ? ' selected' : ''}>${i + 1} guest${i ? 's' : ''}</option>`).join('')}</select></div>
      <div class="field"><label for="c-msg">MESSAGE</label><textarea id="c-msg" placeholder="Anything we should know: arrival time, special requests"></textarea></div>
      <label class="check"><input type="checkbox" id="c-partner"> <span>If Varna Stays is fully booked, I’m happy for my enquiry to be passed to a trusted stay nearby.</span></label>
      <button class="btn btn-lg" data-roll type="submit">Send on WhatsApp ${arrow}</button>
      <p class="note">Prefer email? Write to <a href="mailto:${site.email}">${site.email}</a></p>
      <p class="form-msg" id="form-msg" role="status"></p>
    </form>
  </section>
  ${footer(root)}
</main>
${tail(root, 'contact')}`;
}

/* ---------------- PAGE NOT FOUND ---------------- */
// Shown for any wrong address, however deep, so its links start with / instead of being relative
export function notFound() {
  const root = '/';
  return `${head('Page Not Found | Varna Stays', 'This page is not here. See our furnished apartments in Hyderabad instead.', root, '/404', 'default', { noindex: true }).replace(/<link rel="canonical"[^>]*>\n/, '')}
<body data-theme="olive">
${chrome(root)}
<main id="main">
  <section class="page-hero" data-bg="olive"><h1 class="page-title fade-up">Page not<br>found</h1></section>
  <section class="prose" data-bg="olive">
    <div></div>
    <div class="fade-in"><p>This address does not lead anywhere, but our homes are easy to find.</p><a class="btn btn-lg" data-roll href="/stays">See Our Stays ${arrow}</a></div>
  </section>
  ${footer(root)}
</main>
${tail(root, 'legal')}`;
}

/* ---------------- STAYS ---------------- */
// Answers use only facts from src/data.js.
const staysFaqs = [
  ['How much does a service apartment in Hyderabad cost?', 'At Varna Stays, The Sunleaf is about ₹2,600 a night for the entire 1BHK. The price can change with your dates, so we confirm it on WhatsApp before you book.'],
  ['What is the difference between a service apartment and a hotel?', 'In a hotel you usually get one room. In our service apartment you get the whole home: living room, bedroom, kitchen, bathroom and balcony. There is no front desk, so you let yourself in with self check-in.'],
  ['Do you have 2BHK or 3BHK apartments?', 'The home you can see and book here is a 1BHK. For a 2BHK or 3BHK, send us a request with your dates and we will look for the right home.'],
  ['How do I book?', 'Pick your dates on this site and send them to us on WhatsApp. We confirm the home and the exact price with you directly.'],
];

export function staysPage() {
  const root = '';
  const types = ['Studio', '1BHK', '2BHK', '3BHK'];
  const count = (t) => stays.filter((x) => x.type === t).length;
  const pills = [`<button type="button" class="sx-pill is-on" data-filter="all">All</button>`]
    .concat(types.map((t) => `<button type="button" class="sx-pill" data-filter="${t}">${t}</button>`)).join('');
  const item = (x, i) => `
    <article class="sx-item${i % 2 ? ' is-flip' : ''}" data-type="${x.type}">
      <a class="sx-media" href="${root}stays/${x.slug}" data-cursor="View Stay" aria-label="${esc(x.name)}">
        <div class="sx-big"><img src="${root}images/stays/${x.slug}-1.webp" alt="${esc(x.images[0][2] || `${x.name}: ${x.images[0][0]}`)}" loading="lazy" decoding="async"></div>
        <div class="sx-small"><img src="${root}images/stays/${x.slug}-3.webp" alt="${esc((x.images[2] || x.images[0])[2] || x.name)}" loading="lazy" decoding="async"></div>
      </a>
      <div class="sx-text">
        <div class="sx-top"><span class="sx-num">${String(i + 1).padStart(2, '0')}</span><span class="sx-area">${esc(x.area || 'Hyderabad')}</span></div>
        <h2 class="sx-name"><a href="${root}stays/${x.slug}">${esc(x.name)}</a></h2>
        <p class="sx-blurb">${esc(x.blurb)}</p>
        <dl class="sx-facts">
          <div><dt>Type</dt><dd>${esc(x.type)}</dd></div>
          ${x.size ? `<div><dt>Space</dt><dd>${x.size} m²</dd></div>` : x.price ? '' : '<div><dt>Home</dt><dd>Entire home</dd></div>'}
          <div><dt>Guests</dt><dd>Up to ${x.guests}</dd></div>
          ${x.price ? `<div><dt>Price</dt><dd>${perNight(x)}</dd></div>` : ''}
          <div><dt>Best bit</dt><dd>${esc(x.tag)}</dd></div>
        </dl>
        <div class="sx-actions">
          <a class="btn" data-roll href="${root}stays/${x.slug}">View Stay ${arrow}</a>
          <a class="sx-link" href="${root}stays/${x.slug}#book">Check dates</a>
        </div>
      </div>
    </article>`;
  return `${head('Furnished Service Apartments in Hyderabad | Varna Stays', 'Furnished service apartments in Hyderabad for short and long stays. See The Sunleaf, a private 1BHK in Gachibowli near the US Consulate, about ₹2,600 a night.', root, '/stays', 'default', { schema: [stayList(), breadcrumbs([['Stays', '/stays']]), faqPage(staysFaqs)] })}
<body data-theme="olive">
${chrome(root)}
<main id="main">
  <section class="sx-hero" data-bg="olive">
    <h1 class="page-title g-title fade-up">Service Apartments<br>in Hyderabad</h1>
    <div class="sx-intro fade-up">
      <p>1BHK · 2BHK · 3BHK. 100% booking confirmation.</p>
      <div class="sx-filter" role="group" aria-label="Filter stays by type">${pills}</div>
    </div>
  </section>
  <section class="sx-list" data-bg="cream">
    ${stays.map(item).join('')}
    <article class="sx-empty" hidden>
      <h2>Looking for a <span data-empty-type>3BHK</span>?</h2>
      <p>Just send us a request. We’ll find the right home and send you the details on WhatsApp.</p>
      <a class="btn btn-lg" data-roll data-empty-link href="${root}book">Send a Request ${arrow}</a>
    </article>
  </section>
  <section class="s-features sx-about" data-bg="cream">
    <div><h2 class="sec-title fade-in">Your own home for the trip</h2></div>
    <div class="sx-copy fade-in">
      <p>A service apartment gives you a whole furnished home in place of one room. At Varna Stays that means your own kitchen, washing machine, Wi-Fi and front door, with self check-in and nothing shared.</p>
      <p>Our home is in Gachibowli, on the west side of the city. It is the handy side for the <a href="${root}stay-near-us-consulate-hyderabad">US Consulate</a>, <a href="${root}stay-near-isb-hyderabad">ISB</a>, the <a href="${root}stay-near-financial-district-hyderabad">Financial District offices</a> and <a href="${root}stay-near-aig-hospital-gachibowli">AIG Hospitals</a>. Charminar and the old city are about an hour away by car.</p>
      <p>Here for longer? Read how <a href="${root}monthly-stays-hyderabad">monthly stays in Hyderabad</a> work.</p>
    </div>
  </section>
  <section class="s-features" data-bg="cream">
    <div><h2 class="sec-title fade-in">Good to know</h2></div>
    <div class="faq faq-compact">${staysFaqs.map(([q, a], i) => `<details class="faq-item"${i === 0 ? ' open' : ''}><summary>${esc(q)}<span aria-hidden="true">+</span></summary><p>${esc(a)}</p></details>`).join('')}</div>
  </section>
  <section class="sx-end" data-bg="terracotta">
    <p class="sx-end-kicker fade-in">Bigger group? Longer stay?</p>
    <h2 class="sx-end-title fade-in">We’ll find the right home for you.</h2>
    <a class="btn btn-lg fade-in" data-roll href="${root}contact">Ask Us ${arrow}</a>
  </section>
  ${footer(root)}
</main>
${tail(root, 'stays')}`;
}

// Text for these pages lives in src/legal.js.
export function legal(title) {
  const root = '';
  const { desc, sections } = legalText[title];
  return `${head(`${title} | Varna Stays`, desc, root, '/' + title.toLowerCase(), 'default')}
<body data-theme="olive">
${chrome(root)}
<main id="main">
  <section class="page-hero" data-bg="olive"><h1 class="page-title fade-up">${title}</h1></section>
  <section class="legal" data-bg="cream">
    ${sections.map(([h, ps]) => `<div class="legal-row"><h2>${esc(h)}</h2><div>${ps.map((p) => `<p>${esc(p)}</p>`).join('')}</div></div>`).join('\n    ')}
  </section>
  ${footer(root)}
</main>
${tail(root, 'legal')}`;
}

/* ---------------- BLOG ----------------
   Page designs for public/blog.php, which fills in every %%PLACEHOLDER%% when a guest opens the page. */
export function blogList() {
  const root = '/';
  return `${head('Hyderabad Travel Blog: Local Guides for Guests | Varna Stays', 'Simple, honest Hyderabad guides from Varna Stays: getting around, visa interview trips, sights, food and staying in Gachibowli.', root, '%%PATH%%').replace('</head>', '%%SCHEMA%%\n</head>')}
<body data-theme="olive">
${chrome(root)}
<main id="main">
  <section class="page-hero blog-hero" data-bg="olive"><h1 class="page-title fade-up">%%HEADING%%</h1><p class="blog-sub fade-up">Little guides to Hyderabad, from the people who look after your stay.</p></section>
  <section class="blog" data-bg="olive">%%NOTE%%%%LEAD%%<div class="blog-grid">%%CARDS%%</div><div class="blog-pages">%%OLDER%%</div></section>
  ${footer(root)}
</main>
${tail(root, 'blog')}`;
}

export function blogPost() {
  const root = '/';
  const s = stays[0];
  const top = head('%%SEO_TITLE%%', '%%DESCRIPTION%%', root, '/blog/%%SLUG%%', 'default', { imageAlt: '%%COVER_ALT%%' })
    .replaceAll(`${SITE}/images/og/default.jpg`, '%%COVER_URL%%')
    .replace('og:type" content="website"', 'og:type" content="article"')
    .replace('og:image:type" content="image/jpeg"', 'og:image:type" content="%%COVER_TYPE%%"')
    .replace('og:image:width" content="1200"', 'og:image:width" content="%%COVER_W%%"')
    .replace('og:image:height" content="630"', 'og:image:height" content="%%COVER_H%%"')
    .replace('</head>', '%%SCHEMA%%\n</head>');
  return `${top}
<body data-theme="olive">
${chrome(root)}
<main id="main">
  <article>
    <header class="post-hero" data-bg="olive">
      <a class="post-back fade-up" href="/blog">← All stories</a>
      <h1 class="post-title fade-up">%%TITLE%%</h1>
      <div class="chips fade-up">%%META%%</div>
      <div class="post-cover fade-up"><img src="%%COVER%%" alt="%%COVER_ALT%%" width="%%COVER_W%%" height="%%COVER_H%%" fetchpriority="high" decoding="async"></div>
    </header>
    <div class="post-wrap" data-bg="cream"><div class="post-body">%%BODY%%%%UPDATED%%</div></div>
  </article>
  %%MORE%%
  <section class="s-reserve blog-ask" id="enquire" data-bg="cream">
    <div class="rs-intro">
      <h2 class="sec-title">Need a 2BHK or 3BHK?</h2>
      <p>Travelling with family, a team or for longer? Tell us your dates and how many you are. We’ll send photos of homes that fit and arrange the stay for you.</p>
    </div>
    <form class="rs-form" id="blog-ask" novalidate>
      <div class="field"><label for="k-type">HOME</label><select id="k-type">${apartmentTypes.map((t) => `<option${t === '2BHK' ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="field"><label for="k-from">CHECK-IN</label><input id="k-from" type="date"></div>
      <div class="field"><label for="k-to">CHECK-OUT</label><input id="k-to" type="date"></div>
      <div class="field"><label for="k-guests">GUESTS</label><select id="k-guests">${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}"${i === 3 ? ' selected' : ''}>${i + 1} guest${i ? 's' : ''}</option>`).join('')}</select></div>
      <div class="field"><label for="k-name">YOUR NAME</label><input id="k-name" required autocomplete="name"></div>
      <div class="field"><label for="k-phone">PHONE / WHATSAPP</label><input id="k-phone" type="tel" required autocomplete="tel" placeholder="+91"></div>
      <button class="btn btn-lg" data-roll type="submit">Ask on WhatsApp ${arrow}</button>
      <p class="rs-msg" id="k-out" role="status"></p>
    </form>
  </section>
  <section class="sx-end" data-bg="terracotta">
    <p class="sx-end-kicker fade-in">${esc(s.type)} in Gachibowli, all yours</p>
    <h2 class="sx-end-title fade-in">Stay at ${esc(s.name)}.</h2>
    <a class="btn btn-lg fade-in" data-roll href="${root}stays/${s.slug}#book">Check Dates ${arrow}</a>
  </section>
  ${footer(root)}
</main>
${tail(root, 'blog')}`;
}
