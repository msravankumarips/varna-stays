// Varna Stays admin dashboard: bookings, guests, guest profiles, add booking, create guest.
import './admin.css';
import '@fontsource/gloock/400.css';
import '@fontsource/hanken-grotesk/400.css';
import '@fontsource/hanken-grotesk/500.css';
import { backend, nights } from '../backend.js';

const STAYS = window.__STAYS__ || [];
const MARK = window.__MARK__ || 'VARNA STAYS';
const app = document.getElementById('app');
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => `₹${Math.round(Number(n || 0)).toLocaleString('en-IN')}`;
const fmt = (v, opts = { day: 'numeric', month: 'short', year: 'numeric' }) => (v ? new Date(v.length === 10 ? v + 'T00:00' : v).toLocaleDateString('en-IN', opts) : '—');
const short = (v) => fmt(v, { day: 'numeric', month: 'short' });
const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const todayIso = () => isoDay(new Date());
const plus = (iso, n) => { const d = new Date(iso + 'T00:00'); d.setDate(d.getDate() + n); return isoDay(d); };

const SOURCES = [['website', 'Website'], ['whatsapp', 'WhatsApp'], ['airbnb', 'Airbnb'], ['booking.com', 'Booking.com'], ['makemytrip', 'MakeMyTrip'], ['agoda', 'Agoda'], ['goibibo', 'Goibibo'], ['walk-in', 'Walk-in / phone'], ['other', 'Other']];
const sourceName = (k) => (SOURCES.find(([v]) => v === k) || [k, k || '—'])[1];
const STATUSES = [['requested', 'Requested'], ['confirmed', 'Confirmed'], ['checked_in', 'Checked in'], ['completed', 'Completed'], ['cancelled', 'Cancelled']];
const statusName = (k) => (STATUSES.find(([v]) => v === k) || [k, k])[1];
const pill = (st) => `<span class="pill st-${esc(st)}">${esc(statusName(st))}</span>`;
const initials = (n) => esc((n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase());

let api, me;
// each screen gets a number; a slow screen that finishes after the host moved on is dropped
let navTok = 0;
const STALE = new Error('stale');
const view = (t) => { const m = $('.ad-main'); if (t !== navTok || !m) throw STALE; return m; };

/* ---------------------------------------------------------------- shell */
const icons = {
  overview: '<svg viewBox="0 0 20 20"><rect x="2.5" y="2.5" width="6" height="6" rx="1"/><rect x="11.5" y="2.5" width="6" height="6" rx="1"/><rect x="2.5" y="11.5" width="6" height="6" rx="1"/><rect x="11.5" y="11.5" width="6" height="6" rx="1"/></svg>',
  bookings: '<svg viewBox="0 0 20 20"><rect x="2.5" y="4" width="15" height="13.5" rx="1.5"/><path d="M2.5 8h15M6.5 2v4M13.5 2v4"/></svg>',
  guests: '<svg viewBox="0 0 20 20"><circle cx="8" cy="6.5" r="3"/><path d="M2.5 17c.6-3.4 2.8-5.2 5.5-5.2s4.9 1.8 5.5 5.2"/><path d="M13 3.8a3 3 0 0 1 0 5.4M15.2 12.2c1.3.8 2 2.4 2.3 4.8"/></svg>',
  plus: '<svg viewBox="0 0 20 20"><path d="M10 4v12M4 10h12"/></svg>',
  out: '<svg viewBox="0 0 20 20"><path d="M8 3.5H4.5v13H8M12 6.5 15.5 10 12 13.5M15.5 10H8"/></svg>',
  site: '<svg viewBox="0 0 20 20"><path d="M7 4h9v9M16 4 5 15"/></svg>',
};

function shell(active, body) {
  const nav = [['overview', '#/', 'Overview'], ['bookings', '#/bookings', 'Bookings'], ['guests', '#/guests', 'Guests']];
  app.className = 'ad';
  app.innerHTML = `
  <aside class="ad-side">
    <a class="ad-logo" href="#/" aria-label="Dashboard home">${MARK}</a>
    <span class="ad-role">Host dashboard</span>
    <nav class="ad-nav">${nav.map(([k, href, label]) => `<a href="${href}" class="${active === k ? 'is-on' : ''}">${icons[k]}<span>${label}</span></a>`).join('')}</nav>
    <div class="ad-quick">
      <a class="ad-btn ad-btn-terra" href="#/bookings/new">${icons.plus}<span>Add booking</span></a>
      <a class="ad-btn ad-btn-line" href="#/guests/new">${icons.plus}<span>Create guest</span></a>
    </div>
    <div class="ad-foot">
      ${api.live ? '' : '<span class="ad-preview" title="Sample data, saved in this browser only">Preview · sample data</span>'}
      <span class="ad-me">${esc(me.user.email || '')}</span>
      <div class="ad-foot-links"><a href="./" target="_blank" rel="noopener">${icons.site}Website</a><button type="button" data-signout>${icons.out}Log out</button></div>
    </div>
  </aside>
  <main class="ad-main">${body}</main>`;
  $('[data-signout]').addEventListener('click', async () => { await api.signOut(); location.hash = '#/'; start(); });
  return ++navTok;
}

const head = (title, sub = '', actions = '') => `<header class="ad-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="ad-head-actions">${actions}</div></header>`;
const loading = () => '<div class="ad-loading"><span></span><span></span><span></span></div>';
const empty = (t) => `<div class="ad-empty">${t}</div>`;

/* ---------------------------------------------------------------- login */
function loginScreen(err = '') {
  navTok++;
  app.className = 'ad-login';
  app.innerHTML = `
  <div class="lg-card">
    <div class="lg-mark">${MARK}</div>
    <p class="lg-kicker">Host dashboard</p>
    <h1>Welcome back</h1>
    <form class="lg-form" novalidate>
      <label class="fld"><span>Email</span><input name="email" type="email" autocomplete="username" required></label>
      <label class="fld"><span>Password</span><input name="password" type="password" autocomplete="current-password" required></label>
      <button class="ad-btn ad-btn-olive lg-go" type="submit">Log in</button>
      <p class="lg-msg ${err ? 'err' : ''}" role="status">${esc(err)}</p>
    </form>
    ${api.live ? '' : '<p class="lg-hint"><strong>Preview mode.</strong> Try it with <code>admin@varnastays.com</code> and password <code>varna</code>. Sample data stays in this browser only.</p>'}
  </div>`;
  const f = $('.lg-form');
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('.lg-go'); btn.disabled = true; $('.lg-msg').textContent = 'Logging in…'; $('.lg-msg').classList.remove('err');
    try {
      const s = await api.signIn({ email: f.email.value.trim(), password: f.password.value });
      if (!s.isAdmin) { await api.signOut(); return loginScreen('This account is not an admin. Use the account set up for the host.'); }
      me = s; route();
    } catch (er) { loginScreen(er.message); }
  });
  setTimeout(() => f.email.focus(), 50);
}

/* ---------------------------------------------------------------- overview */
async function overview() {
  const tok = shell('overview', head('Overview', fmt(todayIso(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + loading());
  const [bookings, guests] = await Promise.all([api.listBookings(), api.listGuests()]);
  const t = todayIso(), month = t.slice(0, 7);
  const active = bookings.filter((b) => b.status !== 'cancelled');
  const thisMonth = active.filter((b) => b.check_in.slice(0, 7) === month);
  const upcoming = active.filter((b) => b.check_in >= t && ['requested', 'confirmed'].includes(b.status)).sort((a, b) => a.check_in.localeCompare(b.check_in));
  const staying = active.filter((b) => b.check_in <= t && b.check_out > t && b.status !== 'requested');
  const newGuests = guests.filter((g) => Date.now() - new Date(g.created_at) < 30 * 864e5);
  const requests = bookings.filter((b) => b.status === 'requested');
  const due = active.reduce((s, b) => s + Math.max(0, +b.amount - +b.paid), 0);
  const tiles = [
    ['Bookings this month', thisMonth.length, `${thisMonth.reduce((s, b) => s + b.nights, 0)} nights`],
    ['Revenue this month', money(thisMonth.reduce((s, b) => s + +b.amount, 0)), `${money(thisMonth.reduce((s, b) => s + +b.paid, 0))} received`],
    ['New requests', requests.length, requests.length ? 'Waiting for you to confirm' : 'All caught up'],
    ['New guests', newGuests.length, 'Last 30 days'],
  ];
  view(tok).innerHTML = head('Overview', fmt(t, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), `<a class="ad-btn ad-btn-olive" href="#/bookings/new">${icons.plus}Add booking</a>`) + `
    <section class="tiles">${tiles.map(([k, v, s], i) => `<div class="tile ${i === 1 ? 'tile-dark' : ''}"><span class="tile-k">${k}</span><strong>${v}</strong><span class="tile-s">${s}</span></div>`).join('')}</section>
    ${due ? `<p class="ad-note">Balance still to collect across all bookings: <strong>${money(due)}</strong></p>` : ''}
    <section class="ov-grid">
      <div class="card">
        <div class="card-head"><h2>Coming up</h2><a href="#/bookings">All bookings ↗</a></div>
        ${staying.map((b) => arrival(b, 'Staying now')).join('')}
        ${upcoming.slice(0, 6).map((b) => arrival(b)).join('') || (staying.length ? '' : empty('No upcoming arrivals yet.'))}
      </div>
      <div class="card">
        <div class="card-head"><h2>New guests</h2><a href="#/guests">All guests ↗</a></div>
        ${guests.slice(0, 6).map((g) => `<a class="mini" href="#/guests/${g.id}"><span class="av">${initials(g.full_name)}</span><span class="mini-main"><strong>${esc(g.full_name)}</strong><span>${esc(sourceName(g.source))} · joined ${short(g.created_at)}</span></span><span class="mini-end">${g.bookings_count} booking${g.bookings_count === 1 ? '' : 's'}</span></a>`).join('') || empty('No guests yet.')}
      </div>
    </section>`;
}
const arrival = (b, tag) => `<a class="mini" href="#/bookings/${b.id}"><span class="cal"><b>${new Date(b.check_in + 'T00:00').getDate()}</b>${fmt(b.check_in, { month: 'short' })}</span><span class="mini-main"><strong>${esc(b.guest?.full_name || 'Guest')}</strong><span>${esc(b.code)} · ${esc(b.stay_name || b.stay_slug)} · ${b.nights} night${b.nights === 1 ? '' : 's'}</span></span><span class="mini-end">${tag ? `<span class="pill st-checked_in">${tag}</span>` : pill(b.status)}</span></a>`;

/* ---------------------------------------------------------------- bookings */
async function bookingsPage(q) {
  const tok = shell('bookings', head('Bookings') + loading());
  const all = await api.listBookings();
  let status = q.get('status') || 'all', term = '', src = 'all';
  const counts = Object.fromEntries(STATUSES.map(([k]) => [k, all.filter((b) => b.status === k).length]));
  view(tok).innerHTML = head('Bookings', `${all.length} booking${all.length === 1 ? '' : 's'} in total`, `<a class="ad-btn ad-btn-olive" href="#/bookings/new">${icons.plus}Add booking</a>`) + `
    <div class="toolbar">
      <div class="seg">${[['all', 'All', all.length], ...STATUSES.map(([k, l]) => [k, l, counts[k]])].map(([k, l, n]) => `<button type="button" data-st="${k}" class="${k === status ? 'is-on' : ''}">${l}<i>${n}</i></button>`).join('')}</div>
      <div class="tool-r">
        <select class="sel" data-src aria-label="Source"><option value="all">All sources</option>${SOURCES.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>
        <input class="search" type="search" placeholder="Search ID, guest, phone…" data-q aria-label="Search bookings">
      </div>
    </div>
    <div class="card card-flush"><div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>ID</th><th>Guest</th><th>Stay</th><th>Dates</th><th class="num">Nights</th><th class="num">Guests</th><th>Source</th><th class="num">Amount</th><th class="num">Paid</th><th>Status</th></tr></thead>
      <tbody></tbody></table></div></div>`;
  const draw = () => {
    const t = term.toLowerCase();
    const rows = all.filter((b) => (status === 'all' || b.status === status) && (src === 'all' || b.source === src)
      && (!t || [b.code, b.guest?.full_name, b.guest?.phone, b.guest?.email, b.ota_ref, b.stay_name].some((x) => String(x || '').toLowerCase().includes(t))));
    $('.tbl tbody').innerHTML = rows.map((b) => `
      <tr data-href="#/bookings/${b.id}" tabindex="0">
        <td><span class="code">${esc(b.code)}</span></td>
        <td><a class="who" href="#/guests/${b.guest?.id || ''}">${esc(b.guest?.full_name || '—')}</a><span class="sub">${esc(b.guest?.phone || '')}</span></td>
        <td>${esc(b.stay_name || b.stay_slug)}</td>
        <td class="nowrap">${short(b.check_in)} → ${short(b.check_out)}</td>
        <td class="num">${b.nights}</td><td class="num">${b.guests_count}</td>
        <td>${esc(sourceName(b.source))}${b.ota_ref ? `<span class="sub">${esc(b.ota_ref)}</span>` : ''}</td>
        <td class="num">${+b.amount ? money(b.amount) : '<span class="muted">—</span>'}</td>
        <td class="num">${+b.paid ? money(b.paid) : '<span class="muted">—</span>'}</td>
        <td>${pill(b.status)}</td>
      </tr>`).join('') || `<tr><td colspan="10">${empty('No bookings match.')}</td></tr>`;
  };
  $$('[data-st]').forEach((b) => b.addEventListener('click', () => { status = b.dataset.st; $$('[data-st]').forEach((x) => x.classList.toggle('is-on', x === b)); draw(); }));
  $('[data-q]').addEventListener('input', (e) => { term = e.target.value; draw(); });
  $('[data-src]').addEventListener('change', (e) => { src = e.target.value; draw(); });
  rowLinks();
  draw();
}
function rowLinks() {
  const go = (e) => { if (e.target.closest('a')) return; const tr = e.target.closest('tr[data-href]'); if (tr) location.hash = tr.dataset.href; };
  $('.tbl').addEventListener('click', go);
  $('.tbl').addEventListener('keydown', (e) => { if (e.key === 'Enter') go(e); });
}

/* one booking: details + quick edit */
async function bookingDetail(id) {
  const tok = shell('bookings', head('Booking') + loading());
  const b = await api.getBooking(id);
  const due = Math.max(0, +b.amount - +b.paid);
  view(tok).innerHTML = `<a class="back" href="#/bookings">← All bookings</a>` + head(`Booking <span class="code code-lg">${esc(b.code)}</span>`, `Created ${fmt(b.created_at)} · ${esc(sourceName(b.source))}`, pill(b.status)) + `
    <section class="bd-grid">
      <form class="card form" data-edit novalidate>
        <h2>Details</h2>
        <div class="row2">
          ${stayField(b.stay_slug, b.stay_name)}
          <label class="fld"><span>Guests</span><input name="guests_count" type="number" min="1" max="7" value="${b.guests_count}"></label>
        </div>
        <div class="row2">
          <label class="fld"><span>Check-in</span><input name="check_in" type="date" value="${b.check_in}" required></label>
          <label class="fld"><span>Check-out</span><input name="check_out" type="date" value="${b.check_out}" required></label>
        </div>
        <div class="row2">
          <label class="fld"><span>Status</span><select name="status">${STATUSES.map(([v, l]) => `<option value="${v}"${v === b.status ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
          <label class="fld"><span>Source</span><select name="source">${SOURCES.map(([v, l]) => `<option value="${v}"${v === b.source ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
        </div>
        <div class="row2">
          <label class="fld"><span>Total amount (₹)</span><input name="amount" type="number" min="0" step="1" value="${+b.amount || ''}" placeholder="0"></label>
          <label class="fld"><span>Paid so far (₹)</span><input name="paid" type="number" min="0" step="1" value="${+b.paid || ''}" placeholder="0"></label>
        </div>
        <label class="fld"><span>OTA / reference number</span><input name="ota_ref" value="${esc(b.ota_ref)}" placeholder="e.g. Airbnb HMXK2Q"></label>
        <label class="fld"><span>Notes</span><textarea name="notes" rows="3" placeholder="Arrival time, requests…">${esc(b.notes)}</textarea></label>
        <div class="form-end"><button class="ad-btn ad-btn-olive" type="submit">Save changes</button><span class="msg" role="status"></span></div>
      </form>
      <aside class="bd-side">
        <a class="card guest-card" href="#/guests/${b.guest?.id}"><span class="av av-lg">${initials(b.guest?.full_name)}</span><div><strong>${esc(b.guest?.full_name || 'Guest')}</strong><span>${esc(b.guest?.phone || '')}</span><span>${esc(b.guest?.email || '')}</span></div><span class="arrow">↗</span></a>
        <div class="card sum">
          <div><span>Stay</span><strong>${b.nights} night${b.nights === 1 ? '' : 's'}</strong></div>
          <div><span>Total</span><strong>${money(b.amount)}</strong></div>
          <div><span>Paid</span><strong>${money(b.paid)}</strong></div>
          <div class="${due ? 'due' : ''}"><span>Balance</span><strong>${money(due)}</strong></div>
        </div>
        ${b.purpose ? `<div class="card"><span class="k">Purpose of stay</span><p>${esc(b.purpose)}</p></div>` : ''}
        ${b.guest?.phone ? `<a class="ad-btn ad-btn-line wide" target="_blank" rel="noopener" href="https://wa.me/${esc(b.guest.phone.replace(/\D/g, ''))}?text=${encodeURIComponent(`Hello ${b.guest.full_name.split(' ')[0]}, this is Varna Stays about your booking ${b.code}.`)}">Message on WhatsApp ↗</a>` : ''}
      </aside>
    </section>`;
  const f = $('[data-edit]');
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    if (!d.check_in || !d.check_out || d.check_out <= d.check_in) return say(f, 'Check-out must be after check-in.', true);
    const st = STAYS.find((x) => x.slug === d.stay_slug);
    try {
      await api.updateBooking(id, { stay_slug: d.stay_slug, stay_name: st ? st.name : b.stay_name, guests_count: +d.guests_count || 1, check_in: d.check_in, check_out: d.check_out, status: d.status, source: d.source, amount: +d.amount || 0, paid: +d.paid || 0, ota_ref: d.ota_ref, notes: d.notes });
      toast('Booking saved'); bookingDetail(id);
    } catch (er) { say(f, er.message, true); }
  });
}

/* ---------------------------------------------------------------- guests */
async function guestsPage() {
  const tok = shell('guests', head('Guests') + loading());
  const all = await api.listGuests();
  let tab = 'all', term = '';
  const isNew = (g) => Date.now() - new Date(g.created_at) < 30 * 864e5;
  const views = [['all', 'All', () => true], ['new', 'New (30 days)', isNew], ['account', 'Has account', (g) => g.has_account], ['added', 'Added by you', (g) => !g.has_account]];
  view(tok).innerHTML = head('Guests', `${all.length} guest${all.length === 1 ? '' : 's'} · ${all.filter((g) => g.has_account).length} signed up on the website`, `<a class="ad-btn ad-btn-olive" href="#/guests/new">${icons.plus}Create guest</a>`) + `
    <div class="toolbar">
      <div class="seg">${views.map(([k, l, fn]) => `<button type="button" data-v="${k}" class="${k === tab ? 'is-on' : ''}">${l}<i>${all.filter(fn).length}</i></button>`).join('')}</div>
      <div class="tool-r"><input class="search" type="search" placeholder="Search name, phone, email…" data-q aria-label="Search guests"></div>
    </div>
    <div class="card card-flush"><div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>Guest</th><th>Phone</th><th>Account</th><th>Came from</th><th class="num">Bookings</th><th class="num">Total booked</th><th class="num">Paid</th><th>Joined</th></tr></thead>
      <tbody></tbody></table></div></div>`;
  const draw = () => {
    const fn = views.find(([k]) => k === tab)[2], t = term.toLowerCase();
    const rows = all.filter((g) => fn(g) && (!t || [g.full_name, g.phone, g.email].some((x) => String(x || '').toLowerCase().includes(t))));
    $('.tbl tbody').innerHTML = rows.map((g) => `
      <tr data-href="#/guests/${g.id}" tabindex="0">
        <td><span class="who-row"><span class="av">${initials(g.full_name)}</span><span><strong>${esc(g.full_name)}</strong>${isNew(g) ? '<span class="new">New</span>' : ''}<span class="sub">${esc(g.email || '')}</span></span></span></td>
        <td class="nowrap">${esc(g.phone || '—')}</td>
        <td>${g.has_account ? '<span class="pill st-confirmed">Signed up</span>' : '<span class="pill">Added by you</span>'}</td>
        <td>${esc(sourceName(g.source))}</td>
        <td class="num">${g.bookings_count}</td>
        <td class="num">${money(g.total_amount)}</td>
        <td class="num">${money(g.total_paid)}</td>
        <td class="nowrap">${fmt(g.created_at)}</td>
      </tr>`).join('') || `<tr><td colspan="8">${empty('No guests match.')}</td></tr>`;
  };
  $$('[data-v]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.v; $$('[data-v]').forEach((x) => x.classList.toggle('is-on', x === b)); draw(); }));
  $('[data-q]').addEventListener('input', (e) => { term = e.target.value; draw(); });
  rowLinks();
  draw();
}

async function guestProfile(id) {
  const tok = shell('guests', head('Guest') + loading());
  const { guest: g, bookings } = await api.getGuest(id);
  const due = Math.max(0, +g.total_amount - +g.total_paid);
  const nightsTotal = bookings.filter((b) => b.status !== 'cancelled').reduce((s, b) => s + b.nights, 0);
  view(tok).innerHTML = `<a class="back" href="#/guests">← All guests</a>
    <header class="gp-head">
      <span class="av av-xl">${initials(g.full_name)}</span>
      <div class="gp-id"><h1>${esc(g.full_name)}</h1>
        <p>${[g.phone, g.email].filter(Boolean).map(esc).join(' · ') || 'No contact details'}</p>
        <div class="chips">${g.has_account ? '<span class="pill st-confirmed">Signed up on website</span>' : '<span class="pill">Added by you</span>'}<span class="pill">Came from ${esc(sourceName(g.source))}</span><span class="pill">Guest since ${fmt(g.created_at, { month: 'short', year: 'numeric' })}</span></div>
      </div>
      <div class="ad-head-actions"><a class="ad-btn ad-btn-terra" href="#/bookings/new?guest=${g.id}">${icons.plus}Create booking</a></div>
    </header>
    <section class="tiles">
      <div class="tile"><span class="tile-k">Bookings</span><strong>${g.bookings_count}</strong><span class="tile-s">${nightsTotal} nights stayed or booked</span></div>
      <div class="tile tile-dark"><span class="tile-k">Total booked</span><strong>${money(g.total_amount)}</strong><span class="tile-s">Not counting cancelled</span></div>
      <div class="tile"><span class="tile-k">Paid</span><strong>${money(g.total_paid)}</strong><span class="tile-s">Received so far</span></div>
      <div class="tile ${due ? 'tile-due' : ''}"><span class="tile-k">Balance due</span><strong>${money(due)}</strong><span class="tile-s">${due ? 'Still to collect' : 'Nothing pending'}</span></div>
    </section>
    <section class="gp-grid">
      <div class="card card-flush">
        <div class="card-head pad"><h2>Bookings</h2><a href="#/bookings/new?guest=${g.id}">+ Create booking</a></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>ID</th><th>Stay</th><th>Dates</th><th class="num">Nights</th><th>Source</th><th class="num">Amount</th><th class="num">Paid</th><th>Status</th></tr></thead><tbody>
        ${bookings.map((b) => `<tr data-href="#/bookings/${b.id}" tabindex="0"><td><span class="code">${esc(b.code)}</span></td><td>${esc(b.stay_name || b.stay_slug)}</td><td class="nowrap">${short(b.check_in)} → ${short(b.check_out)}</td><td class="num">${b.nights}</td><td>${esc(sourceName(b.source))}</td><td class="num">${money(b.amount)}</td><td class="num">${money(b.paid)}</td><td>${pill(b.status)}</td></tr>`).join('') || `<tr><td colspan="8">${empty('No bookings yet. <a href="#/bookings/new?guest=' + g.id + '">Create the first one ↗</a>')}</td></tr>`}
        </tbody></table></div>
      </div>
      <form class="card form" data-guest novalidate>
        <h2>Guest details</h2>
        ${guestFields(g)}
        <div class="form-end"><button class="ad-btn ad-btn-olive" type="submit">Save</button><span class="msg" role="status"></span></div>
      </form>
    </section>`;
  rowLinks();
  const f = $('[data-guest]');
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    if (!d.full_name.trim()) return say(f, 'Please add a name.', true);
    try { await api.updateGuest(id, { full_name: d.full_name.trim(), phone: d.phone.trim(), email: d.email.trim(), source: d.source, city: d.city.trim(), notes: d.notes.trim() }); toast('Guest saved'); guestProfile(id); } catch (er) { say(f, er.message, true); }
  });
}

const guestFields = (g = {}, prefix = '') => `
  <label class="fld"><span>Full name</span><input name="${prefix}full_name" value="${esc(g.full_name)}" required autocomplete="off"></label>
  <div class="row2">
    <label class="fld"><span>Phone / WhatsApp</span><input name="${prefix}phone" type="tel" value="${esc(g.phone)}" placeholder="+91"></label>
    <label class="fld"><span>Email</span><input name="${prefix}email" type="email" value="${esc(g.email)}" placeholder="Optional"></label>
  </div>
  <div class="row2">
    <label class="fld"><span>Came from</span><select name="${prefix}source">${SOURCES.map(([v, l]) => `<option value="${v}"${v === (g.source || 'airbnb') ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="fld"><span>City</span><input name="${prefix}city" value="${esc(g.city)}" placeholder="Optional"></label>
  </div>
  <label class="fld"><span>Notes</span><textarea name="${prefix}notes" rows="2" placeholder="ID checked, preferences…">${esc(g.notes)}</textarea></label>`;

const stayField = (slug, name) => `<label class="fld"><span>Stay</span><select name="stay_slug">${STAYS.map((s) => `<option value="${s.slug}"${s.slug === slug ? ' selected' : ''}>${esc(s.name)} · ${esc(s.type)}</option>`).join('')}${slug && !STAYS.some((s) => s.slug === slug) ? `<option value="${esc(slug)}" selected>${esc(name || slug)}</option>` : ''}</select></label>`;

const bookingFields = (src = 'airbnb') => `
  <div class="row2">
    ${stayField(STAYS[0]?.slug)}
    <label class="fld"><span>Guests</span><input name="guests_count" type="number" min="1" max="7" value="2"></label>
  </div>
  <div class="row2">
    <label class="fld"><span>Check-in</span><input name="check_in" type="date" value="${todayIso()}" required></label>
    <label class="fld"><span>Check-out</span><input name="check_out" type="date" value="${plus(todayIso(), 2)}" required></label>
  </div>
  <p class="nights-line" data-nights></p>
  <div class="row2">
    <label class="fld"><span>Booked through</span><select name="b_source">${SOURCES.map(([v, l]) => `<option value="${v}"${v === src ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="fld"><span>OTA / reference number</span><input name="ota_ref" placeholder="e.g. HMXK2Q"></label>
  </div>
  <div class="row2">
    <label class="fld"><span>Total amount (₹)</span><input name="amount" type="number" min="0" step="1" placeholder="0"></label>
    <label class="fld"><span>Paid so far (₹)</span><input name="paid" type="number" min="0" step="1" placeholder="0"></label>
  </div>
  <div class="row2">
    <label class="fld"><span>Status</span><select name="status">${STATUSES.map(([v, l]) => `<option value="${v}"${v === 'confirmed' ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="fld"><span>Purpose of stay</span><input name="purpose" placeholder="Optional"></label>
  </div>
  <label class="fld"><span>Booking notes</span><textarea name="b_notes" rows="2" placeholder="Arrival time, requests…"></textarea></label>`;

function nightsLive(f) {
  const ci = f.check_in, co = f.check_out, out = $('[data-nights]', f);
  const upd = () => {
    if (ci.value && (!co.value || co.value <= ci.value)) co.value = plus(ci.value, 1);
    co.min = ci.value ? plus(ci.value, 1) : '';
    const n = ci.value && co.value ? nights(ci.value, co.value) : 0;
    out.textContent = n > 0 ? `${n} night${n === 1 ? '' : 's'} · ${fmt(ci.value, { weekday: 'short', day: 'numeric', month: 'short' })} → ${fmt(co.value, { weekday: 'short', day: 'numeric', month: 'short' })}` : '';
  };
  ci.addEventListener('change', upd); co.addEventListener('change', upd); upd();
}
const bookingFrom = (d, guest_id) => {
  const st = STAYS.find((x) => x.slug === d.stay_slug);
  return { guest_id, stay_slug: d.stay_slug, stay_name: st ? st.name : d.stay_slug, check_in: d.check_in, check_out: d.check_out, guests_count: Math.min(7, Math.max(1, +d.guests_count || 1)), source: d.b_source, ota_ref: d.ota_ref.trim(), amount: +d.amount || 0, paid: +d.paid || 0, status: d.status, purpose: d.purpose.trim(), notes: d.b_notes.trim() };
};
const badDates = (d) => !d.check_in || !d.check_out || d.check_out <= d.check_in;

/* create guest (+ optional booking) */
function newGuest() {
  const tok = shell('guests', `<a class="back" href="#/guests">← All guests</a>` + head('Create guest', 'For guests who booked on Airbnb, Booking.com, WhatsApp or by phone and don’t have an account.') + `
    <form class="card form form-narrow" data-new novalidate>
      <h2>Guest</h2>
      ${guestFields({ source: 'airbnb' })}
      <label class="toggle"><input type="checkbox" name="with_booking" checked><span class="tg"></span><span><strong>Create booking</strong> for this guest now</span></label>
      <div class="sub-form" data-bk><h2>Booking</h2>${bookingFields()}</div>
      <div class="form-end"><button class="ad-btn ad-btn-olive" type="submit">Save guest &amp; booking</button><a class="ad-btn ad-btn-ghost" href="#/guests">Cancel</a><span class="msg" role="status"></span></div>
    </form>`);
  const f = $('[data-new]'), cb = f.with_booking, bk = $('[data-bk]'), btn = $('button[type=submit]', f);
  const sync = () => { bk.hidden = !cb.checked; btn.textContent = cb.checked ? 'Save guest & booking' : 'Save guest'; };
  cb.addEventListener('change', sync); sync();
  // the guest's source and the booking's source usually match
  f.source.addEventListener('change', () => { f.b_source.value = f.source.value; });
  nightsLive(f);
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    if (!d.full_name.trim()) return say(f, 'Please add the guest’s name.', true);
    if (!d.phone.trim() && !d.email.trim()) return say(f, 'Please add a phone number or email.', true);
    if (cb.checked && badDates(d)) return say(f, 'Check-out must be after check-in.', true);
    btn.disabled = true;
    try {
      const g = await api.createGuest({ full_name: d.full_name.trim(), phone: d.phone.trim(), email: d.email.trim() || null, source: d.source, city: d.city.trim(), notes: d.notes.trim() });
      let b;
      if (cb.checked) b = await api.createBooking(bookingFrom(d, g.id));
      toast(b ? `Guest and booking ${b.code} saved` : 'Guest saved');
      location.hash = `#/guests/${g.id}`;
    } catch (er) { say(f, er.message, true); btn.disabled = false; }
  });
}

/* add booking (existing guest, or a new one inline) */
async function newBooking(q) {
  const tok = shell('bookings', `<a class="back" href="#/bookings">← All bookings</a>` + head('Add booking') + loading());
  const guests = await api.listGuests();
  const pre = q.get('guest') && guests.find((g) => g.id === q.get('guest'));
  view(tok).innerHTML = `<a class="back" href="${pre ? `#/guests/${pre.id}` : '#/bookings'}">← ${pre ? esc(pre.full_name) : 'All bookings'}</a>` + head('Add booking', 'Add stays booked on Airbnb, Booking.com, WhatsApp, by phone or walk-in.') + `
    <form class="card form form-narrow" data-new novalidate>
      <h2>Guest</h2>
      <div class="seg seg-2" role="tablist"><button type="button" data-mode="existing" class="is-on">Existing guest</button><button type="button" data-mode="new">New guest</button></div>
      <div data-existing>
        <div class="picker">
          <input class="search wide" type="search" placeholder="Search guest by name, phone or email…" data-pick autocomplete="off" aria-label="Find guest">
          <div class="pick-list" data-list></div>
        </div>
        <div class="picked" data-picked hidden></div>
      </div>
      <div data-newguest hidden>${guestFields({ source: 'airbnb' }, 'g_')}</div>
      <h2 class="mt">Booking</h2>
      ${bookingFields()}
      <div class="form-end"><button class="ad-btn ad-btn-olive" type="submit">Save booking</button><a class="ad-btn ad-btn-ghost" href="#/bookings">Cancel</a><span class="msg" role="status"></span></div>
    </form>`;
  const f = $('[data-new]');
  let mode = 'existing', picked = pre || null;
  const list = $('[data-list]'), pickedEl = $('[data-picked]'), pick = $('[data-pick]');
  const showPicked = () => {
    pickedEl.hidden = !picked; $('.picker').hidden = !!picked;
    if (picked) pickedEl.innerHTML = `<span class="av">${initials(picked.full_name)}</span><span><strong>${esc(picked.full_name)}</strong><span class="sub">${esc([picked.phone, picked.email].filter(Boolean).join(' · '))} · ${picked.bookings_count} booking${picked.bookings_count === 1 ? '' : 's'}</span></span><button type="button" class="link" data-change>Change</button>`;
    $('[data-change]', pickedEl)?.addEventListener('click', () => { picked = null; showPicked(); pick.focus(); });
  };
  const drawList = () => {
    const t = pick.value.toLowerCase().trim();
    const rows = guests.filter((g) => !t || [g.full_name, g.phone, g.email].some((x) => String(x || '').toLowerCase().includes(t))).slice(0, 6);
    list.innerHTML = rows.map((g) => `<button type="button" class="pick" data-id="${g.id}"><span class="av">${initials(g.full_name)}</span><span><strong>${esc(g.full_name)}</strong><span class="sub">${esc([g.phone, g.email].filter(Boolean).join(' · '))}</span></span></button>`).join('')
      + `<button type="button" class="pick pick-new" data-mknew>${icons.plus}<span>New guest${t ? `: <strong>${esc(pick.value)}</strong>` : ''}</span></button>`;
  };
  list.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mknew !== undefined) { setMode('new'); f.g_full_name.value = pick.value; f.g_full_name.focus(); return; }
    picked = guests.find((g) => g.id === b.dataset.id); showPicked();
  });
  pick.addEventListener('input', drawList);
  const setMode = (m) => { mode = m; $$('[data-mode]').forEach((x) => x.classList.toggle('is-on', x.dataset.mode === m)); $('[data-existing]').hidden = m !== 'existing'; $('[data-newguest]').hidden = m !== 'new'; };
  $$('[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  f.g_source.addEventListener('change', () => { f.b_source.value = f.g_source.value; });
  drawList(); showPicked(); nightsLive(f);
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    if (mode === 'existing' && !picked) return say(f, 'Choose a guest, or switch to “New guest”.', true);
    if (mode === 'new' && !d.g_full_name.trim()) return say(f, 'Please add the guest’s name.', true);
    if (mode === 'new' && !d.g_phone.trim() && !d.g_email.trim()) return say(f, 'Please add a phone number or email for the guest.', true);
    if (badDates(d)) return say(f, 'Check-out must be after check-in.', true);
    const btn = $('button[type=submit]', f); btn.disabled = true;
    try {
      const gid = mode === 'existing' ? picked.id : (await api.createGuest({ full_name: d.g_full_name.trim(), phone: d.g_phone.trim(), email: d.g_email.trim() || null, source: d.g_source, city: d.g_city.trim(), notes: d.g_notes.trim() })).id;
      const b = await api.createBooking(bookingFrom(d, gid));
      toast(`Booking ${b.code} saved`);
      location.hash = `#/bookings/${b.id}`;
    } catch (er) { say(f, er.message, true); btn.disabled = false; }
  });
}

/* ---------------------------------------------------------------- helpers */
function say(f, t, err = false) { const m = $('.msg', f); m.textContent = t; m.classList.toggle('err', err); }
function toast(t) {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('is-on'));
  setTimeout(() => { el.classList.remove('is-on'); setTimeout(() => el.remove(), 400); }, 2600);
}

/* ---------------------------------------------------------------- router */
async function route() {
  if (!me?.isAdmin) return loginScreen();
  const [path, qs] = (location.hash.slice(1) || '/').split('?');
  const q = new URLSearchParams(qs || '');
  const parts = path.split('/').filter(Boolean);
  window.scrollTo(0, 0);
  try {
    if (!parts.length) await overview();
    else if (parts[0] === 'bookings' && parts[1] === 'new') await newBooking(q);
    else if (parts[0] === 'bookings' && parts[1]) await bookingDetail(parts[1]);
    else if (parts[0] === 'bookings') await bookingsPage(q);
    else if (parts[0] === 'guests' && parts[1] === 'new') newGuest();
    else if (parts[0] === 'guests' && parts[1]) await guestProfile(parts[1]);
    else if (parts[0] === 'guests') await guestsPage();
    else location.hash = '#/';
  } catch (er) {
    if (er === STALE) return;
    const m = $('.ad-main'); if (m) m.innerHTML = head('Something went wrong') + empty(esc(er.message));
  }
}

async function start() {
  api = await backend();
  me = await api.session();
  route();
}
addEventListener('hashchange', route);
start();
