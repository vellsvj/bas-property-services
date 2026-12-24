(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 760px)');

  // Free pickup notice removes itself after December 31, 2026 (Pacific time)
  if (Date.now() < Date.parse('2027-01-01T00:00:00-08:00')) document.getElementById('holiday').hidden = false;

  // Hero film
  const film = document.getElementById('film'), btn = document.getElementById('pause');
  let stopped = calm.matches, visible = true;
  if (small.matches) film.poster = 'assets/poster-m.webp';
  const sync = () => {
    btn.textContent = stopped ? 'Play video' : 'Pause video';
    if (stopped || !visible) film.pause(); else film.play().catch(() => { stopped = true; btn.textContent = 'Play video'; });
  };
  btn.addEventListener('click', () => { stopped = !stopped; sync(); });
  calm.addEventListener('change', () => { stopped = calm.matches; sync(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(film);

  // Before and after
  document.querySelectorAll('.wipe input').forEach(i =>
    i.addEventListener('input', () => i.parentElement.style.setProperty('--p', i.value + '%')));

  // Scroll parallax: transforms only, measured once per layout, written once per frame
  const hero = document.getElementById('top'), dock = document.getElementById('dock');
  let layers = [], vh = innerHeight, heroH = 0, due = false;
  const measure = () => {
    vh = innerHeight; heroH = hero.offsetHeight;
    layers = [...document.querySelectorAll('[data-depth]')].map(el => {
      const inHero = hero.contains(el), box = (inHero ? hero : el.parentElement).getBoundingClientRect();
      return { el, inHero, d: +el.dataset.depth, top: box.top + scrollY, h: box.height };
    });
    draw();
  };
  const draw = () => {
    due = false;
    const y = scrollY, k = small.matches ? 0.65 : 1;
    dock.classList.toggle('on', y > heroH * 0.7);
    if (calm.matches) return layers.forEach(l => { l.el.style.transform = ''; });
    for (const l of layers) {
      if (y + vh < l.top - 300 || y > l.top + l.h + 300) continue;
      const from = l.inHero ? Math.max(0, y - l.top) : y + vh / 2 - (l.top + l.h / 2);
      l.el.style.transform = `translate3d(0,${(from * l.d * k).toFixed(1)}px,0)`;
    }
  };
  addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(draw); } }, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure);
  calm.addEventListener('change', draw);
  measure();
})();
