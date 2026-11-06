(() => {
  const dialog = document.getElementById('f7o-lightbox');
  const image = document.getElementById('f7o-lightbox-image');
  const close = document.getElementById('f7o-lightbox-close');
  if (!dialog || !image || !close) return;
  document.querySelectorAll('[data-zoom]').forEach(button => button.addEventListener('click', () => {
    image.src = button.dataset.zoom;
    image.alt = button.dataset.alt || '设计界面大图';
    dialog.showModal();
  }));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
})();
