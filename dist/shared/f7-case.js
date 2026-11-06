(() => {
  'use strict';
  const data = window.FF7_CASE;
  if (!data) return;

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
    stateImage.src = item.image;
    stateImage.alt = item.alt;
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
    voiceImage.src = item.image;
    voiceImage.alt = item.alt;
    voiceZoom.dataset.zoom = item.image;
    voiceZoom.dataset.alt = item.alt;
  }
  wireTabs(voiceButtons, selectVoice);

  const dialog = document.getElementById('ff7-lightbox');
  const dialogImage = dialog?.querySelector('img');
  const closeButton = dialog?.querySelector('.ff7-lightbox-close');
  let opener = null;
  document.querySelectorAll('[data-zoom]').forEach(button => button.addEventListener('click', () => {
    if (!dialog || !dialogImage) return;
    opener = button;
    dialogImage.src = button.dataset.zoom;
    dialogImage.alt = button.dataset.alt || button.querySelector('img')?.alt || '设计图片';
    dialog.showModal();
    closeButton?.focus();
  }));
  closeButton?.addEventListener('click', () => dialog.close());
  dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog?.addEventListener('close', () => { dialogImage.removeAttribute('src'); opener?.focus(); });
})();
