(() => {
  const button = document.getElementById('portfolio-menu');
  const header = document.getElementById('portfolio-header');
  if (!button || !header) return;
  const close = () => {
    header.classList.remove('is-open');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', '打开作品集导航');
  };
  button.addEventListener('click', () => {
    const open = header.classList.toggle('is-open');
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? '关闭作品集导航' : '打开作品集导航');
  });
  header.querySelectorAll('.portfolio-links a').forEach(a => a.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('click', e => { if (!header.contains(e.target)) close(); });
})();
(() => {
  const hero = document.querySelector('.home-hero');
  if (!hero || matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(pointer: coarse)').matches) return;
  let frame = 0;
  hero.addEventListener('pointermove', event => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      const bounds = hero.getBoundingClientRect();
      hero.style.setProperty('--mesh-x', `${Math.round((event.clientX - bounds.left) / bounds.width * 100)}%`);
      hero.style.setProperty('--mesh-y', `${Math.round((event.clientY - bounds.top) / bounds.height * 100)}%`);
      frame = 0;
    });
  }, { passive: true });
  const canvas = document.createElement('canvas');
  canvas.className = 'home-mesh-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  const lensCanvas = document.createElement('canvas');
  const lensCtx = lensCanvas.getContext('2d', { alpha: true });
  let w = 0, h = 0, last = 0, visible = true;
  let pointer = { x: .5, y: .45 }, eased = { x: .5, y: .45 };
  const resize = () => {
    const box = hero.getBoundingClientRect();
    w = Math.max(1, Math.round(box.width * .55));
    h = Math.max(1, Math.round(box.height * .55));
    canvas.width = w; canvas.height = h;
    lensCanvas.width = w; lensCanvas.height = h;
  };
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(entries => { visible = entries[0]?.isIntersecting ?? false; }, { threshold: .01 }).observe(hero);
  hero.addEventListener('pointermove', e => {
    const box = hero.getBoundingClientRect();
    pointer = { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height };
  }, { passive: true });
  const color = [
    ['rgba(125,180,233,.28)', .63, .48, .39],
    ['rgba(188,163,222,.25)', .78, .16, .36],
    ['rgba(242,175,151,.22)', .27, .79, .42],
    ['rgba(143,208,203,.17)', .45, .27, .34]
  ];
  const draw = now => {
    requestAnimationFrame(draw);
    if (!visible || !w || now - last < 45) return;
    last = now;
    ctx.clearRect(0, 0, w, h);
    eased.x += (pointer.x - eased.x) * .025;
    eased.y += (pointer.y - eased.y) * .025;
    const t = now / 1000;
    color.forEach(([ink, x, y, radius], i) => {
      const cx = (x + Math.sin(t * (.13 + i * .025) + i * 1.9) * .075 + (eased.x - .5) * .055) * w;
      const cy = (y + Math.cos(t * (.11 + i * .019) + i * 2.2) * .085 + (eased.y - .45) * .05) * h;
      const r = Math.max(w, h) * radius;
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      gradient.addColorStop(0, ink); gradient.addColorStop(.55, ink.replace(/\.[0-9]+\)$/, '.11)'));
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
    });
    if (lensCtx) {
      // Re-sample the animated color field through a gently displaced glass pane.
      lensCtx.clearRect(0, 0, w, h);
      lensCtx.drawImage(canvas, 0, 0);
      const art = hero.querySelector('.hero-art')?.getBoundingClientRect();
      const host = hero.getBoundingClientRect();
      if (art) {
        const scale = w / host.width;
        const x = (art.left - host.left + art.width * .12) * scale;
        const y = (art.top - host.top + art.height * .10) * scale;
        const glassW = art.width * .82 * scale;
        const glassH = art.height * .76 * scale;
        ctx.save();
        ctx.beginPath(); ctx.roundRect(x, y, glassW, glassH, [48, 15, 42, 20]); ctx.clip();
        ctx.globalAlpha = .65;
        for (let row = 0; row < glassH; row += 4) {
          const wave = Math.sin(row / glassH * Math.PI * 2 + t * .35) * 8 + (eased.x - .5) * 7;
          ctx.drawImage(lensCanvas, x + wave, y + row, glassW, 4, x, y + row, glassW, 4);
        }
        ctx.globalAlpha = 1;
        const sheen = ctx.createLinearGradient(x, y, x + glassW, y + glassH);
        sheen.addColorStop(0, 'rgba(255,255,255,.12)');
        sheen.addColorStop(.47, 'rgba(255,255,255,.02)');
        sheen.addColorStop(.55, 'rgba(255,255,255,.13)');
        sheen.addColorStop(1, 'rgba(255,255,255,.01)');
        ctx.fillStyle = sheen; ctx.fillRect(x, y, glassW, glassH);
        ctx.restore();
      }
    }
  };
  resize(); requestAnimationFrame(draw);
})();
