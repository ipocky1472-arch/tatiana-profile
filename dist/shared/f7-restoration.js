(() => {
  'use strict';
  const original = window.FF7_ORIGINAL;
  if (!original) return;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const frameNames = {
    overview:'项目概览与背景', research:'用户研究与问题分析', adas:'ADAS 拆解、探索与方案迭代',
    voice:'智能语音研究、架构与设置', media:'影音娱乐视觉与最终界面',
    related:'HUD、导航与关联体验', archive:'补充设计材料'
  };
  const galleryLabels = {
    overview:['PROJECT OVERVIEW','整车主视觉与项目背景。'],
    research:['RESEARCH & STRATEGY','完整呈现用户调研、问题分析、设计目标与视觉策略；点击图片可放大阅读。'],
    adas:['ADAS DESIGN PROCESS','完整呈现信息元素、状态规范、仪表迭代、风险场景与功能界面。'],
    voice:['VOICE DESIGN PROCESS','完整呈现用户旅程、信息架构、卡片探索与个性化设置。'],
    media:['MEDIA DESIGN PROCESS','完整呈现图标规范、内容卡片、音乐界面与会员信息方案。'],
    related:['HUD & NAVIGATION','浏览 HUD、导航、天气与驾驶模式等关联座舱设计。']
  };
  const displayNames = {
    '1:4538':'项目封面与整车视觉',
    '1:4585':'设计目标与竞品分析', '1:4849':'旧版界面问题分析', '1:4954':'风险信息优先级',
    '1:5829':'用户调研与问题复现', '2050:878':'ADAS 视觉风格', '2050:967':'交互区域划分', '2050:1054':'ADAS 设计目标',
    '1:4698':'ADAS 信息元素拆解', '1:4841':'场景组件与完整仪表', '1:4883':'中控辅助驾驶界面',
    '1:5738':'仪表分层与方案迭代', '31:718':'信息元素与场景组件', '31:751':'仪表方案与警示反馈',
    '2050:1043':'ADAS 设计执行', '2050:1152':'风险场景设计',
    '1:5994':'语音用户旅程与体验问题', '1:6242':'技能库信息架构', '1:6458':'唤醒与多音区设置',
    '1:6575':'信息模块与相关界面', '1:6671':'语音卡片与方案迭代', '1:6784':'设计目标与策略',
    '1:5362':'图标与卡片视觉规范', '1:5554':'内容卡片设计', '1:5664':'音乐界面设计',
    '1:6982':'影音界面视觉方案', '1:7042':'会员信息方案对照', '1:7143':'会员页面最终方案',
    '1:5128':'天气状态设计', '1:7604':'驾驶模式氛围设计', '1:7759':'HUD 信息设计', '2050:1596':'导航地图组件化设计'
  };
  const labelFor = item => displayNames[item.id] || item.name;
  const publicNote = value => String(value ?? '')
    .replace(/Figma/gi, '')
    .replace(/原稿/g, '设计材料')
    .replace(/原始/g, '完整')
    .replace(/节点/g, '画面')
    .replace(/来源字样/g, '辅助说明')
    .replace(/待核对/g, '补充材料')
    .replace(/\s{2,}/g, ' ')
    .trim();
  function fadeSwap(image, item, after) {
    const apply = () => { image.src = item.src; image.alt = labelFor(item); after?.(); };
    if (image.ff7SwapTimer) clearTimeout(image.ff7SwapTimer);
    if (reduceMotion.matches) { apply(); return; }
    image.classList.add('ff7-image-changing');
    image.ff7SwapTimer=setTimeout(() => { apply(); requestAnimationFrame(() => image.classList.remove('ff7-image-changing')); }, 150);
  }
  function gallery(group) {
    const entries = original.portfolio.filter(item => item.group === group);
    if (!entries.length) return null;
    const box = document.createElement('div');
    box.className = 'ff7-source-gallery';
    box.dataset.gallery = group;
    const [galleryTag,galleryDescription] = galleryLabels[group] || ['DESIGN MATERIALS','按主题浏览设计过程与界面成果。'];
    box.innerHTML = `<div class="ff7-source-heading"><div><span>${esc(galleryTag)} / ${entries.length}</span><h3>${esc(frameNames[group])}</h3></div><p>${esc(galleryDescription)}</p></div>
      <div class="ff7-source-tabs" role="tablist" aria-label="${esc(frameNames[group])}展板">
      ${entries.map((item,index) => `<button type="button" role="tab" aria-selected="${index===0}" tabindex="${index===0?0:-1}" data-index="${index}"><b>${String(index+1).padStart(2,'0')}</b><span>${esc(labelFor(item))}</span></button>`).join('')}
      </div><div class="ff7-source-panel" role="tabpanel" tabindex="0">
        <div class="ff7-source-media"><button type="button" class="ff7-source-image" data-zoom="${entries[0].src}" data-alt="${esc(labelFor(entries[0]))}"><img src="${entries[0].src}" alt="${esc(labelFor(entries[0]))}" width="1920" height="1080" loading="lazy"><span>放大查看 ↗</span></button></div>
        <div class="ff7-source-meta"><div><span class="ff7-source-node">01 / ${String(entries.length).padStart(2,'0')}</span><h4>${esc(labelFor(entries[0]))}</h4><p class="ff7-source-note-text">${esc(publicNote(entries[0].note))}</p></div></div>
        <details class="ff7-transcript"><summary>展开图中文字</summary><div class="ff7-transcript-body"></div></details>
      </div>`;
    const tabs = [...box.querySelectorAll('[role="tab"]')];
    const panel = box.querySelector('[role="tabpanel"]');
    const image = panel.querySelector('img');
    const zoom = panel.querySelector('[data-zoom]');
    function select(index) {
      const item = entries[index];
      tabs.forEach((tab,i) => { tab.setAttribute('aria-selected', String(i===index)); tab.tabIndex=i===index?0:-1; });
      panel.setAttribute('aria-labelledby', tabs[index].id);
      fadeSwap(image,item);
      zoom.dataset.zoom=item.src; zoom.dataset.alt=labelFor(item);
      panel.querySelector('.ff7-source-node').textContent=String(index+1).padStart(2,'0')+' / '+String(entries.length).padStart(2,'0');
      panel.querySelector('h4').textContent=labelFor(item);
      panel.querySelector('.ff7-source-note-text').textContent=publicNote(item.note);
      const transcript=panel.querySelector('.ff7-transcript-body');
      transcript.innerHTML=item.texts.length?item.texts.map(text=>'<p>'+esc(text)+'</p>').join(''):'<p>这张展板以图形或界面为主，请放大查看细节。</p>';
    }
    tabs.forEach((tab,i) => {
      tab.id='ff7-source-'+group+'-'+i;
      tab.addEventListener('click',()=>select(i));
      tab.addEventListener('keydown',event=>{
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
        event.preventDefault();
        const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(i+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
        tabs[next].focus();select(next);
      });
    });
    select(0);
    return box;
  }
  const locations={
    overview:document.querySelector('#overview .ff7-container'),
    research:document.querySelector('#research .ff7-container'),
    adas:document.querySelector('#adas-design > .ff7-container'),
    voice:document.querySelector('#voice-design .ff7-container'),
    media:document.querySelector('#media-design .ff7-container'),
    related:document.querySelector('#adas-design')
  };
  Object.entries(locations).forEach(([group,parent])=>{
    const node=gallery(group); if (!parent||!node) return;
    if(group==='related'){const wrap=document.createElement('div');wrap.className='ff7-container';wrap.append(node);parent.append(wrap);}
    else parent.append(node);
  });

  const categoryNames={system:'系统状态',environment:'环境风险',collision:'碰撞预警',takeover:'驾驶接管',instrument:'完整仪表',cards:'功能卡片',reference:'补充设计'};
  const sceneDescriptions={
    '1:8863':'辅助驾驶功能已激活；可与未开启状态对照，观察主车、车道与提示区域。',
    '1:8864':'辅助驾驶功能未开启；可与激活状态对照，查看图形与信息层级。',
    '1:8842':'智能巡航辅助场景；画面呈现主车与前方车辆、车道的空间关系。',
    '1:8730':'车道居中保持场景；画面呈现主车与车道中心的关系。',
    '1:8731':'前方斑马线场景；路面标线作为可视化的环境信息进入画面。',
    '1:8732':'左转过程中左后方来车过近；对照主车转向与侧后方车辆的位置提示。',
    '1:8752':'左后方来车过近；查看侧后盲区车辆和风险提示的视觉位置。',
    '1:8784':'左转进入左车道；画面展示车辆转向及车道变化。',
    '1:8802':'右后方来车场景；查看主车右后侧的车辆感知表达。',
    '1:8822':'同一场景的另一版设计，用于对照右后方来车的不同视觉表达。',
    '1:8840':'后方来车场景；画面展示主车与后方交通参与者的空间关系。',
    '1:8799':'前方行人预警；查看行人位置与主车行进方向的视觉提示。',
    '1:8801':'前车距离过近；查看前车、主车与风险区域的关系。',
    '1:8841':'后方车辆过近警告；查看后方车辆和红色风险区域。',
    '1:8843':'前车距离近场景；与距离过近版本对照观察风险反馈强度。',
    '1:10013':'左后方来车过近的独立风险视觉组件。',
    '1:10039':'前车距离近的独立风险视觉组件。',
    '1:8800':'驾驶接管提醒场景；画面强调驾驶者重新关注车辆控制。',
    '1:9988':'特级警报提示组件，可与完整接管画面对照。',
    '1:9645':'完整 1920×720 仪表设计稿；画面展示高风险提示与驾驶注意力提醒。',
    '1:9767':'完整 1920×720 仪表设计稿；画面展示辅助驾驶激活状态。',
    '1:9849':'完整 1920×720 仪表设计稿；画面展示车道识别与驾驶操作提醒。',
    '1:9942':'完整 1920×720 仪表设计稿；画面展示辅助驾驶未开启状态。'
  };
  const explorer=document.createElement('div');
  explorer.className='ff7-explorer';
  explorer.id='ff7-adas-explorer';
  explorer.innerHTML=`<div class="ff7-source-heading"><div><span>ADAS SCENE LIBRARY / 45 ITEMS</span><h3>完整 ADAS 设计成果库</h3></div><p>45 项状态、场景与组件按系统状态、环境风险、碰撞预警、驾驶接管、完整仪表和功能卡片组织。网页切换只用于浏览静态设计，不代表量产车机动效。</p></div>
    <div class="ff7-explorer-cats" role="tablist" aria-label="ADAS 场景分类">${Object.entries(categoryNames).map(([key,label],i)=>`<button type="button" role="tab" aria-selected="${i===0}" tabindex="${i===0?0:-1}" data-category="${key}">${label}</button>`).join('')}</div>
    <div class="ff7-explorer-body"><div class="ff7-explorer-list" aria-label="场景列表"></div>
      <div class="ff7-explorer-panel" role="tabpanel" tabindex="0"><button type="button" class="ff7-explorer-image" data-zoom="" data-alt=""><img alt="" loading="lazy"><span>放大查看 ↗</span></button>
      <div class="ff7-explorer-caption"><span class="ff7-source-node"></span><h4></h4><p></p></div></div></div>
      <details class="ff7-adas-labels"><summary>查看全部 ADAS 场景标签</summary><div>${original.adasLabels.map(label=>'<span>'+esc(label.text)+'</span>').join('')}</div></details>`;
  document.querySelector('#adas-design > .ff7-container')?.append(explorer);
  const cats=[...explorer.querySelectorAll('.ff7-explorer-cats button')];
  const list=explorer.querySelector('.ff7-explorer-list');
  const view=explorer.querySelector('.ff7-explorer-panel');
  const viewImage=view.querySelector('img');
  let category='system';
  function selectScene(item) {
    list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===item.id)));
    fadeSwap(viewImage,item);
    view.querySelector('[data-zoom]').dataset.zoom=item.src;
    view.querySelector('[data-zoom]').dataset.alt=item.name;
    const items=original.adas.filter(entry=>entry.group===category);
    const position=Math.max(0,items.findIndex(entry=>entry.id===item.id));
    view.querySelector('.ff7-source-node').textContent=String(position+1).padStart(2,'0')+' / '+String(items.length).padStart(2,'0');
    view.querySelector('h4').textContent=item.name;
    view.querySelector('p').textContent=[item.description||sceneDescriptions[item.id]||'请放大查看状态、图形与提示细节。',publicNote(item.note)].filter(Boolean).join(' ');
  }
  function selectCategory(key) {
    category=key;
    cats.forEach(b=>{const active=b.dataset.category===key;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;});
    const items=original.adas.filter(item=>item.group===key);
    list.innerHTML=items.map((item,index)=>`<button type="button" data-id="${item.id}" aria-pressed="${index===0}"><span>${esc(item.name)}</span><small>${String(index+1).padStart(2,'0')} / ${String(items.length).padStart(2,'0')}</small></button>`).join('');
    list.scrollLeft=0;list.scrollTop=0;
    list.querySelectorAll('button').forEach((button,index)=>button.addEventListener('click',()=>selectScene(items[index])));
    selectScene(items[0]);
  }
  cats.forEach((button,index)=>{
    button.addEventListener('click',()=>selectCategory(button.dataset.category));
    button.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      event.preventDefault();
      const next=event.key==='Home'?0:event.key==='End'?cats.length-1:(index+(event.key==='ArrowRight'?1:-1)+cats.length)%cats.length;
      cats[next].focus();selectCategory(cats[next].dataset.category);
    });
  });
  selectCategory(category);

  const voiceExamples=[
    {name:'导航',skills:['我要去公司','我要去好特卖']},
    {name:'天气',skills:['明天的天气']},
    {name:'音乐与影音',skills:['我要听童年','我要听好日子','打开我的收藏','播放今日视频']},
    {name:'车控',skills:['调高空调温度']},
    {name:'车辆信息',skills:['胎压是多少']}
  ];
  const voiceDemo=document.createElement('div');
  voiceDemo.className='ff7-voice-demo';
  voiceDemo.innerHTML=`<div class="ff7-source-heading"><div><span>VOICE / TASK EXPLORER</span><h3>按分类查看技能与设置</h3></div><p>分类、切换和展开用于网页浏览；示例指令和界面内容均来自项目设计。</p></div>
    <div class="ff7-voice-demo-grid"><div class="ff7-voice-demo-controls"><div role="tablist" aria-label="语音技能分类">${voiceExamples.map((item,i)=>`<button type="button" role="tab" aria-selected="${i===0}" tabindex="${i===0?0:-1}" data-index="${i}">${item.name}</button>`).join('')}</div>
    <div class="ff7-voice-skills" aria-label="语音技能卡片"></div>
    <div class="ff7-voice-example" aria-live="polite"><small>技能示例 / 点击卡片切换</small><strong>“我要去公司”</strong><p>分类与技能卡片保持同一阅读上下文</p></div>
    <details class="ff7-voice-settings"><summary>展开语音设置页面 ↗</summary><div><p>唤醒词 · 自定义应答语 · 语音唤醒开关 · 免提唤醒开关 · 可唤醒位置设置</p><button type="button" data-zoom="/projects/f7/assets/original-frames/portfolio-1-6458.jpg" data-alt="语音设置完整展板"><img src="/projects/f7/assets/original-frames/portfolio-1-6458.jpg" alt="语音设置：唤醒词、自定义应答语与可唤醒位置" width="1920" height="1080" loading="lazy">放大完整设置 ↗</button></div></details></div>
    <button type="button" class="ff7-voice-demo-image" data-zoom="/projects/f7/assets/original-frames/portfolio-1-6242.jpg" data-alt="技能库层级设计与新旧版界面"><img src="/projects/f7/assets/original-frames/portfolio-1-6242.jpg" alt="技能库层级设计与新旧版界面" width="1920" height="1080" loading="lazy"><span>查看技能库完整设计 ↗</span></button></div>`;
  document.querySelector('#voice-design .ff7-settings')?.before(voiceDemo);
  const voiceTabs=[...voiceDemo.querySelectorAll('[role="tab"]')];
  const skillList=voiceDemo.querySelector('.ff7-voice-skills');
  function selectSkill(index){
    const skills=voiceExamples[voiceTabs.findIndex(tab=>tab.getAttribute('aria-selected')==='true')].skills;
    skillList.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    voiceDemo.querySelector('.ff7-voice-example strong').textContent='“'+skills[index]+'”';
  }
  function selectVoiceExample(index){
    voiceTabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});
    skillList.innerHTML=voiceExamples[index].skills.map((skill,i)=>`<button type="button" aria-pressed="${i===0}">${esc(skill)}</button>`).join('');
    skillList.querySelectorAll('button').forEach((button,i)=>button.addEventListener('click',()=>selectSkill(i)));
    selectSkill(0);
  }
  voiceTabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>selectVoiceExample(i));
    tab.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      event.preventDefault();
      const next=event.key==='Home'?0:event.key==='End'?voiceTabs.length-1:(i+(event.key==='ArrowRight'?1:-1)+voiceTabs.length)%voiceTabs.length;
      voiceTabs[next].focus();selectVoiceExample(next);
    });
  });
  selectVoiceExample(0);

  const mediaSlides=[
    ['视觉与图标规范','1:5362'],['内容卡片','1:5554'],['音乐界面','1:5664'],
    ['会员旧新对比','1:7042'],['会员最终页面','1:7143']
  ];
  const mediaSwitcher=document.createElement('div');
  mediaSwitcher.className='ff7-media-switcher';
  mediaSwitcher.innerHTML=`<div class="ff7-source-heading"><div><span>MEDIA / DESIGN STATES</span><h3>视觉状态与方案对照</h3></div><p>点击切换图标、内容、播放与会员页面；切换效果仅用于网页浏览。</p></div>
    <div class="ff7-media-tabs" role="tablist" aria-label="影音设计状态">${mediaSlides.map(([name],i)=>`<button type="button" role="tab" aria-selected="${i===0}" tabindex="${i===0?0:-1}" data-index="${i}">${name}</button>`).join('')}</div>
    <div class="ff7-media-stage" role="tabpanel" tabindex="0"><button type="button" data-zoom="" data-alt=""><img alt="" width="1920" height="1080" loading="lazy"><span>放大设计 ↗</span></button><div><h4></h4><p></p></div></div>`;
  document.querySelector('#media-design .ff7-member')?.before(mediaSwitcher);
  const mediaTabs=[...mediaSwitcher.querySelectorAll('[role="tab"]')];
  function selectMedia(i){
    const [name,id]=mediaSlides[i],item=original.portfolio.find(x=>x.id===id);
    mediaTabs.forEach((tab,j)=>{tab.setAttribute('aria-selected',String(i===j));tab.tabIndex=i===j?0:-1;});
    const img=mediaSwitcher.querySelector('.ff7-media-stage img');
    fadeSwap(img,item);
    mediaSwitcher.querySelector('[data-zoom]').dataset.zoom=item.src;
    mediaSwitcher.querySelector('[data-zoom]').dataset.alt=name;
    mediaSwitcher.querySelector('h4').textContent=name;
    mediaSwitcher.querySelector('.ff7-media-stage p').textContent='点击图片可放大查看完整界面与视觉细节。';
  }
  mediaTabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>selectMedia(i));
    tab.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      event.preventDefault();
      const next=event.key==='Home'?0:event.key==='End'?mediaTabs.length-1:(i+(event.key==='ArrowRight'?1:-1)+mediaTabs.length)%mediaTabs.length;
      mediaTabs[next].focus();selectMedia(next);
    });
  });
  selectMedia(0);

  const chapterLinks=[...document.querySelectorAll('.ff7-chapter-list a[href^="#"]')];
  const sections=chapterLinks.map(link=>document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
      if(!visible)return;
      chapterLinks.forEach(link=>{const active=link.getAttribute('href')==='#'+visible.target.id;link.classList.toggle('is-current',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
    },{rootMargin:'-120px 0px -55% 0px',threshold:[0,.15,.35]});
    sections.forEach(section=>observer.observe(section));
    if(!reduceMotion.matches){
      const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');reveal.unobserve(entry.target);}}),{threshold:.05});
      document.querySelectorAll('.ff7-source-gallery,.ff7-explorer,.ff7-voice-demo,.ff7-media-switcher').forEach(node=>{node.classList.add('ff7-reveal');reveal.observe(node);});
    }
  }
})();
