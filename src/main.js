import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { stays, site } from './data.js';
import { datePickers } from './datepicker.js';
import { quote, inr } from './pricing.js';
import { publicPriceData } from './public-price.js';
import 'leaflet/dist/leaflet.css';

gsap.registerPlugin(ScrollTrigger);

const PAGE = window.__PAGE__ || 'home';
const ROOT = window.__ROOT__ || '';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = !!site.respectReducedMotion && matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduce) document.documentElement.classList.add('rm');
const fine = matchMedia('(any-pointer: fine)').matches || matchMedia('(any-hover: hover)').matches;
const mobile = () => innerWidth <= 810;
// The map code is big, so only pages with a map fetch it, a little before the map scrolls into view
const loadMaps = (root) => {
  const el = $('.vmap');
  if (!el) return;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const s = document.createElement('script');
    s.src = `${root}assets/map.js${($('script[src*="assets/app.js"]')?.src.match(/\?.*/) || [''])[0]}`;
    s.onload = () => window.varnaMap.stayMaps(root);
    document.head.append(s);
  }, { rootMargin: '1200px' });
  io.observe(el);
};
const store = {
  get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* ignore */ } },
};

/* cubic-bezier(.12,.23,.5,1): the appear ease */
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    let t = x;
    for (let i = 0; i < 6; i++) { const e = sx(t) - x; const d = dx(t); if (Math.abs(e) < 1e-5 || !d) break; t -= e / d; }
    return sy(Math.min(1, Math.max(0, t)));
  };
}
const APPEAR = bezier(0.12, 0.23, 0.5, 1);

/* ---------- smooth scroll ---------- */
let lenis = null;
const BASE_LERP = 0.055; // lower = lazier, silkier glide (Lenis default is 0.1)
if (!reduce) {
  lenis = new Lenis({ lerp: BASE_LERP, smoothWheel: true, wheelMultiplier: 1, respectReducedMotion: false, anchors: true });
  // lazy scrolling with a speed limit: every wheel/trackpad step is capped, and the page is never
  // allowed to run far ahead of where it currently is. A hard, fast flick therefore turns into the
  // same calm glide as a gentle scroll, with no sudden bursts of speed.
  const STEP = 70;                       // max px a single wheel event may add
  const LEAD = () => innerHeight * 0.45; // max distance the target may run ahead of the page
  lenis.options.virtualScroll = (data) => {
    if (!data.event || !data.event.type.includes('wheel')) return true;
    let d = Math.max(-STEP, Math.min(STEP, data.deltaY));
    const ahead = (lenis.targetScroll - lenis.animatedScroll) * Math.sign(d || 1);
    const room = Math.max(0, 1 - Math.max(0, ahead) / LEAD()); // fades smoothly to 0 near the limit
    data.deltaY = d * room * room;
    return true;
  };
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
window.__lenis = lenis;
const scrollTo = (target) => (lenis ? lenis.scrollTo(target, { duration: 1.6 }) : document.querySelector(target)?.scrollIntoView());

/* ---------- letter roll ---------- */
const escHtml = (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] || c);
$$('[data-roll]').forEach((el) => {
  const text = el.textContent.replace(/\s+/g, ' ').trim();
  const row = (cls, hide) => `<span class="roll-row ${cls}"${hide ? ' aria-hidden="true"' : ''}>${[...text].map((c, i) => `<span style="transition-delay:${i * 12}ms">${escHtml(c)}</span>`).join('')}</span>`;
  el.innerHTML = `<span class="roll">${row('a')}${row('b', true)}</span>`;
});

/* ---------- cursor ---------- */
{ // the round cursor is always wired up; it only shows once a real mouse moves
  const c = $('.cursor');
  const label = $('.cursor-label');
  const xTo = gsap.quickTo(c, 'x', { duration: 0.45, ease: 'power3' });
  const yTo = gsap.quickTo(c, 'y', { duration: 0.45, ease: 'power3' });
  // show the round cursor as soon as a real mouse or trackpad moves (works on touchscreen laptops too)
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    document.documentElement.classList.add('has-mouse');
    c.classList.remove('is-hidden'); xTo(e.clientX); yTo(e.clientY);
  });
  addEventListener('touchstart', () => document.documentElement.classList.remove('has-mouse'), { passive: true });

  // the ball always contrasts with what is under it: brown on biscuit/cream/orange, biscuit on
  // dark olive, brown or on photos, so it never blends into the background or the letters
  const BROWN = '#964317', DEEP = '#5a2409', BISCUIT = '#f3dfae';
  const bgLayer = $('.bg-layer');
  const parse = (str) => { const m = str.match(/[\d.]+/g); if (!m) return [0, 0, 0, 0]; const v = m.map(Number); if (str.startsWith('color(')) { v[0] *= 255; v[1] *= 255; v[2] *= 255; } return v; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const pick = (x, y) => {
    let el = document.elementFromPoint(x, y);
    while (el && el !== document.documentElement && el !== document.body) {
      if (el.tagName === 'IMG' || el.tagName === 'VIDEO' || el.tagName === 'CANVAS') return BISCUIT;
      const cs = getComputedStyle(el);
      if (cs.backgroundImage && cs.backgroundImage !== 'none' && !cs.backgroundImage.includes('gradient')) return BISCUIT;
      const c = parse(cs.backgroundColor);
      if ((c[3] === undefined ? 1 : c[3]) > 0.5) return colourFor(c);
      el = el.parentElement;
    }
    return colourFor(parse(getComputedStyle(bgLayer || document.body).backgroundColor));
  };
  const colourFor = (c) => {
    const L = lum(c), warm = c[0] - c[2] > 60;
    if (L > 0.45) return BROWN;           // cream, biscuit, sand
    if (L > 0.16 && warm) return DEEP;    // terracotta / orange
    return BISCUIT;                       // dark olive, brown, rust
  };
  let px = -1, py = -1, queued = false, last = '';
  const update = () => {
    queued = false;
    const col = pick(px, py);
    if (col !== last) { last = col; c.style.setProperty('--cur', col); c.style.setProperty('--cur-ring', col === BISCUIT ? 'rgba(14,18,1,.35)' : 'rgba(255,240,202,.4)'); }
  };
  const queue = (e) => { if (e) { px = e.clientX; py = e.clientY; } if (!queued && px >= 0) { queued = true; requestAnimationFrame(update); } };
  addEventListener('pointermove', queue, { passive: true });
  addEventListener('scroll', () => queue(), { passive: true });
  if (lenis) lenis.on('scroll', () => queue());
  document.documentElement.addEventListener('pointerleave', () => c.classList.add('is-hidden'));
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor]');
    if (t) { label.textContent = t.dataset.cursor; c.classList.add('is-label'); } else c.classList.remove('is-label');
  });
}

/* ---------- nav: only while a big heading is under the logo (or the menu), step it out of the way ---------- */
function navOnScroll() {
  const nav = $('.nav'), logo = $('.nav-logo'), links = $('.nav-links');
  if (!nav || !logo) return;
  const heads = $$('h1, h2, .s-title, .page-title, .sec-title, .statement-text, .hero-word, .g-tile, .nb-highlights div, .nb-pick, .f-row, .faq-item summary');
  const hit = (a, r, pad = 6) => r.width > 0 && r.top < a.bottom + pad && r.bottom > a.top - pad && r.left < a.right + pad && r.right > a.left - pad;
  let queued = false;
  const check = () => {
    queued = false;
    const L = logo.getBoundingClientRect(), R = links && links.offsetParent ? links.getBoundingClientRect() : null;
    let l = false, r = false;
    for (const h of heads) {
      const b = h.getBoundingClientRect();
      if (b.bottom < 0 || b.top > 200) continue;
      if (getComputedStyle(h).opacity === '0' || getComputedStyle(h).visibility === 'hidden') continue;
      if (!l && hit(L, b)) l = true;
      if (!r && R && hit(R, b)) r = true;
      if (l && r) break;
    }
    nav.classList.toggle('is-over', l);
    nav.classList.toggle('is-over-r', r);
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(check); } };
  if (lenis) lenis.on('scroll', queue);
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  queue();
}

/* ---------- theme morph ---------- */
const setTheme = (t) => { if (document.body.dataset.theme !== t) document.body.dataset.theme = t; };
$$('[data-bg]').forEach((sec) => {
  ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => s.isActive && setTheme(sec.dataset.bg) });
});

/* ---------- menu ---------- */
const menu = $('.menu');
const openBtn = $('[data-menu-open]');
const setMenu = (open) => {
  menu.classList.toggle('is-open', open);
  menu.setAttribute('aria-hidden', String(!open));
  openBtn?.setAttribute('aria-expanded', String(open));
  if (lenis) open ? lenis.stop() : lenis.start();
};
openBtn?.addEventListener('click', () => setMenu(true));
$('[data-menu-close]')?.addEventListener('click', () => setMenu(false));
addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

/* ---------- page transitions ---------- */
const curtain = $('.curtain');
const reveal = (delay = 0) => {
  curtain.classList.remove('is-cover');
  gsap.fromTo(curtain, { scaleY: 1, transformOrigin: '50% 0%' }, { scaleY: 0, duration: reduce ? 0 : 0.9, ease: 'power3.inOut', delay });
};
document.addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
  const href = a.getAttribute('href') || '';
  if (/^(mailto|tel|https?):/.test(href)) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  const clean = (p) => p.replace(/\/index(\.html)?$/, '/').replace(/\.html$/, '').replace(/(.)\/$/, '$1');
  const samePage = clean(url.pathname) === clean(location.pathname);
  if (samePage && url.hash) { e.preventDefault(); setMenu(false); scrollTo(url.hash); return; }
  e.preventDefault();
  setMenu(false);
  gsap.fromTo(curtain, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: reduce ? 0 : 0.65, ease: 'power3.inOut', onComplete: () => { location.href = a.href; } });
});
addEventListener('pageshow', (e) => { if (e.persisted) gsap.set(curtain, { scaleY: 0 }); });

/* ---------- shared scroll effects ---------- */
function sharedEffects() {
  // appear
  $$('.fade-in').forEach((el) => {
    gsap.fromTo(el, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, ease: APPEAR, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
  // inner image parallax
  $$('[data-par]').forEach((wrap) => {
    const img = $('img', wrap);
    if (!img) return;
    const absolute = getComputedStyle(img).position === 'absolute';
    if (!absolute) gsap.set(img, { scale: 1.16 });
    gsap.fromTo(img, { yPercent: absolute ? -7 : -6 }, { yPercent: absolute ? 7 : 6, ease: 'none', scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // card fade 0.6 -> 1
  $$('.stay-card').forEach((card) => {
    gsap.fromTo(card, { opacity: 0.6 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 55%', scrub: true } });
    // title: a soft fade that sweeps in from the left. The letters themselves never move;
    // a feathered mask slides across and uncovers them.
    const h = card.querySelector('.stay-card-meta h3');
    if (h) {
      h.classList.add('fade-wipe');
      gsap.set(h, { '--wipe': '100%' });
      ScrollTrigger.create({ trigger: h, start: 'top 92%', once: true,
        onEnter: () => gsap.to(h, { '--wipe': '0%', duration: 1.4, ease: 'power2.out' }) });
    }
  });
  // statement: scroll-scrubbed word reveal
  $$('[data-words]').forEach((p) => {
    $$('.ln', p).forEach((ln) => { ln.innerHTML = ln.textContent.split(' ').map((w) => `<span class="w">${w}</span>`).join(' '); });
    gsap.fromTo($$('.w', p), { opacity: 0.15 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 45%', scrub: true } });
  });
  // parallax image reveal
  $$('[data-pimg]').forEach((sec) => {
    const frame = $('.pimg-frame', sec), img = $('img', sec), info = $('.pimg-info', sec);
    const rad = Math.round(innerWidth * (mobile() ? 0.12 : 0.09));
    const inset = mobile() ? `inset(10% 6% 0% 6% round ${rad}px)` : `inset(8% 16% 0% 16% round ${rad}px)`;
    gsap.fromTo(frame, { clipPath: inset }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true } });
    gsap.fromTo(img, { yPercent: -10, scale: 1.12 }, { yPercent: 6, scale: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to(info, { opacity: 1, duration: 0.8, ease: APPEAR, scrollTrigger: { trigger: sec, start: 'top 15%', toggleActions: 'play none none reverse' } });
    gsap.to(frame, { opacity: 0.75, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom top', scrub: true } });
  });
  // philosophy icons: the lines draw themselves with the scroll, then each icon keeps a quiet
  // life of its own (rings orbit, the sun turns and breathes, the door's lamps glow in turn)
  $$('.box').forEach((box, bi) => {
    const svg = box.querySelector('svg');
    if (!svg) return;
    const shapes = $$('path, circle', svg);
    shapes.forEach((s) => { const l = s.getTotalLength ? s.getTotalLength() : 200; s.style.strokeDasharray = l; s.style.strokeDashoffset = l; });
    gsap.to(shapes, { strokeDashoffset: 0, ease: 'none', stagger: 0.05,
      scrollTrigger: { trigger: box, start: 'top 90%', end: 'top 35%', scrub: 1.2 } });
    gsap.fromTo(svg, { scale: 0.7, rotate: -20, transformOrigin: '50% 50%' }, { scale: 1, rotate: 0, ease: 'none',
      scrollTrigger: { trigger: box, start: 'top 90%', end: 'top 35%', scrub: 1.2 } });
    const circles = $$('circle', svg);
    if (bi % 3 === 0) {
      circles.forEach((c, i) => gsap.to(c, { rotate: i % 2 ? -360 : 360, svgOrigin: '40 40', duration: 14 + i * 4, ease: 'none', repeat: -1 }));
      gsap.to(circles, { attr: { r: '+=2' }, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.5 });
    } else if (bi % 3 === 1) {
      const rays = $$('path', svg);
      gsap.to(rays, { rotate: 360, svgOrigin: '40 40', duration: 30, ease: 'none', repeat: -1 });
      gsap.to(rays, { scale: 0.82, svgOrigin: '40 40', duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: 0.08, repeat: -1, yoyo: true } });
      gsap.to(circles, { attr: { r: 14 }, duration: 2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    } else {
      const knobs = circles;
      gsap.set(knobs, { fill: 'currentColor', fillOpacity: 0 });
      gsap.to(knobs, { fillOpacity: 0.9, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: 0.45, repeat: -1, yoyo: true } });
      gsap.to(svg, { y: -3, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }
  });
  // footer wordmark rises
  const track = $('.fm-track');
  if (track) {
    const loop = gsap.to(track, { xPercent: -50, duration: reduce ? 0 : 28, ease: 'none', repeat: -1 });
    if (reduce) loop.pause();
    gsap.fromTo('.footer-mark', { yPercent: 30 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }
  // drag-to-scroll rows
  $$('[data-drag]').forEach((row) => {
    let down = false, sx = 0, sl = 0;
    row.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = row.scrollLeft; row.classList.add('is-drag'); });
    addEventListener('pointermove', (e) => { if (down) row.scrollLeft = sl - (e.clientX - sx); });
    addEventListener('pointerup', () => { if (!down) return; down = false; row.classList.remove('is-drag'); });
    row.tabIndex = 0;
    row.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') row.scrollBy({ left: 360, behavior: 'smooth' }); if (e.key === 'ArrowLeft') row.scrollBy({ left: -360, behavior: 'smooth' }); });
  });
}

/* fade-up group used on inner page heroes */
const fadeUps = (delay) => gsap.to($$('.fade-up'), { opacity: 1, y: 0, duration: 1, ease: APPEAR, stagger: 0.1, delay });

/* ---------- HOME ---------- */
function home() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const hash = location.hash;
  if (!hash) scrollTo(0);
  const w1 = $('.w1'), w2 = $('.w2'), media = $('.hero-media'), img = $('.hero-slides'), navR = $('.nav-right'), tag = $('.hero-tag'), nav = $('.nav');
  gsap.set(curtain, { scaleY: 0 });
  curtain.classList.remove('is-cover');

  const afterIntro = () => {
    lenis?.start();
    slideshow();
    // hero scroll
    gsap.fromTo(img, { scale: 1 }, { scale: 1.08, ease: 'none', scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to(w1, { yPercent: -38, ease: 'none', scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to(w2, { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true } });
    ScrollTrigger.create({ trigger: '[data-hero]', start: 'bottom 12%', onEnter: () => nav.classList.remove('hide-logo'), onLeaveBack: () => nav.classList.add('hide-logo') });
    tunnel();
    ScrollTrigger.refresh();
    if (hash) setTimeout(() => scrollTo(hash), 50);
  };

  if (reduce) { gsap.set([navR, tag], { opacity: 1, y: 0 }); afterIntro(); return; }

  lenis?.stop();
  const seen = store.get('varna-intro') || hash;
  store.set('varna-intro', '1');
  const E_TEXT = bezier(0.52, 0, 0, 1);  // letter rise
  const E_MOVE = bezier(0.8, 0, 0, 1);   // stage transitions
  const E_SOFT = bezier(0.65, 0, 0.35, 1); // smooth in-out for the split and the opening
  const W = innerWidth, H = innerHeight;
  const r1 = w1.getBoundingClientRect(), r2 = w2.getBoundingClientRect();
  const c1 = { x: r1.left + r1.width / 2, y: r1.top + r1.height / 2 };
  const c2 = { x: r2.left + r2.width / 2, y: r2.top + r2.height / 2 };
  // stage 1: both words centred on one line, same size as their final size
  const gap = W * 0.048;
  const s1 = Math.min(1, (W * 0.8 - gap) / (r1.width + r2.width));
  const total = (r1.width + r2.width) * s1 + gap;
  const sx = (W - total) / 2;
  const S1a = { x: sx + (r1.width * s1) / 2 - c1.x, y: H / 2 - c1.y, scale: s1 };
  const S1b = { x: sx + r1.width * s1 + gap + (r2.width * s1) / 2 - c2.x, y: H / 2 - c2.y, scale: s1 };
  // stage 2: words glide apart to their final left/right edges, still centred vertically
  //          on narrow screens the final left/right spans overlap, so VARNA also lifts a little and
  //          STAYS drops a little while they separate; they never cross each other
  const clash = r2.left < r1.right + gap;
  const lift = clash ? (Math.max(r1.height, r2.height) / 2) + H * 0.025 : 0;
  const S2a = { x: 0, y: H / 2 - c1.y - lift, scale: 1 };
  const S2b = { x: 0, y: H / 2 - c2.y + lift, scale: 1 };
  gsap.set(w1, S1a);
  gsap.set(w2, S1b);
  const chA = $$('.ch', w1), chB = $$('.ch', w2);
  gsap.set([...chA, ...chB], { y: 60, skewY: 2, opacity: 0, transformOrigin: '50% 100%' });
  gsap.set([w1, w2], { filter: 'blur(1px)' });
  gsap.set(media, { clipPath: 'inset(50% 50% 50% 50% round 2000px)', opacity: 0 });
  gsap.set(img, { scale: 1.18 });

  const tl = gsap.timeline({ onComplete: () => { removeEventListener('resize', skip); gsap.set(media, { clearProps: 'clipPath' }); afterIntro(); } });
  const skip = () => tl.progress(1);
  addEventListener('resize', skip);
  // 1. letters rise one by one (VARNA first, then STAYS)
  tl.to(chA, { y: 0, skewY: 0, opacity: 1, duration: 1, ease: E_TEXT, stagger: 0.03 }, 0.15)
    .to(chB, { y: 0, skewY: 0, opacity: 1, duration: 1, ease: E_TEXT, stagger: 0.03 }, 0.35)
    .to([w1, w2], { filter: 'blur(0px)', duration: 1, ease: E_TEXT }, 0.15)
    // 2. words glide far apart horizontally on a soft in-out curve
    .to(w1, { x: S2a.x, scale: 1, duration: 1.9, ease: E_SOFT }, 1.45)
    .to(w2, { x: S2b.x, scale: 1, duration: 1.9, ease: E_SOFT }, 1.45)
    .to(w1, { y: S2a.y, duration: 1.1, ease: E_SOFT }, 1.45)
    .to(w2, { y: S2b.y, duration: 1.1, ease: E_SOFT }, 1.45)
    // 3. while they are still travelling, VARNA drifts up and STAYS down to the corners and the
    //    image opens from a point through a pill to full screen: one continuous motion
    .fromTo(media, { clipPath: 'inset(50% 50% 50% 50% round 2000px)', opacity: 0 }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', opacity: 1, duration: 2.1, ease: E_SOFT, immediateRender: false }, 2.55)
    .fromTo(w1, { y: S2a.y }, { y: 0, duration: 2.1, ease: E_SOFT, immediateRender: false }, 2.55)
    .fromTo(w2, { y: S2b.y }, { y: 0, duration: 2.1, ease: E_SOFT, immediateRender: false }, 2.55)
    .to(img, { scale: 1, duration: 2.8, ease: 'power2.out' }, 2.55)
    // 4. nav and tagline
    .to(navR, { opacity: 1, y: 0, duration: 1, ease: APPEAR }, 4.2)
    .to(tag, { opacity: 1, y: 0, duration: 1, ease: APPEAR }, 4.3);
  if (seen) tl.timeScale(1.15);
}

function slideshow() {
  const slides = $$('.hero-slides .hs');
  if (slides.length < 2 || reduce) return;
  let i = 0;
  // continue from wherever the intro left the first slide (no jump), then drift slowly like the rest
  gsap.to(slides[0], { scale: 1.06, duration: 7, ease: 'none' });
  // warm every slide up front so none of them pops in half-decoded
  slides.forEach((im) => { if (im.decode) im.decode().catch(() => {}); });
  let busy = false;
  const next = async () => {
    if (busy) return;
    const cur = slides[i]; const ni = (i + 1) % slides.length; const nx = slides[ni];
    busy = true;
    try { if (nx.decode) await nx.decode(); } catch (e) { /* show it anyway */ }
    i = ni;
    gsap.killTweensOf(nx);
    gsap.set(nx, { zIndex: 2, opacity: 0, scale: 1.1 }); gsap.set(cur, { zIndex: 1 });
    // the new slide fades in fully on top of the old one (no dark dip between them),
    // then the old one is hidden underneath
    gsap.to(nx, { opacity: 1, duration: 2.2, ease: 'power2.inOut', onComplete: () => { gsap.killTweensOf(cur); gsap.set(cur, { opacity: 0, scale: 1 }); cur.classList.remove('is-on'); busy = false; } });
    gsap.to(nx, { scale: 1, duration: 9, ease: 'power1.out' });
  };
  let timer = setInterval(next, 5200);
  ScrollTrigger.create({ trigger: '[data-hero]', start: 'top top', end: 'bottom top', onLeave: () => clearInterval(timer), onEnterBack: () => { clearInterval(timer); timer = setInterval(next, 5200); } });
}

function tunnel() {
  const tun = $('[data-tunnel]');
  if (!tun) return;
  // the flying objects wait until the opening is over, then load ahead of time so none pops in late
  $$('img', tun).forEach((im) => { im.loading = 'eager'; });
  const objs = $$('.tobj', tun);
  const words = $$('.tw', tun);
  const arch = $('.tunnel-arch', tun);
  // the tunnel's animation finishes at HOLD; a short dark beat follows
  // (desktop 820vh with 780vh of animation, mobile 380vh with 340vh)
  const HOLD = mobile() ? 240 / 280 : 680 / 720;
  const rx = () => innerWidth * (mobile() ? 0.34 : 0.27);
  const ry = () => innerHeight * 0.26;
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: tun, start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true } });

  // headline: driven by the scroll, one word at a time. The section opens black; as you scroll,
  // "Slow" rises, then "mornings.", then "Warm", then "evenings.", each only after the one before
  // has landed. Once all four are in they hold still while the tunnel plays, and leave only at
  // the very end of the section. Scrolling back simply runs this in reverse.
  const wt = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: tun, start: 'top top', end: 'bottom bottom', scrub: 1.8, invalidateOnRefresh: true } });
  gsap.set(words, { yPercent: 110, rotate: 3, opacity: 0, force3D: true });
  words.forEach((w, i) => {
    wt.to(w, { yPercent: 0, rotate: 0, opacity: 1, duration: 1.1, ease: 'sine.out' }, 0.3 + i * 0.55);
  });
  wt.to(words, { yPercent: -110, rotate: -3, opacity: 0, duration: 0.8, stagger: 0.18, ease: 'sine.in' }, HOLD * 10 - 1.45);
  wt.to({}, { duration: 0.05 }, 9.95);

  // line-drawn arch zooms toward the viewer behind the text
  tl.fromTo(arch, { scale: 0.55, opacity: 0 }, { scale: 1, opacity: 0.32, duration: 0.16, ease: 'power1.out' }, 0.32)
    .to(arch, { scale: 7, opacity: 0.18, duration: 0.42, ease: 'power2.in' }, 0.48)
    .to(arch, { opacity: 0, duration: 0.06 }, 0.86)
    .to({}, { duration: 0.92 / HOLD - 0.92 }, 0.92); // a calm, empty beat before the next section

  // objects: a true depth tunnel. Every item sits at its own distance; all of them move toward
  // the viewer together, so each one emerges from the dark as a speck near the centre, grows,
  // drifts outward and fades as it passes the camera.
  const n = objs.length;
  const BASE = 30; // vw: render size before perspective scaling (kept large so images stay crisp)
  const K = mobile() ? 2.4 : 1.2; // vw: on-screen width of a size-1 item at distance 1
  const depth = objs.map((o, i) => {
    const kind = o.dataset.kind;
    const sf = kind === 'frame' ? 1.6 : 'wide' in o.dataset ? 1.55 : 1 + ((i * 7) % 4) * 0.12;
    const ang = (i * 137.5 + 15) * (Math.PI / 180);
    const rad = 0.55 + ((i * 0.31) % 0.45);
    o.style.width = `${BASE}vw`;
    o.style.setProperty('--w', `${BASE}vw`);
    gsap.set(o, { xPercent: -50, yPercent: -50, opacity: 0, transformOrigin: '50% 50%' });
    const sy = Math.sin(ang) >= 0 ? 1 : -1;
    return { o, sf, z0: 0.32 + i * 0.1, ox: Math.cos(ang) * rad * 3.4, oy: sy * (0.7 + Math.abs(Math.sin(ang)) * rad * 1.6) };
  });
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const SPEED = 0.32 + (n - 1) * 0.1; // the last item reaches the camera at the end of the section
  const render = (p) => {
    const vw = innerWidth / 100;
    const intro = clamp01(p / 0.12); // whole cloud fades in as the section starts
    for (const d of depth) {
      const z = d.z0 - p * SPEED;
      if (z <= 0.015) { d.o.style.opacity = 0; continue; }
      const sc = ((K * d.sf) / BASE) / z;
      const op = intro * clamp01((0.8 - z) / 0.42) * clamp01((z - 0.02) / 0.06);
      d.o.style.opacity = op.toFixed(3);
      d.o.style.transform = `translate(-50%, -50%) translate(${((d.ox * vw) / z).toFixed(1)}px, ${((d.oy * vw) / z).toFixed(1)}px) scale(${sc.toFixed(4)})`;
      d.o.style.zIndex = String(Math.round(1000 - z * 900));
    }
  };
  const prog = { p: 0 };
  render(0);
  gsap.to(prog, { p: 1, ease: 'none', onUpdate: () => render(Math.min(1, prog.p / HOLD)), scrollTrigger: { trigger: tun, start: 'top top', end: 'bottom bottom', scrub: 1 } });
  addEventListener('resize', () => render(Math.min(1, prog.p / HOLD)));

  // speed breaker: as the tunnel ends the page gets "heavier". Wheel input is damped and the
  // smoothing softens, strongest right at the end of the tunnel, then eases back to normal over
  // the first part of the next section. A hard flick is also caught at the end of the tunnel.
  if (lenis && lenis.virtualScroll) {
    const next = tun.nextElementSibling;
    const zone = () => {
      const range = tun.offsetHeight - innerHeight;
      const B = tun.offsetTop + range * HOLD;
      return { A: tun.offsetTop + range * HOLD * 0.86, B, C: (next ? next.offsetTop : B + innerHeight) + innerHeight * 0.55 };
    };
    let z = zone();
    addEventListener('resize', () => { z = zone(); });
    ScrollTrigger.addEventListener('refresh', () => { z = zone(); });
    const MIN = 0.22;
    const smooth = (t) => t * t * (3 - 2 * t);
    lenis.on('scroll', ({ scroll }) => {
      let f = 1;
      if (scroll > z.A && scroll <= z.B) f = 1 - (1 - MIN) * smooth((scroll - z.A) / (z.B - z.A));
      else if (scroll > z.B && scroll < z.C) f = MIN + (1 - MIN) * smooth((scroll - z.B) / (z.C - z.B));
      lenis.virtualScroll.options.wheelMultiplier = 1 * f;
      lenis.options.lerp = BASE_LERP * (0.45 + 0.55 * f);
    });
    let braking = false;
    ScrollTrigger.create({
      trigger: tun,
      start: () => `top+=${(tun.offsetHeight - innerHeight) * HOLD} top`,
      onEnter: (self) => {
        if (braking || Math.abs(self.getVelocity()) < 900) return;
        braking = true;
        lenis.scrollTo(self.start + 2, { immediate: true, force: true });
        lenis.stop();
        setTimeout(() => { lenis.start(); braking = false; }, 450);
      },
    });
  }


  tl.to({}, { duration: 0.04 });
}

/* ---------- STAY ---------- */
function stay() {
  reveal();
  fadeUps(0.45);
  gsap.fromTo('.s-sticky', { opacity: 1 }, { opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.s-gallery', start: 'top 70%', end: 'top 5%', scrub: true } });
  $$('[data-gitem]').forEach((g, i) => {
    gsap.fromTo(g, { yPercent: 8 + (i % 3) * 6 }, { yPercent: -(8 + (i % 3) * 6), ease: 'none', scrollTrigger: { trigger: g, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  stayBooking();
  nearbyChart();
  const cta = $('.sticky-cta');
  ScrollTrigger.create({ trigger: $('.s-reserve') ? '.s-reserve' : '.footer', start: 'top 85%', end: 'max', onToggle: (s) => cta.classList.toggle('is-hidden', s.isActive) });
}

/* nearby diagram: rings open, a sweep turns once like a compass and each place lights up as it passes;
   hover, focus or tap a dot to see its name and drive time; legend groups highlight their dots */
function nearbyChart() {
  const chart = $('[data-nb]');
  if (!chart) return;
  const tipBox = $('.nb-tipbox', chart), views = $$('.nb-view', chart), C = '600px 520px';
  const phone = innerWidth <= 760;
  // build a paused intro for one diagram: rings open, a sweep turns once and each place lights up as it passes
  const intro = (svg, fast) => {
    const pts = $$('.nb-pt', svg), rings = $$('.nb-rings circle', svg), sweep = $('.nb-sweep', svg);
    if (phone) {
      svg.setAttribute('viewBox', '120 40 960 960');
      $$('.nb-dot', svg).forEach((d) => d.setAttribute('r', 14));
      $$('.nb-hit', svg).forEach((d) => d.setAttribute('r', 26));
    }
    gsap.set(rings, { scale: 0, transformOrigin: C });
    gsap.set($$('.nb-rings text', svg), { opacity: 0 });
    gsap.set(sweep, { opacity: 0, rotation: 0, svgOrigin: '600 520' });
    gsap.set(pts, { opacity: 0 });
    gsap.set($$('.nb-dot', svg), { scale: 0, transformOrigin: '50% 50%', transformBox: 'fill-box' });
    const SWEEP = fast ? 1.2 : 2.6, k = fast ? 0.5 : 1;
    const tl = gsap.timeline({ paused: true })
      .to(rings, { scale: 1, duration: 1.3 * k, ease: 'expo.out', stagger: 0.1 * k })
      .to($$('.nb-rings text', svg), { opacity: 1, duration: 0.8 * k }, 0.4 * k)
      .to(sweep, { opacity: 1, duration: 0.3 }, 0.5 * k)
      .to(sweep, { rotation: 360, duration: SWEEP, ease: 'none' }, 0.5 * k)
      .to(sweep, { opacity: 0, duration: 0.4 }, 0.5 * k + SWEEP - 0.2);
    pts.forEach((pt) => {
      const at = 0.5 * k + (Number(pt.dataset.b) / 360) * SWEEP;
      tl.to(pt, { opacity: 1, duration: 0.35 }, at).to($('.nb-dot', pt), { scale: 1, duration: 0.6, ease: 'back.out(3)' }, at);
    });
    pts.forEach((pt) => {
      pt.addEventListener('mouseenter', () => show(pt));
      pt.addEventListener('focus', () => show(pt));
      pt.addEventListener('click', (e) => { e.stopPropagation(); show(pt); });
    });
    svg.addEventListener('mouseleave', () => show(null));
    return tl;
  };
  // phones only: labels are hidden there, so a tap shows the name and minutes
  const show = (pt) => {
    $$('.nb-pt', chart).forEach((p) => p.classList.toggle('is-on', p === pt));
    if (!pt || !phone) { tipBox.classList.remove('is-on'); return; }
    const d = $('.nb-dot', pt).getBoundingClientRect(), c = chart.getBoundingClientRect();
    tipBox.innerHTML = `<strong>${pt.dataset.name}</strong><span>${pt.dataset.min} drive</span>`;
    tipBox.style.left = `${d.left + d.width / 2 - c.left}px`;
    tipBox.style.top = `${d.top - c.top}px`;
    tipBox.classList.add('is-on');
  };
  document.addEventListener('click', () => show(null));
  const tls = new Map(views.map((v, i) => [v, intro($('svg', v), i > 0)]));
  // one-time demo: after the first rings draw, the dropdown opens by itself and picks Restaurants,
  // so visitors see they can explore. Any tap, click or key from the visitor stops it at once.
  let demoRunning = false, demoStopped = false;
  const timers = [];
  const stopDemo = () => { demoStopped = true; timers.forEach(clearTimeout); $$('.nb-cat', ddList).forEach((c) => c.classList.remove('is-hint')); if (demoRunning) { demoRunning = false; openDd(false); } };
  ['click', 'keydown'].forEach((ev) => chart.closest('section').addEventListener(ev, (e) => { if (e.isTrusted) stopDemo(); }, { passive: true }));
  const later = (ms, fn) => timers.push(setTimeout(() => { if (!demoStopped) fn(); }, ms));
  const demo = () => {
    const target = $('.nb-cat[data-cat="food"]', ddList);
    if (!target || reduce) return;
    later(900, () => { demoRunning = true; openDd(true, true); });
    later(1900, () => target.classList.add('is-hint'));
    later(2700, () => { target.classList.remove('is-hint'); target.click(); demoRunning = false; demoStopped = true; });
  };
  ScrollTrigger.create({ trigger: chart, start: 'top 72%', once: true, onEnter: () => tls.get(views[0]).play() });
  // category chips: swap to that category's rings, where its places are spread out by drive time
  // the dropdown
  const dd = $('.nb-dd'), ddBtn = $('.nb-dd-btn'), ddList = $('.nb-dd-list'), ddVal = $('.nb-dd-v');
  const openDd = (yes, auto) => { ddList.hidden = !yes; ddBtn.setAttribute('aria-expanded', yes); dd.classList.toggle('is-open', yes); if (yes && !auto) ($('.nb-cat.is-on', ddList) || $('.nb-cat', ddList)).focus({ preventScroll: true }); };
  ddBtn.addEventListener('click', (e) => { e.stopPropagation(); openDd(ddList.hidden); });
  document.addEventListener('click', (e) => { if (!dd.contains(e.target)) openDd(false); });
  ddList.addEventListener('keydown', (e) => {
    const items = $$('.nb-cat', ddList), i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[Math.min(items.length - 1, i + 1)].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[Math.max(0, i - 1)].focus(); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); document.activeElement.click(); }
    if (e.key === 'Escape') { openDd(false); ddBtn.focus(); }
  });
  $$('.nb-cat').forEach((btn) => btn.addEventListener('click', () => {
    openDd(false);
    ddVal.textContent = btn.firstChild.nodeType === 3 ? btn.firstChild.textContent : btn.childNodes[1].textContent;
    const next = views.find((v) => v.dataset.cat === btn.dataset.cat), cur = views.find((v) => v.classList.contains('is-on'));
    if (!next || next === cur) return;
    $$('.nb-cat').forEach((b) => { b.classList.toggle('is-on', b === btn); b.setAttribute('aria-selected', b === btn); });
    show(null);
    if (!demoRunning) ddBtn.focus({ preventScroll: true });
    gsap.to(cur, { opacity: 0, duration: 0.25, onComplete: () => {
      cur.classList.remove('is-on'); cur.hidden = true;
      next.hidden = false; next.classList.add('is-on');
      gsap.fromTo(next, { opacity: 0 }, { opacity: 1, duration: 0.3 });
      tls.get(next).restart();
      ScrollTrigger.refresh();
    } });
  }));
}

/* ---------- guest login (loaded only when needed) ---------- */
let authLoading;
const loadAuth = () => (authLoading ||= new Promise((res, rej) => {
  if (window.VarnaAuth) return res(window.VarnaAuth);
  const sc = document.createElement('script');
  sc.src = `${ROOT}assets/auth.js?v=${window.__VER__ || ''}`;
  sc.onload = () => res(window.VarnaAuth);
  sc.onerror = () => { authLoading = null; rej(new Error('Could not load the login. Please check your connection and try again.')); };
  document.head.appendChild(sc);
}));
// 'Log in' in the nav reads 'Account' once a guest has logged in on this device
function accountLink() {
  let signedIn = false;
  try { signedIn = Object.keys(localStorage).some((k) => /^sb-.*-auth-token$/.test(k)) || !!JSON.parse(localStorage.getItem('varna-preview-v1') || '{}').me; } catch {}
  if (!signedIn) return;
  $$('[data-account-link]').forEach((a) => { a.textContent = 'Account'; a.setAttribute('aria-label', 'Your account'); });
}
/* log in (or sign up), save the booking request with an ID, then hand over to WhatsApp */
async function bookWithLogin({ booking, button, out, whatsappText }) {
  out.classList.remove('err');
  button.disabled = true;
  try {
    const auth = await loadAuth();
    const s = await auth.ensureLogin({ title: 'Log in to book', sub: 'Log in or create your Varna Stays account to send this booking. It takes under a minute.' });
    if (!s) { out.textContent = 'Please log in or sign up to send your booking.'; return; }
    if (s.fallback) {
      const url = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(whatsappText.replace(/\n?Booking ID: \*\{ID\}\*/, '').replace('{NAME}', ''))}`;
      out.innerHTML = `<span class="bk-done"><strong>Thank you, almost done.</strong> Send your booking to us on WhatsApp and we’ll confirm within minutes.<span class="bk-done-row"><a class="btn btn-cream" href="${url}" target="_blank" rel="noopener">Send on WhatsApp ↗</a></span></span>`;
      return;
    }
    accountLink();
    if (s.isAdmin) { out.innerHTML = `You’re logged in as admin. Add bookings from the <a href="${ROOT}admin#/bookings/new">dashboard</a>.`; return; }
    out.textContent = 'Saving your booking…';
    const b = await auth.requestBooking(booking);
    const name = s.guest?.full_name ? `\nName: ${s.guest.full_name}` : '';
    const text = whatsappText.replace('{ID}', b.code).replace('{NAME}', name);
    const url = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(text)}`;
    out.innerHTML = `<span class="bk-done"><strong>Booking request ${escText(b.code)} saved.</strong> Send it to us on WhatsApp and we’ll confirm within minutes.<span class="bk-done-row"><a class="btn btn-cream" href="${url}" target="_blank" rel="noopener">Send on WhatsApp ↗</a><a class="bk-acc" href="${ROOT}account">See my bookings</a></span></span>`;
  } catch (err) {
    out.classList.add('err');
    out.textContent = err.message || 'Something went wrong. Please try again.';
  } finally { button.disabled = false; }
}
const escText = (t) => String(t).replace(/[&<>]/g, escHtml);

/* small booking form at the bottom of a stay page: dates + guests -> a clear WhatsApp booking request.
   (A payment gateway can replace sendWhatsApp later.) */
function stayBooking() {
  const f = $('#stay-book');
  if (!f) return;
  const from = $('#b-from'), to = $('#b-to'), guests = $('#b-guests'), out = $('#b-msg-out');
  const today = new Date(); today.setHours(0, 0, 0, 0);
  from.min = iso(today);
  const p = new URLSearchParams(location.search);
  if (p.get('from')) from.value = p.get('from');
  if (p.get('to')) to.value = p.get('to');
  if (p.get('guests') && [...guests.options].some((o) => o.value === p.get('guests'))) guests.value = p.get('guests');
  from.addEventListener('change', () => { if (!from.value) return; const d = new Date(from.value + 'T00:00'); d.setDate(d.getDate() + 1); to.min = iso(d); if (!to.value || to.value <= from.value) to.value = iso(d); });
  const day = (v) => new Date(v + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  // live price: standard price, prices set for particular dates, weekly/monthly discounts and offers
  const qEl = $('#b-quote');
  let priceData = null, current = null;
  publicPriceData(f.dataset.slug, iso(today), iso(new Date(today.getTime() + 400 * 864e5)))
    .then((d) => { priceData = d; showQuote(); }).catch(() => {});
  function showQuote() {
    current = null;
    if (!priceData || !from.value || !to.value || to.value <= from.value) { qEl.hidden = true; return; }
    const q = quote({ stay_slug: f.dataset.slug, check_in: from.value, check_out: to.value, ...priceData });
    const taken = q.nightly.some((n) => priceData.taken.has(n.day)) || q.blocked;
    const minN = +priceData.pricing.min_nights || 1;
    const rates = [...new Set(q.nightly.map((n) => n.price))];
    const rateLine = rates.length === 1 ? `${inr(rates[0])} × ${q.nights} night${q.nights === 1 ? '' : 's'}` : `${q.nights} nights`;
    current = { ...q, taken, short: q.nights < minN, minN };
    qEl.hidden = false;
    qEl.classList.toggle('is-warn', taken || current.short);
    qEl.innerHTML = taken ? '<p>Some of these dates are already booked. Please choose other dates.</p>'
      : current.short ? `<p>This home needs at least ${minN} nights.</p>`
      : `<div class="rq-row"><span>${rateLine}</span><span>${inr(q.subtotal)}</span></div>${q.discount ? `<div class="rq-row rq-off"><span>${escText(q.discountLabel)}</span><span>−${inr(q.discount)}</span></div>` : ''}<div class="rq-row rq-total"><span>Total</span><span>${inr(q.total)}</span></div>`;
  }
  [from, to].forEach((el) => el.addEventListener('change', () => setTimeout(showQuote)));
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    out.classList.remove('err');
    if (!from.value || !to.value || to.value <= from.value) { out.classList.add('err'); out.textContent = 'Please choose your check-in and a later check-out date.'; return; }
    showQuote();
    if (current?.taken) { out.classList.add('err'); out.textContent = 'Some of these dates are already booked. Please choose other dates.'; return; }
    if (current?.short) { out.classList.add('err'); out.textContent = `This home needs at least ${current.minN} nights.`; return; }
    const n = nightsBetween(from.value, to.value), g = Number(guests.value);
    const text = [
      'Hello Varna Stays 👋',
      `I’d like to book *${f.dataset.name}* (${f.dataset.type}, ${f.dataset.area}).`,
      '',
      'Booking ID: *{ID}*{NAME}',
      `📅 Check-in: ${day(from.value)}`,
      `📅 Check-out: ${day(to.value)}`,
      `🌙 Nights: ${n}`,
      `👥 Guests: ${g}`,
      current ? `💰 Price on website: ${inr(current.total)}${current.discount ? ` (incl. ${current.discountLabel.toLowerCase()})` : ''}` : '',
      '',
      current ? 'Is it available? Please share the payment details.' : 'Is it available? Please share the total price and payment details.',
      '',
      '— sent from varnastays.com',
    ].join('\n');
    // one-page checkout, like Airbnb: log in or sign up, payment, review
    void text;
    location.href = `${ROOT}checkout?stay=${encodeURIComponent(f.dataset.slug)}&from=${from.value}&to=${to.value}&guests=${g}`;
  });
}

/* ---------- BOOK ---------- */
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function book() {
  reveal();
  fadeUps(0.45);
  const p = new URLSearchParams(location.search);
  const from = $('#r-from'), to = $('#r-to'), type = $('#r-type'), guests = $('#r-guests'), purpose = $('#r-purpose');
  if (p.get('type')) type.value = p.get('type');
  if (p.get('guests')) guests.value = p.get('guests');
  if (p.get('purpose')) purpose.value = p.get('purpose');
  if (p.get('from')) from.value = p.get('from');
  if (p.get('to')) to.value = p.get('to');
  from.min = iso(new Date());
  from.addEventListener('change', () => { if (!from.value) return; const d = new Date(from.value + 'T00:00'); d.setDate(d.getDate() + 1); to.min = iso(d); if (!to.value || to.value <= from.value) to.value = iso(d); });
  $('#book-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (id) => $(id).value.trim();
    const out = $('#r-out');
    out.classList.remove('err');
    if (!from.value || !to.value || to.value <= from.value) { out.classList.add('err'); out.textContent = 'Please choose your check-in and a later check-out date.'; return; }
    if (!v('#r-name') || !v('#r-phone')) { out.classList.add('err'); out.textContent = 'Please add your name and phone number.'; return; }
    const n = nightsBetween(from.value, to.value);
    const lines = [
      '*New stay request: Varna Stays*', '',
      `Purpose: ${purpose.value}`,
      `Guests: ${guests.value}`,
      `Type of home: ${type.value || 'Any, please suggest'}`,
      `Check-in: ${fmtDate(from.value)}`, `Check-out: ${fmtDate(to.value)}`, `Nights: ${n}`,
      `Name: ${v('#r-name')}`, `Phone: ${v('#r-phone')}`,
      v('#r-msg') ? `\nMessage: ${v('#r-msg')}` : '',
      '', 'Please suggest a home and send me the details.',
    ].filter((x, i, arr) => x !== '' || (i > 0 && arr[i - 1] !== ''));
    const chosen = stays.length === 1 && type.value === stays[0].type ? stays[0] : null;
    bookWithLogin({
      booking: {
        stay_slug: chosen ? chosen.slug : 'any',
        stay_name: chosen ? chosen.name : (type.value ? `Any ${type.value}` : 'Any home (please suggest)'),
        check_in: from.value, check_out: to.value, guests_count: Number(guests.value), purpose: purpose.value,
        notes: [v('#r-msg'), `Phone on form: ${v('#r-phone')}`].filter(Boolean).join(' · '),
      },
      button: $('#book-form button[type=submit]'), out,
      whatsappText: lines.join('\n').replace('*New stay request: Varna Stays*', '*New stay request: Varna Stays*\nBooking ID: *{ID}*'),
    });
  });
}

/* ---------- CONTACT ---------- */
/* open a WhatsApp chat with the business, message prefilled */
function sendWhatsApp(text, out) {
  const url = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(text)}`;
  const a = document.createElement('a');
  a.href = url; a.target = '_blank'; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
  if (out) { out.classList.remove('err'); out.innerHTML = `WhatsApp is opening with your details. Just press send. Not opening? <a href="${url}" target="_blank" rel="noopener">Tap here</a>.`; }
}
const fmtDate = (v) => (v ? new Date(v + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '?');
const nightsBetween = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 864e5);

function contact() {
  reveal();
  fadeUps(0.45);
  const p = new URLSearchParams(location.search);
  const stay = $('#c-stay'), type = $('#c-type');
  // choosing a stay sets its apartment type; choosing a different type clears the stay
  stay.addEventListener('change', () => { const t = stay.selectedOptions[0]?.dataset.type; if (t) type.value = t; });
  type.addEventListener('change', () => { const t = stay.selectedOptions[0]?.dataset.type; if (t && t !== type.value) stay.value = ''; });
  if (p.get('stay')) { stay.value = p.get('stay'); stay.dispatchEvent(new Event('change')); }
  if (p.get('type')) type.value = p.get('type');
  if (p.get('from')) $('#c-from').value = p.get('from');
  if (p.get('to')) $('#c-to').value = p.get('to');
  if (p.get('guests')) $('#c-guests').value = p.get('guests');
  const today = iso(new Date());
  $('#c-from').min = today;
  $('#c-from').addEventListener('change', () => { $('#c-to').min = $('#c-from').value; });
  $('#contact-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (id) => $(id).value.trim();
    const out = $('#form-msg');
    out.classList.remove('err');
    if (!v('#c-name') || !v('#c-phone')) { out.classList.add('err'); out.textContent = 'Please add your name and phone number.'; return; }
    if (!stay.value && !type.value) { out.classList.add('err'); out.innerHTML = 'Please choose a stay <strong>or</strong> an apartment type.'; stay.focus(); return; }
    const st = stay.value ? stay.selectedOptions[0].text : 'Any stay';
    const ty = type.value || 'Any type';
    const from = v('#c-from'), to = v('#c-to');
    const lines = [
      '*New enquiry: Varna Stays*', '',
      `Name: ${v('#c-name')}`, `Phone: ${v('#c-phone')}`, v('#c-email') ? `Email: ${v('#c-email')}` : '',
      `Stay: ${st}`, `Apartment type: ${ty}`,
      `Dates: ${fmtDate(from)} → ${fmtDate(to)}${from && to ? ` (${nightsBetween(from, to)} nights)` : ''}`,
      `Guests: ${v('#c-guests')}`,
      `OK to refer to a partner stay if full: ${$('#c-partner').checked ? 'Yes' : 'No'}`,
      v('#c-msg') ? `\nMessage: ${v('#c-msg')}` : '',
    ].filter(Boolean);
    sendWhatsApp(lines.join('\n'), out);
  });
}

/* ---------- BLOG: ask for a bigger home at the end of a post ---------- */
function blog() {
  reveal();
  fadeUps(0.45);
  const f = $('#blog-ask');
  if (!f) return;
  const from = $('#k-from'), to = $('#k-to'), out = $('#k-out');
  from.min = to.min = iso(new Date());
  from.addEventListener('change', () => { to.min = from.value; });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (id) => $(id).value.trim();
    const problem = !v('#k-name') || !v('#k-phone') ? 'Please add your name and phone number.'
      : from.value && to.value && to.value <= from.value ? 'Check-out must be after check-in.' : '';
    out.classList.toggle('err', !!problem);
    if (problem) { out.textContent = problem; return; }
    sendWhatsApp([
      '*New enquiry from the blog: Varna Stays*', '',
      `Home: ${v('#k-type')}`,
      `Dates: ${fmtDate(from.value)} → ${fmtDate(to.value)}${from.value && to.value ? ` (${nightsBetween(from.value, to.value)} nights)` : ''}`,
      `Guests: ${v('#k-guests')}`, `Name: ${v('#k-name')}`, `Phone: ${v('#k-phone')}`,
      `Reading: ${location.origin}${location.pathname}`, '', 'Please send me photos of homes that fit.',
    ].join('\n'), out);
  });
}

/* ---------- STAYS PAGE ---------- */
function staysPage() {
  reveal();
  fadeUps(0.45);
  const items = $$('.sx-item');
  // each stay reveals like a chapter: the big photo unveils upwards, the small one follows,
  // then the number, name and details settle in
  items.forEach((it) => {
    const big = $('.sx-big', it), small = $('.sx-small', it), txt = $$('.sx-top, .sx-name, .sx-blurb, .sx-facts, .sx-actions', it);
    gsap.set(big, { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set(small, { clipPath: 'inset(100% 0% 0% 0%)', y: 40 });
    gsap.set(txt, { y: 30, opacity: 0 });
    const tl = gsap.timeline({ paused: true })
      .to(big, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.out' })
      .to($('img', big), { scale: 1, duration: 1.8, ease: 'expo.out' }, 0)
      .to(small, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 1.2, ease: 'expo.out' }, 0.25)
      .to(txt, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.08 }, 0.2);
    gsap.set($('img', big), { scale: 1.15 });
    ScrollTrigger.create({ trigger: it, start: 'top 78%', once: true, onEnter: () => tl.play() });
    // gentle depth: the small photo drifts against the big one while scrolling
    gsap.fromTo(small, { yPercent: 12 }, { yPercent: -12, ease: 'none', immediateRender: false, scrollTrigger: { trigger: it, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo($('img', small), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: it, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // type filter
  const empty = $('.sx-empty');
  $$('.sx-pill').forEach((p) => p.addEventListener('click', () => {
    const f = p.dataset.filter;
    $$('.sx-pill').forEach((q) => q.classList.toggle('is-on', q === p));
    const show = items.filter((it) => f === 'all' || it.dataset.type === f);
    const hide = items.filter((it) => !show.includes(it));
    gsap.to(hide, { opacity: 0, y: 20, duration: 0.3, ease: 'power2.in', onComplete: () => hide.forEach((h) => (h.hidden = true)) });
    gsap.delayedCall(hide.length ? 0.32 : 0, () => {
      show.forEach((it, k) => { it.hidden = false; it.classList.toggle('is-flip', k % 2 === 1); });
      gsap.fromTo(show, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.08 });
      empty.hidden = show.length > 0;
      if (!show.length) { $('[data-empty-type]', empty).textContent = f; $('[data-empty-link]', empty).href = `${ROOT}book?type=${encodeURIComponent(f)}`; gsap.fromTo(empty, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out' }); }
      ScrollTrigger.refresh();
      lenis?.scrollTo($('.sx-list'), { offset: -120, duration: 1.2 });
    });
  }));
}

/* ---------- boot ---------- */
function boot() {
  navOnScroll();
  accountLink();
  datePickers();
  loadMaps(ROOT);
  sharedEffects();
  if (PAGE === 'home') home();
  else if (PAGE === 'stay') stay();
  else if (PAGE === 'book') book();
  else if (PAGE === 'contact') contact();
  else if (PAGE === 'stays') staysPage();
  else if (PAGE === 'blog') blog();

  else if (PAGE === 'checkout') { reveal(); fadeUps(0.3); loadAuth().then((a) => a.checkoutPage(ROOT, site)).catch((e) => { $('#co-steps').textContent = e.message; }); }
  else if (PAGE === 'account') { reveal(); fadeUps(0.45); loadAuth().then((a) => a.accountPage(ROOT)).catch((e) => { $('#account').textContent = e.message; }); }
  else { reveal(); fadeUps(0.45); }
  // when the last images finish loading, re-measure only if the page height really changed,
  // and wait until scrolling has come to rest so nothing jumps under the visitor
  let h0 = document.documentElement.scrollHeight;
  const settleRefresh = () => {
    const h1 = document.documentElement.scrollHeight;
    if (Math.abs(h1 - h0) < 2) return;
    const tryNow = () => { if (lenis && Math.abs(lenis.velocity) > 0.5) return setTimeout(tryNow, 200); h0 = h1; ScrollTrigger.refresh(); };
    tryNow();
  };
  addEventListener('load', settleRefresh);
  document.documentElement.classList.add('booted');
}
// wait for fonts, the load event and a stable viewport size (embedded previews resize while opening)
const stable = () => new Promise((res) => {
  let w = innerWidth, h = innerHeight, n = 0;
  const tick = () => { if (innerWidth === w && innerHeight === h) n++; else { n = 0; w = innerWidth; h = innerHeight; } n >= 4 ? res() : requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
});
// start as soon as the first picture the visitor sees is ready, instead of waiting for every
// image on the page (the hero slideshow loads the rest in the background)
const firstImg = document.querySelector('.hero-slides .hs, .page-hero img, main img');
const loaded = Promise.race([
  new Promise((res) => (document.readyState === 'complete' ? res() : addEventListener('load', res, { once: true }))),
  new Promise((res) => {
    const go = () => (firstImg && firstImg.decode ? firstImg.decode().then(res, res) : res());
    document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go, { once: true }) : go();
  }),
  new Promise((res) => setTimeout(res, 2500)),
]);
// the soft biscuit 'sound wave' glow at the bottom of the screen fades away once the page is ready
const finishLoader = () => {
  const pl = document.querySelector('.preloader');
  if (pl) { pl.classList.add('is-done'); setTimeout(() => pl.remove(), 1000); }
};
Promise.all([document.fonts?.ready || Promise.resolve(), loaded]).then(stable).then(finishLoader).then(boot);
