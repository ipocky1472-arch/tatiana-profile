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
