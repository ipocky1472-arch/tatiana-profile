(function(){
  const phone=document.querySelector('[data-breathing-prototype]');
  if(!phone)return;
  const phases=[
    {key:'inhale',label:'吸气',en:'Inhale',duration:4,instruction:'通过鼻腔缓慢吸气，让圆环平稳扩大。'},
    {key:'hold',label:'屏息',en:'Hold',duration:7,instruction:'保持呼吸，让圆环维持当前尺寸。'},
    {key:'exhale',label:'呼气',en:'Exhale',duration:8,instruction:'通过嘴部缓慢呼气，让圆环逐渐缩小。'}
  ];
  const total=phases.reduce((sum,item)=>sum+item.duration,0);
  const ring=phone.querySelector('.breath-ring');
  const count=phone.querySelector('[data-breath-count]');
  const label=phone.querySelector('[data-breath-label]');
  const instruction=phone.querySelector('[data-breath-instruction]');
  const time=phone.querySelector('[data-breath-time]');
  const progress=phone.querySelector('.course-progress');
  const stageItems=[...phone.querySelectorAll('[data-phase]')];
  const mainButtons=[...document.querySelectorAll('[data-breath-toggle]')];
  const restartButtons=[...document.querySelectorAll('[data-breath-restart]')];
  const externalLabel=document.querySelector('[data-demo-phase]');
  const externalCopy=document.querySelector('[data-demo-copy]');
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mode='idle';
  let elapsed=0;
  let startedAt=0;
  let frame=0;

  function phaseAt(value){
    let offset=0;
    for(const phase of phases){
      if(value<offset+phase.duration)return{...phase,local:value-offset,index:phases.indexOf(phase)};
      offset+=phase.duration;
    }
    return{key:'complete',label:'完成',en:'Complete',duration:0,local:0,index:-1,instruction:'单次网页演示完成，可以重新开始。'};
  }
  function ease(value){return .5-Math.cos(Math.PI*Math.max(0,Math.min(1,value)))/2}
  function format(value){const seconds=Math.max(0,Math.min(total,Math.floor(value)));return`00:${String(seconds).padStart(2,'0')}/00:${total}`}
  function render(value){
    const phase=phaseAt(value);
    let scale=.76;
    if(phase.key==='inhale')scale=.76+.24*ease(phase.local/phase.duration);
    if(phase.key==='hold')scale=1;
    if(phase.key==='exhale')scale=1-.24*ease(phase.local/phase.duration);
    if(reduceMotion&&phase.key!=='inhale')scale=phase.key==='hold'?1:.76;
    ring.style.setProperty('--breath-scale',scale.toFixed(4));
    progress.style.setProperty('--course-progress',(Math.min(value,total)/total).toFixed(4));
    progress.setAttribute('aria-valuenow',String(Math.min(total,Math.floor(value))));
    progress.setAttribute('aria-valuetext',phase.key==='complete'?'演示完成':`${phase.label}阶段，剩余 ${Math.max(1,Math.ceil(phase.duration-phase.local))} 秒`);
    phone.dataset.state=phase.key;
    count.textContent=phase.key==='complete'?'✓':Math.max(1,Math.ceil(phase.duration-phase.local));
    label.textContent=phase.label;
    instruction.textContent=phase.instruction;
    time.textContent=format(value);
    stageItems.forEach((item,index)=>item.classList.toggle('is-active',index===phase.index));
    externalLabel.textContent=phase.key==='complete'?'本次演示完成':`${phase.label} · ${phase.en}`;
    externalCopy.textContent=phase.instruction;
    mainButtons.forEach(button=>{
      button.textContent=mode==='running'?'暂停':mode==='paused'?'继续':mode==='complete'?'再次开始':'开始';
      button.setAttribute('aria-label',button.textContent+'呼吸课程演示');
      button.setAttribute('aria-pressed',String(mode==='running'));
    });
  }
  function tick(now){
    if(mode!=='running')return;
    elapsed=(now-startedAt)/1000;
    if(elapsed>=total){elapsed=total;mode='complete';render(elapsed);return}
    render(elapsed);
    frame=requestAnimationFrame(tick);
  }
  function startOrToggle(){
    if(mode==='running'){
      mode='paused';cancelAnimationFrame(frame);render(elapsed);return;
    }
    if(mode==='complete')elapsed=0;
    mode='running';startedAt=performance.now()-elapsed*1000;render(elapsed);frame=requestAnimationFrame(tick);
  }
  function restart(){
    cancelAnimationFrame(frame);mode='idle';elapsed=0;render(0);
  }
  mainButtons.forEach(button=>button.addEventListener('click',startOrToggle));
  restartButtons.forEach(button=>button.addEventListener('click',restart));
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='running')startOrToggle()});
  render(0);
})();
