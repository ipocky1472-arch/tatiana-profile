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
    research:document.querySelector('#research .ff7-container'),
    adas:document.querySelector('#adas-design > .ff7-container'),
    voice:document.querySelector('#voice-design .ff7-container'),
    media:document.querySelector('#media-design .ff7-container'),
    related:document.querySelector('#adas-design')
  };
  Object.entries(locations).forEach(([group,parent])=>{
    const node=gallery(group); if (!parent||!node) return;
    if(group==='related'){const wrap=document.createElement('div');wrap.className='ff7-container';wrap.append(node);parent.append(wrap);}
    else if(group==='adas'){
      const wrap=document.createElement('details');wrap.className='ff7-v2-archive';
      wrap.innerHTML='<summary>展开八组 ADAS 设计过程与方案探索</summary>';
      wrap.append(node);parent.append(wrap);
    }
    else parent.append(node);
  });

  const categoryNames={system:'系统运行状态',environment:'驾驶情境',collision:'碰撞预警',takeover:'方向盘与注意提醒',instrument:'完整仪表',functions:'辅助驾驶功能',cards:'功能组件',reference:'补充设计'};
  const publicSceneNames={
    '1:8730':'前方无车','1:8731':'前方碰撞预警','1:8732':'二级侧后方盲区预警',
    '1:8752':'二级侧后盲区碰撞预警','1:8784':'变道辅助','1:8799':'行人碰撞预警',
    '1:8800':'握住方向盘提示图形','1:8801':'自动刹车','1:8802':'一级侧后方盲区预警',
    '1:8822':'一级侧后盲区碰撞预警','1:8840':'一级后方碰撞预警','1:8841':'二级后方碰撞预警',
    '1:8842':'自动巡航辅助 · 跟车 3 档','1:8843':'自动巡航辅助 · 跟车 2 档',
    '1:8863':'激活状态','1:8864':'未激活状态','1:9988':'高强度提醒背景',
    '1:10038':'保持注意并手握方向盘','1:9645':'方向盘操作提醒仪表',
    '1:9767':'辅助驾驶激活仪表','1:9849':'导航中的方向盘操作提醒仪表','1:9942':'辅助驾驶关闭仪表',
    '1:9985':'感知信息与影音区域','1:9986':'影音主视图布局 A','1:9987':'影音主视图布局 B',
    '1:9989':'方向盘提醒图标与提示文字','1:10015':'方向盘提醒图标局部',
    '1:10041':'方向盘与提示文案局部','1:10014':'警示提示背景组件',
    '1:10040':'暖色提示背景组件','1:9051':'补充视觉参考（非 ADAS 场景）'
  };
  const sceneName=item=>publicSceneNames[item.id]||item.name;
  const functionSceneIds=new Set(['1:8842','1:8843','1:8730']);
  const groupFor=item=>functionSceneIds.has(item.id)?'functions':item.group;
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
    '1:8800':'方向盘操作提醒图形；提醒驾驶者操作方向盘并保持注意，不表示辅助驾驶退出。',
    '1:9988':'高强度提醒背景组件，用于承载需要立即关注的提示信息。',
    '1:9645':'完整 1920×720 仪表设计稿；画面展示高风险提示与驾驶注意力提醒。',
    '1:9767':'完整 1920×720 仪表设计稿；画面展示辅助驾驶激活状态。',
    '1:9849':'完整 1920×720 仪表设计稿；画面展示车道识别与驾驶操作提醒。',
    '1:9942':'完整 1920×720 仪表设计稿；画面展示辅助驾驶未开启状态。'
  };
  const explorer=document.createElement('div');
  explorer.className='ff7-explorer';
  explorer.id='ff7-adas-explorer';
  explorer.innerHTML=`<div class="ff7-source-heading"><div><span>ADAS / COMPLETE DESIGN LIBRARY</span><h3>完整 ADAS 设计成果库</h3></div><p>全部状态、驾驶情境、预警、方向盘与注意提醒、完整仪表、辅助驾驶功能与组件按实际信息维度组织。网页切换只用于浏览静态设计，不代表量产车机动效。</p></div>
    <div class="ff7-explorer-cats" role="tablist" aria-label="ADAS 场景分类">${Object.entries(categoryNames).map(([key,label],i)=>`<button type="button" role="tab" aria-selected="${i===0}" tabindex="${i===0?0:-1}" data-category="${key}">${label}</button>`).join('')}</div>
    <div class="ff7-explorer-body"><div class="ff7-explorer-list" aria-label="场景列表"></div>
      <div class="ff7-explorer-panel" role="tabpanel" tabindex="0"><button type="button" class="ff7-explorer-image" data-zoom="" data-alt=""><img alt="" loading="lazy"><span>放大查看 ↗</span></button>
      <div class="ff7-explorer-caption"><span class="ff7-source-node"></span><h4></h4><p></p></div></div></div>
      <details class="ff7-adas-labels"><summary>查看全部 ADAS 场景标签</summary><div>${original.adasLabels.map(label=>'<span>'+esc(label.text)+'</span>').join('')}</div></details>`;
  const explorerWrap=document.createElement('details');
  explorerWrap.className='ff7-v2-archive';
  explorerWrap.innerHTML='<summary>展开完整 ADAS 设计成果库（45 项）</summary>';
  explorerWrap.append(explorer);
  document.querySelector('#adas-design > .ff7-container')?.append(explorerWrap);
  const cats=[...explorer.querySelectorAll('.ff7-explorer-cats button')];
  const list=explorer.querySelector('.ff7-explorer-list');
  const view=explorer.querySelector('.ff7-explorer-panel');
  const viewImage=view.querySelector('img');
  let category='system';
  function selectScene(item) {
    list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===item.id)));
    fadeSwap(viewImage,item);
    view.querySelector('[data-zoom]').dataset.zoom=item.src;
    view.querySelector('[data-zoom]').dataset.alt=sceneName(item);
    const items=original.adas.filter(entry=>groupFor(entry)===category);
    const position=Math.max(0,items.findIndex(entry=>entry.id===item.id));
    view.querySelector('.ff7-source-node').textContent=String(position+1).padStart(2,'0')+' / '+String(items.length).padStart(2,'0');
    view.querySelector('h4').textContent=sceneName(item);
    view.querySelector('p').textContent=[item.description||sceneDescriptions[item.id]||'请放大查看状态、图形与提示细节。',publicNote(item.note)].filter(Boolean).join(' ');
  }
  function selectCategory(key) {
    category=key;
    cats.forEach(b=>{const active=b.dataset.category===key;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;});
    const items=original.adas.filter(item=>groupFor(item)===key);
    list.innerHTML=items.map((item,index)=>`<button type="button" data-id="${item.id}" aria-pressed="${index===0}"><span>${esc(sceneName(item))}</span><small>${String(index+1).padStart(2,'0')} / ${String(items.length).padStart(2,'0')}</small></button>`).join('');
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
    {name:'地图导航',skills:[{label:'我要去公司',result:'导航指令归入同一分类，当前分类与选中卡片保持可见。'},{label:'我要去好特卖',result:'地点指令集中在导航分类内。'}]},
    {name:'多媒体',skills:[{label:'我要听童年',result:'音乐示例以独立卡片呈现，类别和技能名称在同一视野内可见。'},{label:'我要听好日子',result:'先定位多媒体分类，再在当前视野读取技能卡片。'},{label:'打开我的收藏',result:'收藏入口与音乐示例保持同一内容上下文。'},{label:'播放今日视频',result:'视频与音乐在同一类别内由不同卡片区分。'}]},
    {name:'车控车设',skills:[{label:'调高空调温度',result:'车控指令与内容技能分开组织，避免任务混排。'}]},
    {name:'语音技能',skills:[{label:'明天的天气',result:'天气示例由图形与短句共同表达。'},{label:'胎压是多少',result:'车辆查询以可识别的技能名称呈现。'}]}
  ];
  const voiceSettings=[
    {label:'语音伙伴与声音',type:'voice',result:'声音卡片用画面和使用状态区分可选方案。'},
    {label:'自定义唤醒词',type:'wake',result:'默认唤醒词与自定义入口在同一设置区域中呈现。'},
    {label:'自定义应答语',type:'response',result:'应答内容与当前选择同时显示，避免设置后失去反馈。'},
    {label:'语音唤醒',type:'toggle',result:'开关状态直接显示在对应设置项旁。'},
    {label:'免提唤醒',type:'toggle',result:'开关状态直接显示在对应设置项旁。'},
    {label:'延时聆听',type:'listen',result:'0、15、30、60 秒以分段按钮呈现，当前时长始终可见。'},
    {label:'多音区设置',type:'zones',result:'四个座席的唤醒权限分别选择，并与车内方位对应。'}
  ];
  const voiceDemo=document.createElement('div');
  voiceDemo.className='ff7-voice-demo';
  voiceDemo.innerHTML=`<div class="ff7-source-heading"><div><span>INTERACTIVE PROTOTYPE / 交互设计演示</span><h3>在分类与设置中保持当前位置</h3></div><p>在右侧车机界面内选择类别、技能和设置项，观察入口组织与选中反馈。</p></div>
    <ol class="ff7-voice-task-steps" aria-label="语音任务步骤"><li class="is-active"><span>01</span>进入技能库</li><li><span>02</span>选择分类</li><li><span>03</span>选择技能</li><li><span>04</span>查看技能说明</li></ol>
    <div class="ff7-voice-mode" aria-label="演示内容"><button type="button" aria-pressed="true" data-mode="skills">技能查找</button><button type="button" aria-pressed="false" data-mode="settings">个性化设置</button></div>
    <div class="ff7-voice-demo-grid"><aside class="ff7-voice-demo-guide" aria-live="polite"><span>CURRENT TASK</span><strong>进入技能库</strong><p>从车机界面开始操作。进入后，分类、技能与当前位置保持在同一界面。</p></aside><div class="ff7-voice-demo-stage"><div class="ff7-voice-product" aria-live="polite"></div><div class="ff7-voice-reference"><span>完整设计探索</span><button type="button" data-zoom="/projects/f7/assets/original-frames/portfolio-1-6242.jpg" data-alt="技能库信息架构与完整界面设计">技能库展板 ↗</button><button type="button" data-zoom="/projects/f7/assets/original-frames/portfolio-1-6458.jpg" data-alt="唤醒词、自定义应答与多音区设置设计">设置展板 ↗</button></div></div></div>`;
  document.querySelector('#voice-design .ff7-voice-card-story')?.before(voiceDemo);
  const modeButtons=[...voiceDemo.querySelectorAll('.ff7-voice-mode button')];
  const taskSteps=[...voiceDemo.querySelectorAll('.ff7-voice-task-steps li')];
  const voiceProduct=voiceDemo.querySelector('.ff7-voice-product');
  const guideTitle=voiceDemo.querySelector('.ff7-voice-demo-guide strong');
  const guideText=voiceDemo.querySelector('.ff7-voice-demo-guide p');
  let activeVoiceCategory=0;
  const skillStepLabels=['进入技能库','选择分类','选择技能','查看技能说明'];
  const settingStepLabels=['进入语音设置','选择设置项','调整当前状态','确认设置反馈'];
  function markSteps(last){taskSteps.forEach((step,i)=>step.classList.toggle('is-active',i<=last));}
  function setStepLabels(labels){taskSteps.forEach((step,i)=>{step.innerHTML=`<span>${String(i+1).padStart(2,'0')}</span>${labels[i]}`;});}
  function updateGuide(title,text){guideTitle.textContent=title;guideText.textContent=text;}
  function skillNav(){return `<nav class="ff7-voice-product-nav" aria-label="技能分类">${voiceExamples.map((item,i)=>`<button type="button" data-voice-category="${i}" aria-pressed="${i===activeVoiceCategory}">${esc(item.name)}</button>`).join('')}</nav>`;}
  function wireSkillNav(){voiceProduct.querySelectorAll('[data-voice-category]').forEach(button=>button.addEventListener('click',()=>renderCategoryStage(Number(button.dataset.voiceCategory))));}
  function renderVoiceIntro(){
    voiceProduct.innerHTML=`<div class="ff7-voice-product-top"><span>技能库</span><b>任务起点</b></div><div class="ff7-voice-product-content is-intro"><div class="ff7-voice-intro-copy"><small>语音技能查找</small><h4>进入技能库</h4><p>先确定分类，再读取该分类下的技能卡片。</p><button type="button" class="ff7-voice-enter">进入技能库</button></div><img class="ff7-voice-asset" src="/projects/f7/assets/voice-v22/skills-after-cards.png" alt="项目设计的语音技能卡片，包含音乐、天气、收藏与视频示例"></div>`;
    voiceProduct.querySelector('.ff7-voice-enter')?.addEventListener('click',renderLibraryHome);
    updateGuide('进入技能库','所有具体选择都在右侧车机界面内完成。');markSteps(0);
  }
  function renderLibraryHome(){
    voiceProduct.innerHTML=`<div class="ff7-voice-product-top"><span>技能库</span><b>请选择分类</b></div><div class="ff7-voice-product-body">${skillNav()}<div class="ff7-voice-product-content"><small>步骤 02</small><h4>选择功能分类</h4><p>选择左侧类别后，右侧呈现对应的技能内容。</p><img class="ff7-voice-asset ff7-voice-asset-inline" src="/projects/f7/assets/original/voice-card-b.png" alt="语音技能卡片设计细节"></div></div>`;
    wireSkillNav();updateGuide('选择功能分类','在车机左侧选择地图导航、多媒体、车控车设或语音技能。');markSteps(1);
  }
  function renderCategoryStage(index){
    activeVoiceCategory=index;
    const category=voiceExamples[index];
    voiceProduct.innerHTML=`<div class="ff7-voice-product-top"><span>技能库</span><b>当前分类 · ${esc(category.name)}</b></div><div class="ff7-voice-product-body">${skillNav()}<div class="ff7-voice-product-content"><small>步骤 03</small><h4>选择技能卡片</h4><img class="ff7-voice-asset ff7-voice-asset-inline" src="/projects/f7/assets/original/voice-card-b.png" alt="语音技能卡片设计示例"><div class="ff7-voice-product-skills">${category.skills.map((skill,i)=>`<button type="button" data-voice-skill="${i}"><span>技能卡片</span>${esc(skill.label)}</button>`).join('')}</div></div></div>`;
    wireSkillNav();voiceProduct.querySelectorAll('[data-voice-skill]').forEach(button=>button.addEventListener('click',()=>renderSkillStage(Number(button.dataset.voiceSkill))));
    updateGuide('选择一张技能卡片',`${category.name}已选中，技能卡片与当前分类同时可见。`);markSteps(2);
  }
  function renderSkillStage(skillIndex){
    const category=voiceExamples[activeVoiceCategory],skill=category.skills[skillIndex];
    voiceProduct.innerHTML=`<div class="ff7-voice-product-top"><span>技能库</span><b>${esc(category.name)} / ${esc(skill.label)}</b></div><div class="ff7-voice-product-body">${skillNav()}<div class="ff7-voice-product-content"><button type="button" class="ff7-voice-back">← 返回${esc(category.name)}</button><small>已选技能</small><h4>“${esc(skill.label)}”</h4><div class="ff7-voice-product-card"><p>当前技能位于${esc(category.name)}分类。可查看这张卡片的组织方式。</p><button type="button" class="ff7-voice-action">查看技能说明</button></div></div></div>`;
    wireSkillNav();voiceProduct.querySelector('.ff7-voice-back')?.addEventListener('click',()=>renderCategoryStage(activeVoiceCategory));
    voiceProduct.querySelector('.ff7-voice-action')?.addEventListener('click',()=>renderSkillDetail(skillIndex));
    updateGuide('确认当前技能',`已在${category.name}分类中选择“${skill.label}”，可查看对应的设计说明。`);markSteps(2);
  }
  function renderSkillDetail(skillIndex){
    const category=voiceExamples[activeVoiceCategory],skill=category.skills[skillIndex];
    voiceProduct.innerHTML=`<div class="ff7-voice-product-top"><span>技能库 / 卡片说明</span><b>${esc(category.name)}</b></div><div class="ff7-voice-skill-detail"><button type="button" class="ff7-voice-back">← 返回技能卡片</button><div><small>${esc(category.name)} / ${esc(skill.label)}</small><h4>“${esc(skill.label)}”</h4><p>${esc(skill.result)}</p><img src="/projects/f7/assets/voice-v22/skills-after-cards.png" alt="智能语音技能卡片设计示例" loading="lazy"></div></div>`;
    voiceProduct.querySelector('.ff7-voice-back')?.addEventListener('click',()=>renderSkillStage(skillIndex));
    updateGuide('技能设计说明',skill.result);markSteps(3);
  }
  function settingControl(item){
    if(item.type==='voice')return `<div class="ff7-setting-segments" aria-label="声音选择"><button type="button" data-demo-option aria-pressed="true">女声</button><button type="button" data-demo-option aria-pressed="false">男声</button></div>`;
    if(item.type==='wake')return `<div class="ff7-setting-segments" aria-label="唤醒词选择"><button type="button" data-demo-option aria-pressed="true">你好，飞凡</button><button type="button" data-demo-option aria-pressed="false">小凡同学</button></div>`;
    if(item.type==='response')return `<div class="ff7-setting-field"><span>自定义应答语</span><strong>编辑当前应答</strong><button type="button" data-demo-option aria-pressed="false">选择编辑</button></div>`;
    if(item.type==='toggle')return `<div class="ff7-setting-field"><span>${esc(item.label)}</span><strong>当前状态</strong><button type="button" data-demo-option aria-pressed="true">已开启</button></div>`;
    if(item.type==='listen')return `<div class="ff7-setting-segments" aria-label="延时聆听选择"><button type="button" data-demo-option aria-pressed="false">0s</button><button type="button" data-demo-option aria-pressed="true">15s</button><button type="button" data-demo-option aria-pressed="false">30s</button><button type="button" data-demo-option aria-pressed="false">60s</button></div>`;
    return `<div class="ff7-setting-zones" data-multi aria-label="可唤醒音区"><button type="button" data-demo-option aria-pressed="true">主驾</button><button type="button" data-demo-option aria-pressed="true">副驾</button><button type="button" data-demo-option aria-pressed="false">主驾后排</button><button type="button" data-demo-option aria-pressed="false">副驾后排</button></div>`;
  }
  function wireDemoOptions(item){voiceProduct.querySelectorAll('[data-demo-option]').forEach(button=>button.addEventListener('click',()=>{const multi=button.closest('[data-multi]');if(multi)button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));else if(button.closest('.ff7-setting-segments'))button.parentElement.querySelectorAll('[data-demo-option]').forEach(entry=>entry.setAttribute('aria-pressed',String(entry===button)));else{const active=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(active));button.textContent=item.type==='toggle'?(active?'已开启':'已关闭'):(active?'正在编辑':'选择编辑');}updateGuide('设置反馈已更新',item.result);markSteps(3);}));}
  function renderSettingsIntro(){voiceProduct.innerHTML=`<div class="ff7-voice-product-top"><span>语音设置</span><b>任务起点</b></div><div class="ff7-voice-product-content is-intro"><small>个性化设置</small><h4>进入语音设置</h4><p>声音、唤醒、聆听与音区按配置任务分组。</p><button type="button" class="ff7-voice-enter">进入语音设置</button></div>`;voiceProduct.querySelector('.ff7-voice-enter')?.addEventListener('click',renderSettingsHome);updateGuide('进入语音设置','在车机界面中选择声音、唤醒、聆听或多音区设置。');markSteps(0);}
  function renderSettingsHome(){voiceProduct.innerHTML=`<div class="ff7-voice-product-top"><span>语音设置</span><b>选择设置项</b></div><div class="ff7-voice-product-body"><nav class="ff7-voice-product-nav" aria-label="个性化设置">${voiceSettings.map((item,i)=>`<button type="button" data-voice-setting="${i}" aria-pressed="false">${esc(item.label)}</button>`).join('')}</nav><div class="ff7-voice-product-content"><small>步骤 02</small><h4>选择一项设置</h4><p>声音、唤醒、聆听与音区分别成组。</p></div></div>`;voiceProduct.querySelectorAll('[data-voice-setting]').forEach(button=>button.addEventListener('click',()=>renderSettingStage(Number(button.dataset.voiceSetting))));updateGuide('选择设置项','在车机界面选择声音、唤醒、聆听或多音区设置。');markSteps(1);}
  function renderSettingStage(index){const item=voiceSettings[index];voiceProduct.innerHTML=`<div class="ff7-voice-product-top"><span>语音设置</span><b>${esc(item.label)}</b></div><div class="ff7-voice-setting-stage"><div><button type="button" class="ff7-voice-back">← 返回设置首页</button><small>当前设置</small><h4>${esc(item.label)}</h4><p>${esc(item.result)}</p></div>${settingControl(item)}</div>`;voiceProduct.querySelector('.ff7-voice-back')?.addEventListener('click',renderSettingsHome);wireDemoOptions(item);updateGuide('调整当前状态',`正在设置“${item.label}”，选中状态会在当前界面中直接反馈。`);markSteps(2);}
  renderVoiceIntro();
  modeButtons.forEach(button=>button.addEventListener('click',()=>{
    const settings=button.dataset.mode==='settings';
    modeButtons.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    if(settings){setStepLabels(settingStepLabels);renderSettingsIntro();}
    else{setStepLabels(skillStepLabels);renderVoiceIntro();}
  }));

  const mediaSlides=[
    ['视觉与图标规范','1:5362','扁平大圆角图形连接功能语义与音乐内容，统一同一模块的图形语言。'],
    ['内容卡片','1:5554','底色、描边、渐变与轻量纹理共同建立内容层级，卡片之间保持一致质感。'],
    ['音乐界面','1:5664','播放信息、控制区与内容入口共享明确的阅读顺序，保留音乐内容的视觉焦点。'],
    ['会员旧新对比','1:7042','对照会员等级、成长值、账号与权益在改版前后的信息关系。'],
    ['会员最终页面','1:7143','最终方案用统一图标与轻量卡片区分层级，同时保留账号与权益的关联。']
  ];
  const mediaSwitcher=document.createElement('div');
  mediaSwitcher.className='ff7-media-switcher';
  mediaSwitcher.innerHTML=`<div class="ff7-source-heading"><div><span>MEDIA / DESIGN STATES</span><h3>视觉状态与方案对照</h3></div><p>点击切换图标、内容、播放与会员页面；切换效果仅用于网页浏览。</p></div>
    <div class="ff7-media-tabs" role="tablist" aria-label="影音设计状态">${mediaSlides.map(([name],i)=>`<button type="button" role="tab" aria-selected="${i===0}" tabindex="${i===0?0:-1}" data-index="${i}">${name}</button>`).join('')}</div>
    <div class="ff7-media-stage" role="tabpanel" tabindex="0"><button type="button" data-zoom="" data-alt=""><img alt="" width="1920" height="1080" loading="lazy"><span>放大设计 ↗</span></button><div><h4></h4><p></p></div></div>`;
  document.querySelector('#media-design .ff7-member')?.before(mediaSwitcher);
  const mediaTabs=[...mediaSwitcher.querySelectorAll('[role="tab"]')];
  function selectMedia(i){
    const [name,id,description]=mediaSlides[i],item=original.portfolio.find(x=>x.id===id);
    mediaTabs.forEach((tab,j)=>{tab.setAttribute('aria-selected',String(i===j));tab.tabIndex=i===j?0:-1;});
    const img=mediaSwitcher.querySelector('.ff7-media-stage img');
    fadeSwap(img,item);
    mediaSwitcher.querySelector('[data-zoom]').dataset.zoom=item.src;
    mediaSwitcher.querySelector('[data-zoom]').dataset.alt=name;
    mediaSwitcher.querySelector('h4').textContent=name;
    mediaSwitcher.querySelector('.ff7-media-stage p').textContent=description;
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

  const reflectionAdas=document.querySelector('.ff7-reflection-grid article:first-child p');
  if(reflectionAdas)reflectionAdas.textContent='未开启与已激活说明系统是否工作；驾驶风险与方向盘操作提醒则分别回应道路风险和驾驶员注意。只有分开定义，才能在同一仪表中准确组合。';

  const chapterLinks=[...document.querySelectorAll('.ff7-chapter-list a[href^="#"]')];
  const chapterList=document.querySelector('.ff7-chapter-list');
  const sections=chapterLinks.map(link=>document.querySelector(link.getAttribute('href'))).filter(Boolean);
  let currentChapter='';
  function activateChapter(id){
    if(!id||id===currentChapter)return;
    currentChapter=id;
    chapterLinks.forEach(link=>{const active=link.hash==='#'+id;link.classList.toggle('is-current',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
    const current=chapterLinks.find(link=>link.hash==='#'+id);
    if(current&&chapterList&&chapterList.scrollWidth>chapterList.clientWidth){
      const left=current.offsetLeft-chapterList.offsetLeft-(chapterList.clientWidth-current.offsetWidth)/2;
      chapterList.scrollTo({left,behavior:reduceMotion.matches?'auto':'smooth'});
    }
  }
  let chapterFrame=0;
  function updateChapterOnScroll(){
    if(chapterFrame)return;
    chapterFrame=requestAnimationFrame(()=>{
      chapterFrame=0;
      const threshold=window.innerHeight*.42;
      const active=[...sections].reverse().find(section=>section.getBoundingClientRect().top<=threshold)||sections[0];
      activateChapter(active?.id);
    });
  }
  window.addEventListener('scroll',updateChapterOnScroll,{passive:true});
  window.addEventListener('resize',updateChapterOnScroll,{passive:true});
  chapterLinks.forEach(link=>link.addEventListener('click',()=>activateChapter(link.hash.slice(1))));
  updateChapterOnScroll();
  const portfolioHeader=document.getElementById('portfolio-header');
  if(portfolioHeader){
    const syncMenu=()=>document.body.classList.toggle('ff7-menu-open',portfolioHeader.classList.contains('is-open'));
    new MutationObserver(syncMenu).observe(portfolioHeader,{attributes:true,attributeFilter:['class']});
    syncMenu();
  }
  if ('IntersectionObserver' in window) {
    if(!reduceMotion.matches){
      const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');reveal.unobserve(entry.target);}}),{threshold:.05});
      document.querySelectorAll('.ff7-source-gallery,.ff7-explorer,.ff7-voice-demo,.ff7-media-switcher').forEach(node=>{node.classList.add('ff7-reveal');reveal.observe(node);});
    }
  }
})();
