// Logins, guests and bookings.
// With a Supabase project set in src/config.js this talks to the real database.
// Without one it runs a "preview" backend that keeps sample data in this browser only,
// so the screens can be tried before anything is connected.
import { supabaseUrl, supabaseKey, phoneOtp } from './config.js';
import { DEFAULT_PRICING } from './pricing.js';

/* global __PREVIEW__ */
export const live = Boolean(supabaseUrl && supabaseKey) && !(typeof __PREVIEW__ !== 'undefined' && __PREVIEW__);
// phone + OTP login needs an SMS service connected in Supabase; the preview always shows it
export const otpEnabled = !live || !!phoneOtp;
export const DEFAULT_SETTINGS = { whatsapp_enabled: true, razorpay_enabled: false, razorpay_key_id: '' };

const today = () => new Date().toISOString().slice(0, 10);
const nights = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 864e5);
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

/* ------------------------------------------------------------------ live (Supabase) */
async function supabaseBackend() {
  const { createClient } = await import('@supabase/supabase-js');
  const sb = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: true, autoRefreshToken: true } });
  const must = ({ data, error }) => { if (error) throw new Error(friendly(error.message)); return data; };
  const friendly = (m) => (/invalid login/i.test(m) ? 'That email and password don’t match. Please try again.'
    : /already registered|already been registered/i.test(m) ? 'An account with this email already exists. Please log in instead.'
    : /password should be/i.test(m) ? 'Please use a password with at least 8 characters.'
    : m);

  async function session() {
    const { data: { session: s } } = await sb.auth.getSession();
    if (!s) return { user: null, guest: null, isAdmin: false };
    const [guest, admin] = await Promise.all([
      sb.from('guests').select('*').eq('user_id', s.user.id).maybeSingle().then(must),
      sb.rpc('is_admin').then(must),
    ]);
    return { user: { id: s.user.id, email: s.user.email }, guest, isAdmin: !!admin };
  }

  return {
    live: true,
    session,
    onChange: (cb) => sb.auth.onAuthStateChange(() => cb()),
    async signUp({ name, email, phone, password }) {
      const r = must(await sb.auth.signUp({ email, password, options: { data: { full_name: name, phone } } }));
      if (!r.session) {
        // email confirmation is switched on: try logging straight in, otherwise ask them to confirm
        const again = await sb.auth.signInWithPassword({ email, password });
        if (again.error) return { needsConfirm: true };
      }
      return session();
    },
    async signIn({ email, password }) { must(await sb.auth.signInWithPassword({ email, password })); return session(); },
    async signOut() { await sb.auth.signOut(); },
    // one step, like Airbnb: log in if the account exists, otherwise create it
    async continueWithEmail({ email, password, name, phone }) {
      const a = await sb.auth.signInWithPassword({ email, password });
      if (!a.error) return session();
      if (!/invalid login/i.test(a.error.message)) throw new Error(friendly(a.error.message));
      if (!name) return { needsDetails: true };
      const r = await sb.auth.signUp({ email, password, options: { data: { full_name: name, phone } } });
      if (r.error) throw new Error(/already registered/i.test(r.error.message) ? 'That password doesn’t match this email. Please try again, or tap “Forgot password?”.' : friendly(r.error.message));
      if (!r.data.session) { const b = await sb.auth.signInWithPassword({ email, password }); if (b.error) return { needsConfirm: true }; }
      return session();
    },
    async otpStart(phone) { must(await sb.auth.signInWithOtp({ phone })); },
    async otpVerify(phone, token) { must(await sb.auth.verifyOtp({ phone, token, type: 'sms' })); return session(); },
    async getSettings() { return { ...DEFAULT_SETTINGS, ...(must(await sb.from('site_settings').select('*').eq('id', 1).maybeSingle()) || {}) }; },
    async saveSettings(patch) { return must(await sb.from('site_settings').upsert({ id: 1, ...clean(patch) }).select().single()); },
    async resetPassword(email) { must(await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/account` })); },
    async updateProfile(patch) { return must(await sb.rpc('update_my_profile', { p_name: patch.full_name || null, p_phone: patch.phone || null, p_email: patch.email || null })); },
    async requestBooking(b) {
      return must(await sb.rpc('request_booking', {
        p_stay_slug: b.stay_slug, p_stay_name: b.stay_name, p_check_in: b.check_in, p_check_out: b.check_out,
        p_guests: b.guests_count, p_purpose: b.purpose || null, p_notes: b.notes || null,
      }));
    },
    async myBookings() { return must(await sb.from('bookings').select('*').order('check_in', { ascending: false })); },
    // admin
    async listBookings() { return must(await sb.from('bookings').select('*, guest:guests(id, full_name, phone, email)').order('created_at', { ascending: false })); },
    async listGuests() { return must(await sb.from('guest_stats').select('*').order('created_at', { ascending: false })); },
    async getGuest(id) {
      const [guest, bookings] = await Promise.all([
        sb.from('guest_stats').select('*').eq('id', id).single().then(must),
        sb.from('bookings').select('*').eq('guest_id', id).order('check_in', { ascending: false }).then(must),
      ]);
      return { guest, bookings };
    },
    async getBooking(id) { return must(await sb.from('bookings').select('*, guest:guests(id, full_name, phone, email)').eq('id', id).single()); },
    async createGuest(g) { return must(await sb.from('guests').insert(clean(g)).select().single()); },
    async updateGuest(id, patch) { return must(await sb.from('guests').update(clean(patch)).eq('id', id).select().single()); },
    async createBooking(b) { return must(await sb.from('bookings').insert(clean(b)).select().single()); },
    async updateBooking(id, patch) { return must(await sb.from('bookings').update(clean(patch)).eq('id', id).select().single()); },
    // pricing
    async getPricing(slug) { return (must(await sb.from('stay_pricing').select('*').eq('stay_slug', slug).maybeSingle())) || { stay_slug: slug, ...DEFAULT_PRICING }; },
    async savePricing(slug, patch) { return must(await sb.from('stay_pricing').upsert({ stay_slug: slug, ...clean(patch), updated_at: new Date().toISOString() }).select().single()); },
    async listOverrides(slug, from, to) { const rows = must(await sb.from('price_overrides').select('*').eq('stay_slug', slug).gte('day', from).lt('day', to)); return Object.fromEntries(rows.map((r) => [r.day, r])); },
    async setOverrides(slug, days, { price = null, blocked = false }) {
      if (price == null && !blocked) { must(await sb.from('price_overrides').delete().eq('stay_slug', slug).in('day', days)); return; }
      must(await sb.from('price_overrides').upsert(days.map((day) => ({ stay_slug: slug, day, price, blocked, updated_at: new Date().toISOString() }))));
    },
    async listOffers() { return must(await sb.from('offers').select('*').order('created_at', { ascending: false })); },
    async saveOffer(o) { const { id, ...rest } = o; return id ? must(await sb.from('offers').update(clean(rest)).eq('id', id).select().single()) : must(await sb.from('offers').insert(clean(rest)).select().single()); },
    async deleteOffer(id) { must(await sb.from('offers').delete().eq('id', id)); },
    // blog
    async listPosts() { return must(await sb.from('blog_posts').select('id, slug, title, category, cover, status, published_at, updated_at').order('updated_at', { ascending: false })); },
    async getPost(id) { return must(await sb.from('blog_posts').select('*').eq('id', id).single()); },
    async savePost(p) { const { id, ...rest } = p; return id ? must(await sb.from('blog_posts').update(clean(rest)).eq('id', id).select().single()) : must(await sb.from('blog_posts').insert(clean(rest)).select().single()); },
    async deletePost(id) { must(await sb.from('blog_posts').delete().eq('id', id)); },
  };
}

/* ------------------------------------------------------------------ preview (this browser only) */
function previewBackend() {
  const KEY = 'varna-preview-v1';
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const ago = (d) => new Date(Date.now() - d * 864e5).toISOString();
  const day = (d) => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
  const seed = () => {
    const g = [
      ['Ananya Rao', 'ananya.rao@example.com', '+91 98480 11223', 'website', 2],
      ['Rahul Mehta', 'rahul.m@example.com', '+91 99120 44551', 'airbnb', 6],
      ['Priya & Karthik', 'priya.k@example.com', '+91 90000 77812', 'website', 11],
      ['Daniel Brooks', 'dan.brooks@example.com', '+1 415 555 0142', 'booking.com', 19],
      ['Sneha Reddy', 'sneha.r@example.com', '+91 97010 33445', 'whatsapp', 27],
      ['Arjun Varma', '', '+91 93910 66770', 'walk-in', 40],
    ].map(([full_name, email, phone, source, d]) => ({ id: uid(), user_id: source === 'website' ? uid() : null, full_name, email, phone, source, city: '', notes: '', created_at: ago(d) }));
    let n = 1000;
    const b = [
      [1, -24, 5, 2, 12600, 12600, 'airbnb', 'completed'],
      [3, -18, 3, 4, 7900, 7900, 'booking.com', 'completed'],
      [0, -9, 2, 2, 5200, 5200, 'website', 'completed'],
      [4, -3, 6, 3, 15400, 15400, 'whatsapp', 'checked_in'],
      [1, 4, 3, 2, 7800, 3900, 'airbnb', 'confirmed'],
      [2, 9, 4, 3, 10400, 0, 'website', 'confirmed'],
      [5, 14, 2, 1, 5000, 0, 'walk-in', 'confirmed'],
      [0, 21, 3, 2, 0, 0, 'website', 'requested'],
      [3, -40, 2, 1, 4800, 0, 'booking.com', 'cancelled'],
    ].map(([gi, start, len, guests_count, amount, paid, source, status]) => ({
      id: uid(), code: `VS-${++n}`, guest_id: g[gi].id, stay_slug: 'sunleaf', stay_name: 'The Sunleaf',
      check_in: day(start), check_out: day(start + len), nights: len, guests_count, amount, paid, source, status,
      purpose: '', notes: '', ota_ref: source === 'airbnb' ? 'HMXK2Q' + n : '', created_at: ago(Math.max(1, -start + 6)),
    }));
    return { guests: g, bookings: b, seq: n, me: null, admin: { email: 'admin@varnastays.com', password: 'varna' }, ...seedPricing() };
  };
  function seedPricing() {
    const o = {};
    [[3, 2800], [4, 2800], [10, 2400], [11, 2400], [12, 2400]].forEach(([d, price]) => { o[day(d)] = { day: day(d), price, blocked: false }; });
    o[day(17)] = { day: day(17), price: null, blocked: true };
    return {
      pricing: { sunleaf: { stay_slug: 'sunleaf', ...DEFAULT_PRICING } },
      overrides: { sunleaf: o },
      offers: [
        { id: uid(), title: 'Long weekend', description: 'For stays that include a Saturday night.', kind: 'percent', value: 15, stay_slug: null, starts_on: day(0), ends_on: day(45), min_nights: 3, code: null, active: true, created_at: ago(2) },
        { id: uid(), title: 'Visa interview special', description: 'Flat off for US visa interview guests. Share the code on WhatsApp.', kind: 'flat', value: 500, stay_slug: 'sunleaf', starts_on: null, ends_on: null, min_nights: 1, code: 'VISA500', active: false, created_at: ago(8) },
      ],
    };
  }
  function seedPosts() {
    const post = (title, slug, cover, category, status, d) => ({ id: uid(), title, slug, category, status, cover: `/images/blog/${cover}.jpg`, cover_alt: '', seo_title: '', description: 'A sample summary, shown on Google and on the blog page.', body: 'This is a sample post.\n\n## A heading\n\n- One tip\n- Another tip', published_at: status === 'published' ? ago(d) : null, created_at: ago(d), updated_at: ago(d) });
    return [post('Numaish 2027: dates, metro and tips', 'numaish-2027-hyderabad', 'numaish-fair', 'What’s on', 'draft', 0), post('Golconda Fort in one evening', 'golconda-fort-evening-plan', 'golconda-fort', 'Things to do', 'published', 3)];
  }
  const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d ? (d.pricing ? d : { ...d, ...seedPricing() }) : seed(); } catch { return seed(); } };
  let db = load();
  const save = () => localStorage.setItem(KEY, JSON.stringify(db));
  save();
  const subs = new Set();
  const emit = () => subs.forEach((f) => f());
  const wait = (v) => new Promise((r) => setTimeout(() => r(v), 180));
  const stats = (g) => {
    const mine = db.bookings.filter((b) => b.guest_id === g.id && b.status !== 'cancelled');
    return { ...g, has_account: !!g.user_id, bookings_count: mine.length, total_amount: mine.reduce((s, b) => s + +b.amount, 0), total_paid: mine.reduce((s, b) => s + +b.paid, 0), last_check_in: mine.map((b) => b.check_in).sort().pop() || null };
  };
  const withGuest = (b) => { const g = db.guests.find((x) => x.id === b.guest_id); return { ...b, guest: g && { id: g.id, full_name: g.full_name, phone: g.phone, email: g.email } }; };
  const session = () => {
    if (!db.me) return wait({ user: null, guest: null, isAdmin: false });
    if (db.me === 'admin') return wait({ user: { id: 'admin', email: db.admin.email }, guest: null, isAdmin: true });
    const guest = db.guests.find((g) => g.user_id === db.me) || null;
    return wait({ user: { id: db.me, email: guest?.email }, guest, isAdmin: false });
  };
  const newBooking = (b) => {
    const row = { id: uid(), code: `VS-${++db.seq}`, amount: 0, paid: 0, source: 'website', status: 'requested', purpose: '', notes: '', ota_ref: '', created_at: new Date().toISOString(), ...clean(b) };
    row.nights = nights(row.check_in, row.check_out);
    db.bookings.push(row); save(); return row;
  };
  return {
    live: false,
    session,
    onChange: (cb) => subs.add(cb),
    async signUp({ name, email, phone, password }) {
      if (!password || password.length < 8) throw new Error('Please use a password with at least 8 characters.');
      if (db.guests.some((g) => g.user_id && g.email.toLowerCase() === email.toLowerCase())) throw new Error('An account with this email already exists. Please log in instead.');
      const user_id = uid();
      db.guests.push({ id: uid(), user_id, full_name: name, email, phone, source: 'website', city: '', notes: '', created_at: new Date().toISOString(), password });
      db.me = user_id; save(); emit(); return session();
    },
    async signIn({ email, password }) {
      if (email.toLowerCase() === db.admin.email && password === db.admin.password) { db.me = 'admin'; save(); emit(); return session(); }
      const g = db.guests.find((x) => x.user_id && x.email.toLowerCase() === email.toLowerCase());
      if (!g || (g.password && g.password !== password)) throw new Error('That email and password don’t match. Please try again.');
      db.me = g.user_id; save(); emit(); return session();
    },
    async signOut() { db.me = null; save(); emit(); },
    async continueWithEmail({ email, password, name, phone }) {
      const g = db.guests.find((x) => x.user_id && (x.email || '').toLowerCase() === email.toLowerCase());
      if (g) { if (g.password && g.password !== password) throw new Error('That password doesn’t match this email. Please try again.'); db.me = g.user_id; save(); emit(); return session(); }
      if (!name) return { needsDetails: true };
      return this.signUp({ name, email, phone, password });
    },
    async otpStart(phone) { if (phone.replace(/\D/g, '').length < 10) throw new Error('Please enter a valid phone number.'); return wait(true); },
    async otpVerify(phone, token) {
      if (token !== '123456') throw new Error('That code isn’t right. In the preview the code is 123456.');
      const digits = phone.replace(/\D/g, '');
      let g = db.guests.find((x) => x.user_id && (x.phone || '').replace(/\D/g, '').endsWith(digits.slice(-10)));
      if (!g) { g = { id: uid(), user_id: uid(), full_name: 'New guest', email: '', phone, source: 'website', city: '', notes: '', created_at: new Date().toISOString() }; db.guests.push(g); }
      db.me = g.user_id; save(); emit(); return session();
    },
    async getSettings() { return wait({ ...DEFAULT_SETTINGS, ...(db.settings || {}) }); },
    async saveSettings(patch) { db.settings = { ...DEFAULT_SETTINGS, ...(db.settings || {}), ...clean(patch) }; save(); return wait(db.settings); },
    async resetPassword() { return wait(true); },
    async updateProfile(patch) { const g = db.guests.find((x) => x.user_id === db.me); Object.assign(g, clean(patch)); save(); return wait(g); },
    async requestBooking(b) { const g = db.guests.find((x) => x.user_id === db.me); return wait(newBooking({ ...b, guest_id: g.id })); },
    async myBookings() { const g = db.guests.find((x) => x.user_id === db.me); return wait(db.bookings.filter((b) => b.guest_id === g?.id).sort((a, b) => b.check_in.localeCompare(a.check_in))); },
    async listBookings() { return wait(db.bookings.map(withGuest).sort((a, b) => b.created_at.localeCompare(a.created_at))); },
    async listGuests() { return wait(db.guests.map(stats).sort((a, b) => b.created_at.localeCompare(a.created_at))); },
    async getGuest(id) { const g = db.guests.find((x) => x.id === id); if (!g) throw new Error('Guest not found'); return wait({ guest: stats(g), bookings: db.bookings.filter((b) => b.guest_id === id).sort((a, b) => b.check_in.localeCompare(a.check_in)) }); },
    async getBooking(id) { const b = db.bookings.find((x) => x.id === id); if (!b) throw new Error('Booking not found'); return wait(withGuest(b)); },
    async createGuest(g) { const row = { id: uid(), user_id: null, city: '', notes: '', created_at: new Date().toISOString(), ...clean(g) }; db.guests.push(row); save(); return wait(row); },
    async updateGuest(id, patch) { const g = db.guests.find((x) => x.id === id); Object.assign(g, clean(patch)); save(); return wait(g); },
    async createBooking(b) { return wait(newBooking(b)); },
    async updateBooking(id, patch) { const b = db.bookings.find((x) => x.id === id); Object.assign(b, clean(patch)); if (b.check_in && b.check_out) b.nights = nights(b.check_in, b.check_out); save(); return wait(b); },
    async getPricing(slug) { return wait(db.pricing[slug] || { stay_slug: slug, ...DEFAULT_PRICING }); },
    async savePricing(slug, patch) { db.pricing[slug] = { ...(db.pricing[slug] || { stay_slug: slug, ...DEFAULT_PRICING }), ...clean(patch) }; save(); return wait(db.pricing[slug]); },
    async listOverrides(slug, from, to) { const all = db.overrides[slug] || {}; return wait(Object.fromEntries(Object.entries(all).filter(([d]) => d >= from && d < to))); },
    async setOverrides(slug, days, { price = null, blocked = false }) {
      const all = (db.overrides[slug] ||= {});
      days.forEach((d) => { if (price == null && !blocked) delete all[d]; else all[d] = { day: d, price, blocked }; });
      save(); return wait(true);
    },
    async listOffers() { return wait([...db.offers].sort((a, b) => b.created_at.localeCompare(a.created_at))); },
    async saveOffer(o) {
      if (o.id) { const x = db.offers.find((y) => y.id === o.id); Object.assign(x, clean(o)); save(); return wait(x); }
      const row = { ...clean(o), id: uid(), created_at: new Date().toISOString() }; db.offers.push(row); save(); return wait(row);
    },
    async deleteOffer(id) { db.offers = db.offers.filter((x) => x.id !== id); save(); return wait(true); },
    async listPosts() { return wait([...(db.posts ||= seedPosts())].sort((a, b) => b.updated_at.localeCompare(a.updated_at))); },
    async getPost(id) { const p = (db.posts ||= seedPosts()).find((x) => x.id === id); if (!p) throw new Error('Post not found'); return wait({ ...p }); },
    async savePost(p) {
      const all = (db.posts ||= seedPosts());
      if (all.some((x) => x.slug === p.slug && x.id !== p.id)) throw new Error('duplicate page address');
      let x = all.find((y) => y.id === p.id);
      if (x) Object.assign(x, clean(p)); else { x = { published_at: null, created_at: p.updated_at, ...clean(p), id: uid() }; all.push(x); }
      save(); return wait({ ...x });
    },
    async deletePost(id) { db.posts = (db.posts || []).filter((x) => x.id !== id); save(); return wait(true); },
    resetPreview() { db = seed(); save(); emit(); },
  };
}

let api;
export const backend = () => (api ||= live ? supabaseBackend() : Promise.resolve(previewBackend()));
export { today, nights };

