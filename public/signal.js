(() => {
  const grid = document.querySelector('.note-list');
  const place = event => {
    const item = event.target.closest('.note-list a');
    if (!item || event.pointerType === 'touch') return;
    const bounds = item.getBoundingClientRect();
    const above = bounds.top >= 280;
    const x = above ? Math.max(165, Math.min(innerWidth - 165, event.clientX))
      : bounds.right + 335 < innerWidth ? bounds.right + 180 : bounds.left - 180;
    const y = above ? bounds.top - 18 : Math.max(270, Math.min(innerHeight - 18, event.clientY + 90));
    item.style.setProperty('--px', (x - bounds.left) + 'px');
    item.style.setProperty('--py', (y - bounds.top) + 'px');
  };
  grid?.addEventListener('pointerover', place);
  grid?.addEventListener('pointermove', place);

  const canvas = document.querySelector('.signal-print');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame, visible = false, last = 0, time = 0, focus = .65, target = .65;
  let width, height;
  function draw() {
    ctx.clearRect(0, 0, width, height);
    const columns = Math.ceil(width / 5);
    // A ribbon of halftone dots, with a single contrasting registration line.
    for (let row = 0; row <= 32; row++) {
      const v = row / 32;
      ctx.fillStyle = row === 0 ? '#f47f55' : '#00c6e6';
      ctx.globalAlpha = row === 0 ? 1 : .22 + .75 * v;
      ctx.beginPath();
      for (let col = 0; col <= columns; col++) {
        const u = col / columns;
        const lift = Math.exp(-23 * (u - focus) ** 2);
        const wave = Math.sin(u * 8 - v * 3 + time) * (.15 + .08 * lift)
          + .064 * Math.cos(u * 17 + v * 2 - time * .65);
        const y = .5 + (v - .5) * .35 + wave;
        const size = row === 0 ? 2 : 1 + v + lift * .7;
        ctx.rect(u * width, y * height, size, size);
      }
      ctx.fill();
    }
  }
  function tick(now) {
    if (now - last >= 33) {
      time += Math.min(now - last, 60) * .00052;
      last = now;
      focus += (target - focus) * .09;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) return;
    draw();
    if (!reduced.matches) frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    sync();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  canvas.addEventListener('pointermove', e => { target = e.offsetX / width; });
  canvas.addEventListener('pointerleave', () => { target = .65; });
})();
