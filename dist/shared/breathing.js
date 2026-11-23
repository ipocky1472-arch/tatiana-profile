(function(){
  const phone=document.querySelector('[data-breathing-prototype]');
  if(!phone)return;

  const phases=[
    {key:'inhale',label:'吸气',en:'Inhale',duration:4,instruction:'The inflow of air into the lungs occurs via the respiratory airways.'},
    {key:'hold',label:'屏息',en:'Hold',duration:7,instruction:'Hold your breath for 7 seconds.'},
    {key:'exhale',label:'呼气',en:'Exhale',duration:8,instruction:'Exhale completely through your mouth and make a whoosh sound.'}
  ];
  const phaseAssets={
    inhale:'/projects/breathing/assets/figma-original-active.png',
    hold:'/projects/breathing/assets/figma-original-hold.png',
    exhale:'/projects/breathing/assets/figma-original-exhale.png'
  };
  const cycleDuration=19;
  const roundCount=4;
  const total=cycleDuration*roundCount;
  const phaseImage=phone.querySelector('[data-source-phase]');
  const progress=phone.querySelector('[data-source-progress]');
  const ringStage=phone.querySelector('[data-source-ring-stage]');
  const bottom=phone.querySelector('[data-source-bottom]');
  const count=phone.querySelector('[data-breath-count]');
  const label=phone.querySelector('[data-breath-label]');
  const instruction=phone.querySelector('[data-breath-instruction]');
  const time=phone.querySelector('[data-breath-time]');
  const phoneToggle=phone.querySelector('[data-breath-toggle]');
  const startButton=phone.querySelector('[data-breath-start]');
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
    if(value>=total)return{key:'complete',label:'完成',en:'Complete',duration:0,local:0,index:-1,round:roundCount,instruction:'Course completed'};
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

  function setProgress(value){
    const normalized=Math.max(0,Math.min(1,value/total));
    const percent=normalized*100;
    const dotTop=100-90*Math.pow(2*normalized-1,2);
    progress.style.setProperty('--progress-percent',`${percent.toFixed(4)}%`);
    progress.style.setProperty('--dot-top',`${dotTop.toFixed(3)}%`);
    progress.setAttribute('aria-valuenow',String(Math.min(total,Math.floor(value))));
    time.textContent=`${formatClock(value)}/01:16`;
  }

  function setIdleView(){
    phaseImage.hidden=true;
    progress.hidden=true;
    ringStage.hidden=true;
    bottom.hidden=true;
    startButton.hidden=false;
    ringStage.classList.remove('is-complete');
    label.textContent='START';
    count.textContent='';
    instruction.textContent='';
    phoneToggle.textContent='Pause';
  }

  function setActiveView(phase){
    phaseImage.src=phaseAssets[phase.key];
    phaseImage.hidden=false;
    progress.hidden=false;
    ringStage.hidden=false;
    bottom.hidden=false;
    startButton.hidden=true;
    ringStage.classList.remove('is-complete');
    label.textContent=phase.en;
    count.textContent=String(Math.max(1,Math.ceil(phase.duration-phase.local)));
    instruction.textContent=phase.instruction;
    phoneToggle.textContent=mode==='paused'?'Resume':'Pause';
    phoneToggle.setAttribute('aria-label',mode==='paused'?'继续呼吸课程':'暂停呼吸课程');
  }

  function setCompleteView(){
    phaseImage.hidden=true;
    progress.hidden=false;
    ringStage.hidden=false;
    bottom.hidden=false;
    startButton.hidden=true;
    ringStage.classList.add('is-complete');
    label.textContent='Complete';
    count.textContent='01:16';
    instruction.textContent='Course completed';
    phoneToggle.textContent='Restart';
    phoneToggle.setAttribute('aria-label','重新开始呼吸课程');
  }

  function render(value){
    const phase=phaseAt(value);
    let scale=.792;
    if(phase.key==='inhale')scale=.792+.208*ease(phase.local/phase.duration);
    if(phase.key==='hold')scale=1;
    if(phase.key==='exhale')scale=1-.208*ease(phase.local/phase.duration);
    if(reduceMotion&&phase.key!=='complete')scale=phase.key==='hold'?1:.792;
    if(mode==='idle'||phase.key==='complete')scale=.792;
    ringStage.style.setProperty('--halo-scale',scale.toFixed(4));
    setProgress(value);
    progress.setAttribute('aria-valuetext',phase.key==='complete'?'课程完成':`第 ${phase.round} 轮，${phase.label}阶段，剩余 ${Math.max(1,Math.ceil(phase.duration-phase.local))} 秒`);
    phone.dataset.state=mode==='idle'?'idle':phase.key;

    if(mode==='idle')setIdleView();
    else if(phase.key==='complete')setCompleteView();
    else setActiveView(phase);

    externalLabel.textContent=phase.key==='complete'?'课程完成':mode==='idle'?'准备开始':`第 ${phase.round} 轮 · ${phase.label} · ${phase.en}`;
    externalCopy.textContent=phase.key==='complete'?'四轮呼吸已完成，圆环已恢复初始状态。':mode==='idle'?'点击原始界面中央的 START，开始 76 秒完整课程。':phase.instruction;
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
