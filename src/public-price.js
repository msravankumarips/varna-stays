// Prices for the website's booking form, without loading the login code.
import { supabaseUrl, supabaseKey } from './config.js';
import { DEFAULT_PRICING } from './pricing.js';
/* global __PREVIEW__ */
const live = Boolean(supabaseUrl && supabaseKey) && !(typeof __PREVIEW__ !== 'undefined' && __PREVIEW__);
const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/* standard price, date prices, active offers and taken nights for one stay */
export async function publicPriceData(slug, from, to) {
  if (!live) {
    let db = {};
    try { db = JSON.parse(localStorage.getItem('varna-preview-v1')) || {}; } catch {}
    const taken = new Set();
    (db.bookings || []).filter((b) => b.stay_slug === slug && ['confirmed', 'checked_in', 'completed'].includes(b.status)).forEach((b) => {
      for (let d = new Date(b.check_in + 'T00:00'); isoDay(d) < b.check_out; d.setDate(d.getDate() + 1)) taken.add(isoDay(d));
    });
    return { pricing: db.pricing?.[slug] || { stay_slug: slug, ...DEFAULT_PRICING }, overrides: db.overrides?.[slug] || {}, offers: (db.offers || []).filter((o) => o.active), taken };
  }
  const h = { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` };
  const get = (path) => fetch(`${supabaseUrl}/rest/v1/${path}`, { headers: h }).then((r) => (r.ok ? r.json() : Promise.reject(new Error('price lookup failed'))));
  const s = encodeURIComponent(slug);
  const [pr, ov, of, tk] = await Promise.all([
    get(`stay_pricing?stay_slug=eq.${s}&select=*`),
    get(`price_overrides?stay_slug=eq.${s}&day=gte.${from}&day=lt.${to}&select=day,price,blocked`),
    get('offers?active=eq.true&select=*'),
    fetch(`${supabaseUrl}/rest/v1/rpc/booked_nights`, { method: 'POST', headers: { ...h, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_stay_slug: slug, p_from: from, p_to: to }) }).then((r) => (r.ok ? r.json() : [])).catch(() => []),
  ]);
  return { pricing: pr[0] || { stay_slug: slug, ...DEFAULT_PRICING }, overrides: Object.fromEntries(ov.map((r) => [r.day, r])), offers: of, taken: new Set(tk.map((r) => r.day ?? r)) };
}
