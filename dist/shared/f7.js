(() => {
  const stateImage = document.getElementById('f7-state-image');
  const stateButtons = [...document.querySelectorAll('[data-state]')];
  stateButtons.forEach(button => button.addEventListener('click', () => {
    stateButtons.forEach(item => {
      const current = item === button;
      item.classList.toggle('is-current', current);
      item.setAttribute('aria-pressed', String(current));
    });
    stateImage.src = `/projects/f7/assets/${button.dataset.image}`;
    stateImage.alt = button.dataset.alt;
  }));
  const compareImage = document.getElementById('f7-compare-image');
  const compareButtons = [...document.querySelectorAll('[data-compare]')];
  compareButtons.forEach(button => button.addEventListener('click', () => {
    compareButtons.forEach(item => {
      const current = item === button;
      item.classList.toggle('is-current', current);
      item.setAttribute('aria-pressed', String(current));
    });
    const after = button.dataset.compare === 'after';
    compareImage.src = `/projects/f7/assets/member-${after ? 'after' : 'before'}.png`;
    compareImage.alt = after ? 'Figma 原稿中的新版会员账号界面' : 'Figma 原稿中的原会员等级信息界面';
  }));
})();
