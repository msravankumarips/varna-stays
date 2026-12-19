// Logins, guests and bookings.
// With a Supabase project set in src/config.js this talks to the real database.
// Without one it runs a "preview" backend that keeps sample data in this browser only,
// so the screens can be tried before anything is connected.
import { supabaseUrl, supabaseKey } from './config.js';

/* global __PREVIEW__ */
export const live = Boolean(supabaseUrl && supabaseKey) && !(typeof __PREVIEW__ !== 'undefined' && __PREVIEW__);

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
    async resetPassword(email) { must(await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/account` })); },
    async updateProfile(patch) { return must(await sb.rpc('update_my_profile', { p_name: patch.full_name, p_phone: patch.phone })); },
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
    return { guests: g, bookings: b, seq: n, me: null, admin: { email: 'admin@varnastays.com', password: 'varna' } };
  };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { return seed(); } };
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
    resetPreview() { db = seed(); save(); emit(); },
  };
}

let api;
export const backend = () => (api ||= live ? supabaseBackend() : Promise.resolve(previewBackend()));
export { today, nights };
