// Varna Stays date picker: replaces the browser's own calendar on every date field with one
// in the site's palette (olive, cream, biscuit, terracotta). Fields keep their ISO value
// (YYYY-MM-DD) and fire the usual input/change events, so the booking logic is untouched.
const PAIRS = { 'b-from': 'b-to', arrive: 'depart', 'c-from': 'c-to' };
const FROM_OF = Object.fromEntries(Object.entries(PAIRS).map(([a, b]) => [b, a]));
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (s) => (s ? new Date(s + 'T00:00') : null);
const ICON = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="4" width="15" height="13" rx="1.5"/><path d="M2.5 8h15M6.5 2v4M13.5 2v4"/></svg>';

export function datePickers() {
  const inputs = [...document.querySelectorAll('input[type="date"]')];
  if (!inputs.length) return;
  const pop = document.createElement('div');
  pop.className = 'vdp';
  pop.setAttribute('role', 'dialog');
  pop.hidden = true;
  document.body.appendChild(pop);
  let field = null, view = null, hover = null;

  const otherOf = (inp) => document.getElementById(PAIRS[inp.id] || FROM_OF[inp.id] || '');
  const range = () => {
    if (!field) return [null, null];
    const isTo = !!FROM_OF[field.id];
    const a = isTo ? otherOf(field) : field, b = isTo ? field : otherOf(field);
    return [parse(a && a.value), parse(b && b.value)];
  };

  const render = () => {
    const y = view.getFullYear(), m = view.getMonth();
    const min = parse(field.min);
    const sel = parse(field.value);
    let [ra, rb] = range();
    if (FROM_OF[field.id] && ra && hover && hover > ra) rb = hover;
    const first = new Date(y, m, 1);
    const lead = (first.getDay() + 6) % 7;
    const days = new Date(y, m + 1, 0).getDate();
    const prevOk = !min || new Date(y, m, 0) >= new Date(min.getFullYear(), min.getMonth(), 1);
    let cells = '';
    for (let i = 0; i < lead; i++) cells += '<span class="vdp-e"></span>';
    const today = iso(new Date());
    for (let d = 1; d <= days; d++) {
      const dt = new Date(y, m, d), k = iso(dt);
      const off = min && dt < min;
      const cls = ['vdp-d'];
      if (off) cls.push('is-off');
      if (k === today) cls.push('is-today');
      if (sel && k === iso(sel)) cls.push('is-sel');
      if (ra && rb && dt > ra && dt < rb) cls.push('is-in');
      if (ra && k === iso(ra)) cls.push('is-start');
      if (rb && k === iso(rb)) cls.push('is-end');
      cells += `<button type="button" class="${cls.join(' ')}" data-d="${k}" ${off ? 'disabled' : ''}>${d}</button>`;
    }
    pop.innerHTML = `
      <div class="vdp-head">
        <button type="button" class="vdp-nav" data-nav="-1" aria-label="Previous month" ${prevOk ? '' : 'disabled'}>&#8592;</button>
        <span class="vdp-title">${MONTHS[m]} ${y}</span>
        <button type="button" class="vdp-nav" data-nav="1" aria-label="Next month">&#8594;</button>
      </div>
      <div class="vdp-dow">${DOW.map((d) => `<span>${d}</span>`).join('')}</div>
      <div class="vdp-grid">${cells}</div>
      <div class="vdp-foot"><button type="button" data-act="clear">Clear</button><span>${FROM_OF[field.id] ? 'Choose check-out' : 'Choose check-in'}</span><button type="button" data-act="today">Today</button></div>`;
  };

  const place = () => {
    const r = field.closest('.field')?.getBoundingClientRect() || field.getBoundingClientRect();
    const w = Math.min(320, innerWidth - 24);
    let left = Math.min(Math.max(12, r.left), innerWidth - w - 12);
    let top = r.bottom + 8;
    pop.style.width = w + 'px';
    pop.hidden = false;
    const h = pop.offsetHeight;
    if (top + h > innerHeight - 12 && r.top - h - 8 > 12) top = r.top - h - 8;
    pop.style.left = left + scrollX + 'px';
    pop.style.top = top + scrollY + 'px';
  };

  const open = (inp) => {
    field = inp; hover = null;
    pop.classList.toggle('is-light', (document.body.dataset.theme || 'olive') !== 'cream'); // cream calendar on dark sections
    const base = parse(inp.value) || (FROM_OF[inp.id] && parse(otherOf(inp)?.value)) || parse(inp.min) || new Date();
    view = new Date(base.getFullYear(), base.getMonth(), 1);
    render(); place();
    requestAnimationFrame(() => pop.classList.add('is-open'));
  };
  const close = () => { pop.classList.remove('is-open'); pop.hidden = true; field = null; };
  const set = (inp, v) => {
    inp.value = v;
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  };

  pop.addEventListener('pointerdown', (e) => e.preventDefault()); // keep focus, stop text selection
  pop.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !field) return;
    if (b.dataset.nav) { view.setMonth(view.getMonth() + Number(b.dataset.nav)); render(); place(); return; }
    if (b.dataset.act === 'clear') { set(field, ''); close(); return; }
    if (b.dataset.act === 'today') { const t = new Date(); if (!field.min || iso(t) >= field.min) { set(field, iso(t)); } close(); return; }
    if (b.dataset.d) {
      const inp = field, next = PAIRS[inp.id] && otherOf(inp);
      set(inp, b.dataset.d);
      close();
      if (next) setTimeout(() => open(next), 120); // after check-in, go straight to check-out
    }
  });
  pop.addEventListener('pointerover', (e) => {
    const b = e.target.closest('.vdp-d');
    if (!field || !FROM_OF[field.id]) return;
    const h = b ? parse(b.dataset.d) : null;
    if (String(h) === String(hover)) return;
    hover = h;
    // re-colour the range in place (no redraw, so clicks always land)
    let [ra, rb] = range();
    if (ra && hover && hover > ra) rb = hover;
    pop.querySelectorAll('.vdp-d').forEach((el) => {
      const dt = parse(el.dataset.d);
      el.classList.toggle('is-in', !!(ra && rb && dt > ra && dt < rb));
      el.classList.toggle('is-end', !!(rb && el.dataset.d === iso(rb)));
    });
  });

  inputs.forEach((inp) => {
    inp.readOnly = true; // the browser's own picker stays closed; ours opens instead
    inp.classList.add('vdp-input');
    inp.setAttribute('inputmode', 'none');
    const f = inp.closest('.field');
    if (f && !f.querySelector('.vdp-icon')) { f.classList.add('has-vdp'); f.insertAdjacentHTML('beforeend', `<span class="vdp-icon">${ICON}</span>`); }
    const go = (e) => { e.preventDefault(); if (e.type === 'click') inp.blur(); if (field === inp && !pop.hidden) return; open(inp); };
    inp.addEventListener('click', go);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') go(e); if (e.key === 'Escape') close(); });
    f?.addEventListener('click', (e) => { if (e.target === f || e.target.closest('.vdp-icon') || e.target.tagName === 'LABEL') { e.preventDefault(); open(inp); } });
  });
  document.addEventListener('pointerdown', (e) => {
    if (pop.hidden) return;
    if (pop.contains(e.target) || (field && field.closest('.field')?.contains(e.target))) return;
    close();
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) close(); });
  addEventListener('resize', () => { if (!pop.hidden) place(); });
}
