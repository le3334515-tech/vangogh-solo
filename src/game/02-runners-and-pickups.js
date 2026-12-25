const runners=(()=>{
 let rng=8031;const rnd=()=>{rng=(1664525*rng+1013904223)>>>0;return rng/4294967296};
 // Directional grounds for broadcloth, plaited straw, saddle leather and skin.
 // Canvas ridges have a cool deposit, an ochre lip and a broken edge of light.
 const atlas=canvasTex(1024,1024,(g,w,h)=>{
   const n=w/2;
   for(let mode=0;mode<4;mode++){
     g.save();g.translate((mode%2)*n,(mode>>1)*n);g.beginPath();g.rect(0,0,n,n);g.clip();
     g.fillStyle=['#eaeaf1','#fff6e6','#f8f1ea','#fffcfa'][mode];g.fillRect(0,0,n,n);
     for(let j=0;j<(mode===3?1700:2550);j++){
       let x=rnd()*n,y=rnd()*n,a=mode===0?1.51+.34*sin(x*.047+1.5*sin(y*.026)+y*.017):mode===1?-.36+.13*cos(y*.13):mode===2?.18*sin(y*.064+x*.037):rnd()*6;
       let l=(.27+rnd())*[86,41,71,12][mode],b=(.24+rnd())*[7,3.1,4.6,2][mode],s=b*(.25+rnd()*.53);
       g.save();g.translate(x,y);g.rotate(a);
       g.fillStyle=rnd()>.48?'#542112':'#092849';g.globalAlpha=(.24+.76*rnd())*[.42,.18,.31,.067][mode];
       g.beginPath();g.moveTo(-l*.48,b*.11);g.quadraticCurveTo(-l*.15,-s-b*.73,l*.47,-b*.24);
       g.lineTo(l*.26,b*.29);g.quadraticCurveTo(-l*.13,b*.52-s*.4,-l*.48,b*.11);g.fill();
       if(mode<3){
         g.globalAlpha=rnd()*.57+.11;g.strokeStyle=rnd()>.5?'#ffebaf':'#ffffff';g.lineWidth=b*.28;
         g.beginPath();g.moveTo(-l*.44,-b*.11);g.quadraticCurveTo(-l*.16,-s-b*.49,l*.28,-b*.62);g.stroke();
         if(!(j%3)){g.lineWidth=b*.16;g.strokeStyle='#fffbe4';g.beginPath();g.moveTo(-l*.34,0);g.lineTo(l*.16,-b*.29);g.stroke()}
       }
       g.restore()
     }
     if(mode===1){
       for(let y=-8;y<n+8;y+=9){
         g.globalAlpha=.41;g.fillStyle='#7a360b';g.fillRect(0,y+8,n,1.4);
         for(let x=-10;x<n;x+=14){let xx=x+(y%18===0?0:7);g.strokeStyle='#682013';g.lineWidth=2;g.globalAlpha=.55;g.beginPath();g.moveTo(xx+8,y);g.lineTo(xx,y+8);g.stroke();g.strokeStyle='#fff';g.globalAlpha=.87;g.beginPath();g.moveTo(xx+11,y+1.7);g.lineTo(xx+5,y+7);g.stroke()}
       }
     }
     g.restore()
   }
 });
 atlas.anisotropy=4;
 const paint=new T.MeshLambertMaterial({map:atlas,vertexColors:true,side:T.DoubleSide});
 paint.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     // Coloured contour and an amber edge on forms facing the light.
     float edge = pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.), 2.);
     outgoingLight = mix(outgoingLight*1.16,vec3(.009,.022,.040),edge*.78);
     outgoingLight += vec3(.20,.114,.034)*max(0.,normal.y-.44*normal.x)*edge;
     #include <opaque_fragment>
   `);
 };
 const silk=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,map:atlas});
 const ellGeo=new T.SphereGeometry(1,14,10),bitGeo=new T.SphereGeometry(1,9,6);
 const shTex=canvasTex(128,128,g=>{let gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#261f16ff');gr.addColorStop(.35,'#452812c0');gr.addColorStop(1,'#42281300');g.fillStyle=gr;g.fillRect(0,0,128,128)});
 const shade=mesh(scene,new T.PlaneGeometry(1.62,2.26),basic(0xffffff,{map:shTex,transparent:true,depthWrite:false}));shade.rotation.x=-pi/2;
 let reward=false,rehearsing=false;
 const kid=sculpt(true);hero.add(kid.root);
 function stage(flag){
   rehearsing=flag;hero.visible=shade.visible=!flag;
   if(!flag){hero.add(kid.root);kid.reset()}
   return kid
 }
 return {stage,rig:kid.rig,token:on=>kid.token.visible=!!on,pose:dt=>{if(!rehearsing)kid.pose(dt)},
  cast:()=>[sculpt(true),sculpt(false)]};
 function sculpt(child){
 rng=child?18319:370669;
 const root=new T.Group();root.name=child?'village-child':'old-painter';
 const ink='#152f43',blue=child?'#d76523':'#246394',cobalt=child?'#f29b33':'#327eae',skyline=child?'#fae28b':'#6cb2cf',midnight=child?'#a94822':'#173e5e',denim=child?'#224d5d':'#203956',bronze='#86471d',gold='#f8b748',light='#ffe493',rust='#904421',copper='#bf6530',sole='#372326',flax='#fff1ca',skin=child?'#ffc682':'#ffc088',rosy=child?'#dd885b':'#e98854',scarlet=child?'#41bdaf':'#e23d22',crimson=child?'#0f625f':'#9b1c1c',chestnut=child?'#80401d':'#592419',hairHi='#ad5021';
 const sub=new Map();
 // Bake the modelling pieces into a single indexed surface per moving bone.
 function push(parent,geometry,tint,x=0,y=0,z=0,style=0){
   let o=new T.Object3D();o.position.set(x,y,z);
   if(!sub.has(parent))sub.set(parent,[]);
   sub.get(parent).push({o,geometry,tint,style});return o
 }
 function bake(){
   for(let [joint,parts] of sub){
     let pos=[],normal=[],tc=[],col=[],idx=[];
     let p=new V(),n=new V(),m=new T.Matrix3();
     for(let {o,geometry:g,tint,style} of parts){
       o.updateMatrix();m.getNormalMatrix(o.matrix);
       let start=pos.length/3,P=g.attributes.position,N=g.attributes.normal,U0=g.attributes.uv;
       let c=new T.Color(tint);
       for(let k=0;k<P.count;k++){
          p.fromBufferAttribute(P,k).applyMatrix4(o.matrix);n.fromBufferAttribute(N,k).applyNormalMatrix(m);
          pos.push(p.x,p.y,p.z);normal.push(n.x,n.y,n.z);
          let a=.87+.13*n.y+.105*max(0,n.y)-.045*n.x;
          let blush=joint===head&&tint===skin?exp(-((abs(p.x)-.127)**2/.0034+(p.y+.116)**2/.0019))*clamp(-p.z*7):0;
          col.push(c.r*(a+.082*blush),c.g*a*(1-.35*blush),c.b*(a+.061-.051*n.y)*(1-.19*blush));
          tc.push(.5*((style&1)+.012+.976*U0.getX(k)),.5*((style<2?1:0)+.012+.976*U0.getY(k)));
       }
       if(g.index){for(let i of g.index.array)idx.push(start+i)}
       else for(let i=0;i<P.count;i++)idx.push(start+i)
     }
     let geo=new T.BufferGeometry();attr(geo,'position',pos,3);attr(geo,'normal',normal,3);attr(geo,'color',col,3);attr(geo,'uv',tc,2);geo.setIndex(idx);
     mesh(joint,geo,paint)
   }
   sub.clear()
 }
 function egg(j,c,x,y,z,rx,ry=rx,rz=rx,style=3){let m=push(j,max(rx,ry,rz)>.08?ellGeo:bitGeo,c,x,y,z,style);m.scale.set(rx,ry,rz);return m}
 function cub(j,c,x,y,z,a,b,d){let m=push(j,boxGeo,c,x,y,z,2);m.scale.set(a,b,d);return m}
 function tube(j,c,pts,d,div=7,sides=5,style=3){
   let k=new T.CatmullRomCurve3(pts.map(q=>new V(...q)));return push(j,new T.TubeGeometry(k,div,d,sides,false),c,0,0,0,style)
 }
 // Taper each curl around its own arc-length centreline, including its painted glint.
 function curlStrand(j,c,pts,d,segments=12,sides=8){
   let line=new T.CatmullRomCurve3(pts.map(q=>new V(...q)));
   let g=new T.TubeGeometry(line,segments,d,sides,false),p=g.attributes.position,q=new V();
   for(let i=0;i<=segments;i++){
     let u=i/segments,center=line.getPointAt(u),size=(.74+.26*sin(pi*pow(u,.81)))*(1-.996*pow(smoothstep(.57,1,u),2));
     for(let k=0;k<=sides;k++){
       let id=i*(sides+1)+k;q.fromBufferAttribute(p,id).sub(center).multiplyScalar(size).add(center);
       p.setXYZ(id,q.x,q.y,q.z)
     }
   }
   g.computeVertexNormals();push(j,g,c,0,0,0,0)
 }
 // A profile ring is [height, x radius, z radius, z centre, x centre].
 function form(j,c,rings,style=0,n=18,distort=null){
   let P=[],I=[],UV=[];
   for(let k=0;k<rings.length;k++){
     let [y,w,b=w,z=0,x=0]=rings[k];
     for(let i=0;i<=n;i++){
       let t=tau*i/n,q=[x+w*sin(t),y,z+b*cos(t)];
       if(distort)q=distort(q,t,k);
       P.push(...q);UV.push(i/n,k/(rings.length-1));let ix=k*(n+1)+i;
       if(i<n&&k)I.push(ix-n-1,ix-n,ix,ix-n,ix+1,ix)
     }
   }
   let g=new T.BufferGeometry();attr(g,'position',P,3);attr(g,'uv',UV,2);g.setIndex(I);g.computeVertexNormals();
   let norm=g.attributes.normal;
   for(let k=0;k<rings.length;k++){let a=k*(n+1),b=a+n,v=new V().fromBufferAttribute(norm,a).add(new V().fromBufferAttribute(norm,b)).normalize();norm.setXYZ(a,v.x,v.y,v.z);norm.setXYZ(b,v.x,v.y,v.z)}
   return push(j,g,c,0,0,0,style)
 }
 function trim(j,c,y,w,b,h,z=0,st=2){return form(j,c,[[y-h*.5,w,b,z],[y+h*.5,w,b,z]],st)}
 function seam(j,c,pts,d=.003,seg=12){tube(j,c,pts,d,seg,4)}
 function buckle(j,x,y,z,w,h){
   let p=w/2,q=h/2;
   for(let side of [-1,1]){cub(j,gold,x,y+side*q,z,w+.008,.008,.011);cub(j,gold,x+side*p,y,z,.008,h,.011)}
   cub(j,light,x,y+.004,z+.006,.006,h*.69,.009)
 }
 function softBox(j,c,x,y,z,a,b,d,round){
   let g=new T.BoxGeometry(a,b,d,5,5,3),P=g.attributes.position,N=g.attributes.normal,vec=new V();
   for(let i=0;i<P.count;i++){
     vec.fromBufferAttribute(P,i);
     let core=vec.clone().clamp(new V(-a/2+round,-b/2+round,-d/2+round),new V(a/2-round,b/2-round,d/2-round));
     vec.sub(core).normalize();N.setXYZ(i,vec.x,vec.y,vec.z);vec.multiplyScalar(round).add(core);P.setXYZ(i,vec.x,vec.y,vec.z)
   }
   return push(j,g,c,x,y,z,2)
 }
 const hipY=child?.805:.826;
 const pelvis=group(root,0,hipY,0),body=group(pelvis),neck=group(body,0,.559,-.018),head=group(neck,0,.23,0),hat=group(head,0,.15,0);
 if(child){root.scale.set(.87,.84,.87);neck.scale.set(1.09,1.078,1.09);neck.position.y=.558}
 const hips=[],eyes=[];
 // Gathered trousers, tall gaiters, welted leather walking boots.
 form(pelvis,denim,[[-.104,.158,.123],[-.06,.22,.144],[.103,.215,.142]]);
 for(let d of [-1,1]){
   let hip=group(pelvis,d*.114,-.006,0),knee=group(hip,0,-.351,0),ankle=group(knee,0,-.342,0);
   form(hip,denim,[[-.418,.01],[-.388,.07,.077],[-.35,.089,.098],[-.308,.095,.096],[-.283,.107,.105],[-.247,.104,.106],[-.172,.116,.119],[-.08,.124,.126],[.012,.106,.109],[.052,.066]],0,16);
   seam(hip,blue,[[d*.109,-.04,.04],[d*.116,-.175,.017],[d*.109,-.28,-.008],[d*.089,-.347,0]],.0048);
   form(knee,child?'#24505d':midnight,[[-.163,.078],[-.142,.095,.098],[-.121,.099,.106],[-.083,.093,.105,.014],[-.038,.098,.106],[.012,.091,.092],[.046,.055]],0,15);
   form(knee,child?'#31727b':blue,[[-.179,.081],[-.174,.098],[-.121,.104,.109],[-.108,.094,.105]]);
   trim(knee,skyline,-.161,.101,.104,.008);
   form(knee,flax,[[-.258,.071],[-.20,.086],[-.16,.088]],0,13);
   trim(knee,'#b96738',-.2,.087,.089,.012);
   form(knee,child?'#365452':leather,[[-.373,.071,.078],[-.314,.084,.092],[-.284,.082,.089],[-.242,.092,.094],[-.23,.083,.09]],2,14);
   trim(knee,child?'#a8c198':copper,-.249,.095,.097,.02);
   form(ankle,child?'#285558':'#844427',[[-.101,.101,.159,-.061],[-.074,.105,.164,-.058],[-.048,.101,.145,-.056],[-.012,.087,.118,-.026],[.026,.081,.091],[.051,.079,.087]],2,18);
   form(ankle,child?'#75422f':sole,[[-.134,.004,.004,-.055],[-.133,.099,.166,-.058],[-.111,.11,.172,-.058],[-.094,.109,.172,-.058]],2);
   trim(ankle,'#cf8a45',-.091,.109,.17,.01,-.058);
   egg(ankle,child?'#dbc190':'#6a321f',0,-.071,-.16,.092,.041,.066,2);
   for(let k=0;k<3;k++){let y=.012-.021*k,z=-.116-.021*k;seam(ankle,'#eeb673',[[-.046,y,z+.011],[0,y+.002,z-.008],[.046,y,z+.011]],.005,5)}
   seam(ankle,bronze,[[0,.024,.084],[0,-.035,.086],[0,-.088,.106]],.01);
   cub(ankle,copper,0,-.025,.092,.057,.045,.015);
   const arm=group(body,d*.232,.422,0),elbow=group(arm,0,-.25,0),hand=group(elbow,0,-.21,0);
   form(arm,blue,[[-.318,.014],[-.287,.067],[-.245,.087,.089],[-.216,.084,.085],[-.184,.09,.094],[-.111,.092,.105],[-.056,.105,.116],[.01,.098,.106],[.056,.075,.078],[.082,.019]],0,17);
   seam(arm,cobalt,[[d*.063,.055,.035],[d*.102,-.011,.021],[d*.086,-.137,.035],[d*.078,-.227,.029]],.006);
   form(elbow,cobalt,[[child?-.136:-.173,.066],[child?-.131:-.154,.078],[-.126,.085,.087],[-.092,.081,.093],[-.068,.099,.093],[-.039,.09,.089],[0,.088],[.033,.075]],0,16);
   if(child){
     form(elbow,skin,[[-.261,.032],[-.233,.052],[-.192,.059],[-.162,.065],[-.128,.071],[-.113,.074]],3,16);
     egg(hand,skin,0,-.004,0,.056,.061,.056);
   }else form(elbow,'#e7c796',[[-.218,.064],[-.202,.077],[-.145,.086],[-.138,.08]],0,14);
   if(!child){trim(elbow,flax,-.173,.084,.084,.025);trim(elbow,'#976633',-.201,.077,.078,.009)}
   egg(hand,skin,0,-.062,-.003,.055,.076,.067);
   // Folded fingers and opposed thumb, short leather riding mitt.
   for(let k=0;k<4;k++){let z=-.046+k*.03;egg(hand,skin,-d*.009,-.102+.007*abs(k-1),z,.042,.038,.021)}
   egg(hand,rosy,-d*.035,-.063,-.044,.031,.046,.031).rotation.z=-d*.57;
   // Creased seams, folded sleeves and the clasped post horn insignia.
   for(let k=0;k<3;k++){
     let q=-.055-k*.035;
     curlStrand(arm,k===0?skyline:cobalt,[[d*.1,q+.026,.046],[d*.069,q,.083],[d*.009,q-.028,.105],[-d*.041,q-.038,.091]],k===0?.005:.0048,8,4);
     curlStrand(hip,child?'#48757a':blue,[[d*.102,q+.011,.062],[d*.081,q-.015,.099],[d*.013,q-.071,.121]],.0037,6,4)
   }
   if(child){
     form(elbow,flax,[[-.132,.085],[-.112,.098],[-.083,.102],[-.061,.094]],0,16);
     trim(elbow,'#c58549',-.078,.098,.101,.009);
     trim(elbow,'#ffdd91',-.116,.104,.107,.014);
     for(let k=0;k<2;k++)egg(elbow,gold,d*.085,-.108+.028*k,.052,.008);
     trim(knee,'#e09c41',-.192,.094,.095,.024);
     trim(knee,'#fef2bd',-.227,.085,.086,.023);
     trim(knee,'#277b78',-.238,.086,.084,.01);
     trim(ankle,'#f5c581',-.113,.112,.175,.017,-.056);
     form(hip,'#1c3f4f',[[-.305,.095,.101],[-.272,.116,.112],[-.235,.113,.114]],0,17);
     trim(hip,'#568388',-.269,.116,.115,.009);
     softBox(hip,d<0?'#416b74':'#a15837',d*.073,-.193,.091,.106,.106,.025,.009).rotation.y=d*.48;
     for(let k=0;k<4;k++)cub(hip,'#f2c48a',d*.052,-.226+.022*k,.122,.005,.011,.004);
     arm.scale.x=.96;arm.scale.z=.93;hip.scale.y=.964;
   }
   hips.push({d,hip,knee,ankle,arm,elbow,hand})
 }
 // Flared indigo jacket, seams, lapels and brass buttons.
 function folds(v,t,k){let f=1+.043*cos(7*t+.55*k)+.019*sin(13*t+.42*k);v[0]*=f;v[2]*=f;return v}
 form(body,blue,[...(child?[]:[[-.093,.256,.192],[-.079,.267,.195],[.026,.243,.175]]),[.092,.214,.156],[.158,.211,.151],[.188,.224,.162],[.247,.215,.165],[.351,.233,.171],[.412,.239,.166],[.452,.233,.146],[.497,.174,.132],[.526,.127,.109]],0,32,folds);
 form(body,child?denim:midnight,[[-.101,.001,.001],[-.099,.261,.191],[-.076,.272,.202],[-.064,.265,.192]],0,32,(v,t)=>folds(v,t,1));
 form(body,cobalt,[[.278,.221,.179],[.319,.241,.184],[.394,.255,.175],[.45,.242,.159],[.502,.177,.14],[.517,.15,.13]],0,24);
 for(let d of [-1,1]){
   seam(body,skyline,[[0,.281,.181],[d*.12,.302,.159],[d*.221,.313,.071]],.005);
   seam(body,midnight,[[d*.15,.438,-.123],[d*.111,.324,-.175],[d*.032,.232,-.18]],.012);
   seam(body,cobalt,[[d*.22,.134,-.041],[d*.225,.027,-.08],[d*.247,-.062,-.087]],.008)
 }
 const bag=group(body,0,.127,.188);
 const token=group(bag,-.118,.043,.083);
 if(child){
   // Canvas bib and crossed straps. A small chalk pocket moves with the waist.
   form(body,denim,[[-.104,.254,.193],[-.092,.286,.206],[-.056,.282,.199],[.068,.241,.187],[.157,.227,.173],[.169,.225,.17]],0,25);
   form(body,'#df7425',[[.146,.218,.159],[.199,.242,.181],[.25,.226,.174],[.346,.248,.175],[.388,.251,.178]],0,26,folds);
   trim(body,'#548889',.143,.232,.183,.018);
   trim(body,'#123540',.095,.237,.184,.035);
   for(let d of [-1,1]){
     for(let side of [-1,1]){
       let edge=(w)=>[[d*.172+w,.505,0],[d*.15+w,.46,.134*side],[d*.117+w,.352,.181*side],[d*(side>0?.016:.108)+w,.239,.199*side],[d*(side>0?-.137:.108)+w,.134,.171*side]];
       for(let k=-1;k<=1;k++)tube(body,k?'#184456':'#2c6372',edge(k*.026),.023,14,6,0);
       for(let k of [-1,1])seam(body,'#a6bb9b',edge(k*.026).map(([x,y,z])=>[x,y,z+.023*side]),.0028);
     }
     egg(body,bronze,d*.178,.105,.156,.019);
     egg(body,light,d*.178,.105,.162,.014);
     buckle(body,d*.128,.368,.198,.083,.047);
     trim(hips[(d+1)/2].arm,'#a94a25',-.149,.098,.104,.021);
   }
   softBox(body,'#204c5e',0,.228,-.179,.275,.25,.053,.026);
   softBox(body,'#386d76',0,.197,-.217,.192,.119,.026,.009);
   for(let d of [-1,1]){
     egg(body,gold,d*.105,.324,-.205,.018,.019,.012);
     seam(body,'#92b2a1',[[d*.112,.298,-.204],[d*.113,.211,-.206],[d*.114,.14,-.201]],.003);
     seam(body,'#e7c680',[[d*.09,.235,-.231],[d*.084,.16,-.232],[d*.003,.151,-.234]],.0029)
   }
   softBox(body,'#cc693b',.041,.218,-.232,.063,.058,.01,.004).rotation.z=.2;
   softBox(bag,'#173b52',0,-.024,.01,.306,.174,.055,.022);
   softBox(bag,'#316778',0,-.047,.041,.269,.117,.037,.014);
   softBox(bag,'#d28a47',0,.011,.06,.278,.018,.014,.004);
   for(let d of [-1,1]){
     seam(bag,'#d8c190',[[d*.122,-.004,.061],[d*.116,-.077,.061],[0,-.096,.063]],.003);
     egg(bag,gold,d*.132,.01,.064,.012);
   }
   for(let j=0;j<3;j++){
     let chalk=group(bag,.017+j*.04,.022,.026);chalk.rotation.z=.24-.43*j;
     let c=['#e52919','#fab11a','#59c6b8'][j],h=.118+.034*j;
     form(chalk,c,[[0,.023],[h,.023],[h+.045,.007],[h+.046,.002]],2,10);
     trim(chalk,flax,h*.56,.025,.025,.062);
     trim(chalk,c,h*.56,.026,.026,.028);
   }
   for(let j=0;j<12;j++){
     let a=j*tau/12;
     egg(token,j%2?'#f89915':'#ffe265',.053*sin(a),.053*cos(a),.018,.018,.042,.016,2).rotation.z=-a
   }
   egg(token,'#793620',0,0,.036,.05,.05,.023);
   for(let k=0;k<7;k++)egg(token,'#dc8b33',.025*sin(k*tau/7),.025*cos(k*tau/7),.054,.007);
   token.visible=reward;
 }
 // Sculpted face. A warmer jaw and brows keep the expression legible in shade.
 form(head,skin,[[-.241,.012,.014,-.055],[-.23,.092,.106,-.054],[-.207,.144,.159,-.031],[-.169,.187,.198,-.008],[-.101,.224,.222,.001],[-.051,.235,.229,.002],[.002,.242,.225,.002],[.078,.242,.224,.008],[.14,.232,.211,.012],[.22,.151,.172,.02],[.249,.022,.022]],3,32);
 egg(head,skin,0,-.09,-.22,.027,.028,.026);
 tube(head,'#8e4531',child?[[-.064,-.128,-.209],[-.014,-.152,-.213],[.048,-.137,-.21]]:[[-.054,-.137,-.207],[0,-.15,-.21],[.052,-.132,-.207]],.0059,12,6);
 for(let d of [-1,1]){
   egg(head,skin,d*.226,-.083,-.023,.048,.073,.051);
   egg(head,rosy,d*.242,-.081,-.052,.027,.044,.026);
   const eye=group(head,d*.096,-.044,-.204);eye.rotation.y=-d*.408;
   egg(eye,'#361d20',0,0,.001,.042,.06,.012);
   egg(eye,'#ffefce',0,-.005,-.003,.04,.051,.014);
   egg(eye,'#312328',-d*.002,-.003,-.008,.031,.051,.011);
   egg(eye,'#45604e',-d*.002,-.008,-.012,.026,.043,.012);
   egg(eye,'#152431',-d*.003,.002,-.017,.021,.039,.012);
   egg(eye,'#fff9d5',.007,.015,-.028,.010,.011,.004);
   egg(eye,flax,-.009,-.027,-.025,.004,.004,.002);
   eyes.push(eye);
   if(child)curlStrand(head,chestnut,[[d*.052,.042,-.218],[d*.098,.055,-.204],[d*.131,.051,-.186],[d*.161,.039,-.163]],.009,9,5);
   for(let i=0;i<5;i++){let x=.073+i*.019,y=-.108-.012*sin(i*2.4),a=x/.222,z=-.222*sqrt(1-a*a);
     egg(head,'#ae5e35',d*x,y,z,.0038,.0039,.0034)}
 }
 form(head,child?'#7f3815':'#afa58a',[[-.19,.009,.01,.113],[-.163,.169,.101,.115],[-.123,.233,.144,.112],[-.08,.247,.166,.09],[.016,.252,.219,.049],[.088,.253,.248,.014],[.215,.228,.223],[.241,.031,.052]],0,28);
 // Individually curved locks, following the grain of the crown.
 for(let i=0;i<21;i++){
   let a=-2.17+4.34*i/20,ex=sin(a),ez=cos(a),low=(child?-.114:-.179)-.06*rnd()+max(0,abs(a)-1.31)*.169;
   let axis=rnd()-.5,radius=.047+rnd()*.022;
   let curl=(v,t)=>{let rr=.237+.022*sin(t*pi*1.23)+v+.018*sin(t*8+axis*3)*t*t-.016*t*t,turn=(child?.061:.041)*sin(t*4+axis*2)+.058*sin(t*8+3*axis)*t*t;return [ex*rr+ez*turn,mix(.169,low,t)+.012*sin(t*6+axis*2),ez*rr+.036-ex*turn]};
   let lock=[0,.3,.57,.75,.9,1].map(v=>curl(0,v));
   curlStrand(head,child?['#923d13','#b45212','#703216'][i%3]:['#e1d0ae','#bca588','#fff1dc'][i%3],lock,child?radius:.034,13,8);
   curlStrand(head,child?'#eb9536':'#fff3d1',[.1,.35,.58,.73,.84].map(v=>curl((child?radius:.034)*(.97-.57*smoothstep(.63,.94,v)),v)),.0042,9,4)
 }
 if(child)for(let i=-3;i<=3;i++){
   let x=i*.051,z=-.252+.051*(i*i/9),drift=i===-3?-.032:.038+.012*sin(3*i),bottom=.06+.023*sin(i*2+.1)-.026*(i*i/9);
   let lock=[[x-.034,.181,z+.029],[x-.026,.142,z-.003],[x,.108,z-.004],[x+drift*.34,.078,z+.002],[x+drift,bottom,z+.014]];
   curlStrand(head,child?i%2?'#9f4515':'#b65c23':i%2?'#6c2818':'#84381a',lock,.038,13,8);
   curlStrand(head,child?'#e5852d':'#af5024',[[x-.029,.162,z-.021],[x-.025,.131,z-.041],[x,.104,z-.041],[x+.015,.078,z-.012]],.0035,8,4)
 }
 if(child){
   // Windblown honey curls. Each tuft tapers around a different spiral.
   for(let j=0;j<39;j++){
      let row=floor(j/13),a=(j%13+.38*row)*tau/13,s=sin(a),c=cos(a),f=rnd(),b=rnd();
      let rad=.09+.076*row+.034*f,y=.263-.058*row+.055*f;
      let lock=(t,drift=0)=>{
        let turn=.59*sin(t*4+.92*f)+a;
        let r=rad+.107*t-.033+.031*sin(6*t+f);
        return [sin(turn)*r,y+.076*sin(t*pi*1.18+.33*b)-.046*t*t+drift,cos(turn)*r+.024]
      };
      curlStrand(head,['#733213','#bc5920','#8f401b','#a44b19'][j%4],[0,.24,.47,.69,.92,1].map(t=>lock(t)),.066+b*.023,12,7);
      curlStrand(head,j%3?'#e1802e':'#ffb654',[.14,.35,.54,.68,.8].map(t=>lock(t,.065-.022*t)),.008,8,4)
   }
   for(let j=0;j<5;j++){
     let x=-.125+.029*j;
     curlStrand(hat,j%2?'#c46119':'#974017',[[x,.078,.047],[x+.062,.154,.045],[x+.092,.229+.015*j,.072],[x+.171,.265+.004*j,.058],[x+.226,.214+.017*j,.042]],.029-.003*j,13,7);
   }
   for(let j=0;j<3;j++)egg(head,'#b46e36',.13+.021*j,-.092-.012*(j%2),-.18+.018*j,.01,.011,.009);
   tube(head,flax,[[-.031,-.143,-.212],[-.012,-.147,-.212],[.016,-.142,-.212]],.0042,8,4);
 }
 if(!child){
   // The older painter wears a linen shirt and a woven, slightly upturned sun hat.
   form(body,flax,[[.425,.143,.156],[.49,.182,.16],[.56,.139,.12],[.6,.125,.12]],0,28);
   for(const d of [-1,1]){
     curlStrand(body,'#12416b',[[d*.13,.503,-.095],[d*.169,.439,-.127],[d*.115,.33,-.159],[d*.012,.195,-.173]],.046);
     curlStrand(body,'#599cbb',[[d*.137,.488,-.128],[d*.157,.415,-.167],[d*.079,.304,-.192],[d*.012,.195,-.173]],.009);
     for(let k=0;k<4;k++)egg(body,'#e6ae54',d*.036,.26-.093*k,-.167,.012,.012,.008,2);
     for(let j=0;j<6;j++){
       const x=.207+.008*j;
       curlStrand(head,j%2?'#ffedc0':'#bba185',[[d*.18,.143,-.159+j*.034],[d*x,.075,-.15+j*.033],[d*(x+.012),-.019,-.105+j*.026],[d*.222,-.095,-.071+j*.027]],.032,10,6);
     }
     curlStrand(head,'#fff6de',[[d*.044,.043,-.229],[d*.082,.047,-.225],[d*.131,.037,-.201],[d*.165,.017,-.175]],.013);
     curlStrand(head,'#c57547',[[d*.064,-.088,-.218],[d*.105,-.098,-.205],[d*.148,-.087,-.176]],.004);
   }
   egg(head,skin,0,-.072,-.231,.035,.055,.043);
   // The beard follows the cheek and tapers beneath the smile.
   for(let k=-16;k<=16;k++){
     const a=k/16,x=.221*sin(1.39*a),q=abs(a),z=-.193*cos(1.35*a),y=-.186+.13*q*q;
     const locks=[[x,y+.031,z+.01],[x*.94,y-.029,z-.023],[x*.81,-.286+.105*q*q,z-.023],[x*.77+.011*sin(k*5),-.333+.109*q*q+.023*rnd(),z-.037]];
     curlStrand(head,['#ebc683','#efe4c7','#fff4d4','#b89571'][Math.abs(k)%4],locks,.031,10,6);
     curlStrand(head,'#fff5cc',locks.map(([a,b,c])=>[a*1.07,b,c-.025]),.005,7,4)
   }
   for(const d of [-1,1])for(let k=0;k<4;k++){
     const x=.003*k;
     curlStrand(head,k%2?'#f7d69b':'#fff0c4',[[d*.008,-.122+x,-.235],[d*.047,-.122+x,-.238],[d*.088,-.143+x,-.225],[d*.12,-.168+x,-.211]],.014,10,6)
   }
   hat.position.y=.134;hat.rotation.set(.12,0,.055);
   const brim=([x,y,z],a)=>[x,y+.017*sin(3*a)+.022*cos(a*2),z];
   form(hat,'#e8ac45',[[-.029,.245,.262],[-.038,.37,.392],[-.032,.477,.487],[-.012,.488,.495],[.003,.471,.483],[-.008,.359,.396],[.003,.243,.27]],1,54,brim);
   form(hat,'#ffda73',[[-.026,.486,.495],[-.013,.492,.498],[-.003,.485,.491]],1,54,brim);
   form(hat,'#f2b951',[[-.016,.277,.294],[.067,.279,.28],[.146,.245,.254],[.174,.199,.202],[.162,.083,.08],[.16,.001]],1,44);
   trim(hat,'#863c27',.032,.308,.337,.062,0,0);
   trim(hat,'#ee8d36',.06,.309,.338,.009);
   for(let k=0;k<19;k++){
     const a=k*tau/19;
     seam(hat,'#a5652d',[[.465*sin(a),-.017+.017*sin(3*a)+.022*cos(a*2),.487*cos(a)],[.485*sin(a+.02),-.015+.017*sin(3*a)+.022*cos(a*2),.502*cos(a+.02)]],.003,4)
   }
 }
 if(child){
 // Wrapped cravat and fluttering, gold-pinstriped tails.
 form(body,'#14817b',[[.442,.152,.181],[.459,.198,.198],[.506,.212,.198],[.547,.207,.182],[.596,.163,.151]],2,28,([x,y,z],a,k)=>[x,y+.023*sin(a-.4)+.008*sin(a*3+k),z]);
 form(body,scarlet,[[.489,.212,.201],[.512,.22,.205],[.533,.214,.203]],2,28,([x,y,z],a)=>[x,y-.026*sin(a+.12),z]);
 egg(body,crimson,-.121,.52,.164,.093,.086,.085,2);
 egg(body,scarlet,-.134,.531,.18,.09,.064,.079,2).rotation.z=.47;
 }
 const tails=[],rows=30,cols=7;
 for(let l=0;child&&l<2;l++){
   let g=new T.BufferGeometry(),P=[],C=[],I=[],uv=[];
   for(let i=0;i<=rows;i++)for(let k=0;k<cols;k++){
     let a=i*cols+k,oc=new T.Color(child?(i===rows-2?'#fff5aa':['#115865','#24847d','#30ae98','#45cbb5','#41baac','#249698','#ffd65b'][k]):i===rows-2?'#ffbb56':k===0?'#a51215':k===cols-1?'#ff8a3f':['#de271c','#ff4322','#f23417','#d82312','#f53c1f'][k-1]);
     P.push(0,0,0);C.push(oc.r,oc.g,oc.b);uv.push(.016+i/rows*.467,.011+k/(cols-1)*.466);
     if(i&&k)I.push(a-cols-1,a-cols,a,a-cols-1,a,a-1)
   }
   attr(g,'position',P,3);attr(g,'color',C,3);attr(g,'uv',uv,2);g.setIndex(I);
   const m=mesh(body,g,silk);m.frustumCulled=false;tails.push(g.attributes.position)
 }
 bake();
 let fall=0,fallSpeed=0,wasAir=false,airPose=0;
 function reset(){fall=fallSpeed=airPose=0;wasAir=false}
 return {root,token,reset,pose,rig:{pelvis,hipY,body,neck,head,hat,hips,bag,eyes,ribbons}};
 function pose(dt){
   let {s,x,y,air,wings,vx,speed,stride,tumble,vy}=state,h=ground(x,s),rest=phase==='intro'&&chapter!==2,slip=clamp(vx*.065,-.53,.53);
   if(child)stride*=1.128;
   const visiting=phase==='museum',walking=visiting||(chapter===0||chapter===3)&&state.walk;
   let pace=rest?0:clamp(speed/(walking?2.45:13)),step=sin(stride),rock=cos(stride),breath=sin(clock*3.22);
   if(!air&&wasAir&&!rest){fall=.059;fallSpeed=.25}
   wasAir=air;fallSpeed+=dt*(-fall*95-fallSpeed*17);fall=clamp(fall+fallSpeed*dt,0,.1);
   if(rest||dt>.11)fall=fallSpeed=0;
   airPose=rest?0:approach(airPose,air?1:0,12,dt);
   const ride=chapter===1&&!visiting;
   const run=pace*(1-airPose),idle=(1-pace)*(1-airPose),fl=wings,quick=child?1.23:1,lean=state.dash>0?.11:0;
   set(hero,x,y,-s);set(shade,x+.08,h+.085,-s+.042);shade.material.opacity=.85/(1+max(0,y-h)*.23);
   hero.rotation.set(0,-slip*.93+(rest?-.14:0),-slip*.33);
   pelvis.position.set(.009*run*rock,hipY+.008*idle+run*quick*(.026+.023*cos(2*stride-2.51))-.029*tumble-fall,0);
   pelvis.rotation.set(0,.103*step*run,-.041*rock*run+.038*idle);
   body.rotation.set(-.042*idle-.204*quick*run-lean-(.17+.42*fl)*airPose-.29*tumble-.81*fall,-.24*step*run+.026*idle*sin(clock*1.35),.052*rock*run-.036*idle);
   body.position.y=.006*breath*idle;
   neck.rotation.set(.07+.067*run+.16*airPose+.024*breath,.1*step*run+.22*idle*sin(clock*.86),.018*cos(clock*.72)-.029*run*rock);
   hat.rotation.set(.026+.024*run*sin(2*stride)+.012*breath+.044*fl,0,-.061+.016*run*rock);
   if(child){
     hat.rotation.z+=.115*run*sin(stride*2.0)+.048*breath;
     neck.rotation.z+=.073*idle*sin(clock*.94)-.024*run*rock;
     neck.rotation.x+=.017*run*sin(stride*2)+.065*idle*cos(clock*1.27)
   }
   for(let o of eyes)o.scale.y=1-.968*max(0,1-abs((clock+1.31)%3.97-1.55)/.092);
   if(child){
     bag.rotation.set(0,.025*run*step,.022*rock*run);
     token.rotation.z=.18*breath+.3*run*rock
   }else{
   bag.rotation.set(-.045-.168*run*abs(step)-.15*fl,.046*step*run,.135+.087*rock*run);
   bag.position.y=.1+.018*run*cos(stride*2+.4);
   }
   for(let {d,hip,knee,ankle,arm,elbow,hand} of hips){
     let p=step*d,back=max(0,-rock*d),up=max(0,rock*d),jump=d*(1-.68*fl),swing=clamp(vy*.042,-.27,.32);
     hip.rotation.x=idle*(.078+.097*d)+run*((child?.892:.788)*p+.31)+airPose*(.22+.65*jump+swing+.15*fl);
     knee.rotation.x=-idle*(.095+.018*d)-run*(.18+.96*up+.36*back)-airPose*(.74+.196*jump+.19*swing);
     // Rock the free ankle, then level the sole during the loaded part of the stride.
     let plant=smoothstep(.14,.78,back);
     let footPitch=mix(-.186+.295*p-.32*up,-hip.rotation.x-knee.rotation.x+.041*p,plant);
     ankle.rotation.set((.017-.08*d)*idle+run*footPitch-airPose*(.29+.13*fl),-.09*d,-.021*d);
     arm.rotation.x=idle*(.11*d+.048*breath)+run*(-p*.78-.362)+airPose*(-.22-.12*fl-.53*jump);
     arm.rotation.z=d*(idle*(.187+.036*breath)+run*(.228-.053*p)+airPose*(.82+.68*fl+.048*breath));
     elbow.rotation.x=.23*idle+run*(1.036-.31*p)+airPose*(.35-.244*fl);
     hand.rotation.x=-.082+run*.093*p;
     if(child&&idle){arm.rotation.z+=.106*d*idle;elbow.rotation.x+=.237*idle*(1+d*.78)}
     hand.rotation.z=0
   }
   if(ride){
     // Bend both knees around a fixed footprint on the animated board.
     const crouch=.322+.094*abs(slip)+.12*airPose+.052*sin(clock*3.6)+fall+.045*tumble;
     hero.rotation.set(-.02+.027*cos(clock*5)-vy*.011,-.3-vx*.036,-vx*.024);
     pelvis.position.set(0,(child?.667:.693)*cos(crouch)*cos(.263)+.139+.047/root.scale.y,0);
     pelvis.rotation.set(0,-.43,0);body.rotation.set(-.12-airPose*.089,.21,-.33*slip-.06*sin(clock*1.74));
     neck.rotation.y=.48;for(let {d,hip,knee,ankle,arm,elbow} of hips){
      hip.rotation.set(crouch,0,.263*d,'ZXY');knee.rotation.x=-2*crouch;ankle.rotation.set(crouch,-.043*d,-.263*d);
      arm.rotation.set(-.32+d*.52,0,d*(1.19+.14*sin(clock*1.7)+.23*airPose)+.39*slip);elbow.rotation.x=.17
     }
   }else{for(let {hip} of hips){hip.rotation.y=0;hip.rotation.z=0}}
   if(walking){
     hero.rotation.set(0,state.facing||0,0);slip=0;
     const jog=visiting?0:smoothstep(3.4,7.5,speed),strideWeight=run*(1-jog);
     pelvis.position.x=mix(.026*run*step,pelvis.position.x,jog);
     pelvis.position.y=mix(hipY+.011+run*(.005+.014*cos(stride*2))-fall,pelvis.position.y,jog);
     body.rotation.set(mix(-.032-.052*run-.14*airPose,body.rotation.x,jog),mix(-.2*run*step,body.rotation.y,jog),mix(.028*run*rock,body.rotation.z,jog));
     for(const {d,hip,knee,ankle,arm,elbow} of hips){
       let p=step*d,up=max(0,rock*d);
       hip.rotation.x=mix(hip.rotation.x,.43*p+.085+.14*up,strideWeight);
       knee.rotation.x=mix(knee.rotation.x,-.105-.72*up,strideWeight);
       ankle.rotation.x=mix(ankle.rotation.x,-hip.rotation.x-knee.rotation.x-.35*up+.13*p,strideWeight);
       arm.rotation.x=mix(arm.rotation.x,-.35*p-.125,strideWeight);
       elbow.rotation.x=mix(elbow.rotation.x,.31-.106*p,strideWeight);
     }
   }
   if(visiting){neck.rotation.x+=.27*idle;neck.rotation.y+=.064*idle*sin(clock*.67);body.rotation.x+=.061*idle}
   ribbons(rest||walking,speed,slip,fl);
 }
 function ribbons(rest,speed,slip,fl,gust=0,clockTime=clock,shorten=1){
   for(let l=0;l<2;l++){
     let a=tails[l],side=l?1:-1;
     for(let i=0;i<=rows;i++){
       let f=i/rows,t=f*(l?.74:1)*(child?.73:1)*shorten,wave=sin(9*t-clockTime*(rest?3.9:7.8)+l)*f;
       let cx=-.135+side*t*(.63+1.59*fl)+wave*.17-.72*slip*t+gust*t*t;
       let cy=.534+(.132+.135*fl)*wave+.199*t-(rest?.49:.232)*f*f*shorten+.176*sin(clockTime*4-f*4)*f-.381*fl*f;
       for(let k=0;k<cols;k++){
         let j=k*2/(cols-1)-1,w=j*(l?.067:.1)*(1-.17*f),z=.196+t*(rest?1.06:1.4+speed*.032);
         let q=clockTime*5.3+t*8+l;
         a.setXYZ(i*cols+k,cx+w*(.823+.165*cos(q)),cy+w*sin(q)+.012*sin(k*1.86+q)*f,z-(i===rows?.129*(1-abs(j)):0))
       }
     }
     a.needsUpdate=true
   }
 }
 }
})();

function setRunnerToken(on){runners.token(on)}
function updateHero(dt){runners.pose(dt)}


function glowTexture(){
 return canvasTex(128,128,g=>{let p=g.createRadialGradient(64,64,3,64,64,62);p.addColorStop(0,'#fffed2ff');p.addColorStop(.38,'#fff45991');p.addColorStop(.71,'#ffe55738');p.addColorStop(1,'#ffa80700');g.fillStyle=p;g.fillRect(0,0,128,128)})}
const halo=glowTexture(),glowMat=new T.SpriteMaterial({map:halo,opacity:.33,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
function glow(p,x,y,z,w){let f=add(p,new T.Sprite(glowMat),x,y,z);f.scale.setScalar(w);return f}
const bright=basic(0xffc003),white=basic(0xfff6ce);
const section=(s)=>lifts.findIndex(l=>s>=l&&s<l+airSpan);
function arch(d){const u=clamp(d/airSpan);return 10.8*sin(pi*(u+.34*u*(1-u)))}
function airLine(l,d){let p=clamp(d/airSpan);return mix(ground(path(l),l),ground(path(l+airSpan),l+airSpan),p)+max(0,arch(d))}
// Each coin is a raised, curved smear of oil with darker ochre underpainting,
// a luminous ridge and a dry-brush split at the point. No radial flash.
const runningProps=group();
function courseVisible(show){
 runningProps.visible=!!show;
 if(!show){for(const b of bursts)b.obj.visible=false;for(const p of streams)p.l.visible=false}
}
const goldStroke=(()=>{
 const layer=courseStrokes();
 function mark(lo,hi,cut,span,height,tone,split=0){
  layer.line(20,(p,edge)=>{
   const f=mix(lo,hi,p),round=pow(max(0,sin(pi*f)),.43)*(1.36-.54*f);
   const tooth=.009*(sin(p*41+span)+.39*cos(p*67));
   const width=span*pow(max(0,sin(p*pi)),.2);
   const offset=(.164*cut+width*edge+tooth)*round+split*f*f;
   return [.103*sin(f*5.21-.75)+offset,.89*(f-.5)+.094*offset+.019*cos(f*19+cut),height+.041*round+.021*edge*width]
  },tone)
 }
 mark(0,1,.0,.228,-.034,'#70300b');
 mark(.014,.995,.03,.201,-.018,'#c95d05');
 mark(.037,.993,.08,.155,-.002,'#ffbe08');
 mark(.09,.96,.17,.101,.014,'#ffdb22');
 mark(.15,.91,-.085,.073,.025,'#fff47a');
 mark(.04,.995,.86,.033,.031,'#fff475',.014);
 mark(.13,.994,-.87,.027,.047,'#f78a04',-.011);
 mark(.21,.94,-.28,.018,.053,'#fffde1');
 mark(.16,.81,.33,.012,.052,'#ffb40b');
 mark(.07,.96,.62,.014,.045,'#ffffd2');
 mark(.2,.78,-.6,.015,.052,'#feaf00');
 mark(.5,.97,-.02,.02,.058,'#fffdd6',-.01);
 mark(.72,1,.20,.041,.027,'#ffc318',.13);
 mark(.69,.96,-.43,.039,.019,'#ffe74a',-.17);
 mark(.08,.83,-.88,.021,.043,'#dd700b',-.12);
 mark(.46,.965,.92,.017,.055,'#ffdc61',.13);
 // The parallel raised strips form one warm-edged sweep.
 const g=layer.make(),mat=basic(0xffffff,{vertexColors:true,side:T.DoubleSide});
 const root=new T.Group();
 mesh(root,g,mat);
 const shimmer=glow(root,0,.0,-.10,1.27);shimmer.material=glowMat.clone();shimmer.material.opacity=.184;
 return root
})();
const drops=[];
function pickup(s,h=0,offset=0){
 const x=path(s)+offset,i=section(s),floorY=ground(x,s);
 const y=(i===-1?floorY:max(floorY,airLine(lifts[i],s-lifts[i])))+1.095+h;
 const obj=add(runningProps,goldStroke.clone(),x,y,-s);
 drops.push({obj,s,x,y,taken:false,sky:i!==-1})
}
function goldChain(center,count,gap,hop=false){
 for(let j=0;j<count;j++){
  const t=j/(count-1),delta=gap*(j-(count-1)*.5);
  // 8.25 m/s jump, 20.5 m/s² gravity: apex around 3.6 m beyond the takeoff.
  const rise=hop?1.47*max(0,1-(delta/5.05)**2):sin(t*pi)*.148;
  pickup(center+delta,rise,.15*sin(t*pi*1.7))
 }
}
// Each unbroken run of colour leads to a decision. Leave space around paint and letters.
const rails=[28,207,356,562,682,809,981];
goldChain(13.5,4,3.65);
for(let s of rails)goldChain(s,4,3.17,true);
for(let l of lifts){goldChain(l+23.5,3,4.12);goldChain(l+41.5,3,4.14)}
for(let s of [50,94,234,273,307,341,420,535,603,645,717,755,788,839,862,957])goldChain(s,3,3.55);
drops.sort((a,b)=>a.s-b.s);
// Small, fixed cutouts share a draw call per object, even with many painted edges and pegs.
function courseBatch(root){
 const pos=[],norm=[],color=[],pieces=[];
 root.updateMatrixWorld(true);
 for(const obj of root.children){
  if(!obj.isMesh||obj.material.map||obj.material.transparent)continue;
  const g=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone();
  obj.updateMatrix();g.applyMatrix4(obj.matrix);
  const tint=obj.material.color;
  for(let i=0;i<g.attributes.position.count;i++)color.push(tint.r,tint.g,tint.b);
  pos.push(...g.attributes.position.array);norm.push(...g.attributes.normal.array);
  pieces.push(obj);g.dispose();
 }
 if(!pieces.length)return;
 pieces.forEach(p=>root.remove(p));
 const g=new T.BufferGeometry();attr(g,'position',pos,3);attr(g,'normal',norm,3);attr(g,'color',color,3);
 mesh(root,g,new T.MeshLambertMaterial({vertexColors:true}));
}
const oatWood=new T.MeshLambertMaterial({map:canvasTex(512,64,g=>{
 const pal=['#804821','#e1a55f','#873d19','#552e1b','#ffc77a','#954518'];
 g.fillStyle='#ab6529';g.fillRect(0,0,512,64);
 for(let i=0;i<185;i++){
  let x=r(-140,512),y=r(-5,64),l=r(23,212);g.fillStyle=choice(pal);g.globalAlpha=r(.29,.74);
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.44,y-4,x+l,y+r(-1,2));g.quadraticCurveTo(x+l*.5,y+r(-1,7),x,y);g.fill()
 }
 g.globalAlpha=1;g.fillStyle='#ffcc80';g.fillRect(0,1,512,4);g.fillStyle='#613014';g.fillRect(0,59,512,5)
})});
function coursePost(obj,xx,height,tilt){
 let post=box(obj,oatWood,xx,height/2-.31,0,height,.215,.21);post.rotation.z=pi/2+tilt;
 const top=height-.31,axis=xx-sin(tilt)*height/2;
 box(obj,'#de4526',axis,top-.167,0,.236,.3,.226).rotation.z=tilt;
 box(obj,'#fff1cf',axis,top-.174,0,.24,.071,.232).rotation.z=tilt;
 box(obj,'#ebaf62',axis,top+.003,0,.247,.053,.244).rotation.z=tilt
}
const fences=[];
for(let s of rails){
 let x=path(s),h=ground(x,s),obj=group(runningProps,x,h,-s);let w=s===78?4.8:5.45;
 for(let sign of [-1,1])coursePost(obj,sign*w*.45,1.64+sign*.046,-.033*sign);
 for(let j=0;j<2;j++){
  let v=j?.69:.25,tilt=j?.016:-.032;
  box(obj,oatWood,0,v,.157,w,j?.273:.185,.132).rotation.z=tilt;
  for(let sign of [-1,1]){
   let xx=sign*w*.454,yy=v+xx*tilt;
   box(obj,'#ffe3a3',xx,yy,.15,.056,j?.295:.201,.18).rotation.z=sign*.16;
   box(obj,'#c89658',xx+.061,yy,.15,.044,j?.295:.201,.18).rotation.z=sign*.13;
   ball(obj,'#324443',xx-.097*sign,yy,.222,.039,.039,.02);
  }
 }
 for(let k=-1;k<=1;k++)for(let sign of [-1,1]){
  const xx=k*1.19+sign*.143,yy=.702+xx*.016;
  box(obj,'#703620',xx,yy-.017,.227,.37,.102,.012).rotation.z=-sign*.48;
  box(obj,'#fff1be',xx,yy,.241,.35,.082,.013).rotation.z=-sign*.48
 }
 courseBatch(obj);
 fences.push({x,s,h,w,obj,hit:false,done:false})
}
// Swept ribbon meshes. Adjacent fine filaments track the same brush as the broad mark.
function courseStrokes(){
 const points=[],colors=[],indices=[];
 function line(steps,curve,color){
  const c=new T.Color(color);
  for(let k=0;k<=steps;k++){
   const j=points.length/3;
   for(let side of [-1,1]){
    const f=k/steps,p=curve(f,side);
    points.push(...p);
    const lum=side>0?1:.83;
    colors.push(c.r*lum,c.g*lum,c.b*lum)
   }
   if(k)indices.push(j-2,j-1,j,j-1,j,j+1)
  }
 }
 function make(){
  const g=new T.BufferGeometry();attr(g,'position',points,3);attr(g,'color',colors,3);g.setIndex(indices);return g
 }
 return {line,make}
}
const winds=[];
function makeWind(s,i){
 let x=path(s),y=ground(x,s),obj=group(runningProps,x,y,-s),w=i===0?5.9:i===1?3.25:2.68;
 const paint=courseStrokes();
 for(let j=0;j<9;j++){
  let angle=j*2.4,y0=-.25+(j%3)*2.45,len=4.1+(j%4)*.58,rad=2.21+.39*sin(j*4.13),size=.066+.024*cos(j*1.37);
  for(let b=0;b<3;b++){
   let shift=[0,.126,-.11][b];
   paint.line(31,(f,side)=>{
    let h=y0+f*len,a=angle+f*4.6,rr=rad*(1+.026*h)+.105*sin(a*2.2+j)+b*.024,
        thickness=pow(sin(f*pi),.69)*size*[1,.45,.29][b];
    return [cos(a)*rr,h+shift+side*thickness,sin(a)*rr]
   },b===1?0x79d4bc:b===2?0xffdf98:0xffffdf)
  }
 }
 let vortex=mesh(obj,paint.make(),new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:`
 attribute vec3 color; varying vec4 pigment;uniform float time;
 void main(){vec3 p=position; p.y+=.21*sin(time*2.+p.y*.4);float a=(1.-smoothstep(7.,11.,p.y))*smoothstep(.0,1.,p.y);
 pigment=vec4(pow(color,vec3(.4545)),a*.93);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`varying vec4 pigment;void main(){gl_FragColor=pigment;}`}));
 let arrows=group(obj);
 for(let j=0;j<3;j++)for(let t of [-1,1]){
  let a=(1-j*.1),xx=t*.42*a,yy=1.72+j*.62;
  box(arrows,'#17655e',xx,yy-.04,2.43,1.119*a,.19,.055).rotation.z=-t*.59;
  box(arrows,'#fff8c6',xx,yy+.016,2.477,1.065*a,.133,.056).rotation.z=-t*.59
 }
 courseBatch(arrows);
 let floorRing=mesh(obj,new T.RingGeometry(2.42,2.57,54),basic('#fff4c0',{side:T.DoubleSide}),0,.61,0);floorRing.rotation.x=-pi*.5;
 winds.push({x,y,s,w,obj,vortex,arrows,passed:false})
}
lifts.forEach(makeWind);
const windRings = [];
{
 const contour=courseStrokes(),accents=courseStrokes();
 function ribbon(layer,start,span,radius,width,tint,z,bend=0){
  layer.line(Math.max(10,Math.ceil(span*17)),(f,side)=>{
   const a=start+span*f,flow=sin(pi*f),w=width*(span>=tau?1:flow**.62);
   let radiusAt=radius+w*side+bend*sin(f*tau)+.009*sin(a*7)+.006*cos(a*9);
   return [cos(a)*radiusAt,sin(a)*radiusAt,z+.036*sin(a*3)]
  },tint)
 }
 // A dark lower rim keeps the hollow centre legible over both clouds and wheat.
 ribbon(contour,0,tau,2.047,.089,0x0e5754,0);
 ribbon(contour,0,tau,2.027,.053,0x64d4b2,.012);
 for(let k=0;k<4;k++){
  let a=k*pi/2;
  ribbon(contour,a-.18,1.47,2.116,.078,0x20897d,.019,.038);
  ribbon(contour,a-.21,1.57,2.084,.065,0xfff8d4,.03,.042);
  ribbon(contour,a+.06,1.02,2.21,.026,0x7dd9c5,.034,.034);
  ribbon(accents,a+.63,.91,2.22,.048,0xffedac,.061,.056);
  ribbon(accents,a+.16,1.23,2.303,.022,0x1e887b,.059,-.052);
  ribbon(accents,a+.88,.45,2.34,.022,0xfff4cc,.067,.037);
  // Gilded lozenges catch the wind along the four points of the outer crest.
  for(let j=0;j<3;j++){
   const t=a+(j-1)*.106,l=j===1?.185:.069;
   accents.line(8,(f,side)=>{
    const u=(f-.5)*l*2,z=2.24+u,wide=side*l*.46*(1.-abs(f*2.-1));
    return [cos(t)*z-sin(t)*wide,sin(t)*z+cos(t)*wide,.10]
   },j===1?0xffc050:0xffffe8)
  }
 }
 const base=contour.make(),edge=accents.make();
 for(const l of lifts)for(const d of [14,32,49]){
  const s=l+d,x=path(s),y=airLine(l,d)+1.05,obj=group(runningProps,x,y,-s);
  const m=basic(0xffffff,{side:T.DoubleSide,transparent:true,vertexColors:true,depthWrite:false});
  m.forceSinglePass=true;
  const band=mesh(obj,base,m),trim=mesh(obj,edge,m);
  band.renderOrder=2;trim.renderOrder=3;
  windRings.push({x,y,s,obj,hit:false,done:false,index:windRings.length,band,trim})
 }
}
// Thin awns tumble at their centres and fade before reaching the camera.
let flakes=new T.BufferGeometry(),flP=[],flC=[],flE=[],flI=[];
for(let i=0;i<365;i++){
 let x=r(-16,16),y=r(.18,11),s=r(0,57),w=r(.018,.052),idx=flP.length/3;
 let c=choice([0xffe897,0xfff4c6,0xeab333,0xfce38b]);
 for(const [u,v] of [[-.98,0],[-.14,.22],[.2,-.26],[1,.11]]){
  flP.push(x,y,-s);flE.push(w*u,w*v);flC.push(c>>16&255,c>>8&255,c&255)
 }
 flI.push(idx,idx+1,idx+2,idx+2,idx+1,idx+3)
}
attr(flakes,'position',flP,3);attr(flakes,'color',flC,3);attr(flakes,'uv',flE,2);flakes.setIndex(flI);
let pollen=mesh(scene,flakes,new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:fieldGL+`
attribute vec3 color; varying vec3 c;
void main(){
 vec3 p=position;
 float d=mod(-p.z-dist+time*1.73,57.)-4.;
 p.x+=sin(time*1.2+p.z)*1.4;
 p.z=-dist-d;
 p.y+=soil(p.x,-p.z)+.9*sin(time+p.x);
 float a=p.x*.63+time*2.64+position.z;
 vec2 span=mat2(cos(a),-sin(a),sin(a),cos(a))*uv;
 p.xy+=span*smoothstep(-3.,4.,d)*(1.-smoothstep(29.,51.,d));
 c=color/255.;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`,fragmentShader:'varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}' }));
pollen.frustumCulled=false;
let bursts=[],fleckGeo=new T.OctahedronGeometry(1,0),bMats=[bright,white,basic(0xff8b17),basic(0xffec6c)];
function burst(x,y,s,n=12){for(let i=0;i<n;i++){
 let obj=mesh(scene,fleckGeo,choice(bMats),x,y,-s);obj.scale.set(r(.018,.065),r(.03,.105),r(.019,.065));
 bursts.push({obj,vx:r(-3.3,3.3),vy:r(.19,4.3),vz:r(-5,3),t:r(.27,.72)})}}
const goalX=path(end),goalObj=group(runningProps,goalX,ground(goalX,end),-end);
for(let i of [-1,1]){
 tree(goalX+8.3*i,end+5,15,0);tree(goalX+10.4*i,end+9,11,1);
 coursePost(goalObj,i*3.6,5.36,-i*.012);
 ball(goalObj,'#e7af39',i*3.63,5.17,0,.132)
}
{
 const swags=[];
 for(let i=0;i<=14;i++)swags.push([(i-7)*.52,4.06+.014*(i-7)**2,0]);
 cable(goalObj,'#684020',swags,.024);
 for(let i=0;i<14;i++){
  const x=(i-6.5)*.52,yt=4.06+.014*(i-6.5)**2;
  const o=drum(goalObj,['#194955','#e2a72c','#ef542d','#fff3ce'][i%4],x,yt-.264,0,.254,.001,.575,3);
  o.rotation.y=.48;o.rotation.z=x*.1;o.scale.z=.41
 }
 courseBatch(goalObj);
 // A single yellow farmhouse marks the destination behind the delivery arch.
 const house=group(scene,goalX-5.8,ground(goalX,end)-.05,-end-23);house.rotation.y=.26;
 box(house,'#d49c40',0,1.52,0,9.6,9,6.3);
 box(house,'#edc063',0,3.47,3.16,9.6,4.76,.07);
 for(const side of [-1,1]){
  const roof=box(house,'#b25427',0,6.74,side*1.87,10.5,.29,4.27);
  roof.rotation.x=side*.469;
  box(house,'#693d28',0,5.69,side*3.43,10.32,.27,.26);
  for(let i=0;i<23;i++){
   let xx=(i-11)*.45;
   box(house,i%4?'#d67736':'#e69953',xx,6.88,side*1.89,.102,.108,4.26).rotation.x=side*.469
  }
 }
 box(house,'#da6c32',0,7.78,0,10.59,.23,.28);
 box(house,'#e8c276',2.97,7.17,.77,.78,3.08,.76);
 box(house,'#8c4833',2.97,8.7,.77,.92,.32,.89);
 for(let i=-2;i<=2;i++)for(let j=0;j<=1;j++){
  let xx=i*1.87,h=1.8+j*2.38;
  if(!i&&!j){
   box(house,'#264548',0,.95,3.29,1.43,3.25,.19);
   box(house,'#2f6963',0,.88,3.4,1.18,3.06,.139);
   box(house,'#b58746',0,2.72,3.5,1.74,.14,.56);continue
  }
  box(house,'#ffdd9a',xx,h,3.24,1.18,1.71,.11);
  box(house,'#173c41',xx,h,3.31,.98,1.52,.1);
  box(house,'#d7ae58',xx,h,3.39,.066,1.54,.072);
  box(house,'#d7ae58',xx,h+.14,3.39,.995,.068,.072);
  for(let side of [-1,1]){
   box(house,'#277064',xx+.7*side,h,3.37,.34,1.62,.109);
   for(let k=0;k<3;k++)box(house,'#124845',xx+.7*side,h+(k-1)*.47,3.432,.3,.063,.022)
  }
 }
 courseBatch(house)
}
const letter=group(goalObj,0,2,0);
box(letter,'#9d6630',0,0,0,1.97,1.27,.109);
box(letter,'#fff3c8',0,0,.042,1.933,1.227,.094);
for(let i of [-1,1]){
 box(letter,'#dbae62',i*.622,-.313,.091,.89,.034,.015).rotation.z=-i*.616;
 box(letter,'#92552c',i*.47,.223,.109,1.193,.056,.02).rotation.z=i*.666;
 box(letter,'#ffe6ae',i*.47,.275,.12,1.174,.054,.02).rotation.z=i*.666
}
ball(letter,'#b5281c',0,-.158,.123,.193,.184,.062);
ball(letter,'#ed5830',0,-.153,.175,.157,.146,.021);
for(let i of [-1,1])box(letter,'#fff0be',i*.042,-.156,.201,.031,.159,.018).rotation.z=-i*.52;
courseBatch(letter);glow(letter,0,.06,-.23,4.2);
function floatGold(q,d,bonus=false){
 const f=clock*2.45+q.s*.26;
 q.obj.position.y=q.y+.072*sin(f);
 q.obj.rotation.set(.12*sin(f),.38*cos(f*.82),-.88+.134*sin(f*.74));
 q.obj.scale.setScalar((bonus?1.1:1)*(.89+.92*smoothstep(5,37,d))*(1.-smoothstep(45,53,d)))
}
function decor(dt){
 const {s,x,y}=state;
 for(let q of drops){
 let d=q.s-s;q.obj.visible=!q.taken&&d> -2&&d<53;
 if(q.obj.visible)floatGold(q,d);}
 for(let q of fences){q.obj.visible=q.s-s>-6&&q.s-s<80;if(q.hit)q.obj.rotation.x=approach(q.obj.rotation.x,-1.4,11,dt)}
 for(let q of winds){q.obj.visible=q.s-s>-8&&q.s-s<105;q.vortex.rotation.y=clock*1.26;q.arrows.position.y=sin(clock*4)*.31}
 for (let gate of windRings){
  const d=gate.s-s;
  gate.obj.visible=!gate.done&&!gate.hit&&d>-.4&&d<56;
  if(gate.obj.visible){
   gate.band.material.opacity=.97*(1.-smoothstep(33,56,d));
   gate.band.rotation.z=clock*.56+gate.index*1.38;
   gate.trim.rotation.z=-clock*.83+gate.index*2.15;
  }
 }
 for(let j=bursts.length-1;j>=0;j--){let b=bursts[j];b.t-=dt;if(b.t<0){scene.remove(b.obj);bursts.splice(j,1);continue}
 let p=b.obj.position;p.x+=b.vx*dt;p.y+=b.vy*dt;p.z+=b.vz*dt;b.vy-=8*dt;b.obj.rotation.x+=dt*7;b.obj.rotation.z+=dt*10;if(b.t<.18)b.obj.scale.multiplyScalar(exp(-14*dt))}
 goalObj.visible=s>end-144;goalObj.position.y=ground(goalX,end)-10*smoothstep(95,144,end-s);letter.position.y=1.83+.13*sin(clock*3);letter.rotation.y=.28*sin(clock);
}
// Fine bristle highlights on the air currents beside the glider.
const streams=[];
for(let i=0;i<32;i++){
 const g=new T.BufferGeometry(),p=new Float32Array(8*3);
 g.setAttribute('position',new T.BufferAttribute(p,3));
 let m=new T.LineBasicMaterial({color:i%5===0?0xffe884:0xffffef,transparent:true,depthWrite:false});
 let l=new T.Line(g,m);l.frustumCulled=false;scene.add(l);
 streams.push({l,p,z:r(0,24),x:r(1.8,9.5)*(i%2?-1:1),y:r(-4.5,5.4),phase:r(0,tau),len:r(1.6,5.3)});
}
function rushing(q){
 let a=q.wings*smoothstep(.62,6,q.y-ground(q.x,q.s));
 for(let o of streams){let d=((o.z-clock*16)%24+24)%24-4;o.l.visible=a>.01;
 if(o.l.visible){
 o.l.material.opacity=.55*a*smoothstep(-4,1,d)*(1-smoothstep(10,19,d));
 for(let i=0;i<8;i++){let s=d+o.len*i/7;
 o.p[i*3]=q.x+o.x+.44*sin(.27*s+clock*2+o.phase);
 o.p[i*3+1]=q.y+o.y+.24*sin(.5*s+clock*1.55+o.phase);
 o.p[i*3+2]=-q.s-s}
 o.l.geometry.attributes.position.needsUpdate=true
 }}
}
function smoothstep(a,b,v){let t=clamp((v-a)/(b-a));return t*t*(3-2*t)}


// The three mail marks belong to the three flights, in order.
const marks=['<path d="M5 20 17 5M9 15Q1 12 4 8q5 1 5 7Zm2-4Q5 8 9 4q4 2 2 7Zm2-3q-1-5 6-6 0 6-6 6ZM9 16q4-5 9-2-4 6-9 2Zm4-5q4-5 9-3-4 6-9 3Z"/>','<path d="M4 8h10c5 0 4-6 1-5M2 12h17c5 0 4-6 0-5M5 16h8c6 0 4 6 1 5"/>','<path d="M2 5h20v14H2zM2 5l10 9L22 5M2 19l7-8m13 8-7-8"/>'];
$('stamps').innerHTML=marks.map((p,i)=>'<span class="seal" id="seal'+i+'"><svg viewBox="0 0 24 24">'+p+'</svg></span>').join('');
const fuelMax=5, dashSpan=2.15;
function tripReset(q){
 Object.assign(q,{fuel:0,dash:0,dashes:0,rings:0,stamps:0,tags:[0,0,0],bestChain:0,showStamp:0,grace:0,cruise:0});
 for(const hoop of windRings){hoop.hit=hoop.done=false;hoop.obj.visible=false}

}
function dashNow(){
 const q=state;
 if(phase!=='run'||q.dash>0)return;
 if(q.cooldown>0&&!canReachLetter()){flash('再等 '+Math.ceil(q.cooldown)+' 秒',.6);return}
 if(q.focus>0)return;
 q.cooldown=4.9;q.focus=2.65;score.cue("listen");flash(canReachLetter()?'静听 · 追随光圈':'静听 · 风慢了下来',1.08);return

}
$('dash').classList.toggle('touch',touch);$('dash').onclick=dashNow;
function tripHud(q){
 const i=q.flight>=0?lifts.indexOf(q.flight):-1;
 const hot=q.dash>0,ready=q.fuel>=fuelMax&&!hot;
 for(let j=0;j<3;j++){
  const c='seal'+(q.tags[j]>=2?' got':i===j?' live':'');
  if($('seal'+j).className!==c)$('seal'+j).className=c
 }
 $('through').hidden=i<0;$('through').textContent=i<0?'':'风环 '+q.tags[i]+' / 3';
}
function charge(q){
 if(q.focus<=0)q.cooldown=max(0,q.cooldown-.67);
 if(q.dash<=0)q.fuel=min(fuelMax,q.fuel+1);
 q.bestChain=max(q.bestChain,q.combo)
}
function passRings(q){
 for(let ring of windRings){
  if(ring.done||q.s<ring.s)continue;
  ring.done=true;
  const i=floor(ring.index/3),delta=(q.x-ring.x)**2+(q.y+1.05-ring.y)**2;
  if(q.flight!==lifts[i]||delta>1.95**2)continue;
  ring.hit=true;q.rings++;q.tags[i]++;q.boost=1;charge(q);
  burst(q.x,q.y+1,q.s,23);
  if(q.tags[i]===2){
   q.stamps++;q.showStamp=1.25;
   flash(['风里的麦穗','风里的云','风里的信'][i],1.05);
   score.cue("stamp");
   $('seal'+i).animate([{transform:'scale(1.7) rotate(-30deg)'},{transform:'scale(1) rotate(0deg)'}],{duration:510})
  }else if(q.tags[i]===3){
   flash('三环全中',.94);q.fuel=fuelMax;score.cue("ring")
  }else{flash('穿过风环',.68);score.cue("ring")}
 }
}
// The bedroom uses this contact shadow under the runner.
const shopShadow=canvasTex(128,128,ctx=>{
 const d=ctx.createRadialGradient(64,64,0,64,64,64);
 d.addColorStop(0,'#210f0cd4');d.addColorStop(.5,'#49291370');d.addColorStop(1,'#4c260600');
 ctx.fillStyle=d;ctx.fillRect(0,0,128,128)
});
const dashFX=(()=>{
 const g=new T.BufferGeometry(),p=[],u=[],ii=[];
 for(let i=0;i<30;i++){
  let b=p.length/3;for(let k=0;k<6;k++){
   for(let side of [-1,1]){p.push(i,k/5,side);u.push(k/5,i)}
   if(k){let n=b+k*2;ii.push(n-2,n-1,n,n,n-1,n+1)}
  }
 }
 attr(g,'position',p,3);attr(g,'uv',u,2);g.setIndex(ii);
 const sh=new T.ShaderMaterial({uniforms:{...U,alpha:uniform(0)},depthWrite:false,side:T.DoubleSide,transparent:true,vertexShader:`
 uniform float time;varying float op;
 void main(){float i=position.x,k=position.y,side=position.z;float h=mod(i*.618,1.0),g=fract(i*.543134+time*1.51);
 float a=i*3.28+.4*sin(time*4.+i)+.34*k;float radius=1.6+h*3.1+k*.51;
 vec3 p=vec3(cos(a)*radius,1.48+.64*radius*sin(a),g*14.-10.+k*(1.+h*2.4));
 p.xy+=vec2(-sin(a),cos(a))*side*sin(k*3.14159)*(.012+.036*h);
 op=sin(k*3.14)*sin(g*3.14);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,fragmentShader:`varying float op;uniform float alpha;void main(){gl_FragColor=vec4(1.,.968,.67,op*alpha);}`});
 let m=mesh(scene,g,sh);m.frustumCulled=false;
 return q=>{m.visible=q.dash>0;sh.uniforms.alpha.value=clamp(q.dash*3);set(m,q.x,q.y,-q.s)}
})();

// Retain a single renderer and courier while changing the world around them.
