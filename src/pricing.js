// Price for a stay: standard nightly price, optional weekend price, prices set for particular dates,
// weekly / monthly discounts and offers. The best single discount applies (they don't stack).
export const DEFAULT_PRICING = { base_price: 2600, weekend_price: null, weekly_discount_pct: 10, monthly_discount_pct: 20, min_nights: 1 };

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const eachNight = (from, to) => {
  const out = [];
  for (let d = new Date(from + 'T00:00'); iso(d) < to; d.setDate(d.getDate() + 1)) out.push(iso(d));
  return out;
};
const isWeekendNight = (day) => { const w = new Date(day + 'T00:00').getDay(); return w === 5 || w === 6; };

/* price of one night, and whether it was set specially for that date */
export function nightPrice(day, pricing = DEFAULT_PRICING, overrides = {}) {
  const o = overrides[day];
  if (o && o.price != null && o.price !== '') return { price: +o.price, custom: true, blocked: !!o.blocked };
  const wk = pricing.weekend_price != null && pricing.weekend_price !== '' && isWeekendNight(day);
  return { price: +(wk ? pricing.weekend_price : pricing.base_price), custom: false, weekend: wk, blocked: !!o?.blocked };
}

/* does an offer apply to this stay and these dates? */
export function offerApplies(o, { stay_slug, check_in, nights }) {
  if (!o.active) return false;
  if (o.stay_slug && o.stay_slug !== stay_slug) return false;
  if (o.starts_on && check_in < o.starts_on) return false;
  if (o.ends_on && check_in > o.ends_on) return false;
  if (nights < (o.min_nights || 1)) return false;
  return true;
}

export function quote({ stay_slug, check_in, check_out, pricing = DEFAULT_PRICING, overrides = {}, offers = [] }) {
  const days = check_in && check_out && check_out > check_in ? eachNight(check_in, check_out) : [];
  const nightly = days.map((d) => ({ day: d, ...nightPrice(d, pricing, overrides) }));
  const subtotal = nightly.reduce((s, n) => s + n.price, 0);
  const nights = days.length;
  const options = [];
  if (nights >= 28 && +pricing.monthly_discount_pct > 0) options.push({ label: `Monthly discount (${+pricing.monthly_discount_pct}%)`, amount: subtotal * pricing.monthly_discount_pct / 100 });
  else if (nights >= 7 && +pricing.weekly_discount_pct > 0) options.push({ label: `Weekly discount (${+pricing.weekly_discount_pct}%)`, amount: subtotal * pricing.weekly_discount_pct / 100 });
  for (const o of offers) {
    if (o.code || !offerApplies(o, { stay_slug, check_in, nights })) continue;
    options.push({ label: o.kind === 'percent' ? `${o.title} (${+o.value}%)` : o.title, amount: o.kind === 'percent' ? subtotal * o.value / 100 : Math.min(+o.value, subtotal) });
  }
  const best = options.sort((a, b) => b.amount - a.amount)[0] || null;
  const discount = best ? Math.round(best.amount) : 0;
  return { nights, nightly, subtotal, discount, discountLabel: best?.label || '', total: subtotal - discount, blocked: nightly.some((n) => n.blocked) };
}

export const inr = (n) => `₹${Math.round(Number(n || 0)).toLocaleString('en-IN')}`;
export const kShort = (n) => { n = +n || 0; return n >= 1000 ? `₹${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1).replace(/\.0$/, '')}K` : `₹${n}`; };
