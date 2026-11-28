(() => {
  'use strict';
  const root = document.getElementById('adas-design');
  if (!root) return;
  const rootPath = String.fromCharCode(47) + 'projects/f7/assets/';
  const asset = id => rootPath + 'original-frames/adas-' + id.replace(':', '-') + '.jpg';
  const categories = [
    {key:'state', title:'系统状态'},
    {key:'assist', title:'常规辅助'},
    {key:'level1', title:'一级预警'},
    {key:'level2', title:'二级预警'},
    {key:'action', title:'制动与操作提示'}
  ];
  // Titles follow the visible labels on the exported scenario overview, not internal layer names.
  const scenes = [
    ['1:8864','state','未激活状态','灰色车道与感知范围表达辅助驾驶未开启。'],
    ['1:8863','state','激活状态','蓝色车道与探测波表达系统进入辅助状态。'],
    ['1:8730','assist','前方无车','道路中心区域保持连续可见，前方没有目标车辆。'],
    ['1:8784','assist','变道辅助','蓝色路线和侧向空位共同表达变道方向。'],
    ['1:8842','assist','自动巡航辅助 · 跟车 3 档','前车与三段距离标记共同呈现跟车设置。'],
    ['1:8843','assist','自动巡航辅助 · 跟车 2 档','前车与两段距离标记共同呈现跟车设置。'],
    ['1:8840','level1','后方碰撞预警','橙黄色后向弧线标出风险来自车辆后方。'],
    ['1:8802','level1','侧后方盲区预警','右后方车辆与暖色区域标出盲区方向。'],
    ['1:8822','level1','侧后盲区碰撞预警','右后方车辆与侧向区域强调靠近的交通参与者。'],
    ['1:8841','level2','后方碰撞预警','后向弧线转为红色，强化同一风险主题的视觉紧迫感。'],
    ['1:8732','level2','侧后方盲区预警','左后方车辆和红色道路区域标出风险方位。'],
    ['1:8752','level2','侧后盲区碰撞预警','左后方车辆进入红色风险区域，强调侧向碰撞危险。'],
    ['1:8731','level2','前方碰撞预警','前向红色区域覆盖车道与斑马线位置。'],
    ['1:8799','level2','行人碰撞预警','行人图形与前向红色区域共同标出风险对象。'],
    ['1:8801','action','自动刹车','前车位置与红色制动提示图形同时出现。'],
    ['1:8800','action','握住方向盘','方向盘图形提示驾驶员保持操作与注意；不等同于驾驶接管。']
  ].map(([id,category,title,description]) => ({id,category,title,description,src:asset(id)}));
  const sceneCats = root.querySelector('.ff7-v2-scene-cats');
  const sceneGrid = root.querySelector('.ff7-v2-scene-grid');
  const sceneView = root.querySelector('.ff7-v2-scene-view');
  const sceneImage = sceneView.querySelector('img');
  const sceneZoom = sceneView.querySelector('[data-zoom]');
  const sceneType = sceneView.querySelector('.ff7-v2-scene-type');
  const sceneTitle = sceneView.querySelector('h4');
  const sceneDescription = sceneView.querySelector('p');
  let activeCategory = categories[0].key;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function setImage(img, src, alt) {
    clearTimeout(img.ff7V2Timer);
    if (reducedMotion.matches || img.getAttribute('src') === src) { img.src = src; img.alt = alt; img.classList.remove('is-changing'); return; }
    img.classList.add('is-changing');
    img.ff7V2Timer = setTimeout(() => { img.src = src; img.alt = alt; img.classList.remove('is-changing'); }, 120);
  }
  function selectScene(scene) {
    sceneGrid.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.id === scene.id)));
    setImage(sceneImage, scene.src, `${scene.title}设计图形`);
    sceneZoom.dataset.zoom = scene.src;
    sceneZoom.dataset.alt = `${scene.title}设计图形`;
    sceneType.textContent = categories.find(item => item.key === scene.category).title;
    sceneTitle.textContent = scene.title;
    sceneDescription.textContent = scene.description;
  }
  function selectCategory(category) {
    activeCategory = category;
    sceneView.setAttribute('aria-labelledby', `ff7-scene-${category}`);
    sceneCats.querySelectorAll('button').forEach(button => {
      const selected = button.dataset.category === category;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    const entries = scenes.filter(item => item.category === category);
    sceneGrid.innerHTML = entries.map(item => `<button type="button" data-id="${item.id}" aria-pressed="false"><img src="${item.src}" alt="" loading="lazy"><span>${item.title}</span></button>`).join('');
    sceneGrid.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
      selectScene(entries.find(item => item.id === button.dataset.id));
      if (matchMedia('(max-width: 900px)').matches) sceneView.scrollIntoView({behavior:reducedMotion.matches ? 'auto' : 'smooth',block:'nearest'});
    }));
    selectScene(entries[0]);
  }
  sceneView.id = 'ff7-v2-scene-view';
  sceneView.setAttribute('role', 'tabpanel');
  sceneCats.innerHTML = categories.map(item => `<button type="button" role="tab" id="ff7-scene-${item.key}" aria-controls="ff7-v2-scene-view" data-category="${item.key}" aria-selected="false" tabindex="-1">${item.title}</button>`).join('');
  const categoryButtons = [...sceneCats.querySelectorAll('button')];
  categoryButtons.forEach((button,index) => {
    button.addEventListener('click', () => selectCategory(button.dataset.category));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? categoryButtons.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + categoryButtons.length) % categoryButtons.length;
      categoryButtons[next].focus(); selectCategory(categoryButtons[next].dataset.category);
    });
  });
  selectCategory(activeCategory);

  const instruments = [
    {id:'1:9942',title:'辅助驾驶未开启',description:'顶部提示确认系统已关闭；主车感知区域保持低强调，速度与导航继续留在稳定位置。'},
    {id:'1:9767',title:'辅助驾驶已激活',description:'顶部提示、车道边缘与探测波一同表达激活状态；基础驾驶信息保持原位。'},
    {id:'1:9645',title:'方向盘操作提醒',description:'原图提示“请轻转方向盘，注意观察路况，辅助驾驶功能不会退出”；这不是驾驶接管或系统退出。'},
    {id:'1:9849',title:'导航中的方向盘操作提醒',description:'导航区域与操作提醒在同一仪表中并存，中央车道及主车仍提供驾驶上下文。'}
  ].map(item => ({...item,src:asset(item.id)}));
  const instrumentTabs = root.querySelector('.ff7-v2-instrument-tabs');
  const instrumentPanel = root.querySelector('.ff7-v2-instrument-panel');
  const instrumentImg = instrumentPanel.querySelector('img');
  const instrumentZoom = instrumentPanel.querySelector('[data-zoom]');
  instrumentTabs.innerHTML = instruments.map((item,i) => `<button type="button" role="tab" id="ff7-instrument-${i}" aria-controls="ff7-v2-instrument-panel" aria-selected="false" tabindex="-1" data-id="${item.id}">${item.title}</button>`).join('');
  instrumentPanel.id = 'ff7-v2-instrument-panel';
  const instrumentButtons = [...instrumentTabs.querySelectorAll('button')];
  function selectInstrument(index) {
    const item = instruments[index];
    instrumentButtons.forEach((button,i) => { button.setAttribute('aria-selected', String(i === index)); button.tabIndex = i === index ? 0 : -1; });
    instrumentPanel.setAttribute('aria-labelledby', instrumentButtons[index].id);
    setImage(instrumentImg, item.src, `${item.title}完整仪表设计`);
    instrumentZoom.dataset.zoom = item.src;
    instrumentZoom.dataset.alt = `${item.title}完整仪表设计`;
    instrumentPanel.querySelector('h4').textContent = item.title;
    instrumentPanel.querySelector('p').textContent = item.description;
  }
  instrumentButtons.forEach((button,index) => {
    button.addEventListener('click', () => selectInstrument(index));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? instrumentButtons.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + instrumentButtons.length) % instrumentButtons.length;
      instrumentButtons[next].focus(); selectInstrument(next);
    });
  });
  selectInstrument(0);

  const cards = [
    {group:'行驶辅助',items:[['lane-change','自动变道辅助','路径转向与相邻车道车辆共同说明变道任务。'],['lane-keeping','车道保持辅助','车道线与主车位置说明居中保持。'],['speed-limit','智能限速辅助','限速数字成为功能识别的主要符号。']]},
    {group:'安全预警',items:[['front-collision','前向碰撞预警','前方车辆与红色风险弧线提示碰撞方向。'],['rear-collision','后向碰撞预警','后方车辆与红色弧线标出风险来源。'],['rear-cross','后向横向来车预警','侧后方车辆与风险弧线说明横向来车。'],['blind-spot','盲区安全辅助','两车位置与侧向红色区域说明盲区关注范围。'],['lane-departure','车道偏离预警','道路边界与红色偏离线索提示车道风险。']]},
    {group:'泊车辅助',items:[['parking','智能泊车辅助','泊车路径与 P 符号共同表达目标车位。']]}
  ];
  const cardGroups = root.querySelector('.ff7-v2-card-groups');
  cardGroups.innerHTML = cards.map(group => `<section aria-label="${group.group}"><h4>${group.group}</h4><div class="ff7-v2-card-grid">${group.items.map(([key,title,description]) => {const src=rootPath + 'adas/cards/' + key + '.png';return `<figure><button type="button" data-zoom="${src}" data-alt="${title}功能卡片"><img src="${src}" alt="${title}功能卡片" loading="lazy"><span>放大查看 ↗</span></button><figcaption><strong>${title}</strong><p>${description}</p></figcaption></figure>`;}).join('')}</div></section>`).join('');
})();
