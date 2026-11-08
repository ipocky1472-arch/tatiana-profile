(() => {
  'use strict';
  const data = window.FF7_CASE;
  if (!data) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function swapImage(image, source, alt) {
    if (!image) return;
    if (image.ff7SwapTimer) window.clearTimeout(image.ff7SwapTimer);
    if (reduceMotion.matches) { image.src = source; image.alt = alt; return; }
    image.classList.add('ff7-image-changing');
    image.ff7SwapTimer = window.setTimeout(() => {
      image.src = source;
      image.alt = alt;
      image.classList.remove('ff7-image-changing');
    }, 145);
  }

  function wireTabs(buttons, onSelect) {
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => onSelect(button));
      button.addEventListener('keydown', event => {
        const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
        if (!keys.includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
        buttons[next].focus();
        onSelect(buttons[next]);
      });
    });
  }

  const stateButtons = [...document.querySelectorAll('.ff7-state-tabs [role="tab"]')];
  const statePanel = document.getElementById('ff7-state-panel');
  const stateImage = document.getElementById('ff7-state-image');
  const stateZoom = statePanel?.querySelector('[data-zoom]');
  function selectState(button) {
    const item = data.states[button.dataset.state];
    if (!item || !statePanel || !stateImage || !stateZoom) return;
    stateButtons.forEach(tab => {
      const selected = tab === button;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    statePanel.setAttribute('aria-labelledby', button.id);
    swapImage(stateImage, item.image, item.alt);
    stateZoom.dataset.zoom = item.image;
    stateZoom.dataset.alt = item.alt;
    document.getElementById('ff7-state-step').textContent = item.step;
    document.getElementById('ff7-state-title').textContent = item.title;
    document.getElementById('ff7-state-description').textContent = item.description;
  }
  wireTabs(stateButtons, selectState);

  const voiceButtons = [...document.querySelectorAll('.ff7-compare-tabs [role="tab"]')];
  const voicePanel = document.getElementById('ff7-voice-panel');
  const voiceImage = document.getElementById('ff7-voice-image');
  const voiceZoom = voicePanel?.querySelector('[data-zoom]');
  function selectVoice(button) {
    const item = data.voice[button.dataset.compare];
    if (!item || !voicePanel || !voiceImage || !voiceZoom) return;
    voiceButtons.forEach(tab => {
      const selected = tab === button;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    voicePanel.setAttribute('aria-labelledby', button.id);
    document.getElementById('ff7-voice-tag').textContent = item.tag;
    document.getElementById('ff7-voice-heading').textContent = item.title;
    document.getElementById('ff7-voice-description').textContent = item.description;
    swapImage(voiceImage, item.image, item.alt);
    voiceZoom.dataset.zoom = item.image;
    voiceZoom.dataset.alt = item.alt;
  }
  wireTabs(voiceButtons, selectVoice);

  const dialog = document.getElementById('ff7-lightbox');
  const dialogImage = dialog?.querySelector('img');
  const closeButton = dialog?.querySelector('.ff7-lightbox-close');
  let opener = null;
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-zoom]');
    if (!button) return;
    if (!dialog || !dialogImage) return;
    opener = button;
    dialogImage.src = button.dataset.zoom;
    dialogImage.alt = button.dataset.alt || button.querySelector('img')?.alt || '设计图片';
    dialog.showModal();
    closeButton?.focus();
  });
  const zoomToolbar = document.createElement('div');
  zoomToolbar.className = 'ff7-lightbox-tools';
  zoomToolbar.innerHTML = '<button type="button" data-scale="down" aria-label="缩小图片">−</button><button type="button" data-scale="reset" aria-label="还原图片比例">100%</button><button type="button" data-scale="up" aria-label="放大图片">＋</button>';
  dialog?.insertBefore(zoomToolbar, dialogImage);
  let scale = 1;
  function setScale(next) {
    scale = Math.max(1, Math.min(3, next));
    dialogImage.style.setProperty('--ff7-zoom-scale', String(scale));
    zoomToolbar.querySelector('[data-scale="reset"]').textContent = Math.round(scale * 100) + '%';
  }
  zoomToolbar.addEventListener('click', event => {
    const action = event.target.closest('[data-scale]')?.dataset.scale;
    if (action === 'up') setScale(scale + .5);
    if (action === 'down') setScale(scale - .5);
    if (action === 'reset') setScale(1);
  });
  dialog?.addEventListener('keydown', event => {
    if (event.key === '+' || event.key === '=') setScale(scale + .5);
    if (event.key === '-') setScale(scale - .5);
    if (event.key === '0') setScale(1);
  });
  closeButton?.addEventListener('click', () => dialog.close());
  dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog?.addEventListener('close', () => { dialogImage.removeAttribute('src'); setScale(1); opener?.focus(); });
})();
