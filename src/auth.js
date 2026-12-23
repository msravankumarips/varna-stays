// Guest login (loaded only when needed: booking, account page).
// Exposes window.VarnaAuth for main.js.
import { backend } from './backend.js';
import { quote, inr } from './pricing.js';
import { publicPriceData } from './public-price.js';
import { otpEnabled } from './backend.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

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


/* ---------- checkout: one page, like Airbnb ---------- */

const dayLong = (v) => new Date(v + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const range = (a, b) => {
  const A = new Date(a + 'T00:00'), B = new Date(b + 'T00:00');
  const m = (d) => d.toLocaleDateString('en-IN', { month: 'short' });
  return A.getMonth() === B.getMonth() && A.getFullYear() === B.getFullYear() ? `${A.getDate()}–${B.getDate()} ${m(B)} ${B.getFullYear()}` : `${A.getDate()} ${m(A)} – ${B.getDate()} ${m(B)} ${B.getFullYear()}`;
};

async function checkoutPage(root, site) {
  const p = new URLSearchParams(location.search);
  const stays = window.__CO_STAYS__ || [];
  const st = stays.find((x) => x.slug === p.get('stay')) || stays[0];
  const ci = p.get('from'), co = p.get('to');
  const guests = Math.max(1, Math.min(st?.guests || 7, +p.get('guests') || 1));
  const steps = $('#co-steps'), sum = $('#co-sum');
  if (!st || !ci || !co || co <= ci) {
    steps.innerHTML = `<div class="co-card"><h2>Choose your dates first</h2><p class="co-p">Pick your check-in and check-out on the stay page, then tap Book Now.</p><a class="btn btn-lg" href="${root}stays">See our stays ↗</a></div>`;
    return;
  }
  const api = await backend();
  const [price, settings] = await Promise.all([
    publicPriceData(st.slug, ci, co).catch(() => null),
    (api.getSettings ? api.getSettings() : Promise.resolve({})).catch(() => ({ whatsapp_enabled: true })),
  ]);
  const q = price ? quote({ stay_slug: st.slug, check_in: ci, check_out: co, ...price }) : null;
  const taken = q && (q.blocked || q.nightly.some((n) => price.taken.has(n.day)));
  const editLink = `${root}stays/${st.slug}?from=${ci}&to=${co}&guests=${guests}#book`;

  sum.innerHTML = `
    <div class="co-card co-stay">
      ${q?.discount ? `<div class="co-flag">${inr(q.discount)} discount applied</div>` : ''}
      <div class="co-head"><img src="${root}${st.img}" alt=""><div><h3>${esc(st.name)}</h3><p>${esc(st.type)} · ${esc(st.area || 'Hyderabad')}</p></div></div>
      <div class="co-line"><div><strong>Dates</strong><span>${range(ci, co)}</span></div><a class="co-chg" href="${editLink}">Change</a></div>
      <div class="co-line"><div><strong>Guests</strong><span>${guests} guest${guests === 1 ? '' : 's'}</span></div><a class="co-chg" href="${editLink}">Change</a></div>
      <div class="co-price">
        <strong>Price details</strong>
        ${q ? `${[...new Set(q.nightly.map((n) => n.price))].length === 1 ? `<div><span>${q.nights} night${q.nights === 1 ? '' : 's'} × ${inr(q.nightly[0].price)}</span><span>${inr(q.subtotal)}</span></div>` : `<div><span>${q.nights} nights</span><span>${inr(q.subtotal)}</span></div>`}
        ${q.discount ? `<div class="co-off"><span>${esc(q.discountLabel)}</span><span>−${inr(q.discount)}</span></div>` : ''}
        <div class="co-total"><span>Total (INR)</span><span>${inr(q.total)}</span></div>` : '<div><span>We’ll confirm the price on WhatsApp.</span></div>'}
      </div>
    </div>
    <p class="co-note">Self check-in any time from 11 AM. 100% booking confirmation.</p>`;

  if (taken) {
    steps.innerHTML = `<div class="co-card"><h2>These dates are taken</h2><p class="co-p">Some of the nights you picked are already booked. Please choose other dates.</p><a class="btn btn-lg" href="${editLink}">Change dates</a></div>`;
    return;
  }

  // which ways to book are switched on in the dashboard
  const canPay = !!settings.razorpay_enabled && !!settings.razorpay_key_id;
  const canWa = settings.whatsapp_enabled !== false || !canPay;
  const payOptions = [
    canPay && ['online', 'Pay now online', 'UPI, card or net banking, secured by Razorpay'],
    canWa && ['whatsapp', canPay ? 'Request on WhatsApp' : 'Pay after we confirm', 'We confirm your dates on WhatsApp within minutes, then you pay by UPI or bank transfer'],
  ].filter(Boolean);
  let s = await api.session();
  let step = s.user ? 2 : 1, pay = payOptions[0][0];
  let phone = '', otpSent = false, needName = false, emailMode = !otpEnabled;

  const card = (n, title, body, doneText) => {
    const open = step === n, done = step > n;
    return `<section class="co-card co-step ${open ? 'is-open' : ''} ${done ? 'is-done' : ''}" data-step="${n}">
      <div class="co-step-h"><h2>${n}. ${title}</h2>${done && doneText ? `<span class="co-done">${doneText}</span>` : ''}${done && n === 2 ? '<button class="co-chg" type="button" data-edit="2">Change</button>' : ''}${!open && !done && n === 1 ? '<button class="btn btn-lg" type="button" data-go="1">Continue</button>' : ''}</div>
      ${open ? `<div class="co-step-b">${body()}</div>` : ''}
    </section>`;
  };

  const loginBody = () => {
    if (needName) return `
      <p class="co-p">Welcome! Just your name to finish. Your account is ready.</p>
      <form class="co-form" data-f="name" novalidate>
        <div class="field"><label for="co-name">FULL NAME</label><input id="co-name" autocomplete="name" required></div>
        <div class="field"><label for="co-email2">EMAIL (OPTIONAL)</label><input id="co-email2" type="email" autocomplete="email"></div>
        <button class="btn btn-lg co-go" type="submit">Continue</button><p class="co-msg" role="status"></p>
      </form>`;
    if (!emailMode) return otpSent ? `
      <p class="co-p">Enter the 6-digit code we sent to <strong>${esc(phone)}</strong>. <button type="button" class="co-link" data-rephone>Change number</button></p>
      <form class="co-form" data-f="otp" novalidate>
        <div class="field"><label for="co-otp">CODE</label><input id="co-otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" required></div>
        <button class="btn btn-lg co-go" type="submit">Continue</button><p class="co-msg" role="status">${api.live ? '' : 'Preview: the code is 123456.'}</p>
      </form>` : `
      <form class="co-form" data-f="phone" novalidate>
        <div class="co-phone"><div class="field"><label for="co-cc">COUNTRY</label><select id="co-cc"><option value="+91">India (+91)</option><option value="+1">USA (+1)</option><option value="+44">UK (+44)</option><option value="+971">UAE (+971)</option><option value="+65">Singapore (+65)</option><option value="+61">Australia (+61)</option></select></div>
        <div class="field"><label for="co-ph">PHONE NUMBER</label><input id="co-ph" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="98765 43210" required></div></div>
        <p class="co-fine">We’ll text you a code to confirm your number. If you’re new, your account is created automatically.</p>
        <button class="btn btn-lg co-go" type="submit">Continue</button><p class="co-msg" role="status"></p>
      </form>`;
    return `
      <form class="co-form" data-f="email" novalidate>
        <div class="field"><label for="co-email">EMAIL</label><input id="co-email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="co-pass">PASSWORD</label><input id="co-pass" type="password" autocomplete="current-password" minlength="8" required></div>
        <div class="co-new" hidden>
          <p class="co-p">Looks like you’re new here. Add your name and phone to create your account.</p>
          <div class="field"><label for="co-nm">FULL NAME</label><input id="co-nm" autocomplete="name"></div>
          <div class="field"><label for="co-ph2">PHONE / WHATSAPP</label><input id="co-ph2" type="tel" autocomplete="tel" placeholder="+91"></div>
        </div>
        <p class="co-fine">New or returning, one step: we log you in, or create your account automatically.</p>
        <button class="btn btn-lg co-go" type="submit">Continue</button><p class="co-msg" role="status"></p>
        <button type="button" class="co-link" data-forgot>Forgot password?</button>
      </form>`;
  };
  const payBody = () => `
    <div class="co-pay">${payOptions.map(([k, t, d]) => `<label class="co-opt"><input type="radio" name="pay" value="${k}" ${k === pay ? 'checked' : ''}><span><strong>${t}</strong><small>${d}</small></span></label>`).join('')}</div>
    <div class="co-act"><button class="btn btn-lg" type="button" data-next="3">Next</button></div>`;
  const reviewBody = () => `
    <div class="co-rev">
      <div class="co-line"><div><strong>${esc(st.name)}</strong><span>${dayLong(ci)} → ${dayLong(co)} · ${guests} guest${guests === 1 ? '' : 's'}</span></div></div>
      <div class="field"><label for="co-msg">MESSAGE FOR YOUR HOST (OPTIONAL)</label><textarea id="co-msg" rows="3" placeholder="Arrival time, purpose of stay, anything we should know"></textarea></div>
      <p class="co-fine">By selecting the button below, you agree to our <a href="${root}terms">Terms</a> and house rules. ${pay === 'online' ? 'You’ll pay the total now.' : 'Nothing is charged now. We confirm on WhatsApp first.'}</p>
      <button class="btn btn-lg co-confirm" type="button" data-confirm>${pay === 'online' ? `Confirm and pay ${q ? inr(q.total) : ''}` : 'Request to book'}</button>
      <p class="co-msg" role="status"></p>
    </div>`;

  const who = () => (s.guest?.full_name && s.guest.full_name !== 'New guest' ? s.guest.full_name : s.user?.email || s.guest?.phone || 'Logged in');
  const render = () => {
    steps.innerHTML = card(1, s.user ? 'Logged in' : 'Log in or sign up', loginBody, s.user ? esc(who()) : '')
      + card(2, 'Payment', payBody, esc(payOptions.find(([k]) => k === pay)?.[1] || ''))
      + card(3, 'Review your booking', reviewBody);
    wire();
  };
  const msgEl = () => $('.co-step.is-open .co-msg');
  const say = (t, err = false) => { const m = msgEl(); if (m) { m.textContent = t; m.classList.toggle('err', err); } };
  const busy = (on) => { const b = $('.co-step.is-open .co-go, .co-step.is-open .co-confirm'); if (b) b.disabled = on; };
  const afterLogin = async (sess) => {
    s = sess; accountNav();
    if (s.isAdmin) { step = 1; render(); say('You’re logged in as admin. Use the dashboard to add bookings.', true); return; }
    if (!s.guest?.full_name || s.guest.full_name === 'New guest') { needName = true; render(); return; }
    step = 2; render();
  };

  function wire() {
    $('[data-go="1"]')?.addEventListener('click', () => { step = 1; render(); });
    $('[data-edit="2"]')?.addEventListener('click', () => { step = 2; render(); });
    $('[data-rephone]')?.addEventListener('click', () => { otpSent = false; render(); });
    $('[data-forgot]')?.addEventListener('click', async () => {
      const e = $('#co-email').value.trim();
      if (!/^\S+@\S+\.\S+$/.test(e)) return say('Type your email above first.', true);
      try { await api.resetPassword(e); say('If that email has an account, a reset link is on its way.'); } catch (er) { say(er.message, true); }
    });
    const f = $('.co-form');
    f?.addEventListener('submit', async (ev) => {
      ev.preventDefault(); busy(true); say('');
      try {
        if (f.dataset.f === 'phone') {
          const digits = $('#co-ph').value.replace(/\D/g, '').replace(/^0+/, '');
          if (digits.length < 8) throw new Error('Please enter your phone number.');
          phone = `${$('#co-cc').value}${digits}`;
          await api.otpStart(phone); otpSent = true; render(); setTimeout(() => $('#co-otp')?.focus(), 30);
        } else if (f.dataset.f === 'otp') {
          const code = $('#co-otp').value.replace(/\D/g, '');
          if (code.length !== 6) throw new Error('Please enter the 6-digit code.');
          await afterLogin(await api.otpVerify(phone, code));
        } else if (f.dataset.f === 'email') {
          const email = $('#co-email').value.trim(), password = $('#co-pass').value;
          if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Please enter a valid email.');
          if (password.length < 8) throw new Error('Your password needs at least 8 characters.');
          const isNew = !$('.co-new').hidden;
          const name = isNew ? $('#co-nm').value.trim() : '', ph = isNew ? $('#co-ph2').value.trim() : '';
          if (isNew && !name) throw new Error('Please add your full name.');
          if (isNew && ph.replace(/\D/g, '').length < 10) throw new Error('Please add your phone number so we can reach you.');
          const r = await api.continueWithEmail({ email, password, name, phone: ph });
          if (r.needsDetails) { $('.co-new').hidden = false; $('#co-pass').autocomplete = 'new-password'; say(''); $('#co-nm').focus(); return; }
          if (r.needsConfirm) throw new Error('Please confirm your email using the link we sent, then continue.');
          await afterLogin(r);
        } else if (f.dataset.f === 'name') {
          const name = $('#co-name').value.trim();
          if (!name) throw new Error('Please add your full name.');
          const g = await api.updateProfile({ full_name: name, email: $('#co-email2').value.trim() });
          s = { ...s, guest: { ...(s.guest || {}), ...g, full_name: name } }; needName = false; step = 2; render();
        }
      } catch (er) { say(er.message || 'Something went wrong. Please try again.', true); } finally { busy(false); }
    });
    $$('input[name=pay]').forEach((r) => r.addEventListener('change', () => { pay = r.value; }));
    $('[data-next="3"]')?.addEventListener('click', () => { step = 3; render(); });
    $('[data-confirm]')?.addEventListener('click', confirm);
  }

  async function confirm() {
    const b = $('[data-confirm]'); b.disabled = true; say('Saving your booking…');
    const note = $('#co-msg').value.trim();
    try {
      const bk = await api.requestBooking({ stay_slug: st.slug, stay_name: st.name, check_in: ci, check_out: co, guests_count: guests,
        notes: [note, q ? `Website price: ${inr(q.total)}${q.discount ? ` after ${q.discountLabel}` : ''}` : '', pay === 'online' ? 'Chose: pay online' : 'Chose: WhatsApp'].filter(Boolean).join(' · ') });
      const text = ['Hello Varna Stays 👋', `I’d like to book *${st.name}* (${st.type}).`, '', `Booking ID: *${bk.code}*`, `Name: ${who()}`,
        `📅 ${dayLong(ci)} → ${dayLong(co)} (${q ? q.nights : ''} nights)`, `👥 Guests: ${guests}`, q ? `💰 Price on website: ${inr(q.total)}` : '', note ? `\nNote: ${note}` : '', '', '— sent from varnastays.com'].filter((x) => x !== '').join('\n');
      const wa = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(text)}`;
      steps.innerHTML = `<section class="co-card co-ok">
        <span class="co-tick">✓</span>
        <h2>Request ${esc(bk.code)} sent</h2>
        <p class="co-p">${pay === 'online' ? 'Online payment is being set up. We’ll send you a secure payment link on WhatsApp.' : 'We’ll confirm your dates on WhatsApp within minutes, then share the payment details.'}</p>
        <div class="co-act">${canWa ? `<a class="btn btn-lg" href="${wa}" target="_blank" rel="noopener">Send on WhatsApp ↗</a>` : ''}<a class="co-link" href="${root}account">See my bookings</a></div>
      </section>`;
    } catch (er) { say(er.message || 'Something went wrong. Please try again.', true); b.disabled = false; }
  }
  render();
}
function accountNav() { $$('[data-account-link]').forEach((a) => { a.textContent = 'Account'; }); }

window.VarnaAuth = { ensureLogin, open, session, requestBooking, accountPage, checkoutPage };
window.dispatchEvent(new Event('varna-auth-ready'));
