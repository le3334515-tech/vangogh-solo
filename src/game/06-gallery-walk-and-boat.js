let act='',actTime=0,backPose=null,pan=0,glowTime=0,memTime=0;
const hasKey=()=>cleared(0);
const inkNames=['gold','blue','green','red'],ringsUI=[...$('paints').children];
const clearColors=()=>{for(let k of ['gold','blue','green','roam','forkOpen'])if(U[k])U[k].value=0};
function resetColor(){
 clearColors();palette.reset();Object.assign(state,{tones:[0,0,0,0],glint:0,cobalt:0,branch:false,bonus:0,petals:false,shades:[0,0,0,0]});
 ringsUI.forEach(x=>x.className='');memTime=0;glowTime=0;
 $('sunVeil').style.opacity=0;$('wash').hidden=true;
}
function awaken(kind){
 const j=inkNames.indexOf(kind),q=state;
 const names=['铬黄　·　向日葵追光','钴蓝　·　云海回旋','翠绿　·　花径初开','朱红　·　记忆开花'];
 score.cue(kind);
 q.tones[j]=[3.45,6.4,6.45,5.2][j];q.shades[j]=1;ringsUI[j].className='dipped';
 if(kind==='gold'){q.glint=3.15;q.boost=1}
 if(kind==='blue')q.cobalt=4.6;
 if(kind==='red'){q.petals=true;memTime=5;inStore.poppy=true;saveBook()}
 if(act==='race'){flash(names[j],1.74);glowTime=1.68}
}
function colorStep(dt){
 const q=state;
 q.glint=max(0,q.glint-dt);q.cobalt=max(0,q.cobalt-dt);
 glowTime=max(0,glowTime-dt);memTime=max(0,memTime-dt);
 for(let k=0;k<4;k++){
  const left=q.tones[k]=max(0,q.tones[k]-dt);
  if(k<3){let u=U[inkNames[k]];u.value=approach(u.value,smoothstep(0,k===1?1.65:1.10,left),k?4.8:5.0,dt)}
 }
}
function actHUD(){
 let q=state;
 $('sunVeil').style.opacity=String(.42*U.gold.value);
 const b=$('wash');b.hidden=memTime<=0;
 if(!b.hidden)b.textContent='「他把那朵最小的红花，也画进去了。」';
 let next=palette.nearby(q.s),h=$('hint');
 if(next&&next.s-q.s<19&&!q.branch&&!(pageObjects.some(l=>!l.hit&&l.s-q.s>-2&&l.s-q.s<22))){
 h.hidden=false;h.textContent={gold:'拾取铬黄，顺着光浪加速',blue:'迎向钴蓝，升入云层',green:'拾取翠绿，打开左边的花径',red:'路旁那一点红，藏着一段记忆'}[next.kind]
 }
 if(q.branch&&q.bonus<4&&q.s<206){h.hidden=false;h.textContent='沿左边花径收集金彩　'+q.bonus+' / 4'}
 if(q.glint>0&&q.s<47&&!(q.s>40)){h.hidden=false;h.textContent='金彩正向你聚拢'}
 if(!h.hidden&&/吸附铬黄|再收.*铬黄/.test(h.textContent))h.textContent=h.textContent.replaceAll('铬黄','金彩');
 if(q.s>end-40&&savedLetters()){h.hidden=false;h.textContent='速写已收入手札'}
}
function galleryList(open){
 $('game').classList.toggle('listing',open);$('frieze').hidden=!open
}
function setAct(name){
 act=name;actTime=0;$('game').dataset.scene=name;
 const hung=name==='hall'||name==='sheet';
 $('salon').hidden=!hung;$('turnArt').hidden=!hung;
 $('allArt').hidden=!hung;$('framer').hidden=!hung;
 $('liner').hidden=name!=='closing';$('cut').hidden=!['entry','closing'].includes(name);

 $('walkUI').hidden=name!=='walk';
 $('sunVeil').style.opacity=0;$('wash').hidden=true;
 galleryList(false);
}
function exitAct(){
 if(chapter)album.hide();
 if(act){portal.straw(0);arrival.leave();palette.hide();courseVisible(false);setAct('')}
 if(cam.view?.enabled)cam.clearViewOffset();
 $('unlock').hidden=true;state.walk=false;scraps.visible=false;clearColors();
 $('game').classList.remove('clean');cam.up.set(0,1,0);
}
function hangArt(){
 setAct('hall');arrival.leave();portal.straw(0);courseVisible(false);palette.hide();scraps.visible=false;
 album.copy();
}
function crossFrame(){
 if(act!=='hall'||!$('folio').hidden)return;
 audioInit();setAct('entry');arrival.enter();
 score.fx('open',.32,1.05);score.mode('entry');
 $('cut').blur();previous=performance.now();
}
function skipScene(){
 if(act==='entry'||act==='depart'){portal.straw(0);arrival.leave();beginRun()}
 else if(act==='closing')finishFilm()
}
function sendOff(){
 if(act!=='entry')return;portal.straw(0);
 audioInit();setAct('depart');score.fx('cape',.32,.9)
}
function leaveField(){
 if(windLevel)windLevel.gain.setTargetAtTime(0,audioCtx.currentTime,.2);
 resetInput();foyer.show(chapter)
}
function sealCanvas(){
 phase='return';resetInput();courseVisible(false);palette.hide();scraps.visible=false;dashFX({...state,dash:0});arrival.leave();
 setAct('closing');for(let id of ['hud','dash','pause','action'])$(id).hidden=true;
 backPose={p:cam.position.clone(),pitch:cam.rotation.x,z:cam.fov,yaw:cam.rotation.y};
 $('liner').textContent='今天，我第一次看见了风的形状。';
 $('liner').style.opacity=0;score.cue('complete');
}
function finishFilm(){
 setAct('race');portal.straw(0);panel(false);
}
function actKey(e){
 const k=e.code,go=k==='Enter'||k==='Space';
 if(act==='walk'){
  if(k==='Escape'){if($('game').classList.contains('clean'))cleanView();else leaveField();return true}
  if(k==='KeyH'&&!e.repeat)cleanView();
  if(k==='KeyE'&&!e.repeat)callWind();
  if(k==='KeyQ'&&!e.repeat)relocate(1);
  if(k.startsWith('Arrow')||k==='Space')e.preventDefault();
  pressed.add(k);return true
 }
 if(act==='race')return false;
 if(e.target.closest?.('button')&&k==='Enter')return false;
 if(act==='hall'&&['Digit1','Digit2','Digit3','Digit4','KeyJ'].includes(k))return false;
 if(e.repeat)return true;
 if(k==='Space')e.preventDefault();
 if(act==='entry'||act==='depart'||act==='closing'){if(k==='Escape'||go)skipScene();return true}
 if(act==='hall'){if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();album.turn(k==='ArrowRight'?1:-1)}else if(k==='Escape')galleryList(false);else if(go&&!$('game').classList.contains('listing'))crossFrame();return true}
 return true;
}
function windAudio(power,pitch){
 if(!windLevel)return;
 windLevel.gain.setTargetAtTime(power,audioCtx.currentTime,.22);
 windNode.frequency.setTargetAtTime(pitch,audioCtx.currentTime,.2)
}
function actDraw(dt){
 if(!$('folio').hidden&&act!=='race')return;
 actTime+=dt;
 if(act==='hall'){portal.compose(0,true);return}
 if(act==='closing'){
  const v=clamp(actTime/3.8),k=smoothstep(0,.73,v);
  if(v<.75){
   const q=state;
   cam.position.copy(backPose.p);cam.position.y+=k*8;cam.position.z+=k*13;
   cam.rotation.set(mix(backPose.pitch,-.144,k),backPose.yaw*(1-k),0,'YXZ');
   cam.fov=mix(backPose.z,53,k);cam.updateProjectionMatrix();U.tilt.value=-cam.rotation.x-.1;
   updateWoods(q.s);renderer.render(scene,cam)
  }
  portal.compose(1-smoothstep(.066,.793,v));
  $('liner').style.opacity=smoothstep(.66,.805,v);windAudio(.13*(1-v),320);
  if(v>=1)finishFilm();
  return
 }
 const v=act==='entry'?clamp(actTime/6.4):1;
 const d=act==='depart'?clamp(actTime/1.95):0;
 if(v>.425){
  U.dist.value=0;U.heroX.value=0;U.progression.value=0;U.height.value=0;
  arrival.draw(dt,d);
  if(v<1){
    let a=smoothstep(.462,.99,v),target=cam.position.clone(),turn=cam.quaternion.clone();
    const head=cam.fov;
    cam.position.set(mix(-1.7,target.x,a),mix(ground(0,0)+6.55,target.y,a),mix(12.9,target.z,a));
    cam.rotation.set(-.21,.012,0,'YXZ');cam.quaternion.slerp(turn,a);
    cam.fov=mix(53,head,a);cam.updateProjectionMatrix();U.tilt.value=-cam.rotation.x-.105
  }
  updateWoods(0);portal.straw(.86*smoothstep(.59,.76,v)*(1-smoothstep(.79,.99,v)));
  renderer.render(scene,cam)
 }
 if(act==='entry'){
   portal.compose(v);windAudio(.055+.22*sin(pi*v),310+300*sin(pi*v));
   if(v===1)sendOff()
 }else windAudio(.069+.02*sin(clock),375);
 if(d===1){
   arrival.leave();beginRun();state.camY=ground(0,0)+2.97;state.camZ=6.28;state.pitch=-.105;state.zoom=56;
 }
}

const viewpoints=[
 [['麦田小径',0,18,-.11,'gold'],['丝柏下',5,281,.42,'green'],['白云深处',-4,599,-.15,'blue'],['风过山坡',1.5,974,-.34,'gold']],
 [['河岸灯火',0,12,0],['桥下的倒影',1.6,169,.18],['晚风与船',-2.7,296,-.36],['河湾星光',.4,462,.1]],
 [['星光小径',0,5,0],['丝柏上空',2.4,140,.27],['沉睡的村庄',-1.5,307,-.28],['星涡之间',1,480,.14]],
 [['木地板',0,7,0],['椅子边',0,68,0],['窗前',0,178,.32],['枕边',0,room.end-24,0]]
];
let walks;
let walkPoint=0,lookYaw=0,lookPitch=.16,desiredYaw=0,desiredPitch=.16,walkArm=4.6;
let stickX=0,stickY=0,stickID=null,lookHand=null;
function explore(i){
 if(!cleared(i))return;
 dismissPanels();selectMap(i,'walk')
}
function enterWalk(){
 if(!cleared(chapter))return;
 audioInit();reset();setAct('walk');phase='walk';score.mode('walk');
 $('game').className='walking';for(let id of ['keys','hud','action','dash','overlay','pause'])$(id).hidden=true;
 courseVisible(false);palette.hide();scraps.visible=false;dashFX(state);
 walks=viewpoints[chapter];walkPoint=0;state.walk=true;U.roam.value=1;previous=performance.now();walkArm=chapter?5.6:4.6;
 stickX=stickY=0;stickID=lookHand=null;$('stick').firstChild.style.transform='none';
 $('clean').textContent='隐藏界面';$('windCall').textContent=chapter?'回正视角':'唤风';
 $('wanderTitle').querySelector('small').lang='en';$('wanderTitle').querySelector('small').textContent=pieces[chapter].en;
 $('stick').hidden=!touch;
 $('lookHint').textContent=touch?'轻推慢走，推满加速　·　拖动环顾　·　箭头换景':'WASD 移动　·　Shift 加速　·　拖动环顾　·　Q 换景　·　E '+(chapter?'回正':'唤风')+'　·　H 隐藏界面';
 relocate(0);draw(.02)
}
function relocate(dir){
 walkPoint=(walkPoint+walks.length+dir)%walks.length;
 let [where,x,s,a]=walks[walkPoint];
 $('placeName').textContent=where;Object.assign(state,{x,s,y:ground(x,s),facing:a,speed:0});
 lookYaw=desiredYaw=a;lookPitch=desiredPitch=chapter===3?.32:.154;
 $('lookHint').style.opacity=1;actTime=0;
 $('walkUI').animate([{opacity:.33},{opacity:1}],{duration:600});
 $('view').animate([{opacity:.35},{opacity:1}],{duration:650});score.fx('grass2',.46,.81);
}
function callWind(){
 if(chapter){desiredYaw=0;desiredPitch=chapter===3?.32:.154;walkArm=5.6;return}
 let kind=walks[walkPoint][4];awaken(kind);state.glint=0;
 $('placeName').textContent={gold:'一阵金色的风',green:'树梢在说话',blue:'云海回旋'}[kind];
}
function cleanView(){
 const hidden=$('game').classList.toggle('clean');$('clean').textContent=hidden?'显示界面':'隐藏界面'
}
function walkCamera(center,baseYaw=0,rise=0){
 const yaw=baseYaw+lookYaw,arm=walkArm*cos(lookPitch);
 const lift=max(walkArm*sin(lookPitch),rise-.58);
 set(cam,center.x+sin(yaw)*arm,center.y+1.14+lift,center.z+cos(yaw)*arm);
 cam.rotation.set(-Math.atan2(lift,arm),yaw,0,'YXZ');
 cam.fov=cam.aspect<.91?71:60;cam.updateProjectionMatrix()
}
function drift(dt){
 const q=state,w=worlds[chapter];
 q.y=chapter===1?.315+waterY(q.x,q.s,clock):riseY(q.s)+.15*sin(clock*1.8);
 updateHero(dt);hero.rotation.y+=q.facing;
 walkCamera(hero.position);
 U.yaw.value=-sin(lookYaw)*.83;U.tilt.value=clamp(-cam.rotation.x-.10,-.16,.3);
 w.towns(q.s);w.animate(q);
 for(const a of w.hazards)a.o.visible=false;
 for(const a of w.lights)a.obj.visible=false;
 for(const a of w.locks)a.obj.visible=false;
 w.mail.visible=false;w.dust.geometry.setDrawRange(0,0);
 if(chapter===1)album.sail()
}
function wander(dt){
 let q=state;
 const key=(p,s)=>pressed.has('Key'+p)||pressed.has('Arrow'+s);
 let sx=stickX+Number(key('D','Right'))-Number(key('A','Left')),sy=stickY+Number(key('W','Up'))-Number(key('S','Down'));
 const len=Math.hypot(sx,sy),move=min(1,len);
 const boost=pressed.has('ShiftLeft')||pressed.has('ShiftRight')?1:smoothstep(.82,1,Math.hypot(stickX,stickY));
 const pace=mix(3.45,7.5,smoothstep(.32,.8,move));
 const speed=mix(pace,11.5,boost)*((chapter===1||chapter===2)?2.2:1);

 if(pressed.has('KeyZ'))desiredYaw+=dt;if(pressed.has('KeyX'))desiredYaw-=dt;
 lookYaw=approach(lookYaw,desiredYaw,14,dt);lookPitch=approach(lookPitch,desiredPitch,14,dt);
 let sn=sin(lookYaw),cs=cos(lookYaw);
 if(move>.01){
  let dx=(sx*cs-sy*sn)/len,ds=(sy*cs+sx*sn)/len;
  const angle=Math.atan2(-dx,ds),delta=angle-q.facing;
  q.facing+=Math.atan2(sin(delta),cos(delta))*(1-exp(-dt*12));
  const limit=[18,7,10,4.32][chapter];
  q.x=clamp(q.x+dx*speed*move*dt,-limit,limit);q.s=clamp(q.s+ds*speed*move*dt,0,chapter?pieces[chapter].length:meadowExtent);
  q.stride+=dt*min(4.3*speed*move,9.5+.66*speed*move,17.2)
 }
 q.speed=approach(q.speed,move*speed,14,dt);
 $('lookHint').style.opacity=1-smoothstep(5.4,7.2,actTime);
 if(chapter){
  U.dist.value=q.s;U.heroX.value=q.x;U.progression.value=0;
  if(chapter===3)room.stroll(dt);else drift(dt);
  windAudio(chapter===3?.014:.052,chapter===2?510:310);
  renderer.render(scene,cam);return
 }
 q.y=ground(q.x,q.s);
 const cx=q.x+sn*walkArm*cos(lookPitch),csd=q.s-cs*walkArm*cos(lookPitch);
 let high=q.y+1.22+walkArm*sin(lookPitch);
 for(let k=.2;k<=1.01;k+=.2){
  const land=ground(mix(q.x,cx,k),mix(q.s,csd,k));
  high=max(high,q.y+1.22+(land+1.09-(q.y+1.22))/k)
 }
 set(cam,cx,high,-csd);
 cam.fov=cam.aspect<.91?68:58;cam.rotation.set(-Math.atan2(high-q.y-1.18,walkArm*cos(lookPitch)),lookYaw,0,'YXZ');cam.updateProjectionMatrix();
 U.dist.value=q.s;U.heroX.value=q.x;U.tilt.value=(-cam.rotation.x-.105)*.78;U.yaw.value=0;
 U.height.value=0;U.progression.value=0;U.roam.value=1;
 colorStep(dt);updateWoods(q.s);updateHero(dt);score.update(dt,false);
 windAudio(.081+.042*sin(clock*.63)+.092*U.blue.value,410+165*sin(clock*.37));
 $('sunVeil').style.opacity=.28*U.gold.value;
 if(!q.tones.some(n=>n>.45))$('placeName').textContent=walks[walkPoint][0];
 renderer.render(scene,cam)
}
function initAct(){
 pieces[0].token='金彩';
 $('framer').onclick=crossFrame;
 $('cut').onclick=()=>chapter?album.skip():skipScene();$('allArt').onclick=()=>foyer.show(chapter);
 $('hideArt').onclick=()=>galleryList(false);
 $('revisit').onclick=$('unlock').onclick=enterWalk;
 $('leaveWalk').onclick=leaveField;$('clean').onclick=cleanView;
 $('landPrev').onclick=()=>relocate(-1);$('landNext').onclick=()=>relocate(1);$('windCall').onclick=callWind;
 const game=$('game'),stick=$('stick');
 function zeroHands(){pressed.clear();stickX=stickY=0;stickID=lookHand=null;stick.firstChild.style.transform='none'}
 function stickMove(e){
  let box=stick.getBoundingClientRect(),dx=e.clientX-box.left-box.width*.5,dy=e.clientY-box.top-box.height*.5;
  const a=max(32,Math.hypot(dx,dy));stickX=dx/a;stickY=-dy/a;
  stick.firstChild.style.transform='translate('+stickX*32+'px,'+(-stickY*32)+'px)'
 }
 stick.onpointerdown=e=>{if(act!=='walk')return;stickID=e.pointerId;stick.setPointerCapture(stickID);stickMove(e)};
 stick.onpointermove=e=>{if(e.pointerId===stickID)stickMove(e)};
 stick.onpointerup=stick.onpointercancel=e=>{if(e.pointerId===stickID){stickID=null;stickX=stickY=0;stick.firstChild.style.transform='none'}};
 game.addEventListener('pointerdown',e=>{
   if(act!=='walk'||e.target.closest('#stick,button,nav')||lookHand)return;
   game.setPointerCapture(e.pointerId);lookHand={id:e.pointerId,x:e.clientX,y:e.clientY,dx:desiredYaw,dy:desiredPitch}
 });
 game.addEventListener('pointermove',e=>{
   if(act!=='walk'||lookHand?.id!==e.pointerId)return;
   desiredYaw=lookHand.dx-(e.clientX-lookHand.x)*3.58/min(innerWidth,825);
   desiredPitch=clamp(lookHand.dy-(e.clientY-lookHand.y)*2.43/innerHeight,-.14,1.05);
 });
 for(let event of ['pointerup','pointercancel'])game.addEventListener(event,e=>{if(lookHand?.id===e.pointerId)lookHand=null});
 game.addEventListener('wheel',e=>{if(act==='walk')walkArm=clamp(walkArm+e.deltaY*.004,2.6,7.7)});
 window.addEventListener('blur',zeroHands);$('leaveWalk').addEventListener('click',zeroHands);
}


// Raw sRGB paint. The art is scanned from the bottom left in texture space.
// The river's light and the starry wind use the local direction field from
// paintCurrent. Disturbances are measured in original painting coordinates.
const inkLiveGL = `
float inkGrain(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float inkPulse(vec4 src){
 float age=max(0.,time-src.z);
 return src.w*(1.-smoothstep(.09,1.87,age));
}
vec2 inkTurn(vec2 v){return vec2(-v.y,v.x);}
vec2 inkTwist(vec2 p,float a){
 float s=sin(a),c=cos(a);
 return vec2(c*p.x-s*p.y,s*p.x+c*p.y);
}
float inkLuma(vec3 c){return dot(c,vec3(.264,.621,.115));}
vec3 inkSource(vec2 p){return texture2D(art,clamp(p,.001,.999)).rgb;}
// Each phase fades out before it wraps. The gradients of the source image
// are preserved on the raised side, without blurring the neighbouring ridges.
vec3 inkCarry(vec2 p,vec2 stepUV,float beat,float relief){
 float a=fract(beat)-.5,b=fract(beat+.5)-.5;
 float k=smoothstep(.045,.956,2.*abs(a));
 vec2 u=p-stepUV*a,v=p-stepUV*b;
 vec3 c=mix(inkSource(u),inkSource(v),k);
 vec2 lip=vec2(-.00081,.00125)+.009*inkTurn(stepUV);
 vec3 height=c-mix(inkSource(u+lip),inkSource(v+lip),k);
 return c+height*relief;
}
float inkEdge(vec2 p){
 vec2 q=min(p,1.-p);
 return smoothstep(.001,.031,min(q.x,q.y));
}
// Narrow, broken loops rather than a circular halo. The vertical compression
// follows perspective, so rings near the opposite bank lie nearly flat.
vec4 inkRipple(vec2 uv,vec4 src){
 float power=inkPulse(src);
 if(power<.001)return vec4(0.);
 float age=max(0.,time-src.z);
 vec2 delta=uv-src.xy;
 delta.y/=mix(.63,.28,smoothstep(.115,.56,uv.y));
 float d=length(delta);
 float rim=d-(.013+.234*age/(.72+age));
 float pulse=sin(130.*rim+.47*sin(69.*delta.x+age*4.));
 float envelope=(1.-smoothstep(.012,.071,abs(rim)))*power;
 float spread=power*(1.-smoothstep(.034,.28,d));
 vec2 unit=delta/(.012+d);
 vec2 drag=unit*(.024*pulse*envelope-.012*spread)*vec2(1.,.48);
 return vec4(drag,envelope*(.52+.48*pulse),spread);
}
vec3 inkAir(vec2 uv,vec4 src){
 float power=inkPulse(src);
 if(power<.001)return vec3(0.);
 float age=max(0.,time-src.z);
 vec2 q=(uv-src.xy)*vec2(1.,.787);
 float d=length(q);
 float k=power*(1.-smoothstep(.015,.241,d));
 float w=k*(.79+.21*sin(age*5.-33.*d));
 vec2 rotated=inkTwist(q,-.54*w);
 return vec3((rotated-q)*vec2(1.,1.27),k);
}
vec3 inkRiver(vec2 uv,vec3 mapV){
 float x=uv.x,y=uv.y;
 float edge=inkEdge(uv);
 float sky=smoothstep(.55,.65,y+.053*x);
 float shore=.532-.34*pow(max(0.,.45-x),2.)-.050*smoothstep(.51,1.,x);
 float water=smoothstep(.172,.299,y)*(1.-smoothstep(shore-.042,shore,y));
 // Keep the quay, boat, standing pair and rigging still.
 float groupMask=1.-smoothstep(.05,.102,abs(x-.761));
 water*=1.-groupMask*(1.-smoothstep(.187,.256,y));
 float hull=(1.-smoothstep(.124,.204,abs(x-.55)))*(1.-smoothstep(.022,.068,abs(y-.285-.63*(x-.54)*(x-.54))));
 float mast=(1.-smoothstep(.002,.008,abs(x-.503)))*(1.-smoothstep(.445,.476,y));
 water*=1.-max(hull,mast);
 vec4 wake=inkRipple(uv,touchA)+.51*inkRipple(uv,touchB)+.27*inkRipple(uv,touchC);
 vec3 wind=inkAir(uv,touchA)+.39*inkAir(uv,touchB)+.18*inkAir(uv,touchC);
 float wave=sin(y*109.-time*2.6+1.23*sin(x*23.+y*46.+time*.74));
 float swell=sin(y*217.+x*31.-time*3.8+1.73*wave);
 float line=inkGrain(floor(vec2(x*28.+wave,(y+sin(x*24.)*.001)*205.)));
 vec2 stir=vec2(.0051*wave+.0027*swell,.00144*sin(y*67.+x*41.+time*2.35));
 vec2 drift=(mapV.xy-.50196)*vec2(2.,2.55);
 vec2 p=uv+edge*(water*(stir*(1.+zoomIn*.7)+wake.xy)+sky*(wind.xy*.56+.00137*drift*sin(time*1.7+y*31.)));
 vec2 flow=(sky*drift*.025+vec2(.011,.0005)*water*(.51+.35*wave))*(1.+.45*zoomIn)*edge;
 float phase=time*.385+.069*sin(15.*x+26.*y)+.048*cos(y*47.-x*34.);
 vec3 col=inkCarry(p,flow,phase,.18+.15*sky*mapV.b+.13*water);
 float luminance=inkLuma(col);
 float lamp=smoothstep(.055,.4,col.r-.71*col.b)*smoothstep(.27,.79,luminance);
 float facet=smoothstep(.24,.88,line+.26*swell+.14*wave);
 float gleam=water*(.56+.44*sin(time*4.+x*31.+y*46.+wave));
 col+=lamp*gleam*(facet-.37)*vec3(.23,.192,.04);
 // Pick up a neighbouring reflection, then smear that gold out along the crest.
 vec3 ghost=inkSource(p+vec2(wave*.012+.011*swell,.003*wake.w));
 float crest=clamp(wake.z*(.46+.83*facet)*water,0.,1.);
 float amber=smoothstep(.089,.442,ghost.r-.71*ghost.b+lamp*.39);
 col=mix(col,mix(vec3(.47,.817,.92),vec3(1.,.904,.413),amber),crest*(.46+.22*amber));
 col+=vec3(.132,.083,.031)*water*lamp*wake.w;
 float twinkle=.55+.45*sin(time*2.75+36.*x+19.*y+.4*sin(time*4.+12.*x));
 float fleck=smoothstep(.061,.291,col.r-.70*col.b)*smoothstep(.42,.83,luminance);
 col+=vec3(.27,.205,.055)*sky*fleck*(twinkle+.93*wind.z);
 col+=wind.z*(.64+.36*swell)*(.05+.18*luminance)*mix(vec3(.92,.65,.203),vec3(.53,.796,1.),sky);
 return col;
}
// Eddies follow the two curling branches of the actual sky. Their displacement
// is tangential, with a separate, much slower movement of the illuminated edges.
vec2 inkGyre(vec2 uv,vec2 hub,float radius){
 vec2 delta=(uv-hub)*vec2(1.,.79);
 float r=length(delta);
 return inkTurn(delta)*vec2(1.,1.27)*(1.-smoothstep(.05,.97,r/radius)) / (.008+r);
}
vec3 inkNight(vec2 uv,vec3 mapV){
 float x=uv.x,y=uv.y;
 float floorY=.262+.031*sin(14.*x)+.177*smoothstep(.66,1.,x);
 float sky=smoothstep(floorY-.038,floorY+.06,y);
 float ink=inkLuma(inkSource(uv));
 float tower=(1.-smoothstep(.043,.119,abs(x-.201)))*(1.-smoothstep(.105,.248,ink));
 float mask=sky*inkEdge(uv)*(1.-tower);
 vec3 touch=inkAir(uv,touchA)+.39*inkAir(uv,touchB)+.17*inkAir(uv,touchC);
 vec2 flow=(mapV.xy-.50196)*vec2(2.,2.59);
 vec2 curls=inkGyre(uv,vec2(.432,.703),.174)-inkGyre(uv,vec2(.528,.652),.132)
           +inkGyre(uv,vec2(.685,.526),.117)+inkGyre(uv,vec2(.907,.833),.147)
           +inkGyre(uv,vec2(.351,.477),.082);
 float slow=sin(time*1.04+13.*x+17.*y);
 vec2 shift=(.042*flow+.017*curls)*mask*(1.+.46*zoomIn+.57*touch.z);
 vec2 p=uv+mask*(touch.xy+.0035*curls*slow+.0013*flow*cos(time+24.*y));
 float phase=time*.403+.17*sin(12.*x-4.*y)+.046*sin(16.*y+x*57.);
 vec3 col=inkCarry(p,shift,phase,.15+mask*mapV.b*.29);
 float shine=smoothstep(.084,.41,col.r-.67*col.b)*smoothstep(.36,.86,inkLuma(col));
 col+=vec3(.137,.096,.029)*shine*(.35+.65*sin(x*32.+y*26.+2.28*time)+touch.z);
 float colour=smoothstep(.025,.415,col.b-col.r);
 float glint=touch.z*(.38+.41*inkLuma(col)+.24*max(0.,slow));
 col+=glint*mix(vec3(.284,.192,.025),vec3(.059,.179,.251),colour);
 return col;
}
// Three light sources in 阿尔勒的卧室: window panes, wall pictures and quilt.
// Each mark is gated by the geometry of the object and the local pigment.
float inkRect(vec2 uv,vec2 centre,vec2 ext,float feather){
 vec2 delta=abs(uv-centre)-ext;
 return 1.-smoothstep(-feather,feather,max(delta.x,delta.y));
}
float inkHit(vec2 pos,vec2 ext){
 vec2 a=(touchA.xy-pos)/ext,b=(touchB.xy-pos)/ext,c=(touchC.xy-pos)/ext;
 return max(inkPulse(touchA)*(1.-smoothstep(.68,1.2,length(a))),
        max(inkPulse(touchB)*(1.-smoothstep(.68,1.2,length(b))),
            inkPulse(touchC)*(1.-smoothstep(.68,1.2,length(c)))));
}
vec3 inkBedroom(vec2 uv,vec3 mapV){
 float x=uv.x,y=uv.y;
 float edge=inkEdge(uv);
 vec2 windowCentre=vec2(.315,.868);
 float sash=inkRect(uv,windowCentre,vec2(.076,.145),.008);
 float openLight=inkHit(windowCentre,vec2(.126,.19));
 float bed=inkHit(vec2(.696,.442),vec2(.271,.306));
 float wall=inkHit(vec2(.49,.864),vec2(.105,.107));
 float framed=inkRect(uv,vec2(.49,.855),vec2(.054,.049),.013);
 float duvet=inkRect(uv,vec2(.529,.567),vec2(.046,.143),.018);
 vec3 touch=inkAir(uv,touchA)+.38*inkAir(uv,touchB)+.17*inkAir(uv,touchC);
 float press=sin(time*2.97-x*56.+y*13.)+.42*cos(time*3.61+y*61.);
 vec2 p=uv;
 vec2 pivot=vec2(.49,.94);
 p+=framed*(inkTwist(uv-pivot,.068*sin(time*5.5)*wall)-(uv-pivot));
 p+=vec2(.00083,.00198)*press*duvet*(1.+3.7*bed);
 p+=touch.xy*.044*edge;
 vec2 flow=(mapV.xy-.50196)*vec2(2.,2.53);
 vec3 col=inkCarry(p,flow*edge*(.0018+.005*duvet+.003*touch.z),time*.296+.087*sin(x*27.+y*31.),.17);
 float l=inkLuma(col);
 float grain=smoothstep(.16,.68,l);
 float ray=x+.314*y-.58+.011*sin(.52*time+2.*y);
 float beam=(1.-smoothstep(.061,.157,abs(ray)))*smoothstep(.008,.043,abs(ray+.002))*(1.-smoothstep(.735,.88,y));
 float stripe=.47+.53*sin(35.*ray+time*.86+1.4*sin(2.6*x+1.5*y));
 float daylight=.59+.29*sin(.83*time)+.12*sin(time*.47);
 col+=vec3(.248,.187,.057)*beam*grain*(.19+.8*stripe)*(.33+.67*daylight+openLight);
 col+=vec3(.334,.26,.082)*sash*grain*(.19+.26*daylight+.81*openLight);
 // Flecks turn in a slender band of daylight, each at a different depth.
 vec2 field=uv*vec2(37.,27.)+vec2(.176*sin(11.*y+time*.44),-.305*time);
 float n=inkGrain(floor(field));
 vec2 fleck=fract(field)-vec2(.2+.6*n,.52+.27*sin(1.78*time+n*72.));
 vec2 point=vec2(fleck.x+.32*fleck.y,fleck.y*.56);
 float dust=(1.-smoothstep(.012,.075,length(point)))*smoothstep(.57,.95,n);
 col+=vec3(.42,.37,.213)*beam*dust*(.43+.71*openLight);
 float warm=smoothstep(.052,.314,col.r-col.b);
 col+=vec3(.183,.099,.034)*(bed*duvet*(.8+.31*press)+touch.z*(.46+warm*.64));
 col+=vec3(.117,.141,.096)*touch.z*grain*(.58+.29*sin(time*3.-y*27.));
 col+=vec3(.235,.154,.066)*wall*framed*(.78+.21*press);
 // Raking light reveals the raised edges of the impasto within the beam.
 vec2 toLamp=(uv-torch.xy)*vec2(torch.z,1.);
 float rad=length(toLamp);
 float distanceToLamp=rad/(.235+.29*torch.w);
 float trace=dot(flow,toLamp)*.065;
 float shape=distanceToLamp+trace;
 float core=1.-smoothstep(.52,1.04,shape);
 float halo=exp(-2.07*shape*shape);
 float feather=.94+.06*cos(2.6*shape);
 float profile=clamp((.62*core+.48*halo)*feather,0.,1.);
 float soft=exp(-.72*shape*shape);
 vec3 dark=col*vec3(.39,.435,.56)+vec3(.012,.022,.053);
 vec3 warmPaint=col*vec3(1.048,1.017,.954)+vec3(.073,.057,.021);
 float ridge=dot(flow,normalize(toLamp+.0001))*.14;
 warmPaint+=vec3(1.,.82,.51)*(1.-grain*.55)*(ridge*.48+.067*halo);
 vec3 light=mix(dark,warmPaint,profile);
 light+=vec3(.22,.14,.038)*soft*(1.-profile)*(.66+.3*l);
 light+=vec3(.07,.044,.012)*dust*soft;
 return mix(light,col,.52*torch.w);
}
vec3 livingPrint(vec2 uv){
 vec3 mapV=texture2D(oilMap,uv).rgb;
 vec3 col;
 if(chapterNo<1.5)col=inkRiver(uv,mapV);
 else if(chapterNo<2.5)col=inkNight(uv,mapV);
 else col=inkBedroom(uv,mapV);
 return clamp(col,0.,1.);
}
`;


// A single folded letter. +Z is the front, keel at y=0, tips at x=±1.
function letterBoat(){
 if(letterBoat.paper)return letterBoat.paper.clone();
 const root=new T.Group();root.name='La lettre sur le Rhône';
 const sheet=canvasTex(1024,1024,c=>{
  let seed=1888;
  const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const wash=c.createLinearGradient(0,0,850,1024);
  for(let [at,t] of [[0,'#ffedb7'],[.27,'#fffbea'],[.62,'#fff4d2'],[1,'#efcb91']])wash.addColorStop(at,t);
  c.fillStyle=wash;c.fillRect(0,0,1024,1024);
  for(let j=0;j<21000;j++){
   c.fillStyle=j%3?'rgba(130,76,42,.071)':'rgba(255,255,248,.42)';
   c.fillRect(1024*rng(),1024*rng(),1+rng()*8,1+rng()*1.2)
  }
  // Long and short iron-gall pen marks. The words break at the paper folds.
  c.lineJoin=c.lineCap='round';
  function letterLine(x,y,n,angle){
   c.save();c.translate(x,y);c.rotate(angle);c.strokeStyle='#453335b8';c.lineWidth=2.1;
   for(let ch=0;ch<n;ch++){
    const width=4+rng()*6,height=5+rng()*7+(rng()<.17?9:0);
    const b=1.5*sin(.27*ch)+rng()*1.6;
    c.beginPath();c.moveTo(0,b);
    c.bezierCurveTo(width*.63,b-2,width*.79+5,b-height,3.4,b-height*.58);
    c.quadraticCurveTo(-1,b+3,width,b);c.stroke();
    c.translate(width+(rng()<.17?9:0),0)
   }
   c.restore()
  }
  for(let j=0;j<13;j++)letterLine(193+rng()*22,61+j*31,59+Math.floor(26*rng()),-.023);
  for(let j=0;j<9;j++)letterLine(72+rng()*28,575+j*31,86+Math.floor(30*rng()),.046);
  // Recessed ridge under the central fold, with a narrow paper-white lip.
  for(let y of [0,531]){
   const line=c.createLinearGradient(456,0,541,0);
   line.addColorStop(0,'#ba854600');line.addColorStop(.635,'#b5814970');
   line.addColorStop(.661,'#fffee6ee');line.addColorStop(1,'#fffdec00');
   c.fillStyle=line;c.fillRect(456,y,85,y?315:500)
  }
  // A tiny perforated olive-blue stamp with a sheaf of gold wheat.
  c.save();c.translate(600,248);c.rotate(.11);
  c.fillStyle='#fff9d9';c.fillRect(-47,-58,94,116);
  for(let t of [-1,1])for(let j=-5;j<=5;j++){
   c.beginPath();c.arc(46*t,j*10,4,0,tau);c.fill();
   if(abs(j)<5){c.beginPath();c.arc(j*10,t*57,4,0,tau);c.fill()}
  }
  c.fillStyle='#225776';c.fillRect(-40,-50,80,100);
  c.strokeStyle='#ffe7a3';c.lineWidth=2;c.strokeRect(-35,-45,70,90);
  c.font='11px GalleryDisplay';c.fillStyle='#fff5ba';c.textAlign='center';c.fillText('POSTES',0,-30);
  c.fillText('15',0,40);
  for(let t of [-1,0,1]){
   c.save();c.rotate(t*.37);
   c.beginPath();c.moveTo(0,27);c.lineTo(0,-18);c.stroke();
   for(let i=0;i<6;i++){
    c.fillStyle=i%2?'#ffe891':'#f3ad4a';c.beginPath();
    c.ellipse((i%2?1:-1)*4,-18+i*5,2.94,6,(i%2?1:-1)*.58,0,tau);c.fill()
   }
   c.restore()
  }
  c.restore();
  // A worn vermilion cancellation, cut off by the sloping edge of the sail.
  c.save();c.translate(398,228);c.rotate(-.29);
  c.fillStyle=c.strokeStyle='#b03021';c.globalAlpha=.92;
  for(let [rad,w] of [[108,9],[95,3],[66,4]]){
   c.beginPath();c.arc(0,0,rad,0,tau);c.lineWidth=w;c.stroke()
  }
  c.font='23px GalleryDisplay';c.textAlign='center';
  c.fillText('ARLES',0,-70);c.fillText('1888',0,9);
  for(let k of [-1,1]){c.fillText('✦',k*80,6);c.fillRect(-54,25*k,108,4)}
  for(let j=0;j<4;j++){
   c.beginPath();c.moveTo(109,j*15-24);c.bezierCurveTo(158,j*15-51,187,j*15-2,262,j*15-24);c.stroke()
  }
  c.restore()
 });
 sheet.anisotropy=4;
 const p=[],uv=[],col=[],idx=[];
 function facet(vertices,hue,map=0){
  let start=p.length/3,c=new T.Color(hue);
  for(const [x,y,z] of vertices){
   p.push(x,y,z);col.push(c.r,c.g,c.b);
   let u=512+x*(map===1?540:480),v=map===1?502-463*y:map===2?844-470*y:935-40*y;
   uv.push(u/1024,1-v/1024)
  }
  for(let i=2;i<vertices.length;i++)idx.push(start,start+i-1,start+i)
 }
 const peak=[0,1.018,0];
 for(let face of [-1,1]){
  const hem=[0,.316,.364*face],foot=[0,0,.201*face],ridge=[0,.216,.241*face];
  for(let side of [-1,1]){
   const nose=[side,.573,0],chine=[.526*side,0,.136*face],crease=[.62*side,.43,.167*face];
   const start=[.667*side,.156,0],bottom=[side*.54,.032,0],center=[0,.018,0];
   const lit=face*side>0;
   // The central sheet opens into a four-sided tent above the hollow hull.
   facet([start,peak,ridge],lit?'#fffce9':'#ddd0ba',1);
   facet([ridge,start,center],lit?'#c79068':'#b98567');
   facet([center,foot,chine,bottom],'#96634d');
   facet([bottom,nose,start],'#c99560');
   // A pair of triangular reverse folds meet under each pointed end.
   facet([hem,foot,chine],lit?'#fff9de':'#e2d4c1',2);
   facet([hem,chine,crease],lit?'#f8dfac':'#fffce6',2);
   facet([crease,chine,nose],lit?'#fffcea':'#efcd9d',2);
   facet([chine,bottom,nose],lit?'#b2774d':'#956149');
   const inner=t=>[t[0],t[1]-.017,t[2]*.928];
   for(let [a,b] of [[hem,crease],[crease,nose]]){
    facet([a,b,inner(b),inner(a)],'#fffce8');
    facet([inner(a),inner(b),start,ridge],'#be8862')
   }
   const thin=t=>[t[0],t[1]-.022,t[2]+face*.004];
   facet([hem,crease,thin(crease),thin(hem)],'#fffdf7');
   facet([crease,nose,thin(nose),thin(crease)],'#fff7c5')
  }
 }
 const geo=new T.BufferGeometry();
 attr(geo,'position',p,3);attr(geo,'color',col,3);attr(geo,'uv',uv,2);geo.setIndex(idx);
 mesh(root,geo,basic(0xffffff,{map:sheet,vertexColors:true,side:T.DoubleSide}));
 letterBoat.paper=root;return root.clone()
}

// The print, its torn edges, and the folded letter share a single time line.
