// Micro-interactions for the editorial landing pages (public/landing.css).
// Everything degrades to static, fully visible content without JS or with reduced motion.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // Reveal on enter; stagger siblings that enter together.
  const io = new IntersectionObserver((entries) => {
    let k = 0;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.style.setProperty('--d', k++);
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -12% 0px' });
  $$('[data-reveal]').forEach((el) => (reduce ? el.classList.add('in') : io.observe(el)));

  // Statement: split into words; brightness follows scroll position.
  const statements = $$('[data-words]').map((el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
    return { el, words: $$('.w', el) };
  });

  // Scroll-linked pieces: statements, route lines, opening figures.
  const routes = $$('[data-route] .lx-route-line');
  const figures = $$('[data-open]');
  const progress = (el, start, end) => {
    const r = el.getBoundingClientRect(), h = innerHeight;
    return clamp((h * start - r.top) / (r.height + h * (start - end)));
  };
  let ticking = false;
  const frame = () => {
    ticking = false;
    for (const { el, words } of statements) {
      const p = progress(el, 0.85, 0.35) * (words.length + 4);
      words.forEach((w, i) => w.style.setProperty('--o', (0.16 + 0.84 * clamp(p - i)).toFixed(3)));
    }
    for (const line of routes) {
      const p = progress(line, 0.9, 0.45);
      line.style.setProperty('--p', p.toFixed(3));
      const items = $$('li', line), n = items.length - 1;
      items.forEach((li, i) => li.classList.toggle('lit', p * n >= i - 0.02));
    }
    for (const f of figures) f.style.setProperty('--p', progress(f, 1, 0.55).toFixed(3));
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  if (!reduce) { addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); frame(); }
  else { statements.forEach(({ words }) => words.forEach((w) => w.style.setProperty('--o', 1))); routes.forEach((l) => { l.style.setProperty('--p', 1); $$('li', l).forEach((li) => li.classList.add('lit')); }); }

  // Chapters: live counter follows the item nearest the middle of the screen.
  $$('[data-chapters]').forEach((sec) => {
    const out = sec.querySelector('[data-count]');
    const cio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) out.textContent = String(e.target.dataset.chapter).padStart(2, '0');
    }), { rootMargin: '-45% 0px -45% 0px' });
    $$('[data-chapter]', sec).forEach((li) => cio.observe(li));
  });

  // Switcher: accessible tabs with a sliding indicator and arrow-key support.
  $$('[data-switch]').forEach((sec) => {
    const list = sec.querySelector('[role=tablist]'), ink = list.querySelector('.lx-tabs-ink');
    const tabs = $$('[role=tab]', list);
    const place = (t) => { ink.style.setProperty('--x', t.offsetLeft + 'px'); ink.style.setProperty('--w', t.offsetWidth + 'px'); };
    const select = (t, focus) => {
      tabs.forEach((b) => {
        const on = b === t, panel = document.getElementById(b.getAttribute('aria-controls'));
        b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; panel.hidden = !on;
        if (on && !reduce) { panel.classList.remove('enter'); void panel.offsetWidth; panel.classList.add('enter'); }
      });
      place(t); if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
    const init = () => { place(tabs.find((t) => t.getAttribute('aria-selected') === 'true')); requestAnimationFrame(() => list.classList.add('ready')); };
    document.fonts ? document.fonts.ready.then(init) : init();
    addEventListener('resize', () => place(tabs.find((t) => t.getAttribute('aria-selected') === 'true')));
  });

  // Calculator: two sliders → spend per inquiry.
  $$('[data-calc]').forEach((c) => {
    const get = (k) => c.querySelector(`[data-in="${k}"]`), out = (k) => c.querySelector(`[data-out="${k}"]`);
    const fill = (i) => i.style.setProperty('--fill', ((i.value - i.min) / (i.max - i.min)) * 100 + '%');
    const run = () => {
      const p = +get('profit').value, r = +get('ratio').value;
      out('profit').textContent = '$' + p; out('ratio').textContent = r;
      out('result').textContent = '$' + Math.floor(p / r);
      fill(get('profit')); fill(get('ratio'));
    };
    c.addEventListener('input', run); run();
  });

  if (!fine || reduce) return;

  // Proof card: "View" disc follows the cursor over the image.
  $$('.lx-proof-img').forEach((img) => img.addEventListener('pointermove', (e) => {
    const r = img.getBoundingClientRect();
    img.style.setProperty('--mx', e.clientX - r.left + 'px');
    img.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  // Magnetic button: drifts a few pixels toward the cursor.
  $$('.lx-magnet').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--tx', ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px');
      b.style.setProperty('--ty', ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px');
    });
    b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
  });
})();
