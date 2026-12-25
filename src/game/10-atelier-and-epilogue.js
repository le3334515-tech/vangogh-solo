const atelier=(()=>{
 const key='wind.trial90.gift.1',W=1024,H=836;
 const colors=[['夜蓝','#123858'],['钴蓝','#256cbb'],['湖蓝','#55bed8'],['松绿','#107465'],['橄榄绿','#93a431'],['铬黄','#f8c72c'],['橘黄','#f18728'],['朱红','#ce3925'],['茶褐','#80472f'],['粉白','#fffcf1']];
 const icons={
  pen:'M8 14C10 9 18 2 21 3S17 12 11 16M10 16C12 20 6 22 2 20C6 19 4 14 8 14Z',
  erase:'M4 17Q2 15 4 13L14 3Q15 2 16 3L22 9Q23 10 22 11L13 20H7ZM8 9L17 18M10 20H22',
  note:'M4 8V4H20V8M12 4V20M8 20H16',
  undo:'M9 5L3 11L9 17M3 11H15Q21 11 21 18',
  redo:'M15 5L21 11L15 17M21 11H9Q3 11 3 18',
  wipe:'M4 6H20M9 6V3H15V6M6 6L7 21H17L18 6M10 10V17M14 10V17',
  save:'M12 3V15M7 10L12 15L17 10M4 14V20H20V14',
  back:'M21 12H3M10 5L3 12L10 19'
 };
 const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[name]+'"/></svg>';
 const action=(id,name,label)=>'<button type="button" id="'+id+'" title="'+label+'" aria-label="'+label+'">'+icon(name)+'<span>'+label+'</span></button>';
 let panel,paper,ctx,original=null,receiver=null,caption,location;
 let mode='pen',colour=colors[0][1],size=10,stroke=null,items=[],redo=[];
 const makeLayer=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
 function restore(give){
  try{
   const url=localStorage.getItem(key);
   if(!url?.startsWith('data:image/png;base64,'))return;
   const img=new Image();
   img.onload=()=>{
    if(original||items.length||stroke)return;
    original=img;give(img);
    if(panel)refresh()
   };
   img.src=url
  }catch{}
 }
 function createPanel(){
  panel=document.createElement('dialog');panel.id='atelier';panel.setAttribute('aria-labelledby','dearVincent');
  panel.innerHTML='<section class="studio">'+
   '<div class="pigments">'+action('studioBack','back','返回')+
    '<h2 id="dearVincent" lang="en">Dear Vincent,</h2>'+
    '<div id="paintshelf" role="group" aria-label="颜料">'+colors.map(([name,c])=>'<button type="button" aria-label="'+name+'" title="'+name+'" data-pigment="'+c+'" style="--pigment:'+c+'"></button>').join('')+'</div>'+
    '<label id="customHue"><input type="color" aria-label="自选颜色" value="#123858">自选颜色</label></div>'+
   '<div class="stand"><div class="paperFrame"><canvas id="giftPaper" width="'+W+'" height="'+H+'" aria-label="给梵高的画布，拖动画画或写字"></canvas></div></div>'+
   '<div class="instruments"><div class="inkGroup" role="group" aria-label="工具">'+action('inkPen','pen','画笔')+action('inkErase','erase','橡皮')+action('inkNote','note','题字')+'</div>'+
    '<div class="widths" role="group" aria-label="粗细">'+[4,10,23,47].map((v,i)=>'<button aria-label="'+['细','中','粗','特粗'][i]+'" data-weight="'+v+'"><i style="width:'+[4,8,14,22][i]+'px"></i></button>').join('')+'</div>'+
    '<div class="edits">'+action('inkUndo','undo','撤销')+action('inkRedo','redo','重做')+action('inkClear','wipe','清空')+'</div>'+
    '<p id="inkHint" role="status"></p><div class="giveActions">'+action('inkSave','save','保存图片')+
    '<button id="giveArt">送给梵高 ↗</button></div></div></section>';
  document.body.append(panel);
  paper=$('giftPaper');ctx=paper.getContext('2d');
  caption=document.createElement('dialog');caption.id='inscription';caption.setAttribute('aria-label','题字');
  caption.innerHTML='<form><label>在画上写下一句话<input type="text" maxlength="48" id="wordsForVincent" autocomplete="off" placeholder="写给文森特…" required></label><div><button type="button">取消</button><button type="submit">写在画上</button></div></form>';
  document.body.append(caption);
  caption.querySelector('button').onclick=()=>caption.close();
  caption.querySelector('form').onsubmit=e=>{
   e.preventDefault();const text=$('wordsForVincent').value.trim();if(!text)return;
   commit({mode:'note',colour,size,text,point:location});caption.close()
  };
  $('studioBack').onclick=()=>panel.close();
  $('inkPen').onclick=()=>choose('pen');$('inkErase').onclick=()=>choose('erase');$('inkNote').onclick=()=>choose('note');
  for(const swatch of panel.querySelectorAll('[data-pigment]'))swatch.onclick=()=>setHue(swatch.dataset.pigment);
  $('customHue').querySelector('input').oninput=e=>setHue(e.target.value);
  for(const b of panel.querySelectorAll('[data-weight]'))b.onclick=()=>{size=Number(b.dataset.weight);controls()};
  $('inkUndo').onclick=()=>{if(!stroke&&items.length){redo.push(items.pop());refresh()}};
  $('inkRedo').onclick=()=>{if(!stroke&&redo.length){items.push(redo.pop());refresh()}};
  $('inkClear').onclick=()=>{if(!stroke)commit({mode:'clear'})};
  $('giveArt').onclick=deliver;
  $('inkSave').onclick=download;
  paper.onpointerdown=begin;paper.onpointermove=move;
  paper.onpointerup=finish;
  paper.onpointercancel=paper.onlostpointercapture=()=>{if(stroke){stroke=null;refresh()}};
  panel.onkeydown=e=>{
   if(e.ctrlKey||e.metaKey){
    if(e.code==='KeyZ'||e.code==='KeyY'){e.preventDefault();$(e.shiftKey||e.code==='KeyY'?'inkRedo':'inkUndo').click()}
   }
  };
  panel.onclose=()=>{stroke=null;previous=performance.now();$('paintHere')?.focus({preventScroll:true})};
 }
 function choose(tool){mode=tool;controls()}
 function setHue(c){
  colour=c;$('customHue').querySelector('input').value=c;
  if(mode==='erase')mode='pen';controls()
 }
 function controls(){
  panel.dataset.tool=mode;panel.style.setProperty('--ink',colour);
  for(const b of panel.querySelectorAll('[data-pigment]'))b.setAttribute('aria-pressed',b.dataset.pigment.toLowerCase()===colour.toLowerCase());
  for(const b of panel.querySelectorAll('[data-weight]'))b.setAttribute('aria-pressed',+b.dataset.weight===size);
  for(const t of ['pen','erase','note'])$('ink'+t[0].toUpperCase()+t.slice(1)).setAttribute('aria-pressed',mode===t);
  $('inkUndo').disabled=!items.length;$('inkRedo').disabled=!redo.length;
  const empty=items.length?items[items.length-1].mode==='clear':!original;
  $('inkClear').disabled=$('inkSave').disabled=$('giveArt').disabled=empty;
  $('inkHint').textContent=mode==='note'?'点画布，选择题字的位置':mode==='erase'?'擦去不满意的笔画':'画一幅画，或手写几句话';
 }
 function style(s){
  ctx.globalCompositeOperation=s.mode==='erase'?'destination-out':'source-over';
  ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=ctx.fillStyle=s.colour;ctx.lineWidth=s.mode==='erase'?max(28,s.size*2):s.size;
 }
 function paint(s){
  if(s.mode==='clear'){ctx.clearRect(0,0,W,H);return}
  style(s);
  if(s.mode==='note'){
   const [x,y]=s.point,px=({4:36,10:53,23:74,47:100})[s.size];
   ctx.font=px+'px GalleryLatin, WindSoft';ctx.textAlign='center';ctx.textBaseline='middle';
   const half=min(W-32,ctx.measureText(s.text).width)/2;
   ctx.fillText(s.text,clamp(x,half+16,W-half-16),clamp(y,px*.68,H-px*.68),W-32);
   return
  }
  const p=s.points;
  ctx.beginPath();ctx.arc(p[0],p[1],ctx.lineWidth*.5,0,tau);ctx.fill();
  if(p.length>2){
   ctx.beginPath();ctx.moveTo(p[0],p[1]);
   for(let j=2;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1]);
   ctx.stroke()
  }
 }
 function refresh(){
  ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,W,H);
  if(original)ctx.drawImage(original,0,0,W,H);
  items.forEach(paint);controls()
 }
 function commit(s){
  items.push(s);redo.length=0;paint(s);controls()
 }
 function point(e){
  const b=paper.getBoundingClientRect();
  return [Math.round((e.clientX-b.left)*W/b.width),Math.round((e.clientY-b.top)*H/b.height)]
 }
 function begin(e){
  if(!e.isPrimary||e.button!==0||stroke)return;
  e.preventDefault();
  if(mode==='note'){
   location=point(e);$('wordsForVincent').value='';caption.showModal();$('wordsForVincent').focus();return
  }
  paper.setPointerCapture(e.pointerId);
  stroke={mode,colour,size,points:point(e),id:e.pointerId};paint(stroke)
 }
 function move(e){
  if(stroke?.id!==e.pointerId)return;
  const path=stroke.points,events=e.getCoalescedEvents?.();
  style(stroke);ctx.beginPath();ctx.moveTo(path[path.length-2],path[path.length-1]);
  for(const sample of events?.length?events:[e]){
   const [x,y]=point(sample);
   if(x===path[path.length-2]&&y===path[path.length-1])continue;
   path.push(x,y);ctx.lineTo(x,y)
  }
  ctx.stroke()
 }
 function finish(e){
  if(stroke?.id!==e.pointerId)return;
  // Join segments once at lift-off, exactly as undo and redo will render them.
  move(e);items.push(stroke);stroke=null;redo.length=0;refresh()
 }
 function hasInk(){
  const bytes=ctx.getImageData(0,0,W,H).data;
  for(let i=3;i<bytes.length;i+=4)if(bytes[i])return true;
  $('inkHint').textContent='画布还是空的，先落一笔吧';return false
 }
 function deliver(){
  if(stroke||!hasInk())return;
  original=makeLayer();original.getContext('2d').drawImage(paper,0,0);
  items=[];redo=[];
  let saved=false;
  try{localStorage.setItem(key,original.toDataURL('image/png'));saved=true}catch{}
  panel.close();receiver(original,saved);score.cue('letter')
 }
 function download(){
  if(stroke||!hasInk())return;
  const print=makeLayer(),g=print.getContext('2d');
  g.fillStyle='#fff3d8';g.fillRect(0,0,W,H);g.drawImage(paper,0,0);
  const link=document.createElement('a');link.download='给文森特的画.png';link.href=print.toDataURL('image/png');link.click()
 }
 function open(give){
  if(!panel)createPanel();
  receiver=give;refresh();panel.showModal()
 }
 return {restore,open,get active(){return !!panel?.open}}
})();

// The epilogue borrows the game's existing WebGL surface while the modal is open.
// Keep one cast and one field for repeated visits, with no second animation loop.
const summer=(()=>{
 let world=null,host=null,drag=null,time=0,yaw=0,pitch=0,x=0,y=0,pan=false;
 let elapsed=Infinity,openingLine='',reply='';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Restoring a saved painting only changes the canvas. A new gift gets one response.
 function receive(image,saved=true){
  if(!host)return;
  world.give(image);elapsed=0;
  reply=saved?'“谢谢你，我会好好收藏。”':'画已放上画架，本次打开有效';
  frame(0)
 }
 function start(el){
  if(!world){world=makeSummer();atelier.restore(world.give)}
  host=el;time=yaw=pitch=x=y=0;drag=null;pan=false;
  elapsed=Infinity;openingLine=$('received').textContent;
  const edit=()=>atelier.open(receive);
  $('paintHere').onclick=edit;
  host.append(renderer.domElement);
  host.onpointerdown=e=>{
   if(!e.isPrimary)return;
   host.setPointerCapture(e.pointerId);pan=false;
   drag={id:e.pointerId,px:e.clientX,py:e.clientY,x,y}
  };
  host.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   const dx=e.clientX-drag.px,dy=e.clientY-drag.py;
   if(!pan&&abs(dx)+abs(dy)<7)return;
   pan=true;
   x=clamp(drag.x-dx/innerWidth*3.7,-1,1);y=clamp(drag.y+dy/innerHeight*2.4,-1,1)
  };
  host.onpointerup=host.onpointercancel=()=>{drag=null};
  host.onclick=e=>{
   if(pan&&e.detail)return;
   if(world.onEasel(e.clientX,e.clientY))edit();
   else $('fullArt').click()
  };
  frame(0)
 }
 function stop(){
  if(!host)return;
  $('grain').before(renderer.domElement);host=null;drag=null;
  previous=performance.now()
 }
 function frame(dt){
  if(!host||host.hidden||atelier.active)return;
  const calm=reduced.matches;
  time+=dt*(calm?.54:1);
  if(!drag){
   x=approach(x,0,.94,dt);y=approach(y,0,.94,dt)
  }
  const tilt=motion.on()&&!drag&&!calm?motion.value()*.58:0;
  yaw=approach(yaw,clamp(x+tilt,-1,1),6.2,dt);pitch=approach(pitch,y,6.2,dt);
  if(Number.isFinite(elapsed)){
   elapsed+=dt;
   const line=$('received'),text=elapsed>=.83&&elapsed<4.2?reply:openingLine;
   if(line.textContent!==text){
    line.textContent=text;
    if(!calm)line.animate([{opacity:.05},{opacity:1}],{duration:320,easing:'ease-out'})
   }
   if(elapsed>=4.2)elapsed=Infinity
  }
  world.draw(time,yaw,pitch,calm,host.closest('.onlyArt')!==null,elapsed)
 }
 return {get active(){return !!host},start,frame,stop,receive}
})();

function makeSummer(){
 const stage=new T.Scene(),eye=new T.PerspectiveCamera(38,1,.04,64);
 const honey=new T.DirectionalLight(0xffe2a1,2.18),rim=new T.DirectionalLight(0xffdc89,2.43);
 set(honey,-4,4.7,3.6);set(rim,-2.5,3.4,-4.3);
 stage.add(honey,rim,new T.HemisphereLight(0xfff6e7,0xf4be91,1.84));
 let seed=64429;
 const dice=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const between=(a,b)=>a+(b-a)*dice(),pick=a=>a[floor(dice()*a.length)];
 const wind=uniform(0);
 // A curved cobalt sky. The horizon and slight gold haze are in world space.
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
  varying vec3 dir;
  void main(){
   vec3 d=normalize(dir);
   float a=clamp(d.y*2.66,0.,1.);
   vec3 c=mix(vec3(.99,.914,.69),vec3(.20,.702,.84),smoothstep(-.06,.42,a));
   c=mix(c,vec3(.04,.24,.52),smoothstep(.29,1.12,a));
   c+=vec3(.56,.25,.057)*pow(max(dot(normalize(vec3(-.4,.21,-1.)),d),0.),13.);
   gl_FragColor=vec4(c,1.);
  }`});
 const vault=mesh(stage,new T.SphereGeometry(46,36,22),skyMat);vault.renderOrder=-99;
 // Small tapered strokes form clouds, the Alpilles, distant cypresses and wheat.
 // Each set of strokes is one mesh. The two wind weights keep every root fixed.
 function strokes(){
  const p=[],colors=[],bend=[],index=[];
  const c=new T.Color();
  function line(points,colour,strength=0){
   c.set(colour);
   const offset=p.length/3;
   for(let k=0;k<points.length;k++){
    const [x,y,z,r,shade=1,f=k/(points.length-1)]=points[k];
    const a=points[max(0,k-1)],b=points[min(points.length-1,k+1)];
    const dx=b[0]-a[0],dy=b[1]-a[1],scale=r/(sqrt(dx*dx+dy*dy)||1);
    for(let side of [-1,1]){
     p.push(x+side*dy*scale,y-side*dx*scale,z);
     const light=shade*(side===1?.87:1);
     colors.push(c.r*light,c.g*light,c.b*light);bend.push(strength*f*f)
    }
    if(k){const j=offset+2*k;index.push(j-2,j-1,j,j,j-1,j+1)}
   }
  }
  function build(cloud=false){
   const g=new T.BufferGeometry();attr(g,'position',p,3);attr(g,'color',colors,3);attr(g,'bend',bend,1);g.setIndex(index);
   const m=basic(0xffffff,{vertexColors:true,side:T.DoubleSide});
   m.customProgramCacheKey=()=>cloud?'summer-air':'summer-grain';
   m.onBeforeCompile=shader=>{
    shader.uniforms.wind=wind;
    const motion=cloud?`
     transformed.x+=bend*(1.4*sin(wind*.21+position.z*.11)+.39*sin(wind*.48+position.y*.91));
     transformed.y+=bend*.16*sin(position.x*.75+wind*.72);
    `:`
     float a=position.x*2.3+position.z*1.42-wind*3.05;
     float wave=.56+.42*sin(a+.67*sin(.32*a))+.22*sin(a*1.92+position.x*.9);
     transformed.x+=bend*wave;
     transformed.y-=bend*.32*wave*wave;
     vColor.rgb*=1.+bend*(.49-.6*wave);
    `;
    shader.vertexShader='uniform float wind;attribute float bend;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+motion)
   };
   const field=mesh(stage,g,m);field.frustumCulled=false;
  }
  return {line,build}
 }
 const clouds=strokes(),land=strokes();
 for(let j=0;j<24;j++){
  const cx=between(-23,21),cy=between(3.9,10.2),z=between(-24,-17);
  const len=between(2.4,6.4),phase=dice()*6;
  for(let k=0;k<29;k++){
   const s=between(-1,1),x=cx+len*s,y=cy+sin(phase+s*2.9)*.52;
   const width=between(.42,2.4),h=between(.018,.15),dy=between(-.54,.54)*(1-.54*abs(s));
   const dots=[];
   for(let a=0;a<=7;a++){
    const f=a/7,t=(f-.5)*width;
    dots.push([x+t,y+dy+.5*(sin(phase+s*2.9+t*.74)-sin(phase+s*2.9)),z+.009*k,h*(.02+sin(f*pi)),1,1])
   }
   clouds.line(dots,pick(dy>-.05?['#fff6ce','#ffebac','#fff9ea','#d6ede2']:['#8ad2e0','#afdcd2','#73b8d8']),1)
  }
 }
 clouds.build(true);
 for(let n=0;n<3;n++){
  const z=-15+3.6*n;
  const ridge=x=>1.5+.86-.48*n+.45*sin(x*.61+n*3)+.24*sin(x*1.31+n)+.065*sin(x*4.8);
  for(let j=0;j<330;j++){
   const x=-24+j*.15,y=ridge(x);
   const color=pick([['#678dc3','#749eca','#7c9aca'],['#3d7eab','#38769e','#3a80ac'],['#688b70','#5c8456','#638b62']][n]);
   land.line([[x,-1,z,.18],[x,y-.27,z,.16],[x+.09,y,z,.055]],color);
   for(let l=0;l<4;l++){
    const w=between(.1,.53),d=between(.03,.94);
    land.line([[x-w,y-d-.18,z+.07,.005],[x,y-d,z+.07,.048],[x+w*.5,y-d+.06,z+.07,.004]],pick(n===2?['#b7b844','#769449','#446d54']:['#81b2c5','#517ea3','#abc7bd']))
   }
  }
 }
 for(const [x,z,h] of [[-3.18,-3.4,2.48],[-3.67,-3.48,2.04],[3.6,-4.1,2.75],[4.18,-4.3,2.25],[-.36,-6.4,1.71],[-.82,-6.5,1.56],[-6.42,-3.1,2.96]]){
  for(let j=0;j<156;j++){
   const f=dice(),y=.13+f*(h-.23),dx=between(-1,1)*.115*h*pow(1-f,.55)+.036*sin(13*f);
   const g=x+dx,u=between(.18,.52),w=between(.038,.108)*(1-f*.66),zz=z+.008*dice();
   land.line([[g,y-u,zz,.014,.55,f],[g-.037,y-.42*u,zz+.04,w,.81,f],[g+between(-.033,.071),y+.13,zz,.003,1,f]],
    pick(dx<-.08?['#326258','#56834d','#98a733']:['#1f5051','#174453','#27554c','#30624e']),.16)
  }
 }
 land.build();
 const field=strokes();
 for(let n=0;n<(touch?8250:11600);n++){
  const z=between(-9,1.76),x=between(-1,1)*(1.34+max(0,1-z)*1.22);
  if(z>-.93&&abs(x)<1.41-.31*max(0,z)&&z<.72)continue;
  const near=z>.66&&abs(x)<1.42;
  const h=(near?.43:.77)+between(-.13,.16)+.084*sin(x*3.28+z)+.048*cos(z*5.1);
  const k=between(.08,.23),w=between(.011,.034)*(touch?1.24:1),d=between(-.13,.11);
  const sun=sin(.8*x+z*1.45+.6*cos(x*1.8))+.64*sin(3.25*x+z*1.45);
  const straw=pick(sun>0?['#df9820','#ffcd45','#ffe468','#fbba32']:['#c77016','#da8a20','#eaac29','#f6ad1f']);
  const head=pick(sun>.12?['#fff0a1','#ffda72','#ffe363']:['#f7b633','#ffc333','#ffd95a']);
  const u=x+d*1.45;
  field.line([[x,-.11,z,w*.68,.36,0],[x+.37*d,h*.59,z,w*.63,.88,.56],[x+d,h*.9,z,w*.44,.99,.84],[u,h,z,.001,1,1]],straw,k);
  field.line([[x+d*.83,h*.83,z,.002,.75,.8],[x+d*1.19,h*.96,z,w,1,.92],[u+.026,h+.086,z,.001,1,1.04]],head,k);
  if(z>-2&&n%2===1)field.line([[x,h*.37,z,.001,.59,.35],[x-.073,h*.69,z,w*.76,.81,.68],[x-.12,h*.76,z,.001,.98,.8]],straw,k);
  if(z>-.6&&n%24===0){
   const y=h+.056,m=between(.03,.048);
   for(let j=0;j<6;j++){
    const a=j*tau/6+.26,c=m*cos(a),s=.88*m*sin(a),zz=z+.001*j;
    field.line([[u,y,zz,.006,.5,1],[u+.7*c,y+.7*s,zz,m*.54,.97,1],[u+c,y+s,zz,m*.41,1,1],[u+c*1.21,y+s*1.21,zz,.002,1,1]],j%2?'#e43418':'#ff5626',k)
   }
   field.line([[u,y-.012,z+.01,.002,1,1],[u,y,z+.01,.015,1,1],[u,y+.012,z+.01,.002,1,1]],'#602126',k)
  }
 }
 field.build();
 // Broken straw and soft occlusion give the boots and easel contact with the ground.
 const dust=canvasTex(1024,768,(g,w,h)=>{
  g.fillStyle='#9e5829';g.fillRect(0,0,w,h);
  for(let i=0;i<21400;i++){
   const x=dice()*w,y=dice()*h;
   g.strokeStyle=pick(['#f2b64e','#804524','#ffcc67','#d99036','#dc8030','#92652a','#ffe69e']);
   g.lineWidth=between(1,9);g.globalAlpha=between(.22,.94);
   g.beginPath();g.moveTo(x,y);g.lineTo(x+between(6,43),y+between(-19,17)+10*cos(.052*x));g.stroke()
  }
  function shade(x,z,a,b,opacity){
   g.save();g.globalAlpha=opacity;g.translate(w/2+x*w/6,h/2+z*h/4.5);g.scale(a*w/6,b*h/4.5);
   const grad=g.createRadialGradient(0,0,.1,0,0,1);
   grad.addColorStop(0,'#301a1b');grad.addColorStop(1,'#301a1b00');
   g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
  }
  shade(.51,-.56,2.3,1.21,.47);shade(1.05,-.37,.82,.81,.9);
  shade(.12,.2,.49,.41,.9);shade(-.86,-.08,.59,.7,.72);
  for(let s of [-1,1])shade(-.856+s*.29,.11-s*.21,.18,.14,.85)
 });
 const groundPlane=mesh(stage,new T.PlaneGeometry(6,4.5),basic(0xffffff,{map:dust}),0,-.003,0);groundPlane.rotation.x=-pi/2;
 box(stage,'#a66c28',0,-.13,-4,28,.19,18);
 // A real wet canvas mounted on the easel. The nib and the mark use the same
 // local coordinates, including after the easel is tipped or the camera moves.
 const easel=group(stage,-.856,1.105,-.018);easel.rotation.set(-.115,.63,0,'YXZ');
 const A=.93,B=.76,oak='#9c5127',light='#eea652',umber='#502925';
 for(let side of [-1,1]){
  box(easel,oak,side*.235,-.423,-.079,.059,1.49,.072).rotation.z=side*.155;
  box(easel,light,side*.235-.02,-.423,-.041,.008,1.49,.009).rotation.z=side*.155
 }
 box(easel,oak,0,-.426,-.32,.066,1.54,.068).rotation.x=.37;
 box(easel,oak,0,.275,-.075,.081,.74,.068);
 box(easel,light,-.027,.275,-.04,.011,.74,.003);
 box(easel,oak,0,-B*.5-.033,-.02,1.06,.066,.18);
 box(easel,light,0,-B*.5-.018,.075,1.064,.018,.013);
 box(easel,umber,0,-B*.5-.057,.075,1.064,.014,.013);
 box(easel,'#edc88b',0,0,-.023,A+.014,B+.017,.046);
 box(easel,oak,0,B*.5+.012,.004,.203,.058,.043);
 ball(easel,'#efb331',0,B*.5+.007,.03,.019,.019,.012);
 for(let i=0;i<4;i++)ball(easel,['#ffbc21','#123565','#28a499','#dd4225'][i],-.431+i*.087,-B*.5+.01,.033,.036,.017,.024);
 const linen=document.createElement('canvas');linen.width=512;linen.height=416;
 const g=linen.getContext('2d');
 const dab=(x,y,a,b,w,c)=>{
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);
  g.quadraticCurveTo(x+a*.54,y+b*.26,x+a,y+b);g.stroke()
 };
 g.fillStyle='#f5dfad';g.fillRect(0,0,512,416);g.lineCap='round';
 for(let k=0;k<1580;k++){
  const x=between(22,473),y=between(23,385);
  const gold=y>217+11*sin(.023*x),hill=!gold&&y>193+14*sin(.036*x);
  dab(x,y,between(6,29),gold?-12:7*sin(x*.038+y*.019),between(2,13),
    pick(gold?['#e28528','#f1b52f','#ffd867','#d58c24','#ffdfa2']:hill?['#285d81','#668faf']:['#07659c','#48a3cb','#92cbd8','#297eae','#f6efd3']))
 }
 for(let j=0;j<155;j++){
  const t=dice(),k=tau*t,r=between(1,42);
  dab(112+r*sin(k),98+r*cos(k),cos(k)*9,-sin(k)*9,between(1,8),pick(['#ffcb4c','#ffec91','#fff096']))
 }
 for(let k=0;k<80;k++){
  const y=between(127,221),x=92+between(-1,1)*(y-125)*.23;
  dab(x,y,-2,-16,6,pick(['#175355','#263a41','#4c8153']))
 }
 const paint=new T.CanvasTexture(linen);paint.colorSpace=T.SRGBColorSpace;paint.anisotropy=2;
 mesh(easel,new T.PlaneGeometry(A,B),basic(0xffffff,{map:paint}),0,0,.001);
 const picker=new T.Raycaster(),cursor=new T.Vector2(),anchor=new V();
 let gifted=false;
 function onEasel(x,y){
  const rect=renderer.domElement.getBoundingClientRect();
  cursor.set((x-rect.left)*2/rect.width-1,1-(y-rect.top)*2/rect.height);
  picker.setFromCamera(cursor,eye);
  return picker.intersectObject(easel,true).length>0
 }
 function give(image){
  g.fillStyle='#fff3d8';g.fillRect(0,0,linen.width,linen.height);
  g.drawImage(image,0,0,linen.width,linen.height);
  paint.needsUpdate=true;gifted=true
 }
 const brush=group(stage);
 drum(brush,'#61311c',0,.249,0,.008,.012,.32);
 drum(brush,'#215274',0,.116,0,.014,.014,.079);
 drum(brush,'#dfb25f',0,.066,0,.014,.016,.035);
 drum(brush,'#233758',0,.031,0,.017,.006,.045);
 ball(brush,'#fff6b2',0,.009,0,.009,.011,.008);
 const nib=new V(),grip=new V(),up=new V(0,1,0),down=new V(0,-1,0);
 const [kid,artist]=runners.cast(),k=kid.rig,v=artist.rig;
 stage.add(kid.root,artist.root);
 set(kid.root,.084,.006,.195);kid.root.rotation.y=1.23;kid.token.visible=true;
 set(artist.root,1.076,-.116,-.382);artist.root.rotation.y=2.32;artist.root.scale.set(1.13,1.1,1.14);
 v.neck.scale.set(.94,1,.96);
 // These small features follow the face under the brim, even from the side.
 const lids=v.eyes.map(eye=>{
  const lid=group(v.head);
  lid.position.copy(eye.position);lid.quaternion.copy(eye.quaternion);
  cable(lid,basic('#472822'),[[-.043,-.013,-.012],[-.022,.006,-.019],[0,.012,-.02],[.022,.006,-.019],[.043,-.013,-.012]],.0078);
  return lid
 });
 const smile=group(v.head,0,-.154,-.248);
 function lip(tint,w,h,d,y,z,bend){
  const geo=new T.SphereGeometry(1,22,10),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
   const u=p.getX(i);
   p.setXYZ(i,w*u,y+h*p.getY(i)+bend*u*u,z+d*p.getZ(i)+.015*u*u)
  }
  mesh(smile,geo,basic(tint))
 }
 lip('#682e25',.081,.022,.009,0,0,.034);
 lip('#fff1cf',.064,.006,.003,.009,-.009,.018);
 lip('#e07f68',.04,.005,.003,-.013,-.007,.005);
 const stool=group(stage,1.077,.68,-.382);
 drum(stool,oak,0,0,0,.32,.307,.085,28);
 for(let d of [-1,1])for(let h of [-1,1])box(stool,umber,d*.185,-.35,h*.187,.062,.68,.061).rotation.z=d*.093;
 for(const {d,hip,knee,ankle,arm,elbow} of v.hips){
  hip.rotation.set(1.59,0,d*.2);knee.rotation.x=-1.63;ankle.rotation.x=.04;
  knee.scale.y=1.57;ankle.scale.y=.85;
  arm.rotation.set(.55,0,d*.16);elbow.rotation.set(d<0?1.49:1.22,0,-d*.37)
 }
 const board=group(stage);
 ball(board,oak,0,-.011,0,.204,.021,.124);
 ball(board,'#e69d52',0,0,0,.204,.014,.124);
 for(const [j,c] of ['#f4eee1','#ffc01d','#d74519','#107d72','#224ca0'].entries()){
  const a=.43+j*.66;
  ball(board,c,-.157*sin(a),.014,.087*cos(a),.024,.012,.022)
 }
 const left=k.hips[0],far=k.hips[1];
 left.arm.scale.setScalar(1);
 far.arm.rotation.set(.22,0,.117);far.elbow.rotation.x=.47;
 for(const {hip,d} of k.hips)hip.rotation.z=d*.087;
 const tangent=new V(),swing=new V(),across=new V(),rot=new T.Quaternion();
 // Work in the child's shoulder space. Project the elbow pole onto the
 // circle where the upper arm and forearm of fixed length can meet.
 function reach(){
  const {arm,elbow,hand}=left;
  tangent.copy(nib);tangent.x+=.352;tangent.z+=.32;tangent.y-=.048;
  k.body.worldToLocal(tangent).sub(arm.position);
  const a=.25,b=.286,d=clamp(tangent.length(),.074,a+b-.001);
  tangent.normalize();
  const along=(a*a-b*b+d*d)/(2*d);
  swing.set(-.65,-1,.06);swing.addScaledVector(tangent,-swing.dot(tangent)).normalize();
  swing.multiplyScalar(sqrt(max(0,a*a-along*along))).addScaledVector(tangent,along);
  across.copy(tangent).multiplyScalar(d).sub(swing).normalize();
  arm.quaternion.setFromUnitVectors(down,swing.normalize());
  rot.setFromUnitVectors(down,across);
  elbow.quaternion.copy(arm.quaternion).invert().multiply(rot);
  hand.localToWorld(grip.set(0,-.076,0));
  brush.position.copy(nib);grip.sub(nib);
  brush.scale.y=clamp(grip.length()/.395,.91,1.29);
  brush.quaternion.setFromUnitVectors(up,grip.normalize())
 }
 let pass=-1,last=0;
 const palette=['#fff8cd','#ffe879','#2f8bc1','#ebf4db','#2e6da2','#ffea86','#66bfd4','#fff7e1'];
 function pose(t,age,calm){
  const num=floor(t/2.48),part=t/2.48-num,m=num%8;
  if(num!==pass){last=0;pass=num}
  const f=smoothstep(.06,.66,part),off=smoothstep(.66,.97,part);
  const point=(n,u)=>[181+162*u+13*sin(n*2.8),146+n%4*15-37*u+17*sin(u*5.85+n*.32)];
  const [px,py]=point(m,f),[nx,ny]=point((m+1)%8,0);
  if(!gifted&&f>last){
   const count=Math.ceil((f-last)*64);
   for(let j=0;j<count;j++){
    const u=mix(last,f,j/count),a=point(m,u),b=point(m,mix(last,f,(j+1)/count));
    dab(a[0],a[1],b[0]-a[0],b[1]-a[1],2+8*sin(pi*u),palette[m])
   }
   paint.needsUpdate=true;last=f
  }
  if(gifted)nib.set(.24+.022*sin(t*1.7),-.25+.036*cos(t*1.3),.142);
  else nib.set((mix(px,nx,off)/512-.5)*A,(.5-mix(py,ny,off)/416)*B,.004+.085*sin(pi*off));
  easel.localToWorld(nib);
  const check=smoothstep(.72,.91,part)*(1-smoothstep(.91,1,part));
  k.body.rotation.set(-.094-.072*(1-f)+.015*sin(2.8*t),-.058+.17*f,.023*sin(1.8*t));
  k.neck.rotation.set(-.164+.066*sin(t*2.53)+.096*check,.169-.122*f,-.05+.038*cos(t*2.3));
  k.ribbons(true,0,.09,0,.12,t*.71,.7);
  reach();
  // Look at the gift, meet the child's eyes, then dip the chin once.
  const beat=(a,b,c,d)=>smoothstep(a,b,age)*(1-smoothstep(c,d,age));
  const glance=beat(0,.42,.54,1.03),turn=beat(.38,.98,2.52,3.65);
  const joy=beat(.48,1.03,2.68,3.87),close=beat(.83,1.03,1.78,2.04);
  const nod=beat(.92,1.35,1.42,1.99),lift=beat(1.52,2.05,2.15,2.56);
  const rest=.5+.5*sin(1.27*t+.27),motion=calm?.46:1;
  v.body.rotation.set(-.282+.023*sin(1.88*t)-motion*(.054*glance+.078*nod),-.071+.07*cos(.93*t)+.055*turn,.023);
  const headX=mix(.055+.055*rest,.155,turn);
  v.neck.rotation.set(headX+motion*(-.084*glance-.327*nod+.044*lift),
   mix(-.067+.14*sin(.98*t),-.31,glance)+turn*(.38-.14*sin(.98*t)),.101+.04*sin(t*.67)-.092*turn);
  smile.visible=joy>.04;smile.scale.set(.61+.39*joy,joy,1);
  for(const lid of lids){lid.visible=close>.2;lid.scale.set(.7+.3*close,close,1)}
  v.hips[0].elbow.rotation.x=1.46+.055*rest;
  v.hips[0].hand.localToWorld(board.position.set(0,-.071,0));
  board.position.x-=.14;board.position.z+=.034;
  board.rotation.set(.31+.065*rest,.12,-.054);
  for(const [rig,q] of [[v,t],[k,t+.77]]){
   const blink=1-.96*pow(max(0,cos(q*1.77)),245);
   for(const e of rig.eyes){
    e.visible=rig!==v||close<.92;
    e.scale.y=rig===v?mix(blink,1,joy)*(1-.27*joy)*(1-close):blink
   }
  }
 }
 // A few swallows cross the hills in loose formation. Loose kernels tumble
 // separately in the foreground, with the wind that catches the scarf.
 const swallows=[];
 for(let i=0;i<6;i++){
  const bird=group(stage);
  ball(bird,'#203751',0,0,0,.06,.025,.054);
  const wings=[-1,1].map(d=>{
   const o=group(bird);
   const b=new T.BufferGeometry();attr(b,'position',[0,0,0,d*.12,.042,.026,d*.253,.012,0,d*.127,.01,-.064,0,-.018,0],3);
   b.setIndex([0,1,3,1,2,3,3,4,0]);mesh(o,b,basic('#233857',{side:T.DoubleSide}));return o
  });
  swallows.push({bird,wings})
 }
 const flecks=[];
 for(let i=0;i<84;i++)flecks.push({x:between(-4,4),y:between(.1,2.45),z:between(-2.5,1.1),w:between(.32,.77),s:between(.004,.016)});
 const goldDust=new T.InstancedMesh(new T.OctahedronGeometry(1),basic('#ffe78a'),flecks.length),stem=new T.Object3D();
 goldDust.frustumCulled=false;stage.add(goldDust);
 function draw(t,yaw,pitch,calm,full,age){
  wind.value=t;pose(t,age,calm);
  for(let i=0;i<swallows.length;i++){
   const {bird,wings}=swallows[i],q=t*1.46-i*.5;
   set(bird,((q+32)%24)-12,2.68+.26*sin(q*.68)+.14*sin(i*4.2),-5.8-.46*i);
   wings[0].rotation.z=.19+.62*sin(8*t+i);wings[1].rotation.z=-wings[0].rotation.z
  }
  for(let i=0;i<flecks.length;i++){
   const f=flecks[i];
   set(stem,(f.x+4+t*f.w)%8-4,f.y+.163*sin(i+t*1.75),f.z+.13*sin(i+t));
   stem.rotation.set(i+t*1.48,.83*t,i+t*1.98);
   stem.scale.set(f.s*1.3,f.s*.36,f.s*.22);
   stem.updateMatrix();goldDust.setMatrixAt(i,stem.matrix)
  }
  goldDust.instanceMatrix.needsUpdate=true;
  const aspect=eye.aspect=innerWidth/innerHeight;
  const arc=yaw*.235+(calm?0:.062*sin(t*.41-.27)),lift=pitch*.25+(calm?0:.027*sin(t*.92));
  const distance=2.73+(calm?0:.24*exp(-1.5*t)+.032*cos(.54*t));
  const tall=aspect<1;
  // In wide compositions leave some sky above the easel for the two-line title.
  const breathingRoom=full?0:smoothstep(1.1,1.72,aspect);
  const height=max(2.08+.17*breathingRoom,3.24/aspect);
  eye.fov=2*Math.atan(height/(2*2.73))*180/pi;
  set(eye,distance*sin(arc),1.52+lift,distance*cos(arc));
  eye.lookAt(.008,1.064+.139*breathingRoom,0);
  eye.updateProjectionMatrix();
  renderer.render(stage,eye);
  const button=$('paintHere');
  if(button){
   // Place the invitation below the ledge, clear of a signature along the bottom.
   easel.localToWorld(anchor.set(-.12,-.47,.05)).project(eye);
   const edge=innerWidth*(tall?.28:innerWidth<700?.176:.245);
   button.style.left=clamp((anchor.x+1)*innerWidth/2,59,max(59,edge))+'px';
   button.style.top=min((1-anchor.y)*innerHeight/2+button.offsetHeight*.55,innerHeight*(tall?.68:.804))+'px';
   const label=gifted?'继续作画':'我也来画';
   if(button.lastChild.textContent!==label)button.lastChild.textContent=label
  }
 }
 return {draw,onEasel,give}
}

