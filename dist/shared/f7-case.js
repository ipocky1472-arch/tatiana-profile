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

  const systemButtons = [...document.querySelectorAll('.ff7-system-tabs [role="tab"]')];
  const sceneButtons = [...document.querySelectorAll('.ff7-scene-tabs [role="tab"]')];
  const presetButtons = [...document.querySelectorAll('.ff7-preset-tabs button')];
  const statePanel = document.getElementById('ff7-state-panel');
  const stateImage = document.getElementById('ff7-state-image');
  const stateLayers = [...document.querySelectorAll('.ff7-state-layer')];
  const stateZoom = statePanel?.querySelector('[data-zoom]');
  const focus = statePanel?.querySelector('.ff7-state-focus');
  let currentState = 'off';
  let currentScene = 'normal';
  let stateSwapTimer = 0;
  let stateTransitionId = 0;
  function markTabs(buttons, key, dataKey) {
    buttons.forEach(button => {
      const selected = button.dataset[dataKey] === key;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
  }
  function renderState() {
    if (!statePanel || !stateImage || !stateLayers.length || !stateZoom) return;
    const isOff = currentState === 'off';
    const scene = isOff ? data.scenes.normal : data.scenes[currentScene];
    const state = data.systemStates[currentState];
    const item = isOff ? state : scene;
    const transitionId = ++stateTransitionId;
    window.clearTimeout(stateSwapTimer);
    markTabs(systemButtons, currentState, 'system');
    markTabs(sceneButtons, currentScene, 'scene');
    sceneButtons.forEach(button => {
      const unavailable = isOff && button.dataset.scene !== 'normal';
      button.disabled = unavailable;
      button.setAttribute('aria-disabled', String(unavailable));
    });
    presetButtons.forEach(button => {
      const preset = data.presets[button.dataset.preset];
      button.setAttribute('aria-pressed', String(preset.state === currentState && preset.scene === currentScene));
    });
    const apply = () => {
      if (transitionId !== stateTransitionId) return;
      stateImage.src = item.image;
      stateImage.alt = item.alt;
      stateLayers.forEach(layer => {
        layer.classList.remove('is-entering');
        layer.removeAttribute('src');
      });
    };
    if (stateImage.src.endsWith(item.image) || reduceMotion.matches) apply();
    else {
      const regions = new Set(item.regions || ['status', 'road', 'risk', 'context']);
      stateLayers.forEach(layer => {
        const region = [...layer.classList].find(name => name.startsWith('ff7-state-layer-'))?.replace('ff7-state-layer-', '');
        layer.classList.remove('is-entering');
        layer.removeAttribute('src');
        if (regions.has(region)) layer.src = item.image;
      });
      requestAnimationFrame(() => stateLayers.forEach(layer => {
        if (layer.hasAttribute('src')) layer.classList.add('is-entering');
      }));
      stateSwapTimer = window.setTimeout(apply, 360);
    }
    stateZoom.dataset.zoom = item.image;
    stateZoom.dataset.alt = item.alt;
    statePanel.dataset.focus = isOff ? 'status' : scene.focus;
    if (focus) focus.setAttribute('aria-label', isOff ? '系统关闭状态提示区域' : scene.label + '重点区域');
    document.getElementById('ff7-system-label').textContent = state.label;
    document.getElementById('ff7-risk-label').textContent = isOff ? '无风险叠加' : scene.risk;
    document.getElementById('ff7-state-title').textContent = isOff ? '系统未开启 · 正常行驶' : state.label + ' · ' + scene.label;
    document.getElementById('ff7-state-description').textContent = isOff ? state.description : scene.description;
  }
  function selectSystem(button) {
    currentState = button.dataset.system;
    if (currentState === 'off') currentScene = 'normal';
    renderState();
  }
  function selectScene(button) {
    if (button.disabled) return;
    currentScene = button.dataset.scene;
    renderState();
  }
  wireTabs(systemButtons, selectSystem);
  wireTabs(sceneButtons, selectScene);
  presetButtons.forEach(button => button.addEventListener('click', () => {
    const preset = data.presets[button.dataset.preset];
    currentState = preset.state;
    currentScene = preset.scene;
    renderState();
  }));
  renderState();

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
