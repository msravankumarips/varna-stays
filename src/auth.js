// Guest login (loaded only when needed: booking, account page).
// Exposes window.VarnaAuth for main.js.
import { backend } from './backend.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $ = (s, el = document) => el.querySelector(s);

let modal;
function buildModal() {
  modal = document.createElement('div');
  modal.className = 'auth';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'auth-title');
  modal.innerHTML = `
  <div class="auth-scrim" data-auth-close></div>
  <div class="auth-card">
    <div class="auth-top">
      <span class="auth-kicker">Varna Stays</span>
      <button class="auth-x" type="button" data-auth-close aria-label="Close">✕</button>
    </div>
    <h2 class="auth-title" id="auth-title">Log in or sign up</h2>
    <p class="auth-sub"></p>
    <div class="auth-tabs" role="tablist">
      <button type="button" role="tab" data-tab="login" aria-selected="true">Log in</button>
      <button type="button" role="tab" data-tab="signup" aria-selected="false">Sign up</button>
    </div>
    <form class="auth-form" novalidate>
      <div class="field auth-only-signup"><label for="au-name">FULL NAME</label><input id="au-name" autocomplete="name"></div>
      <div class="field auth-only-signup"><label for="au-phone">PHONE / WHATSAPP</label><input id="au-phone" type="tel" autocomplete="tel" placeholder="+91"></div>
      <div class="field"><label for="au-email">EMAIL</label><input id="au-email" type="email" autocomplete="email" required></div>
      <div class="field"><label for="au-pass">PASSWORD</label><input id="au-pass" type="password" autocomplete="current-password" required minlength="8"></div>
      <button class="btn btn-lg btn-cream auth-go" type="submit">Continue</button>
      <p class="auth-msg" role="status"></p>
      <button type="button" class="auth-link auth-only-login" data-forgot>Forgot password?</button>
    </form>
    <p class="auth-fine">By continuing you agree to our <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>. We only use your details for your bookings.</p>
  </div>`;
  document.body.appendChild(modal);
  modal.addEventListener('click', (e) => { if (e.target.closest('[data-auth-close]')) close(null); });
  modal.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(null); });
  modal.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));
  $('[data-forgot]', modal).addEventListener('click', forgot);
  $('.auth-form', modal).addEventListener('submit', submit);
}

let tab = 'login', resolver = null;
function setTab(t) {
  tab = t;
  modal.dataset.tab = t;
  modal.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === t)));
  $('#au-pass', modal).autocomplete = t === 'signup' ? 'new-password' : 'current-password';
  $('.auth-go', modal).textContent = t === 'signup' ? 'Create account' : 'Log in';
  msg('');
}
const msg = (t, err = false) => { const m = $('.auth-msg', modal); m.textContent = t; m.classList.toggle('err', err); };

async function submit(e) {
  e.preventDefault();
  const v = (id) => $(id, modal).value.trim();
  const email = v('#au-email'), password = $('#au-pass', modal).value;
  if (!/^\S+@\S+\.\S+$/.test(email)) return msg('Please enter a valid email.', true);
  if (password.length < 8) return msg('Your password needs at least 8 characters.', true);
  if (tab === 'signup' && !v('#au-name')) return msg('Please add your full name.', true);
  if (tab === 'signup' && v('#au-phone').replace(/\D/g, '').length < 10) return msg('Please add your phone number so we can reach you on WhatsApp.', true);
  const go = $('.auth-go', modal);
  go.disabled = true; msg(tab === 'signup' ? 'Creating your account…' : 'Logging you in…');
  try {
    const api = await backend();
    const s = tab === 'signup'
      ? await api.signUp({ name: v('#au-name'), phone: v('#au-phone'), email, password })
      : await api.signIn({ email, password });
    // if accounts can't be finished right now (email confirmation), never block a booking: carry on to WhatsApp
    if (s.needsConfirm) { close({ fallback: true }); return; }
    close(s);
  } catch (err) {
    if (tab === 'signup' && /sending|confirm|smtp|rate limit/i.test(err.message || '')) { close({ fallback: true }); return; }
    msg(err.message || 'Something went wrong. Please try again.', true);
  } finally { go.disabled = false; }
}

async function forgot() {
  const email = $('#au-email', modal).value.trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) return msg('Type your email above first, then tap “Forgot password?”.', true);
  try { await (await backend()).resetPassword(email); msg('If that email has an account, a reset link is on its way.'); } catch (err) { msg(err.message, true); }
}

let lastFocus;
function open({ title = 'Log in or sign up', sub = 'Log in to book your stay. New here? Sign up in under a minute.', startTab = 'login' } = {}) {
  if (!modal) buildModal();
  $('.auth-title', modal).textContent = title;
  $('.auth-sub', modal).textContent = sub;
  setTab(startTab);
  lastFocus = document.activeElement;
  modal.classList.add('is-open');
  document.documentElement.classList.add('auth-lock');
  window.__lenis?.stop();
  setTimeout(() => $(tab === 'signup' ? '#au-name' : '#au-email', modal).focus(), 60);
  return new Promise((res) => { resolver = res; });
}
function close(result) {
  modal.classList.remove('is-open');
  document.documentElement.classList.remove('auth-lock');
  window.__lenis?.start();
  lastFocus?.focus?.({ preventScroll: true });
  const r = resolver; resolver = null; r?.(result);
}

async function session() { return (await backend()).session(); }

/* resolves with a session when the visitor is (or becomes) logged in, or null if they close the window */
async function ensureLogin(opts) {
  const s = await session();
  if (s.user) return s;
  return open(opts);
}

async function requestBooking(b) { return (await backend()).requestBooking(b); }

/* ---------- account page ---------- */
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const fmt = (v) => new Date(v + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const statusLabel = { requested: 'Request sent', confirmed: 'Confirmed', checked_in: 'Staying now', completed: 'Completed', cancelled: 'Cancelled' };

async function accountPage(root) {
  const el = $('#account');
  const api = await backend();
  const render = async () => {
    const s = await api.session();
    if (!s.user) {
      el.innerHTML = `<div class="acc-empty"><p>Log in to see your bookings and details.</p>
        <div class="acc-actions"><button class="btn btn-lg btn-cream" data-open="login">Log in</button><button class="btn btn-lg acc-ghost" data-open="signup">Sign up</button></div></div>`;
      el.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', async () => { await open({ startTab: b.dataset.open, sub: 'Your bookings, all in one place.' }); render(); }));
      return;
    }
    if (s.isAdmin) {
      el.innerHTML = `<div class="acc-empty"><p>You’re logged in as the Varna Stays admin.</p><div class="acc-actions"><a class="btn btn-lg btn-cream" href="${root}admin">Open dashboard ↗</a><button class="btn btn-lg acc-ghost" data-out>Log out</button></div></div>`;
      $('[data-out]', el).addEventListener('click', async () => { await api.signOut(); render(); });
      return;
    }
    const g = s.guest || {};
    const list = await api.myBookings();
    el.innerHTML = `
      <div class="acc-grid">
        <aside class="acc-me">
          <div class="acc-avatar">${esc((g.full_name || s.user.email || '?')[0].toUpperCase())}</div>
          <h2>${esc(g.full_name || 'Your account')}</h2>
          <p>${esc(s.user.email || '')}</p><p>${esc(g.phone || '')}</p>
          <button class="btn acc-ghost" data-out>Log out</button>
        </aside>
        <div class="acc-list">
          <div class="acc-head"><h2>Your bookings</h2><a class="btn btn-cream" href="${root}stays">Book a stay ↗</a></div>
          ${list.length ? list.map((b) => `
            <article class="acc-bk">
              <div><span class="acc-code">${esc(b.code)}</span><h3>${esc(b.stay_name || b.stay_slug)}</h3>
                <p>${fmt(b.check_in)} → ${fmt(b.check_out)} · ${b.nights} night${b.nights === 1 ? '' : 's'} · ${b.guests_count} guest${b.guests_count === 1 ? '' : 's'}</p></div>
              <div class="acc-right"><span class="acc-status st-${b.status}">${statusLabel[b.status] || b.status}</span>${+b.amount ? `<span>${money(b.amount)}</span>` : ''}</div>
            </article>`).join('') : '<p class="acc-none">No bookings yet. When you book a stay it will show up here.</p>'}
        </div>
      </div>`;
    $('[data-out]', el).addEventListener('click', async () => { await api.signOut(); render(); });
  };
  render();
}

window.VarnaAuth = { ensureLogin, open, session, requestBooking, accountPage };
window.dispatchEvent(new Event('varna-auth-ready'));
