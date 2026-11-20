(function(){
  const phone=document.querySelector('[data-breathing-prototype]');
  if(!phone)return;

  const phases=[
    {key:'inhale',label:'吸气',en:'Inhale',duration:4,instruction:'通过鼻腔缓慢吸气，让圆环平稳扩大。'},
    {key:'hold',label:'屏息',en:'Hold',duration:7,instruction:'保持呼吸，让圆环维持当前尺寸。'},
    {key:'exhale',label:'呼气',en:'Exhale',duration:8,instruction:'通过嘴部缓慢呼气，让圆环逐渐缩小。'}
  ];
  const cycleDuration=phases.reduce((sum,item)=>sum+item.duration,0);
  const roundCount=4;
  const total=cycleDuration*roundCount;
  const ring=phone.querySelector('.breath-ring');
  const count=phone.querySelector('[data-breath-count]');
  const label=phone.querySelector('[data-breath-label]');
  const instruction=phone.querySelector('[data-breath-instruction]');
  const time=phone.querySelector('[data-breath-time]');
  const progress=phone.querySelector('.course-progress');
  const phoneControls=phone.querySelector('[data-phone-controls]');
  const phoneHow=phone.querySelector('[data-phone-how]');
  const phoneToggle=phone.querySelector('[data-breath-toggle]');
  const startButton=phone.querySelector('[data-breath-start]');
  const stageItems=[...phone.querySelectorAll('[data-phase]')];
  const externalToggle=document.querySelector('[data-external-toggle]');
  const externalRestart=document.querySelector('[data-breath-restart]');
  const demoActions=document.querySelector('[data-demo-actions]');
  const externalLabel=document.querySelector('[data-demo-phase]');
  const externalCopy=document.querySelector('[data-demo-copy]');
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mode='idle';
  let elapsed=0;
  let startedAt=0;
  let frame=0;

  function phaseAt(value){
    if(value>=total)return{key:'complete',label:'完成',en:'Complete',duration:0,local:0,index:-1,round:roundCount,instruction:'四轮呼吸已完成。'};
    const round=Math.floor(value/cycleDuration)+1;
    const cycle=value%cycleDuration;
    let offset=0;
    for(let index=0;index<phases.length;index+=1){
      const phase=phases[index];
      if(cycle<offset+phase.duration)return{...phase,local:cycle-offset,index,round};
      offset+=phase.duration;
    }
    return{...phases[0],local:0,index:0,round};
  }

  function ease(value){
    const normalized=Math.max(0,Math.min(1,value));
    return .5-Math.cos(Math.PI*normalized)/2;
  }

  function formatClock(value){
    const seconds=Math.max(0,Math.min(total,Math.floor(value)));
    const minutes=Math.floor(seconds/60);
    const remainder=seconds%60;
    return`${String(minutes).padStart(2,'0')}:${String(remainder).padStart(2,'0')}`;
  }

  function setIdleView(){
    ring.classList.add('is-idle');
    ring.classList.remove('is-complete');
    ring.disabled=false;
    label.textContent='START';
    count.textContent='';
    count.setAttribute('aria-hidden','true');
    instruction.textContent='';
    phoneHow.hidden=false;
    phoneControls.hidden=true;
    stageItems.forEach((item,index)=>item.classList.toggle('is-active',index===0));
  }

  function setActiveView(phase){
    ring.classList.remove('is-idle','is-complete');
    ring.disabled=true;
    label.textContent=phase.en;
    count.textContent=String(Math.max(1,Math.ceil(phase.duration-phase.local)));
    count.removeAttribute('aria-hidden');
    instruction.textContent=phase.instruction;
    phoneHow.hidden=true;
    phoneControls.hidden=false;
    phoneToggle.textContent=mode==='paused'?'Resume':'Pause';
    phoneToggle.setAttribute('aria-label',mode==='paused'?'继续呼吸课程':'暂停呼吸课程');
    stageItems.forEach((item,index)=>item.classList.toggle('is-active',index===phase.index));
  }

  function setCompleteView(){
    ring.classList.remove('is-idle');
    ring.classList.add('is-complete');
    ring.disabled=true;
    label.textContent='Complete';
    count.textContent='01:16';
    count.removeAttribute('aria-hidden');
    instruction.textContent='Course completed';
    phoneHow.hidden=true;
    phoneControls.hidden=false;
    phoneToggle.textContent='Restart';
    phoneToggle.setAttribute('aria-label','重新开始呼吸课程');
    stageItems.forEach(item=>item.classList.remove('is-active'));
  }

  function render(value){
    const phase=phaseAt(value);
    let scale=.78;
    if(phase.key==='inhale')scale=.78+.22*ease(phase.local/phase.duration);
    if(phase.key==='hold')scale=1;
    if(phase.key==='exhale')scale=1-.22*ease(phase.local/phase.duration);
    if(reduceMotion&&phase.key!=='complete')scale=phase.key==='hold'?1:.78;
    if(mode==='idle'||phase.key==='complete')scale=.78;
    ring.style.setProperty('--breath-scale',scale.toFixed(4));
    progress.style.setProperty('--course-progress',(Math.min(value,total)/total).toFixed(5));
    progress.setAttribute('aria-valuenow',String(Math.min(total,Math.floor(value))));
    progress.setAttribute('aria-valuetext',phase.key==='complete'?'课程完成':`第 ${phase.round} 轮，${phase.label}阶段，剩余 ${Math.max(1,Math.ceil(phase.duration-phase.local))} 秒`);
    time.textContent=`${formatClock(value)}/01:16`;
    phone.dataset.state=mode==='idle'?'idle':phase.key;

    if(mode==='idle')setIdleView();
    else if(phase.key==='complete')setCompleteView();
    else setActiveView(phase);

    externalLabel.textContent=phase.key==='complete'?'课程完成':mode==='idle'?'准备开始':`第 ${phase.round} 轮 · ${phase.label} · ${phase.en}`;
    externalCopy.textContent=phase.key==='complete'?'四轮呼吸已完成，圆环已恢复初始尺寸。':mode==='idle'?'点击手机中央的 START，开始 76 秒完整课程。':phase.instruction;
    externalToggle.textContent=mode==='running'?'暂停':mode==='paused'?'继续':'开始课程';
    externalToggle.setAttribute('aria-pressed',String(mode==='running'));
    demoActions.hidden=phase.key==='complete';
    externalRestart.hidden=mode==='idle';
  }

  function tick(now){
    if(mode!=='running')return;
    elapsed=(now-startedAt)/1000;
    if(elapsed>=total){
      elapsed=total;
      mode='complete';
      render(elapsed);
      return;
    }
    render(elapsed);
    frame=requestAnimationFrame(tick);
  }

  function start(){
    if(mode!=='idle')return;
    mode='running';
    startedAt=performance.now();
    render(0);
    frame=requestAnimationFrame(tick);
  }

  function toggle(){
    if(mode==='complete'){
      restart();
      return;
    }
    if(mode==='idle'){
      start();
      return;
    }
    if(mode==='running'){
      elapsed=(performance.now()-startedAt)/1000;
      mode='paused';
      cancelAnimationFrame(frame);
      render(elapsed);
      return;
    }
    mode='running';
    startedAt=performance.now()-elapsed*1000;
    render(elapsed);
    frame=requestAnimationFrame(tick);
  }

  function restart(){
    cancelAnimationFrame(frame);
    mode='idle';
    elapsed=0;
    render(0);
  }

  startButton.addEventListener('click',start);
  phoneToggle.addEventListener('click',toggle);
  externalToggle.addEventListener('click',toggle);
  externalRestart.addEventListener('click',restart);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&mode==='running')toggle();
  });
  render(0);
})();
