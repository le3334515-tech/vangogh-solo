let audioCtx,bus,windLevel,on=true,windNode;
function audioInit(){
 try{if(!audioCtx){
 audioCtx=new (window.AudioContext||window.webkitAudioContext)();bus=audioCtx.createGain();const warmth=audioCtx.createBiquadFilter();warmth.type='lowpass';warmth.frequency.value=3780;warmth.Q.value=-3;
 bus.connect(warmth).connect(audioCtx.destination);bus.gain.value=on?.61:0;
 let buffer=audioCtx.createBuffer(1,audioCtx.sampleRate*3,audioCtx.sampleRate),a=buffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 let node=audioCtx.createBufferSource();node.loop=true;node.buffer=buffer;windNode=audioCtx.createBiquadFilter();windNode.type='lowpass';windNode.frequency.value=405;
 windLevel=audioCtx.createGain();windLevel.gain.value=0;node.connect(windNode).connect(windLevel).connect(bus);node.start()
 }audioCtx.resume().catch(()=>{});score.init()}catch(e){}
}
function soundIcon(){
 const icon=(shape)=>'<svg viewBox="0 0 24 24">'+shape+'</svg>';
 const s=$('sound'),m=$('music');
 s.innerHTML=icon('<path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="'+(on?'M16 8q3 4 0 8m3-11q5 7 0 14':'M16 9l6 6m0-6-6 6')+'"/>');
 m.innerHTML=icon('<path d="M8.4 17V6l11-2v11M8.5 9l11-2"/><ellipse cx="5.8" cy="17.8" rx="2.9" ry="2.15" fill="currentColor" transform="rotate(-23 5.8 17.8)"/><ellipse fill="currentColor" cx="16.8" cy="15.8" rx="2.9" ry="2.15" transform="rotate(-23 16.8 15.8)"/>'+(score.musicOn()?'':'<path d="M3 3l18 18" stroke-width="2.4"/>'));
 s.title=s.ariaLabel=on?'关闭环境音和音效':'开启环境音和音效';m.title=m.ariaLabel=score.musicOn()?'关闭配乐':'播放配乐';
 s.setAttribute('aria-pressed',on);m.setAttribute('aria-pressed',score.musicOn());
}
try {on=localStorage.getItem('wind.fx')!=='off'}catch{}
soundIcon();
$('sound').onclick=()=>{on=!on;audioInit();soundIcon();if(bus)bus.gain.setTargetAtTime(on?.61:0,audioCtx.currentTime,.037);try{localStorage.setItem('wind.fx',on?'on':'off')}catch{}};
$('music').onclick=()=>{audioInit();score.toggleMusic();soundIcon()};
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{
 try{
  if(document.fullscreenElement)return await document.exitFullscreen();
  await document.documentElement.requestFullscreen();
  if(touch)await window.screen.orientation?.lock?.('landscape')
 }catch{} // Manual rotation remains available if the browser disallows locking.
};
$('keys').innerHTML=touch?'<span>左右拖动转向</span><span>轻触跳跃</span><span>长按滑翔</span>':'<span><kbd>←</kbd><kbd>→</kbd>转向</span><span><kbd>空格</kbd>跳跃 / 长按滑翔</span><span><kbd>Shift</kbd>冲刺</span><span><kbd>Esc</kbd>暂停</span>';
let aim=null,drag=null,held=false,pressed=new Set(),flashTime=0,flyHint=0,secured=false;
function resetInput(){aim=null;drag=null;actionPointer=null;held=false;pressed.clear();$('action').classList.remove('down')}
function reset(){
 resetInput();Object.assign(state,{walk:false,facing:0,x:0,y:ground(0,0),s:0,speed:0,vy:0,vx:0,air:false,wings:0,tumble:0,stride:0,flight:-1,glide:false,paint:0,lifts:0,perfect:0,boost:0,top:0,flyTime:0,ride:0,slow:0,elapsed:0,realElapsed:0,held:0,bank:0,off:0,combo:0,boosted:false,lastT:-1,fall:0,fallY:0,shake:0,look:0,camY:ground(0,0)+2.58,camZ:6.22,camX:0,pitch:-.092,zoom:55,gliding:false});
 tripReset(state);for(let p of drops)p.taken=false;for(let w of winds)w.passed=false;
 for(let f of fences){f.done=f.hit=false;f.obj.rotation.x=0}
 for(let b of bursts)scene.remove(b.obj);bursts=[];flashTime=0;flyHint=0;secured=false;$('flash').textContent='';if(chapter===3)room.reset();else if(chapter)nightReset();resetLetters();if(!chapter)resetColor();
}
function mode(next){
 phase=next;const intro=phase==='intro',run=phase==='run';
 $('game').className=(intro?'intro ':'')+(chapter===1?'night river':chapter===2?'night star':chapter===3?'bed':'');for(let n of ['keys','credit'])$(n).hidden=!intro;
 $('dash').hidden=!run;$('hud').hidden=!run;$('pause').hidden=!run;$('action').hidden=!run||!touch;$('overlay').hidden=next!=='pause';
 if(!run){resetInput();if(windLevel)windLevel.gain.setTargetAtTime(0,audioCtx.currentTime,.16)}
 score.mode(next);if(intro){exhibit();if(!chapter)hangArt();else album.open()}else if(chapter)album.hide();previous=performance.now()
}
function start(){if(chapter&&phase==='intro'){if(act==='opening')album.skip();else album.begin();return}if(!chapter&&phase==='intro'){if(act==='hall')crossFrame();else if(act==='entry'||act==='depart')skipScene();return}beginRun()}
function beginRun(){setAct('race');if(!chapter){courseVisible(true);$('unlock').hidden=true;}audioInit();reset();startCollection(state);mode('run');score.fx('cape',.21,1.1);hud()}
$('stepInside').onclick=start;$('again').onclick=start;
$('resume').onclick=()=>{if(phase==='pause')mode('run');else start()};
$('back').onclick=()=>foyer.show(chapter);
function panel(stop){
 if(stop){mode('pause');completePage();return}
 const ok=missionDone();
 if(phase==='run'){
  interlude.record(ok);
  if(!chapter&&ok&&act==='race'){sealCanvas();return}
  score.cue(ok?'complete':'miss')
 }
 mode('finish');interlude.show(chapter,ok?'run':'miss')
}
function pause(){if(phase==='run')panel(true);else if(phase==='pause')mode('run')}
$('pause').onclick=pause;
function flash(msg,t=1.2){
 if(!chapter&&glowTime>.16&&!msg.includes('　·　')&&!/碰到|错过|听见/.test(msg))return;
 $('flash').textContent=msg;flashTime=t
}
function jump(){
 if(phase!=='run')return;let q=state;held=true;$('action').classList.add('down');
 if(chapter===3)return room.jump();
 if(chapter===2)return;
 if(q.air&&q.flight<0&&!q.hop){q.hop=true;q.vy=7.2;q.held=0;score.fx('cape',.5,1.4);flash('再踏一步',.58);return}
 if(!q.air){q.air=true;q.vy=8.25;q.held=0;q.flight=-1;score.fx('cape',.23,1.37);if(chapter)spray(q,8);else burst(q.x,q.y+.32,q.s,6)}
}
function release(){held=false;state.held=0;$('action').classList.remove('down')}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const c=e.code;
 if($('story').open||motion.open())return;
 if(!$('folio').hidden){folioKey(e);return}
 if(!$('moment').hidden){interlude.key(e);return}
 if(phase==='museum'){foyer.keyDown(e);return}
 if(phase==='intro'&&(act==='hall'||act==='sheet')&&c==='Escape'){foyer.show(chapter);return}
 if($('game').classList.contains('listing')){if(c==='Escape')galleryList(false);return}
 if(phase!=='run'&&e.target.closest?.('button')&&(c==='Enter'||c==='Space'))return;
 if(chapter&&phase==='intro'&&album.key(e))return;
 if((!chapter||phase==='walk')&&actKey(e))return;
 if(c==='KeyJ'&&phase==='intro'){openFolio(chapter);return}
 if(e.target.closest?.('button')&&c==='Enter')return;
 if(phase==='intro'&&['Digit1','Digit2','Digit3','Digit4'].includes(c)){selectMap(order[Number(c.slice(-1))-1]);return}if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(c))e.preventDefault();
 if(e.repeat)return;
 if(c==='ShiftLeft'||c==='ShiftRight'||c==='KeyE'){dashNow();return}
 if(c==='KeyR'){start();return}
 if(c==='Escape'||c==='KeyP'){pause();return}
 if(phase!=='run'){if(c==='Enter'||c==='Space'){if(phase==='pause')mode('run');else start()}return}
 pressed.add(c);if(['Space','KeyW','ArrowUp'].includes(c))jump()
});
addEventListener('keyup',e=>{pressed.delete(e.code);if(['Space','KeyW','ArrowUp'].includes(e.code))release()});
let actionPointer=null;
$('action').onpointerdown=e=>{
 e.preventDefault();
 if(actionPointer!==null)return;
 actionPointer=e.pointerId;$('action').setPointerCapture(e.pointerId);jump()
};
$('action').onpointerup=$('action').onpointercancel=$('action').onlostpointercapture=e=>{
 if(actionPointer===e.pointerId){actionPointer=null;release()}
};
$('game').addEventListener('pointerdown',e=>{
 if(phase!=='run'||e.target.closest('button,nav')||drag)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,orig:state.x,swipe:false,ts:performance.now(),tap:true};
 $('game').setPointerCapture(e.pointerId)
});
$('game').addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(abs(dx)+abs(dy)>8)drag.tap=false;
 if(!drag.swipe&&dy< -33){jump();drag.swipe=true}
 if(chapter!==2&&dy>55&&state.air){release();state.flight=-1;state.vy=-8}
 if(abs(dx)>5)aim=clamp(drag.orig+dx*12/min(innerWidth,770),-7,7)
});
function dragEnd(e){if(drag&&drag.id===e.pointerId){if(drag.tap&&performance.now()-drag.ts<320&&e.type==='pointerup'&&!held){jump();release()}aim=null;const owned=drag.swipe;drag=null;if(owned)release()}}
$('game').addEventListener('pointerup',dragEnd);$('game').addEventListener('pointercancel',dragEnd);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase==='run')pause()});
window.addEventListener('blur',()=>{if(phase==='run'&&!motion.open())pause()});
function pick(q,p){
 p.taken=true;gather(q);q.boost=min(1,q.boost+.13);
 score.pickup();
 burst(p.x,p.y,p.s,6);$('count').animate([{transform:'translateY(-3px)'},{transform:'translateY(0)'}],{duration:215});
 if(q.paint===1)flash('金彩  +10 分',.84);
 else if(q.paint===2*goal)flash('带回了双份金彩',1.5);

}
function tick(dt){
 if(phase!=='run')return;
 const q=state;let air=q.air;q.realElapsed+=dt;collectionTime(q,dt);
 if(!air)q.hop=false;
 if(q.focus>0)q.focus=max(0,q.focus-dt);
 if(q.cooldown>0)q.cooldown=max(0,q.cooldown-dt);
 const physics=dt*(q.focus>0?.72:1);
 advance(physics);
 if(phase==='run'){readTrail();score.update(dt,air)}
}
function advance(dt){
 if(chapter===3){room.move(dt);return}
 if(chapter){if(phase==='run')nightMove(dt);return}
 let q=state;if(phase!=='run')return;
 q.dash=max(0,q.dash-dt);q.showStamp=max(0,q.showStamp-dt);q.elapsed+=dt;flashTime-=dt;flyHint-=dt;q.slow=max(0,q.slow-dt);q.tumble=max(0,q.tumble-dt*2.3);q.shake=max(0,q.shake-dt*2.6);
 const axis=steeringAxis();
 let steer=axis*7.3;
 if(!axis&&aim!==null)steer=clamp((aim-q.x)*7,-11,11);
 const bend=path(q.s+1)-path(q.s),offset=path(q.s)-q.x;
 if(!axis&&aim===null&&abs(offset)<1.65)steer+=clamp(offset*1.27,-2.15,2.15)+bend*q.speed*.49;
 if(q.dash>0&&!axis&&aim===null)steer=clamp((path(q.s+4.6)-q.x)*5.5,-10.8,10.8);
 q.vx=approach(q.vx,steer,axis?11:14,dt);q.x=clamp(q.x+q.vx*dt,-7,7);
 q.ride=1-smoothstep(.9,2.42,abs(offset));q.off=abs(offset)>2.8?q.off+dt:0;
 q.boost=clamp(q.boost+dt*(q.ride*.49-.204));
 let target=8.96+q.boost*1.47+q.ride*1.13;
 if(q.flight>=0)target=14.6;else if(q.air)target=max(target,q.speed-.3);
 if(q.slow>0)target=4;else if(q.dash>0)target=q.air?17.6:15.3;else if(q.glint>0)target=13.5;
 if(!q.boosted&&q.boost>.85&&q.s<80){q.boosted=true;flash('踏浪加速',1.14)}
 q.speed=approach(q.speed,target,2.52,dt);q.s+=q.speed*dt;q.top=max(q.top,q.speed);q.stride+=dt*(q.air?3.2:4.35+q.speed*1.05);
 palette.step(q,dt);colorStep(dt);
 const h=ground(q.x,q.s);
 if(held)q.held+=dt;
 q.glide=held&&q.held>.15&&q.air;
 if(q.flight>=0){
 let d=q.s-q.flight;
 let yy=airLine(q.flight,d);
 if(d>25){if(!held)q.fall=min(q.fall+dt*.74,1);
 yy=mix(yy,h,q.fall*smoothstep(25,59,d))}
 q.vy=(yy-q.y)/dt;q.y=max(h,yy);
 if(d>airSpan-.04||d>32&&q.y<h+.07){q.y=h;q.air=false;q.flight=-1;q.vy=0;burst(q.x,h+.3,q.s,19);q.boost=1}
 }else if(q.air){
 q.vy-=dt*(q.glide&&q.vy<1?7.7:20.5);if(q.glide&&q.vy< -3.55)q.vy=-3.55;
 q.y+=q.vy*dt;if(q.y<=h&&q.vy<0){q.air=false;q.vy=0;q.y=h;burst(q.x,h+.19,q.s,7)}
 }else q.y=h;
 for(let w of winds){if(w.passed||q.s<w.s)continue;w.passed=true;
 if(abs(q.x-w.x)<w.w||q.cobalt>0){
 q.air=true;q.flight=w.s;q.lifts++;q.fall=0;q.boost=1;q.vy=10;flyHint=5;
 flash(q.cobalt>0?'钴蓝  ·  乘云而起':'乘风而起',1.32);score.cue('lift');burst(q.x,q.y+1,q.s,26)
 }else{flash('错过风道，追上下一阵风',1.3)}
 }
 for(let f of fences){
 if(f.done||q.s<f.s-.12)continue;f.done=true;
 if(abs(q.x-f.x)<f.w/2+.1){
 if(q.dash>0){f.hit=true;burst(f.x,f.h+.77,f.s,22);score.cue('impact');flash("冲破木栏",.7)}
 else if(q.y-f.h<.74){f.hit=true;q.tumble=1;q.shake=1;q.slow=.75;q.speed=3.2;q.boost=.095;breakChain(q);flash('碰到木栏 · 减速',.8);score.cue('impact')}
 else{q.perfect++;q.boost=min(q.boost+.21,1);flash('轻盈越过',.62);score.fx('cape',.16,1.2)}
 }}
 for(let p of drops){if(p.taken)continue;let d=p.s-q.s;if(d< -1.85||d>(q.dash>0||q.glint>0||q.surge>0?5.5:1.85))continue;
 if((q.dash>0||q.glint>0||q.surge>0)&&d> -1&&d<5.5&&abs(p.x-q.x)<4.5&&abs(p.y-q.y-1.03)<3.3){pick(q,p);continue}
 if((p.x-q.x)**2+(p.y-q.y-1.02)**2*.47+d*d*.46<2.19)pick(q,p)}
 passRings(q);if(q.flight>=0)q.flyTime+=dt;
 q.wings=approach(q.wings,q.air&&(q.flight>=0||q.glide)?1:0,6,dt);
 if(held&&q.flight===-1&&q.air&&q.vy<0)q.gliding=true;
 if(drag&&drag.tap&&!held&&performance.now()-drag.ts>270){jump();drag.swipe=true;drag.tap=false}
 if(q.s>=end){q.s=end;panel(false)}
}
function hud(){if(chapter===3)room.hud();else if(chapter)nightHUD();else fieldHUD();roleHud()}
function fieldHUD(){
 
 let q=state,air=q.flight>=0,d=air?q.s-q.flight:0;
 tripHud(q);$('count').textContent=q.paint;$('goal').textContent=secured?'✓':'/ '+goal;$('range').textContent=Math.round(q.s)+' / '+end+' 米';
 $('progress').style.width=(100*q.s/end)+'%';$('velo').textContent=Math.round(q.speed*3.6);$('boost').style.width=(q.boost*100)+'%';
 $('mode').textContent=q.dash>0?'乘风冲刺':air?d<22?'借风上升':q.glide?'展翼滑翔':'随风下降':q.air?q.glide?'滑翔':'腾跃':q.slow?'失速':q.ride>.55?q.boost>.81?'踏浪疾行':'顺着麦浪':'寻找麦浪';
 $('actLabel').textContent=q.air?'滑翔':'跳跃';
 let msg='',wind=winds.find(w=>w.s>q.s&&w.s-q.s<30),bar=fences.find(f=>f.s>q.s&&f.s-q.s<max(23,q.speed*1.67)),s=q.s;
 const key=touch?'轻点跳跃':'按空格跳跃';
 if(q.dash>0)msg='沿途自动吸附金彩 · 可冲破木栏';
 else if(air&&d<53)msg=held?'穿过青色风环，借风加速':touch?'长按滑翔，穿过青色风环':'长按空格滑翔，穿过青色风环';
 else if(wind)msg='对准白色旋风 · 借风起飞';
 else if(bar&&abs(q.x-bar.x)<bar.w*.65&&!q.air)msg=bar.s-s>q.speed*.59?'前方木栏 · 准备跳跃':key+' ↑';

 else if(s<53)msg=touch?motion.guide()+'，沿麦浪收集 '+goal+' 份金彩':'← → 转向，沿麦浪收集 '+goal+' 份金彩';
 else if(q.branch&&q.s<211&&q.bonus<4)msg='向左沿翠绿小径，绕过木栏';
 else if(q.branch&&q.s<225&&q.bonus>=4)msg='沿花径回到麦浪';
 else if(q.off>1.1&&q.flight<0)msg=path(s+6)>q.x?'回到金色麦浪  →':'←  回到金色麦浪';
 else if(s>end-32)msg='把速写收好';
 $('hint').hidden=!msg;$('hint').textContent=msg;
 $('flash').style.opacity=clamp(flashTime*3.85);
}
function draw(dt){
 if(phase==='walk'){actTime+=dt;U.time.value=clock;if(!chapter)updatePaint(dt);wander(dt);return}
 if(chapter&&phase==='intro'&&album.draw(dt))return;
 if(!chapter){U.time.value=clock;updatePaint(dt);if(act!=='race'){actDraw(dt);return}}
 const menu=phase==='intro';
 if(menu&&chapter!==3){
 const t=cam.aspect<.91;
 cam.setViewOffset(innerWidth,innerHeight,t?0:-innerWidth*.117,t?-innerHeight*.032:innerHeight*.066,innerWidth,innerHeight)
 }else if(cam.view?.enabled)cam.clearViewOffset();
 trailView();
 if(chapter===3)room.draw(dt);else if(chapter)nightDraw(dt);else meadowDraw(dt);
 if(phase==='run'){if(!chapter)actHUD();roleHud()}if(phase==='run')paintFX.draw(state);
}
function meadowDraw(dt){
 
 const q=state,rest=phase==='intro',alti=max(0,q.y-ground(q.x,q.s)),flight=smoothstep(0,8.3,alti),portrait=cam.aspect<.9;
 let pitchGoal=rest?-.105:-.206-.123*flight-.025*q.boost;
 let ahead=ground(q.x,q.s+10)-ground(q.x,q.s);
 pitchGoal+=rest?0:clamp(ahead*.029,-.048,.041)*(1-flight);
 let desired=rest?ground(0,0)+2.97:mix(ground(q.x,q.s),q.y,smoothstep(0,3.4,alti)*.95+.05)+3.46+1.15*flight;
 q.camY=rest?desired:approach(q.camY,desired,7.6,dt);
 q.camX=rest?-.07:approach(q.camX,q.x*.91,6.9,dt);
 q.camZ=rest?6.28:approach(q.camZ,5.94+flight*1.45+.24*q.boost,4.35,dt);
 q.pitch=rest?pitchGoal:approach(q.pitch,pitchGoal,5.7,dt);
 q.look=approach(q.look,rest?0:clamp((path(q.s+11)-q.x)*.016,-.079,.079),3.1,dt);
 let fov=rest?56:57+q.boost*5.2+4.7*flight;
 q.zoom=rest?fov:approach(q.zoom,fov,5.5,dt);
 q.cruise=approach(q.cruise,q.dash>0?1:0,5.3,dt);cam.fov=q.zoom+(portrait?10:0)+q.cruise*5.6;cam.updateProjectionMatrix();
 set(cam,q.camX,q.camY+q.shake*sin(clock*102)*.075,-q.s+q.camZ);
 q.bank=approach(q.bank,-q.vx*(q.air?.0078:.0036),5.4,dt);
 cam.rotation.set(q.pitch,-q.look,q.bank,'YXZ');
 U.time.value=clock;U.dist.value=q.s;U.heroX.value=q.x;U.tilt.value=(-q.pitch-.105)*.78-.014*flight;U.yaw.value=q.camX*.002+q.look*.145;
 U.height.value=alti;U.progression.value=q.boost;updateHero(dt);updateWoods(q.s);decor(dt);palette.draw(q,dt);rushing(q);dashFX(q);

 if(phase==='run'){
 fieldHUD();
 if(windLevel){windLevel.gain.setTargetAtTime(.056+.067*q.boost+.25*flight,audioCtx.currentTime,.24);windNode.frequency.setTargetAtTime(320+140*flight+148*q.boost+65*sin(clock*2),audioCtx.currentTime,.31)}
 }
 renderer.render(scene,cam)
}
let crawl=0;
function frame(t){
 if($('spacePanel')?.open){previous=t;resetInput();requestAnimationFrame(frame);return}
 let dt=min(phase==='run'?.14:.078,max(0,(t-previous)*.001));previous=t;
 if(summer.active&&curtain.open){summer.frame(dt);requestAnimationFrame(frame);return}
 if(motion.open()||!$('moment').hidden){requestAnimationFrame(frame);return}
 if(phase==='museum'){
  if(!$('story').open&&$('folio').hidden){clock+=dt;foyer.frame(dt)}
  requestAnimationFrame(frame);return
 }
 if(dt>.041&&detail>.55)++crawl;else crawl=max(0,crawl-1);
 if(crawl>20&&act!=='hall'&&act!=='sheet'){crawl=0;detail=max(.5,detail*.74);for(let [geo,num] of clusters)geo.instanceCount=floor(num*detail);screen()}
 if(!$('story').open&&$('folio').hidden&&(phase==='intro'||phase==='run'||phase==='walk'||phase==='return')){
 if(!chapter&&act!=='race')dt=min(.14,dt*1.08);
 clock+=state.focus>0&&phase==='run'?dt*.47:dt;
 if(phase==='run')for(let a=0,n=max(1,Math.ceil(dt*90));a<n;a++)tick(dt/n);
 draw(dt)
 }
 requestAnimationFrame(frame)
}
initMuseum();initAct();album.install();foyer.init();motion.init();foyer.show(inStore.map);
$('readOpening').onclick=()=>showOpening(inStore.invitation==='stay');
if(!inStore.letterSeen)showOpening();
$('loading').hidden=true;requestAnimationFrame(frame);


}
