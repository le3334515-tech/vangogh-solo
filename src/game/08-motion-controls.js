const motion = (() => {
 const panel=$('motionPanel'), button=$('motionButton'), confirm=$('motionConfirm');
 const options=$('motionOptions'), off=$('motionOff'), center=$('motionCenter');
 const sample=$('motionPhone'), marker=$('motionGauge').firstElementChild;
 const scaleButtons=[...$('motionScale').children];
 const rad=pi/180, euler=new T.Euler(), spin=new T.Quaternion(), screenTurn=new T.Quaternion();
 const cameraTurn=new T.Quaternion().setFromAxisAngle(new V(1,0,0),-pi/2);
 const right=new V(), normal=new V(0,0,1);
 const limits=[24,17,11], dead=2;
 let level=1, mode='off', reason='', sensor='', generation=0, zero=0, raw=0, filtered=0;
 let timeout=0, settle=0, sum=0, count=0, sign=1, previousSample=0, previewFrame=0;
 const landscape=()=>innerWidth>innerHeight;
 // main.js has its own screen() resize function.
 const degrees=()=>window.screen.orientation?.angle ?? window.orientation ?? (landscape()?90:0);
 let angle=degrees(), wide=landscape();
 const on=()=>mode==='ready' && wide;
 function smooth(){
  const now=performance.now();
  filtered=approach(filtered,raw-zero,22,(now-previousSample)/1000);
  previousSample=now
 }
 const value=()=>{
  if(!on())return 0;
  smooth();
  if(Math.abs(filtered)<=dead)return 0;
  const v=clamp((Math.abs(filtered)-dead)/(limits[level]-dead));
  return Math.sign(filtered)*v*(.72+.28*v)
 };
 function preview(){
  if(!panel.open)return;
  const v=value();
  sample.style.transform='rotate('+(on()?clamp(filtered,-25,25):0)+'deg)';
  marker.style.transform='translateX('+v*72+'px)';
  const label=on()?(v<0?'向左转':v>0?'向右转':'居中'):'左右倾斜转向';
  if($('motionReading').textContent!==label)$('motionReading').textContent=label
  if(on()&&!previewFrame&&abs(filtered-(raw-zero))>.01){
   previewFrame=requestAnimationFrame(()=>{previewFrame=0;preview()})
  }
 }
 function render(){
  const ready=on(), busy=['permission','calibrating','portrait'].includes(mode);
  button.classList.toggle('sensing',ready);
  button.querySelector('span').textContent=ready?'感应已开':'重力感应';
  button.setAttribute('aria-label',ready?'重力感应已开启，调整灵敏度或校准':'重力感应');
  panel.dataset.mode=mode;
  const prompts={
   off:phase==='museum'?'横握手机，左右倾斜选画，回正后可再选。轻点画作开跑，倾斜就能转向。':'横握手机，压低左边向左转，压低右边向右转。用右手按键跳跃、滑翔或上升。',
   permission:'请允许浏览器访问运动与方向。感应数据只在本机使用。',
   portrait:'请横握手机并关闭竖屏锁定。横屏后会自动校准，竖屏可用手指拖动。',
   calibrating:'按平时体验时的角度横握手机，保持稳定，正在校准…',
   ready:phase==='museum'?'回到画廊后，每次倾斜移动一幅画。回正后可再选，轻点画作就能开跑。':'轻轻左右倾斜，看看转向效果。握稳后如果仍有偏移，请重新校准。',
   error:reason
  };
  $('motionStatus').textContent=prompts[mode];
  confirm.disabled=busy;
  confirm.textContent=ready?(phase==='run'?'继续旅程':'完成'):busy?'等待感应':mode==='error'?'重试':'开启感应';
  center.hidden=options.hidden=!ready;
  off.textContent=ready?'关闭感应':busy?'取消':'用手指拖动';
  scaleButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(level===i)));
  if(phase==='pause')completePage();
  if(phase==='intro'&&touch)$('keys').textContent=(ready?'左右倾斜':'左右拖动')+'　·　'+(chapter===2?'按住上升，松开下降':'轻触跳跃，长按滑翔');
  preview()
 }
 function clearTimers(){
  clearTimeout(timeout);clearTimeout(settle);
  settle=timeout=0;count=sum=previousSample=raw=zero=filtered=0;sign=1
 }
 function stop(message=''){
  generation++;
  removeEventListener('deviceorientation',orientation);
  removeEventListener('devicemotion',acceleration);
  sensor='';clearTimers();mode=message?'error':'off';reason=message;render()
 }
 function calibrate(){
  clearTimers();
  mode=wide?'calibrating':'portrait';
  if(wide && !document.hidden)timeout=setTimeout(()=>{
   stop('没有收到感应数据。请用手机浏览器打开，检查运动与方向权限，或使用触屏拖动。')
  },3800);
  render()
 }
 function rotate(){
  const next=degrees(), horizontal=landscape();
  if(angle===next && wide===horizontal)return;
  angle=next;wide=horizontal;
  if(!sensor)return;
  if(!wide && phase==='run'&&!panel.open)pause();
  calibrate()
 }
 function accept(input){
  if(!Number.isFinite(input)||document.hidden||!wide)return;
  if(mode==='calibrating'){
   raw=input;
   sum+=raw;count++;
   // Some browsers emit an event only when the orientation changes.
   if(!settle)settle=setTimeout(()=>{
    clearTimeout(timeout);
    zero=sum/count;filtered=0;previousSample=performance.now();
    mode='ready';render()
   },420);
  }else if(on()){
   // Integrate up to the event, then let the frame loop approach the new value.
   smooth();raw=input;
   preview()
  }
 }
 function orientation(e){
  if(!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return;
  rotate();
  euler.set(e.beta*rad,0,-e.gamma*rad,'YXZ');
  spin.setFromEuler(euler).multiply(cameraTurn).multiply(screenTurn.setFromAxisAngle(normal,-angle*rad));
  right.set(1,0,0).applyQuaternion(spin);
  accept(Math.asin(clamp(-right.y,-1,1))/rad)
 }
 function acceleration(e){
  const a=e.accelerationIncludingGravity;
  if(!a||![a.x,a.y,a.z].every(Number.isFinite))return;
  const magnitude=Math.hypot(a.x,a.y,a.z);
  if(magnitude<6||magnitude>14)return;
  rotate();
  const c=cos(angle*rad),s=sin(angle*rad);
  // Older implementations report opposite signs at rest. Determine it once.
  if(mode==='calibrating'&&!count)sign=a.z+a.x*s+a.y*c<0?-1:1;
  accept(Math.asin(clamp(sign*(a.y*s-a.x*c)/magnitude,-1,1))/rad)
 }
 async function enable(){
  if(window.isSecureContext===false)return stop('请用手机浏览器打开 HTTPS 链接，再开启重力感应。当前仍可拖动转向。');
  const api=window.DeviceOrientationEvent || window.DeviceMotionEvent;
  if(!api)return stop('此浏览器不支持运动感应。可改用手机 Safari 或 Chrome，也可以拖动转向。');
  const id=++generation;
  mode='permission';render();
  try{
   // Keep the permission call within the user's tap on iOS.
   if(typeof api.requestPermission==='function'){
    const answer=await api.requestPermission();
    if(id!==generation)return;
    if(answer!=='granted')return stop('未获运动与方向权限。请在浏览器的网站设置中允许访问，或用手指拖动转向。')
   }
   rotate();
   sensor=api===window.DeviceOrientationEvent?'deviceorientation':'devicemotion';
   addEventListener(sensor,sensor==='deviceorientation'?orientation:acceleration);
   calibrate()
  }catch{
   if(id===generation)stop('感应权限不可用。请用手机浏览器单独打开本页并允许访问运动与方向。')
  }
 }
 function open(){
  if(panel.open)return;
  if(phase==='run')resetInput();
  if(mode==='error')mode='off';
  panel.showModal();render()
 }
 function close(){
  if(mode!=='ready')stop();
  panel.close();previous=performance.now();
  button.blur()
 }
 function init(){
  if(!touch)return;
  button.hidden=false;
  document.documentElement.classList.add('mobile');
  sample.firstElementChild.src=photo.src;
  try{const saved=localStorage.getItem('wind.motion.level');if(['0','1','2'].includes(saved))level=Number(saved)}catch{}
  button.onclick=$('pauseMotion').onclick=open;
  $('motionClose').onclick=close;
  panel.oncancel=e=>{e.preventDefault();close()};
  confirm.onclick=()=>on()?close():enable();
  off.onclick=()=>{stop();close()};
  center.onclick=()=>{
   const last=raw, direction=sign;
   calibrate();
   // Stationary devices may not send another sample until the next tilt.
   sign=direction;accept(last)
  };
  scaleButtons.forEach((b,i)=>b.onclick=()=>{
   level=i;
   try{localStorage.setItem('wind.motion.level',i)}catch{}
   render()
  });
  addEventListener('resize',rotate);
  addEventListener('orientationchange',rotate);
  window.screen.orientation?.addEventListener?.('change',rotate);
  document.addEventListener('visibilitychange',()=>{if(sensor)calibrate()})
 }
 return {init,on,value,open:()=>panel.open,guide:()=>on()?'左右倾斜':'左右拖动'}
})();

// Keyboard and deliberate horizontal drags take precedence over tilt.
function steeringAxis(){
 const keyboard=Number(pressed.has('ArrowRight')||pressed.has('KeyD'))-Number(pressed.has('ArrowLeft')||pressed.has('KeyA'));
 return keyboard || (aim===null?motion.value():0)
}

// Split the entire painting. Each seam is sampled once, then traversed in
// opposite directions by its neighbours. Pairs stay connected across visits.
