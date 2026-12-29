/* Needs scroll/scene.js.
<section class="track"><div class="track-stage"><h2>Title</h2>
  <div class="track-view" role="region" aria-label="..." tabindex="0"><ul class="track-row"><li><div data-open>picture</div>...</li></ul></div>
</div></section> */
document.querySelectorAll('.track').forEach(el => {
  const ok = matchMedia('(min-width: 900px) and (hover: hover) and (prefers-reduced-motion: no-preference)');
  const row = el.querySelector('.track-row'), view = el.querySelector('.track-view'), cards = [...row.children]; let span = 0, width = 0, spots = [];
  const lay = () => {
    const live = ok.matches; el.classList.toggle('is-live', live); row.style.transform = '';
    width = view.clientWidth; span = live ? Math.max(0, row.scrollWidth - width) : 0; el.style.height = live ? `calc(100svh + ${span}px)` : '';
    spots = cards.map(c => [c.offsetLeft - row.offsetLeft, c.querySelector('[data-open]')]);
    if (live) { view.scrollLeft = 0; view.removeAttribute('tabindex'); } else { view.tabIndex = 0; spots.forEach(s => s[1] && (s[1].style.clipPath = '')); }
  };
  lay(); ok.addEventListener('change', lay); addEventListener('resize', lay); document.fonts?.ready.then(lay);
  scene(el, p => { if (!span) return; const x = p * span; row.style.transform = `translate3d(${-x.toFixed(1)}px,0,0)`;
    for (const [left, pic] of spots) { if (!pic) continue; const t = Math.max(0, Math.min(1, (width - (left - x)) / (width * .55))); pic.style.clipPath = `inset(${((1 - t) * 46).toFixed(1)}% 0 0 0)`; } }, true);
  // Tab must bring the focused card into view, because the row itself does not scroll
  row.addEventListener('focusin', e => { if (!span || !e.target.matches(':focus-visible')) return; const i = cards.findIndex(c => c.contains(e.target)); scrollTo(0, el.getBoundingClientRect().top + scrollY + Math.min(span, Math.max(0, spots[i][0] - width * .25))); });
});