const root = document.documentElement, live = root.classList.contains('live'), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const hero = $('.hero'), stage = $('.stage'), part = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
if (live) {
  if (window.Lenis && matchMedia('(pointer: fine)').matches) { const lenis = new Lenis({ autoRaf: true, lerp: .12 });
    // menu links: measure the section now and glide to it, 80px below the header
    document.addEventListener('click', e => { const l = e.target.closest('a[href^="#"]'), to = l && document.getElementById(l.hash.slice(1)); if (!to || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); history.pushState(null, '', l.hash);
      lenis.scrollTo(to === hero ? 0 : to.getBoundingClientRect().top + scrollY - 80); to.tabIndex = -1; to.focus({ preventScroll: true }); }); }
  // 4000 sets behind the hill, the sky turns to honey, the word "miele" rises
  scene(hero, p => { const a = part(p, .06, .42), b = part(p, .46, .78);
    stage.style.setProperty('--a', (a * a).toFixed(3)); stage.style.setProperty('--b', (1 - (1 - b) ** 3).toFixed(3)); stage.style.setProperty('--g', part(p, .3, .6).toFixed(3)); stage.classList.toggle('g', p > .45); }, true);
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.steps .ph, .cigni .ph, .tavola .ph, .lavanda .ph').forEach(e => { e.classList.add('rv'); io.observe(e); });
}
new IntersectionObserver(([e]) => root.classList.toggle('past', !e.isIntersecting && e.boundingClientRect.top < 0), { rootMargin: '-80px 0px 0px' }).observe(hero);
// find the queen: position of the marked queen in the photo, as a share of its size
const bees = $('.bees'), say = $('.say'), yes = $('.yes'), give = $('.give'), Q = JSON.parse(bees.dataset.q), QX = .53, QY = .65;
const show = on => { bees.classList.toggle('found', on); yes.hidden = !on; say.textContent = on ? Q.yes : ''; give.textContent = on ? give.dataset.b : give.dataset.a; };
bees.addEventListener('click', e => { if (bees.classList.contains('found')) return; if (!e.detail) return show(true);
  const r = bees.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, d = Math.hypot(x - QX, (y - QY) * r.height / r.width);
  if (d < .13) return show(true); say.textContent = ''; requestAnimationFrame(() => { say.textContent = d < .3 ? Q.near : y < QY ? Q.down : Q.up; }); });
give.addEventListener('click', () => show(!bees.classList.contains('found')));
// rooms: one wall open at a time
const cam = $('.camere'), walls = $$('.walls article');
walls.forEach(w => { const open = () => { walls.forEach(x => { const on = x === w; x.classList.toggle('on', on); x.querySelector('button').setAttribute('aria-expanded', on); }); cam.dataset.on = w.classList[0]; }; w.addEventListener('click', open); });
// form: checks answers, never sends anything
const form = $('form'), F = [...form.querySelectorAll('input,select')], touched = new Set(), a = $('#a'), d = $('#d');
const iso = t => new Date(t - new Date(t).getTimezoneOffset() * 6e4).toISOString().slice(0, 10); a.min = iso(Date.now()); d.min = iso(Date.now() + 864e5);
a.addEventListener('change', () => { if (a.value) d.min = iso(new Date(a.value + 'T12:00').getTime() + 864e5); if (touched.has(d)) check(d); });
const box = f => { let p = document.getElementById(f.id + '-e'); if (!p) { p = Object.assign(document.createElement('p'), { id: f.id + '-e', className: 'cf-error' }); f.before(p); f.setAttribute('aria-describedby', `${f.getAttribute('aria-describedby') || ''} ${p.id}`.trim()); } return p; };
const problem = f => f.validity.valid ? '' : f.validity.valueMissing ? f.dataset.missing : f.dataset.wrong || f.validationMessage;
const check = f => { const m = problem(f); box(f).textContent = m; m ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid'); return m; };
form.noValidate = true; F.forEach(f => { box(f); f.addEventListener('blur', () => { if (f.value) { touched.add(f); check(f); } }); f.addEventListener('input', () => { if (touched.has(f)) check(f); }); });
form.addEventListener('submit', e => { e.preventDefault(); $('.cf-summary')?.remove(); const ok = $('.ok'); ok.textContent = ''; F.forEach(f => touched.add(f)); const bad = F.filter(check);
  if (!bad.length) { ok.textContent = form.dataset.ok; return; }
  const s = Object.assign(document.createElement('div'), { className: 'cf-summary', tabIndex: -1 }), t = document.createElement('strong'), u = document.createElement('ul'); s.setAttribute('role', 'group'); t.id = 'cfs'; s.setAttribute('aria-labelledby', 'cfs'); t.textContent = bad.length === 1 ? form.dataset.one : `${bad.length} ${form.dataset.many}`; s.append(t, u);
  bad.forEach(f => { const l = Object.assign(document.createElement('a'), { href: '#' + f.id, textContent: problem(f) }), li = document.createElement('li'); l.addEventListener('click', v => { v.preventDefault(); v.stopPropagation(); f.focus(); }); li.append(l); u.append(li); });
  form.prepend(s); s.focus(); });
