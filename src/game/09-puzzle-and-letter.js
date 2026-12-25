function tornPaper({board,guide,signal,finish,index,fromRun}){
 const art=paperPrints[index],[cols,rows]=motifs[index].grid,n=cols*rows,albumEntry=route(index);
 const pw=art.naturalWidth,ph=art.naturalHeight,cw=pw/cols,ch=ph/rows;
 const col=k=>k%cols,row=k=>Math.floor(k/cols);
 const near=(a,b)=>Math.abs(col(a)-col(b))+Math.abs(row(a)-row(b))===1;
 const fit=(g,h)=>g.ids.some(a=>h.ids.some(b=>near(a,b)));
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const hi=document.createElement('div');hi.className='tornTable';board.append(hi);
 const ref=art.cloneNode();ref.className='skyReference';ref.hidden=true;board.append(ref);
 const buttons=document.createElement('div');buttons.className='skyTools';board.append(buttons);
 const spread=paperButton(buttons,'spreadSky','摊开画片',shuffle);
 const peek=paperButton(buttons,'compareSky','对照原画',compare);
 let seed=728141;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const corners=Array.from({length:rows+1},(_,j)=>Array.from({length:cols+1},(_,i)=>[
  (i+(i&&i<cols?(random()-.5)*.24:0))*cw,(j+(j&&j<rows?(random()-.5)*.23:0))*ch
 ]));
 function rip(p,q,outer){
  if(outer)return [p,q];
  const edge=[p];
  function fray(a,b,depth,amp){
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
   if(!depth||len<3){edge.push(b);return}
   const r=.41+.18*random(),v=(random()-.5)*2*Math.min(amp,len*.35)/len;
   const mid=[a[0]+dx*r-dy*v,a[1]+dy*r+dx*v];
   fray(a,mid,depth-1,amp*.615);fray(mid,b,depth-1,amp*.615)
  }
  fray(p,q,8,cw*.165);return edge
 }
 const across=corners.map((line,j)=>line.slice(1).map((p,k)=>rip(line[k],p,j===0||j===rows)));
 const down=corners.slice(1).map((line,j)=>line.map((p,k)=>rip(corners[j][k],p,k===0||k===cols)));
 const tiles=Array.from({length:n},(_,k)=>{
  const i=col(k),j=row(k);
  const sides=[across[j][i],down[j][i+1],[...across[j+1][i]].reverse(),[...down[j][i]].reverse()];
  const adj=[j?k-cols:-1,i<cols-1?k+1:-1,j<rows-1?k+cols:-1,i?k-1:-1];
  const contour=sides.flat(),xs=contour.map(p=>p[0]),ys=contour.map(p=>p[1]);
  const left=Math.floor(Math.min(...xs))-1,top=Math.floor(Math.min(...ys))-1;
  const width=Math.ceil(Math.max(...xs))-left+1,height=Math.ceil(Math.max(...ys))-top+1;
  const button=document.createElement('button');button.className='scrap';button.dataset.piece=k;
  button.style.setProperty('--tilt',((Math.random()-.5)*10).toFixed(2)+'deg');
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;button.append(canvas);
  const shape='polygon('+contour.map(([x,y])=>(x-left).toFixed(1)+'px '+(y-top).toFixed(1)+'px').join(',')+')';
  Object.assign(button.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px',clipPath:shape,webkitClipPath:shape});
  const ctx=canvas.getContext('2d');
  function paint(group){
   // Repaint exposed fibres only. Joined sides show the uninterrupted brushwork.
   ctx.drawImage(art,-left,-top);
   sides.forEach((edge,l)=>{
    if(adj[l]<0||group.ids.includes(adj[l]))return;
    ctx.beginPath();for(const [x,y] of edge)ctx.lineTo(x-left,y-top);
    ctx.strokeStyle=l<2?'#ffedcaab':'#f2ddb782';ctx.lineWidth=l%2?9:12;ctx.stroke();
    ctx.strokeStyle='#fff3d8';ctx.lineWidth=4;ctx.stroke()
   })
  }
  return {button,paint}
 });
 function valid(list){
  if(!Array.isArray(list)||list.length<2||list.length>n||!list.every(a=>Array.isArray(a)&&a.length))return false;
  const all=list.flat();
  return all.length===n&&new Set(all).size===n&&all.every(k=>Number.isInteger(k)&&k>=0&&k<n)&&list.every(ids=>{
   const reached=new Set([ids[0]]);
   for(let i=1;i<ids.length;i++)for(const k of ids)if([...reached].some(a=>near(a,k)))reached.add(k);
   return reached.size===ids.length
  })
 }
 function mixOrder(list){
  for(let i=list.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]
  }
  return list
 }
 const scraps=Array.from({length:n},(_,i)=>[i]);
 const resuming=valid(albumEntry.groups); if(!resuming){
  for(let i=0;i<150;i++){
   mixOrder(scraps);
   if(scraps.every(([k],j)=>k!==j&&(!col(j)||scraps[j-1][0]!==k-1)&&(j<cols||scraps[j-cols][0]!==k-cols)))break
  }
 }
 let groups=[],chosen=null,pointer=null,z=1,done=false,timer=0,quietTimer=0;
 let W,H,L,R,U,B,sx,sy,scale,lastSize='';
 const fresh=resuming?albumEntry.groups:scraps;
 function groupFor(ids){
  const el=document.createElement('div');el.className='paperGroup';hi.append(el);
  const xs=ids.map(col),ys=ids.map(row);
  const g={ids:[...ids],el,x:null,y:null,a:Math.min(...xs),b:Math.max(...xs)+1,c:Math.min(...ys),d:Math.max(...ys)+1};
  for(const [j,k] of ids.entries()){
   const t=tiles[k],b=t.button;
   b.tabIndex=j?-1:0;
   b.setAttribute('aria-label',ids.length>1?'拼在一起的 '+ids.length+' 片画':pieces[index].name+' · 画片 '+(k+1));
   t.paint(g);el.append(b);
   b.onpointerdown=e=>grab(e,g,k);
   b.onclick=e=>{if(!e.detail)pick(g)}
  }
  return g
 }
 groups=fresh.map(groupFor);
 // The original painting is always available. Hints depend on the latest
 // successful run, not the number of story fragments collected.
 const r=albumEntry.last,stars=r?ratioStars(r.count,r.total):0;
 const details=document.createElement('div');details.className='puzzleTitle';
 journalText(details,'span');if(r)journalText(details,'span',pieces[index].token+' '+(r.count+r.extra)+'　'+readPoints(r.points)+' 分');
 board.appendChild(details);
 const progressText=details.firstElementChild;progressText.className='pieceProgress';progressText.setAttribute('aria-live','polite');function pieceCount(){progressText.replaceChildren();journalText(progressText,'b',pieces[index].en).lang='en';progressText.appendChild(document.createTextNode('  ·  '+(groups.length===n?n+' 片':'还差 '+(groups.length-1)+' 步')))}pieceCount();
 const tools=document.createElement('div');tools.className='paperAssists';
 spread.after(tools);
 const suggest=paperButton(tools,'pairTip','',()=>assistPair(false));
 const auto=paperButton(tools,'fitPair','帮拼一对',()=>assistPair(true));
 const tipCount=()=>max(0,min(stars,2)-albumEntry.hints);
 function refreshTools(){
  suggest.hidden=!tipCount();suggest.textContent='提示 ×'+tipCount();
  auto.hidden=stars<3||albumEntry.auto>0;
  tools.hidden=!ref.hidden||done;
 }
 function assistPair(merge){
  if(done||pointer||!ref.hidden||(!merge&&!tipCount())||(merge&&(stars<3||albumEntry.auto>0)))return;
  const g=chosen||groups[0],h=groups.find(other=>g!==other&&fit(g,other));
  if(!h)return;
  if(merge){albumEntry.auto++;join(h,g)}
  else{
   albumEntry.hints++;select(g);h.el.classList.add('pickHere');
   guide('点发光的画片，拼在一起');
   saveBook()
  }
  refreshTools()
 }
 refreshTools();
 function enter(){
  layout();
  if(!reduced&&!resuming&&fromRun){
   gatherCanvas(board,index,groups,scale,signal)
  }
 }


 function hint(){
  if(done)return;
  guide(chosen?'再点相邻的一片，或点原片取消':'拖近拼合，或依次轻点相邻两片')
 }
 function select(g){
  if(chosen)chosen.el.classList.remove('chosenScrap');for(const p of groups)p.el.classList.remove('pickHere');
  chosen=g;if(g){g.el.classList.add('chosenScrap');g.el.style.zIndex=++z}
  clearTimeout(quietTimer);hint()
 }
 function move(g,x,y){
  g.x=x;g.y=y;
  g.el.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')'
 }
 function limit(g,x,y){
  return [clamp(x,L-g.a*sx,R-g.b*sx),clamp(y,U-g.c*sy,B-g.d*sy)]
 }
 // Try positions close to the merge while keeping loose scraps reachable.
 function penalty(g,x,y,others){
  let cost=0;
  for(const h of others){
   if(h===g)continue;
   const dx=(x-h.x)/sx,dy=(y-h.y)/sy;
   for(const a of g.ids)for(const b of h.ids){
    const dist=Math.max(Math.abs(dx+col(a)-col(b)),Math.abs(dy+row(a)-row(b)));
    if(dist<1.22)cost+=(1.22-dist)**2
   }
  }
  return cost
 }
 function arrange(){
  const placed=[];
  for(const g of [...groups].sort((a,b)=>b.ids.length-a.ids.length)){
   const [x,y]=limit(g,g.x,g.y);
   let choice=[x,y],value=penalty(g,x,y,placed);
   if(value>.003){
    const a=L-sx*g.a,b=R-sx*g.b,c=U-sy*g.c,d=B-sy*g.d;
    for(let i=0;i<=26;i++)for(let j=0;j<=22;j++){
     const u=a+(b-a)*i/26,v=c+(d-c)*j/22;
     const score=penalty(g,u,v,placed)+.0007*(((u-x)/sx)**2+((v-y)/sy)**2);
     if(score<value){value=score;choice=[u,v]}
    }
   }
   move(g,...choice);placed.push(g)
  }
 }
 function spreadColumns(){
  if(W/H<.82)return n<=6?2:3;
  if(n===4)return W/H>1.65?4:2;
  if(n===6)return 3;
  if(n===9)return W/H>1.6?5:3;
  return W/H>1.83?6:4
 }
 function scatter(){
  const nc=spreadColumns(),nr=Math.ceil(n/nc);
  for(const [i,g] of groups.entries()){
   const x=L+((i%nc)+.5+max(0,nc-(n-Math.floor(i/nc)*nc))*.5+(random()-.5)*.29)*(R-L)/nc;
   const y=U+(Math.floor(i/nc)+.5+(random()-.5)*.27)*(B-U)/nr;
   g.x=x-(g.a+g.b)*sx*.5;g.y=y-(g.c+g.d)*sy*.5
  }
  arrange()
 }
 function layout(){
  const w=board.clientWidth,h=board.clientHeight,sz=w+'x'+h;
  if(sz===lastSize||done)return;
  lastSize=sz;
  pointer=null;W=w;H=h;
  const edge=Math.max(13,W*.04,parseFloat(getComputedStyle($('artExit')).left)||0);
  L=edge;R=W-edge;
  U=Math.max($('artExit').getBoundingClientRect().bottom,details.getBoundingClientRect().bottom)+Math.max(6,H*.017);
  B=Math.min(buttons.getBoundingClientRect().top,$('artGuide').getBoundingClientRect().top)-Math.max(6,H*.019);

  const nc=spreadColumns();
  scale=Math.max(.001,Math.min((R-L)/(Math.max(cols,nc*1.12)*cw),(B-U)/(Math.max(rows,Math.ceil(n/nc)*1.09)*ch))*.956);
  sx=scale*cw;sy=scale*ch;
  for(const g of groups){g.el.classList.remove('dragging');g.el.classList.add('immediate')}
  scatter();hi.getBoundingClientRect();
  for(const g of groups)g.el.classList.remove('immediate')
 }
 function shuffle(){
  if(done||pointer)return;
  select(null);mixOrder(groups);scatter();score.fx('flip',.4,.83)
 }
 function compare(){
  if(done||pointer)return;
  ref.hidden=!ref.hidden;hi.hidden=!ref.hidden;spread.hidden=!ref.hidden;refreshTools();
  peek.textContent=ref.hidden?'对照原画':'继续拼画';
  peek.setAttribute('aria-pressed',!ref.hidden);
  clearTimeout(quietTimer);
  if(ref.hidden)hint();else guide('');
  score.fx('flip',.25,1.07)
 }
 function save(){
  albumEntry.groups=groups.length===1?null:groups.map(g=>g.ids.slice());saveBook()
 }
 function join(g,h){
  if(done||g===h||!fit(g,h))return;
  select(null);
  const merged=groupFor([...h.ids,...g.ids]);
  groups=groups.filter(t=>t!==g&&t!==h);groups.push(merged);pieceCount();
  g.el.remove();h.el.remove();merged.el.style.zIndex=++z;
  move(merged,h.x,h.y);merged.el.getBoundingClientRect();
  score.fx('flip',.38,.91+(.025*(n-groups.length)));
  if(groups.length===1){
   done=true;buttons.hidden=true;guide('');
   details.hidden=true;finishPuzzle(index);
   scale=Math.min(W/pw,H/ph)*.96;
   move(merged,(W-pw*scale)/2,(H-ph*scale)/2);
   merged.el.classList.add('whole');
   timer=setTimeout(()=>{board.replaceChildren();finish()},reduced?0:1050)
  }else{
   arrange();
   if(!reduced)merged.el.animate([{opacity:.76},{opacity:1}],{duration:280});
   if(rootHasFocus())tiles[merged.ids[0]].button.focus({preventScroll:true})
  }
  save()
 }
 function rootHasFocus(){return document.activeElement===document.body||hi.contains(document.activeElement)}
 function pick(g){
  if(done||!ref.hidden)return;
  if(chosen===g){select(null);return}
  if(!chosen){select(g);score.fx('flip',.2,1.3);return}
  if(fit(g,chosen)){join(g,chosen);return}
  guide('这两片接不上，再选一片试试。');
  clearTimeout(quietTimer);quietTimer=setTimeout(hint,1350);
  if(!reduced)g.el.animate([{translate:'0'},{translate:'6px'},{translate:'-4px'},{translate:'0'}],{duration:250})
 }
 function grab(e,g,k){
  if(done||pointer||!e.isPrimary||e.button!==0||!ref.hidden)return;
  e.preventDefault();const b=e.currentTarget;
  b.setPointerCapture(e.pointerId);g.el.style.zIndex=++z;
  pointer={g,k,id:e.pointerId,x:e.clientX,y:e.clientY,ox:g.x,oy:g.y,moving:false}
 }
 function snap(g){
  let nearest=null,distance=.49;
  for(const h of groups){
   if(h===g||!fit(g,h))continue;
   const d=Math.hypot((g.x-h.x)/sx,(g.y-h.y)/sy);
   if(d<distance){distance=d;nearest=h}
  }
  return nearest
 }
 function showSnap(target){
  for(const h of groups)h.el.classList.toggle('closeScrap',h===target)
 }
 function drag(e){
  if(!pointer||e.pointerId!==pointer.id)return;
  const p=pointer,g=p.g,dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(!p.moving){
   if(Math.hypot(dx,dy)<6)return;
   p.moving=true;select(null);g.el.classList.add('dragging')
  }
  move(g,p.ox+dx,p.oy+dy);showSnap(snap(g))
 }
 function release(e){
  if(!pointer||pointer.id!==e.pointerId)return;
  const p=pointer,g=p.g;pointer=null;
  g.el.classList.remove('dragging');showSnap(null);
  if(e.type==='pointercancel'){move(g,p.ox,p.oy);return}
  if(!p.moving){pick(g);return}
  const h=snap(g);
  if(h){join(g,h);return}
  const [x,y]=limit(g,g.x,g.y);
  if(penalty(g,x,y,groups)>.24)move(g,p.ox,p.oy);
  else move(g,x,y)
 }
 hi.addEventListener('pointermove',drag,{signal});
 hi.addEventListener('pointerup',release,{signal});
 hi.addEventListener('pointercancel',release,{signal});
 save();hint();enter();
 return {
  layout,
  dispose:()=>{clearTimeout(timer);clearTimeout(quietTimer)},
  focus:()=>{if(!done)(ref.hidden?tiles[groups[0].ids[0]].button:peek).focus({preventScroll:true})}
 }
}


// The letter is the child's first encounter with Vincent. Each scene later
// turns a physical find into one part of the story, in any gallery order.
const leads=[
 {find:'一支蓝铅笔',source:'合上速写本时，一支铅笔从书脊里滑了出来。',take:'拾起铅笔',symbol:'cobalt',box:'172 32',
  title:'速写背面的纸船',meaning:'风吹开了速写的折角。一只载着信的纸船，正顺着罗讷河漂去。',hint:'纸船载着一封信，顺着罗讷河漂走了。',go:'去麦田'},
 {find:'没寄出的信',source:'我把信页对着灯光一照，看见了提奥的名字。',take:'展开信页',symbol:'theoNote',box:'196 140',
  title:'提奥的回信',meaning:'提奥答应来陪哥哥。信里约好了，去找卧室里那扇亮着灯的绿窗。',hint:'提奥要来找哥哥。他认得卧室里那扇绿窗。',go:'去罗讷河'},
 {find:'散落的星空',source:'每片夜空背后都有字迹。拼好就能读懂了。',take:'拾起画片',
  title:'梵高的留言',meaning:'画背上写着「明天，接着画」。我要把星空亲手还给他，和他约好明天见。',hint:'梵高还想画下去。我要把星空亲手还给他。',go:'去拼星空'},
 {find:'一顶小草帽',source:'我认出了草图里的帽子。帽檐上还沾着蓝颜料。',take:'拿起草帽',symbol:'hat',box:'150 94',
  title:'帽檐里的画片',meaning:'一小片画布从帽檐里掉了出来。那颗金色的星星，正是《星月夜》缺的一角。',hint:'帽檐里藏着一角星空，来自《星月夜》。',go:'去卧室'}
];
function lookAtPainting(i){
 storySheet('<img id="quietPrint" alt=""><h2 id="storyTitle"></h2><button id="backToWall">←　回画廊</button><button id="letterAgain">再读来信　↗</button>','visitArt');
 $('quietPrint').src=paperPrints[i].src;$('storyTitle').lang='en';$('storyTitle').textContent=pieces[i].en;
 $('backToWall').onclick=()=>curtain.close();
 $('letterAgain').onclick=()=>{curtain.close();showOpening(true)}
}

// The sheet and the child's hand share the same world coordinates. The landing
// spot is measured from the actual crouched pose so it survives a resize.
const letterText={
 en:['Dear Theo,','Will you sit with me tonight?','I’ve left a lamp by the green window.','Your brother, Vincent'],
 zh:['亲爱的提奥，','今晚，你能来陪我吗？','我在绿窗下，给你留了一盏灯。','你的哥哥　文森特 · 梵高']
};
function letterScene(){
 const stage=foyer.groupScene,eye=new T.OrthographicCamera(-1,1,1,-1,.05,50);
 const {pelvis,body,hips,neck}=runners.rig;
 const palm=hips.find(h=>h.d===1).hand;
 const tilt=.36,sn=sin(tilt),cs=cos(tilt),baseY=.807;
 const lamp=new T.PointLight(0xffd38a,1.25,2.4);
 stage.add(lamp);
 function paintPage(g,w,h){
  const grad=g.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,'#ffedbc');grad.addColorStop(.52,'#fff8dd');grad.addColorStop(1,'#ebc58a');
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  g.fillStyle='#203959';letterText.en.forEach((line,i)=>{
   g.font=(i===0||i===3)?'58px LetterHand':'49px LetterHand';
   g.fillText(line,[52,78,77,266][i],[107,195,268,392][i],i===3?446:635)
  });
  g.fillStyle='#9c602734';g.fillRect(w/2,3,3,h);g.fillStyle='#fff9e6';g.fillRect(w/2+3,3,4,h);
  g.fillRect(0,249,w,4);g.fillStyle='#9c602734';g.fillRect(0,253,w,3)
 }
 const sheetTexture=canvasTex(768,504,paintPage);
 let disposed=false;
 document.fonts.load('56px LetterHand','Dear Theo').then(()=>{
  if(disposed)return;
  const page=sheetTexture.image;
  paintPage(page.getContext('2d'),page.width,page.height);
  sheetTexture.needsUpdate=true
 }).catch(()=>{});
 sheetTexture.colorSpace=T.SRGBColorSpace;
 const geo=new T.PlaneGeometry(.90,.58,24,16),coords=geo.attributes.position,flat=coords.array.slice();
 const sheet=mesh(stage,geo,basic(0xffffff,{map:sheetTexture,side:T.DoubleSide}));
 sheet.frustumCulled=false;
 const shadowMap=canvasTex(128,128,g=>{
  const d=g.createRadialGradient(64,64,0,64,64,64);
  d.addColorStop(0,'#26140ef5');d.addColorStop(.54,'#3b2015a9');d.addColorStop(1,'#22180f00');
  g.fillStyle=d;g.fillRect(0,0,128,128)
 });
 const shadow=mesh(stage,new T.PlaneGeometry(1.52,1.16),basic(0xffffff,{map:shadowMap,transparent:true,depthWrite:false}));
 shadow.rotation.x=-pi/2;
 const grip=new V(),land=new V(),anchor=new V();
 // Hold the near corner instead of the middle of the sheet. When the hand
 // reaches the ground this leaves the entire paper beyond the toes.
 const gripEdge=.414;
 function pose(bend,watch,hold){
  updateHero(0);
  set(hero,-.45,0,0);hero.rotation.y=-.50-.65*watch;
  const crouch=bend*1.18;
  pelvis.position.y=.123+.693*cos(crouch);
  pelvis.rotation.set(0,0,0);
  body.rotation.set(.04-1.32*bend,0,-.038*bend);
  neck.rotation.x=.29-.80*watch+.85*bend+.28*hold;
  neck.rotation.y=-.18*watch;
  for(const {hip,knee,ankle,arm,d,elbow} of hips){
   hip.rotation.set(crouch,0,d*.08);
   knee.rotation.x=-2*crouch;ankle.rotation.x=crouch;
   arm.rotation.x=d>0?.13+1.26*bend+.82*hold:-.18-.45*bend+.75*hold;
   arm.rotation.z=d*(.245+.14*bend-.18*hold);
   elbow.rotation.x=d>0?.29-.17*bend+.74*hold:.24+.35*bend+.55*hold
  }
  palm.localToWorld(grip.set(0,-.079,-.024))
 }
 pose(1,1,0);land.copy(grip);land.x+=gripEdge;land.y=.012;
 pose(0,0,0);
 function draw(drop,lift){
  const width=innerWidth,height=innerHeight,unit=min(height*.233,width*.39);
  const ground=height*baseY,half=width*.5/unit;
  Object.assign(eye,{left:-half,right:half,top:ground/unit,bottom:(ground-height)/unit});
  eye.position.set(0,12*sn,12*cs);eye.rotation.x=-tilt;eye.updateProjectionMatrix();
  const bend=smoothstep(0,.41,lift)*(1-smoothstep(.47,.82,lift));
  const watch=smoothstep(.30,.92,drop),hold=smoothstep(.54,.92,lift);
  pose(bend,watch,hold);
  const f=drop,wave=sin(pi*f),slide=smoothstep(.02,1,f);
  // Falling paper pitches and banks at the turns of its lateral drift.
  const releaseX=min(.54,half*.34),releaseY=(ground-height*.314)/unit;
  let x=mix(releaseX,land.x,slide)+wave*(.44*sin(2.98*pi*f+.38)+.37);
  let z=mix(-.9,land.z,slide)+.38*wave;
  let y=(mix(releaseY,land.y*cs-land.z*sn,slide)+z*sn)/cs+wave*.13*sin(5*pi*f);
  const raise=smoothstep(.43,.79,lift),zoom=smoothstep(.72,1,lift);
  if(lift>.41){
   x=mix(grip.x+gripEdge,0,zoom);
   y=mix(mix(land.y,grip.y,smoothstep(.45,.56,lift)),((baseY-.315)*height/unit+2*sn)/cs,zoom);
   z=mix(grip.z+.57*raise,2,zoom)
  }
  const leaving=smoothstep(0,.18,f);
  const magnify=min(width*.79,height*.76)/(.91*unit);
  sheet.scale.setScalar(mix(.06+.94*leaving,magnify,zoom));
  const settle=smoothstep(.64,1,f),flutter=wave*(1-settle);
  sheet.rotation.set(mix(-pi*.5*settle+flutter*(.73*cos(f*5*pi)-.19),-tilt,raise),
   (1-raise)*(.13*(1-settle)+.53*sin(f*4*pi)*flutter),mix(-.13+.69*flutter*cos(f*3.5*pi),-.027,raise));
  // Enforce the floor in world coordinates, after rotation and deformation.
  // Clamp the whole sheet rather than clipping individual corners.
  sheet.updateMatrix();
  const m=sheet.matrix.elements;
  let lowest=Infinity;
  for(let k=0;k<coords.count;k++){
   const a=flat[k*3],b=flat[k*3+1];
   const corner=.032*pow((a+.45)/.9,4)*pow((b+.29)/.58,2);
   const curl=.088*flutter*sin(a*6+f*15+b*2)+.045*(a*a+b*b)+corner+.007*abs(a);
   const c=curl*(1-.87*zoom);
   coords.setZ(k,c);
   lowest=min(lowest,m[1]*a+m[5]*b+m[9]*c)
  }
  y=max(y,.012-lowest);
  set(sheet,x,y,z);
  coords.needsUpdate=true;
  set(shadow,x,.001,z);shadow.material.opacity=.69*(1-smoothstep(.08,1.66,y));
  shadow.scale.setScalar(.87+max(y,0)*.39);
  sheet.visible=drop>.006&&lift<1;shadow.visible=sheet.visible;
  set(lamp,x,y+.21,z+.31);lamp.intensity=(.15+.25*watch)*(1-zoom);
  renderer.render(stage,eye);
  anchor.copy(land).project(eye);
  return {x:(anchor.x+1)*width*.5,y:(1-anchor.y)*height*.5,unit}
 }
 function dispose(){
  disposed=true;
  stage.remove(sheet,shadow,lamp);
  for(const m of [sheet,shadow]){m.geometry.dispose();m.material.map.dispose();m.material.dispose()}
  updateHero(0)
 }
 return {draw,dispose}
}

function showOpening(reread=false){
 if(phase!=='museum'||curtain.open||!$('folio').hidden||!$('moment').hidden)return;
 const game=$('game'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const setPiece=document.createElement('div');setPiece.id='arrivalSet';
 setPiece.innerHTML='<div id="nightDoor"><img alt=""></div><div class="visitorShade"></div>';
 setPiece.querySelector('img').src=starPhoto.src;
 $('museum').append(setPiece);game.classList.add('openingNight');
 storySheet(
  '<h1 id="storyTitle" hidden>美术馆里，信纸从《星月夜》飘到了孩子脚边。</h1>'+
  '<button id="pickLetter" aria-label="捡起脚边的信" disabled><span></span></button>'+
  '<button id="reachPaper" disabled>捡起脚边的信</button>'+
  '<section id="readLetter" hidden>'+
   '<div class="letterBundle"><div class="unsent" lang="en">The Unsent Letter</div>'+
   '<article class="notepaper" aria-label="故事中的信"><div id="inkText" lang="en" aria-live="polite">'+
    '<p class="salutation"></p><p class="inkLine"></p><p class="inkLine"></p><p class="signed"></p></div>'+
    '<button id="translateNote" aria-controls="inkText">译文</button></article></div>'+
   '<div class="decision"><p>穿过四幅画，找齐四条线索。<br>带提奥回到哥哥身边。</p>'+
    '<h2 id="question">要去救梵高吗？</h2>'+
    '<div class="answers"><button id="openGallery">去画廊，帮帮他</button><button id="stayHere">先看看画</button></div></div>'+
  '</section>','prologue');
 const film=letterScene(),events=new AbortController(),options={signal:events.signal};
 const paper=$('pickLetter'),prompt=$('reachPaper'),page=$('readLetter');
 const ink=$('inkText'),translate=$('translateNote');
 function writeLanguage(lang){
  ink.lang=lang;
  [...ink.children].forEach((p,k)=>p.textContent=letterText[lang][k]);
  translate.textContent=lang==='en'?'译文':'原文';
  translate.setAttribute('aria-label',lang==='en'?'读中文译文':'看英文原文')
 }
 writeLanguage('en');
 translate.onclick=()=>{
  writeLanguage(ink.lang==='en'?'zh':'en');score.fx('leaf',.23,1.15);
  if(!reduced)ink.animate([{opacity:.25},{opacity:1}],{duration:310})
 };
 let state='fall',elapsed=0,last=performance.now(),frameId=0,closed=false;
 const duration=2.16,pickup=.94;
 function draw(){
  const fall=state==='fall'?clamp(elapsed/duration):1;
  const lift=state==='lift'?clamp(elapsed/pickup):state==='read'?1:0;
  const {x,y,unit}=film.draw(fall,lift);
  if(state==='lift'&&lift>.83&&page.hidden)reveal();
  curtain.style.setProperty('--drop-x',x+'px');curtain.style.setProperty('--drop-y',y+'px');
  curtain.style.setProperty('--pick-size',unit+'px');setPiece.style.setProperty('--unit',unit+'px')
 }
 function ground(){
  if(state!=='fall')return;
  state='ground';elapsed=0;curtain.dataset.step='ground';draw();
  paper.disabled=prompt.disabled=false;
  score.fx('leaf',.32,.92)
 }
 function reveal(){
  page.hidden=false;
  const answers=page.querySelector('.answers');
  if(!reduced){
   answers.inert=true;
   answers.addEventListener('animationend',()=>{
    answers.inert=false;
    if(!closed&&document.activeElement===curtain)$('openGallery').focus({preventScroll:true})
   },{once:true,signal:events.signal});
   // Animation can be disabled by a change to the system's motion setting.
   const timer=setTimeout(()=>{answers.inert=false},1850);
   events.signal.addEventListener('abort',()=>clearTimeout(timer),{once:true})
  }
 }
 function read(){
  state='read';curtain.dataset.step='read';if(page.hidden)reveal();
  curtain.setAttribute('aria-labelledby','question');
  $('openGallery').focus({preventScroll:true});score.fx('open',.33,.96)
 }
 function pick(){
  if(state!=='ground')return;
  audioInit();score.fx('flip',.53,.82);paper.disabled=prompt.disabled=true;
  state='lift';elapsed=0;last=performance.now();curtain.dataset.step='lift';
  if(reduced){read();draw()}else run()
 }
 function tick(t){
  frameId=0;if(closed)return;
  if(document.hidden){last=t;return}
  const dt=clamp((t-last)/1000,0,.2);last=t;elapsed+=dt;clock+=dt;
  if(state==='fall'&&elapsed>=duration)ground();
  if(state==='lift'&&elapsed>=pickup)read();
  draw();
  if(state==='fall'||state==='lift'||state==='ground'&&elapsed<3.5)run()
 }
 function run(){if(!frameId)frameId=requestAnimationFrame(tick)}
 function finish(decision){
  if(closed)return;
  closed=true;cancelAnimationFrame(frameId);events.abort();film.dispose();
  if(decision){inStore.invitation=decision;inStore.letterSeen=true;saveBook()}
  if(decision==='join')score.fx('open',.37,1.13);else score.fx('close',.31,.95);
  game.classList.remove('openingNight');setPiece.remove();
  curtain.oncancel=null;curtain.close();curtain.replaceChildren();curtain.className='';
  delete curtain.dataset.step;curtain.setAttribute('aria-labelledby','storyTitle');
  foyer.show(foyer.id());
  if(!touch)$('hallEnter').focus({preventScroll:true})
 }
 paper.onclick=prompt.onclick=pick;
 $('openGallery').onclick=()=>finish('join');
 $('stayHere').onclick=()=>finish('stay');
 curtain.oncancel=e=>{e.preventDefault();finish(inStore.invitation||'stay')};
 curtain.addEventListener('click',e=>{
  if(state==='fall'){audioInit();ground();pick()}
  else if(state==='ground'&&e.target===curtain)pick()
 },options);
 curtain.addEventListener('keydown',e=>{
  if(state==='read'||!['Space','Enter'].includes(e.code))return;
  e.preventDefault();if(e.repeat)return;
  if(state==='fall')ground();else if(state==='ground')pick()
 },options);
 window.addEventListener('resize',draw,options);
 document.addEventListener('visibilitychange',()=>{last=performance.now();if(!document.hidden&&!reduced&&state!=='read')run()},options);
 curtain.dataset.step='fall';draw();
 if(reread){read();draw()}else if(reduced)ground();else run()
}

// The painting and its props share one coordinate system. No physics ticks run here.
const interlude=(()=>{
 const root=$('moment'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const at=(node,x,y)=>{node.style.left=x+'px';node.style.top=y+'px'};
 const width=(node,w)=>{node.style.width=w+'px'};
 const prop=(id,box)=>'<svg aria-hidden="true" viewBox="0 0 '+box+'"><use href="#'+id+'"/></svg>';
 const delay=ms=>reduced.matches?0:ms;
 let active=null,layoutAction=()=>{},defaultAction,abortTask=()=>{};
 let W,H,iw,ih,ox,oy,chapterID,kind;
 const point=(x,y)=>[ox+iw*x,oy+ih*y];
 function record(ok){
  const q=state;
  inStore.runs[chapter]=[q.found,q.lifts,q.paint,q.realElapsed,q.runBits];
  if(ok){inStore.done|=1<<chapter;keepRun(chapter,q)}
  saveBook();syncProgress()
 }
 function close(){
  if(!active)return;
  active.abort();active=null;abortTask();abortTask=layoutAction=()=>{};defaultAction=null;
  root.replaceChildren();root.hidden=true;$('game').classList.remove('insideArt');
  previous=performance.now()
 }
 function later(ms,fn){
  const signal=active.signal;
  const id=setTimeout(()=>{if(!signal.aborted)fn()},delay(ms));
  signal.addEventListener('abort',()=>clearTimeout(id),{once:true})
 }
 function listen(node,type,fn){
  node.addEventListener(type,fn,{signal:active.signal})
 }
 function leave(){
  const i=chapterID;close();foyer.show(i)
 }
 function discovery(i){
  const a=leads[i],item=create('button','discovery',root);
  item.id='takeFind';root.classList.add('discovering');
  const image=i===2?'<span class="skyChip"></span>':prop(a.symbol,a.box);
  const sparks=Array.from({length:12},(_,k)=>'<i style="--a:'+k*30+'deg;--delay:'+((k*3)%11)*.09+'s"></i>').join('');
  item.innerHTML='<span class="findMark">'+(hasClue(i)?'重温线索':'发现线索')+'</span>'+
   '<span class="relic" aria-hidden="true"><span class="orbit">'+sparks+'</span><span class="foundObject">'+image+'</span></span>'+
   '<strong>'+a.find+'</strong><span class="origin">'+a.source+'</span><span class="take">'+a.take+'　→</span>';
  if(i===2)item.querySelector('.skyChip').style.backgroundImage='url("'+starPhoto.src+'")';
  score.cue('discovery');
  defaultAction=item.onclick=()=>{
   if(!item.isConnected)return;
   const from=item.querySelector('.foundObject').getBoundingClientRect();
   item.remove();root.classList.remove('discovering');defaultAction=null;
   root.focus({preventScroll:true});score.fx('flip',.45,1.05);
   [wheat,river,null,roomEnd][i]();layout();
   if(reduced.matches)return;
   const obj=root.querySelector('.pencil,.mail,.strawHat');
   if(obj){
    const to=obj.getBoundingClientRect();
    const dx=from.left+from.width/2-to.left-to.width/2,dy=from.top+from.height/2-to.top-to.height/2;
    const flight=obj.animate([{translate:dx+'px '+dy+'px',scale:clamp(from.width/to.width,.72,1.6)},{translate:'0 0',scale:1}],{duration:590,easing:'cubic-bezier(.23,.65,.29,1)'});
    listen($('artProps'),'pointerdown',()=>flight.cancel())
   }else $('artProps').animate([{opacity:.1,scale:.82},{opacity:1,scale:1}],{duration:520,easing:'ease-out'});
   $('artGuide').animate([{opacity:0},{opacity:1}],{duration:420,delay:340,fill:'backwards'})
  }
 }
 function award(i,replay){
  const a=leads[i],badge=create('div','clueAward',root);
  badge.id='clueAward';badge.setAttribute('role','status');
  const status=replay?'重温线索':'获得线索';
  badge.innerHTML='<strong>'+status+'　·　'+a.title+'　<em>'+countPages()+' / 4</em></strong><span>'+
   (allClear()&&!inStore.returned?'四条线索齐了。带上《星月夜》，回去找梵高。':a.hint)+'</span>';
  root.classList.add('awarded');
  score.cue(replay?'letter':'reward');
  if(i===0||i===3){
   const token=create('span',i===0?'foundBoat':'foundStar');
   if(i===0)token.innerHTML=prop('skiff','212 110');
   else token.style.backgroundImage='url("'+starPhoto.src+'")';
   token.setAttribute('aria-hidden','true')
  }
  if(!reduced.matches){
   const book=$('artBook'),r=book.getBoundingClientRect();
   const glint=create('span','clueGlint',root);
   const mid=badge.getBoundingClientRect().top;
   glint.animate([{left:'50%',top:mid+'px',scale:.2,opacity:0},{scale:1,opacity:1,offset:.22},
    {left:'76%',top:(mid*.42)+'px',offset:.56},{opacity:1,offset:.9},
    {left:(r.left+12)+'px',top:(r.top+r.height/2)+'px',scale:.4,opacity:0}],{duration:970,delay:500,easing:'ease-in-out'});
   book.animate([{color:'#fff'},{color:'#ffdf8d',scale:1.12},{color:'#fff'}],{duration:540,delay:1340})
  }
 }
 function display(text){
  const line=$('artWords');line.textContent=text;
  if(!reduced.matches)line.animate([{opacity:0,translate:'0 calc(-50% + 6px)'},{opacity:1,translate:'0 -50%'}],{duration:630,easing:'ease-out'})
 }
 function guide(text){$('artGuide').textContent=text}
 function create(type,cls,parent=$('artProps')){
  const node=document.createElement(type);node.setAttribute('class',cls);parent.append(node);return node
 }
 function object(label,html,cls=''){
  const b=create('button','artObject '+cls);b.setAttribute('aria-label',label);
  b.innerHTML=html;return b
 }
 function layout(){
  if(!active)return;
  W=root.clientWidth;H=root.clientHeight;
  const i=chapterID,ratio=paperPrints[i].naturalWidth/paperPrints[i].naturalHeight;
  // The Met reproduction includes unpainted edges around the canvas.
  iw=i===2?min(W,H*ratio):max(W,H*ratio)*(i===0?1.096:1);
  ih=iw/ratio;
  ox=(W-iw)*[.47,.5,.5,0][i];
  oy=(H-ih)*[.68,.55,.5,.58][i];
  const layer=$('artWorld');
  at(layer,ox,oy);width(layer,iw);layer.style.height=ih+'px';
  if(i===2){
   root.classList.toggle('tallSky',ih<H-1);
   root.classList.toggle('wideSky',iw<W-1)
  }
  layoutAction()
 }
 function controls(){
  const i=chapterID,bar=$('artActions');bar.hidden=false;
  const entry=(label,go,id)=>paperButton(bar,id,label,go);
  const retry=()=>{close();start()};
  const next=nextMissing(i);
  const main=kind==='miss'?entry('再试一次',retry,'artNext'):
   allClear()?entry(inStore.returned?'回看结局':'回去救梵高',()=>{close();openEnding()},'artNext'):
   entry(leads[next].go+' →',()=>{close();foyer.show(next);foyer.request('enter')},'artNext');
  entry('回画廊',leave,'artReturn');
  if(cleared(i))entry('自由探索',()=>explore(i),'artWalk');
  if(kind==='run')entry('再跑一次',retry,'artAgain');
  defaultAction=()=>main.click();
  $('artExit').hidden=true;
  if(root.contains(document.activeElement)||document.activeElement===document.body)root.focus({preventScroll:true})
 }
 function respond(text,wait=550){
  if(root.classList.contains('settled'))return;
  const i=chapterID,replay=hasClue(i);
  route(i).waiting=false;inStore.acts|=1<<i;saveBook();syncProgress();
  defaultAction=null;root.classList.add('settled');guide('');
  $('artWords').textContent='';
  later(wait,()=>{
   display(text);score.cue('letter');
   later(770,()=>{award(i,replay);later(410,controls)})
  })
 }
 // A tap performs the same action as placing an object at its destination.
 function carry(node,accept,place){
  let drag=null;
  const release=()=>{drag=null;node.classList.remove('held');node.style.translate=''};
  node.onclick=e=>{if(!e.detail&&!node.disabled)place()};
  node.onpointerdown=e=>{
   if(drag||!e.isPrimary||e.button!==0||node.disabled)return;
   e.preventDefault();node.setPointerCapture(e.pointerId);
   drag={x:e.clientX,y:e.clientY,id:e.pointerId};node.classList.add('held')
  };
  node.onpointermove=e=>{
   if(drag?.id===e.pointerId)node.style.translate=(e.clientX-drag.x)+'px '+(e.clientY-drag.y)+'px'
  };
  node.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return;
   const box=node.getBoundingClientRect();
   const valid=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10||
    accept(e.clientX,e.clientY)||accept(box.left+box.width/2,box.top+box.height/2);
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   release();
   if(valid){
    if(Math.abs(dx)+Math.abs(dy)>10)at(node,node.offsetLeft+dx,node.offsetTop+dy);
    node.getBoundingClientRect();place()
   }
  };
  node.onlostpointercapture=node.onpointercancel=release
 }
 function show(i,source){
  dismissPanels();
  kind=source;chapterID=i;active=new AbortController();
  const art=paperPrints[i];
  root.className=['wheatScene','riverScene','skyScene','roomScene'][i];root.dataset.painting=i;root.style.setProperty('--sceneHue',motifs[i].hue);
  root.setAttribute('aria-label',archive[i].short+' · 画中片刻');root.tabIndex=-1;
  root.innerHTML='<div id="artWorld"></div><div class="artLight"></div><div id="artProps"></div>'+
   '<div id="artWords" role="status"></div><div id="artGuide" aria-live="polite"></div>'+
   '<div id="artActions" hidden></div>'+
   '<button id="artExit" aria-label="回画廊"><svg viewBox="0 0 32 22"><path d="M30 11H2L12 2M2 11L12 20"/></svg>画廊</button>'+
   '<button id="artBook" aria-label="手札与本次记录"><svg viewBox="0 0 24 24"><path d="M4 5Q4 2 7 2H20V18H7Q4 18 4 20ZM20 22H6Q4 22 4 20M9 3V17M13 3V11L15 9L17 11V3"/></svg>手札</button>';
  root.hidden=false;$('game').classList.add('insideArt');
  root.scrollLeft=root.scrollTop=0;
  $('artWorld').append(art.cloneNode());
  if(i===2){const bg=art.cloneNode();bg.className='echoSky';root.prepend(bg)}
  $('artExit').onclick=leave;$('artBook').onclick=()=>openFolio(i);
  root.focus({preventScroll:true});layout();
  listen(window,'resize',layout);
  const observer=new ResizeObserver(layout);observer.observe(root);
  active.signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  if(kind==='miss'){
   root.classList.add('miss');
   display(!state.lifts?['再乘一次风吧。','再借一次浪吧。','还差一道星涡。','再跳高一点吧。'][i]:'还差一张'+archive[i].item+'。');
   guide(!state.lifts?(savedLetters(i)?archive[i].item+'已保留，':'')+archive[i].verb:'靠近光圈，收下'+archive[i].item);
   const missed=create('div','failedPoints',root);
   missed.textContent=pieces[i].token+' '+state.paint+'　·　本次 '+readPoints(state.points)+' 分　·　未通关，保留原纪录';
   controls();return
  }
  if(source==='action'){discovery(i);return}
  if(source==='resume'&&route(i).waiting){afterRepair(i);return}
  if(!route(i).groups){route(i).hints=route(i).auto=0}
  assemble(i);layout();


 }
 function key(e){
  const k=e.code;
  if(k==='Escape'){e.preventDefault();leave();return}
  if(k==='KeyJ'){e.preventDefault();openFolio(chapterID);return}
  if(k==='Tab'){
   const buttons=[...root.querySelectorAll('button:not([disabled])')].filter(n=>n.offsetWidth);
   const index=buttons.indexOf(document.activeElement);
   if(index<0||e.shiftKey&&index===0||!e.shiftKey&&index===buttons.length-1){
    e.preventDefault();buttons[e.shiftKey?buttons.length-1:0]?.focus()
   }
   return
  }
  if(k==='Space'||k==='Enter'){
   if(e.repeat){e.preventDefault();return}
   if(e.target.closest?.('button'))return;
   e.preventDefault();defaultAction?.()
  }
 }
 function wheat(){
  const ink=create('div','airLines');
  ink.innerHTML='<svg viewBox="0 0 1000 600" preserveAspectRatio="none"><defs><filter id="bristles" x="-5%" y="-8%" width="110%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".043 .21" numOctaves="2" seed="8" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="10" xChannelSelector="R" yChannelSelector="B"/></filter></defs><path class="airTrail"/><path class="airUnder"/><path class="airBlue"/><path class="airSheen"/></svg>';
  const paths=[...ink.querySelectorAll('path')];
  const pencil=object('画一阵风',prop('cobalt','172 32'),'pencil');
  const first='M182 326 C344 174 630 478 826 272';
  paths[0].setAttribute('d',first);
  display('“你能画出风的样子吗？”');guide('在麦田上划一笔，或轻点蓝铅笔');
  let drawing=null,done=false;
  const place=(x,y)=>at(pencil,x*W/1000,y*H/600);
  const draw=d=>paths.slice(1).forEach(path=>path.setAttribute('d',d));
  layoutAction=()=>{if(!drawing&&!done)place(182,326)};
  function finish(d){
   if(done)return;
   done=true;drawing=null;pencil.disabled=true;draw(d||first);
   paths[0].style.opacity=0;
   score.fx('leaf',.25,1);score.fx('air',.34,.78,.2);
   if(!d&&!reduced.matches){
    const curve=paths[2],length=curve.getTotalLength();
    for(const p of paths.slice(1))p.animate([{strokeDasharray:length+'',strokeDashoffset:length},{strokeDasharray:length+'',strokeDashoffset:0}],{duration:780});
    const start=performance.now(),signal=active.signal;
    function trace(t){
     if(signal.aborted)return;
     const progress=clamp((t-start)/780),q=curve.getPointAtLength(length*progress);
     place(q.x,q.y);if(progress<1)requestAnimationFrame(trace)
    }
    requestAnimationFrame(trace)
   }
   if(!reduced.matches){
    const count=8+4*savedLetters(0),length=paths[2].getTotalLength();
    for(let k=0;k<count;k++){
     const leaf=create('i','seed'),pc=(k+.6)/count,q=paths[2].getPointAtLength(pc*length);
     at(leaf,q.x*W/1000,q.y*H/600);
     leaf.animate([{opacity:0,transform:'translate(-8px,8px) rotate(35deg)'},{opacity:1,offset:.23},{opacity:0,transform:'translate('+(.12*W+(k%4)*17)+'px,'+(-H*(.12+.04*(k%6)))+'px) rotate('+(110+31*k)+'deg)'}],{duration:1500+(k%3)*240,delay:pc*860})
    }
   }
   respond('“看，风把麦子翻了个面。”',d?440:930)
  }
  defaultAction=()=>finish();
  const plane=$('artProps');
  plane.onpointerdown=e=>{
   if(done||drawing||!e.isPrimary||e.button!==0)return;
   plane.setPointerCapture(e.pointerId);plane.classList.add('drawing');
   const x=e.clientX/W*1000,y=e.clientY/H*600;
   drawing={id:e.pointerId,x,y,length:0,d:'M'+x+' '+y};place(x,y)
  };
  plane.onpointermove=e=>{
   if(drawing?.id!==e.pointerId)return;
   const x=e.clientX/W*1000,y=e.clientY/H*600,a=drawing;
   if(Math.hypot(a.x-x,a.y-y)<3)return;
   a.length+=Math.hypot(a.x-x,a.y-y);
   a.d+=' Q'+a.x.toFixed(1)+' '+a.y.toFixed(1)+' '+((a.x+x)/2).toFixed(1)+' '+((a.y+y)/2).toFixed(1);
   draw(a.d);place(x,y);a.x=x;a.y=y
  };
  plane.onpointerup=e=>{
   if(drawing?.id!==e.pointerId)return;
   plane.classList.remove('drawing');finish(drawing.length>30?drawing.d:null)
  };
  plane.onpointercancel=()=>{drawing=null;draw('');plane.classList.remove('drawing');layout()};
  pencil.onclick=()=>finish()
 }
 function river(){
  const pages=savedLetters(1);
  const item=object('把信折成纸船','<span class="letters">'+prop('theoNote','196 140').repeat(pages)+'</span><span class="littleBoat">'+prop('skiff','212 110')+'</span>','mail');
  const wake=create('div','wake');
  const buoy=object('把纸船送向河对岸','<i></i>','touchRing beacon');buoy.hidden=true;
  let phase=0;
  const loc=()=>{
   const r=phase===2?[.635,.515]:phase===1?[.38,.686]:[.43,.644];
   return [W*r[0],H*r[1]]
  };
  layoutAction=()=>{
   const base=clamp(min(W*.315,H*.335),94,243),x=W*.635,y=H*.515;
   width(item,phase===2?base*.29:base);at(item,...loc());
   at(buoy,x,y);at(wake,x,y)
  };
  display('“提奥，今晚能来陪我吗？”');
  guide('轻点信页，折一只纸船');
  function push(){
   if(phase!==1)return;
   phase=2;item.disabled=true;item.classList.add('away');buoy.disabled=true;buoy.hidden=true;
   wake.classList.add('arrived');layoutAction();
   score.fx('water',1.1,.93);score.fx('water',.51,.77,.52);score.fx('open',.27,.81,1.26);
   respond('“哥哥，我就来。记得给我留盏灯。”',1610)
  }
  function fold(){
   if(phase)return;
   phase=1;
   item.classList.add('folded');item.setAttribute('aria-label','推纸船过河');
   item.onclick=null;buoy.hidden=false;buoy.onclick=push;layoutAction();
   score.fx('flip',.56,.89);score.fx('flip',.44,1.18,.28);
   guide('轻点纸船，或推它到对岸');defaultAction=push;
   carry(item,(x,y)=>y<H*.66||x>W*.48,push)
  }
  item.onclick=fold;defaultAction=fold
 }
 function roomEnd(){
  const hat=object('把草帽放在藤椅上',prop('hat','150 94'),'strawHat');
  const seat=object('把帽子放在这里','<i></i>','touchRing seat');
  let arrived=false,base,tx,ty;
  layoutAction=()=>{
   base=min(iw*.133,W*.324);
   tx=clamp(iw*.088,base*.52+5,W*.34);
   ty=point(0,.552)[1];
   at(seat,tx,ty+base*.19);
   width(hat,arrived?base:clamp(base*1.05,93,min(W*.34,H*.44)));
   at(hat,arrived?tx:W*.695,arrived?ty:H*.698)
  };
  display('“哪天你再来，\n这把椅子就留给你。”');
  guide('把草帽放在椅子上');
  function place(){
   if(arrived)return;
   arrived=hat.disabled=seat.hidden=true;
   hat.classList.add('rested');layoutAction();score.fx('cape',.28,.87);score.fx('wood0',.15,.89,.43);
   respond('“那我先占个座。\n明天还来。”',720)
  }
  seat.onclick=place;defaultAction=place;
  carry(hat,(x,y)=>Math.hypot(x-tx,y-ty)<max(70,base*.94),place)
 }
 function afterRepair(i){
  if(i===2){respond('“明天，接着画。”',700);return}
  discovery(i);
  if(cleared(i))paperButton(root,'findWalk','自由探索',()=>explore(i))
 }
 function assemble(i){
  root.classList.add('assembling');
  const table=tornPaper({
   board:$('artProps'),guide,signal:active.signal,index:i,fromRun:kind==='run',
   finish:()=>{
    layoutAction=()=>{};root.classList.remove('assembling');score.cue('complete');
    const action=showScoreCard(i,root,()=>{
     defaultAction=null;root.focus({preventScroll:true});afterRepair(i)
    });
    defaultAction=()=>action.click();action.focus({preventScroll:true})
   }
  });
  layoutAction=table.layout;abortTask=table.dispose;defaultAction=table.focus
 }












 return {record,show,close,key}
})();


// The drawing lives on a transparent ink layer. Erasing works on a restored
// gift too. The 3D canvas only receives a copy when the player gives the work.
