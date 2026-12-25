const album=(()=>{
 const names=['','Nuit étoilée sur le Rhône','La Nuit étoilée','La Chambre à Arles'];
 const lampTarget=new T.Vector2(.419,.492);
 let exploring=false;
 const focus=[[0,0],[.56,.38],[.47,.68],[.32,.86]];
 const plate=new T.Scene(),desk=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,.1,1500);
 flat.position.z=650;
 const boatPoint=new V(),boatTurn=new T.Quaternion(),foldTurn=new T.Quaternion();
 let paper,folded,launched=-50,sign=1,ox=0,oy=0,frameRect=null,sounded=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const input=$('framer'),page=$('game'),images=[],maps=[];
 const cold=()=>new T.Vector4(.5,.5,-100,0);
 const u={torch:uniform(new T.Vector4(.419,.492,1,0)),art:uniform(null),oilMap:uniform(null),time:uniform(0),chapterNo:uniform(1),
  zoomIn:uniform(0),touchA:uniform(cold()),touchB:uniform(cold()),touchC:uniform(cold()),
  crop:uniform(new T.Vector4(0,0,1,1)),ratio:uniform(1),boat:uniform(new T.Vector4(0,0,0,0))};
 const common=`
 uniform sampler2D art,oilMap;
 uniform vec4 crop,touchA,touchB,touchC,boat,torch;
 uniform float chapterNo,time,zoomIn,ratio;
 float tear(vec2 p){
   vec2 d=p-vec2(.5,.40);
   float w=.012*sin(93.*p.y+7.*p.x)*cos(p.x*42.-p.y*11.);
   if(chapterNo<1.5){
    return length(d*vec2(.69,1.12))+.032*sin(d.x*10.+d.y*13.)+.012*sin(154.*d.y+5.*sin(d.x*10.))+w;
   }
   if(chapterNo<2.5){
    d=p-vec2(.49,.59);
    float r=length(d);
    return r+min(r*.67,.102)*sin(3.*atan(d.y,d.x+.00001)+21.*r-4.*zoomIn)+w;
   }
   float beam=p.x-.48+.26*(p.y-.46);
   return abs(beam)+.098*abs(p.y-.56)+.009*sin(p.x*92.+32.*p.y)+w;
 }
 float progressInk(){return smoothstep(.401,.912,zoomIn)*1.17-.125;}
 `;
 const sheet=mesh(plate,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  transparent:true,depthTest:false,depthWrite:false,uniforms:u,vertexShader:vertSimple,fragmentShader:common+inkLiveGL+`
   varying vec2 v;
   void main(){
    vec2 cp=crop.xy+v*crop.zw;
    float edge=tear(v)-progressInk();
    if(edge<-.057)discard;
    vec3 paint=livingPrint(cp);
    if(boat.z>.0001){
     vec2 p=(v-boat.xy)*vec2(1.,1./ratio)/boat.z;
     float bend=sin(time*3.-26.*p.y+3.*p.x);
     float shadow=(1.-smoothstep(.24,.51,abs(p.x)))*(1.-smoothstep(.0,.095,abs(p.y+.031)));
     float ripple=(1.-smoothstep(.36,.85,abs(p.x)))*(1.-smoothstep(.0,.026,abs(p.y+.065+.032*bend-.031*p.x)));
     paint=paint*(1.-shadow*.47)+vec3(.52,.48,.29)*ripple*.75;
     float streak=(1.-smoothstep(.015,.187,abs(p.y+.02)))*(1.-smoothstep(.16,.435,abs(p.x+bend*.12)));
     paint+=vec3(.36,.33,.23)*streak*(.48+.44*sin(p.y*194.+p.x*4.+bend*2.))*step(p.y,-.02);
    }
    float bristle=.012*(inkGrain(floor(gl_FragCoord.xy*vec2(.24,.71)))-.5);
    float alpha=smoothstep(-.035,.04,edge+bristle);
    paint+=vec3(.12,.084,.025)*sin(alpha*3.14159);
    gl_FragColor=vec4(paint,alpha);
   }`}));
 sheet.frustumCulled=false;
 // Pigment sampled at each stroke's original position on the page.
 const count=touch?1560:3240,starts=new Float32Array(count*4);
 let entropy=712;
 function noise(){entropy=(Math.imul(entropy,1664525)+1013904223)>>>0;return entropy/4294967296}
 for(let j=0;j<starts.length;j++)starts[j]=noise();
 const geo=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(2,2);
 geo.setAttribute('position',quad.attributes.position);geo.setIndex(quad.index);
 geo.setAttribute('seedling',new T.InstancedBufferAttribute(starts,4));geo.instanceCount=count;
 const flecks=mesh(plate,geo,new T.ShaderMaterial({transparent:true,uniforms:u,depthWrite:false,depthTest:false,
  vertexShader:common+`
  attribute vec4 seedling;
  varying vec2 st;
  varying vec4 hue;
  void main(){
    vec2 birth=seedling.xy;st=position.xy;
    float k=seedling.z,b=seedling.w;
    float life=(progressInk()-tear(birth)+.07*k)/(.13+.22*b);
    if(life<=0.||life>=1.){gl_Position=vec4(2.,2.,0.,1.);return;}
    vec2 radial=birth-vec2(.5,.55);
    vec2 dir=normalize(vec2(-radial.y,radial.x)+.41*radial+.001);
    if(chapterNo<1.5)dir=normalize(vec2(sign(radial.x),.19*sin(birth.y*26.+k*.9)+radial.y*.76));
    if(chapterNo>2.5)dir=normalize(vec2(.245+.4*(k-.5),-1.));
    float t=sin(life*3.14159);
    vec2 side=vec2(-dir.y,dir.x);
    vec2 center=birth+life*life*dir*(.11+.24*k)+side*t*(b-.5)*.044;
    float lengthStroke=(.004+.018*b)*(.59+t);
    vec2 off=dir*st.x*lengthStroke+side*st.y*(.00125+.0041*k)*(.32+t);
    vec3 rgb=texture2D(art,crop.xy+birth*crop.zw).rgb;
    hue=vec4(mix(rgb,vec3(1.,.804,.425),step(.934,k)*.72),t*.96);
    gl_Position=vec4(2.*(center+off*vec2(1.,ratio))-1.,0.,1.);
  }`,fragmentShader:`varying vec2 st;varying vec4 hue;void main(){
    float fiber=sin(st.y*15.+st.x*1.6)+.64*sin(st.y*28.-st.x*2.);
    float a=1.-smoothstep(.65,.96,abs(st.y)+.68*st.x*st.x-.087*fiber);
    gl_FragColor=vec4(hue.rgb*(1.+.089*fiber),hue.a*a*(.82+.10*fiber));
  }`}));
 flecks.frustumCulled=false;flecks.renderOrder=1;
 function copy(){
  const n=archive[chapter],salon=$('salon');
  const title=n.place,place=chapter===1||chapter===3?'Arles':'Saint-Rémy';
  salon.setAttribute('aria-label',title+' '+n.short);
  input.setAttribute('aria-label',n.short);
  salon.querySelector('.hush').innerHTML='<b>'+chapterName(chapter)+'</b><i></i> '+place+'　'+pieces[chapter].year;
  salon.querySelector('h1').lang='en';salon.querySelector('h1').textContent=pieces[chapter].en;
  salon.querySelector('.sub').lang='en';salon.querySelector('.sub').textContent=n.topic;
  $('revisit').hidden=chapter!==0||!hasKey();
  salon.querySelector('p').innerHTML=chapter?n.child.replace('。','。<br>'):hasKey()?'文森特先生，我还记得那天。<br>风一吹，整片麦田就换了颜色。':'麦子一齐低下头。<br>“原来风是这个形状。”';
  $('entryLine').textContent=chapter?briefFor(chapter):hasKey()?'已收藏　 /　 可随时重返麦田':'沿麦浪拾起速写，借白色旋风起飞';
  input.setAttribute('aria-description',['轻触画框进入麦田','点一下河面放纸船','划过星光，拨动星涡','移动光束，照亮卧室'][chapter]);
 }
 function endPaper(){
  const cover=$('frontispiece');
  if(cover.dataset.print!==String(chapter)){
   cover.dataset.print=chapter;cover.style.setProperty('--crop',['','63% center','47% center','34% center'][chapter]);
   cover.style.backgroundImage='linear-gradient(#071b36a1, transparent 38%, transparent 50%, #0b182be5),url("'+paperPrints[chapter].src+'")';
  }
  $('plateTop').textContent=pieces[chapter].year;$('plateBottom').textContent=names[chapter];
  $('edition').scrollTop=0
 }
 function show(v){for(let id of ['allArt','turnArt','salon','framer'])$(id).hidden=!v}

 function open(){
  setAct('sheet');show(true);sounded=false;
  exploring=false;lampTarget.set(.419,.492);u.torch.value.set(.419,.492,1,0);
  const i=chapter,night=worlds[i];
  if(!images[i]){
   images[i]=night?.atlas||new T.Texture(paperPrints[i]);images[i].needsUpdate=true;
   maps[i]=night?.stage.children.find(o=>o.material?.uniforms?.oilCurrent)?.material.uniforms.oilCurrent.value||paintCurrent(paperPrints[i],i)
  }
  u.art.value=images[i];u.oilMap.value=maps[i];u.chapterNo.value=i;
  for(let t of [u.touchA,u.touchB,u.touchC])t.value.copy(cold());
  launched=-50;u.boat.value.z=0;
  if(i===1){
   if(!folded){folded=letterBoat();desk.add(folded)}
  }
  frameRect=null;
 }
 function hide(){
  show(false);if(act==='sheet'||act==='opening')setAct('');
 }
 function progress(){return act==='opening'?clamp(actTime/(reduced.matches?.72:4.18)):0}
 function begin(){
  audioInit();setAct('opening');$('cut').hidden=false;
  if(cam.view?.enabled)cam.clearViewOffset();
  const dest=focus[chapter];
  if(chapter===1&&launched<0)launch(...dest);
  disturb(...dest,1);
  score.fx('flip',.46,.83);previous=performance.now()
 }
 function skip(){
  if(act!=='opening')return;
  const lastPitch=state.pitch;beginRun();
  if(chapter===3){state.pitch=lastPitch;return}
  const sky=chapter===2;
  state.camZ=sky?6.61:5.97;state.camY=sky?state.y*.94+12.7*.06+3.67:3.29+.63*state.y;
  state.pitch=sky?-.167:-.197
 }
 function camera(){
  const p=progress(),drop=reduced.matches?1:smoothstep(.454,.996,p),lift=1-drop,air=chapter===2;
  let x=lift*(air?5.4:-3.15),y=air?mix(24.2,16.37,drop):mix(7.52,3.29+.63*state.y,drop);
  set(cam,x,y,mix(air?16.3:13.2,air?6.61:5.97,drop));
  const pitch=air?mix(-.284,-.167,drop):mix(-.293,-.197,drop),yaw=lift*(air?.19:-.133);
  cam.rotation.set(pitch,yaw,lift*(air?-.079:.029),'YXZ');
  cam.fov=(air?65:61)+(cam.aspect<.91?9:0)-lift*10;cam.updateProjectionMatrix();
  U.yaw.value=-yaw;U.tilt.value=-pitch-.1
 }
 // Once the print opens, the letter drifts alongside the route at the banks.
 function sail(){
  if(!paper){paper=letterBoat();worlds[1].stage.add(paper)}
  let s=[6.4,56,219,412,523].find(n=>n>state.s-6);
  paper.visible=s!==undefined&&s-state.s<56;
  if(!paper.visible)return;
  let b=s===6.4?sign:(s===56||s===412?-1:1);
  const x=pieces[1].route(s)+b*(s===6.4?2.06:3.47)+.26*cos(.86*clock+s);
  s+=.52*sin(clock*.53+s);
  set(paper,x,waterY(x,s,clock)+.11,-s);
  paper.scale.setScalar(.85);
  paper.rotation.set(.077*sin(clock*2.8),-.45*b+.13*cos(clock),.076*sin(.73*s+clock*2));
  if(act==='opening'&&progress()<.664)paper.visible=false
 }
 function launch(x,y){
  ox=x;oy=clamp(y,.165,.477);sign=x<.5?-1:1;launched=clock
 }
 function disturb(x,y,power){
  u.touchC.value.copy(u.touchB.value);u.touchB.value.copy(u.touchA.value);
  u.touchA.value.set(x,y,clock,power)
 }
 function pointer(e,pressed){
  if(act!=='sheet'||page.classList.contains('listing'))return;
  const rect=input.getBoundingClientRect();
  let x=clamp((e.clientX-rect.left)/rect.width),y=clamp(1-(e.clientY-rect.top)/rect.height);
  if(chapter===3){lampTarget.set(x,y);exploring=true}
  if(pressed){
   e.preventDefault();input.setPointerCapture(e.pointerId);
   if(chapter===1){
    launch(clamp(x,.105,.895),y);
    score.fx('water',.83,.96)
   }else if(chapter===3)score.fx('flip',.41,1.18);
   else score.fx('cape',.32,.9)
  }else if(clock-u.touchA.value.z<.069)return;
  disturb(x,y,pressed?1:e.buttons?.78:.34)
 }
 function artPosition(p,dt){
  const src=paperPrints[chapter],aspect=src.naturalWidth/src.naturalHeight;
  const frame=portal.layout(aspect),{w,h,wide,height}=frame;
  const z=smoothstep(.022,.396,p);
  let a=mix(wide,max(w,aspect*h)*1.022,z);
  a*=1+(reduced.matches?0:.24)*smoothstep(.23,.88,p);
  const cx=mix(frame.x,w/2,z),cy=mix(h-frame.y,h/2,z);
  portal.moulding(frame,cx,h-cy,a/wide,z);
  frameRect={left:cx-a/2,bottom:cy-a/aspect/2,width:a,height:a/aspect};
  if(chapter===3){
   const t=u.torch.value,settle=smoothstep(.02,.41,p);
   if(!exploring&&p===0)lampTarget.set(.413+.051*sin(.48*clock),.489+.079*sin(.36*clock));
   const lag=exploring?32:6;
   t.x=approach(t.x,mix(lampTarget.x,.49,settle),lag,dt);
   t.y=approach(t.y,mix(lampTarget.y,.49,settle),lag,dt);
   t.z=aspect;t.w=settle
  }
  u.crop.value.set(.5-cx/a,.5-cy*aspect/a,w/a,h*aspect/a);
  u.ratio.value=w/h;u.zoomIn.value=p;u.time.value=clock;u.boat.value.z=0;
  flecks.visible=p>.399&&p<.917&&!reduced.matches;
  if(chapter===1&&launched>=0&&p<.664){
   let t=clock-launched,converge=smoothstep(.416,.64,p),g=smoothstep(.06,.54,p);
   let drift=(.5-ox)*.51*(1-exp(-.46*t));
   const sx=mix(ox+drift,.5+sign*.085,g),sy=mix(oy+.005*sin(clock*2.7),.344,g);
   let scale=min(a*.069,wide*.108)*smoothstep(0,.42,t)*(1+.23*g);
   let bx=cx+(sx-.5)*a,by=cy+(sy-.5)*a/aspect;
   flat.left=-w/2;flat.right=w/2;flat.top=h/2;flat.bottom=-h/2;flat.updateProjectionMatrix();
   folded.rotation.set(.21+.036*sin(clock*2),-.31*sign+.093*sin(clock*1.13),.049*sin(clock*2.5));
   // Align the paper with the skiff's projected waterline before it changes scenes.
   if(converge>0){
    paper.getWorldPosition(boatPoint).applyMatrix4(cam.matrixWorldInverse);
    const k=-h*.5*cam.projectionMatrix.elements[5]/boatPoint.z;
    bx=mix(bx,w*.5+boatPoint.x*k,converge);by=mix(by,h*.5+boatPoint.y*k,converge);
    scale=mix(scale,.85*k,converge);
    boatTurn.copy(cam.quaternion).invert().multiply(paper.getWorldQuaternion(foldTurn));
    folded.quaternion.slerp(boatTurn,converge)
   }
   set(folded,bx-w/2,by-h/2,0);folded.scale.setScalar(scale);
   u.boat.value.set(bx/w,by/h,scale*2/w,1)
  }
 }
 function draw(dt){
  if(act!=='opening'&&act!=='sheet')return false;
  if(act==='opening'){
   actTime+=dt;
   if(progress()>=1){skip();if(chapter===3)room.draw(0);else nightDraw(0);return true}
  }
  const p=progress(),land=p>.413;
  if(p>0){
   if(!sounded&&p>.41){sounded=true;score.fx(chapter===1?'water':'cape',chapter===1?.91:.31,.76)}
  }
  if(land){if(chapter===3)room.draw(dt);else nightDraw(dt)}
  if(p<.918){
   artPosition(p,dt);
   if(!land)portal.galleryWall();
   renderer.autoClear=false;
   if(p<.396){
    const b=frameRect,lo=max(0,b.left),low=max(0,b.bottom);
    renderer.setScissor(lo,low,min(innerWidth,b.left+b.width)-lo+1,min(innerHeight,b.bottom+b.height)-low+1);
    renderer.setScissorTest(true);
   }
   renderer.render(plate,flat);
   if(u.boat.value.z>.0001){
    renderer.autoClear=false;renderer.clearDepth();renderer.render(desk,flat);
   }
   if(p<.396)renderer.setScissorTest(false);
   renderer.autoClear=true
  }
  return true
 }
 function turn(step){
  if((act!=='sheet'&&act!=='hall'))return;
  score.fx('flip',.58,1);selectMap(order[(order.indexOf(chapter)+step+4)%4])
 }
 function key(e){

  const c=e.code;
  if(act==='opening'){
   if(['Space','Enter','Escape'].includes(c)&&!e.repeat)skip();
   e.preventDefault();return true
  }
  if(page.classList.contains('listing')&&c==='Escape'){galleryList(false);return true}
  if(c==='ArrowLeft'||c==='ArrowRight'){
   e.preventDefault();if(!e.repeat)turn(c==='ArrowLeft'?-1:1);return true
  }
  return false
 }
 function install(){
  $('prevPrint').onclick=()=>turn(-1);$('nextPrint').onclick=()=>turn(1);
  input.addEventListener('pointerdown',e=>pointer(e,true));
  input.addEventListener('pointermove',e=>pointer(e,false));
  input.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')exploring=false});
 }
 return {turn,install,copy,open,hide,begin,skip,draw,progress,camera,endPaper,key,sail}
})();


// All stops share the same child rig. Its feet and the picture centres live
// in the coordinates of the exhibition wall, even when the viewport pans.
const foyer=(()=>{
 const groupScene=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,.05,50);
 const key=new T.DirectionalLight(0xffeddb,2.01),rim=new T.DirectionalLight(0xffecd7,1.76);
 key.position.set(-4,6,1.5);rim.position.set(2,4,-4);
 groupScene.add(key,rim,new T.HemisphereLight(0xfff9ee,0xe4bf99,1.74));
 const root=$('museum'),track=$('artTrack'),wall=$('museumWall');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 // Only the four playable paintings belong on the wall, even after the finale.
 const stops=order;
 let active=0,pos=0,velocity=0,pan=0,moving=false,walkDistance=0;
 let w=0,h=0,wallWidth=0,pitch=0,stepLength=0,unit=0,groundY=0,gesture=null,swiped=false;
 const id=()=>stops[active]??inStore.map;
 const location=k=>wallWidth*.5+(k-(stops.length-1)*.5)*pitch;
 const centre=k=>clamp(location(k)-w*.5,0,max(0,wallWidth-w));
 const stopName=i=>archive[i].short;
 // In the gallery a complete tilt and return selects exactly one neighbour.
 // Arming at neutral prevents a tilt carried over from a race selecting a painting.
 let armed=false,leanTime=0,leanDir=0;
 function resetLean(){
  armed=false;leanDir=leanTime=0;
  delete root.dataset.lean
 }
 function tiltSelect(dt){
  if(!motion.on()||gesture||document.hidden||motion.open()||!$('folio').hidden||$('story').open){
   resetLean();return
  }
  const x=motion.value(),dir=Math.sign(x);
  if(abs(x)<.13){resetLean();armed=true;return}
  if(!armed||abs(x)<.37){
   leanTime=leanDir=0;
   if(armed)delete root.dataset.lean;
   return
  }
  if(dir!==leanDir){leanDir=dir;leanTime=0}
  leanTime+=dt;
  if(leanTime<.14)return;
  armed=false;root.dataset.lean=dir<0?'left':'right';
  move(dir)
 }
 function hang(){
  track.replaceChildren();
  stops.forEach((i,k)=>{
   const b=document.createElement('button');b.className='work';b.dataset.painting=i;
   const clear=hasClue(i);
   const img=paperPrints[i];
   const label=stopName(i);
   b.setAttribute('aria-label',label+(inStore.invitation==='stay'?'，欣赏画作':clear?'，已完成，重新开跑':'，直接开跑'));
   
   const frameImage=journalText(b,'span',undefined,'mould'),thumb=journalText(frameImage,'img');thumb.alt='';thumb.draggable=false;if(clear||cleared(i)){const corner=journalText(frameImage,'span',clear?'✓':'?',clear?'hallCheck':'hallCheck pending');corner.title=clear?'已获得线索':'线索待解'}const textLabel=journalText(b,'span',undefined,'wallText');textLabel.lang='en';journalText(textLabel,'b',pieces[i].en);
   b.querySelector('img').src=img.src;markFrame(b,i);
   b.onclick=e=>{
    if(e.detail&&swiped)return;
    request('run',i)
   };
   b.addEventListener('focus',e=>{if(b.matches(':focus-visible')&&phase==='museum'&&k!==active)select(k,false)});
   track.append(b)
  });
 }
 function labels(){
  const i=id(),full=allClear(),n=countPages();
  [...track.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===active)));
  const visit=inStore.invitation==='stay';
  $('hallEnter').textContent=visit?'欣赏画作':isUnfinished(i)?route(i).waiting?'继续找线索':'继续拼画':'进入画中';
  $('hallEnter').setAttribute('aria-label',$('hallEnter').textContent+' · '+stopName(i));
  $('hallWalk').hidden=visit||!cleared(i);
  $('hallWalk').setAttribute('aria-label','自由探索《'+stopName(i)+'》');
  $('hallLive').textContent=stopName(i)+(hasClue(i)?'，已获得线索':cleared(i)?'，继续找线索':'，可进入');
  $('galleryHelp').textContent=motion.on()?'左右倾斜选画　·　轻点画作开跑':touch?'左右滑动选画　·　轻点画作开跑':'点击画作开跑　·　← → 选画　·　Enter 开始';
  $('readOpening').lang=visit?'zh-CN':'en';$('readOpening').lastChild.textContent=visit?'回到故事':'Prologue';
  $('readOpening').setAttribute('aria-label',visit?'再读来信，选择是否去救梵高':'重温序章');
  $('missionText').hidden=full||visit;
  $('missionText').textContent='线索  '+n+' / 4';
  $('rescue').hidden=!full||visit;$('rescue').textContent=inStore.returned?'重温终章　↗':'回到那一夜，去救他　↗';
  $('journal').hidden=visit;
  if(visit)$('galleryHelp').textContent='自由看画　·　点「回到故事」重新选择';
  $('journal').setAttribute('aria-label','打开手札，已找到 '+n+' 条线索');
  $('tally').textContent=n+' / 4'
  $('myJourney').hidden=visit;
  const journey=$('myJourney');journey.replaceChildren();journalText(journey,'span','My Journey').lang='en';journalText(journey,'b',readPoints(journeyTotal())+' 分　↗');
 }
 function layout(){
  if(phase!=='museum')return;
  w=innerWidth;h=innerHeight;
  const wide=w/h>=1.18;
  wallWidth=wide?w:max(w,min(h*1.69,w*3.53));
  pitch=wallWidth*.213;
  const maxW=min(pitch*.9,h*.37),maxH=min(h*.282,maxW*.82);
  // Reserve two lines for the longer titles above the child's head.
  const frame=clamp(maxW*.029,4,14),middle=h*(wide?.367:.396);
  const size=h*.203;
  groundY=h*(wide&&h<520?.839:.822);unit=size/1.68;stepLength=unit*1.43;
  eye.left=-w/(2*unit);eye.right=-eye.left;eye.top=h/(2*unit);eye.bottom=-eye.top;
  eye.position.set(0,0,12);eye.updateProjectionMatrix();
  wall.style.width=wallWidth+'px';
  wall.style.setProperty('--trim',frame+'px');
  // Keep the wall above each frame out of the one-tap start target.
  const top=middle-maxH*.5-8;
  wall.style.setProperty('--titleY',(middle-top+maxH*.5+clamp(.017*h,7,19))+'px');
  [...track.children].forEach((b,k)=>{
   const img=paperPrints[stops[k]];
   const ratio=img.naturalWidth/img.naturalHeight||1.5;
   const bw=min(maxW-2*frame,(maxH-2*frame)*ratio);
   b.style.top=top+'px';b.style.left=location(k)+'px';b.style.width=pitch*.978+'px';
   Object.assign(b.querySelector('.mould').style,{top:(middle-top)+'px',width:(bw+2*frame)+'px',height:(bw/ratio+2*frame)+'px'});
  });
  pan=centre(pos);if(!$('game').classList.contains('openingNight'))paint(0)
 }
 function paint(dt){
  const x=location(pos);
  const facing=Math.abs(velocity)>.006?-Math.sign(velocity)*1.50:(active%2?-.18:.24);
  state.facing=approach(state.facing,facing,14,dt);
  state.speed=approach(state.speed,moving?2.75:0,18,dt);
  updateHero(dt);
  const rise=clamp(state.speed/2.6);
  set(hero,(x-pan-w/2)/unit,(h/2-groundY)/unit+.01,.0);
  hero.rotation.y=state.facing;
  $('footShade').style.transform='translate3d('+x+'px,'+groundY+'px,0) translate(-50%,-50%)';
  wall.style.transform='translate3d('+(-pan)+'px,0,0)';
  renderer.render(groupScene,eye)
 }
 function show(which=inStore.map){
  resetLean();
  dismissPanels();
  if(phase!=='museum'){
   exitAct();resetInput();
   if(windLevel)windLevel.gain.setTargetAtTime(0,audioCtx.currentTime,.16);
   for(const key of ['overlay','pause','dash','action','hud','keys','credit','allArt','salon','framer','turnArt','cut','unlock','liner','walkUI','wash'])$(key).hidden=true;
   $('game').className='intro inMuseum';$('game').dataset.scene='museum';
   phase='museum';act='museum';groupScene.add(hero);
   renderer.setClearAlpha(0);renderer.autoClear=true;renderer.setScissorTest(false);
   root.hidden=false;score.mode('museum')
  }
  syncProgress();hang();active=max(0,stops.indexOf(which));pos=active;velocity=walkDistance=0;moving=false;gesture=null;swiped=false;
  Object.assign(state,{walk:true,x:0,s:0,y:0,air:false,wings:0,tumble:0,vy:0,vx:0,speed:0,stride:0,focus:0,dash:0,facing:active%2?-.18:.24});
  document.activeElement?.blur?.();labels();layout();previous=performance.now()
 }
 function leave(){
  if(phase!=='museum')return;
  root.hidden=true;gesture=null;
  scene.add(hero);hero.rotation.set(0,0,0);state.walk=false;
  renderer.setClearAlpha(1);phase='intro';act='';
  $('journal').setAttribute('aria-label','打开手札')
 }
 function select(k,mouse=true){
  if(phase!=='museum'||k===active||k<0||k>=stops.length)return;
  audioInit();if(mouse)document.activeElement?.blur?.();
  active=k;inStore.map=id();saveBook();
  labels();if(reduce.matches){pos=active;velocity=0;pan=centre(active);moving=false;paint(0)}
 }
 function move(dir){
  select((active+dir+stops.length)%stops.length)
 }
 function request(what,i=id()){
  if(phase!=='museum'||curtain.open||!$('folio').hidden)return;
  audioInit();
  if(inStore.invitation==='stay'){score.fx('open',.39,1.1);lookAtPainting(i);return}
  // The dedicated continue button can resume a clue. Tapping the art always runs.
  if(what==='enter'&&isUnfinished(i)){interlude.show(i,'resume');return}
  selectMap(i,'run')
 }
 function frame(dt){
  if(phase!=='museum')return;
  tiltSelect(dt);
  if(w!==innerWidth||h!==innerHeight)layout();
  const dist=active-pos;
  if(abs(dist)>.0001){
   const dir=Math.sign(dist);
   const cap=clamp(unit*4.9/pitch,.92,1.68)*min(1.43,1+.25*abs(dist));
   const target=dir*min(cap,sqrt(abs(dist)*14));
   velocity=approach(velocity,target,13,dt);
   let delta=velocity*dt;
   if(abs(delta)>=abs(dist)&&delta*dist>=0)delta=dist;
   pos=clamp(pos+delta,0,stops.length-1);
   const travelled=abs(delta)*pitch;
   walkDistance+=travelled;state.stride+=travelled/stepLength*tau/1.128;
   if(walkDistance>stepLength*.5){
    walkDistance%=stepLength*.5;
    score.fx('wood'+(floor(state.stride/pi)%3),.082,1.02);
   }
  }
  moving=abs(active-pos)>.0001;
  if(!moving){pos=active;velocity=0}
  pan=approach(pan,centre(pos),16,dt);
  if(abs(pan-centre(pos))<.12)pan=centre(pos);
  paint(dt);
 }
 function keyDown(e){
  const c=e.code;
  if(c==='KeyJ'){if(inStore.invitation!=='stay')openFolio(id());return}
  if(c==='ArrowRight'||c==='KeyD'||c==='ArrowLeft'||c==='KeyA'){
   e.preventDefault();if(!e.repeat)move(c==='ArrowRight'||c==='KeyD'?1:-1);return
  }
  if(/^Digit[1-4]$/.test(c)){select(+c.slice(-1)-1);return}
  if(c==='Enter'||c==='Space'||c==='ArrowUp'){
   if(e.target.closest?.('button')&&e.target.matches(':focus-visible')&&!e.target.closest('.work'))return;
   e.preventDefault();if(!e.repeat)request('run')
  }
 }
 function init(){
  // A movement while reading, calibrating or switching apps must not navigate.
  const modalChanges=new MutationObserver(()=>{
   resetLean();
   if(phase==='museum')labels()
  });
  for(const id of ['motionPanel','story','folio','moment']){
   const panel=$(id);
   if(panel)modalChanges.observe(panel,{attributes:true,attributeFilter:['open','hidden','data-mode']})
  }
  document.addEventListener('visibilitychange',resetLean);
  addEventListener('orientationchange',resetLean);
  $('museumWall').prepend(museumWallPhoto);museumWallPhoto.id='architecture';museumWallPhoto.alt='';museumWallPhoto.draggable=false;
  $('goLeft').onclick=()=>move(-1);$('goRight').onclick=()=>move(1);
  $('hallEnter').onclick=()=>request('enter');
  $('hallWalk').onclick=()=>explore(id());
  $('rescue').onclick=()=>{audioInit();timePassage()};
  root.addEventListener('pointerdown',e=>{
   resetLean();
   if(!e.isPrimary||e.target.closest('#hallBottom,#memoryGate,#readOpening,#myJourney'))return;
   swiped=false;gesture={x:e.clientX,y:e.clientY,id:e.pointerId}
  });
  root.addEventListener('pointerup',e=>{
   if(gesture?.id!==e.pointerId)return;
   const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;
   swiped=abs(dx)>18||abs(dy)>18;
   if(abs(dx)>36&&abs(dx)>abs(dy))move(dx<0?1:-1)
  });
  root.addEventListener('pointercancel',()=>gesture=null);
  addEventListener('resize',layout)
 }
 return {init,show,leave,id,frame,keyDown,request,select,layout,groupScene};
})();


// Adapted from three.js r133 DeviceOrientationControls (MIT, see three-license.txt).
// https://github.com/mrdoob/three.js/blob/r133/examples/jsm/controls/DeviceOrientationControls.js
// Project screen-right onto gravity. The compass heading cannot affect steering.
