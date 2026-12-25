const chaptersData=[
 {topic:'A Gust of Wind',item:'速写',act:'起飞',verb:'借白色旋风起飞',child:'是谁把风画在了麦田里？',labels:['麦穗','丝柏','纸船'],
 spots:['麦穗翻过身，背面是银色的。','他在树梢旁画了三条弯线。','咦，画角有一只小纸船。'],
 notes:['我追着他那些弯弯的笔触跑。跑到田埂，麦子忽然全朝我鞠了一躬。','他在树旁给我留了一支短短的蓝铅笔。我也画了一条弯线，风就从纸上吹了过去。','我把速写翻过来。纸背有一条蓝色的河，水上漂着一只小船，船身露出半行字。'],
 diary:'风吹开了画箱里的速写。每一张，麦子都朝着不同的方向弯腰。',action:'画一阵风',after:'我用蓝铅笔在麦子上方画了一条线。麦浪追着笔尖，跑到了山脚下。',
 gift:'一支蓝铅笔',bonus:'我把那朵朱红的小花夹在了第一页。'},
 {topic:'The Unsent Letter',item:'信页',act:'跃浪',verb:'对准青色浪头跃起',child:'河面漂来一只纸船。船上的字，还看得清吗？',labels:['称呼','折痕','落款'],
 spots:['“亲爱的提奥，天黑得真慢。”','“有时候，我很怕夜里一个人。”','“你能来陪我住几天吗？”'],
 notes:['亲爱的提奥，天黑得真慢。我沿着河堤走了两趟，灯才一盏盏亮起来。','河边有两个人，走得很慢。我一直画到他们回家。有时候，我很怕夜里一个人。','你能来陪我住几天吗？到阿尔勒就找那扇绿窗。我会给你留一盏灯。\n你的哥哥，文森特'],
 diary:'我把捞起来的信页一张张晾干。原来文森特早就写好了给弟弟的信，只是一直没寄出去。',action:'送出纸船',after:'我把信折成小船，轻轻推了一下。对岸的灯亮了。\n“哥哥，我就来。记得给我留盏灯。”',
 gift:'提奥的回信'},
 {topic:'A Torn Sky',item:'画片',act:'穿环',verb:'穿过一道金色星涡',child:'风把他的星空撕碎了。我要把它拼好，亲手还给他。',labels:['丝柏','星涡','月亮'],
 spots:['丝柏梢上，挂着一角夜空。','那条弯线，是风的形状！','月亮下面，有一扇亮着的窗。'],
 notes:['我顺着丝柏向上爬，树尖扎破了蓝色的夜，露出一点金黄。','我伸手描了描那三条弯线。风跑上天，卷起了星星，也把我托了起来。','最后一片背后有两行很小的字。“还没画完。明天接着画。”'],
 diary:'我捧着找回的夜空，回到了画廊。画片边缘的小窗里亮着一盏灯。也许文森特还在等我把画送回去。',action:'拼回《星月夜》',gift:'一幅完整的星空'},
 {topic:'A Seat for Me',item:'草图',act:'弹跳',verb:'踩上青色弹跳垫',child:'房间里有两把椅子。借一点光，找找藏在暗处的那一把。',labels:['绿窗','藤椅','空画框'],
 spots:['窗台上留了半截蜡烛。','椅背上挂着一顶小草帽。','墙上有个空画框，里面藏着一角蓝。'],
 notes:['我踩着书跳上窗台，推开绿窗。河对岸也有一小点光，正朝这里走。','我把草帽戴在头上，刚刚好。藤椅下还放着一个小画箱，里面有两支洗净的笔。','空画框里夹着一块蓝色的画布。它一直往外飘，好像还记得自己属于哪片天空。'],
 diary:'屋里静得能听见钟摆响。文森特拍了拍椅背。\n“哪天你再来，这把椅子就留给你。”',action:'放下草帽',after:'我把草帽留在椅子上。\n“那我先占个座。明天还来。”',
 gift:'一顶小草帽'}
];
archive.forEach((a,i)=>Object.assign(a,chaptersData[i]));
// Indexed by the existing map IDs. The gallery order is 0, 1, 3, 2.
const motifs = [
 {title:'黄金麦浪', unit:'份', grid:[2,2], tint:'#ffcf62', hue:'#47462d', phrase:'金彩落在麦梢，风吹过田野。'},
 {title:'流光之河', unit:'点', grid:[3,2], tint:'#8be3f2', hue:'#174854', phrase:'河光汇成倒影，对岸的灯亮了。'},
 {title:'星光时刻', unit:'颗', grid:[4,3], tint:'#ffdf89', hue:'#2e406d', phrase:'星光回到夜空，小镇有了明天。'},
 {title:'纸页之风', unit:'张', grid:[3,3], tint:'#ffcf9e', hue:'#684935', phrase:'信笺一张张展开，房间里有了光。'}
];
const repairPoints=500;
const readPoints=n=>n.toLocaleString('zh-CN');
const pieceCount=i=>motifs[i].grid[0]*motifs[i].grid[1];
const ratioStars=(count,total)=>total>0?[.3,.6,.9].filter(t=>count/total>=t).length:0;

const emptyRoute=()=>({best:0,most:0,total:0,last:null,groups:null,hints:0,auto:0,waiting:false});
const route=i=>inStore.album[i];
const journeyTotal=()=>order.reduce((sum,i)=>sum+route(i).best,0);
const topStars=i=>ratioStars(route(i).most,route(i).total);
const restoreCount=()=>order.filter(restored).length;
const totalStars=()=>order.reduce((sum,i)=>sum+topStars(i),0);
const targetCount=i=>i===0?drops.length:i===3?room.letterCount():worlds[i].lights.length;
const isUnfinished=i=>!!route(i).groups||route(i).waiting||cleared(i)&&!hasClue(i);
function loadAlbum(data){
 for(const i of order){
  const saved=data.album?.[i],a=route(i);
  if(!cleared(i))continue;
  if(i===2&&Array.isArray(data.tornSky))a.groups=data.tornSky;
  if(!saved)continue;
  const number=n=>Number.isSafeInteger(n)&&n>=0&&n<1e6;
  for(const k of ['best','most','total','hints','auto'])if(number(saved[k]))a[k]=saved[k];
  const last=saved.last;
  const fields=['count','points','total','chain','extra','bonus'];if(last&&fields.every(k=>number(last[k]))&&last.total>0){a.last={};for(const k of fields)a.last[k]=last[k]}
  if(Array.isArray(saved.groups)&&saved.groups.length<=pieceCount(i)&&saved.groups.every(ids=>Array.isArray(ids)&&ids.length<=pieceCount(i)))a.groups=saved.groups;
  a.waiting=saved.waiting===true&&restored(i);
 }
}
function startCollection(q){
 Object.assign(q,{points:0,surge:0,comboLeft:0,bonus:0,quota:targetCount(chapter),lastValue:0});
 paintFX.reset();
 $('paint').style.setProperty('--collect',motifs[chapter].tint);
 scoreHud(q);
}
function breakChain(q){
 q.combo=q.comboLeft=q.surge=0;
}
function collectionTime(q,dt){
 q.comboLeft=max(0,q.comboLeft-dt);
 q.surge=max(0,q.surge-dt);
 if(!q.comboLeft)q.combo=0;
}
const factor=q=>q.surge>0?3:q.combo>=10?2:q.combo>=5?1.5:1;
function gather(q){
 q.combo++;
 // The longer gaps between groups of wheat are deliberate gliding sections.
 q.comboLeft=chapter===0?8:6;
 if(q.combo%20===0){q.surge=5;score.cue('stamp')}
 q.lastValue=10*factor(q);
 q.points+=q.lastValue;
 q.paint++;
 charge(q);
 paintFX.collect(q);
}
function scoreHud(q){
 const c=$('chain'),val=$('runPoints'),hot=q.surge>0;
 const label=readPoints(q.points);
 if(val.textContent!==label)val.textContent=label;
 c.hidden=q.combo<2;
 const chain=hot?motifs[chapter].title+' · '+Math.ceil(q.surge)+'秒':q.combo+' 连击';
 const msg=chain+(factor(q)>1?'  ×'+factor(q):'');
 if(c.textContent!==msg)c.textContent=msg;
 c.classList.toggle('surge',hot);
 c.style.setProperty('--left',hot?q.surge/5:q.comboLeft/(chapter===0?8:6));
}
// Only successful races replace the run attached to the puzzle. A later miss
// cannot destroy a saved board or overwrite a personal best.
function keepRun(i,q){
 const a=route(i);
 // The green path is an optional detour. Its eight extra pickups count for
 // points but do not penalize the player who follows the main path.
 const extra=q.bonus||0, count=q.paint-extra;
 a.last={points:q.points,count,total:q.quota,extra,chain:q.bestChain,bonus:0};
 a.best=max(a.best,q.points);a.total=q.quota;a.most=max(a.most,count);
 a.waiting=false;a.hints=a.auto=0;
}
function finishPuzzle(i){
 const a=route(i);
 inStore.mended|=1<<i;
 a.groups=null;a.waiting=true;
 if(a.last){
  a.last.bonus=repairPoints;
  a.best=max(a.best,a.last.points+repairPoints);
 }
 saveBook();syncProgress()
}
/* Numbers and writing from the notebook never pass through an HTML parser. */
function journalText(parent,tag,value,cls){
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 if(value!==undefined)node.textContent=String(value);
 parent.appendChild(node);
 return node
}
function scoreStars(parent,n){
 const star=journalText(parent,'span','★'.repeat(n),'rating');
 star.setAttribute('aria-label',n+' 星');
 journalText(star,'i','☆'.repeat(3-n))
}
function routeSummary(i,parent){
 const a=route(i),r=a.last;
 if(!r)return;
 const row=journalText(parent,'div',undefined,'scoreRecord');
 scoreStars(row,topStars(i));
 row.appendChild(document.createTextNode('  最高 '+readPoints(a.best)+' 分 · '+(restored(i)?'已修复':'待修复')));
 row.appendChild(document.createElement('br'));
 row.appendChild(document.createTextNode('最近通关　'+pieces[i].token+' '+r.count+'/'+r.total+(r.extra?' ＋ 小径 '+r.extra:'')+'　最高连击 '+r.chain+'　'+readPoints(r.points+r.bonus)+' 分'))
}
function wallName(i,n){
 const plate=$('plateName');plate.replaceChildren();
 journalText(plate,'strong',pieces[i].en).lang='en';
 journalText(plate,'em',n.place+' · '+pieces[i].year);
 const colors=$('swatches');colors.replaceChildren();
 for(const c of n.wash)journalText(colors,'i').style.backgroundColor=c
}
function writeEntry(i,txt){
 const area=$('passage');area.replaceChildren();
 if(hasClue(i)){
  const clue=journalText(area,'div',undefined,'keptClue');
  journalText(clue,'b','线索　'+leads[i].title);
  journalText(clue,'span',leads[i].meaning)
 }
 journalText(area,'p',txt);
 journalText(area,'small','画中故事 · 虚构')
}
function writeJourneyItem(btn,i,a,prompt){
 const image=journalText(btn,'img');image.alt='';image.src=paperPrints[i].src;
 journalText(btn,'strong',pieces[i].en).lang='en';
 const scoreLine=journalText(btn,'span');scoreStars(scoreLine,topStars(i));
 scoreLine.appendChild(document.createTextNode('　'+(a.last?readPoints(a.best)+' 分':'—')));
 journalText(btn,'span',pieces[i].token+' '+(a.last?a.most+' / '+a.total:'—'));
 journalText(btn,'span',(restored(i)?'已修复':'待修复')+' · '+prompt+' →','jStatus')
}
function writeResults(card,i,r,a,m){
 const fig=journalText(card,'figure'),img=journalText(fig,'img');img.alt='';img.src=paperPrints[i].src;
 journalText(fig,'figcaption',m.phrase);
 const art=journalText(card,'article');
 journalText(art,'span','修复完成　·　'+restoreCount()+' / 4','restoredLabel');
 journalText(art,'h2',pieces[i].en).lang='en';
 if(r){
  const line=journalText(art,'div',undefined,'scoreTotal');
  scoreStars(line,ratioStars(r.count,r.total));
  const points=journalText(line,'b',readPoints(r.points+r.bonus)+' ');
  journalText(points,'small','分');
  journalText(art,'p',pieces[i].token+' '+r.count+' / '+r.total+(r.extra?'　小径 +'+r.extra:'')+'　·　最高连击 '+r.chain);
  journalText(art,'p','沿途拾色 '+readPoints(r.points)+'　＋　拼画 '+r.bonus);
  journalText(art,'p','本画最高 '+readPoints(a.best)+'　·　旅程总分 '+readPoints(journeyTotal()),'scoreBest')
 }
 journalText(art,'button',['画一阵风','折一只纸船','翻到画背','放好草帽'][i]+'　→').id='scoreContinue'
}

function markFrame(b,i){
 const a=route(i);
 if(inStore.invitation==='stay'||!a.last&&!restored(i))return;
 const tag=document.createElement('span');tag.className='wallScore';
 if(a.last){scoreStars(tag,topStars(i));tag.appendChild(document.createTextNode(' '+readPoints(a.best)+' 分'))}else tag.textContent='已修复';
 if(topStars(i)===3&&restored(i))b.classList.add('goldTrim');
 b.appendChild(tag);
 b.setAttribute('aria-label',b.getAttribute('aria-label')+'，'+topStars(i)+' 星，最高 '+a.best+' 分');
}
function openJourney(){
 const stars=totalStars(),restoredN=restoreCount(),unlocked=stars===12&&restoredN===4;
 storySheet('<section class="journeyPage"><header><div><h2 id="storyTitle" lang="en">My Journey</h2><span>已修复 '+restoredN+' / 4　·　收藏星级 '+stars+' / 12</span></div>'+
 '<div class="journeySum"><small>旅程总分</small> '+readPoints(journeyTotal())+'</div>'+
 '<button id="leaveScores">回画廊 ↗</button></header><div id="journeyGrid"></div>'+
 '<footer><span>总分取四关各自最高分之和。收集达到 30%、60%、90% 各得一星。'+
 '每次拾取 10 分，连收 5、10 件得 1.5、2 倍，每连收 20 件触发 5 秒吸附和 3 倍积分。拼好画再得 500 分。</span>'+
 (unlocked?'<button id="revealGift">欣赏《明天》 ↗</button>':'<b>修复四幅画并集齐 12 星，开启《明天》</b>')+'</footer></section>','journey');
 $('leaveScores').onclick=()=>curtain.close();
 for(const i of order){
  const a=route(i),btn=paperButton($('journeyGrid'),'','',()=>{
   curtain.close();
   if(cleared(i))interlude.show(i,isUnfinished(i)?'resume':'book');
   else foyer.request('run',i);
  });
  const prompt=!cleared(i)?'开始跑酷':a.groups?'继续拼画':a.waiting?'继续找线索':restored(i)?'重新拼画':'开始拼画';
  writeJourneyItem(btn,i,a,prompt);
 }
 if(unlocked)$('revealGift').onclick=()=>{
  storySheet('<img id="quietPrint" alt="孩子与文森特"><h2 id="storyTitle">明天</h2><button id="backToWall">←　我的旅程</button>','visitArt');
  $('quietPrint').src='./media/letter.webp';
  $('backToWall').onclick=openJourney;
 };
}
$('myJourney').onclick=openJourney;
function showScoreCard(i,root,advance){
 const a=route(i),r=a.last,m=motifs[i],clue=leads[i];
 const card=document.createElement('section');card.id='scoreCard';
 card.style.setProperty('--collect',m.tint);
 writeResults(card,i,r,a,m);
 root.append(card);
 $('scoreContinue').onclick=()=>{card.remove();advance()};
 return $('scoreContinue')
}

// A small transparent layer follows the projected 3D runner and is idle
// between pickups. The same four marks gather on the canvas at the finish.
function drawMark(g,i,x,y,r,angle){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(r,r);
 g.lineWidth=.11;g.strokeStyle='#fff6d3';g.fillStyle=motifs[i].tint;
 g.beginPath();
 if(i===0){
  g.moveTo(-1.35,.2);g.quadraticCurveTo(-.2,-.65,1.41,-.2);g.lineTo(1.06,.07);
  g.lineTo(1.3,.18);g.quadraticCurveTo(-.22,0,-1.35,.46);g.fill();
  g.beginPath();g.moveTo(-.96,.04);g.lineTo(.92,-.17);g.stroke();
 }else if(i===1){
  g.moveTo(0,-1.35);g.bezierCurveTo(-.44,-.64,-1.26,.75,0,.91);g.bezierCurveTo(1.26,.75,.44,-.64,0,-1.35);g.fill();g.stroke();
  g.beginPath();g.arc(.03,.18,.38,.25*Math.PI,.9*Math.PI);g.stroke();
 }else if(i===2){
  for(let n=0;n<8;n++){
   const a=n*Math.PI/4,d=n%2?.32:n%4?1.36:1;
   g.lineTo(Math.cos(a)*d,Math.sin(a)*d)
  }
  g.closePath();g.fill();g.stroke();
 }else{
  g.fillStyle='#fff1ca';g.fillRect(-1,-.76,2,1.52);
  g.strokeStyle='#b26436';g.lineWidth=.08;g.strokeRect(-1,-.76,2,1.52);
  g.moveTo(-1,-.7);g.lineTo(0,.13);g.lineTo(1,-.7);g.stroke();
  g.fillStyle='#b64425';g.beginPath();g.arc(0,.08,.2,0,2*Math.PI);g.fill();
 }
 g.restore()
}
const paintFX=(()=>{
 const canvas=$('paintFX'),ctx=canvas.getContext('2d'),p=new V();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let caught=-10,gain=0,dirty=false;
 function reset(){
  caught=-10;dirty=false;ctx.clearRect(0,0,canvas.width,canvas.height)
 }
 function collect(q){
  gain=q.lastValue;caught=q.realElapsed;
  if(!reduced.matches)$('runPoints').animate([{color:'#fff',scale:1.22},{scale:1}],{duration:235})
 }
 function draw(q){
  const hot=q.surge>0,t=q.realElapsed,age=(t-caught)/.69,i=chapter;
  if(reduced.matches||age>=1&&!hot){if(dirty)reset();return}
  const width=innerWidth,height=innerHeight,dpr=Math.min(devicePixelRatio,1.5);
  if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){
   canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr)
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);dirty=true;
  hero.getWorldPosition(p);p.y+=.86;p.project(cam);
  if(p.z>1||p.z< -1)return;
  const x=(p.x+1)*width/2,y=(1-p.y)*height/2,u=Math.max(23,Math.min(width,height)*.095);
  if(hot){
   ctx.save();ctx.globalAlpha=.75*min(1,q.surge*2);
   ctx.lineCap='round';
   if(i===0||i===2){
    for(let k=0;k<7;k++){
     let d=k%2?1:-1;
     ctx.beginPath();ctx.strokeStyle=['#ffe096','#ffe067','#e9a946','#fff4c9'][k%4];
     ctx.lineWidth=(.018+.007*k)*u;
     for(let j=0;j<32;j++){
      let a=j/31,turn=t*4+a*4+k;
      if(i===0)ctx.lineTo(x+d*u*(.5+3*a),y+u*(.78+a*(k*.19+.95)+.13*sin(turn*1.4)));
      else ctx.lineTo(x+cos(turn)*u*(.66+a*1.52),y+u*(a*2.75+sin(turn)*.34+.5))
     }
     ctx.stroke()
    }
   }else if(i===1){
    for(let k=0;k<6;k++){
     const f=(t*1.23+k/6)%1;
     ctx.beginPath();ctx.globalAlpha=.86*(1-f);ctx.strokeStyle=k%2?'#6cffff':'#ffd46e';
     ctx.lineWidth=u*(.09-.056*f);ctx.ellipse(x,y+u*.87,u*(.5+f*3.5),u*(.19+f*1.16),0,0,Math.PI*2);ctx.stroke()
    }
   }
   ctx.restore();
   for(let k=0;k<11;k++){
    const a=k*2.39+t*(i===3?2.8:1.9),r=u*(1.45+.53*cos(k+t*3));
    drawMark(ctx,i,x+r*cos(a),y+.74*r*sin(a)+u*.26,u*(i===3?.19:.11),i===1?sin(a)*.25:a)
   }
  }
  if(age>=1)return;
  ctx.save();ctx.globalAlpha=min(1,(1-age)*2.2);
  for(let j=0;j<(i===3?3:7);j++){
   const a=j*2.4+t*.91,d=u*(.49+age*1.34);
   drawMark(ctx,i,x+cos(a)*d,y+sin(a)*d*.65-u*age*.52,u*(i===3?.2:.12)*(1-age*.5),i===1?.2*sin(a):a+age)
  }
  if(i===1){
   ctx.beginPath();ctx.ellipse(x,y+.86*u,u*(.28+age*1.72),u*(.12+age*.45),0,0,Math.PI*2);
   ctx.lineWidth=2;ctx.strokeStyle='#c2f7ff';ctx.stroke()
  }
  ctx.textAlign='center';ctx.font=''+max(16,u*.43)+'px WindSoft';
  ctx.shadowColor='#11232a';ctx.shadowBlur=5;ctx.fillStyle='#fff3b6';
  ctx.fillText('+'+gain,x+u*.84,y-u*(.9+age));
  if(i===3){ctx.font=''+max(20,u*.53)+'px LetterHand';ctx.fillText('Vincent',x-u*1.2,y-u*(.85+age))}
  ctx.restore()
 }
 return {draw,collect,reset}
})();

function gatherCanvas(board,i,groups,scale,signal){
 const r=route(i).last;
 if(!r||!r.count&&!r.extra)return;
 const cover=document.createElement('canvas');
 cover.className='joiningLight';cover.setAttribute('aria-hidden','true');board.appendChild(cover);
 const w=board.clientWidth,h=board.clientHeight,g=cover.getContext('2d'),art=paperPrints[i];
 const dpr=Math.min(devicePixelRatio,1.5);
 cover.width=w*dpr;cover.height=h*dpr;g.scale(dpr,dpr);
 const pw=art.naturalWidth,ph=art.naturalHeight,s=Math.min(w*.7/pw,h*.62/ph);
 const left=(w-pw*s)/2,top=(h-ph*s)/2;
 for(const group of groups){
  group.el.animate([{opacity:0,transform:'translate3d('+left+'px,'+top+'px,0) scale('+s+')'},
    {opacity:1,offset:.2},{opacity:1,transform:group.el.style.transform}],
    {delay:880,duration:660,fill:'backwards',easing:'cubic-bezier(.2,.66,.24,1)'});
 }
 const n=Math.min(48,r.count+r.extra),u=Math.min(w,h),begin=performance.now();
 let request;
 function frame(now){
  if(signal.aborted||!cover.isConnected)return;
  const t=Math.max(0,(now-begin)/1000);
  if(t>1.05){cover.remove();return}
  g.clearRect(0,0,w,h);
  g.globalAlpha=clamp((t-.14)*2)*clamp((1.05-t)*7);
  g.drawImage(art,left,top,pw*s,ph*s);
  const a=clamp((1-t)*6);
  for(let k=0;k<n;k++){
   const f=clamp((t-.19*(k%8)/8)/.73),q=1-(1-f)**2;
   const angle=k*2.39996+t*1.2,dy=i===0?.63:i===1?.65:i===2?.1:0;
   const x=w/2+cos(angle)*w*.6*(1-q)+pw*s*((k*.613)%1-.5)*q;
   const y=h/2+sin(angle)*h*.66*(1-q)+ph*s*(dy+(k*.428)%1*(dy?.31:1)-.5)*q;
   g.globalAlpha=a*min(1,f*7);
   drawMark(g,i,x,y,u*(.043-.025*q),i===1?0:sin(angle)*.66)
  }
  request=requestAnimationFrame(frame)
 }
 request=requestAnimationFrame(frame);
 signal.addEventListener('abort',()=>cancelAnimationFrame(request),{once:true})
}

const storyKey='wind.trial90.story.1';
const inStore={map:0,done:0,traces:[0,0,0,0],mended:0,acts:0,album:Array.from({length:4},emptyRoute),returned:false,poppy:false,runs:[]};
const actNo=i=>order.indexOf(i)+1,cleared=i=>!!(inStore.done&1<<i),restored=i=>!!(inStore.mended&1<<i);
try{
 const data=JSON.parse(localStorage.getItem(storyKey));
 if(data&&Array.isArray(data.traces)&&data.traces.length===4){
  inStore.traces=data.traces.map(n=>n&7);inStore.done=data.done&15;inStore.mended=data.mended&inStore.done;inStore.acts=data.acts&inStore.done;
  loadAlbum(data);
  for(const i of order){
   const a=data.runs?.[i];
   if(Array.isArray(a)&&a.length===5&&a.every(v=>Number.isFinite(v)&&v>=0))inStore.runs[i]=a
  }

  inStore.returned=!!data.returned&&inStore.done===15&&!!(inStore.mended&4);
  if(['join','stay'].includes(data.invitation)){
   inStore.invitation=data.invitation;inStore.letterSeen=data.letterSeen===true
  }
  if(inStore.returned)inStore.acts=15;
  inStore.map=order.includes(data.map)?data.map:0;inStore.poppy=!!data.poppy;
 }
}catch{}
function saveBook(){try{localStorage.setItem(storyKey,JSON.stringify(inStore))}catch{}}

const chapterName=i=>'Chapter 0'+actNo(i);
// Finishing a run unlocks its scene. Solving the scene earns its story clue.
const hasClue=i=>!!(inStore.acts&1<<i);
const countPages=()=>order.filter(hasClue).length,allClear=()=>countPages()===4;
const allNotes=()=>order.every(i=>savedLetters(i)===3);
function nextMissing(i){
 const start=order.indexOf(i)+1;
 return [...order.slice(start),...order.slice(0,start)].find(p=>!hasClue(p))
}
const noun=i=>archive[i].item;
const briefFor=i=>(savedLetters(i)?noun(i)+'已收好':'拾取一张'+noun(i))+'，'+archive[i].verb;
let leaf=0,previousTarget;
function inkIcon(i){return '<path d="'+[
'M3 19Q8 13 19 3M8 13Q1 13 4 7Q9 8 8 13M11 10Q8 5 13 3M10 13Q13 8 19 12Q16 16 10 13M6 17Q10 15 14 18Q8 22 6 17',
'M2 5h20v14H2zM2 5l10 8 10-8M2 19l7-8m13 8-7-8',
'M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z',
'M5 21V3h12v11H5m12 0h3v7M5 8h12M5 17h15M9 14V8m4 6V8'
 ][i]+'"/>'}


function initMuseum(){
 const paperGrain=canvasTex(128,128,g=>{for(let i=0;i<4900;i++){g.fillStyle=i%2?'#6f472512':'#ffffff26';g.fillRect(Math.random()*128,Math.random()*128,1.28,.9)}});document.documentElement.style.setProperty('--texture','url('+paperGrain.image.toDataURL()+')');paperGrain.dispose();
 $('game').addEventListener('pointerdown',()=>audioInit(),{once:true,capture:true});
 $('journal').onclick=()=>openFolio(phase==='museum'?foyer.id():chapter);
 $('read').onclick=()=>openFolio(chapter);
 $('shut').onclick=closeFolio;
 $('folio').addEventListener('click',e=>{if(e.target===$('folio'))closeFolio()});
 $('dash').ariaLabel='静听';
 $('dashIcon').innerHTML='<svg viewBox="0 0 32 32"><path d="M8 22q-7-17 7-18c10-1 15 11 6 18q-3 3-3 5c-1 4-9 3-9-2M11 13c0-9 14-4 8 3l-5 4m-1-6q6 3 0 7"/></svg>';
 syncProgress()
}
function syncProgress(){
 setRunnerToken(inStore.returned);
 $('tally').textContent=countPages()+' / 4';
}
function exhibit(){
 const i=chapter;
 album.copy();
 $('keys').innerHTML=touch?motion.guide()+'　·　'+(i===2?'按住上升，松开下降':'轻触跳跃，长按滑翔'):'<span><kbd>←</kbd><kbd>→</kbd> 转向</span><span><kbd>空格</kbd> '+(i===2?'升降':'二段跳 / 滑翔')+'</span><span><kbd>Shift</kbd> 静听</span>';
}
function stopMending(){
 $('repair')?.remove();$('folio').classList.remove('mending')
}
function closeFolio(){
 if($('repair')){openFolio(leaf);return}
 $('folio').hidden=true;score.fx('close',.51,1);
 if(phase==='intro')exhibit();
 previousTarget?.focus?.({preventScroll:true})
}
function folioKey(e){
 const k=e.code;
 if(k==='Escape'){closeFolio();return}
 if(!$('repair')&&(k==='ArrowRight'||k==='ArrowLeft'))openFolio(order[(order.indexOf(leaf)+(k==='ArrowRight'?1:3))%4]);
 if(k==='Tab'){
  const list=Array.from($('folio').querySelectorAll('button:not([disabled]),a')).filter(b=>b.offsetWidth);
  if(e.shiftKey&&document.activeElement===list[0]){e.preventDefault();list.at(-1)?.focus()}
  else if(!e.shiftKey&&document.activeElement===list.at(-1)){e.preventDefault();list[0]?.focus()}
 }
}
function paperButton(parent,id,label,action){
 const b=document.createElement('button');b.type='button';if(id)b.id=id;b.textContent=label;b.onclick=action;parent.append(b);return b
}
function openFolio(i){
 stopMending();
 if($('folio').hidden)previousTarget=document.activeElement;
 score.fx($('folio').hidden?'open':'flip',.63,.98);$('folio').hidden=false;leaf=i;
 const n=archive[i],collected=cleared(i),parts=savedLetters(i);
 const tag=$('letterTag');tag.replaceChildren();journalText(tag,'span',chapterName(i)).lang='en';
 tag.appendChild(document.createTextNode('　 /　 '+n.item+' '+parts+' / 3'));
 $('print').src=paperPrints[i].src;$('print').alt=n.short;
 wallName(i,n);
 
 $('titlePage').lang='en';$('titlePage').textContent=collected?n.topic:'An Untold Story';
 const txt=collected?n.diary:briefFor(i)+'，抵达终点。'+(parts?'已找到的线索会保留。':'');
 writeEntry(i,txt);
 if(collected&&!hasClue(i)&&phase==='museum'&&$('moment').hidden){
  paperButton($('passage'),'resumeFind',route(i).waiting?'继续找线索 →':'继续拼画 →',()=>interlude.show(i,'resume'))
 }
 const rep=$('response');rep.replaceChildren();
 const record=inStore.runs[i];
 if(record){
  const [found,lifts,paint,secs]=record,summary=document.createElement('div');
  summary.className='runRecord';
  summary.textContent='最近一次　'+n.item+' '+found+'/3　'+n.act+' '+lifts+' 次　'+pieces[i].token+' '+paint+'　'+secs.toFixed(1)+' 秒';
  const columns=summary.textContent.split('　');summary.replaceChildren();for(const s of columns){const cell=document.createElement('span');cell.textContent=s;summary.append(cell)}rep.append(summary)
 }
 routeSummary(i,rep);
 n.notes.forEach((line,k)=>{
  let got=inStore.traces[i]&(1<<k);
  const el=document.createElement('div');el.className=got?'note':'note lost';
  const label=journalText(el,'b',got?n.labels[k]:'0'+(k+1));if(got&&(record?.[4]&(1<<k)))journalText(label,'small','本次');journalText(el,'span',got?line:'尚未拾到 · '+n.item+'之'+['一','二','三'][k]);
  rep.append(el)
 });
 if(i===0&&inStore.poppy)journalText(rep,'div',n.bonus,'marginNote');
 if(collected){
  if(n.after&&(inStore.acts&1<<i))journalText(rep,'div',n.after,'marginNote');
  if(i!==2&&hasClue(i)&&phase==='museum'&&$('moment').hidden)paperButton(rep,'actFromBook',n.action+' →',()=>interlude.show(i,'action'))
 }
 if(allClear())paperButton(rep,'bookEnd',inStore.returned?'回看结局':'穿越回那一夜 →',openEnding);
 const facts=journalText(rep,'details');journalText(facts,'summary','画作档案');facts.appendChild(document.createTextNode(n.fact+'　'+n.museum));
 $('paste')?.remove();
 const label=!collected?'通关后可拼画':route(i).groups?'继续拼画':restored(i)?'重新拼画':'开始拼画 →';
 const paste=paperButton($('plate'),'paste',label,()=>{
  if(!$('moment').hidden&&$('moment').classList.contains('assembling')&&i===Number($('moment').dataset.painting)){closeFolio();return}
  if(phase!=='museum')foyer.show(i);
  interlude.show(i,'book')
 });
 paste.disabled=!collected;








 const bar=$('pagination');bar.replaceChildren();$('plate').append(bar);
 for(let p of order){let btn=paperButton(bar,'','0'+actNo(p),()=>openFolio(p));btn.dataset.done=hasClue(p)?'yes':'no';btn.setAttribute('aria-label',pieces[p].name+(hasClue(p)?'，已获得线索':''));btn.setAttribute('aria-current',i===p)}
 $('shut').focus({preventScroll:true});$('folio').scrollTop=0;$('paper').scrollTop=0
}


const scraps=group(),envelope=canvasTex(512,512,(g,w,h)=>{
 g.translate(256,256);
 const glow=g.createRadialGradient(0,0,34,0,0,217);glow.addColorStop(0,'#19606a');glow.addColorStop(.69,'#1c8289c2');glow.addColorStop(1,'#46dacf00');g.fillStyle=glow;g.fillRect(-228,-228,456,456);
 g.lineWidth=5;g.strokeStyle='#fff1a1';
 for(let j=0;j<32;j++){g.rotate(tau/32);g.beginPath();g.moveTo(0,181);g.lineTo(-8,194+(j%3)*21);g.stroke()}
 g.beginPath();g.arc(0,0,171,0,tau);g.stroke();g.lineWidth=1.6;g.beginPath();g.arc(0,0,165,0,tau);g.stroke();
 g.rotate(-.22);g.fillStyle='#c4371e';g.beginPath();g.moveTo(-40,21);g.lineTo(-90,175);g.lineTo(-52,151);g.lineTo(-29,188);g.lineTo(13,22);g.lineTo(24,176);g.lineTo(45,141);g.lineTo(79,162);g.lineTo(41,21);g.fill();g.fillStyle='#fff0bf';g.strokeStyle='#472d26';g.lineWidth=6;g.fillRect(-149,-92,298,184);g.strokeRect(-149,-92,298,184);
 g.beginPath();g.moveTo(-149,92);g.lineTo(0,-28);g.lineTo(149,92);g.stroke();g.beginPath();g.moveTo(-149,-92);g.lineTo(0,34);g.lineTo(149,-92);g.fill();g.stroke();
 g.fillStyle='#b5371e';g.beginPath();g.arc(0,28,30,0,tau);g.fill();g.strokeStyle='#f99052';g.lineWidth=4;g.stroke();
 g.fillStyle='#ffcd77';g.beginPath();g.arc(0,28,9,0,tau);g.fill()
});
const clueTextures=new Map();
function tokenFor(i,k){
 if(i===1)return envelope;
 const key=i*3+k;
 if(!clueTextures.has(key))clueTextures.set(key,canvasTex(384,384,(g,w,h)=>{
  g.translate(w/2,h/2);
  const halo=g.createRadialGradient(0,0,24,0,0,182);halo.addColorStop(0,'#125462');halo.addColorStop(.68,'#106e75db');halo.addColorStop(1,'#3dcad000');
  g.fillStyle=halo;g.fillRect(-192,-192,w,h);
  g.strokeStyle='#fff3a8';g.lineWidth=4;g.beginPath();g.arc(0,0,131,0,2*pi);g.stroke();
  for(let j=0;j<24;j++){g.rotate(tau/24);g.beginPath();g.moveTo(0,137);g.lineTo(0,j%3===0?170:146);g.stroke()}
  g.rotate(-.18);
  g.fillStyle='#bd4420';g.beginPath();g.moveTo(40,50);g.lineTo(12,146);g.lineTo(39,128);g.lineTo(54,151);g.lineTo(75,54);g.fill();
  g.fillStyle='#ffefbf';g.strokeStyle='#5b311b';g.fillRect(-105,-82,210,164);g.strokeRect(-105,-82,210,164);
  const src=paperPrints[i],a=src.naturalWidth,b=src.naturalHeight;
  const [x,y]=({0:[[.4,.66],[.68,.13],[.03,.05]],2:[[0,.21],[.36,.16],[.70,.01]],3:[[.27,.05],[.08,.65],[.68,.15]]})[i][k];
  g.drawImage(src,a*x,b*y,a*.3,b*.31,-93,-70,186,140);
  if(i!==2){
   g.fillStyle='#ffeecc50';g.fillRect(-93,-70,186,140);
   g.save();g.translate(-48,-48);g.scale(4,4);
   const path=new Path2D(inkIcon(i).split('"')[1]);g.strokeStyle='#fff2bc';g.lineWidth=3;g.stroke(path);g.strokeStyle='#143d44';g.lineWidth=1.6;g.stroke(path);g.restore()
  }else{
   g.fillStyle='#fff9c0';g.beginPath();for(let j=0;j<8;j++){let radius=j%2?8:32;g.lineTo(75+cos(j*pi/4)*radius,-57+sin(j*pi/4)*radius)}g.fill()
  }
 }));
 return clueTextures.get(key)
}


const pageObjects=[0,1,2].map(k=>{const item=tintSprite(scraps,0,0,0,2.75,new T.SpriteMaterial({map:envelope,transparent:true,depthWrite:false}));let haloItem=tintSprite(scraps,0,0,0,5,glowOf(0x90e7de,.44));item.renderOrder=12;return {item,haloItem,k}});
// One mandatory delivery, two optional finds. A collected envelope stays in
// this painting's notebook, even if the player misses the last hoop.
function savedLetters(i=chapter){
 const bits=inStore.traces[i]&7;
 return (bits&1)+((bits>>1)&1)+((bits>>2)&1)
}
const mailRange=()=>chapter===3?29:76;
const mailTarget=new V();
function resetLetters(){
 let q=state;Object.assign(q,{runBits:0,newBits:0,focus:0,cooldown:0,hop:false,found:0,thought:'',thoughtUntil:0,receiptUntil:0});
 $('clue').hidden=$('receipt').hidden=true;scraps.visible=false;
 // Preserve the difficulty of each particular page across replays. Any page
 // already in the journal stays there, even on a failed run.
 const c=pieces[chapter],owned=inStore.traces[chapter]&7;
 for(const l of pageObjects){
  const k=l.k,s=l.s=c.mailStops[k];
  const route=chapter===0?path(s):c.route(s);
  l.item.material.map=tokenFor(chapter,k);
  // The last river page is on the right bank. The two late sky pages hang
  // in real vortex centres. The last bedroom sketch floats over the duvet.
  const offset=[[.5,.7,0],[0,-2.45,1.08],[0,0,0],[0,-2.55,.42]][chapter][k];
  const x=l.x=chapter===3?clamp(route+offset,-4.3,4.3):clamp(route+offset,-5.8,5.8);
  l.jump=chapter===3&&k===2;
  l.pos=chapter===3?room.place(s,x,l.jump?2.85:1.42):
   new V(x,chapter===2?riseY(s)+1.09:(chapter? .315:ground(x,s))+1.45,-s);
  l.gift=k===0;
  l.retry=!!inStore.runs[chapter]&&!(owned&(1<<k));
  l.width=[[5,3.85,3.4],[5,3.4,2.4],[5,2.86,2.27],[4,2.35,2.06]][chapter][k]+(l.retry?.36:0);
  l.depth=[[11,8.5,7],[12,11,9],[13,11,9],[7,6,5.6]][chapter][k];
  l.height=chapter===2&&!l.gift?(k===1?2.7:2.12)+(l.retry?.4:0):Infinity;
  l.hit=l.tuned=false;l.pull=-1;
  l.past=owned!==7&&!!(owned&(1<<k));
  l.item.position.copy(l.pos);l.haloItem.position.copy(l.pos);l.item.visible=l.haloItem.visible=false
 }
}
// Listening slows the world and points to the actual page. Only the first
// painting lets the wind retrieve a page outside the pickup lane.
function inReach(l,q){
 if(l.gift||(!chapter&&(l.tuned||l.k===2&&q.flight===lifts[2])))return true;
 if(chapter===1&&l.k===1&&q.nudge>0)return true;
 return abs(l.x-q.x)<=l.width&&abs(l.pos.y-q.y-1.05)<=l.height&&(!l.jump||q.alt>.52)
}
function canReachLetter(){
 return pageObjects.some(l=>!l.hit&&!l.past&&l.pull<0&&l.s-state.s<mailRange())
}
function trailView(){
 const q=state;scraps.visible=phase==='run';if(!scraps.visible)return;
 for(let l of pageObjects){
  let d=l.s-q.s,active=l.pull>=0;
  l.item.visible=l.haloItem.visible=!l.hit&&!l.past&&(active||d> -4.3&&d<mailRange());
  if(!l.item.visible)continue;
  const guided=l.tuned||active;
  const f=active?clamp((q.realElapsed-l.pull)/l.duration):0;
  const size=(chapter===3?1.92:2.43)*(1+smoothstep(7,36,d)*.91)*(1-.76*smoothstep(.32,1,f));
  l.item.material.color.set(guided?0xffffff:0xfff6db);l.item.scale.setScalar(size*(1+.035*sin(6*clock)));
  l.item.material.rotation=.09*sin(clock*2.3)+.38*sin(f*pi);
  const at=l.item.position;at.copy(l.pos);at.y+=.15*sin(clock*3);
  if(active){
   if(chapter===3)mailTarget.copy(room.place(q.s,q.x,0));else mailTarget.set(q.x,0,-q.s);
   mailTarget.y=q.y+1.19;
   at.lerp(mailTarget,smoothstep(0,1,f));at.y+=1.04*sin(pi*f);at.x+=.59*sin(pi*f)
  }else if(chapter===2&&l.gift){
   at.y=mix(at.y,q.y+1.96,.82*(1-smoothstep(13,42,d)))
  }else if(!chapter&&l.k===2&&(!winds[2].passed||q.flight===lifts[2])){
   at.y=airLine(lifts[2],l.s-lifts[2])+1.3
  }else if(chapter===1&&l.k===1){
   at.y+=q.air?min(2.3,q.y):0
  }
  l.haloItem.position.copy(at);l.haloItem.scale.setScalar(size*2.1);
  l.haloItem.material.opacity=(guided?.88:.46)+.1*sin(clock*4)
 }
}
function receiveMail(l,q){
 l.hit=true;l.item.visible=l.haloItem.visible=false;q.found++;q.runBits|=1<<l.k;
 const fresh=!(inStore.traces[chapter]&(1<<l.k));
 if(fresh)q.newBits|=1<<l.k;
 inStore.traces[chapter]|=1<<l.k;saveBook();
 q.thought=archive[chapter].spots[l.k];q.thoughtUntil=q.realElapsed+2.65;
 score.fx('flip',.62,1.14);score.cue('letter');q.cooldown=0;q.focus=min(q.focus,.26);q.boost=1;
 const receipt=$('receipt'),total=savedLetters();
 receipt.querySelector('svg').innerHTML=inkIcon(chapter);receipt.querySelector('span').textContent=(fresh?(total===3?'集齐':'拾到'):'重温')+archive[chapter].item+'　·　'+archive[chapter].labels[l.k]+'　'+total+'/3';
 q.receiptUntil=q.realElapsed+1.55;receipt.hidden=false;
 receipt.animate?.([{opacity:.76,transform:'translate(-50%,5px)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:165,easing:'ease-out'});
}
function readTrail(){
 const q=state;
 for(let l of pageObjects){
  if(l.hit||l.past)continue;
  const d=l.s-q.s;
  if(l.pull>=0){
   if(q.realElapsed-l.pull>=l.duration)receiveMail(l,q);
   continue
  }
  if(d>=mailRange())continue;
  if(q.focus>0)l.tuned=true;
  const grace=chapter===3?2.5:chapter===2?3.6:chapter===1?4.2:11;
  if(d< -grace){
   l.past=true;
   if(!(inStore.traces[chapter]&(1<<l.k))){
    q.thought=savedLetters()?'已经收下的'+archive[chapter].item+'还在手札里':'错过了这一张，留意下一处光圈';
    q.thoughtUntil=q.realElapsed+1.7;score.fx('flip',.21,.72)
   }
   continue
  }
  if(d>l.depth||!inReach(l,q))continue;
  l.pull=q.realElapsed;l.duration=clamp(d/max(2.5,q.speed)*.83,.24,.65);
  // If it has passed the camera, catch the returning letter from the side.
  if(d<0){
   if(chapter===3)l.pos.copy(room.place(q.s+3,q.x+1.9,0));else l.pos.set(q.x+(l.x<q.x?-2.4:2.4),0,-q.s-4.8);
   l.pos.y=q.y+2.3;l.duration=.38
  }
 }
}
// A saved sketch counts for the mission. Collecting all three is optional.
function updateGoal(q,n,c,count){
 const page=count>0,lift=q.lifts>0;
 const line=(page?'✓ ': '○ ')+n.item+'　'+(lift?'✓ ':'○ ')+n.act;
 if(c.textContent!==line){
  c.textContent=line;
  c.dataset.met=page&&lift?'yes':'no';
  c.setAttribute('aria-label',n.item+(page?'已收下':'待拾取一张')+'，'+n.act+(lift?'已完成':'待完成一次'));
  if((page||lift)&&!matchMedia('(prefers-reduced-motion:reduce)').matches)c.animate?.([{opacity:.64},{opacity:1}],{duration:260})
 }
}
function stagePrompt(q,normal,x,imminent){
 const t=touch,sky=chapter===2,bed=chapter===3;
 const item=archive[chapter].item;
 const dir=(dx,margin)=>dx < -margin?'向左':dx>margin?'向右':'';
 const focusKey=t?'点静听':'按 Shift';
 const steer=t?motion.guide():'方向键转向';
 const liftKey=t?'轻点':'按空格';
 const starRise=t?'按住上升':'按住空格上升';
 const remain=pieces[chapter].length-q.s;
 if(remain<18&&!x)return missionDone()?'抵达终点，去拼画吧':savedLetters()?item+'已保留，下次'+archive[chapter].verb:'下次靠近光圈，收下'+item;
 if(q.elapsed<3.15&&!imminent){
  if(sky)return starRise+'，松开下降';
  if(bed)return steer+'，连按两次可二段跳';
  if(chapter===1)return steer+'，对准青色浪头';
  return steer+'，'+liftKey+'跳跃'
 }
 if(x&&x.pull>=0)return item+'正飞向你';
 if(x&&x.jump&&!inReach(x,q)&&abs(q.x-x.x)<=x.width){
  if(q.air&&q.extra===1&&x.s-q.s<5)return '再跳一次，接住草图';
  return x.s-q.s<6.7?liftKey+'跳起，接住草图':'草图在上方，准备跳跃'
 }
 if(x&&!x.gift&&!inReach(x,q)&&chapter===0&&!q.focus&&!x.tuned)return focusKey+'，让风送来速写';
 if(!sky&&/木栏|浮索|铅笔/.test(normal))return normal;
 if(chapter===0){
  const w=winds.find(w=>!w.passed&&w.s>q.s&&w.s-q.s<33);
  if(w&&!q.air){
   if(q.cobalt>0)return '钴蓝会带你乘风起飞';
   const turn=dir(w.x-q.x,w.w*.74);
   return turn?turn+'，靠近白色旋风':'保持方向，让旋风托起你'
  }
 }else if(chapter===1||sky){
  const target=worlds[chapter].locks.find(a=>!a.passed&&a.s>q.s&&a.s-q.s<(sky?58:40));
  if(target){
   const dx=target.x-q.x,turn=dir(dx,sky?1.85:2.42);
   if(!sky)return turn?turn+'，对准青色浪头':'沿着浪头，船会自动跃起';
   const dy=target.y-q.y-1.05;
   const height=abs(dy)>1.68?(dy>0?starRise:'松开下降'):'';
   return [turn,height].filter(Boolean).join('，')||'对准了，穿过金色星涡'
  }
 }
 if(x&&x.gift)return '靠近光圈，收下'+item;
 if(!x&&q.thoughtUntil>q.realElapsed&&!imminent)return '「'+q.thought+'」';
 if(x)return '';
 if(bed&&q.lifts>0&&q.elapsed<5.55)return savedLetters()?'草图已收好，继续向前':'弹跳完成，留意草图的光圈';
 if(q.elapsed<5.55)return savedLetters()?'已收下'+item+'，'+archive[chapter].verb:'收一张'+item+'，'+archive[chapter].verb;
 if(q.focus>0&&canReachLetter())return '时间慢下来了，靠近光圈';
 if(!q.focus&&canReachLetter()&&!q.cooldown&&chapter!==0)return focusKey+'，放慢时间靠近光圈';
 if(bed&&normal.includes('跳垫'))return normal;
 return ''
}

function roleHud(){
 $('goal').textContent='';const q=state,n=archive[chapter],c=$('clue'),h=$('hint'),f=q.focus>0,stored=savedLetters();scoreHud(q);
 c.hidden=false;updateGoal(q,n,c,stored);
 const dash=$('dash'),ready=q.cooldown<=0||canReachLetter();
 dash.classList.toggle('on',f);dash.classList.toggle('ready',ready&&!f);
 dash.style.setProperty('--fuel',100*(f?q.focus/2.65:ready?1:1-q.cooldown/4.9)+'%');
 dash.querySelector('strong').textContent=f?'静听中':ready?'静听':'稍候 '+Math.ceil(q.cooldown);
 $('fuel').textContent=f?q.focus.toFixed(1)+' 秒':!ready?'风声渐近':(touch?'':'Shift  ')+(chapter?'放慢时间':'唤回线索');
 const remain=q.receiptUntil-q.realElapsed;
 $('receipt').hidden=remain<=0;$('receipt').style.opacity=clamp(remain*4);
 const x=pageObjects.find(l=>!l.hit&&!l.past&&l.s-q.s<(chapter===3?24:chapter===0?30:chapter===2?65:48));
 const imminent=chapter===2&&worlds[2].locks.some(a=>!a.passed&&a.s-q.s<51);
 let msg='';
 if(x){
  const dx=x.x-q.x,dy=x.pos.y-q.y-1.05;
  const horizontal=abs(dx)>x.width?(dx<0?'向左':'向右'):'';
  const vertical=abs(dy)>x.height?(dy>0?'按住上升':'松开下降'):'';
  if(x.pull>=0)msg=n.item+'正飞向你';
  else if(x.gift||inReach(x,q))msg='靠近光圈，收下'+n.item;
  else if(horizontal||vertical)msg=n.item+' · '+[horizontal,vertical].filter(Boolean).join('，');
  else if(x.jump)msg=x.s-q.s>7.4?'草图在上方，准备跳跃':(touch?'轻触':'按空格')+'跳起，接住草图';
 }else if(q.thoughtUntil>q.realElapsed&&!imminent)msg='「'+q.thought+'」';
 else if(q.elapsed<3.25&&!imminent)msg=chapter===2?(touch?motion.guide()+'，按住上升，松开下降':'按住空格上升，松开下降'):(touch?motion.guide()+'，轻触跳跃':'← → 转向，空格跳跃');
 else if(!h.hidden&&/吸附|冲刺|收集 [0-9]|送进信封/.test(h.textContent))h.hidden=true;
 if(!chapter&&q.branch&&!x&&q.bonus<4&&q.s<211)msg='向左沿翠绿小径，绕过木栏';
 const better=stagePrompt(q,h.hidden?'':h.textContent,x,imminent);if(better)msg=better;if(msg){h.textContent=msg;h.hidden=false}
 if(/冲刺就绪|再收 |踏浪加速/.test($('flash').textContent))$('flash').style.opacity=0
}

