const wheatStage=new T.Group(),fieldFog=scene.fog,dayKey=sun.color.clone(),dayAmbient=hemi.color.clone();
const lastFX=scene.children[scene.children.length-1];
for(let o of [...scene.children])if(!o.isLight&&o!==hero&&o!==lastFX&&!streams.some(x=>x.l===o))wheatStage.add(o);
scene.add(wheatStage);
const worlds=[null],pieces=[
 {name:'麦田与丝柏',en:'Wheat Field with Cypresses',line:'乘着风，给梵高送去一管铬黄。',year:1889,token:'铬黄',goal,length:end,mailStops:[65,395,lifts[2]+23]},
 {name:'罗讷河上的星夜',en:'Starry Night Over the Rhône',line:'循着水上的灯影，捎回一捧河光。',year:1888,token:'河光',goal:12,length:1440,events:[110,315,549,750,917,1081,1282,1390],mailStops:[160,565,1240],route:s=>3.57*sin(s*.047)+1.31*sin(s*.079)},
 {name:'星月夜',en:'The Starry Night',line:'飞进蓝色旋涡，把星光带给文森特。',year:1889,token:'星光',goal:10,length:1740,events:[122,310,494,677,870,1055,1238,1415,1620],mailStops:[182,870,1415],route:s=>3.86*sin(s*.039)+.94*sin(s*.081)}
];
function riseY(s){return 12.7+sin(s*.036)*2.85+sin(s*.014)*1.2}
function waterY(x,s,t){return .125*sin(.84*s+.43*x-t*2.4)+.071*sin(1.9*s-.68*x+t*1.64)+.09*sin(.38*x+.193*s+t)}
function tintSprite(parent,x,y,z,size,material){let obj=add(parent,new T.Sprite(material),x,y,z);obj.scale.setScalar(size);return obj}
const glowOf=(color,opacity)=>new T.SpriteMaterial({map:halo,transparent:true,color,opacity,blending:T.AdditiveBlending,depthWrite:false});
const bulb=glowOf(0xffd566,.82),mistAura=glowOf(0x77defc,.57),chalkWhite=basic('#fffbc9'),golden=basic('#ffcf58');
const littleSun=canvasTex(256,256,(g)=>{
 g.translate(128,128);g.lineCap='round';
 for(let i=0;i<334;i++){let d=r(31,118),a=r(0,tau);
 g.strokeStyle=choice(['#ffe99a','#599fbc','#fcc546','#ffffda','#ffe680']);g.lineWidth=r(1.4,6.8);g.globalAlpha=(1-d/140)*r(.52,1);
 g.beginPath();g.arc(0,0,d,a,a+r(.1,.85));g.stroke()}
 for(let j=0;j<3;j++){
 g.fillStyle=['#f29117','#fff19a','#fffde5'][j];g.globalAlpha=1;g.beginPath();
 for(let i=0;i<16;i++){let a=pi*i/8,b=(i%4===0?98:i%2===0?56:33)*(1-j*.22);g.lineTo(cos(a)*b,sin(a)*b)}g.closePath();g.fill()}
});
const iconStar=new T.SpriteMaterial({map:littleSun,transparent:true,depthWrite:false});
function nocturneBase(stage,num){
 const matArt=new T.Texture(num===1?riverPhoto:starPhoto);matArt.needsUpdate=true;
 let back=mesh(stage,new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{...U,image:uniform(matArt),oilCurrent:uniform(paintCurrent(matArt.image,num))},depthTest:false,depthWrite:false,vertexShader:vertSimple,fragmentShader:`
 uniform sampler2D image;uniform float aspect,tilt,yaw,time,dist;varying vec2 v;
 ${currentGL}
 void main(){
 float w=clamp(aspect*.555,.485,.993);
 float x=.5+(v.x-.5)*w+yaw*.28+(1.-w)*${num===1?'-.008':'.297'};
 x=1.-abs(1.-abs(x));
 float y=1.-v.y;
 ${num===1?`y=.033+y*(.879+tilt*1.66);`:`y=.021+y*.946+tilt*.39;`}
 y=clamp(y,.012,.989);
 vec3 c=impasto(image,vec2(.009+x*.98,1.-y),${num===1?'.019':'.024'});
 float t=smoothstep(.60,.94,c.r);
 c*=vec3(.99,1.026,1.07);c+=vec3(.115,.089,.04)*t*(.6+.4*sin(x*14.+time*2.2));
 gl_FragColor=vec4(c,1.);
 }`}));
 back.frustumCulled=false;back.renderOrder=-500;
 return matArt
}
// Each street block has one draw call. Windows, reveals, shutters, ridge tiles,
// chimney caps, balconies, quays and lamps share the same vertex colours.
// Surface attributes are planar coordinates in metres and a finish code:
// 1 clay shingles, 2 cut stone, 3 window light, 4 stucco.
const villageMaterial=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
villageMaterial.onBeforeCompile=sh=>{
 sh.uniforms.daub={value:fieldKit.paint};sh.uniforms.oilTick=U.time;
 sh.vertexShader='attribute vec3 facing; varying vec3 modelP,vFacing;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmodelP=position;vFacing=facing;');
 sh.fragmentShader='varying vec3 modelP,vFacing; uniform sampler2D daub;uniform float oilTick;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float m=vFacing.z;
 vec2 a=vFacing.xy;
 vec2 dd=(a+.094*sin(a.yx*3.3))*vec2(.151,.107);
 float oil=texture2D(daub,dd).r-.50;
 float patina=texture2D(daub,a.yx*vec2(.39,.128)).r-.53;
 float tint=.94+oil*1.54+patina*.78;
 vec3 extra=vec3(.0);
 vec2 grit=a+vec2(oil,.4*patina)*.079;
 if(m>.5&&m<2.5){
   bool shingle=m<1.5;
   vec2 cell=grit*(shingle?vec2(3.31,2.72):vec2(1.21,2.35));
   float fade=1.-smoothstep(.26,1.,length(fwidth(cell)));
   cell.x+=mod(floor(cell.y),2.)*.48;
   vec2 key=floor(cell), frac=fract(cell);
   float val=fract(sin(dot(key,vec2(71.2,9.58)))*137.791);
   float edge=shingle?(.24*(1.-pow(abs(frac.x*2.-1.),2.))):0.;
   float seam=fract(frac.y-edge);
   float shade=mix(.69,1.29,val);
   shade-=.63*(1.-smoothstep(.0,.18,min(frac.x,seam)));
   shade+=.76*smoothstep(.71,1.,seam)+.28*smoothstep(.78,1.,frac.x);
   tint*=mix(1.,shade,fade);
   extra+=vec3(.027,.038,.049)*smoothstep(.63,.97,seam)*fade;
 }else if(m>2.5&&m<3.5){
   float flame=.92+.036*sin(oilTick*2.2+a.y*1.2)+.047*sin(oilTick*3.8+a.x*.35);
   tint=mix(1.,tint,.41)*flame;
   extra+=vec3(.044,.024,.002);
 }else if(m>3.5){
   float line=texture2D(daub,a.yx*vec2(.037,.26)).r-.5;
   extra+=vec3(.037,.039,.049)*line;
 }
 diffuseColor.rgb*=clamp(tint,.24,2.35);
 diffuseColor.rgb+=extra+vec3(.014,.019,.027)*max(0.,oil*2.);
 `);
};
function stonework(root){
 const P=[],C=[],F=[],I=[],color=new T.Color();
 function face(points,c,factor=1,kind=0,slant=false){
  let h=P.length/3; color.set(c).multiplyScalar(factor);
  const a=points[0],b=points[1],side=abs(a[0]-b[0])<abs(a[2]-b[2]);
  for(let p of points){
   P.push(p[0],p[1],p[2]);C.push(color.r,color.g,color.b);
   F.push(side?p[2]:p[0],slant?p[1]*1.97:p[1]+(kind===1?0.:.07)*(side?p[0]:p[2]),kind)
  }
  for(let n=2;n<points.length;n++)I.push(h,h+n-1,h+n)
 }
 function prism(x,y,z,w,h,d,c,kind=0){
  let a=x-w/2,b=x+w/2,f=z+d/2,g=z-d/2,u=y+h;
  face([[a,y,f],[b,y,f],[b,u,f],[a,u,f]],c,1.,kind);
  face([[b,y,f],[b,y,g],[b,u,g],[b,u,f]],c,.77,kind);
  face([[a,y,g],[a,y,f],[a,u,f],[a,u,g]],c,.91,kind);
  face([[a,u,f],[b,u,f],[b,u,g],[a,u,g]],c,1.24)
 }
 function roof(x,y,z,w,h,d,c,spire=false,hip=.24){
  let a=x-w/2,b=x+w/2,f=z+d/2,g=z-d/2,u=y+h,k=[x,u,spire?z:f-hip*d],l=[x,u,spire?z:g+hip*d];
  face([[a,y,f],[b,y,f],k],c,.89,1,true);face([[a,y,g],[b,y,g],l],c,.83,1,true);
  face([[b,y,f],[b,y,g],l,k],c,1.34,1,true);face([[a,y,f],[a,y,g],l,k],c,1.09,1,true);
  if(!spire)prism(x,u-.026,z,.137,.113,d*(1.-hip*2)+.17,'#53648a')
 }
 const iron='#0a1930',mortar='#51637b',cornice='#6c7e93',shut='#0a2330';
 function home(x,y,z,w,h,d,church=false,district=1){
  let river=district===1,c=choice(river?['#50718c','#7a7d83','#4f6c84','#306174','#354c64','#556481','#283f54']:['#475d87','#526785','#5d7692','#354f79','#415b86','#516c97','#263d66']);
  let rc=choice(river?['#262f4c','#4b465e','#15304a','#624750','#374860']:['#162c51','#243c69','#112148','#314a75','#2c4264','#24305b']);
  let accent=choice(['#294768','#57647a','#1f4556','#4a576c','#555574']);
  let sign=x>0?1:-1,top=y+h,hip=church?.45:choice([.06,.19,.32,.28,.14]);
  prism(x,y,z,w,h,d,c,4);
  prism(x,top-.27,z,w+.111,.21,d+.109,'#1a2e44');
  prism(x,top-.11,z,w+.43,.12,d+.42,iron);
  prism(x,top-.023,z,w+.48,.062,d+.48,accent);
  prism(x,y-.015,z,w+.15,.42,d+.16,'#18293d',2);
  let incline=w*(river?.376:.465);
  roof(x,top,z,w+.434,church?w*2.06:incline,d+.452,rc,church,hip);
  if(church){
    prism(x,top+w*2.02,z,.099,1.39,.099,'#f1d495');prism(x,top+w*2.02+.94,z,.79,.09,.095,'#f1c96b');
    prism(x,top-.54,z,w+.24,.13,d+.24,mortar)
  }else{
    const cx=x+w*choice([-.24,.23]),cz=z-.61;
    prism(cx,top-.18,cz,.44,.84*incline+1.,.49,accent,2);
    prism(cx,top+.84*incline+.71,cz,.6,.12,.62,'#142544');
    prism(cx,top+.84*incline+.82,cz,.62,.084,.65,cornice);
    for(let side of [-1,1])prism(cx+side*.12,top+.84*incline+.88,cz,.15,.28,.185,'#4b3b48');
    if(hip<.26&&w>4.5){
     const cx=x-sign*w*.29;
     prism(cx,top+.18,z+.37,.94,incline*.52,1.08,accent);
     prism(cx-sign*.481,top+.45,z+.37,.066,.64,.71,iron);
     prism(cx-sign*.519,top+.51,z+.37,.028,.5,.52,choice(['#122844','#ffe599','#172c3e']));
     roof(cx,top+.18+incline*.52,z+.37,1.33,.61,1.37,rc,false,.18)
    }
  }
  const floors=clamp(floor((h-.21)/1.66),1,4),storey=(h-.18)/floors,shop=river&&!church&&rand()<.49;
  for(let side=0;side<2;side++){
   let span=side?d:w,cols=church?2:clamp(floor(span/1.72),2,4);
   let front=side?-sign:1;
   const coord=(a,b,n)=>side?[x+front*(w*.5+n),b,z+a]:[x+a,b,z+d*.5+n];
   function leaf(u,v,n,L,H,color,k=0,light=1){
    let l=u-L*.5,r=u+L*.5;
    face([coord(l,v,n),coord(r,v,n),coord(r,v+H,n),coord(l,v+H,n)],color,light,k)
   }
   function shelf(u,v,n,L,H,D,color){
    const a=coord(u,v,n);prism(...a,side?D:L,H,side?L:D,color)
   }
   for(let sign of [-1,1])leaf(sign*(span*.5-.12),y+.4,.009,.214,h-.65,accent,2);
   for(let j=0;j<floors;j++){
    const bottom=y+j*storey;
    if(j)shelf(0,bottom-.042,.045,span,.1,.136,accent);
    for(let lane=0;lane<cols;lane++){
     const u=(lane+.5-cols*.5)*span/cols,door=!j&&lane===1,bay=side&&shop&&!j&&lane!==1;
     const lit=(church&&j===floors-1)||bay||rand()<(river?.48:.36);
     const ww=church?.74:bay?1.22:door?.82:.639,hh=door?min(1.73,storey-.19):bay?1.06:church?1.2:.91;
     const v=bottom+(door?.066:bay?.478:(storey-hh)*.48),lamp=lit?choice(['#ffc16b','#ffdf8c','#ffd16a','#ffeab2','#e7a753']):choice(['#17253a','#162b48','#142039']);
     leaf(u,v-.085,.022,ww+.22,hh+.15,iron);
     leaf(u,v+.035,.031,ww-.058,hh-.086,door?shut:lamp,lit&&!door?3:0);
     if(door){
      for(let k of [-1,1])leaf(u+k*.164,v+.17,.041,.252,.78,'#203347');
      leaf(u,v+hh*.71,.04,.614,hh*.212,lamp,lit?3:0);
      shelf(u,v,.18,ww+.26,.104,.36,mortar)
     }else{
      leaf(u,v+.66*hh,.047,ww,.066,iron);
      leaf(u,v,.045,.041,hh,iron);
      if((side&&river)||!side&&w>4.72){
       leaf(u,v+hh+.04,.061,ww+.31,.093,accent);
       for(const k of [-1,1]){
        leaf(u+k*(ww*.5+.191),v,.035,.212,hh,accent);
        leaf(u+k*(ww*.5+.191),v+.155,.041,.207,.052,shut)
       }
      }
      shelf(u,v-.077,.08,ww+.244,.071,.179,lit?'#ac8966':mortar)
     }
    }
   }
   if(side&&shop){
    // Projecting stripe canvas with a scalloped valance above the shopfront.
    const Y=y+storey-.09;
    for(let k=0;k<11;k++){
     const col=k%2?'#935b46':'#ccb488',l=(k/11-.5)*(span-.54),a=(span-.54)/11;
     face([coord(l,Y,.06),coord(l+a,Y,.06),coord(l+a,Y-.39,.98),coord(l,Y-.39,.98)],col);
     leaf(l+a*.5,Y-.55,.98,a,.167,col,0,.64)
    }
   }else if(side&&river&&floors>1&&rand()<.58){
    const Y=y+storey+.08;
    shelf(0,Y,.36,span*.75,.092,.74,iron);
    shelf(0,Y+.52,.756,span*.75,.078,.078,iron);
    for(let k=-6;k<=6;k++)leaf(k*span*.75/12,Y,.751,.055,.522,iron)
   }
  }
 }
 function lamp(x,y,z,tall=3.46){
   prism(x,y,z,.39,.155,.39,'#101b31');prism(x,y+.15,z,.234,.69,.235,'#172939');
   prism(x,y+.53,z,.095,tall-.61,.094,'#0a1624');prism(x,y+tall-.13,z,.292,.13,.29,'#091e25');
   prism(x,y+tall,z,.32,.483,.32,'#ffec9b',3);
   for(let k of [-1,1])for(let t of [-1,1])prism(x+k*.16,y+tall,z+t*.16,.028,.51,.028,'#392934');
   roof(x,y+tall+.47,z,.619,.28,.619,'#0e1c29',true);
   prism(x,y+tall+.7,z,.077,.194,.077,'#cf9f56')
 }
 function finish(){
  const geo=new T.BufferGeometry();attr(geo,'position',P,3);attr(geo,'color',C,3);attr(geo,'facing',F,3);geo.setIndex(I);
  return mesh(root,geo,villageMaterial)
 }
 return {face,prism,home,roof,lamp,finish}
}
function horizonTowns(parent,num){
 // Cyclic blocks with independent silhouettes, hidden during recycling.
 const blocks=7,village=[],river=num===1;
 for(let j=0;j<blocks;j++){
  const g=group(parent),b=stonework(g);
  for(let i=0;i<8;i++){
   let z=-i*6.1;
   for(let t of [-1,1]){
    let w=r(3.78,6.84),x=t*(river?r(19.86,21.95)+w/2:r(10.41,17.96)),h=r(4.32,river?8.08:7.52);
    let tower=j%2===1&&i===4&&t===(j===3?-1:1);
    if(tower){w=river?4.23:3.41;h=river?7.9:9.6}
    b.home(x,river?1.17:-2.4,z,w,h,5.85,tower,num);
    if(river){
     b.prism(t*25,-1.2,z,15,2.38,6.09,'#243e52',2);
     b.prism(t*17.49,1.056,z,.423,.224,6.09,'#64677b');
     b.prism(t*17.514,.224,z,.141,.124,6.09,'#122535');
     b.prism(t*17.595,1.18,z,.241,.448,.24,'#373d44');
     b.prism(t*17.595,1.612,z,.285,.073,.286,'#967550');
     // A drooping mooring chain between iron bollards, edge lit towards the lamps.
     if(i%4!==3){
      for(let n=0;n<9;n++){
       const wire=(j,h)=>[t*17.53,1.568-.27*sin(j*pi/9)+h,z-j*(6.1/9)];
       b.face([wire(n,0),wire(n+1,0),wire(n+1,.054),wire(n,.054)],'#13203a');
       b.face([wire(n,.054),wire(n+1,.054),wire(n+1,.071),wire(n,.071)],'#ebc16c')
      }
     }
     // Honey-coloured light falls across the path and the top of the quay.
     if(i%2===0){
      for(let n=0;n<11;n++){
       let u=n/10,l=1.21-.59*u,a=z+(u-.5)*3.14;
       let x=t*(18.1+.34*u);
       b.face([[x-t*l*.54,1.193,a],[x+t*l,1.193,a-.1],[x+t*l*.71,1.194,a+.04],[x-t*l*.66,1.193,a+.13]],n%2?'#bb9057':'#947552',.86-.42*abs(.5-u))
      }
     }
     if(i%2===0){
      b.lamp(t*17.94,1.18,z);
      tintSprite(g,t*17.8,4.91,z,4.49,bulb)
     }else if(rand()<.4){
      let small=mesh(g,distantShapes[2],treeMat,t*18.53,.76,z);
      small.scale.set(2.13,2.94,2.84);b.prism(t*18.53,.88,z,.185,1.79,.192,'#302722')
     }
     if(i%4===3)for(let n=0;n<6;n++)b.prism(t*16.34,-.32,z+n*.347,2.34,.59+.191*n,.373,'#344e62',2);
    }else{
     if(i%2===0)b.home(t*r(2.86,5.76),-2.47,z,r(3.62,5.39),r(4.95,6.98),5,false,num);
     // Outlying hillside farms sit beyond the tighter rows of the village.
     if(i%2===1){
      const vx=t*r(24,33),vh=r(3.1,5.76);
      b.prism(vx,-1.61,z,5.2,2.7+vh,4.8,'#324673',4);
      b.roof(vx,1.08+vh,z,5.6,1.89,5.2,'#193162',false,.21);
      for(let k of [-1,1])b.prism(vx+k,.36+vh,z+2.4,.55,.71,.041,k+j%2===0?'#ffd35c':'#7386a2',3)
     }
     if(i===2||i===6){let p=mesh(g,treeShapes[j%2],treeMat,t*r(12,19),-1.94,z);p.scale.setScalar(r(11,22))}
    }
   }
  }
  if(!river)for(let k=0;k<12;k++){
   let t=k%2?-1:1,tree=mesh(g,distantShapes[2],treeMat,t*(7.93+sin(k*20+j)*1.68),-1.61,-k*3.88);
   tree.scale.set(4.1,4.27,4.83)
  }
  b.finish();village.push(g)
 }
 return s=>{
  const L=48.8*blocks;
  for(let j=0;j<village.length;j++){
   let d=((j*48.8-s+64)%L+L)%L-64,g=village[j];
   g.visible=d<143&&d>-58;g.position.z=-d-s;g.position.y=-19*smoothstep(82,143,d)
  }
 }
}
function moteField(stage,num){
 let pos=[],cols=[];for(let i=0;i<670;i++){
 pos.push(r(-25,25),r(.3,26),r(0,100));cols.push(r(.3,1),r(.2,1),r(0,6))}
 let g=new T.BufferGeometry();attr(g,'position',pos,3);attr(g,'color',cols,3);
 let pm=new T.ShaderMaterial({uniforms:U,transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexShader:`
 attribute vec3 color;uniform float dist,time;varying float shine;void main(){float d=mod(position.z-dist,100.)-5.;
 vec3 p=vec3(position.x+sin(time+color.z)*.68,position.y+.55*sin(time*.76+position.x),-d-dist);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=clamp(67.*color.x/(d+7.),1.35,6.6);
 shine=smoothstep(-4.,2.,d)*(1.-smoothstep(47.,87.,d))*(.57+.43*sin(time*2.+color.z*5.));
 }`,fragmentShader:`varying float shine;void main(){float k=1.-smoothstep(.0,.49,length(gl_PointCoord-.5));gl_FragColor=vec4(1.,.94,.61,k*shine);}`});
 let f=new T.Points(g,pm);f.frustumCulled=false;stage.add(f)
}
function makeNight(num){
 const stage=group(),spec=pieces[num],skyWorld=num===2;
 const atlas=nocturneBase(stage,num),towns=horizonTowns(stage,num);moteField(stage,num);
 const root={stage,num,spec,atlas,towns,lights:[],locks:[],hazards:[],sparks:[]};
 if(skyWorld)buildStars(root);else buildRhone(root);
 for(let i=0;i<spec.events.length;i++){
 let s=spec.events[i],x=spec.route(s),y=skyWorld?riseY(s)+1.09:.04;
 const mark=skyWorld?whirlpool(stage,x,y,s,i):waveGate(stage,x,y,s,i);
 root.locks.push({x,y,s,obj:mark,hit:false,passed:false})
 }
 const drop=skyWorld?null:rhoneDrop(),color=skyWorld?bulb:mistAura;
 // Leave a clear pocket around every letter, obstacle and gateway. The
 // river lights trace the crest of a jump after each springboard.
 for(let s=10;s<spec.length-10;s+=skyWorld?15:14){
 if(spec.events.some(e=>abs(e-s)<7)||spec.mailStops.some(e=>abs(e-s)<4.5)||root.hazards.some(a=>abs(a.s-s)<5))continue;
 const crest=skyWorld?0:spec.events.reduce((h,e)=>max(h,1-((s-e-15)/15)**2),0);
 const x=spec.route(s),y=skyWorld?riseY(s)+1.14:1.20+2.75*crest;
 // Draw the eye out to the bends instead of rewarding a straight idle run.
 if(!skyWorld&&abs(x)<1.25&&crest<.8)continue;
 const g=group(stage,x,y,-s);
 tintSprite(g,0,0,-.16,2.1,color);
 if(skyWorld)tintSprite(g,0,0,0,1.53,iconStar);
 else{
 g.add(drop.clone());tintSprite(g,0,0,-.09,1.16,bulb)
 }
 root.lights.push({s,x,y,obj:g,hit:false})
 }
 let env=letter.clone();add(stage,env,0,skyWorld?13.3:1.65,-spec.length);env.scale.setScalar(1.63);root.mail=env;
 const p=new T.BufferGeometry(),v=new Float32Array(80*3);attr(p,'position',v,3);
 root.dust=new T.Points(p,new T.PointsMaterial({color:0xffee95,size:.164,transparent:true,opacity:.94,map:halo,blending:T.AdditiveBlending,depthWrite:false}));
 root.dust.frustumCulled=false;stage.add(root.dust);
 return root
}


// A shard of gaslight held inside two twisted ribbons of blue paint.
// One shared mesh for all the floating drops, including the fine bristles.
function rhoneDrop(){
 const strokes=courseStrokes();
 for(const [dx,w,z,c] of [[0,.285,0,'#086782'],[-.03,.235,.009,'#34ccd7'],[.008,.183,.017,'#ffcf4e'],[-.025,.117,.025,'#fff3ae'],[-.162,.041,.036,'#fffef2'],[.183,.021,.037,'#159db6']]){
  strokes.line(18,(p,e)=>{
   const a=pow(max(0,sin(p*pi)),.58)*(1.4-p*.88);
   return [a*(dx+e*w)+.079*sin(p*6.28)-.025,.94*p-.43,.073*a+z]
  },c)
 }
 for(let j=0;j<3;j++)for(const [r,t,z,c] of [[.425,.059,0,'#186796'],[.435,.046,.014,'#42dee4'],[.464,.016,.021,'#fffbee'],[.38,.014,.021,'#a9ffff']]){
  strokes.line(17,(p,e)=>{
   const a=(j*2.094)+p*2.35-.57,rad=r+t*e*pow(max(0,sin(pi*p)),.57)+.061*(p-.5)+.014*sin(a*6.);
   return [rad*cos(a),rad*sin(a)*1.21,z+.13*cos(a-.72)-.045]
  },c)
 }
 return new T.Mesh(strokes.make(),basic('#ffffff',{vertexColors:true,side:T.DoubleSide}))
}
function waveGate(stage,x,y,s,i){
 const g=group(stage,x,y,-s),strokes=courseStrokes();
 // Foaming breakers curl back along the shoulders of the launch wave.
 for(let sign of [-1,1]){
  for(let j=0;j<21;j++){
   const h=j/20,twist=.89+.4*h,amp=.88+h*.31;
   const c=['#086e92','#0ca2b6','#0c627e','#48e6eb','#56b3bf','#69fcf5','#a2f6ec'][j%7];
   strokes.line(41,(p,e)=>{
    const t=p*1.64*pi*twist;
    const b=amp*(1.-p*.81)+e*.116*pow(max(0,sin(pi*p)),.68);
    return [sign*(2.44+b*sin(t)+.29*h),1.38+.61*h-b*cos(t)*1.53+.067*sin(t*5+j),.42*(1-p)+.66*h-.046*e]
   },j>17?'#fffbd9':c)
  }
  for(let j=0;j<14;j++){
   const a=j*.86+sign*.23;
   strokes.line(8,(p,e)=>{
    const k=.025*e*sin(p*pi);
    return [sign*(2.88+.64*sin(a)+p*.28+k),2.31+.3*sin(a*1.35)+.54*p-.22*p*p+.18*cos(a),.7*sin(a)+.6]
   },j%2?'#faffde':'#86fdf6')
  }
  tintSprite(g,sign*2.75,2.2,0,3.7,mistAura);
  for(let j=0;j<3;j++)for(const [sy,r,hue] of [[-.06,.101,'#176076'],[0,.08,'#feffca'],[.084,.019,'#97fffc']]){
   const u=.29*j+.24;
   strokes.line(20,(p,e)=>[sign*(1-p)*1.29,.31+.64*u*u+.1*p+sy+e*r*sin(p*pi),5.95-u*6.9-p*.91+.23*p*p],hue)
  }
 }
 const surge=mesh(g,strokes.make(),new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,
 vertexShader:`attribute vec3 color;
 varying vec3 hue;
 uniform float time;
 void main(){
  vec3 p=position;
  float k=smoothstep(1.4,2.4,abs(p.x));
  float phase=p.x*2.7+p.z*1.54-time*3.47;
  p.y+=k*(.116*sin(phase)+.046*cos(p.y*2.91+time*4.2))+.042*sin(phase);
  p.x+=k*.132*sin(p.y*1.94+time*2.72);
  hue=color*(.95+.21*sin(phase));
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,fragmentShader:`varying vec3 hue;
 void main(){
  gl_FragColor=vec4(hue,1.);
  #include <colorspace_fragment>
 }`}));
 surge.frustumCulled=false;
 const ribbon=mesh(g,new T.PlaneGeometry(5.44,8.2,18,24),new T.ShaderMaterial({uniforms:U,transparent:true,side:T.DoubleSide,depthWrite:false,
 vertexShader:`varying vec2 v;uniform float time;void main(){
  v=uv;vec3 p=vec3(position.x,.065+(.69+1.12*pow(abs(position.x*.36),3.))*v.y*v.y+.081*sin(time*4.+v.x*5.+v.y*14.),6.-8.*v.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,fragmentShader:`varying vec2 v;uniform float time;void main(){
  float b=v.y+.037*cos(v.x*12.+v.y*4.)+.008*sin(v.x*55.-time*2.);
  float d=.5+.5*sin(b*39.+v.x*2.-time*5.);
  gl_FragColor=vec4(mix(vec3(.0,.43,.61),vec3(.38,1.,.97),d),(.51+.31*d)*smoothstep(.0,.37,v.y));
 }`}));
 return g
}
function buildRhone(world){
 const {stage,atlas}=world,crossings=[34,184,332,510,692,863,1033,1195,1363];
 const history=[0,1,2,3].map(()=>new T.Vector2()),splash=new V(0,0,-99);
 const runnel={wake0:uniform(history[0]),wake1:uniform(history[1]),wake2:uniform(history[2]),wake3:uniform(history[3]),splash:uniform(new V()),turn:uniform(0),catchLight:uniform(new V(0,0,99))};
 // Put the extra vertices on the visible channel rather than below the houses.
 const geom=new T.PlaneGeometry(76,173,158,292);geom.rotateX(-pi/2);
 const river=mesh(stage,geom,new T.ShaderMaterial({uniforms:{...U,...runnel,art:uniform(atlas),oils:uniform(fieldKit.paint)},vertexShader:`
 uniform float time,dist,turn;uniform vec2 wake0,wake1;uniform vec3 splash;varying vec2 coord;
 void main(){
 float x=position.x,s=dist-position.z+67.;
 float y=.125*sin(.84*s+.43*x-time*2.4)+.071*sin(1.9*s-.68*x+time*1.64)+.09*sin(.38*x+.193*s+time);
 float behind=dist-s;
 vec2 waterMark=mix(wake0,wake1,clamp(.5*behind,0.,1.));
 float keel=abs(x-waterMark.x)-.43-.332*behind;
 float carve=clamp(-turn*sign(x-waterMark.x),.0,1.);
 y+=(.18+.36*carve)*(1.-smoothstep(.0,.69,abs(keel-.61*carve)))*smoothstep(-1.,.69,behind)*(1.-smoothstep(2.7,6.,behind))*waterMark.y;
 float d=length(vec2(x,s)-splash.xy)-splash.z*5.6;
 y+=.24*(1.-smoothstep(.02,.73,abs(d)))*(1.-smoothstep(.16,.81,splash.z));
 gl_Position=projectionMatrix*viewMatrix*vec4(x,y,-s,1.);coord=vec2(x,s);
 }`,fragmentShader:`
 varying vec2 coord;uniform vec2 wake0,wake1,wake2,wake3;uniform vec3 splash,catchLight;uniform sampler2D art,oils;uniform float time,dist,heroX,progression,turn;
 float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 void main(){
 float x=coord.x,s=coord.y,t=time,d=s-dist;
 float trail=x-3.57*sin(s*.047)-1.31*sin(s*.079);
 float roll=.34*sin(.72*x+s*1.4-t*2.08)+.22*sin(x*1.5-s*1.88+t*1.35)+.08*cos(x*2.3-s*2.1);
 float b=s+.22*sin(.87*x+.62*s+t)+roll*.29;
 float j=hash(floor(vec2(x*1.3,b*6.7)));
 float dab=texture2D(oils,vec2(x*.031+roll*.013,b*.144+t*.031)).r;
 float fine=texture2D(oils,vec2(x*.092+roll*.022,b*.319-t*.048)).r;
 float f=sin(19.*b+2.2*sin(x*2.5+s)+sin(x*5.27+s*1.16)+3.4*dab-t*2.85)*.47+clamp((dab-.51)*3.+(fine-.48)*1.29,-.85,.89);
 vec2 k=vec2(.251+.127*sin(.16*x+roll*.31+s*.013),.422+.045*sin(.29*b+.25*roll+.06*x));
 vec3 ink=texture2D(art,k).rgb;
 vec3 col=mix(vec3(.017,.069,.162),vec3(.058,.298,.486),.46+roll*.52+.18*f);
 col+=vec3(.063,.107,.148)*(j-.32)+.27*ink*vec3(.49,.78,1.)+vec3(.135,.229,.225)*(fine-.52);
 float streak=hash(vec2(1.,floor((b-t*.17)*5.6)));
 float t0=abs(trail+roll*.74+.35*(streak-.45));
 float sun=(1.-smoothstep(.32,1.92+.68*streak,t0));
 float border=abs(mod(x+.57*roll+streak*.49+4.8,9.6)-4.8);
 float light=max(sun,.71*(1.-smoothstep(.18,1.14,border))*smoothstep(5.,11.,abs(x)));
 float glint=clamp(.34+.45*f+.54*streak+.17*j,0.,1.);
 // Short flat strokes. Their pressure and length stay fixed to the flowing
 // water, with a finer, light-catching ridge along one edge of each dab.
 float bend=.096*sin(s*1.56+x*1.24+t*.76)+.062*sin(1.93*x-.74*s)+.061*roll;
 float row=(s+bend-.21*t)*3.73;
 float band=floor(row),rag=hash(vec2(band,7.));
 vec2 tile=vec2(x*(.54+.28*rag)+rag*8.5,row);
 float slope=hash(floor(tile)),aa=clamp(fwidth(row),.027,.51);
 vec2 cell=fract(tile)-.5;
 float squiggle=cell.y-(.23*sin(3.75*cell.x+rag*6.28)+.034*sin(17.*cell.x+slope*6.))*.42;
 float depth=abs(squiggle)+pow(2.*abs(cell.x),3.)*.31+.092*(.5-fine);
 float thickness=.22+.22*slope;
 float wet=(1.-smoothstep(thickness-aa*.5,thickness+aa*.5,depth))*(1.-smoothstep(.22,.50,aa));
 float rimLight=1.-smoothstep(.012,.07+aa*.4,abs(squiggle-thickness*.61));
 float variation=rag*.48+slope*.52;
 vec3 cool=mix(vec3(.017,.086,.251),vec3(.114,.46,.68),variation);
 cool+=vec3(.12,.19,.191)*rimLight+.16*(ink-.32);
 col=mix(col,cool,wet*(.31+.3*fine));
 // The crossing light tracks break into spatula marks, like the paint below
 // the line of gaslights in the original canvas.
 float glintStrip=clamp(.07+.15*glint+.58*wet+.14*rimLight*wet+.24*glint*glint,0.,1.);
 vec3 maize=mix(vec3(.85,.45,.093),vec3(1.,.934,.37),variation);
 maize+=vec3(.08,.08,.27)*(glint*.5+rimLight*.7);
 col=mix(col,maize,light*mix(glintStrip,.16+.71*glint,smoothstep(11.,29.,d)));
 col+=vec3(.11,.22,.26)*smoothstep(.73,.97,f)*(.39+.58*j);
 float bank=abs(x);
 float wisp=x+.16*roll+.071*f;
 // Gaslight on the quays and the broken reflections of the brick piers.
 float bankLight=abs(bank-14.67+roll*.97+.45*sin(b*2.)-.48*j);
 float bankMask=1.-smoothstep(.12,1.62,bankLight);
 float ripple=sin(s*.515+.71+roll*.4)*.49+.5;
 float street=bankMask*smoothstep(.1,.97,ripple)*smoothstep(.04,.59,glint);
 // Lamps at 12.2 m intervals cast broken reflections towards the viewer.
 float lampSpacing=abs(mod(s+.34*roll+.43*(rag-.5)+6.1,12.2)-6.1);
 float bandLamp=(1.-smoothstep(.21,1.36,lampSpacing))*smoothstep(8.7,15.,bank);
 col=mix(col,maize,bandLamp*(.27+.47*wet+.26*glint));
 float shade=${crossings.map(s=>'abs(s-'+s.toFixed(1)+')').reduce((a,b)=>'min('+a+','+b+')')};
 col*=1.-smoothstep(15.4,17.6,bank)*.51-(1.-smoothstep(1.6,4.51,shade))*.28;
 col=mix(col,vec3(1.,.848,.38),street*.81);
 float pier=abs(abs(mod(wisp+4.,8.)-4.));
 float reflected=(1.-smoothstep(.03,.79,pier+.19*dab))*(1.-smoothstep(2.,12.,shade))*.82;
 col+=vec3(.75,.57,.261)*reflected*glint;
 // Harvested gold runs ahead of the board and curls out into concentric ripples.
 if(catchLight.z<.83&&d<13.) {
  float age=catchLight.z;
  vec2 radial=vec2(x-catchLight.x,s-catchLight.y-11.8*age);
  float radius=length(radial*vec2(.95,.66))-.12*roll;
  float gap=radius-age*6.38;
  float leading=1.-smoothstep(.04,.34+.16*glint,abs(gap));
  float echo=1.-smoothstep(.014,.18,abs(gap+.73));
  float force=smoothstep(.0,.091,age)*(1.-smoothstep(.28,.82,age));
  col=mix(col,vec3(1.,.942,.53),force*(leading+echo*.61)*(.46+.54*max(wet,glint)));
 }
 if(d<2.5) {
  // The wake follows recorded board positions through turns and jumps.
  float p=clamp(-d*.5,0.,2.999);
  vec2 w=p<1.?mix(wake0,wake1,p):p<2.?mix(wake1,wake2,p-1.):mix(wake2,wake3,p-2.);
  float lateral=x-w.x,offset=abs(lateral);
  float torn=roll*.18+.24*(fine-.5)+.08*(j-.5);
  float carve=clamp(-turn*sign(lateral),0.,1.);
  float v=offset-(-d*.39+.51+.56*carve)+torn;
  float foam=(1.-smoothstep(.015,.32-d*.064+.11*carve,abs(v)))*(.63+.35*j);
  float plume=(1.-smoothstep(.0,.37,abs(v+.57+torn)))*(.19+.46*glint);
  float bristle=1.-smoothstep(.012,.11+.18*carve,abs(abs(v-.52+.20*torn)-.15));
  float falloff=1.-smoothstep(2.4,5.96,-d);
  float churn=(1.-smoothstep(.18,.76-d*.31,offset+torn))*max(0.,f)*.27;
  float rim=max(foam,plume)+churn+bristle*(.4+.4*wet);
  col=mix(col,vec3(.699,.958,1.),clamp(rim*falloff*w.y*smoothstep(-.82,.48,-d),0.,1.));
  col+=vec3(.075,.18,.21)*w.y*(1.-smoothstep(.16,1.76,abs(v-.36)))*smoothstep(.12,.85,-d);
  float shade=length(vec2(lateral,d*.56));
  col*=1.-.38*(1.-smoothstep(.19,.79,shade))*w.y;
  float splashDist=length((coord-splash.xy)*vec2(.83,1.))+torn;
  float ring=splashDist-splash.z*5.6;
  float surge=max(1.-smoothstep(.0,.28,abs(ring)),.59*(1.-smoothstep(.04,.16,abs(ring+.56))));
  col=mix(col,vec3(.718,.944,1.),surge*(1.-smoothstep(.17,.81,splash.z))*(.57+.43*j));
 }
 col=mix(col,vec3(.06,.22,.33),smoothstep(48.,153.,d)*.78);
 gl_FragColor=vec4(col,1.);
 }`}));
 river.frustumCulled=false;
 // A carved skiff and its little lantern, repeated along both quays.
 let boat=new T.Group(),p=[],I=[],C=[];
 for(let j=0;j<=14;j++){
 let u=j/14,f=sin(u*pi)**.68,z=6.48*(u-.5);
 for(let [k,y,col] of [[-1,1,'#b97436'],[-1,.89,'#326176'],[-.62,.01,'#183345'],[.62,.01,'#142537'],[1,.89,'#234156'],[1,1,'#ad6528']]){
 let a=p.length/3;p.push(k*(f*1.21+.016),y+.44*(1.-f),z);let h=new T.Color(col);C.push(h.r,h.g,h.b);
 if(j&&a%6)I.push(a-7,a-6,a,a-7,a,a-1)
 }}
 let g=new T.BufferGeometry();attr(g,'position',p,3);attr(g,'color',C,3);g.setIndex(I);mesh(boat,g,basic(0xffffff,{side:T.DoubleSide,vertexColors:true}));
 for(let j=-1;j<=1;j++)box(boat,'#9b6a3d',0,.715,1.54*j,2.01-abs(j)*.32,.16,.42);
 drum(boat,'#6b4d30',0,3.24,-.44,.07,.115,6.44);
 let sail=new T.BufferGeometry();attr(sail,'position',[0,1.64,-.36,.38,1.61,1.4,0,6.23,-.36,.55,3.59,.66,.03,1.29,2.76],3);
 sail.setIndex([0,1,3,0,3,2,1,4,3]);mesh(boat,sail,basic('#929c9d',{side:T.DoubleSide}));
 cable(boat,'#ceb578',[[0,6.25,-.46],[0,3.4,-1.75],[0,1.32,-3.17]],.018);
 ball(boat,chalkWhite,0,1.42,2.6,.143,.24,.143);tintSprite(boat,0,1.42,2.6,2.38,bulb);
 const boats=[];
 for(let i=0;12+31*i<world.spec.length+94;i++){
 let s=12+31*i,x=(i%2?1:-1)*r(11.28,14.41);
 for(const bridge of crossings)if(abs(s-bridge)<6.9)s=bridge+(s>bridge?7.1:-7.1);
 let q=add(stage,boat.clone(),x,0,-s);q.rotation.y=(i%2?-1:1)*r(.36,1.36);q.scale.setScalar(r(.74,1.09));boats.push({q,s,x})
 }
 // Low bridges frame the approach to the end of each reach.
 let bridges=[];
 for(let s of crossings){
 let b=group(stage,0,0,-s),bld=stonework(b);
 bld.prism(0,6.27,0,46,.71,4.38,'#304358',2);
 bld.prism(0,6.91,0,46,.119,4.71,'#677889');
 for(let j=-5;j<=5;j++){
  const x=j*4;
  bld.prism(x,6.97,1.92,.24,.98,.25,'#2d4551');
  if(j%2===0){bld.lamp(x,6.95,1.92,1.96);tintSprite(b,x,9.15,2.12,3.87,bulb)}
  else bld.prism(x,7.909,1.92,.37,.115,.32,'#b2906a');
  if(j<5)for(let a=1;a<9;a++)bld.prism(x+a*.444,6.98,1.96,.056,.83,.054,'#141f2e')
 }
 bld.prism(0,7.81,1.92,44,.134,.17,'#735735');bld.prism(0,7.93,1.92,44,.049,.17,'#cea366');
 for(let sign of [-1,1]){
   bld.prism(sign*15.36,-1.2,0,8.92,7.68,4.38,'#263c56',2);
   bld.prism(sign*11.63,-1.2,0,2.09,2.43,5.3,'#304157',2);
   bld.prism(sign*11.63,1.08,0,2.21,.28,5.45,'#4b5e71',2)
 }
 for(let j=0;j<39;j++){
   let a=pi*j/39,e=pi*(j+1)/39;
   function arch(angle,offset,z){return [(10.91+offset)*cos(angle),.29+(5.58+offset)*sin(angle),z]}
   let x=arch(a,0,2.2),y=arch(e,0,2.2);
   bld.face([x,y,[y[0],6.55,2.2],[x[0],6.55,2.2]],'#364961',.81,2);
   bld.face([x,y,arch(e,0,-2.18),arch(a,0,-2.18)],'#152539');
   let outer=j===19?.91:.62;
   bld.face([arch(a+.001,-.041,2.26),arch(e-.001,-.041,2.26),arch(e-.001,outer,2.26),arch(a+.001,outer,2.26)],choice(['#536379','#6c7181','#475a71','#42526d']));
   bld.face([arch(a,outer,2.272),arch(e,outer,2.272),arch(e,outer+.079,2.272),arch(a,outer+.079,2.272)],'#8d7562')
 }
 bld.finish();bridges.push({b,s})}
 for(let s of [81,246,391,625,805,1011,1157,1332]){
  let x=world.spec.route(s),o=group(stage,x,0,-s);
  for(let j=-2;j<=2;j++){
   let b=group(o,j*1.11,.39,0);
   drum(b,'#af3923',0,0,0,.24,.29,.65);drum(b,chalkWhite,0,.07,0,.268,.268,.13);ball(b,'#ef6533',0,.339,0,.24,.199,.24);
   tintSprite(b,0,.48,.09,1.72,glowOf(0xff6e3d,.66))
  }
  box(o,'#c7884e',0,.45,0,4.51,.089,.09);
  world.hazards.push({s,x,o,passed:false,down:false})
 }
 const board=group(stage);
 let surf=(w,y,h,m)=>{let a=ball(board,m,0,y,0,w,h,1.56);a.rotation.y=.02};
 surf(.577,-.081,.119,'#783f24');surf(.586,-.014,.082,'#ffb443');surf(.53,.015,.091,'#144469');
 box(board,'#e6a949',0,.093,0,.112,.018,2.41);for(let d of [-1,1])ball(board,chalkWhite,d*.22,.067,.75,.036,.019,.45);
 // Keep distance-indexed contact samples, so a sharp turn leaves a bent wake.
 const trail=[];let wasFlying=false,lastCatch=-100,lastPaint=0;
 // A narrow brush for each filament of the wake, swept up into the air
 // on the outside of a turn. The bow lifts clear when leaving the water.
 const fan=courseStrokes(),frost=['#3297ad','#7bdeeb','#fffbe7','#269bb8','#c2fff1'];
 for(let j=0;j<36;j++){
  const side=j%2?1:-1,k=floor(j/2),length=1.16+2.34*((k*.6227)%1);
  for(let [width,off,z,c] of [[.047,0,0,frost[k%5]],[.014,.026,.01,k%2?'#fff4c1':'#deffff']]){
   fan.line(16,(p,e)=>{
     let w=pow(max(0,sin(pi*p)),.64)*(width*e+off);
     return [side*(.41+.071*(k%5)+p*(.32+1.31*((k*.43573)%1))+w),
       z+sin(pi*p)*(.2+.68*((k*.817)%1))+.13*(k%4)*p,.087*k-.64+p*length]
   },c)
  }
 }
 const foamStrength=uniform(0);
 const wakeMesh=mesh(stage,fan.make(),new T.ShaderMaterial({uniforms:{...U,...runnel,foamStrength},side:T.DoubleSide,depthWrite:false,transparent:true,
  vertexShader:`attribute vec3 color;
  varying vec4 pigment;
  uniform vec2 wake0,wake1,wake2;
  uniform float time,dist,turn,foamStrength;
  uniform vec3 splash;
  void main(){
   vec3 p=position;
   float u=clamp(.5*p.z,0.,1.99);
   vec2 where=u<1.?mix(wake0,wake1,u):mix(wake1,wake2,u-1.);
   float bank=clamp(-turn*sign(position.x),0.,1.);
   float wave=sin(3.7*p.z+2.3*p.x-time*9.);
   float surge=(1.-smoothstep(.02,.49,splash.z));
   p.x=where.x+p.x*(1.+bank*.47+surge*.52);
   p.y=.17+(.59+.22*wave+.89*bank+surge*.92)*p.y+.082*sin(.84*(dist-p.z)+.43*p.x-time*2.4);
   p.z-=dist;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   pigment=vec4(color,foamStrength*where.y*clamp(.62+.29*wave+.18*bank+.16*surge,.1,1.));
  }`,
  fragmentShader:`varying vec4 pigment;void main(){
   gl_FragColor=pigment;
   #include <colorspace_fragment>
  }`
 }));
 wakeMesh.frustumCulled=false;
 const foam=[],bubbles=new T.InstancedMesh(fleckGeo,basic(0xffffff),122),stamp=new T.Object3D();
 bubbles.frustumCulled=false;stage.add(bubbles);
 for(let i=0;i<122;i++){
  bubbles.setColorAt(i,new T.Color(i%3?'#fffbe2':'#7be0ff'));foam.push({f:rand(),t:r(-1,1),k:r(.4,1.2)})
 }
 function wake(q){
  if(!q.s||trail.length&&q.s<trail[0].s){
   trail.length=0;wasFlying=false;splash.z=-99;lastPaint=0;lastCatch=-100
  }
  if(q.paint>lastPaint){lastCatch=clock;runnel.catchLight.value.set(q.x,q.s+1.35,0)}
  lastPaint=q.paint;runnel.catchLight.value.z=clock-lastCatch;
  runnel.turn.value=clamp(q.vx*.122,-1,1);
  foamStrength.value=clamp(q.speed/13);
  wakeMesh.visible=q.speed>1&&q.y<2.51;
  if(wasFlying&&!q.air)splash.set(q.x,q.s,clock);
  wasFlying=q.air;
  runnel.splash.value.set(splash.x,splash.y,clock-splash.z);
  if(!trail.length||q.s-trail[0].s>.13)trail.unshift({s:q.s,x:q.x,y:q.air?0:1});
  if(trail.length>65)trail.pop();
  for(let j=0,k=0;j<4;j++){
   let s=q.s-j*2;
   while(k<trail.length-1&&trail[k].s>s)k++;
   let lo=trail[k],hi=trail[max(0,k-1)],a=clamp((s-lo.s)/max(.01,hi.s-lo.s));
   history[j].set(mix(lo.x,hi.x,a),mix(lo.y,hi.y,a))
  }
 }
 world.animate=q=>{
  let d0=q.s;wake(q);
  for(let {s,x,q:m} of boats){m.visible=abs(s-d0-47)<64;if(m.visible){m.position.y=waterY(x,s,clock)-.2;m.rotation.z=.054*sin(clock*1.72+s)}}
  for(let {b,s} of bridges)b.visible=s-d0<151&&s-d0>-7;
  for(let a of world.hazards){a.o.visible=abs(a.s-d0-38)<47;a.o.position.y=waterY(a.x,a.s,clock)-(a.down?1.69:0)}
  let y=waterY(q.x,d0,clock);
  set(board,q.x,q.y-.042,-d0);board.rotation.set(-.02+.027*cos(clock*5)-q.vy*.011,-.3-q.vx*.036,-q.vx*.024);
  if(q.walk)board.rotation.y+=q.facing;
  let n=0,activity=clamp(q.speed/20),age=runnel.splash.value.z;
  function flake(x,y,s,k,f,angle){
   stamp.position.set(x,y,-s);stamp.scale.set(.028*k,.041*k,.193*k*(1.-f*.66));
   stamp.rotation.set(.63*(1-2*f),angle,.71);stamp.updateMatrix();bubbles.setMatrixAt(n++,stamp.matrix)
  }
  for(let i=0;i<foam.length;i++){
   let {f,t,k}=foam[i],sign=t>0?1:-1;
   if(i>86){
    const h=age*1.88+f*.12;
    if(h>1.||h<0.)continue;
    const a=f*2*pi,r=h*(k*2.4+1.38);
    flake(splash.x+cos(a)*r,y+.09+sin(h*pi)*k*1.69,splash.y+sin(a)*r+age*4.6,k,h,a)
   }else{
    let h=(f+clock*1.83)%1;
    if(h>.13+activity||q.air&&h<.61||q.y>1.02)continue;
    let carve=max(0,-runnel.turn.value*sign);
    let x=mix(history[0].x,history[2].x,h)+sign*(.49+(1.73+carve*.84)*h*abs(t));
    flake(x,y+.076+sin(h*pi)*k*(.38+.68*activity+carve*.74),d0-(4.2*h-.29),k,h,sign*.56)
   }
  }
  bubbles.count=n;bubbles.instanceMatrix.needsUpdate=true;
 }
}


function whirlpool(stage,x,y,s,i){
 const o=group(stage,x,y,-s),p=[],c=[],id=[];
 const colors=['#ceeef3','#84cddd','#f0e9b4','#388fc3','#4bb6f2','#71a3d3','#ffdb6c','#225c9d'];
 for(let j=0;j<60;j++){
  let twist=j*.61,h=r(1.85,4.26),width=r(.038,.182),a0=r(0,tau),length=r(.97,4.31);
  let col=new T.Color(choice(colors));
  for(let k=0;k<=30;k++){
   let t=k/30,a=a0+t*length,rad=2.12+h*(t**1.7),z=-t*7.9+sin(a+twist)*.4,idx=p.length/3;
   for(let sign of [-1,1]){
    let l=rad+sign*width*sin(pi*t);
    p.push(l*cos(a),l*sin(a),z);let tint=sign===1?.78:1.25;c.push(col.r*tint,col.g*tint,col.b*tint)
   }
   if(k)id.push(idx-2,idx-1,idx,idx-1,idx,idx+1)
  }
 }
 let geom=new T.BufferGeometry();attr(geom,'position',p,3);attr(geom,'color',c,3);geom.setIndex(id);mesh(o,geom,basic(0xffffff,{vertexColors:true,side:T.DoubleSide}));
 for(let j=0;j<3;j++){
  let loop=mesh(o,new T.TorusGeometry(2.24+.131*j,.052-j*.009,6,57),j===1?golden:chalkWhite,0,0,-j*.7);
  loop.rotation.x=.057*j
 }
 for(let j=0;j<7;j++)tintSprite(o,cos(j*tau/7)*2.24,sin(j*tau/7)*2.24,.06,.98,iconStar);
 return o
}
function buildStars(world){
 const {stage}=world;
 // Winding trails made from many parallel strokes with independent depth and velocity.
 const P=[],I=[],C=[],UV=[];
 for(let i=0;i<1130;i++){
 let arc=i<174?0:i%2?-1:1,inner=arc===0;
 let angle=r(0,tau),spread=inner?r(.44,1.54):r(3.91,13.4),h=r(0,135),l=inner?r(1.27,4.6):r(2.15,11.62);
 const color=new T.Color(choice(inner?['#ffdf85','#f8f8c6','#ffe750','#faffde']:['#4282c0','#6eabdd','#a6d6e2','#e5e9b5','#1f5490','#316aad','#85c6ed']));
 let wid=inner?r(.021,.067):r(.024,.295);
 for(let k=0;k<=9;k++){
 let f=k/9,n=P.length/3;
 for(let side of [-1,1]){P.push(h,l*f,arc);UV.push(angle,spread,side*wid*sin(f*pi)*(.86+.18*sin(angle*7+f*14)));C.push(color.r,color.g,color.b)}
 if(k)I.push(n-2,n-1,n,n,n-1,n+1)
 }}
 let g=new T.BufferGeometry();attr(g,'position',P,3);attr(g,'color',C,3);attr(g,'brush',UV,3);g.setIndex(I);
 const stars=mesh(stage,g,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...U,daub:uniform(fieldKit.paint)},vertexShader:`
 attribute vec3 brush;attribute vec3 color;varying vec2 flowUV;uniform float dist,time;varying float alpha;varying vec3 shade;
 void main(){
 float layer=position.z,angle=brush.x,rad=brush.y;
 float d=mod(position.x-dist+time*(layer==0.?2.8:4.5),135.)-14.+position.y;
 float s=dist+d,x=3.86*sin(s*.039)+.94*sin(s*.081),y=12.7+sin(s*.036)*2.85+sin(s*.014)*1.2;
 float a=s*.107+angle*.225+time*.325;
 if(layer==0.){x+=rad*cos(angle)+brush.z;y+=-.42+.24*rad*sin(angle+.46*s+time)+brush.z;}
 else {
 x+=layer*(10.9+.32*rad+rad*.59*cos(a)+brush.z*cos(a)+1.48*sin(s*.105+.2*angle));
 y+=-.24*rad+rad*.43*sin(a)+brush.z+.82*cos(angle);
 }
 flowUV=vec2(.022*s+.72*angle,.47*brush.z+.24*rad-.014*position.y);
 float rnd=.577+.322*sin(angle*3.8);
 alpha=smoothstep(-5.,3.,d)*(1.-smoothstep(51.,112.,d))*rnd;
 shade=pow(color,vec3(.4545));gl_Position=projectionMatrix*viewMatrix*vec4(x,y,-s,1.);
 }`,fragmentShader:`varying vec3 shade;varying float alpha;varying vec2 flowUV;uniform sampler2D daub;
 void main(){
  float n=texture2D(daub,flowUV).r;
  gl_FragColor=vec4(shade*(.66+.73*n),alpha*smoothstep(.12,.49,n));
 }`}));
 stars.frustumCulled=false;
 const hills=mesh(stage,new T.PlaneGeometry(420,244,176,120),new T.ShaderMaterial({uniforms:{...U,grainTex:uniform(fieldKit.paint),mountain:uniform(world.atlas)},vertexShader:`
 uniform float dist;varying vec3 f;
 void main(){float x=position.x,s=floor(dist)+position.y+84.;
 float a=abs(x),b=.59*sin(s*.17+x*.23)+.57*sin(s*.08+x*.11);
 float h=-1.14-b+smoothstep(13.,45.,a)*(5.4+3.21*sin(x*.12+s*.056));
 h+=smoothstep(43.,77.,a)*(5.5+2.37*sin(s*.073+x*.27)+3.12*sin(x*.089-s*.08));
 f=vec3(x,s,h);gl_Position=projectionMatrix*viewMatrix*vec4(x,h,-s,1.);}
 `,fragmentShader:`
 varying vec3 f;uniform float dist;uniform sampler2D grainTex,mountain;
 void main(){
 float d=f.y-dist;
 vec2 p=f.xy;
 float contour=f.z*.46+.42*sin(p.y*.49+p.x*.27);
 float bands=sin(f.z*2.2+p.x*.21+contour);
 vec2 uv=vec2(p.x*.041,(p.y+contour)*.076);
 float pigment=texture2D(grainTex,uv).r;
 float detail=texture2D(grainTex,uv*vec2(3.1,2.2)+.064*pigment).r;
 vec3 farpaint=texture2D(mountain,vec2(.61+.27*sin(.041*p.x+.021*p.y),.323+.039*sin(.13*p.y+.22*contour))).rgb;
 vec3 hue=mix(vec3(.038,.081,.198),vec3(.149,.331,.443),clamp(.44+.17*bands+.89*(pigment-.49)+.37*(detail-.54),0.,1.));
 hue=mix(hue,farpaint*vec3(.63,.74,.85),.22);
 float seam=abs(abs(p.x)-.55*sin(p.y*.19)-.19*sin(p.y*.53));
 hue+=vec3(.177,.172,.123)*(1.-smoothstep(.66,1.61,seam))*(.46+pigment);
 float haze=smoothstep(57.,156.,d);
 gl_FragColor=vec4(mix(hue,vec3(.19,.337,.51)+vec3(.032,.051,.075)*bands,haze),1.);
 }`}));
 hills.frustumCulled=false;
 const lanterns=[];
 for(let j=0;j*29+13<world.spec.length+98;j++){
  let s=j*29+13,x=(j%2?1:-1)*r(10.7,17),y=r(13.5,23.1),d=r(1.08,2.59);
  const o=group(stage,x,y,-s);ball(o,golden,0,0,0,d*.29,d*.29,d*.29);tintSprite(o,0,0,0,d*5.3,bulb);
  for(let k=0;k<9;k++){
   let a=mesh(o,new T.TorusGeometry(d*(.36+.083*k),d*r(.017,.055),5,28,r(3.1,5.9)),basic(choice(['#ffdf73','#ffc334','#ffee97','#87aabd','#f1f9d6'])),0,0,-k*.036);
   a.rotation.z=r(0,tau);a.scale.y=r(.82,1.09)
  }
  lanterns.push({o,s,y})
 }
 world.animate=q=>{
  for(let {o,y,s} of lanterns){
   let d=s-q.s;o.visible=d>-8&&d<98;
   if(o.visible){o.position.y=y+.65*sin(clock+s);o.rotation.z=clock*.26+s;o.scale.setScalar(1-smoothstep(65,97,d))}
  }
  for(let a of world.locks)a.obj.rotation.z=clock*.86
 }
}


// A letter's-eye view of the 1888 bedroom. One room, not a tiled corridor.
// Flight, path markings, camera and pickup volumes share the same Frenet frame.
const room=(()=>{
 const goal=9,route=s=>2.65*sin(.075*s)+.83*sin(.156*s);
 // One continuous path: chair, writing desk, window, portraits, floor, coverlet.
 const points=[
  [-10,-13],[-12,-29],[-23,-48],[-37,-61],[-52,-68],[-55,-85],
  [-54,-112],[-51,-134],[-43,-143],[-24,-147],[-9,-162],[9,-168],
  [34,-167],[55,-157],[61,-127],[58,-90],[43,-58],[24,-28],
  [-8,-6],[-42,-5],[-54,-15],[-49,-32],[-27,-43],[3,-58],
  [17,-87],[6,-112],[-18,-114],[-39,-99],[-28,-78],[-1,-78],
  [27,-85],[44,-101],[41,-132]
 ];
 const spline=new T.CatmullRomCurve3(points.map(([x,z])=>new V(x,0,z)));
 spline.arcLengthDivisions=points.length*100;
 const end=floor(spline.getLength()),mailStops=[132,492,end-37];
 // Heights are independent of horizontal speed. The same arc-length scale
 // drives the paper, the pickups and the player's position through bends.
 const spans=[
  [33,65,0,20,4.8,'跃上藤椅'],[82,122,20,34,6.8,'飞向书桌'],
  [157,222,34,68,7,'迎着窗边的风'],[260,332,68,54,8,'从画框旁飞过'],
  [363,467,54,0,7,'掠过床尾'],[507,603,0,64,6,'乘风飞向绿窗'],
  [638,692,64,51,8,'绕过藤椅'],[714,end-55,51,26,6,'落在红被上']
 ];
 const bridges=[[33,65],[82,122],[157,467],[507,end-55]];
 const frames=Array.from({length:end*4+1},(_,i)=>{
  let t=(i*.25)/spline.getLength(),p=spline.getPointAt(t),d=spline.getTangentAt(t);
  return [p.x,p.z,-d.z,d.x];
 });
 function frameAt(s,x=0,y=0){
  let v=clamp(4*s,0,end*4-.0001),j=floor(v),a=frames[j],b=frames[j+1],t=v-j;
  let rx=mix(a[2],b[2],t),rz=mix(a[3],b[3],t);
  return new V(mix(a[0],b[0],t)+x*rx,y,mix(a[1],b[1],t)+x*rz)
 }
 function yaw(s){let a=frameAt(s-1.25),b=frameAt(s+1.25);return Math.atan2(a.x-b.x,a.z-b.z)}
 const duvet=(x,z)=>26+.38*cos(.34*x+.4*sin(.49*z))+.39*sin(.43*z-x*.087)+.23*sin(.67*x+.22*z)+.16*cos(.18*x-.89*z);
 function bedY(s,x){
  let p=frameAt(s,x);return duvet(p.x,p.z)
 }
 function pathY(s,x){
  for(let [a,b,l,h] of spans){
   if(s<a)return l;
   if(s<=b)return ease(l,h===26?bedY(s,x):h,(s-a)/(b-a))
  }
  return bedY(s,x)
 }
 function flightAt(s){for(let i=0;i<spans.length;i++)if(s>=spans[i][0]&&s<spans[i][1])return i;return -1}
 function arc(s){let n=flightAt(s);if(n<0)return 0;let [a,b,,,h]=spans[n],u=(s-a)/(b-a);return 4*u*(1-u)*h}
 function pos(s,x=route(s),dy=0){return frameAt(s,x,pathY(s,x)+dy)}
 let stage,shade,finish,streaks,paper,dust,roomSeed=18389;
 const letters=[],hurdles=[],pads=[],sparks=[];
 const rng=()=>{roomSeed=(Math.imul(roomSeed,1664525)+1013904223)>>>0;return roomSeed/4294967296};
 const R=(a,b)=>mix(a,b,rng()),pick=arr=>arr[floor(rng()*arr.length)];
 const vec=(...v)=>new V(...v);
 // The painted furniture is a custom, unlit mesh. Cast a cone from the
 // camera onto its actual surfaces, including the quilt and folded paper.
 const lamp={roomRay:uniform(vec(0,0,-1)),roomSlope:uniform(.24)};
 const hand=new T.Vector2(),beamAim=new T.Vector2();
 let unattended=10;
 function pointLamp(e){
  if(chapter!==3||phase!=='run'||!e.isPrimary||e.target.closest('button,nav,#overlay'))return;
  hand.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);
  unattended=0
 }
 function releaseLamp(){unattended=10}
 function aimLamp(dt,s,g){
  cam.updateMatrixWorld();
  const next=min(end,s+7),ahead=pos(next,route(next),.88+arc(next)).project(cam);
  const x=clamp(ahead.x,-.32,.32)*g;
  const y=mix(.14,clamp(ahead.y,-.3,.13),g);
  const guiding=phase==='run'&&unattended<2.8;
  unattended+=dt;
  const rate=guiding?23:4.7;
  beamAim.x=approach(beamAim.x,guiding?hand.x:x,rate,dt);
  beamAim.y=approach(beamAim.y,guiding?hand.y:y,rate,dt);
  const ray=lamp.roomRay.value;
  ray.set(beamAim.x,beamAim.y,.5).unproject(cam).sub(cam.position).normalize();
  // Keep the lit area legible in portrait and during the camera dolly.
  lamp.roomSlope.value=mix(.53,.42,g)*min(cam.aspect,1)/cam.projectionMatrix.elements[5]
 }
 const roomLightGL=`
  uniform vec3 roomRay;
  uniform float roomSlope;
  vec3 litPigment(vec3 paint,vec3 point,float bristles){
   vec3 surface=point-cameraPosition;
   float distanceAlong=max(.01,dot(surface,roomRay));
   vec3 normal=cross(dFdx(surface),dFdy(surface));
   normal*=inversesqrt(max(1.e-16,dot(normal,normal)));
   float incidence=abs(dot(normal,roomRay));
   float radius=length(surface-distanceAlong*roomRay)/(.075+roomSlope*distanceAlong);
   float t=max(.0,radius+.065*bristles);
   float core=1.-smoothstep(.03,.73,t);
   float lens=1.-smoothstep(.59,1.10,t);
   float spill=1.-smoothstep(.61,1.89,t);
   float light=(.31*core+.52*lens+.17*spill)*(.74+.26*incidence);
   light*=1.-.26*smoothstep(12.,193.,distanceAlong);
   vec3 pigment=paint*vec3(.59,.659,.79);
   pigment+=light*(paint*vec3(.625,.43,.155)+vec3(.13,.083,.023)*(1.+.42*bristles));
   vec3 highlights=max(pigment-.83,vec3(0.));
   return pigment-highlights*highlights/(highlights+.17);
  }`;
 function canvasPigment(){
  let tex=canvasTex(768,768,(g,n)=>{
   g.fillStyle='#808080';g.fillRect(0,0,n,n);g.lineCap='round';
   for(let pass=0;pass<3;pass++)for(let j=0;j<(pass===1?2800:1300);j++){
    let x=R(0,n),y=R(0,n),a=R(.61,1.58)*[24,5.1,1.4][pass],h=R(44,221)*[1.2,.68,.76][pass],dx=R(-5,5),dr=R(-6,6);
    let v=floor(R(25,228)),b=floor(R(12,241)),k=floor(R(21,220));
    for(let xx of x<40?[x,x+n]:x>n-40?[x,x-n]:[x])for(let yy of y+h>n?[y,y-n]:[y]){
     g.beginPath();g.moveTo(xx,yy);g.bezierCurveTo(xx+dr,yy+.35*h,xx+dx,yy+.57*h,xx+dx,yy+h);
     g.strokeStyle='rgb('+v+','+b+','+k+')';g.globalAlpha=R(.32,.79);g.lineWidth=a;g.stroke();
     if(pass!==1)continue;
     for(let side of [-1,1]){
      let f=side*a*.43;
      g.beginPath();g.moveTo(xx+f,yy+h*.04);g.bezierCurveTo(xx+dr+f,yy+h*.35,xx+dx+f,yy+.58*h,xx+dx+f,yy+h*.97);
      g.strokeStyle=side>0?'#352189':'#ffce98';g.globalAlpha=.35;g.lineWidth=.9;g.stroke()
     }
    }
   }
  });tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.NoColorSpace;tex.anisotropy=2;return tex;
 }
 // Face-local bristle grain, irregular dark contour lines and blue underpainting.
 function painter(parent){
  const P=[],C=[],U0=[],B=[],I=[],pal={};
  function paint(col){
   if(!pal[col]){const c=new T.Color(col).convertLinearToSRGB();pal[col]=[c.r,c.g,c.b]}
   return pal[col]
  }
  function point(pt,col,k,u,v,a=4,b=4){
   P.push(pt.x,pt.y,pt.z);let c=paint(col);C.push(k*c[0],k*c[1],k*c[2]);U0.push(u,v);B.push(a,b)
  }
  function quad(a,b,c,d,col,k=1,stroke=0,swap=false){
   let i=P.length/3,w=max(.08,b.distanceTo(a)),h=max(.08,d.distanceTo(a));
   if(w>h!==swap){let o=d;d=b;b=o;let t=w;w=h;h=t}
   let u=R(0,40),v=R(0,40),l=stroke?.078/stroke:1;
   function p(t,x,y){point(t,col,k,u+x,v+y,stroke?(x-.5*w)*l:0,stroke?(y-.5*h)*l:0)}
   p(a,0,0);p(b,w,0);p(c,w,h);p(d,0,h);
   if(stroke)for(let j=0;j<4;j++)E.push(.5*w*l,.5*h*l);else for(let j=0;j<4;j++)E.push(6,6);
   I.push(i,i+1,i+2,i,i+2,i+3)
  }
  const E=[];
  function board(x,y,z,w,h,d,col,angle=0,ink=.115,tilt=0){
   let p=[];
   for(let i=0;i<8;i++){
    let u=(i&1?.5:-.5)*w,v=(i&2?.5:-.5)*h,t=(i&4?.5:-.5)*d;
    let dx=cos(tilt)*u-sin(tilt)*v;
    p.push(vec(x+dx*cos(angle)+t*sin(angle),y+sin(tilt)*u+v*cos(tilt),z+t*cos(angle)-dx*sin(angle)))
   }
   for(let [a,b,c,d,k] of [[4,5,7,6,1],[1,0,2,3,.88],[5,1,3,7,.85],[0,4,6,2,1],[2,3,7,6,1.1],[0,1,5,4,.62]])
    quad(p[a],p[b],p[c],p[d],col,k,ink)
  }
  function fabric(n,m,pt,col,w,h,lamp=()=>1){
   let t=P.length/3;
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    let u=i/n,v=j/m,a=t+j*(n+1)+i,p=pt(u,v);point(p,col,lamp(u,v,p),u*w,h*v,0,0);E.push(7,7);
    if(i&&j)I.push(a-n-2,a-n-1,a,a-n-2,a,a-1)
   }
  }
  function segment(a,b,r1,r2,col,n=9){
   let v=b.clone().sub(a),h=v.length();v.normalize();let u=v.clone().cross(abs(v.y)>.88?vec(1,0,0):vec(0,1,0)).normalize(),w=v.clone().cross(u);
   let prevA,prevB;
   for(let j=0;j<=n;j++){
    let t=j/n*tau,q=u.clone().multiplyScalar(cos(t)).addScaledVector(w,sin(t)),c=a.clone().addScaledVector(q,r1),d=b.clone().addScaledVector(q,r2);
    let l=.88+q.y*.12+q.z*.125-q.x*.09;
    if(j){quad(prevA,c,d,prevB,col,l);quad(a,prevA,c,a,col,.86);quad(b,prevB,d,b,col,1.02)}
    prevA=c;prevB=d
   }
  }
  function tube(arr,th,col,n=7){for(let i=1;i<arr.length;i++)segment(arr[i-1],arr[i],th,th,col,n)}
  function turned(x,y,z,profile,n=24){
   let f=0,s=0;
   for(let [u,r,c] of profile){
    if(c)fabric(n,1,(a,b)=>vec(x+cos(a*tau)*mix(s,r,b),y+mix(f,u,b),z+sin(a*tau)*mix(s,r,b)),c,tau*max(s,r),abs(u-f)+abs(s-r),a=>.91+.18*sin(a*tau)-.14*cos(a*tau));
    f=u;s=r
   }
  }
  function bake(){
   let g=new T.BufferGeometry();attr(g,'position',P,3);attr(g,'tint',C,3);attr(g,'uv',U0,2);attr(g,'part',B,2);attr(g,'span',E,2);g.setIndex(I);
   let m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...lamp,daub:uniform(canvasPigment()),time:U.time},vertexShader:`
   attribute vec3 tint;attribute vec2 part,span;
   varying vec3 col,pt;varying vec2 uv1b,ed,sz;
   void main(){col=tint;pt=(modelMatrix*vec4(position,1.)).xyz;uv1b=uv;ed=part;sz=span;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,fragmentShader:`
   ${roomLightGL}
   uniform sampler2D daub;uniform float time;
   varying vec3 col,pt;varying vec2 uv1b,ed,sz;
   void main(){
    vec2 x=uv1b;
    float flow=sin(x.y*.85+sin(x.x*.73)+time*.27);
    vec2 u=(x+vec2(.066*flow+.02*sin(2.2*x.y),.047*sin(1.6*x.x)))/vec2(10.,12.);
    vec3 a=texture2D(daub,u).rgb-.5;
    vec3 b=texture2D(daub,vec2(u.x*3.02-a.g*.001,u.y*2.75)).rgb-.5;
    vec3 c=col*(1.+a.r*.62+b.r*.29)+vec3(.10,.023,-.135)*(a.g+b.b*.64);
    c+=vec3(.03,.075,.086)*a.b;
    vec2 w=sz-abs(ed);
    float d=min(w.x,w.y)+.014*sin(pt.z*4.2+pt.y*3.6+pt.x*2.27)+.043*a.r;
    float pix=clamp(fwidth(d)*.58,.004,.125);
    c=mix(c,vec3(.068,.092,.138)+.19*col,(1.-smoothstep(.055-pix,.078+pix,d))*.86);
    c+=vec3(.073,.053,.02)*smoothstep(.08,.119,d)*(1.-smoothstep(.13,.205,d));
    float wall=min(78.-abs(pt.x),188.+pt.z);
    float bounce=smoothstep(-1.,12.,min(pt.y,wall));
    c*=mix(vec3(.89,.89,.956),vec3(1.),bounce);
    float beam=1.-smoothstep(.05,.97,length(vec2((pt.x+.14*pt.z)/62.,(pt.z+137.)/106.)));
    c+=vec3(.068,.052,.013)*beam;
    if(pt.y<.13){
     float shade=1.-smoothstep(.53,1.19,length((pt.xz-vec2(44.,-101.))/vec2(45.,65.)));
     shade+=1.-smoothstep(.56,1.2,length((pt.xz-vec2(-53.,-141.))/vec2(34.,36.)));
     shade+=1.-smoothstep(.52,1.21,length((pt.xz-vec2(-54.,-71.))/vec2(22.,21.)));
     shade+=1.-smoothstep(.56,1.16,length((pt.xz-vec2(-8.,-166.))/vec2(18.,17.)));
     c*=vec3(1.)-vec3(.34,.27,.12)*min(1.,shade);
    }
    if(abs(pt.y-34.)<.03&&pt.x< -31.){
     float shade=1.-smoothstep(.4,1.,length((pt.xz-vec2(-60.,-158.))/vec2(14.,15.)));
     shade+=1.-smoothstep(.44,1.1,length((pt.xz-vec2(-64.,-130.))/vec2(7.,7.)));
     shade+=1.-smoothstep(.44,1.1,length((pt.xz-vec2(-39.,-161.))/vec2(10.,14.)));
     c*=vec3(1.)-vec3(.39,.29,.12)*min(1.,shade);
    }
    gl_FragColor=vec4(litPigment(c,pt,a.r+b.r*.36),1.);
   }`});mesh(parent,g,m)
  }
  return {quad,board,fabric,segment,tube,turned,bake}
 }

 const ink='#203449',sunny='#efb52e',straw='#dbbd56',umber='#936028',oak='#b05e27';
 function buildHouse(b){
  let {board:B,turned:L,fabric:F,segment:S,tube:H}=b;
  B(0,-1.1,-79,164,1,240,'#51604a');
  for(let j=-15;j<15;j++){
   let x=5.2*j+2.6,z=-188;
   while(z<26){
    let d=R(43,105);B(x,-.36,z+d*.5,5.14,.72,d-.04,pick(['#be845e','#b97a50','#c88e64','#b8774e','#ba8560','#c9885e']),0,.115);
    for(let i of [-1,1])L(x+1.68*i,0,z+.82,[[0,.136],[.05,.102,'#674840']],9);
    z+=d
   }
  }
  B(0,59,-189,160,118,2,'#a5bfd1');
  B(0,118,-80,172,2,236,'#b5cccf');
  B(0,57,31,161,118,1,'#98b8c5');
  for(let j of [-1,1]){
   B(79*j,57,-79,2,120,224,j===1?'#d7d5be':'#a6c4d5');
   B(77*j,1.31,-79,2.2,2.6,224,'#5b7992');
   for(let z of [0,-190])B(77*j,50,z,1.25,111,1.2,'#5b7392');
   let z=j===1?-24:-59;
   B(77*j,45,z,1.8,90,46,'#7286a1');
   for(let sign of [-1,1])B(75*j,45,z+23*sign,2.5,91,3,'#9dbace');
   for(let i=0;i<3;i++){
    let y=[20,45,68][i],h=[30,13,28][i];
    B(75.9*j,y,z,1.4,h+.9,34,'#576c87');B(75.3*j,y,z,1.2,h,33,'#b1c1d3');
    B(75*j,y,z,1,h-3.2,29,'#91a6be')
   }
   S(vec(j*76,44,z-17),vec(j*73,44,z-17),1.1,1.43,'#d49b3b',12)
  }
  B(0,1.36,-187,158,2.8,2.1,'#61738c');
  // Double casement with the two sashes cracked in opposite directions.
  B(-18,72,-187.1,57,62,1.1,'#263839');B(-18,42,-185.6,57,2.4,4.6,'#cfdfb0');
  for(let j of [-1,1]){
   B(-18+j*13.7,72,-186,26,58,1.9,'#233c33');
   for(let i=0;i<3;i++){
    B(-18+j*13.7,53+i*18.7,-184.96,23.8,17,.6,i===1?'#d3d257':'#e3d057',0,.28);
    for(let k=0;k<6;k++)B(-18+j*13.7+R(-10,10),53+i*18.7,-184.47,.24,R(6,16),.45,'#f4e586',0,0)
   }
   for(let i of [-1,1])B(-18+j*13.7+i*12.5,72,-184,2,59,1.1,'#234528');
   for(let i=0;i<4;i++)B(-18+j*13.7,44+i*18.7,-183.9,25,1.1,1.5,'#384d36');
   B(-18+j*1.1,72,-182.5,1.15,58,2.2,'#182c2c')
  }
  // The framed pictures use the corresponding canvases in the original painting.
  const artTex=new T.Texture(roomPhoto);artTex.needsUpdate=true;
  const im=new T.ShaderMaterial({uniforms:{...lamp,print:uniform(artTex)},vertexShader:`
   varying vec2 st; varying vec3 pt;
   void main(){
    st=uv;pt=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,fragmentShader:`
   ${roomLightGL}
   varying vec2 st; varying vec3 pt; uniform sampler2D print;
   void main(){
    vec3 paint=texture2D(print,st).rgb;
    gl_FragColor=vec4(litPigment(paint,pt,paint.r-.5),1.);
   }`});
  function picture(x,y,z,w,h,rect,c,rot=0){
   let side=x>70;B(x,y,z,side?1:w,h,side?w:1,c,0,.23,side?0:rot);
   let g=new T.PlaneGeometry(w-1.2,h-1.22),uv=g.attributes.uv;
   for(let i=0;i<4;i++)uv.setXY(i,rect[i*2]/1280,1-rect[2*i+1]/1016);
   let o=mesh(stage,g,im,x-(side?.61:0),y,z+(side?0:.61));o.rotation.y=side?-pi*.5:0;o.rotateZ(rot)
  }
  picture(40,77,-186,33,22,[555,102,693,98,558,202,696,197],'#bd8c2f',.04);
  H([vec(29,87,-186),vec(39,97,-186),vec(51,87,-186)],.19,ink);
  picture(-58,69,-186,14,23,[211,111,278,113,211,222,277,222],ink);
  H([vec(-64,80,-186),vec(-59,91,-186),vec(-52,80,-186)],.21,ink);
  picture(76.9,85,-145,20,29,[809,24,873,0,829,142,901,113],oak);
  picture(76.9,85,-111,21,29,[945,0,1023,0,965,99,1051,72],oak);
  picture(76.9,56,-136,15,18,[853,168,907,152,882,272,934,258],'#dbc879');
  picture(76.9,56,-94,25,17,[956,168,1066,150,985,258,1105,246],'#dbc879');
  B(40,56,-186,65,2.8,1.8,'#ac712b');
  for(let i=0;i<4;i++){
   let x=15+15*i;
   S(vec(x,55,-186),vec(x,57,-182),1.27,1.07,'#8e6322');
   F(30,28,(u,v)=>vec(x+(u-.5)*(1.5+v*12)+1.6*sin(5*v),55-33*v+v*v*sin(15*u),-182+1.2*sin(17*u+v*2)-v+3*v*v),['#507294','#7a96a5','#1a3341','#cc922f'][i],11,34,(u,v)=>1+.25*sin(u*17+2*v))
  }
  F(20,16,(u,v)=>vec(-75+sin(u*13+v*.8)+v*v*3,73-v*58+u*v*6,-108+(u-.5)*(3+v*20)),'#e2d392',20,57,(u,v)=>.96+.19*sin(13*u+v*.8));
  function chair(x,z,a,front){
   const rot=front?pi/2:.44;
   function loc(u,y,v){return vec(x+(u*cos(rot)+v*sin(rot))*a,y*a,z+(v*cos(rot)-u*sin(rot))*a)}
   function bar(i,j,w,c=umber,f=w){S(loc(...i),loc(...j),w*a,f*a,c)}
   for(let j of [-1,1]){
    bar([12*j,0,12],[12*j,20,12],1.32,'#d59d22',1.57);
    bar([12*j,0,-12],[12*j,48,-14],1.36,'#e5ae2e',1.53);
    for(let y of [5,12])bar([12*j,y,-12],[12*j,y,12],.82,'#c1911b');
    bar([-12,9,12*j],[12,9,12*j],.88,'#cb991d');
   }
   for(let i of [26,34,43,46]){
    let y=loc(0,i,-13.4);B(y.x,y.y,y.z,24*a,(i===43?5:3)*a,1.8*a,sunny,rot,.23)
   }
   B(x,18.66*a,z,27*a,2.38*a,27*a,'#906423',rot);
   for(let j=0;j<4;j++){
    let c=j*pi/2;
    F(11,22,(u,v)=>{
     let l=13*u,k=(v-.5)*l*2;
     return loc(k*cos(c)+l*sin(c),19.95+.05*sin(v*34),l*cos(c)-k*sin(c))
    },['#ebc945','#d5ad35','#ccae42','#f3cf58'][j],13,24,(_,v)=>1+.062*sin(v*89))
   }
  }
  chair(-55,-72,1,true);chair(-8,-166,.81,false);
  // Dressing table and earthenware wash-set.
  B(-53,32.9,-144,44,2.2,57,oak,0,.18);
  B(-53,29,-144,40,6,51,'#944d25',0,.2);
  for(let x of [-71,-35])for(let z of [-168,-120]){
   S(vec(x,0,z),vec(x,33,z),1.26,2,'#a75121');L(x,1,z,[[0,1.35],[2,1.7,oak],[3,1.3,'#d08340']])
  }
  B(-53,29.48,-118.1,25,4.5,1,'#b26327');S(vec(-53,29,-118),vec(-53,29,-116),.73,.96,'#be8d33');
  const porcelain='#d5dace',snow='#e4f2e6',blue='#28558a';
  L(-60,34,-158,[[0,5],[1,6,blue],[2,8,porcelain],[5.8,11,porcelain],[6.55,11.3,blue],[7,11.4,snow],[7,10.8,snow],[6.65,10.5,blue],[4.2,9,'#a0b7c6'],[3.7,.01,'#95b6c5']]);
  L(-61,37.9,-158,[[0,4],[2,5.4,'#d7e4d3'],[3,5.6,blue],[3.5,5.65,porcelain],[4.1,5.7,blue],[6,6,snow],[10,4,porcelain],[11,3.2,blue],[14,3,'#bdd1d6'],[15,4,blue],[16,4.1,snow],[16,.01,'#466288']]);
  H([vec(-65,42,-158),vec(-69,42,-158),vec(-70,46,-158),vec(-69,50,-158),vec(-63,50,-158)],.71,porcelain);
  L(-65,34,-130,[[0,3.1],[.9,3.49,blue],[6.9,3.4,porcelain],[7.54,3.6,'#344e74'],[7.54,0,'#28364a']]);
  for(let i=0;i<8;i++){
   let x=-65+R(-6,6),z=-130+R(-5,5),h=R(50,58);
   S(vec(-65,37,-130),vec(x,h,z),.41,.39,pick([sunny,oak,ink,blue]));S(vec(x,h,z),vec(x,h+3,z),.77,.15,pick(['#c44028','#e7b93e',blue]))
  }
  for(let i=0;i<3;i++){
   let y=34+i*1.6,a=i*.15;
   for(let t of [-1,1])B(-40,y+.8+.68*t,-161,12,.24,16, i===1?'#75382c':'#343e41',a);
   B(-40,y+.8,-161,11.8,1.26,15.6,'#f3dfa5',a)
  }
  // The bed: shaped rails, the yellow coverlet and rumpled vermilion eiderdown.
  for(let z of [-54,-151]){
   let hh=z===-54?40:47;
   for(let x of [12.5,73.5]){
    B(x,hh*.5,z,4.1,hh,4.24,'#d69418',0,.26);
    B(x,hh-.18,z,3.85,1.24,3.89,'#ebb127',0,.16);
   }
   B(43,8,z,61,5,2.8,'#d28e20');
   for(let j=0;j<8;j++)B(18.1+7.11*j,hh*.5+3.5,z,7.18,hh-12,2.33,pick(['#daa122','#db961c','#d69920']),0,.098);
   for(let j of [-1,1])F(55,6,(u,v)=>vec(14+58*u,hh-7.45+3.6*sin(u*pi)**3+5.2*v,z+j*1.72),'#dd961d',58,6,(u,v)=>.93+.19*v);
   for(let i=0;i<3;i++){
    let pts=[];for(let j=0;j<=32;j++)pts.push(vec(14+58*j/32,hh-7.5+3.6*sin(pi*j/32)**3+i*2.6,z+1.74));
    H(pts,.19,i===0?'#864419':'#ffc233',5)
   }
  }
  for(let x of [12,74])B(x,9.9,-102,2.9,6,96,'#e9a61f',0,.17);
  B(43,16,-102,59,10.5,92,'#e2b536',0,.38);
  B(43,22,-102,59.2,3.8,92,'#ebcd67',0,.28);
  F(96,128,(u,v)=>{let x=13.2+59.8*u,z=-56-84*v;return vec(x,duvet(x,z),z)},'#b32c1d',59.8,84,(u,v,p)=>.97+.131*sin(.35*p.x)+.094*sin(.43*p.z)+.045*cos(u*77+v*42));
  F(64,36,(u,v)=>{let z=-56-u*77;return vec(13.2-4*sin(v*pi*.5)-.32*v*sin(31*u),mix(duvet(13.2,z),12+.93*sin(7*u),v),z)},'#a42a1a',14,77,(u,v)=>.95+.09*sin(46*u+v*2)-.15*v);
  for(let j of [-1,1]){
   let x=43+j*14.18;
   const sq=v=>Math.sign(v)*pow(abs(v),.54);
   F(48,32,(u,v)=>{let h=sq(cos(v*pi)),z=sq(sin(tau*u)*sin(pi*v));
    return vec(x+13.8*sq(cos(u*tau)*sin(pi*v)),28.9+5.11*h-z*1.3,-143+6.46*z-h*1.48)
   },'#f6dc70',30,18,(u,v)=>.9+.125*cos(v*pi)+.09*sin(u*27+v*1.3)+.049*cos(u*61)*sin(6*v));
  }
 }

 function init(){
  if(stage)return;stage=group();api.stage=stage;
  const game=$('game');
  for(const name of ['pointerdown','pointermove'])game.addEventListener(name,pointLamp,{passive:true});
  for(const name of ['pointerleave','pointercancel'])game.addEventListener(name,releaseLamp,{passive:true});
  const building=painter(stage);
  buildHouse(building);building.bake();
  streaks=group(stage);const b=painter(streaks);
  const glow=glowOf(0xffe393,.73);
  paper=group(stage);
  const ribbon=painter(paper);
  for(let [a,z] of bridges){
   const rows=max(80,Math.ceil((z-a)*1.25));
   ribbon.fabric(10,rows,(u,v)=>pos(mix(a,z,v),(u-.5)*10,.08),'#f1d692',10,z-a,(u,v)=>.94+.054*sin(.86*(z-a)*v));
   for(let j of [-1,1])ribbon.fabric(1,rows,(u,v)=>pos(mix(a,z,v),j*(4.74+u*.064),.13),'#7c3131',.07,z-a);
  }
  ribbon.bake();
  for(let [a] of spans){
   let pad=group(stage);pad.position.copy(pos(a,route(a),.11));pad.rotation.y=yaw(a);
   drum(pad,basic(ink),0,.025,0,2.29,2.33,.24,32);
   drum(pad,basic('#307c76'),0,.16,0,2.19,2.2,.09,32);
   let halo=mesh(pad,new T.TorusGeometry(2.17,.078,6,32),golden,0,.21,0);halo.rotation.x=pi/2;
   for(let j of [-1,1])for(let k=0;k<3;k++)box(pad,chalkWhite,j*.57,.24,k*.79-.88,1.42,.053,.28).rotation.y=-j*.57;
   tintSprite(pad,0,.8,0,4.5,glow);
   pads.push({a,pad,halo})
  }
  for(let s=1;s<end-1;s+=.64){
   for(let k=-2;k<=2;k++){
    let x=route(s)+k*.19+R(-.13,.13),d=R(.24,.93),h=R(.06,.23);
    b.quad(pos(s,x,.15),pos(s+.09,x+h,.15),pos(s+d,x+h*.38,.15),pos(s+d-.1,x-h*.09,.15),pick(['#ffda4a','#f5a635','#fff9ad','#fdca26']))
   }
  }
  for(let s of [74,148,242,348,622,703]){
   let a=route(s),g=group(stage);g.position.copy(pos(s,a,.49));g.rotation.y=yaw(s);
   for(let [x,w,c] of [[0,4.8,'#273e56'],[1.93,.42,'#dfa234'],[-2.16,.45,'#d95c2c']]){
    drum(g,basic(c),x,0,0,.36,.36,w,8).rotation.z=pi/2
   }
   drum(g,basic('#f3db98'),2.86,0,0,.045,.36,.96,8).rotation.z=-pi/2;
   hurdles.push({s,x:a,g})
  }
  b.bake();
  const landmarks=[...mailStops,...pads.map(o=>o.a),...hurdles.map(o=>o.s)];
  for(let s=6;s<end-6;s+=8){
   if(landmarks.some(v=>abs(v-s)<3.25)||(abs(route(s))<.65&&s>spans[0][1]))continue;
   let x=route(s),g=group(stage),env=letter.clone();
   g.add(env);env.position.set(0,0,0);env.scale.setScalar(.59);env.rotation.z=.12;
   tintSprite(g,0,0,-.15,2.73,glow);
   mesh(g,new T.TorusGeometry(.82,.039,6,24),golden);
   letters.push({s,x,g})
  }
  finish=letter.clone();stage.add(finish);finish.scale.setScalar(1.97);
  shade=mesh(stage,new T.PlaneGeometry(2.12,2.44),basic(0xffffff,{map:shopShadow,transparent:true,depthWrite:false}));
  let geo=new T.BufferGeometry();attr(geo,'position',new Float32Array(3*80),3);
  dust=new T.Points(geo,new T.PointsMaterial({color:0xffdf79,size:.15,transparent:true,opacity:.91}));
  dust.frustumCulled=false;stage.add(dust)
 }
 function reset(){
  releaseLamp();beamAim.set(0,0);
  Object.assign(state,{y:0,camY:4,camX:0,camZ:7,nudge:0,leap:-1,extra:0,alt:0,camS:0,off:0,camYaw:yaw(0)});
  for(let e of [...letters,...hurdles,...pads])e.hit=e.done=false;
  sparks.length=0
 }
 function spray(n){
  let q=state;
  while(n-->0)sparks.push({p:frameAt(q.s,q.x,q.y+.94),v:vec(R(-3,3),R(-2,4),R(-3,3)),t:R(.24,.7)});
  if(sparks.length>80)sparks.splice(0,sparks.length-80)
 }
 function jump(){
  let q=state;if(q.extra>=2)return;
  q.air=true;q.extra++;q.vy=8.9;q.held=0;
  score.fx('cape',.185,1.21);spray(7)
 }
 function move(dt){
  let q=state,axis=steeringAxis();
  q.elapsed+=dt;flashTime-=dt;
  for(let f of ['dash','slow','tumble','nudge'])q[f]=max(0,q[f]-dt);
  let mag=q.dash>0,gap=route(q.s)-q.x;
  let steer=axis?axis*8.2:aim!==null?clamp((aim-q.x)*8,-9,9):mag?clamp((route(q.s+1.5)-q.x)*6,-11,11):abs(gap)<.78?.91*gap:0;
  q.vx=approach(q.vx,steer,13,dt);q.x=clamp(q.x+q.vx*dt,-4.6,4.6);
  q.ride=1-smoothstep(.75,2.3,abs(gap));q.boost=approach(q.boost,q.ride,1.2,dt);
  q.speed=approach(q.speed,q.slow?4.5:mag?16.8:8.2+q.boost*1.98,4.25,dt);
  q.s=min(end,q.s+dt*q.speed);q.top=max(q.top,q.speed);q.stride+=dt*(4+q.speed*.79);
  for(let [i,p] of pads.entries())if(q.s>=p.a&&!p.done){
   p.done=true;p.hit=abs(q.x-route(p.a))<2.46||mag;
   if(p.hit){q.leap=i;q.lifts++;q.nudge=1;q.fuel=fuelMax;spray(21);score.cue('lift');
    flash(spans[i][5],1.25)
   }else flash('跟着纸桥走，找下一块跳垫',1.28)
  }
  if(held)q.held+=dt;
  q.glide=held&&q.held>.13&&q.air;
  if(q.alt>0||q.vy>0){
   q.vy-=dt*(q.glide&&q.vy<1?8.4:21.5);if(q.glide)q.vy=max(-4,q.vy);
   q.alt=max(0,q.alt+dt*q.vy);
   if(!q.alt){q.extra=0;q.vy=0}
  }
  let n=flightAt(q.s),flying=n>=0&&n===q.leap;
  q.y=pathY(q.s,q.x)+q.alt+(flying?arc(q.s):0)+.1;
  q.air=q.alt>0||flying;q.wings=approach(q.wings,flying||q.glide?1:0,8,dt);
  if(q.air)q.flyTime+=dt;
  for(let h of hurdles)if(!h.done&&q.s>=h.s-.37){
   h.done=true;
   if(abs(q.x-h.x)>2.73)continue;
   if(mag||q.alt>.58){q.perfect++;score.fx('cape',.185,1.21);if(mag)h.hit=true;flash(mag?'冲过铅笔':'轻巧一跳',.66)}
   else{breakChain(q);q.slow=.84;q.tumble=.47;q.speed=4;h.hit=true;score.cue('impact');flash('绊到铅笔 · 减速',.74)}
  }
  const attract=mag||q.surge>0;for(let l of letters)if(!l.hit&&abs(q.s-l.s)<(attract?4.5:1.63)&&abs(q.x-l.x)<(attract?5:1.54)&&q.alt<(attract?6:3.41)){
   l.hit=true;gather(q);spray(10);score.pickup();
   
  }
  if(drag&&drag.tap&&!held&&performance.now()-drag.ts>270){jump();drag.swipe=true;drag.tap=false}
  if(q.s>=end)panel(false)
 }
 function hud(){
  let q=state;tripHud(q);
  $('count').textContent=q.paint;$('goal').textContent=q.paint>=goal?'✓':'/ '+goal;
  const badge=$('nightBadge'),key=chapter+'.'+q.lifts;
  if(badge.dataset.key!==key){
   badge.innerHTML='弹跳　'+pads.map(a=>'<i class="'+(a.hit?'lit':'')+'"></i>').join('');
   badge.dataset.key=key
  }
  $('range').textContent=Math.round(q.s)+' / '+end+' 米';$('progress').style.width=(q.s/end*100)+'%';
  $('velo').textContent=Math.round(q.speed*3.6);$('boost').style.width=q.boost*100+'%';
  $('mode').textContent=q.dash?'乘风冲刺':q.wings>.5?'纸上滑翔':q.air?'腾跃':q.slow?'失速':'追逐信笺';
  $('actLabel').textContent=q.extra===1?'再跳':q.air?'滑翔':'跳跃';
  let next=pads.find(o=>!o.done&&o.a-q.s<21),h=hurdles.find(o=>!o.done&&o.s-q.s<14);
  let m=q.s<12?'跟着金色笔触，收下信笺':h&&!q.air?(touch?'轻触':'空格')+'跳过铅笔 · 可二段跳':next?(abs(route(next.a)-q.x)<1.85?'沿纸桥踩上青色跳垫':(route(next.a)<q.x?'向左':'向右')+'，踩上青色跳垫'):q.dash?'自动吸附信笺':q.s>end-16?'前方是终点':'';
  $('hint').hidden=!m;$('hint').textContent=m;$('flash').style.opacity=clamp(flashTime*3.85)
 }
 function draw(dt){
  const q=state,s=q.s,base=pathY(s,q.x),idle=phase==='intro',wide=cam.aspect>.9;
  U.time.value=clock;U.dist.value=s;U.heroX.value=q.x;U.progression.value=q.boost;
  updateHero(dt);let rot=yaw(s);
  hero.position.copy(frameAt(s,q.x,q.y));hero.rotation.y+=rot;
  for(let st of streams)st.l.visible=false;
  dashFX(q);
  shade.position.copy(pos(s,q.x,.21));shade.rotation.set(-pi/2,rot,0,'YXZ');shade.material.opacity=.78/(1+(q.y-base)*.45);
  let g=act==='opening'?smoothstep(.49,.998,album.progress()):idle?0:1;
  let alt=arc(s),n=flightAt(s),air=n>=0&&q.leap===n;
  q.camX=approach(q.camX,q.x*.83,9,dt);
  // On descents the paper behind the runner rises into the chase camera.
  const arm=7.05,behind=pathY(max(0,s-arm),q.camX);
  const followY=q.y+4.19-q.alt*.47-(air?.2:0);
  q.camY=approach(q.camY,max(followY,behind+2.35),10,dt);
  q.cruise=approach(q.cruise,q.dash?1:0,5,dt);
  let diff=yaw(min(end,s+2.8))-q.camYaw;
  q.camYaw+=Math.atan2(sin(diff),cos(diff))*(1-exp(-7*dt));
  let at=frameAt(s,q.camX,q.camY);
  at.x+=sin(q.camYaw)*arm;at.z+=cos(q.camYaw)*arm;
  let ahead=min(end,s+8),target=pos(ahead,route(ahead),2.26+(air?arc(ahead):0));
  target.x=mix(target.x,hero.position.x-sin(q.camYaw)*6,.75);
  target.z=mix(target.z,hero.position.z-cos(q.camYaw)*6,.75);
  let slope=(target.y-at.y)/13;
  const pitchFloor=-.52-.2*smoothstep(1.4,4,behind-base);
  q.pitch=approach(q.pitch,clamp(Math.atan(slope)*.58-.185,pitchFloor,.002),6,dt);
  q.bank=approach(q.bank,-q.vx*.006,5,dt);
  let origin=wide?vec(-5+sin(clock*.22)*1.22,41,16):vec(-4,49,12);
  cam.position.copy(origin.lerp(at,g));
  cam.rotation.set(mix(wide?-.215:-.217,q.pitch,g),mix(wide?-.046:-.153,q.camYaw,g),q.bank*g,'YXZ');
  cam.fov=mix(wide?48:71,(wide?63:75)+q.cruise*6,g);cam.updateProjectionMatrix();
  paper.visible=streaks.visible=!idle;
  for(let l of letters){
   let d=l.s-s;l.g.visible=!idle&&!l.hit&&d>-2.5&&d<64;
   if(!l.g.visible)continue;
   let j=flightAt(l.s),arcH=j>=0&&(!pads[j].done||pads[j].hit)?arc(l.s):0;
   l.g.position.copy(pos(l.s,l.x,1.36+.17*sin(3*clock+l.s)+arcH));l.g.rotation.y=yaw(l.s)+.26*sin(clock*2+l.s);
   l.g.scale.setScalar(1+.23*smoothstep(5,30,d))
  }
  for(let h of hurdles)h.g.visible=!idle&&!h.hit&&h.s>s-4;
  for(let p of pads){p.pad.visible=!idle&&p.a>s-3;p.halo.position.y=.32+.18*sin(clock*4)}
  finish.visible=!idle&&s>end-36;
  finish.position.copy(pos(end-1,route(end),1.97+.27*sin(clock*2)));finish.rotation.y=yaw(end);
  let pts=dust.geometry.attributes.position;
  for(let j=sparks.length-1;j>=0;j--){
   let p=sparks[j];p.t-=min(dt,.07);
   if(p.t<0)sparks.splice(j,1);else p.p.addScaledVector(p.v,dt)
  }
  sparks.forEach(({p},i)=>pts.setXYZ(i,p.x,p.y,p.z));pts.needsUpdate=true;dust.geometry.setDrawRange(0,sparks.length);
  
  aimLamp(dt,s,g);
  if(phase==='run')hud();
  renderer.render(scene,cam)
 }
 function stroll(dt){
  const q=state,angle=yaw(q.s);
  q.y=pathY(q.s,q.x)+.17;
  updateHero(dt);hero.position.copy(frameAt(q.s,q.x,q.y));hero.rotation.y+=angle;
  shade.position.copy(pos(q.s,q.x,.19));shade.rotation.set(-pi/2,angle,0,'YXZ');shade.material.opacity=.7;
  paper.visible=true;streaks.visible=finish.visible=false;dust.geometry.setDrawRange(0,0);
  for(const l of letters)l.g.visible=false;
  for(const h of hurdles)h.g.visible=false;
  for(const p of pads)p.pad.visible=false;
  const behind=clamp(q.s-walkArm*cos(lookYaw),0,end);
  walkCamera(hero.position,angle,max(0,pathY(behind,q.x)-q.y));
  aimLamp(dt,q.s,0)
 }
 const api={letterCount:()=>letters.length,init,draw,reset,hud,move,jump,spray,route,end,goal,mailStops,place:pos,stroll,nested:'弹跳'};
 return api
})();

const wheatKeys=$('keys').innerHTML;
const wheatIcon=$('paint').querySelector('svg').innerHTML;
function selectMap(i,destination='intro'){
 if(phase==='museum')foyer.leave();
 exitAct();

 chapter=i;
 if(i===3&&!room.stage)room.init();
 if(room.stage)room.stage.visible=i===3;
 if(i===3)Object.assign(pieces[3],{length:room.end,goal:room.goal,route:room.route});
 if(i>0&&i<3&&!worlds[i])worlds[i]=makeNight(i);
 for(let j=1;j<worlds.length;j++)if(worlds[j])worlds[j].stage.visible=j===i;
 wheatStage.visible=!i;
 const current=pieces[i];
 scene.fog=i?new T.FogExp2(i===1?0x103151:0x2c5083,i===1?.0126:.014):fieldFog;
 if(i===3){scene.fog=new T.FogExp2(0xeed8a7,.0013);hemi.color.set(0xfff3e1);sun.color.set(0xffebc4)}else if(!i){hemi.color.copy(dayAmbient);sun.color.copy(dayKey)}
 else{hemi.color.set(i===1?0x9dbef4:0xc8d7ff);sun.color.set(0xffe4bb)}
 sun.intensity=i===3?2:i?2.25:2.04;
 for(let b of $('chapters').children){
 const chosen=Number(b.dataset.book)===i;b.classList.toggle('picked',chosen);b.setAttribute('aria-pressed',String(chosen))}
 $('credit').textContent='文森特·梵高　·　'+current.year;
 $('paint').querySelector('small').textContent=current.token;
 $('paint').querySelector('svg').innerHTML=i===0?wheatIcon:i===1?'<path d="M14 2Q38 33 14 33Q-10 33 14 2Z" fill="#50c9e8" stroke="#eaffff"/><path d="M8 20Q6 26 13 27" stroke="#fff"/>':'<path d="M14 2 18 14 27 17 18 21 14 34 10 21 1 17 10 14Z" fill="#ffdf63" stroke="#fffdd8"/>';
 $('mission').hidden=i!==0;$('nightBadge').hidden=!i;
 $('keys').innerHTML=i===0?wheatKeys:i===1?(touch?'<span>拖动转向</span><span>轻触跳跃</span><span>长按滑翔</span>':'<span><kbd>← →</kbd>转向</span><span><kbd>空格</kbd>跃浪 / 长按滑翔</span><span><kbd>Shift</kbd>冲刺</span>'):(touch?'<span>拖动转向</span><span>按住上升</span><span>松开下降</span>':'<span><kbd>← →</kbd>转向</span><span><kbd>空格</kbd>按住上升 / 松开下降</span><span><kbd>Shift</kbd>冲刺</span>');
 if(i===3)$('paint').querySelector('svg').innerHTML='<path d="M4 7H24V28H4Z M4 8L14 19L24 8 M4 28L11 18 M24 28L17 18" fill="#f8e1a6" stroke="#664826" stroke-width="1.7"/>';
 inStore.map=i;saveBook();syncProgress();$('game').dataset.order=actNo(i);
 if(destination==='walk'){enterWalk();return}
 if(destination==='run'){beginRun();return}
 reset();mode('intro');draw(.015);
}
function nightReset(){
 let q=state,w=worlds[chapter],skyRun=chapter===2;
 q.y=skyRun?riseY(0):.315+waterY(0,0,clock);q.camY=q.y+(skyRun?2.19:2.83);q.air=skyRun;q.wings=skyRun?1:0;
 q.nudge=0;q.pass=0;q.waveTime=0;q.safeTime=0;q.chime=0;q.tilt=0;
 for(let a of [...w.lights,...w.locks,...w.hazards])a.passed=a.hit=a.down=false;
 w.sparks.length=0
}
function spray(q,n){
 if(chapter===3){room.spray(n);return}const sparks=worlds[chapter].sparks;
 for(let j=0;j<n;j++){
  sparks.push({x:q.x,y:q.y+.89,z:-q.s-.81,vx:r(-5,5),vy:r(-3,6),vz:r(-12,4),life:r(.3,.61)})
 }
 if(sparks.length>80)sparks.splice(0,sparks.length-80)
}
function nightMove(dt){
 const q=state,w=worlds[chapter],c=w.spec,up=chapter===2;
 q.elapsed+=dt;flashTime-=dt;q.dash=max(0,q.dash-dt);q.slow=max(0,q.slow-dt);q.tumble=max(0,q.tumble-dt*2);q.nudge=max(0,q.nudge-dt);q.safeTime=max(0,q.safeTime-dt);
 const axis=steeringAxis();
 const delta=c.route(q.s)-q.x,magnet=q.dash>0||q.nudge>0;
 let steer=axis*(up?10.6:11.8);
 if(!axis&&aim!==null)steer=clamp((aim-q.x)*8,-12,12);
 if(!axis&&aim===null){if(magnet)steer=clamp((c.route(q.s+3.8)-q.x)*6,-12.4,12.4);else if(abs(delta)<1.17)steer=1.06*delta}
 q.vx=approach(q.vx,steer,12,dt);q.x=clamp(q.x+q.vx*dt,-7,7);
 q.ride=1-smoothstep(.93,2.5,abs(delta));q.off=q.ride<.15?q.off+dt:0;
 q.boost=clamp(q.boost+dt*(q.ride*.62-.21));q.speed=approach(q.speed,magnet?26:q.slow?7.3:(up?14.1:11.8)+q.ride*3.1+3.55*q.boost,3.3,dt);
 q.s+=dt*q.speed;q.top=max(q.top,q.speed);q.stride+=dt*2;
 if(held)q.held+=dt;
 if(up){
  let target=held?6.48:-4.49;
  if(pressed.has('ArrowDown')||pressed.has('KeyS'))target=-8.9;
  if(magnet||q.elapsed<1.8&&!held)target=clamp((riseY(q.s+4)-q.y)*5,-10,10);
  q.vy=approach(q.vy,target,6,dt);
  q.y=clamp(q.y+q.vy*dt,7.7,18.1);q.air=true;q.glide=true;q.wings=1;q.flyTime+=dt
 }else{
  let floorY=waterY(q.x,q.s,clock)+.315;
  q.glide=q.air&&held&&q.held>.14;
  if(q.air){
   q.vy-=dt*(q.glide&&q.vy<1?8.2:19.4);if(q.glide)q.vy=max(-3.82,q.vy);
   q.y+=q.vy*dt;q.flyTime+=dt;
   if(q.y<floorY&&q.vy<=0){q.y=floorY;q.air=false;q.vy=0;spray(q,9)}
  }else q.y=floorY;
  q.wings=approach(q.wings,q.air?1:.075,8,dt);
  if(drag&&drag.tap&&!held&&performance.now()-drag.ts>270){jump();drag.swipe=true;drag.tap=false}
  for(let o of w.hazards){
   if(o.passed||q.s<o.s-.28)continue;
   o.passed=true;
   if(abs(o.x-q.x)>2.68)continue;
   if(magnet||q.y>floorY+.62){q.perfect++;o.down=magnet;flash(magnet?'破浪而过':'跃过浮索',.84);score.fx('cape',.185,1.21)}
   else{q.slow=1.1;q.boost=0;q.speed=6;q.tumble=.8;breakChain(q);o.down=true;flash('碰到浮索 · 减速',.93);score.cue('impact')}
  }
 }
 for(let a of w.locks){
  if(a.passed||q.s<a.s)continue;
  a.passed=true;
  if((a.x-q.x)**2+(up?(a.y-q.y-1.05)**2:0)<(up?(q.lifts?2.88:3.44):3.25)**2){
   a.hit=true;q.lifts++;q.nudge=up?1.85:1.16;q.boost=1;spray(q,28);q.fuel=fuelMax;
   if(!up){q.air=true;q.vy=11.3;q.y=max(.73,q.y)}
   flash(up?'旋涡弹射':'借浪腾空',1.17);score.cue('lift')
  }else flash(up?'调整高度，追下一道旋涡':'错过浪头，跟紧金色水路',1.24)
 }
 const attract=magnet||q.surge>0;for(let l of w.lights){
  let d=l.s-q.s;
  if(l.hit||d< -2||d>(attract?6:1.9))continue;
  let dy=l.y-q.y-1.04;
  if((l.x-q.x)**2+(up?.68:.42)*dy*dy+.31*d*d<(attract?18.3:up?3.9:3.15)){
    l.hit=true;gather(q);spray(q,12);
    score.pickup();


  }
 }
 if(q.s>=c.length){q.s=c.length;panel(false)}
}
function nightHUD(){
 let q=state,w=worlds[chapter],c=w.spec,up=chapter===2,bright=q.dash>0||q.nudge>0;
 tripHud(q);
 $('count').textContent=q.paint;$('goal').textContent=q.paint>=c.goal?'✓':'/ '+c.goal;
 const mark=(up?'旋涡':'跃浪')+'　'+w.locks.map(a=>'<i class="'+(a.hit?'lit':'')+'"></i>').join('');
 if($('nightBadge').dataset.key!==chapter+'.'+q.lifts){$('nightBadge').innerHTML=mark;$('nightBadge').dataset.key=chapter+'.'+q.lifts}
 $('range').textContent=Math.round(q.s)+' / '+c.length+' 米';$('progress').style.width=(100*q.s/c.length)+'%';$('velo').textContent=Math.round(q.speed*3.6);$('boost').style.width=(q.boost*100)+'%';
 $('mode').textContent=q.dash?'乘风冲刺':q.nudge?up?'星流弹射':'凌空踏浪':up?held?'乘风上升':'滑翔下降':q.air?'跃浪滑翔':q.slow?'失速':q.ride>.58?'踏光冲浪':'驶向灯影';
 $('actLabel').textContent=up?'上升':q.air?'滑翔':'跳跃';
 let m='',target=w.locks.find(a=>!a.passed&&a.s-q.s<64),rope=w.hazards.find(a=>!a.passed&&a.s-q.s<29),key=touch?'轻触':'按空格';
 if(q.s>c.length-22)m=missionDone()?'带着'+archive[chapter].item+'去拼画吧':'前方是终点';
 else if(q.dash>0)m='冲刺中 · 自动吸附'+c.token;
 else if(rope&&!q.air&&abs(q.x-rope.x)<3.2)m=rope.s-q.s>q.speed*.69?'红色浮索 · 准备跳跃':key+'跳过浮索 ↑';
 else if(target)m=up?(abs(target.y-q.y-1.05)<1.78?'穿过金色旋涡 · 借力弹射':target.y>q.y+1.05?'↑ 按住上升，对准旋涡':'↓ 松开下降，对准旋涡'):'对准青色浪头 · 自动跃起';
 else if(q.s<64)m=up?(touch?'按住右侧上升，松开下降 · 接住星光':'长按空格上升，松开下降 · 接住星光'):'左右转向，沿着灯影收集河光';
 else if(up&&!bright&&abs(riseY(q.s+8)-q.y)>2.12)m=q.y<riseY(q.s+8)?'↑ 按住上升':'↓ 松开下降';
 else if(q.off>1.1&&!bright)m=c.route(q.s+6)>q.x?'向右追光 →':'← 向左追光';
 else if(q.s<95&&q.fuel===fuelMax&&q.cooldown<=0&&!q.focus)m=touch?'点静听，放慢时间':'按 Shift 静听，放慢时间';
 $('hint').hidden=!m;$('hint').textContent=m;$('flash').style.opacity=clamp(flashTime*3.85)
}
function nightDraw(dt){
 const q=state,w=worlds[chapter],c=w.spec,up=chapter===2,rest=phase==='intro',narrow=cam.aspect<.91;
 if(rest){q.y=up?12.7+.22*sin(clock*1.67):waterY(0,0,clock)+.315;q.air=up;q.wings=up?1:0}
 U.time.value=clock;U.dist.value=q.s;U.heroX.value=q.x;U.progression.value=q.boost;
 const y=up?q.y*.94+12.7*.06+(rest?2.53:3.67):2.8+(rest?0:.49)+q.y*.63;
 q.camY=rest?y:approach(q.camY,y,8,dt);
 q.camX=rest?0:approach(q.camX,q.x*.91,7.7,dt);
 q.camZ=rest?6.42:approach(q.camZ,up?6.61:5.97,5,dt);
 q.pitch=rest?(up?-.054:-.10):approach(q.pitch,up?-.167+(q.y-12.7)*.014+q.vy*.002:-.197-.029*q.boost,5.3,dt);
 q.look=rest?0:approach(q.look,clamp((c.route(q.s+11)-q.x)*.013,-.08,.08),4.3,dt);
 q.cruise=approach(q.cruise,q.dash>0||q.nudge>0?1:0,5.3,dt);
 cam.fov=(rest?56:up?65:61)+(narrow?9:0)+q.cruise*6;cam.updateProjectionMatrix();
 set(cam,q.camX,q.camY,-q.s+q.camZ);
 q.bank=rest?0:approach(q.bank,-q.vx*.006+(up?.112*sin(q.nudge*3.4):0),6,dt);
 cam.rotation.set(q.pitch,-q.look,q.bank,'YXZ');
 U.yaw.value=q.look+.002*q.x;U.tilt.value=-q.pitch-.10;
 w.towns(q.s);w.animate(q);
 for(let a of w.lights){
 let d=a.s-q.s;a.obj.visible=!a.hit&&d> -2.15&&d<84;
 if(a.obj.visible){a.obj.position.y=a.y+.10*sin(clock*3.3+a.s);a.obj.rotation.y=.37*sin(a.s+clock*2.26);a.obj.rotation.z=up?.19*sin(a.s+clock*1.4):.22*sin(a.s+clock*1.85);a.obj.scale.setScalar((1+.35*smoothstep(4,30,d))*(1-smoothstep(55,84,d)))}
 }
 for(let a of w.hazards)if(!a.passed)a.o.visible=a.s-q.s<75;
 for(let a of w.locks){let d=a.s-q.s;a.obj.visible=d> -9&&d<111;a.obj.scale.setScalar((1.-smoothstep(66,111,d))*smoothstep(-8,-.7,d))}
 w.mail.visible=q.s>c.length-98;w.mail.position.x=c.route(c.length);w.mail.rotation.y=.35*sin(clock);w.mail.position.y=(up?riseY(c.length)+1:1.7)+.16*sin(clock);
 let v=w.dust.geometry.attributes.position;
 for(let j=w.sparks.length-1;j>=0;j--){let p=w.sparks[j];p.life-=min(.06,dt);if(p.life<0){w.sparks.splice(j,1);continue}
 p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}
 w.sparks.forEach((b,i)=>v.setXYZ(i,b.x,b.y,b.z));v.needsUpdate=true;w.dust.geometry.setDrawRange(0,w.sparks.length);
 updateHero(dt);rushing(q);dashFX(q);

 if(phase==='run'){nightHUD();if(windLevel){windLevel.gain.setTargetAtTime(.09+q.boost*.08+.145*q.cruise,audioCtx.currentTime,.19);windNode.frequency.setTargetAtTime((up?440:240)+q.boost*145+q.cruise*141,audioCtx.currentTime,.2)}}
 if(chapter===1)album.sail();
 if(act==='opening')album.camera();
 renderer.render(scene,cam)
}


const order=[0,1,3,2],paperPrints=[photo,riverPhoto,starPhoto,roomPhoto];
pieces[3]={name:'阿尔勒的卧室',en:'The Bedroom',year:1888,mailStops:room.mailStops,token:'信笺',goal:room.goal,length:room.end,route:room.route};
const archive=[
 {short:'麦田与丝柏',place:'圣雷米',wash:['#43646c','#9cbabd','#e5c556','#6c812b'],fact:'1889 年，文森特在圣雷米画下高耸的丝柏。这一版是在户外完成的，厚厚的颜料沿着麦穗和树冠的走向堆叠。',museum:'大都会艺术博物馆'},
 {short:'罗讷河上的星夜',place:'阿尔勒',wash:['#152c43','#285b80','#e39139','#f0d47c'],fact:'阿尔勒的煤气灯在罗讷河上投下橙金色的倒影。画面右下方，两个人并肩走在河岸上。',museum:'奥赛博物馆'},
 {short:'星月夜',place:'圣雷米',wash:['#162d4c','#3862a5','#72a4cb','#eacc5d'],fact:'文森特在圣雷米疗养时，曾写信向弟弟提奥描述日出前窗外的晨星。这幅画把眼前的景物和想象中的村庄放在了一起。',museum:'纽约现代艺术博物馆'},
 {short:'阿尔勒的卧室',place:'阿尔勒',wash:['#7c9bc5','#538566','#e7ae38','#c14a30'],fact:'这是阿尔勒黄房子里的卧室。文森特寄给提奥的信里有卧室的草图。他想用这些明亮的颜色，画出能好好睡一觉的宁静。',museum:'梵高博物馆'}
];
