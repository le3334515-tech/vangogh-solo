// The music is a continuously playing recording. No collection, flight or
// animation callback changes its tempo, or asks it to add a note.
const score=(()=>{
/* @INJECT:assets/soundbank.js */
 let initialized=false,bed,shore,noise,previousPick=-10,lastStep=-10,stepIndex=0,scoreOn=true;
 let lastWater=0,focus=false,transport=0,master;
 try{scoreOn=localStorage.getItem('wind.music')!=='off'}catch{}
 function volume(){
   if(!master)return;
   const now=audioCtx.currentTime;
   const target=phase==='pause'?.21:phase==='intro'?.43:phase==='walk'?.56:phase==='finish'?.39:.52;
   master.gain.setTargetAtTime(!document.hidden&&scoreOn?target*(focus?.61:1):0,now,document.hidden?.023:!scoreOn?.048:.23);
   let chosen=chapter===1||chapter===2?'scorenight':'scoreday';
   if(!stems[chosen])chosen=Object.keys(stems)[0];
   for(let k of Object.keys(stems))stems[k].gain.setTargetAtTime(k===chosen?1:0,now,k===chosen?.52:.098)
 }
 function toggleMusic(){scoreOn=!scoreOn;volume();try{localStorage.setItem('wind.music',scoreOn?'on':'off')}catch{}}
 function installTrack(key,buffer){
  const player=audioCtx.createBufferSource(),fader=audioCtx.createGain();
  player.buffer=buffer;player.loop=true;player.loopEnd=buffer.duration;
  fader.gain.value=0;player.connect(fader).connect(master);
  const t=audioCtx.currentTime+.035;if(!transport)transport=t;
  player.start(t,(t-transport)%buffer.duration);
  stems[key]=fader;volume()
 }
 // A single bristle dab, from two moving bands of noise and an extremely
 // short damped tap. Always the same timbre and pitch, no scale or arpeggio.
 function bristles(key,duration,low,high,attack,fall,body=0){
  const sr=audioCtx.sampleRate,b=audioCtx.createBuffer(1,Math.ceil(sr*duration),sr);
  const a=b.getChannelData(0);
  let x=0,y=0,z=0,peak=.0001,seed=972189;
  const p=1-exp(-tau*low/sr),r=1-exp(-tau*high/sr);
  for(let j=0;j<a.length;j++){
    const t=j/sr,f=t/duration;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const n=seed/2147483648-1;
    x+=p*(n-x);y+=r*(n-y);z+=r*(y-x-z);
    const env=(1-exp(-t/attack))*exp(-t/fall)*(1-smoothstep(.67,1,f));
    const pad=body*(.69*sin(tau*468*t)+.24*sin(tau*892*t+.32)+.07*sin(tau*1571*t))*exp(-t/.016);
    a[j]=env*(z*(.77+.15*sin(t*113)+.08*sin(t*329))+pad);
    peak=max(peak,abs(a[j]));
  }
  for(let j=0;j<a.length;j++)a[j]/=peak;
  clips[key]=b
 }
 function init(){
  if(initialized||!audioCtx)return;initialized=true;
  master=audioCtx.createGain();master.gain.value=0;master.connect(audioCtx.destination);
  for(const key in bank){
   const bytes=Uint8Array.from(atob(bank[key]),s=>s.charCodeAt(0));
   audioCtx.decodeAudioData(bytes.buffer).then(buffer=>{
    clips[key]=buffer;
    if(key.startsWith('score'))installTrack(key,buffer)
   }).catch(()=>{if(key.startsWith('score'))console.warn('配乐解码失败',key)})
  }
  bristles('dab',.139,420,2170,.0046,.031,.119);
  bristles('silk',.44,392,2670,.031,.103);
  bristles('air',1.64,218,1150,.21,.58);
  bristles('leaf',.72,815,3190,.042,.18);
  bristles('felt',.24,80,470,.0034,.061);
  noise=audioCtx.createBuffer(1,audioCtx.sampleRate*4,audioCtx.sampleRate);
  const arr=noise.getChannelData(0);let prev=0;
  for(let i=0;i<arr.length;i++){prev=prev*.93+.085*(Math.random()-.5);arr[i]=prev*(.67+.33*sin(tau*i/arr.length*2))}
  const node=audioCtx.createBufferSource();node.buffer=noise;node.loop=true;
  bed=audioCtx.createGain();bed.gain.value=0;shore=audioCtx.createBiquadFilter();shore.type='bandpass';shore.frequency.value=860;shore.Q.value=.46;node.connect(shore).connect(bed).connect(bus);node.start();
  document.addEventListener('visibilitychange',()=>{
    volume();
    if(document.hidden)audioCtx.suspend().catch(()=>{});
    else audioCtx.resume().catch(()=>{})
  });
  volume()
 }
 function fx(key,level=.4,rate=1,delay=0){
  if(!on||!audioCtx||!(key==='water'?noise:clips[key]))return;
  const n=audioCtx.createBufferSource(),gain=audioCtx.createGain(),t=audioCtx.currentTime+delay;
  n.buffer=key==='water'?noise:clips[key];n.playbackRate.value=rate;gain.gain.value=level*(key==='flip'?.38:key==='close'?.42:key==='silk'||key==='leaf'?.58:key==='felt'?.79:1);
  if(key==='water')gain.gain.exponentialRampToValueAtTime(.001,t+.75);
  n.connect(gain).connect(bus);n.start(t);if(key==='water')n.stop(t+.78)
 }
 function pickup(){
  if(!audioCtx||!on)return;
  const t=audioCtx.currentTime,space=t-previousPick;if(space<.156)return;
  previousPick=t;
  fx('dab',(space<.43?.078:.107)*(state.focus>0?.54:1));
 }
 // A soft question on discovery, resolved a fifth higher on collection.
 function chime(notes){
  const start=audioCtx.currentTime;
  for(const [k,hz] of notes.entries()){
   const t=start+k*.125,n=audioCtx.createOscillator(),g=audioCtx.createGain();
   n.frequency.value=hz;n.type='sine';g.gain.setValueAtTime(.0001,t);
   g.gain.exponentialRampToValueAtTime(.076,t+.026);
   g.gain.exponentialRampToValueAtTime(.0001,t+.94);
   n.connect(g).connect(bus);n.start(t);n.stop(t+1)
  }
 }
 function cue(kind){
  if(!audioCtx||!on)return;
  switch(kind){
   case 'discovery':fx('leaf',.26,.85);chime([392,587.33]);break;
   case 'reward':fx('silk',.19,1.04);chime([523.25,659.25,783.99,880]);break;
   case 'stamp':fx('felt',.15,1.25);fx('silk',.083,1,.05);break;
   case 'ring':fx('silk',.078,1.17);break;
   case 'lift':case 'rush':fx('air',.097,1.1);fx('cape',.24,.86);break;
   case 'impact':fx('felt',.21,.85);fx(chapter===1?'water':'plank',chapter===1?.97:.21,.88);break;
   case 'miss':fx('close',.38,.8);break;
   case 'listen':fx('silk',.104,.63);break;
   case 'blue':fx('air',.147,.73);fx('silk',.078,.69);break;
   case 'gold':fx('silk',.115,.82);fx('leaf',.07,.71,.14);break;
   case 'green':fx('leaf',.12,.91);fx('leaf',.081,.69,.24);fx('grass1',.31,.86,.2);break;
   case 'red':fx('air',.085,.93);fx('flip',.34,.75);break;
   case 'letter':fx('silk',.066,.74,.11);break;
   case 'complete':fx('open',.24,1);fx('air',.086,1.1);break
  }
 }
 function mode(what){
  if(bed)bed.gain.setTargetAtTime(0,audioCtx.currentTime,.13);
  previousPick=lastStep=-10;focus=false;volume()
 }
 function update(dt,air){
  if(!audioCtx)return;
  const q=state,t=audioCtx.currentTime;
  if(!!q.focus!==focus){focus=!!q.focus;volume()}
  if(!on)return;
  if(!air&&q.air)fx(chapter===1?'water':'cape',chapter===1?.78:.22,1.15);
  if(air&&!q.air){fx(chapter===1?'water':chapter===3?'plank':'grass2',chapter===1?1.3:.23,.83);lastStep=t}
  if(chapter===1&&bed&&t-lastWater>.056){
   lastWater=t;bed.gain.setTargetAtTime(q.air?.04:.17+.21*q.boost+.018*abs(q.vx),t,.17);
   shore.frequency.setTargetAtTime(790+290*sin(clock*2.6)+130*q.boost,t,.25)
  }
  if(!q.air&&q.speed>1&&t-lastStep>((q.walk?.367:chapter===0?.26:.31)-q.boost*.045)*(q.focus?1.36:1)&&(chapter===0||chapter===3)){
    stepIndex=(stepIndex+1+floor(Math.random()*2))%3;
    fx((chapter===0?'grass':'wood')+stepIndex,(q.walk?.15:(chapter===3?.061:.094))+q.boost*.018,1.04+Math.random()*.095);
    lastStep=t
  }
 }
 return {init,update,mode,fx,pickup,cue,clips,toggleMusic,musicOn:()=>scoreOn}
})();

// At the edge of the wheat field the child hops down from the fence.
const arrival=(()=>{
 const stage=group(wheatStage),mark=group(stage);stage.visible=false;
 const base=ground(0,0),foot=(x,z)=>soil(x,-z)+.055;
 const pos=[[-.82,.56,-2.78],[.82,.34,2.53]];
 const yBench=foot(.82,.34)+.842;
 const smooth=u=>{u=clamp(u);return u*u*(3-2*u)};
 const E=(a,b,u)=>smooth((u-a)/(b-a));
 let built=false,active=false,kid;
 const pools=[],butterflies=[];
 let sparkle;
 function compose(){
   if(built)return;built=true;
   let z0=.20,x0=.927;
   const fence=group(stage,x0,yBench,z0);fence.rotation.y=-.61;
   // Warm straw-coloured seasoned chestnut with chipped dark edges and copper pegs.
   let seed=17391;
   const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
   const wood=canvasTex(512,128,(g,w,h)=>{
     g.fillStyle='#be8146';g.fillRect(0,0,w,h);
     for(let i=0;i<750;i++){
       let x=600*rnd()-120,y=128*rnd(),len=8+260*rnd();
       g.lineWidth=(rnd()**3)*6+.5;
       g.strokeStyle=['#6d341b','#eeaf58','#f4ca7a','#592b19','#964523','#49342b'][i%6];g.globalAlpha=.11+rnd()*.33;
       g.beginPath();g.moveTo(x,y);
       g.quadraticCurveTo(x+len*.38,y-7*rnd(),x+len,y+6*rnd()-1);g.stroke()
     }
     for(let i=0;i<8;i++){
       let x=rnd()*495,y=rnd()*124;g.strokeStyle='#592f23';g.globalAlpha=.63;
       for(let j=0;j<3;j++){g.lineWidth=1.8;g.beginPath();g.ellipse(x,y,11+9*j,2+3*j,-.024,0,tau);g.stroke()}
     }
   });
   wood.anisotropy=4;
   const woodMat=new T.MeshLambertMaterial({map:wood});
   function plank(x,y,len,thick,depth,rot){
     const p=group(fence,x,y,0);p.rotation.z=rot;
     box(p,woodMat,0,0,0,len,thick,depth);
     box(p,'#e6b469',0,thick*.46,depth*.5,len,.012,.009);
     box(p,'#5b3924',0,-thick*.466,depth*.5,len,.013,.01);
   }
   plank(1.27,-.069,3.53,.136,.266,.002);
   plank(1.27,-.471,3.55,.102,.171,-.011);
   for(let x of [-.356,.648,2.72]){
     plank(x,-.482,1.373,.14,.128,pi*.5-.024);
     box(fence,'#8b5533',x-.013,-.451,.157,.126,1.29,.09);
     box(fence,'#e4b767',x-.012,.184,.157,.138,.033,.1);
     for(let y of [-.065,-.46]){
       ball(fence,'#482b1c',x-.013,y,.21,.028,.027,.014);
       ball(fence,'#d6a557',x-.013,y+.009,.214,.016,.015,.015);
     }
     for(let j=0;j<3;j++){
       let cord=mesh(fence,new T.TorusGeometry(.122,.011,5,16),'#e8b767',x-.011,.047+.022*j,.061);
       cord.rotation.set(pi/2+.065,.04*j,.03);cord.scale.y=1.38
     }
   }
   // A clump of curled leaves and vermilion poppies beside the leaning post.
   for(let i=0;i<23;i++){
     let x=.31+rnd()*1.9,z=.19+rnd()*.66,h=.32+rnd()*.72;
     let ax=.38*rnd()-.19;
     cable(fence,'#475125',[[x,-1,z],[x+ax*.4,-.87+h*.4,z],[x+ax,-.91+h,z-.02]],.009);
     for(let d of [-1,1]){
       let leaf=ball(fence,i%3?'#768441':'#405033',x+ax*.38+d*.072,h*.46-.91+.086*d,z,.032,.119,.016);
       leaf.rotation.z=-d*.75
     }
     if(i%3===0){
       let poppy=group(fence,x+ax,h-.91,z-.019);poppy.rotation.x=-rnd()*1.4;
       for(let j=0;j<5;j++){
         let a=j*tau/5;ball(poppy,j%2?'#fb5b23':'#d52e1b',.032*sin(a),.032*cos(a),.022,.038,.049,.02).rotation.z=-a
       }
       ball(poppy,'#281c21',0,0,.045,.024)
     }
   }
   // Bake the fixed pegs, straps, foliage and poppies in the fence frame.
   for(const p of [...fence.children])if(p.isGroup){
     for(const o of [...p.children])fence.attach(o);
     fence.remove(p)
   }
   courseBatch(fence);
   const shadeTex=canvasTex(128,128,g=>{
     const f=g.createRadialGradient(64,64,0,64,64,64);
     f.addColorStop(0,'#342215ff');f.addColorStop(.32,'#3d2c20a8');f.addColorStop(1,'#4f311400');
     g.fillStyle=f;g.fillRect(0,0,128,128)
   });
   function contact(x,z,w,d){
     let o=mesh(stage,new T.PlaneGeometry(w,d),basic(0xffffff,{map:shadeTex,transparent:true,depthWrite:false}),x,foot(x,z)+.014,z);
     return o
   }
   function restShadow(o,x,z){
     set(o,x,foot(x,z)+.025,z);
     const dx=foot(x+.5,z)-foot(x-.5,z),dz=foot(x,z+.5)-foot(x,z-.5);
     o.quaternion.setFromUnitVectors(new V(0,0,1),new V(-dx,1,-dz).normalize())
   }
   for(let x of [-.35,.65,2.7]){
     let z=z0+.573*x;restShadow(contact(0,0,.71,.79),x0+.82*x,z)
   }
   pools.push({o:contact(0,0,1.02,1.36),set:restShadow});
   const lamp=canvasTex(128,128,g=>{
     const f=g.createRadialGradient(64,64,0,64,64,64);
     f.addColorStop(0,'#ffdc74aa');f.addColorStop(.6,'#ffc14b42');f.addColorStop(1,'#ffc14800');
     g.fillStyle=f;g.fillRect(0,0,128,128)
   });
   sparkle=add(stage,new T.Sprite(new T.SpriteMaterial({map:lamp,transparent:true,blending:T.AdditiveBlending,opacity:.61,depthWrite:false})));
   sparkle.scale.setScalar(2.61);
   for(let k=0;k<2;k++){
     const body=group(stage),wings=[];
     ball(body,'#544024',0,0,0,.009,.009,.039);
     for(let sign of [-1,1]){
       let wing=group(body);
       ball(wing,k?'#f7b91a':'#ffe8a0',sign*.04,0,-.019,.044,.006,.031);
       ball(wing,k?'#fc9211':'#f9af26',sign*.033,.002,.024,.027,.005,.021);
       wings.push(wing)
     }
     butterflies.push({body,wings})
   }
 }
 // Dialogue beats, shared between the two rigs. All limb motion is in joint space.
 function perform(d){
   const index=1,goodbye=false;
   let child=!!index,rig=kid.rig;
   const {pelvis,hipY,body,neck,hat,hips,bag,eyes,ribbons}=rig;
   const actor=mark,t=clock+index*.83,A=1;
   const [X,Z,Yaw]=pos[index];
   let breath=sin(t*(child?3.52:2.84)),watch=E(.18,.84,A);
   let turn=E(child?.29:.18,child?.89:.82,d);
   let hop=child?clamp((d-.205)/.403):0;
   let airborne=sin(pi*hop),lean=child?sin(pi*clamp(d/.294)):0;
   let bounce=sin(pi*clamp((d-.583)/.161));
   let onRail=child?1-E(.19,.44,d):0;
   let sway=sin(4.25*t),still=1-E(.015,.26,d);
   let walk=child?E(.61,.715,d)*(1-E(.90,1,d)):E(.24,.45,d)*(1-E(.91,1,d));
   let cycle=(child?d-.60:d-.26)*(child?15.8:13.75);
   let step=sin(cycle)*walk,climb=cos(cycle);
   let x=child?mix(X,.143,E(.168,.607,d))*(1-E(.611,1,d)):X*(1-E(.238,.892,d));
   let z=child?mix(Z,.752,E(.209,.606,d))*(1-E(.612,1,d)):Z*(1-E(.421,1,d))+.14*sin(pi*clamp((d-.16)/.34));
   let footY=foot(x,z);
   let y=child?mix(yBench+.066-hipY*.84,footY,E(.2,.61,d))+.333*airborne-.083*bounce:footY;
   y=mix(y,base,E(.64,1,d));
   set(actor,x,y,z);actor.rotation.set(0,mix(Yaw,0,turn)+(child?.021:-.053)*sin(t*.93)*still,0);
   let shadow=pools[0];
   shadow.set(shadow.o,x+.042,z+.02);shadow.o.material.opacity=(child?.63:.9)-airborne*.45;
   shadow.o.position.y=mix(shadow.o.position.y,base+.056,E(.62,1,d));
   let satchel=child?0:still*(.47+.47*sin(t*1.65));
   let pat=child?0:(.6+.4*cos(d*54))*sin(pi*clamp(d/.365));
   let welcome=child?watch*E(.24,.89,cos(t*1.33)):0;
   let waitWave=still*max(welcome,Number(goodbye));
   pelvis.position.set(.018*step,hipY+.006*still+.012*walk*(1-cos(2*cycle))-.046*lean,0);
   pelvis.rotation.set(0,.068*step,.018*breath*still);
   body.rotation.set(-.053-.16*walk-.35*lean-.18*bounce-.096*airborne,.112*still*sin(t*.8)-.13*step+.133*satchel,.054*still*sin(t*.994)-.105*pat);
   body.position.y=.007*breath*still;
   const glance=child?-.49:.60;
   neck.rotation.set(.064+.035*breath+.119*gate(t,child?.1:1.38)*still-.32*(satchel+pat),mix(glance,(child?.28:-.23),watch)*still+.086*step+.075*sin(t),.061*cos(.83*t)*still-.049*step);
   hat.rotation.set(.03+.018*breath+.075*lean,0,-.06+.047*sin(t*.957)+.083*step);
   for(let eye of eyes)eye.scale.y=1-.96*max(0,1-abs((t*1.19+1.31)%4.49-1.55)/.115);
   if(child){bag.rotation.set(0,.025*step,.018*breath);kid.token.rotation.z=.17*breath}
   else{
     bag.rotation.set(-.043-.092*abs(step)-.147*pat,.068*satchel,.135+.105*pat+.062*step);
     bag.position.y=.10+.018*pat+.013*satchel
   }
   for(let {d:side,hip,knee,ankle,arm,elbow,hand} of hips){
     let out=side===1;
     let swing=side*step,up=max(0,side*climb)*walk;
     let tilt=.073+.081*side+.586*swing+.149*up+.112*walk;
     let kneeX=-.1-.072*walk-.705*up,ankleX=-tilt-kneeX-.38*up;
     if(child){
       tilt=mix(tilt,1.51+.081*sway*side,onRail)+airborne*(.46+.31*side)+.41*bounce;
       kneeX=mix(kneeX,-1.56+.45*side*sway+.091*breath,onRail)-airborne*(.716+.261*side)-.84*bounce;
       ankleX=mix(ankleX,-.163-.126*side*sway,onRail)-.23*airborne+.43*bounce;
     }
     hip.rotation.set(tilt,side*.068*onRail,side*.067*onRail,'XYZ');
     knee.rotation.x=kneeX;ankle.rotation.set(ankleX,-side*.089,-.026*side);
     let rotX=.066*side-.52*swing-.22*walk,rotZ=side*(.19+.031*breath+.094*walk);
     let rotL=.27+.38*walk;
     if(child){
       rotX+=.28*onRail-.67*lean-.236*side*airborne;
       rotZ+=side*(.14*onRail+.972*airborne+.27*bounce);
       rotL+=.344*onRail;
     }else if(!out){
       rotX-=.32*satchel+.56*pat;
       rotZ-=.065*pat;
       rotL-=.49*satchel+.06*pat
     }else{
       rotX+=.062*satchel;
       rotL+=1.38*satchel
     }
     let greetingHand=side===(child?1:-1)?waitWave:0;
     arm.rotation.set(rotX+.32*greetingHand,0,mix(rotZ,side*(2.13+.217*sin(clock*5)),greetingHand));
     elbow.rotation.set(rotL+.16*greetingHand,(!child&&out?.62*satchel:0),side*(.385+.431*sin(clock*7))*greetingHand,'YXZ');
     hand.rotation.set(-.098,0,.29*greetingHand*cos(clock*8))
   }
   ribbons(true,.0,0,0,.49*sin(clock*1.4-.32*index)+.327)
 }
 function gate(t,o){return E(.26,.97,sin(.67*t+o))}
 function frame(d){
   const portrait=cam.aspect<.88;
   if(cam.view?.enabled)cam.clearViewOffset();
   let frac=E(.062,1,d),settle=E(.18,1,d),u=1;
   const vf=portrait?55:43;
   const span=max(3.22,1.80/cam.aspect);
   let dist=span/(2*Math.tan(vf*pi/360));
   let az=portrait?.077:.167;
   let a=u*az+(.021)*sin(clock*.684);
   let targetX=u*(portrait?.79:.65),targetY=base+.68;
   let xx=targetX+dist*sin(a);
   let yy=base+1.33+.034*sin(clock*.74);
   let zz=.43+dist*cos(a)+.083*sin(clock*.631);
   let pitch=Math.atan2(targetY-yy,sqrt((zz-.43)**2+(xx-targetX)**2));
   cam.fov=mix(vf,56+(cam.aspect<.9?10:0),settle);cam.updateProjectionMatrix();
   set(cam,mix(xx,0,frac),mix(yy,base+2.97,settle),mix(zz,6.28,settle));
   cam.rotation.set(mix(pitch,-.105,settle),mix(a,0,frac),0,'YXZ');
   U.tilt.value=(-cam.rotation.x-.105)*.78;U.yaw.value=-cam.rotation.y*.145;
   cam.updateMatrixWorld(true)
 }
 function draw(dt,d=0){
   if(!active)enter();
   d=clamp(d);perform(d);
   sparkle.material.opacity=(1-E(.014,.385,d))*(.44+.057*sin(clock*3));
   set(sparkle,pos[1][0],base+1.043,-.27);
   for(let k=0;k<2;k++){
     const {body,wings}=butterflies[k],t=clock+k*4.64;
     set(body,(k?1.72:-1.87)+sin(t*1.43)*.63,base+1.07+.236*cos(t*2.68),-.323-.76*sin(t*1.41));
     body.rotation.set(.17*sin(t*2),t*1.26-.1,-.26*cos(t*2.5));
     wings[0].rotation.z=sin(clock*33+k)*.91-.29;wings[1].rotation.z=-wings[0].rotation.z
   }
   frame(d);
 }
 function enter(){compose();kid=runners.stage(true);mark.add(kid.root);active=stage.visible=true;draw(0)}
 function leave(){
   if(!active)return;active=stage.visible=false;runners.stage(false);
   for(let k of kid.rig.hips){k.elbow.rotation.set(0,0,0,'XYZ');k.hand.rotation.set(0,0,0);k.hip.rotation.order='XYZ'}
   set(hero,0,base,0);hero.rotation.set(0,0,0);
 }
 return {enter,draw,leave}
})();

// A single clue plus the signature manoeuvre is enough to clear a route.
// Pickups persist immediately, including those from unsuccessful attempts.
function missionDone(){return state.lifts>=1&&savedLetters()>0}
// Pause keeps the painting visible underneath the instructions.
function completePage(){
 const q=state,n=archive[chapter],b=pieces[chapter],parts=savedLetters();
 $('chapter').lang='en';$('chapter').textContent=chapterName(chapter)+'   /   '+b.en;
 $('card').scrollTop=0;$('edition').scrollTop=0;
 $('pauseMotion').hidden=!touch;
 $('overlay').classList.add('resting');
 $('heading').textContent='稍歇片刻';
 $('desc').textContent=(parts?(q.lifts?'目标已完成，抵达终点即可':'已拿到'+n.item+'，接下来'+n.verb):briefFor(chapter))+'。\n'+(touch?motion.guide()+'转向。':'← → 转向。')+(chapter===2?(touch?'按住上升键，松开下降。':'按住空格上升，松开下降。'):'可二段跳，长按滑翔。');
 $('dstory').textContent=(touch?'点静听':'按 Shift 静听')+(chapter?'可放慢时间。跟随光圈，靠近拾取。':'能唤回附近的速写。')+'已收下的碎片会保留。';
 $('back').textContent='返回画廊';
}

































































const curtain=$('story');
curtain.addEventListener('close',()=>{if(!curtain.open)summer.stop()});
function dismissPanels(){
 summer.stop();
 interlude.close();
 stopMending();
 if(!$('folio').hidden)closeFolio();
 if(curtain.open)curtain.close();
}
function openEnding(){
 if(inStore.returned){foyer.show();showEpilogue();return}
 if(!allClear()){foyer.show();return}
 timePassage()
}
function timePassage(){
 if(!allClear())return;
 if(phase!=='museum')foyer.show();
 else dismissPanels();
 if(!restored(2)){interlude.show(2,'bridge');return}
 score.fx('air',.23,.58);score.fx('open',.35,.78,.26);
 nightLine('四条线索把我带到了阿尔勒。\n那扇绿窗还亮着。文森特在等我。',[
  ['把《星月夜》还给文森特',returnPainting],['回画廊',()=>curtain.close()]
 ])
}
function nightLine(text,actions){
 storySheet('<div class="voices"><h2 id="storyTitle"></h2><div></div></div>','quiet');
 $('storyTitle').textContent=text;
 const list=curtain.querySelector('.voices div');
 for(const [i,[label,action]] of actions.entries()){
  const b=paperButton(list,'voice'+i,label,()=>{score.fx('flip',.27,.83);action()});
  if(!i)b.focus({preventScroll:true})
 }
}
function storySheet(html,mode=''){
 summer.stop();
 if(!$('folio').hidden){stopMending();closeFolio()}
 galleryList(false);
 curtain.className=mode;curtain.innerHTML=html;
 if(!curtain.open)curtain.showModal();
 curtain.scrollTop=0;
 curtain.querySelector('button')?.focus({preventScroll:true});
}
function returnPainting(){
 if(!allClear()||!restored(2)){timePassage();return}
 nightLine('“明天，你还来吗？”',[
  ['“来。你教我画风。”',()=>answer('“那你带支蓝铅笔来。”')],
  ['把草帽留在椅子上',()=>answer('“好，这个座位给你留着。”')]
 ]);
 function answer(line){
  nightLine(line,[['门外响起了脚步声',()=>{
   score.fx('wood0',.32,.79);score.fx('wood1',.33,.86,.4);
   nightLine('“提奥，你收到我的信了。”',[['“哥哥，我来了。”',()=>{
    nightLine('“今晚留下来，好吗？\n明早，陪我去找医生。”',[['“好。明天见。”',finish]])
   }]])
  }]])
 }
 function finish(){
  inStore.returned=true;saveBook();
  foyer.show();score.cue('complete');showEpilogue()
 }
}
function showEpilogue(){
 if(!inStore.returned)return;
 const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
 const letter=icon('M3 6h18v13H3z M3 6l9 7 9-7');
 const eye=icon('M1.5 12Q12-3 22.5 12 12 27 1.5 12ZM15.2 12a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 0 1 6.4 0');
 const replay=icon('M4 11a8 8 0 1 1 2.5 7M4 5v6h6');
 const brush=icon('M9 14c-6-1-3 6-7 6 5 2 10 0 10-3z M9 14C14 7 21 2 22 2S18 11 12 17');
 storySheet(`<section class="last">
  <div class="canvasStand">
   <div id="masterwork" role="group" aria-label="白胡子的文森特在麦田里看孩子画画。点画架作画，拖动画面环顾四周。"></div>
   <button id="paintHere" aria-label="在画架上给梵高画画或写字">${brush}<span>我也来画</span></button>
  </div>
  <article>
   <header class="endHeading">
    <div class="endKicker"><h2 id="storyTitle" lang="en">Epilogue</h2><small>虚构结局</small></div>
    <div class="extraYears" lang="en"><b>47</b> <i>more years</i>
     <svg viewBox="0 0 70 46" aria-hidden="true" fill="currentColor">
      <path d="M4 32Q26 31 37 16 28 32 4 32M18 37Q43 33 46 25 37 36 18 37"/>
      <path class="spark" d="M44 1Q44 11 52 11 44 12 42 21 43 12 34 12 43 11 44 1M57 17Q57 22 62 22 57 23 56 28 56 23 51 23 56 22 57 17"/>
     </svg>
    </div>
    <p>你救下了文森特，他画到了 <strong>84</strong> 岁。</p>
   </header>
   <blockquote id="received" role="status"></blockquote>
   <div class="endActions">
    <button id="toGallery">${icon('M20 12H4m7-7-7 7 7 7')}<span>回画廊</span></button>
    <button id="rewind">${replay}<span>重温终章</span></button>
    <div id="afterword"></div>
    <button id="fullArt" aria-label="隐藏界面" title="隐藏界面" aria-pressed="false">${eye}</button>
   </div>
  </article>
 </section>`,'exhibit');
 summer.start($('masterwork'));
 const sheet=curtain.querySelector('section');
 const turn=$('afterword');
 if(allNotes()){
  const back=document.createElement('div');back.id='canvasBack';back.hidden=true;
  back.innerHTML='<div class="backCard"><small>麦田边　·　第二天清晨</small><p>第一阵风是你画的。<br>所以，这里也得签上你的名字。</p><i lang="en">Vincent</i><strong>和　我</strong></div>';
  $('masterwork').after(back);
  const note=paperButton(turn,'turnCanvas','',()=>{
   const flipped=sheet.classList.toggle('verso');
   $('masterwork').hidden=flipped;back.hidden=!flipped;
   note.lastChild.textContent=flipped?'回到正面':'画背留言';note.setAttribute('aria-pressed',flipped);
   score.fx('flip',.48,.87)
  });
  note.innerHTML=letter+'<span>画背留言</span>';
  back.onclick=()=>note.click()
 }else{
  const count=order.reduce((s,i)=>s+savedLetters(i),0);
  const hints=paperButton(turn,'viewNotes','',()=>{foyer.show();openFolio(order.find(i=>savedLetters(i)<3)??0)});
  hints.innerHTML=letter+'<span>手札 '+count+'/12</span>';
  hints.title='收齐手札，解锁画背留言';
  hints.setAttribute('aria-label','打开手札，已收集 '+count+' 张，共 12 张。收齐可解锁画背留言')
 }
 const visibility=$('fullArt');
 visibility.onclick=()=>{
  if(sheet.classList.contains('verso'))$('turnCanvas').click();
  const full=sheet.classList.toggle('onlyArt');
  visibility.title=full?'显示界面':'隐藏界面';
  visibility.setAttribute('aria-label',visibility.title);
  visibility.setAttribute('aria-pressed',full);curtain.scrollTop=0;
 };
 $('rewind').onclick=timePassage;
 $('toGallery').onclick=()=>foyer.show()
}


// Chromes and pigments, one-shot interactives. Ordinary marks never change global colour.
const palette=(()=>{
 const colors={
  gold:['#ffb200','#db7621','#fff4a2','#7c3608','CHROME'],
  blue:['#186dd2','#1b3b97','#a4e8fa','#102957','COBALT'],
  green:['#129862','#097356','#c2e47c','#164538','VIRIDIAN'],
  red:['#e84822','#a72634','#ffb274','#742621','VERMILION']
 };
 const root=group(wheatStage),forkLayer=group(root),special=[],bonus=[];
 root.visible=false;
 const specs=[[39,'gold'],[82,'blue'],[180,'green'],[328,'red']];
 const batchMat=basic('#ffffff',{side:T.DoubleSide,vertexColors:true});
 const posHash=j=>.5+.5*sin(j*18.585+sin(j*5.636)*311.97);
 const branch=s=>path(s)-4.55*smoothstep(184,198,s)*(1-smoothstep(221,239,s));
function paintTube(k){
 const [pigment,shade,ridge,dark,name]=colors[k],tubeModel=new T.Group();
 // A folded tin tube with a fluted screw cap. The paint label and metal share one atlas.
 const label=canvasTex(512,512,g=>{
  function band(y,h,col){g.fillStyle=col;g.fillRect(0,y,512,h)}
  function alloy(y,h,stops){
   const grd=g.createLinearGradient(0,y,512,y);
   stops.forEach((c,i)=>grd.addColorStop(i/(stops.length-1),c));band(y,h,grd)
  }
  alloy(0,512,['#626566','#8c795c','#ecd5ac','#fef7cc','#d6c193','#fff6ce','#968563','#685846','#a48653']);
  for(let y of [3,10,15,23,34,44,50,369,381,402,413]){
   band(y,3,'#58432e');band(y+3,2,'#fff7ce')
  }
  band(58,308,'#fff1c9');band(70,289,'#1a4145');band(80,272,shade);
  band(95,240,pigment);band(339,4,dark);band(88,3,ridge);
  for(let j=0;j<22;j++){
   const left=j*22;
   g.fillStyle=j%2?ridge:shade;g.globalAlpha=.22;
   g.beginPath();g.moveTo(left,333);g.quadraticCurveTo(left+16,218,left+72,109);g.quadraticCurveTo(left+27,248,left,333);g.fill()
  }
  g.globalAlpha=1;
  const pick=(j)=>.5+.5*sin(j*51.123+sin(j*2.57)*431);
  for(let j=0;j<260;j++){
   let xx=pick(j)*512,yy=pick(j+285)*495;
   g.strokeStyle=j%2?'rgba(255,255,205,0.23)':'rgba(129,61,8,0.125)';
   g.lineWidth=1+4*pick(431-j);g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+pick(j*1.03)*13,yy-5-pick(j+639)*33);g.stroke()
  }
  g.save();g.translate(256,197);g.fillStyle='#fff5ba';g.beginPath();g.ellipse(0,0,52,66,0,0,tau);g.fill();
  g.fillStyle=dark;g.beginPath();g.ellipse(0,0,48,60,0,0,tau);g.fill();
  g.fillStyle='#fff5b8';g.strokeStyle='#fff6d8';g.lineWidth=5.5;g.lineCap='round';
  if(k==='gold'){
   g.beginPath();g.arc(0,0,19,0,tau);g.fill();
   for(let i=0;i<12;i++){g.rotate(tau/12);g.beginPath();g.moveTo(0,26);g.lineTo(0,36);g.stroke()}
  }else if(k==='green'){
   g.beginPath();g.moveTo(-21,29);g.quadraticCurveTo(-40,-13,27,-38);g.quadraticCurveTo(34,17,-21,29);g.fill();
   g.strokeStyle=dark;g.beginPath();g.moveTo(-20,31);g.quadraticCurveTo(-2,3,11,-8);g.stroke()
  }else if(k==='red'){
   for(let i=0;i<5;i++){g.rotate(tau/5);g.beginPath();g.ellipse(0,23,12,15,0,0,tau);g.fill()}
   g.fillStyle=pigment;g.beginPath();g.arc(0,0,10,0,tau);g.fill()
  }else{
   for(let j=0;j<3;j++){g.beginPath();g.moveTo(-31,19*j-15);g.lineTo(17-abs(j-1)*13,j*19-15);g.bezierCurveTo(44,19*j-15,30,19*j-48,15,19*j-30);g.stroke()}
  }
  g.restore();
  g.fillStyle=k==='gold'?dark:'#fffcec';g.textAlign='center';g.font='24px GalleryDisplay';g.fillText(name,256,301);
  band(418,94,'#152d33');band(426,7,'#96744a');band(496,8,'#512e18');
  for(let j=0;j<24;j++){g.fillStyle='#546057';g.fillRect(j*512/24,435,5,56)}
 });
 label.anisotropy=2;
 const profile=[[.440,.212,.002,0],[.435,.240,.023,3],[.363,.239,.024,47],[.313,.222,.057,62],[.154,.209,.139,151],[-.065,.188,.17,260],[-.263,.17,.161,359],[-.290,.177,.17,376],[-.311,.164,.155,391],[-.342,.105,.101,413],[-.357,.095,.095,418],[-.367,.113,.112,425],[-.476,.113,.112,501],[-.490,.091,.09,509],[-.490,0,0,511]];
 const g=new T.BufferGeometry(),v=[],uv=[],indices=[],n=32;
 for(let i=0;i<profile.length;i++){
  let [h,a,b,l]=profile[i];
  for(let k=0;k<=n;k++){
   let f=k/n,t=(f-.5)*tau,scl=i>=11&&i<=12?(k%2?1:.952):1;
   let xx=sin(t)*a*scl,zz=cos(t)*b*scl;
   if(i<3){xx=a*clamp(sin(t)*1.32,-1,1);zz=b*clamp(cos(t)*1.32,-1,1)}
   if(i>=3&&i<8)zz+=sin(t*6+i)*.006+cos(t*13-i)*.004;
   v.push(xx,h,zz);uv.push(f,1-l/512);
   let j=i*(n+1)+k;
   if(k&&i)indices.push(j-n-2,j-1,j,j-n-2,j,j-n-1)
  }
 }
 attr(g,'position',v,3);attr(g,'uv',uv,2);g.setIndex(indices);g.computeVertexNormals();
 mesh(tubeModel,g,new T.MeshLambertMaterial({map:label,side:T.DoubleSide,emissive:0x14120a}));
 // Soft light and loose specks distinguish the paint from the actual flight rings.
 const sparkle=canvasTex(128,128,c=>{
  for(const [x,y,d] of [[95,31,13],[29,83,8],[108,91,4]]){
   c.fillStyle='#ffffe8';c.beginPath();c.moveTo(x,y-d*1.45);
   c.quadraticCurveTo(x+1,y-1,x+d,y);c.quadraticCurveTo(x+1,y+1,x,y+d*1.45);
   c.quadraticCurveTo(x-1,y+1,x-d,y);c.quadraticCurveTo(x-1,y-1,x,y-d*1.45);c.fill()
  }
 });
 const gleam=add(tubeModel,new T.Sprite(new T.SpriteMaterial({map:sparkle,transparent:true,depthWrite:false})),0,.045,.12);
 gleam.scale.setScalar(1.56);return tubeModel
}

 function curl(k){
  const [base,shade,shine,dark]=colors[k],band=courseStrokes();
  // A spin of wet paint with parallel narrow bristle tracks, broken at the lower left.
  for(let j=0;j<3;j++){
   let start=j*2.04-.75;
   for(let [offset,width,z,col,trim] of [[0,.22,-.025,dark,0],[0,.186,0,base,0],[.097,.066,.022,shade,.21],[-.098,.037,.033,shine,.1],[.014,.031,.049,shine,.45],[.235,.021,.035,shine,.4]]){
    band.line(27,(u,side)=>{
     const a=start+(.08+trim*.5+u*(2.2-trim)),r=.92+.04*sin(6*a)+offset+width*side*pow(max(0,sin(pi*u)),.68)+.1*(u-.5);
     return [r*cos(a),r*sin(a),z-.13-.14*cos(1.7*a)]
    },col)
   }
  }
  return band.make()
 }
 const models={};
 for(const [s,kind,lane=0] of specs){
  let [model,orbit]=models[kind]??(models[kind]=[paintTube(kind),curl(kind)]);
  const x=path(s)+lane,y=ground(x,s)+1.51;
  const hub=group(root,x,y,-s),vial=add(hub,model.clone(),0,0,.18),trail=mesh(hub,orbit,batchMat);
  vial.scale.setScalar(1.47);
  const aura=tintSprite(hub,0,0,-.34,3.6,new T.SpriteMaterial({map:halo,color:colors[kind][2],transparent:true,opacity:.44,depthWrite:false,blending:T.AdditiveBlending}));
  special.push({s,kind,x,y,hub,vial,trail,aura,spent:false,age:0})
 }
 // A branch through the wheat. Marker positions, the painted edgings and the
 // path’s clearance in the wheat shader all share the same analytic centre line.
 const leafPaint=courseStrokes();
 for(let sign of [-1,1]){
  for(let j=0;j<5;j++)leafPaint.line(109,(p,side)=>{
   const s=184+p*55,shape=smoothstep(184,189,s)*(1-smoothstep(233,239,s)),w=j===0?.125:.023;
   const x=branch(s)+sign*(.88+.067*j+.057*sin(s*1.09+j*.43)+side*w*shape);
   return [x,soil(x,s)+.09+.018*j,-s]
  },['#43753f','#78ae3c','#e2ea92','#299375','#fff196'][j]);
  for(let j=0;j<78;j++){
   const s0=187+j*.60+j%3*.16+posHash(j)*.41,dx=.26+posHash(j*2.3)*.33,length=.52+.29*posHash(j+8);
   leafPaint.line(7,(p,side)=>{
    const s=s0+p*length,t=pow(max(0,sin(pi*p)),.84);
    const x=branch(s)+sign*(1+p*dx+side*.092*t);
    return [x,soil(x,s)+.026+(.25+.48*posHash(j+29))*p+.086*t,-s]
   },['#b1c64c','#56843e','#238265','#ffdf81','#76ae57'][j%5])
  }
 }
 const runnerLane=mesh(forkLayer,leafPaint.make(),batchMat);
 // Every petal and leaf has a dark stroke with a narrower raised edge.
 // Each flowerbed reuses one plant, instanced along both sides of the path.
 function flowerbed(summer){
  const brush=courseStrokes();
  const stalk=(t)=>.14*t-.14*sin(pi*t);
  for(const [w,d,z,hue] of [[.031,0,0,'#214635'],[.017,.01,.008,'#709138'],[.004,.021,.014,'#d2c721']]){
   brush.line(12,(t,i)=>[stalk(t)+w*i+d,1.76*t,z+.094*sin(3.14159*t)],hue)
  }
  for(let j=0;j<(summer?5:9);j++){
   let at=.16+j*(summer?.159:.087),side=j%2?1:-1;
   let width=summer?.119:.135;
   for(const [a,b,d,hue] of [[1,0,0,'#033d30'],[.91,.042,.012,summer?'#629138':'#078151'],[.36,.51,.021,summer?'#9fb429':'#55b451'],[.051,.095,.032,'#d1e752'],[.041,.77,.032,'#c4eb60']]){
    brush.line(8,(t,i)=>{
     let f=sin(pi*t),n=(a*i+b)*width*pow(max(0,f),.7);
     return [stalk(at)+side*(t*(.39+.18*sin(j*3.721))-.46*n),at*1.76+t*(summer?.16:.29)+.116*f+n,.125+f*.12+d+.15*t*sin(j*17.5)]
    },hue)
   }
  }
  const N=summer?29:16,R=summer?.38:.224;
  const petal=summer?['#e88c05','#fab201','#f2cb0a','#ffdc0d']:['#766ec0','#a59edf','#c9ceff','#fffde7'];
  for(let j=0;j<N;j++){
   let a=j*tau/N,radius=R*(.84+.16*posHash(j+9));
   for(let [w,off,z,hue] of [[1,0,0,petal[j%4]],[.3,-.45,.009,summer?'#fff263':'#ffffff']]){
    brush.line(6,(t,i)=>{
     let thick=(i*w+off)*radius*(summer?.143:.22)*pow(max(0,sin(pi*t)),.64);
     let k=radius*t,b=a+.12*t*t;
     return [.14+k*cos(b)-thick*sin(b),1.76+k*sin(b)+thick*cos(b),z+.05+.018*cos(2*a)+.045*sin(pi*t)-.02*t]
    },hue)
   }
  }
  const heart=summer?.145:.061;
  for(let [f,y,col] of [[1,.13,summer?'#502718':'#ae5619'],[.77,.148,summer?'#6d3a14':'#ffd646'],[.53,.161,summer?'#3d2b19':'#fff484']]){
   brush.line(17,(t,i)=>[.14+heart*f*cos(pi*t),1.76+heart*f*i*sin(pi*t),y],col)
  }
  if(summer)for(let j=0;j<49;j++){
   let b=2.39996*j,r=heart*sqrt((j+5)/56);
   brush.line(3,(t,i)=>[.14+r*cos(b)+.009*cos(pi*t),1.76+r*sin(b)+.013*i*sin(pi*t),.169],j%3?'#bf7523':'#f2bc33')
  }
  const flower=brush.make(),g=new T.InstancedBufferGeometry(),params=[];
  g.setIndex(flower.index);for(let k of ['position','color'])g.setAttribute(k,flower.getAttribute(k));
  const count=summer?96:189;
  for(let j=0;j<count;j++){
   let s=(summer?37:181)+(j+posHash(j+249))*(summer?44:56)/count;
   let side=j%2?-1:1,spread=1.41+posHash(j+747)**2*(summer?3.5:2.25);
   let x=(summer?path(s):branch(s))+side*spread;
   if(!summer&&abs(x-path(s))<1.16)x=path(s)+1.37+.8*posHash(14+j);
   params.push(x,soil(x,s),-s,side*(.65+.64*posHash(j*1.6+53)))
  }
  g.setAttribute('plant',new T.InstancedBufferAttribute(new Float32Array(params),4));g.instanceCount=count;
  const effect=summer?U.gold:U.green;
  const m=mesh(root,g,new T.ShaderMaterial({uniforms:{...U,effect},side:T.DoubleSide,
    vertexShader:`attribute vec4 plant; attribute vec3 color; uniform float time,dist,effect;
    varying vec3 paint;
    void main(){
     float s=-plant.z;
     float ahead=s-dist;
     float curl=sin(2.8*time+.75*s+.31*plant.x);
     float grow=smoothstep(.0,.78,effect)*(1.-smoothstep(5.,25.,ahead-5.*effect))*smoothstep(-4.,-.33,ahead);
     vec3 p=position*grow*abs(plant.w);
     p.x*=sign(plant.w);
     p.x+=grow*.069*p.y*p.y*curl+.15*p.y*cos(.83*s);
     p.z+=.05*p.y+sin(1.3*s)*p.x*.44;
     paint=color*(.87+.15*curl+.11*abs(plant.w));
     gl_Position=projectionMatrix*viewMatrix*vec4(p+plant.xyz,1.);
    }`,fragmentShader:`varying vec3 paint; void main(){
     gl_FragColor=vec4(paint,1.);
     #include <colorspace_fragment>
    }`
  }));
  m.frustumCulled=false;return m
 }
 const suns=flowerbed(true),foliage=flowerbed(false);
 // A pair of cobalt updrafts tracks the runner's altitude. Parallel bristle
 // marks unroll from the ground before the column launches the runner.
 const drafts=(()=>{
  const brush=courseStrokes();
  for(let j=0;j<14;j++){
   const sign=j%2?-1:1,pace=posHash(j+41),width=.035+.061*posHash(j+81);
   const base=(j%7)/7+posHash(j+93)*.116;
   for(const [spread,shift,hue] of [[1,0,'#1859b5'],[.58,.26,'#39b5ed'],[.17,.57,'#d0fff9'],[.092,-.48,'#7dcff1'],[.1,-1.33,'#80efff']]){
    brush.line(18,(t,i)=>{
     let w=width*(shift+spread*i)*pow(max(0,sin(t*pi)),.67);
     return [sign*(2.1+.66*pace+w),t,base]
    },hue)
   }
  }
  const m=mesh(root,brush.make(),new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:true,depthWrite:false,
   vertexShader:`attribute vec3 color;uniform float time,blue;varying vec4 tint;
    void main(){
     float t=position.y,b=position.z;
     float g=fract(time*.51+b);
     float w=6.28*(g+b)-t*1.69;
     float altitude=g*7.75+t*2.72-2.84;
     vec3 p=vec3(position.x*(.827+.163*sin(w)+.06*t+.12*g),altitude,.08+1.77*cos(w)-t*1.22);
     p.x+=.27*sin(altitude*1.44+time);
     tint=vec4(color,blue*.71*smoothstep(.01,.26,g)*(1.-smoothstep(.61,1.,g)));
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`varying vec4 tint;void main(){
    gl_FragColor=tint;
    #include <colorspace_fragment>
   }`
  }));
  m.frustumCulled=false;return m
 })();
 for(let s of [193,197.5,202,206.5,211,215.5,220,224.5]){
  const x=branch(s),y=ground(x,s)+1.27+.07*cos(s*.54),obj=add(forkLayer,goldStroke.clone(),x,y,-s);
  bonus.push({s,x,y,obj,taken:false})
 }
 // Wild poppies open in a gold-to-vermilion wave. Every flower has its own
 // stalk, tilted corolla and folded brush-like petals, but shares the draw call.
 const bloom=uniform(0);
 const field=(()=>{
  const pts=[],start=[],colors=[],idx=[];
  function quad(x,y,s,a,b,c,d,col){
   const k=pts.length/3,C=new T.Color(col);
   for(const v of [a,b,c,d]){pts.push(...v);start.push(x,y,-s);colors.push(C.r,C.g,C.b)}
   idx.push(k,k+1,k+2,k+2,k+3,k)
  }
  for(let j=0;j<490;j++){
   const t=posHash(j+11),s=325+t*64,x=path(s)+(j%2?1:-1)*(1.42+4.2*posHash(j+304)**2);
   const y=soil(x,s),z=-s,h=1.26+.58*posHash(j+134),lean=(posHash(j+940)-.5)*.74;
   const rr=.132+.137*posHash(j*.03+534);
   const dx=x+lean,Y=y+h;
   quad(x,y,s,[x-.013,y,z],[x+.013,y,z],[dx+.023,Y,z],[dx-.02,Y,z],'#375534');
   const a0=posHash(j+201)*tau,tilt=.67+.36*posHash(j+726);
   const side=j%2===0?1:-1;
   const ax=x+lean*.57,ay=y+h*.57;
   quad(x,y,s,[ax,ay,z],[ax+.12*side,ay+.07,z+.08],[ax+.22*side,ay+.25,z+.04],[ax+.16*side,ay+.24,z],'#57702a');
   for(let i=0;i<6;i++){
    const a=a0+i*tau/6;
    function radial(v,r,k){return [dx+rr*cos(a+v)*r,Y+rr*sin(a+v)*r*tilt+k*rr,z+rr*cos(tilt)*sin(a+v)*r]}
    quad(x,y,s,radial(-.16,.12,0),radial(-.67,.88,.46),radial(.07,1,.57),radial(.68,.88,.34),
     ['#f4461d','#ee3f1a','#db2411','#9e3119','#fb743f','#db3c1f'][(i+j)%6])
    quad(x,y,s,radial(-.49,.79,.49),radial(-.04,1,.62),radial(.31,.96,.54),radial(-.03,.68,.47),i%2?'#ff8243':'#c93016');
   }
   const r=rr*.36;
   quad(x,y,s,[dx-r,Y+r*.94,z+r],[dx,Y+r*1.79,z+r],[dx+r,Y+r*1.03,z+r],[dx,Y+r*.15,z+r],'#432124');
  }
  const g=new T.BufferGeometry();attr(g,'position',pts,3);attr(g,'color',colors,3);attr(g,'anchor',start,3);g.setIndex(idx);
  const m=new T.ShaderMaterial({uniforms:{time:U.time,bloom},side:T.DoubleSide,
   vertexShader:`attribute vec3 anchor,color; varying vec3 tint; uniform float time,bloom;
   void main(){
    float s=-anchor.z;
    float rise=smoothstep(s-330.,s-320.,bloom*23.);
    vec3 p=mix(anchor,position,rise);float h=p.y-anchor.y;
    p.x+=h*.19*sin(s*.5+time*3.+p.x*.25)+h*.053*cos(time*4.7-s*.31);
    tint=color;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,fragmentShader:`varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);
   #include <colorspace_fragment>
   }`});
  return mesh(root,g,m)
 })();
 let garden=false,fork=false,won=false;
 function reset(){
  for(let o of special){o.spent=false;o.age=0;o.hub.visible=false}
  for(let o of bonus){o.taken=false;o.obj.visible=false}
  garden=fork=won=false;state.branch=false;state.bonus=0;bloom.value=0;
  root.visible=false;if(U.forkOpen)U.forkOpen.value=0
 }
 function hide(){
  root.visible=false;state.branch=false;if(U.forkOpen)U.forkOpen.value=0
 }
 function step(q,dt){
  for(let o of special){
   const d=o.s-q.s;
   if(o.spent){if(o.age<1)o.age+=dt;continue}
   if(d>2.45||d< -1.5)continue;
   const dx=o.x-q.x,dy=o.y-q.y-1.04;
   // The wheat slopes through the lane. Keep a full half-lane of tolerance
   // even when a jump or the last metres of a glide carry us above the tube.
   if(abs(dx)>3.35||abs(dy)>5.8||dx*dx+.52*d*d>11.4)continue;
   o.spent=true;
   if(o.kind==='green')fork=true;
   if(o.kind==='red')garden=true;
   awaken(o.kind)
  }
  if(garden&&bloom.value<6)bloom.value+=dt;
  q.branch=fork&&q.s>=180&&q.s<=239;
  if(q.branch){
   for(let p of bonus){
    if(p.taken||abs(p.s-q.s)>(q.surge?4.5:1.83)||abs(p.x-q.x)>(q.surge?4.5:1.52)||abs(q.y+1.1-p.y)>(q.surge?4:2.55))continue;
    pick(q,p);q.bonus=(q.bonus||0)+1;
    if(!won&&q.bonus>=4){won=true;q.cooldown=0;q.fuel=fuelMax;q.boost=1;
     score.cue('stamp');flash('绿径回礼 · 静听恢复',1.54)}
   }
  }
 }
 function draw(q,dt){
  root.visible=true;
  suns.visible=U.gold.value>.015;
  foliage.visible=fork&&U.green.value>.015;
  drafts.visible=U.blue.value>.015;
  if(drafts.visible)set(drafts,q.x,q.y,-q.s);
  for(let o of special){
   const d=o.s-q.s;
   o.hub.visible=d<60&&d> -4&&o.age<.5;
   if(!o.hub.visible)continue;
   let taken=smoothstep(0,.48,o.age),sz=1+.74*smoothstep(6,45,d);
   o.hub.scale.setScalar(sz*(1.-smoothstep(46,60,d))*(1.-taken*.52));
   o.hub.position.y=o.y+.10*sin(clock*2.51+o.s)+.52*taken;
   o.vial.rotation.y=.31*sin(clock*1.91+o.s);o.vial.rotation.z=.35+.092*sin(clock*2+o.s)+1.2*taken;
   o.vial.scale.setScalar(1.47*(1.-smoothstep(.02,.24,o.age)));
   o.trail.rotation.z=clock*.72+.84*taken;
   o.trail.scale.setScalar((1+.62*taken)*(1-smoothstep(.33,.48,o.age)));
   o.aura.material.opacity=.38*(1.-taken)
  }
  field.visible=garden&&q.s<400;
  forkLayer.visible=fork&&q.s<251;
  if(U.forkOpen)U.forkOpen.value=approach(U.forkOpen.value,forkLayer.visible?1:0,6.3,dt);
  if(forkLayer.visible)for(let p of bonus){
   const d=p.s-q.s;p.obj.visible=d> -2.2&&d<52&&!p.taken;
   if(p.obj.visible)floatGold(p,d,true)
  }
 }
 const nearby=s=>special.find(o=>!o.spent&&o.s>s&&o.s-s<30);
 return {step,draw,reset,hide,branch,nearby,special,bonus}
})();


// The framed canvas shares the 3D sky's brush field. Its foreground is a
// shallow relief, opening over a real moving camera looking down the road.
const portal=(()=>{
 const wall=new T.Scene(),painting=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,.01,4);
 flat.position.z=1;
 const val={...wheatSkyUniforms,breath:uniform(new T.Vector4(.5,.5,-100,1)),box:uniform(new T.Vector4()),size:uniform(new T.Vector2()),fade:uniform(0),depth:uniform(0),breeze:uniform(0)};
 const noise=`
 float speck(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);}
 float fleck(vec2 p){vec2 c=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(speck(c),speck(c+vec2(1,0)),b.x),mix(speck(c+vec2(0,1)),speck(c+vec2(1)),b.x),b.y);}
 `;
 let panel=mesh(wall,new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:val,vertexShader:vertSimple,depthTest:false,depthWrite:false,fragmentShader:`
 uniform vec2 size;
 varying vec2 v;
 ${noise}
 void main(){
 vec2 p=v*size;float d=distance(v,vec2(.36,.67));
 float lamp=exp(-3.2*d*d);
 vec3 tone=mix(vec3(.82,.764,.702),vec3(.965,.932,.88),lamp);
 float canvas=sin(p.x*1.93)*cos(p.y*1.56)*.003+.010*(speck(p)-.5);
 tone+=canvas+.018*(fleck(p*.13)-.5)+.017*(fleck(p*.024)-.5)+.014*(fleck(p*.009)-.5);
 tone+=.011*cos(v.x*8.-v.y*3.)*v.y;
 gl_FragColor=vec4(tone,1.);
 }`}));
 panel.frustumCulled=false;
 const vs=`
 uniform vec4 box;uniform float depth;
 varying vec2 coord;
 void main(){
 coord=uv;
 float nearPlane=pow(max(1.-uv.y,0.),2.2);
 float tree=exp(-pow(abs(uv.x-.859)*13.,2.))*smoothstep(.22,.68,uv.y)*.29;
 float distanceZ=nearPlane+.065*sin(uv.x*8.+uv.y*1.9)*nearPlane+tree;
 vec2 v=(uv-.5)*box.zw;
 v*=1.+depth*distanceZ*.49;
 v.x+=box.z*depth*distanceZ*.021;
 v.y-=depth*box.w*.084*distanceZ;
 gl_Position=vec4(box.xy+v,.05,1.);
 }`;
 let panelGeo=new T.PlaneGeometry(1,1,104,68);
 const layer=mesh(painting,panelGeo,new T.ShaderMaterial({uniforms:val,vertexShader:vs,transparent:true,side:T.DoubleSide,depthWrite:false,depthTest:false,fragmentShader:`
 uniform sampler2D art;uniform float time,depth,breeze,fade,aspect,tilt,yaw;
 varying vec2 coord;
 uniform vec4 breath;
 ${noise}
 ${wheatSkyGL}
 void main(){
 vec2 uv=vec2(.036,.043)+coord*vec2(.927,.91);
 float x=uv.x,y=uv.y;
 float grain=speck(floor(uv*vec2(1700.,950.)));
 float hill=.307+.033*sin(x*5.4)-.014*cos(x*15.);
 float wheat=1.-smoothstep(hill-.04,hill+.045,y);
 float sway=sin(x*22.-time*2.52+sin(y*31.+.6*cos(x*13.)))+.45*cos(x*69.+y*46.-time*4.);
 float pocket=fleck(uv*vec2(21.,32.));
 vec2 disp=vec2(sway*.0045,sway*.0023+.0016*cos(x*31.+time))*wheat*(.72+.6*pocket);
 disp.x+=.0026*sin(2.48*time+y*13.)*smoothstep(.52,.96,y)*exp(-abs(x-.839)*26.);
 float since=max(0.,time-breath.z);
 vec2 src=(coord-breath.xy)*vec2(1.28,1.);
 src.x-=breath.w*since*.146;
 float oval=length(src*vec2(.75,1.23));
 float curl=exp(-oval*oval*34.)*(1.-smoothstep(.14,1.76,since));
 float line=cos(42.*oval-since*5.+.21*sin(x*118.));
 vec2 path=texture2D(oilCurrent,uv).xy-vec2(.502);
 vec2 elbow=vec2(-src.y,src.x)*.085*breath.w+vec2(.0035*line,.0032*sway)+path*.018;
 vec2 brushUv=uv+disp*breeze+elbow*curl;
 vec3 c=livingSky(art,brushUv);
 vec3 raw=texture2D(art,uv+elbow*curl).rgb;
 c=mix(raw,c,breeze);c+=curl*(.57+.22*line+.34*grain)*mix(vec3(.187,.119,.031),vec3(.106,.132,.13),smoothstep(.44,.6,y));
 float gust=.5+.5*sin(x*12.-2.*time+y*11.+pocket);
 c+=wheat*breeze*(.048*gust*gust+.014*sway)*vec3(1.,.84,.23);
 float tilt=sin(x*10.)*.029;
 float bristle=fleck(vec2(x*53.,(y+tilt)*320.));
 float ragged=fleck(vec2(x*11.,(y+tilt)*27.));
 float mask=length((coord-vec2(.51,.424))*vec2(.91,1.03));
 mask+=.10*(ragged-.5)+.041*(bristle-.5)+.006*(grain-.5);
 float reach=fade*1.22-.21;
 float cover=smoothstep(reach-.153,reach+.146,mask);
 c+=vec3(.093,.062,.011)*(1.-abs(.5-cover)*2.)*bristle;
 gl_FragColor=vec4(c,cover);
 }`}));
 layer.frustumCulled=false;
 const matte=$('framer');let traceX=0,traceY=0,moved=false,drawing=false;
 function writeWind(e){
   if(act!=='hall')return;
   const box=matte.getBoundingClientRect(),u=(e.clientX-box.left)/box.width,v=1-(e.clientY-box.top)/box.height;
   const prev=val.breath.value;
   if(drawing&&(Math.hypot(e.clientX-traceX,e.clientY-traceY)>10))moved=true;
   prev.set(u,v,clock,abs(prev.x-u)<.002?prev.w:u<prev.x?-1:1)
 }
 matte.onpointerdown=e=>{drawing=true;traceX=e.clientX;traceY=e.clientY;moved=false;writeWind(e)};
 matte.onpointermove=writeWind;matte.onpointerup=matte.onpointercancel=()=>{drawing=false};
 matte.addEventListener('click',e=>{if(moved){e.stopImmediatePropagation();moved=false}});
 // Strands lift out at the same positions and colours as the relief beneath them.
 // A strip curves over its own spine before the nearby camera overtakes it.
 const brush=new T.InstancedBufferGeometry(),bp=[],bi=[],sprouts=[];
 for(let k=0;k<9;k++){
   for(let j of [-1,1])bp.push(k/8,j,0);
   if(k){let z=k*2;bi.push(z-2,z-1,z,z,z-1,z+1)}
 }
 for(let n=0;n<3700;n++)sprouts.push((n%74+rand())/74,((n/74|0)+rand())/50,rand(),rand());
 attr(brush,'position',bp,3);brush.setIndex(bi);
 brush.setAttribute('seedling',new T.InstancedBufferAttribute(new Float32Array(sprouts),4));
 brush.instanceCount=3700;
 const filaments=mesh(painting,brush,new T.ShaderMaterial({uniforms:val,side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false,
 vertexShader:`
 attribute vec4 seedling;
 uniform float fade,depth,time;uniform vec4 box;uniform vec2 size;uniform sampler2D art,oilCurrent;
 varying vec4 oil; varying vec3 ridges;
 void main(){
 vec2 o=seedling.xy;
 float k=seedling.z,j=seedling.w;
 vec2 origin=(o-vec2(.51,.424));
 float d=length(origin*vec2(.91,1.03));
 float reach=fade*1.22-.21;
 float age=clamp((reach-d+.16+.12*(j-.5))/.44,0.,1.);
 float raise=age*age;
 float alpha=smoothstep(0.,.21,age)*(1.-smoothstep(.54,.97,age));
 float t=position.x,edge=position.y;
 vec2 tap=vec2(.036,.043)+o*vec2(.927,.91);
 vec2 wind=texture2D(oilCurrent,tap).rg-vec2(.502);
 float nearPlane=pow(max(1.-o.y,0.),2.2);
 float viewdepth=nearPlane+.065*sin(o.x*8.+o.y*1.9)*nearPlane+exp(-pow(abs(o.x-.859)*13.,2.))*smoothstep(.22,.68,o.y)*.29;
 vec2 base=(o-.5)*(1.+depth*viewdepth*.49)+depth*viewdepth*vec2(.021,-.084);
 vec2 outDir=normalize(origin+vec2(.0001)),across=vec2(-outDir.y,outDir.x);
 float sea=sin(o.x*16.+o.y*9.+.6*time);
 vec2 tangent=normalize(vec2(.63,.12*sea)+wind*1.9+across*.33);
 vec2 fly=(.68+.56*j)*across+outDir*(.75+k*.42)+vec2(.35,-.13);
 vec2 dir=normalize(mix(tangent,normalize(fly),age)+vec2(.01));
 vec2 perp=vec2(-dir.y,dir.x);
 float inAir=sin(3.14159265*age);
 float len=(.011+.026*k*k)*(1.+3.2*inAir*(.22+j));
 float thick=(.0018+.0052*j*j)*pow(max(0.,sin(t*3.14159)),.49)*(.82-.22*t);
 float curl=.18*sea*len*(t-.42)*(t-.42)*3.+.21*len*sin(t*3.14159)*inAir;
 vec2 p=base+dir*(t-.5)*len+perp*(curl+thick*edge);
 p+=fly*(raise*.21+age*.011)+.047*sin(age*3.14)*across*sea;
 float z=1.-.52*raise*(.5+k*.5);
 gl_Position=vec4(box.xy*z+p*box.zw,0.,z);
 vec3 sampleC=texture2D(art,tap).rgb;
 vec3 light=mix(vec3(1.,.812,.31),vec3(.82,.902,.995),smoothstep(.32,.61,tap.y));
 oil=vec4(mix(sampleC,light,(.13+.17*k)*inAir)*(.93+.11*j),alpha*(.47+.49*k));
 ridges=vec3(t,edge,k*132.);
 }`,
 fragmentShader:`
 varying vec4 oil; varying vec3 ridges;
 void main(){
 float r=ridges.y,streak=sin(r*25.+ridges.z+ridges.x*4.)*.5+.5*sin(r*10.-ridges.x*3.);
 vec3 c=oil.rgb*(.96+.09*streak)+.14*vec3(.98,.93,.86)*smoothstep(.54,.94,r);
 gl_FragColor=vec4(c,oil.a*(1.-smoothstep(.7,1.,abs(r)+streak*.095)));
 }`}));
 filaments.renderOrder=2;filaments.frustumCulled=false;
 function layout(aspect=1.279){
   const w=innerWidth,h=innerHeight,portrait=w/h<=1.07;
   let wide=portrait?min(w*.811,h*.552):min(w*.535,h*.835);
   let x=portrait?w*.5:w*.35,y=portrait?h*.308:h*.503;
   if(portrait)y=max(h*.295,min(h*.318,h*.142+wide/aspect*.5));
   let height=wide/aspect;
   return {x,y,w,h,wide,height,portrait}
 }
 let last='';
 function moulding({x,y,w,h,wide,height},cx,cy,scale,go){
   let style=[w,h,wide,height,cx,cy,scale,go].join();
   matte.hidden=go>=1;
   if(style!==last&&!matte.hidden){
     last=style;
     Object.assign(matte.style,{width:wide+'px',height:height+'px',transform:'translate3d('+(cx-wide*.5)+'px,'+(cy-height*.5)+'px,0) scale('+scale+')',opacity:1-smoothstep(.76,1,go)});
     $('game').style.setProperty('--labelLeft',(x+wide*.5+min(w*.064,104))+'px');
     $('game').style.setProperty('--labelTop',(y+height*.5+min(h*.051,w*.109))+'px');
   }
 }
 function galleryWall(){
   val.size.value.set(innerWidth,innerHeight);renderer.render(wall,flat)
 }
 function compose(t,still=false){
   const {x,y,w,h,wide,height,portrait}=layout(),go=smoothstep(.115,.697,t),dist=smoothstep(.54,.94,t);
   let scale=mix(1,max(w/wide,h/height)*1.028,go)*(1+.22*dist);
 
   const cx=mix(act==='closing'?w*.5:x,w*.5,go)-.016*w*dist,cy=mix(y,h*.5,go)-.035*h*dist;
   val.box.value.set(cx/w*2-1,1-cy/h*2,2*wide*scale/w,2*height*scale/h);val.size.value.set(w,h);
   val.depth.value=dist;val.breeze.value=(still?.28:.3+.70*smoothstep(0,.21,t));
   val.fade.value=smoothstep(.578,.943,t);filaments.visible=t>.587&&t<.944;
   moulding({x,y,w,h,wide,height},cx,cy,scale,go);
   if(t<.577)renderer.render(wall,flat);
   if(t<.945){renderer.autoClear=false;renderer.render(painting,flat);renderer.autoClear=true}
 }
 // Short brush strokes of straw carried towards and past the lens.
 const blades=new T.BufferGeometry(),pos=[],id=[],indices=[];
 for(let j=0;j<98;j++){
  let n=pos.length/3;for(let k=0;k<6;k++){
   for(let f of [-1,1]){
   pos.push(k/5,f,j);id.push(sin(j*2.23),cos(j*3.47))}
   if(k){let a=n+2*k;indices.push(a-2,a-1,a,a,a-1,a+1)}
  }
 }
 attr(blades,'position',pos,3);attr(blades,'lineage',id,2);blades.setIndex(indices);
 const airborne=mesh(scene,blades,new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{time:U.time,amount:uniform(0)},vertexShader:`
 uniform float time,amount;attribute vec2 lineage;varying vec4 color;
 void main(){
 float t=position.x,j=position.z;
 float k=fract(.25*time+j*.438731),r=fract(.347613*j);
 float a=j*2.26+.26*sin(time*1.2+j);
 vec2 wing=vec2(cos(a),sin(a)*.69);
 vec3 p=vec3(wing*(1.+r*4.7+k),-15.*(1.-k)-.54);
 p.y+=.41*sin(time*2.+j);
 p.x+=t*(.17+r*.55);
 p.y+=.062*sin(3.14*t+j)+lineage.x*.083*t;
 p.y+=position.y*.021*sin(3.14*t)*(.54+r);
 color=vec4(mix(vec3(1.,.96,.73),vec3(.99,.68,.13),r),sin(3.14*k)*amount);
 gl_Position=projectionMatrix*vec4(p,1.);
 }`,fragmentShader:'varying vec4 color;void main(){gl_FragColor=color;}'}));
 airborne.frustumCulled=false;airborne.visible=false;
 return {compose,layout,moulding,galleryWall,straw(a){airborne.visible=a>.005;airborne.material.uniforms.amount.value=a}};
})();

