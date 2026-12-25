
const museumWallPhoto=new Image();museumWallPhoto.src='./media/museum.webp';
const photo=new Image();photo.src="./media/wheat.webp";
window.onerror=(message,file,line)=>{let x=document.getElementById('loading');x.hidden=false;x.textContent="场景载入失败，请用新版 Safari、Chrome 或 Edge 打开。\n"+message+' ('+line+')'};
const riverPhoto=new Image(),starPhoto=new Image(),roomPhoto=new Image();
roomPhoto.src='./media/bedroom.webp';
riverPhoto.src='./media/river.webp';starPhoto.src='./media/sky.webp';
Promise.all([document.fonts.load('24px GalleryDisplay','The Rhône').catch(()=>[]),document.fonts.load('26px LetterHand','Vincent').catch(()=>[]),document.fonts.load('16px GalleryLatin','A').catch(()=>[]),document.fonts.load('24px WindSoft','风的形状 123').catch(()=>[]),museumWallPhoto.decode(),photo.decode(),roomPhoto.decode(),riverPhoto.decode(),starPhoto.decode()]).then(()=>runGame(photo)).catch(e=>window.onerror(e.message,'',''));
function runGame(photo){
'use strict';
let chapter=0;const $=id=>document.getElementById(id),T=THREE,V=T.Vector3, pi=Math.PI,tau=pi*2,{sin,cos,exp,abs,min,max,sqrt,floor,pow}=Math;
const clamp=(v,a=0,b=1)=>max(a,min(v,b)),mix=(a,b,t)=>a+(b-a)*t,ease=(a,b,t)=>mix(a,b,clamp(t)**2*(3-2*clamp(t))),approach=(a,b,k,dt)=>mix(a,b,1-exp(-k*dt));
let seed=38385;let detail=1;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const r=(a,b)=>mix(a,b,rand()),choice=a=>a[floor(rand()*a.length)],shadow='#182c34';
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const renderer=new T.WebGLRenderer({canvas:$('view'),antialias:!touch,alpha:true,powerPreference:'high-performance'});
const scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.07,355);
scene.fog=new T.FogExp2(0xb4c4b3,.005);
const hemi=new T.HemisphereLight(0xfff5dc,0xe6c29a,1.88),sun=new T.DirectionalLight(0xffefd4,2.04);sun.position.set(-7,10,4);scene.add(hemi,sun);
function set(obj,x=0,y=0,z=0){obj.position.set(x,y,z);return obj}
function add(parent,obj,x,y,z){parent.add(obj);return set(obj,x,y,z)}
const group=(p=scene,...a)=>add(p,new T.Group(),...a),uniform=value=>({value});
const mats={},lam=(color)=>mats[color]??(mats[color]=new T.MeshLambertMaterial({color})),basic=(color,extra={})=>new T.MeshBasicMaterial({color,...extra});
function mesh(p,g,m,x,y,z){return add(p,new T.Mesh(g,m.isMaterial?m:lam(m)),x,y,z)}
const ballGeo=new T.SphereGeometry(1,15,11),boxGeo=new T.BoxGeometry(1,1,1);
function ball(p,m,x,y,z,a,b=a,c=a){const l=mesh(p,ballGeo,m,x,y,z);l.scale.set(a,b,c);return l}
function box(p,m,x,y,z,a,b,c){const l=mesh(p,boxGeo,m,x,y,z);l.scale.set(a,b,c);return l}
const drum=(p,m,x,y,z,a,b,h,s=16)=>mesh(p,new T.CylinderGeometry(a,b,h,s),m,x,y,z);
function cable(p,m,points,size){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new V(...a))),max(6,points.length*2),size,6,false),m)}
const attr=(g,n,a,d)=>g.setAttribute(n,new T.Float32BufferAttribute(a,d));
function canvasTex(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const grain=canvasTex(256,256,(g,w,h)=>{let d=g.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){d.data.fill(rand()*255,i,i+3);d.data[i+3]=255}g.putImageData(d,0,0)});$('grain').style.backgroundImage='url('+grain.image.toDataURL()+')';
let art=new T.Texture(photo);art.needsUpdate=true;art.anisotropy=2;
const U={gold:uniform(0),blue:uniform(0),green:uniform(0),roam:uniform(0),art:uniform(art),time:uniform(0),dist:uniform(0),side:uniform(0),aspect:uniform(1),progression:uniform(0),tilt:uniform(0),yaw:uniform(0),height:uniform(0),heroX:uniform(0)};
const vertSimple='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.99999,1.);}';
const sky=mesh(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:vertSimple,fragmentShader:`
varying vec2 v;uniform sampler2D art;uniform float aspect,tilt,yaw,time,progression;
void main(){
 float w=clamp(aspect*.635,.54,.993);
 float x=(v.x-.5)*w+.5+(1.-w)*.265+yaw;
 x=1.-abs(1.-abs(x));
 float y=(1.-v.y)*(1.305-max(0.,1.-aspect)*.08)+.028+tilt;
 vec2 uv=vec2(.039+x*.92,1.-(.048+abs(y)*.90));
 vec3 c=texture2D(art,uv).rgb;
 c=(c-.5)*1.065+.527; c=mix(c,vec3(dot(c,vec3(.28,.6,.12))),-.10);
 gl_FragColor=vec4(c,1.);
}`}));
sky.frustumCulled=false;sky.renderOrder=-500;
const path=s=>2.95*sin(s*.043)+1.55*sin(s*.071);
function soil(x,s){return 1.05*cos(s*.060+x*.034)+.51*cos(s*.105-x*.051)+.92*sin(x*.13+s*.022)+.29*cos(x*.29+s*.15)+1.23}
const ground=(x,s)=>soil(x,s)+.21;
const fieldGL=`
uniform float dist,time,heroX;uniform sampler2D art;
float soil(float x,float s){return 1.05*cos(s*.060+x*.034)+.51*cos(s*.105-x*.051)+.92*sin(x*.13+s*.022)+.29*cos(x*.29+s*.15)+1.23;}
float way(float s){return 2.95*sin(s*.043)+1.55*sin(s*.071);}
float wave(float x,float s){return sin(x*.65+s*.46-time*3.6+1.2*sin(x*.34+s*.11))*.63+.37*sin(s*.71-x*.45-3.2*time);}
float fieldNoise(float x,float s){return sin(x*.78+s*.32+sin(s*.4))*.38+.31*sin(x*1.8+s*.55)+.31*cos(x*.25-s*.92);}
`;
const screen=()=>{let w=innerWidth,h=innerHeight;cam.aspect=w/h;U.aspect.value=cam.aspect;cam.updateProjectionMatrix();renderer.setPixelRatio(min(devicePixelRatio,touch?1.5:1.55,sqrt((touch?1100000:2050000)/(w*h)))*sqrt(detail));renderer.setSize(w,h,false)};
addEventListener('resize',screen);screen();
const meadowExtent=1180,end=1010,goal=16,lifts=[103,446,880],airSpan=64,state={};let phase='intro',clock=0,previous=0;

// A direction map for each canvas. Estimate the local brush tangent from the
// principal axis of the colour gradients, then orient it along cloud eddies.
// RGB stores velocity in texture space & a relief mask. Built once per painting.
function paintCurrent(source,kind){
 const w=320,h=Math.round(w*source.height/source.width),n=w*h;
 const cn=document.createElement('canvas');cn.width=w;cn.height=h;
 const ctx=cn.getContext('2d');ctx.drawImage(source,0,0,w,h);
 const rgb=ctx.getImageData(0,0,w,h).data;
 const gradient=new Float32Array(3*n),pixels=new Uint8Array(4*n);
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  let i=x+y*w;
  for(let u=4*i;u<4*i+3;u++){
   let dx=rgb[u+4]-rgb[u-4],dy=rgb[u+4*w]-rgb[u-4*w];
   gradient[3*i]+=dx*dx;gradient[3*i+1]+=dx*dy;gradient[3*i+2]+=dy*dy
  }
 }
 // Centres in normalized image coordinates, painted circulation radius and sign.
 const gyres=kind===2?[[.433,.293,.149,1],[.527,.341,.123,-1],[.911,.166,.149,1],[.711,.219,.083,-1],[.213,.174,.092,1],[.316,.312,.072,-1],[.758,.462,.154,1],[.023,.154,.177,-1]]:
  kind===1?[[.624,.223,.06,-1],[.681,.122,.057,1],[.557,.166,.056,-1],[.48,.15,.062,1]]:
  [[.523,.052,.139,-1],[.739,.101,.113,1],[.443,.278,.077,-1],[.32,.134,.061,1],[.531,.274,.099,1],[.611,.394,.081,-1],[.681,.439,.089,1],[.623,.258,.074,-1],[.158,.265,.15,1],[.078,.197,.071,-1],[.113,.405,.18,1]];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,j=x+y*w;
  let X=0,Y=0,Z=0;
  for(let yy=max(0,y-3);yy<=min(y+3,h-1);yy++)
   for(let xx=max(0,x-3);xx<=min(x+3,w-1);xx++){
    let i=3*(xx+w*yy),a=1/(1+.28*((yy-y)**2+(xx-x)**2));X+=gradient[i]*a;Y+=gradient[i+1]*a;Z+=gradient[i+2]*a
   }
  const orient=.5*Math.atan2(-2*Y,Z-X),reliability=Math.hypot(Z-X,2*Y)/(X+Z+20);
  let tx=cos(orient),ty=sin(orient);
  let vx=.94,vy=.37*sin(u*16.+v*6.)+.21*cos(v*32.-u*17.);
  if(kind===2)vy+=.58*cos(u*15.+v*2.);
  if(kind===1)vy*=.21;
  let power=0;
  for(const [cx,cy,radius,sign] of gyres){
   let a=(u-cx)/radius,b=(v-cy)*h/w/radius;
   let d2=a*a+b*b,k=exp(-d2*2.5);
   vx-=b*k*5.4*sign;vy+=a*k*5.4*sign;power=max(power,k);
  }
  vx-=power*.96;
  let norm=1/max(.54,Math.hypot(vx,vy));vx*=norm;vy*=norm;
  const pin=clamp((u-.09)*20.)*clamp((.272-u)*29.);
  const shade=(rgb[j*4]+rgb[j*4+1]+rgb[j*4+2])/765;
  let weight=kind===0?.94*clamp((.544-v)*12)*clamp((shade-.198)*3.7):kind===1?.46*clamp((.42-v)*22)*clamp((.93-shade)*3.):1.-pin*clamp((.35-shade)*6.);
  const proj=tx*vx+ty*vy,k=.92*reliability;
  vx=mix(vx,tx*proj,k);vy=mix(vy,ty*proj,k);
  let out=4*((h-1-y)*w+x);pixels[out]=128+vx*121*weight;pixels[out+1]=128-vy*121*weight;
  pixels[out+2]=clamp((.35+reliability)*weight)*255;pixels[out+3]=255
 }
 const tex=new T.DataTexture(pixels,w,h,T.RGBAFormat);tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 return tex
}
// Dual-phase advection along local strokes keeps positions and edges intact.
// The short UV excursion leaves the silhouettes still. Grazing highlights
// follow the small relief of the original paint.
const currentGL=`
 uniform sampler2D oilCurrent;
 vec3 impasto(sampler2D painting,vec2 uv,float strength){
  vec3 f=texture2D(oilCurrent,uv).rgb;
  vec2 dir=(f.xy-vec2(.50196))*vec2(2.,2.75);
  vec2 flow=dir*strength;
  float cycle=time*.36+.21*sin(uv.x*8.2+uv.y*5.8)+.06*sin(uv.y*31.-uv.x*5.1);
  float a=fract(cycle)-.5,b=fract(cycle+.5)-.5;
  float wt=smoothstep(.06,.94,2.*abs(a));
  vec2 shift=vec2(sin(uv.x*39.+time*1.28),cos(uv.x*22.-time*1.4))*.00069*f.z;
  vec2 p=uv+shift-flow*a,q=uv+shift-flow*b;
  vec3 c=mix(texture2D(painting,p).rgb,texture2D(painting,q).rgb,wt);
  vec2 normal=vec2(-dir.y,dir.x)*.00125;
  vec3 relief=c-mix(texture2D(painting,p+normal).rgb,texture2D(painting,q+normal).rgb,wt);
  return c+relief*f.z*(.32+.18*sin(66.*uv.x+41.*uv.y-time*3.1));
 }
`;
// In the wheat field, a second atlas of bristle paths sits over the original.
// Integrating the tangent field gives a natural curve to each travelling ridge.
// Its red value is distance along that curve; green staggers neighbouring
// strokes, blue distinguishes raised edges from the shadow of a loaded brush.
U.forkOpen=uniform(0);
const firstCurrent=paintCurrent(photo,0);
function paintRidges(texture){
 const {data,width:w,height:h}=texture.image;
 let seed=847915;
 const choose=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const atlas=canvasTex(1792,960,(g,W,H)=>{
  const S=W/w;
  function tangent(x,y){
   if(x<0||x>=w||y<0||y>=h)return [0,0,0];
   let i=(floor(x)+(h-1-floor(y))*w)*4;
   return [(data[i]-128)/99,(128-data[i+1])/99,data[i+2]/255]
  }
  g.lineCap='round';
  g.lineJoin='round';
  function trace(X,Y,span,pressure){
   let points=[],[tx,ty,m]=tangent(X,Y);
   if(m<.18)return;
   let dx=tx,dy=ty;
   const phase=floor(255*choose()),polarity=choose()<.31?66:183;
   for(let k=0;k<=span;k++){
    let [a,b,v]=tangent(X,Y),norm=Math.hypot(a,b);
    if(v<.135||norm<.22)break;
    dx=.57*dx+.43*a/norm;dy=.57*dy+.43*b/norm;
    points.push([X*S,Y*S,dx,dy]);X+=1.02*dx;Y+=1.02*dy
   }
   if(points.length<8)return;
   const last=points.length-1,ox=points[0],ex=points[last];
   if(Math.hypot(ox[0]-ex[0],ox[1]-ex[1])<29)return;
   const color=blue=>'rgb('+0+' '+phase+' '+blue+')';
   function sweep(offset,width,tone){
    const grad=g.createLinearGradient(ox[0],ox[1],ex[0],ex[1]);
    grad.addColorStop(0,color(tone));grad.addColorStop(1,'rgb(255 '+phase+' '+tone+')');
    g.beginPath();
    for(let side of [1,-1])for(let j=0;j<=last;j++){
     const k=side===1?j:last-j,[px,py,vx,vy]=points[k];
     let f=sin(k/last*pi),r=pressure*(offset+width*side)*pow(max(0,f),.73)*(1-.17*sin(k*.9));
     g.lineTo(px-vy*r,py+vx*r)
    }
    g.closePath();g.fillStyle=grad;g.fill()
   }
   sweep(0,1,polarity);
   if(pressure>2.6){sweep(.81,.126,24);sweep(-.71,.134,249);sweep(-.25,.052,213)}
  }
  for(let i=0;i<1330;i++)trace((.02+.94*choose())*w,(.033+.465*choose())*h,12+floor(choose()*35),i<480?2.8+5.4*choose():.55+1.8*choose())
 });
 atlas.colorSpace=T.NoColorSpace;atlas.premultiplyAlpha=false;return atlas
}
const wheatSkyUniforms={...U,oilCurrent:uniform(firstCurrent),cloudTime:uniform(0),cloudRelief:uniform(paintRidges(firstCurrent)),fovSlope:uniform(.52)};
// Broken concentric strokes for the sun and a three-arm cobalt cloud.
// Distinct bristle highlights share the rotation of their stroke.
function skyMedallion(sunlit){
 let seed=sunlit?913:5107;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const tex=canvasTex(768,768,g=>{
  g.translate(384,384);
  const dark=sunlit?'#e49712':'#163993',light=sunlit?'#fffba1':'#d7fcf9';
  const colors=sunlit?['#fff89c','#ffce06','#ffea1d','#ffab05','#fff562']:['#236ec4','#64cee9','#418ee3','#253fa6','#a1edfa'];
  const halo=g.createRadialGradient(0,0,4,0,0,362);
  halo.addColorStop(0,sunlit?'#fff769':'#d3ffff');
  halo.addColorStop(.32,sunlit?'#ffe309':'#378fe2');
  halo.addColorStop(.63,sunlit?'#ffc4108c':'#306fd297');halo.addColorStop(1,'#00000000');
  g.fillStyle=halo;g.fillRect(-384,-384,768,768);
  if(sunlit){
   g.fillStyle='#fff147';g.beginPath();g.arc(0,0,114,0,tau);g.fill();
  }
  function brush(a,b,rad,delta,w,hue,alpha){
   function dab(width,offset,color){
    g.fillStyle=color;g.globalAlpha=alpha;g.beginPath();
    for(let side of [1,-1])for(let j=0;j<=22;j++){
     let f=(side===1?j:22-j)/22,v=a+b*f;
     let d=rad+delta*f+sin(6*v+rad)*1.37+sin(14*v+rad*.5)*.84+pow(max(0,sin(f*pi)),.58)*(width*side+offset);
     g.lineTo(cos(v)*d,sin(v)*d)
    }
    g.closePath();g.fill()
   }
   dab(w,0,hue);
   if(w>4){dab(w*.12,w*.82,dark);dab(w*.146,-w*.68,light);dab(w*.056,-w*.12,light)}
  }
  if(sunlit){
   for(let j=0;j<280;j++){
    let rad=12+rnd()*303;
    brush(rnd()*tau,.21+rnd()*.95,rad,rnd()*23-11,2+rnd()*11,rad<102?(j%3?'#fff677':light):colors[j%5],.9*(1-smoothstep(140,320,rad)))
   }
   for(let j=0;j<47;j++){
    brush(j*tau/47,.12+rnd()*.2,165+44*rnd(),56+95*rnd(),1+rnd()*7,colors[j%5],.74)
   }
  }else{
   for(let j=0;j<180;j++){
    let a=rnd()*4.2,d=16+a*54+82*(rnd()-.5),n=.34+1.39*rnd();
    brush(a+j%3*tau/3,n,d,n*54,2+rnd()*16,colors[j%5],.68+.32*rnd())
   }
   for(let j=0;j<72;j++){
    let a=rnd()*4.2,d=7+a*56+24*(rnd()-.5),n=.26+1.66*rnd();
    brush(a+j%3*tau/3,n,d,n*54,.7+rnd()*5,j%4?light:'#5cdeff',.8)
   }
  }
  // Clamp-to-edge must never stretch the last dab across the sky.
  g.globalCompositeOperation='destination-in';g.globalAlpha=1;
  const rim=g.createRadialGradient(0,0,285,0,0,376);
  rim.addColorStop(0,'#fff');rim.addColorStop(1,'#ffffff00');
  g.fillStyle=rim;g.fillRect(-384,-384,768,768)
 });
 tex.colorSpace=T.NoColorSpace;tex.premultiplyAlpha=true;return uniform(tex)
}
wheatSkyUniforms.sunPaint=skyMedallion(true);
wheatSkyUniforms.gyrePaint=skyMedallion(false);
function updatePaint(dt){
 wheatSkyUniforms.cloudTime.value+=max(0,min(dt,.15))*(1+2.4*(U.blue.value||0));
 wheatSkyUniforms.fovSlope.value=Math.tan(cam.fov*pi/360)
}
const wheatSkyGL=`
uniform float cloudTime,blue,gold;
uniform sampler2D oilCurrent,cloudRelief,sunPaint,gyrePaint;
mat2 windTurn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 paintWeather(vec3 backdrop,vec2 p){
 float y=smoothstep(.575,.885,p.y);
 float spread=min(aspect,1.35);
 float side=min(1.,aspect*1.43);
 if(gold>.008){
  vec2 d=(p-vec2(.5,.838+tilt*.07))*vec2(aspect,1.)+vec2(.163*spread+yaw*.57,0.);
  vec2 pos=windTurn(.27*time+length(d)*1.41)*d;
  vec4 mark=texture2D(sunPaint,pos/((.36+.18*gold)*side)+.5);
  vec3 rays=backdrop*vec3(1.18,1.11,.71)+vec3(.18,.112,.033);
  backdrop=mix(backdrop,rays,y*gold*.78);
  backdrop=backdrop*(1.-mark.a*gold)+mark.rgb*gold;
 }
 if(blue>.008){
  vec2 d=(p-vec2(.5,.824+tilt*.06))*vec2(aspect,1.)-vec2(.108*spread-yaw*.7,0.);
  float band=length(d*vec2(.84,1.22));
  vec2 pos=windTurn(-.297*cloudTime+band*2.38)*(d*vec2(.79,1.24));
  vec4 mark=texture2D(gyrePaint,pos/((.37+.21*blue)*side)+.5);
  backdrop=mix(backdrop,backdrop*vec3(.52,.79,1.19)+vec3(.0,.04,.24),blue*(.2+.76*y));
  float k=blue*smoothstep(.575,.733,p.y)*.91;
  backdrop=backdrop*(1.-mark.a*k)+mark.rgb*k;
 }
 return backdrop;
}
vec3 livingSky(sampler2D painting,vec2 uv){
 vec3 vField=texture2D(oilCurrent,uv).rgb;
 vec2 wind=(vField.rg-vec2(.50196))*vec2(2.,2.55);
 float h=cloudTime;
 float drift=.09*sin(uv.x*29.+uv.y*20.+h*.31)+.05*cos(uv.y*13.-uv.x*4.);
 float t=h*.41+drift;
 float a=fract(t)-.5,b=fract(t+.5)-.5;
 float phase=smoothstep(.02,.98,2.*abs(a));
 float skyMask=smoothstep(.45,.66,uv.y)*vField.z;
 // The long, broad stroke slowly rolls. Faster edges on the same stroke
 // use another clock, so flow is visible without dissolving the canvas.
 vec2 roll=vec2(sin(h*.47-uv.x*18.+uv.y*7.),cos(uv.y*22.+h*.55-uv.x*15.));
 vec2 base=uv+roll*skyMask*vec2(.0034,.0061);
 vec2 p=base-.032*wind*a,q=base-.032*wind*b;
 vec3 old=texture2D(painting,p).rgb,young=texture2D(painting,q).rgb;
 vec3 c=mix(old,young,phase);
 vec2 normal=vec2(-wind.y,wind.x)*.00138;
 vec3 relief=c-mix(texture2D(painting,p+normal).rgb,texture2D(painting,q+normal).rgb,phase);
 c+=relief*vField.z*.52;
 // A single lookup encodes broken, tapering lines, sharp tips and scoring.
 vec4 ridge=texture2D(cloudRelief,vec2(base.x,1.-(1.-base.y)*1.486));
 float speed=.283;
 float track=fract(h*speed+ridge.g*6.3)*1.75-.36;
 float ridgeMask=ridge.a*(1.-smoothstep(.08,.355,abs(ridge.r-track)))*skyMask;
 float glow=ridgeMask*(ridge.b-.46)*(.64+.39*blue);
 c+=vec3(.94,.98,1.)*glow;
 c=mix(c,c*vec3(.57,.84,1.09)+vec3(.043,.062,.111),blue*skyMask*.49);
 return c;
}
`;
sky.material.uniforms=wheatSkyUniforms;
sky.material.fragmentShader=sky.material.fragmentShader
 .replace('x=1.-abs(1.-abs(x));','float panelWidth=min(w,.921);x=(v.x-.5)*panelWidth+clamp(.5+(1.-w)*.265+yaw,.5*panelWidth,1.-.5*panelWidth);')
 .replace('void main(){',wheatSkyGL+'uniform float roam,fovSlope;void main(){')
 .replace('vec3 c=texture2D(art,uv).rgb;',`
  float feather=1.;
  vec2 behind=uv;
  if(roam>.5){
   vec2 lens=(v-.5)*2.*vec2(aspect,1.)*fovSlope;
   vec3 ray=normalize(vec3(lens,-1.)*mat3(viewMatrix));
   float angle=atan(ray.x,-ray.z);
   float sector=mod(.504+angle*.63661977236,4.);
   float panel=floor(sector),k=fract(sector);
   float skyY=.548-1.10*ray.y+.024*sin(angle*3.+.6)+.022*sin(angle*5.);
   // Keep the dark cypress at a single compass bearing. The three side
   // panels reuse cloud-only pieces of the original with staggered overlaps.
   float off=panel==2.?.111:panel==3.?.076:.043;
   float span=panel==0.?.858:panel==1.?.543:panel==2.?.487:.534;
   uv.x=off+span*k;
   uv.y=.949-.876*abs(skyY);
   float neck=panel==1.?.072:.135;
   float overlap=k/neck;
   float previous=panel==1.?.901:panel==2.?.586:panel==3.?.598:.610;
   behind=vec2(previous+(panel==1.?.059:.106)*overlap,uv.y);
   feather=smoothstep(.113,.887,overlap+.092*sin(behind.y*62.+angle*25.));
   // Alternate sampler lanes. Visible UV derivatives then stay continuous
   // across yaw seams instead of briefly choosing the coarsest mip level.
   if(mod(panel,2.)>.5){
    vec2 current=uv;uv=behind;behind=current;feather=1.-feather;
   }
  }
  vec3 c=vec3(0.);
  if(feather>0.)c=livingSky(art,uv);
  if(feather<1.)c=mix(livingSky(art,behind),c,feather);
  c=paintWeather(c,v);`);
// Three scales of bent wheat and a seamless painted underlayer.
// All stroke masks are drawn locally. The red channel carries pigment value.
const clusters=[];
const fieldKit=(()=>{
 let key=318674;
 const pick=()=>((key=(1664525*key+1013904223)>>>0)/4294967296);
 const range=(a,b)=>a+(b-a)*pick();
 const gray=v=>'rgb('+Math.round(clamp(v,0,255))+' '+Math.round(clamp(v,0,255))+' '+Math.round(clamp(v,0,255))+')';
 function maskTexture(tex){
  tex.colorSpace=T.NoColorSpace;tex.premultiplyAlpha=true;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
  return tex
 }
 function stalkSheet(count){
  return maskTexture(canvasTex(2048,512,(g)=>{
   g.lineCap='round';g.lineJoin='round';
   function mark(x0,y0,x1,y1,x2,y2,width,value){
    g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(x1,y1,x2,y2);
    g.lineWidth=width;g.strokeStyle=gray(value);g.stroke();
   }
   function blade(x,y,dx,dy,width,value){
    let cx=x+dx*.39,cy=y+dy*.77;
    g.beginPath();g.moveTo(x,y);
    g.quadraticCurveTo(cx-width,cy+width*.15,x+dx,y+dy);
    g.quadraticCurveTo(cx+width,cy+width*.35,x,y);
    g.fillStyle=gray(value);g.fill();
    mark(x,y,cx-width*.75,cy,x+dx,y+dy,1.85,value+42);
    mark(x,y,cx+width*.45,cy,x+dx,y+dy,1.2,value-39)
   }
   for(let tile=0;tile<8;tile++){
    g.save();g.translate(tile*256,0);g.beginPath();g.rect(3,0,250,512);g.clip();
    const size=count<5?1:count<9?.68:.5;
    for(let j=0;j<count;j++){
     const xx=range(14,242),yt=j===count-1?range(59,88):range(57,177);
     const tx=clamp(xx+range(-57,57),21,235),ty=yt+range(82,109);
     const cx=(xx+tx)*.5+range(-35,20),cy=(ty+512)*.5;
     const v=range(90,148)+13*(j/count);
     mark(xx,518,cx,cy,tx,ty-8,9*size,v-55);
     mark(xx-2*size,518,cx-2*size,cy,tx-size,ty-8,5*size,v+32);
     mark(xx-3*size,518,cx-3*size,cy,tx-1.5*size,ty-8,1.9*size,v+95);
     for(let leaf=0;leaf<(count<9?3:2);leaf++){
      let f=range(.11,.64),z=1-f;
      let x=xx*z*z+2*cx*f*z+tx*f*f,y=518*z*z+2*cy*f*z+(ty-8)*f*f;
      blade(x,y,range(39,118)*(leaf%2?1:-1),range(-184,-67),range(10,26)*size,v+range(-40,60))
     }
     g.save();g.translate(tx,ty);g.rotate(range(-.22,.28));
     let tint=v+range(24,67);
     mark(0,5,-2,-48,1,-95,7*size,tint-36);
     for(let i=0;i<12;i++){
      const sign=i%2?1:-1,y=-i*7.1-3,span=(12-abs(i-5)*1.09)*size;
      const x=span*sign,reach=range(19,24);
      mark(0,y,x*.76,y-6,x,y-reach,12*size,tint-69);
      mark(0,y-2,x*.83,y-10,x,y-reach,9*size,tint+(sign===1?0:24));
      mark(-2*size,y-5,x*.73-2*size,y-11,x-1.4*size,y-reach,3*size,tint+62);
      if(i%2===1||count<9)mark(x,y-reach,x*1.3,y-reach-14,x*1.4,y-reach-range(19,37),1.87*size,tint+31);
     }
     g.restore()
    }
    g.restore();
   }
  }))
 }
 // World-locked pigment swatches. Their edges wrap so neighbouring acres meet.
 const paint=maskTexture(canvasTex(768,768,(g,w,h)=>{
  g.fillStyle=gray(133);g.fillRect(0,0,w,h);
  g.lineCap='round';g.globalAlpha=.76;
  for(let i=0;i<6200;i++){
   const x=pick()*w,y=pick()*h,f=1.-i/6800;
   const angle=-.51+.42*sin(x*tau/w*2+y*.001)+.19*cos(y*tau/h*4)+range(-.21,.21);
   const l=range(22,117)*sqrt(f),a=range(3,16)*f,v=range(79,199);
   for(const dx of x<126?[0,w]:x>w-126?[0,-w]:[0]){
    for(const dy of y<126?[0,h]:y>h-126?[0,-h]:[0]){
     g.save();g.translate(x+dx,y+dy);g.rotate(angle);
     function swipe(o,s,value){
      g.beginPath();g.moveTo(-l*.5,o);g.quadraticCurveTo(.027*l,-a*.58+o,l*.5,o+a*.3);
      g.strokeStyle=gray(value);g.lineWidth=s;g.stroke()
     }
     swipe(0,a,v);swipe(.47*a,.18*a,v-44);swipe(-.35*a,.16*a,v+46);
     g.restore()
    }
   }
  }
 }));paint.wrapS=paint.wrapT=T.RepeatWrapping;
 const close=stalkSheet(3),mid=stalkSheet(7),far=stalkSheet(13);
 const density=uniform(1);
 // A broad, slow wind front and shorter travelling ripples bend both stalks
 // and poppies. The same front shades the terrain under distant wheat.
 const gl=fieldGL+`
 uniform float height,progression,roam,gold,green,forkOpen;
 float aureole(float x,float s){
   float radius=length(vec2(x-heroX,(s-dist)*.71));
   float ring=.286*radius-2.96*time+.18*sin(s*.91+x*.34);
   float stripe=pow(max(0.,.5+.5*cos(ring)),4.);
   return gold*(.20+.6*stripe)*(1.-smoothstep(18.,74.,radius));
 }
 float forkEdge(float x,float s){
   float open=smoothstep(184.,198.,s)*(1.-smoothstep(221.,239.,s));
   float width=smoothstep(.012,.31,open)*(1.-smoothstep(.69,1.62,abs(x-way(s)+4.55*open)));
   return width*forkOpen;
 }
 float longHill(float x,float s){
  float r=length(vec2(x-heroX,s-dist));
  float lump=sin(.057*x+.019*s+.63*cos(.042*s))+sin(.067*s+.074*x)*.46;
  float hummock=.44*cos(.164*x-.092*s)+.29*sin(.146*s+.177*x);
  return smoothstep(51.,158.,r)*(.23+1.36*lump+hummock+smoothstep(90.,140.,r)*(1.08+1.49*sin(.062*x-.052*s)));
 }
 float gust(float x,float s){
  float crest=.34*x+.176*s-1.98*time+.92*sin(.18*x-.084*s+time*.45);
  float low=.16*x-.103*s+.83*time+.78*sin(.33*x+.17*s);
  float front=pow(.5+.5*sin(.093*s+.12*x-.92*time+.26*sin(low)),4.);
  return .45*sin(crest)+.27*sin(.76*x+.42*s-3.08*time+1.54*sin(low))+.09*cos(.6*low+crest*1.65)+.07*cos(3.3*crest+.7*sin(low*2.))+.26*front;
 }
 float pulse(float x,float s){
  return .48*sin(.166*x+.07*s+sin(.21*s))+.34*cos(.18*s-.137*x)+.18*sin(.41*x-.34*s);
 }
 float pathEdge(float x,float s,float n){
  return smoothstep(.76,2.32,abs(x-way(s)+n*.23)+n*.12)*(1.-forkEdge(x,s));
 }
 vec3 cereal(float v,float l,float n,float light){
  vec3 base=mix(vec3(.425,.244,.076),vec3(.305,.358,.145),smoothstep(.32,.98,n));
  vec3 mid=mix(vec3(.861,.552,.121),vec3(.946,.707,.196),.5+n*.5);
  vec3 sunlit=mix(vec3(1.,.795,.321),vec3(1.,.916,.594),light);
  vec3 hue=mix(base,mid,smoothstep(.085,.576,v));
  hue=mix(hue,vec3(.398,.432,.112),l*smoothstep(.128,.915,n)*.34*(1.18-light));
  hue=mix(hue,sunlit,smoothstep(.5,1.,v));
  return hue*(vec3(.792,.748,.683)+vec3(.231,.291,.314)*light)+vec3(.027,.023,.02)*(1.-l);
 }
 `;
 return {pick,range,paint,close,mid,far,density,gl}
})();
const terrainGeo=new T.PlaneGeometry(356,356,178,178);terrainGeo.rotateX(-pi*.5);
const terrain=mesh(scene,terrainGeo,new T.ShaderMaterial({uniforms:{...U,daubs:uniform(fieldKit.paint)},vertexShader:fieldKit.gl+`
 varying vec3 world;varying vec4 signals;
 void main(){
  float s=2.*floor(dist*.5)-position.z,x=position.x;
  float n=fieldNoise(x,s),lane=pathEdge(x,s,n),swell=gust(x,s),t=pulse(x,s);
  float side=abs(x-roam*heroX);
  float farGround=smoothstep(4.,31.,max(abs(s-dist),side*1.56));
  float reach=smoothstep(20.,70.,max(abs(s-dist),side*1.44));
  float lift=farGround*(.25+.27*reach+.055*swell+.06*t);
  world=vec3(x,soil(x,s)+lift*lane+longHill(x,s),s);
  signals=vec4(n,swell,t,lane);
  gl_Position=projectionMatrix*viewMatrix*vec4(world.xy,-s,1.);
 }`,fragmentShader:fieldKit.gl+`
 uniform sampler2D daubs;varying vec3 world;varying vec4 signals;
 void main(){
  float x=world.x,s=world.z,d=abs(s-dist),n=signals.x,w=signals.y,t=signals.z;
  float dx=abs(x-way(s)+.14*n);
  float lane=smoothstep(.91,2.13,dx+n*.16)*(1.-forkEdge(x,s));
  float light=clamp(.55+.34*w+.16*n+.105*t,0.,1.);
  vec2 coord=vec2(x,s)+vec2(.27*w+.65*t,1.3*t+.4*n);
  float coarse=texture2D(daubs,coord*vec2(.035,.072)).r;
  float fine=texture2D(daubs,coord*vec2(.123,.164)+.11*coarse).r;
  float stroke=(coarse-.5)*.94+(fine-.5)*.69;
  float farMix=smoothstep(5.,49.,max(d,abs(x-roam*heroX)*1.84));
  float ramp=.485+.2*farMix+.05*n+.049*t+.157*w;
  vec3 land=cereal(ramp+stroke,lane,t,light);
  vec3 paint=texture2D(art,vec2(.313+.15*sin(.106*x+.12*s+.14*t),.191+.033*cos(.14*s+.31*x+.2*n))).rgb;
  land=mix(land,paint*vec3(1.14,1.13,.91),.18);
  float L=texture2D(daubs,vec2((x-way(s))*.36+.02*n,s*.049)).r;
  vec3 pave=mix(vec3(.68,.41,.161),vec3(1.,.83,.44),smoothstep(.07,.98,L+.38*stroke+.2*w));
  land=mix(pave,land,lane);
  // Pale, broken strokes follow the wheel ruts in the path.
  float seam=abs(dx-1.25+.1*n);
  land+=vec3(.135,.116,.068)*(1.-smoothstep(.016,.21,seam))*smoothstep(.1,.62,L);
  float edge=smoothstep(68.,164.,length(vec2(d,x-heroX))+13.*t+8.*n);
  land=mix(land,land*vec3(1.28,1.09,.64)+vec3(.28,.31,.028),aureole(x,s));
  float spring=green*(1.-smoothstep(8.,34.,dx))*(1.-smoothstep(19.,50.,d));
  vec3 sap=mix(vec3(.043,.30,.228),vec3(.706,.842,.246),clamp(land.g+.16*w-.02,0.,1.));
  land=mix(land,sap,spring*(.36+.6*lane+.49*forkEdge(x,s)));
  // Windrows are anchored to the field. Broken blue strokes on the
  // steepest folds separate the sunlit plots from distant orchards.
  float radius=length(vec2(d,x-heroX));
  float rows=s+.154*x+4.35*sin(x*.073+s*.025)+1.8*cos(x*.111-s*.062);
  float block=.45+.32*cos(rows*.186)+.20*sin(.042*x+.131*s);
  float bristle=texture2D(daubs,vec2(.019*x,.091*rows)).r-.5;
  float margin=1.-smoothstep(.38,2.18,abs(15.-mod(rows+n+.54*bristle,30.)));
  float border=smoothstep(52.,112.,radius+11.*t+16.*sin(x*.054))*(.9+.1*w);
  float meadow=smoothstep(.44,.85,block+.25*n+.22*bristle);
  vec3 oldGold=mix(vec3(.766,.52,.188),vec3(1.,.836,.429),.51+.4*w+.25*t);
  vec3 hedge=mix(vec3(.266,.413,.217),vec3(.654,.698,.334),.5+.5*n);
  vec3 farmPlot=mix(oldGold,hedge,meadow*.82);
  farmPlot+=vec3(.46,.45,.35)*(bristle+.45*stroke);
  farmPlot=mix(farmPlot,vec3(.267,.382,.261)+.42*stroke,margin*.68);
  farmPlot=mix(farmPlot,vec3(.291,.461,.494)+vec3(.4,.33,.22)*(bristle+.4*t),.57*smoothstep(126.,189.,radius+18.*n));
  land=mix(land,farmPlot,border*.93);
  land+=vec3(.046,.057,.028)*border*edge;
  gl_FragColor=vec4(land,1.);
 }`}));
terrain.frustumCulled=false;
function ears(count,width,len,offset,kind,span,bands,sheet){
 const g=new T.InstancedBufferGeometry(),pos=[],idx=[],data=[];
 for(let i=0;i<=bands;i++){
  const v=i/bands,p=i*2;pos.push(-.5,v,0,.5,v,0);
  if(i)idx.push(p-2,p-1,p,p,p-1,p+1)
 }
 attr(g,'position',pos,3);g.setIndex(idx);
 // Staggered seed positions suppress bare patches at low detail.
 const cols=Math.ceil(sqrt(count*2*width/len)),rows=Math.ceil(count/cols);
 const temp=[];
 for(let i=0;i<count;i++){
  let x=((i%cols+fieldKit.pick())/cols*2-1)*width;
  let s=(floor(i/cols)+fieldKit.pick())/rows*len;
  temp.push([x,s,fieldKit.pick(),fieldKit.pick()])
 }
 for(let i=count-1;i>=0;i--){let j=floor(fieldKit.pick()*(i+1));data.push(...temp[j]);temp[j]=temp[i]}
 g.setAttribute('loc',new T.InstancedBufferAttribute(new Float32Array(data),4));
 g.instanceCount=count;clusters.push([g,count]);
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...U,earsSheet:uniform(sheet),density:fieldKit.density},vertexShader:fieldKit.gl+`
 attribute vec4 loc;
 uniform float density;
 varying vec2 st;
 varying vec4 tone;
 varying vec3 brush; varying vec2 fresh;
 void main(){
  float L=${len.toFixed(1)},begin=${offset.toFixed(1)};
  float W=${width.toFixed(2)};
  float d=mod(loc.y-dist,L)+begin,s=dist+d;
  float x=loc.x,q=loc.z,v=position.y,k=loc.w;
  if(roam>.5){
   d=mod(loc.y-dist,L)-.5*L;s=dist+d;
   x=mod(x-heroX+W,2.*W)+heroX-W;
  }
  float lim=roam>.5?W+8.:max(4.1,(d+9.)*1.92);
  if(abs(x-heroX)>lim+5.){gl_Position=vec4(2.,2.,2.,1.);st=vec2(0.);tone=vec4(0.);brush=vec3(0.);return;}
  float n=fieldNoise(x,s),w=gust(x,s),t=pulse(x,s);
  float lane=pathEdge(x,s,n);
  float across=x-heroX;
  float nearFoot=length(vec2(across,(d+.68)*.39));
  float part=(1.-smoothstep(.14,1.27+.17*progression,nearFoot))*(1.-smoothstep(.27,1.54,height));
  float edge=(abs(x-roam*heroX)+.44*n)/${width.toFixed(1)};
  float f=roam>.5?.24+.76*abs(2.*d/L):(d-begin)/L;
  float blend=(1.-smoothstep(.69,1.,edge))*smoothstep(.0,${kind===0?'.103':'.185'},f)*(1.-smoothstep(.6,.996,f+.027*n));
  float e=soil(x,s)-.068;
  float damp=.5+.5*sin(.426*x+.192*s-1.74*time+.55*t);
  float bend=.224+.59*w+.22*n+.28*(q-.5)+.21*t+.082*sin(time*3.4+q*29.+s);
  float ht=(.43+lane*.95)*(1.-.67*forkEdge(x,s))*(.86+k*.28+.09*n+.086*t)*(1.-part*.62);
  ht*=1.-.17*abs(bend)+.083*damp+.108*w;
  float size=${span.toFixed(3)}*(.81+.32*q)*(1.53-.53*density)*(.7+.3*lane);
  float stream=part*sign(across)*.9;
  float flutter=.04*sin(4.9*time+q*17.+1.45*x+.386*s);
  float local=position.x*size;
  vec2 tangent=vec2(1.,.42*(k-.5));
  if(roam>.5)tangent=vec2(viewMatrix[0][0],viewMatrix[2][0])*(1.+.21*(k-.5));
  float pitch=.13+.29*(q-.5)+.32*smoothstep(2.,11.,height);
  float flow=ht*(.19*v+.81*v*v)*(bend+flutter*v)+stream*v*v;
  // Scale down below adjacent stands rather than changing alpha in screen space.
  vec3 p=vec3(x+local*tangent.x+flow*blend,e+v*ht*blend,-s-v*ht*pitch*blend+local*tangent.y);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  float tile=floor(8.*q);
  float u=.5+position.x*(k<.43?-1.:1.);
  st=vec2((tile+.016+.968*u)*.125,.004+.991*v);
  float light=clamp(.613+.513*w+.127*n+.134*t+.047*(q-.5),0.,1.);
  float stroking=.235*(k-.5)+.055*n-.083*part+.05*(1.-lane)+.044*t+.139*w;
  tone=vec4(v,light,stroking,lane);
  brush=vec3(t,w,smoothstep(2.,48.,abs(d)+height*.88+abs(x-roam*heroX)*.69));
  fresh=vec2(aureole(x,s),green*(1.-smoothstep(9.,36.,abs(x-way(s))))*(1.-smoothstep(21.,50.,abs(d))));
 }`,fragmentShader:`
 uniform sampler2D earsSheet;
 varying vec2 st;
 varying vec4 tone;
 varying vec3 brush; varying vec2 fresh;
 `+fieldKit.gl+`
 void main(){
  vec4 cut=texture2D(earsSheet,st);
  if(cut.a<.305)discard;
  // Premultiplied sampling prevents dark rims where fine awns enter the mip chain.
  float pigment=cut.r/cut.a;
  float level=clamp(.787*pigment+.221*tone.x+tone.z+.04,.20,1.);
  float farLevel=.657+.197*brush.y+.057*brush.x+.238*(pigment-.5);
  level=mix(level,farLevel,.79*brush.z);
  vec3 paint=cereal(level,tone.w,brush.x,tone.y);
  paint=mix(paint,vec3(.804,.679,.329),brush.z*.21);
  paint=mix(paint,paint*vec3(1.37,1.08,.62)+vec3(.19,.33,.035),fresh.x);
  vec3 sap=mix(vec3(.019,.24,.177),vec3(.338,.692,.20),smoothstep(.23,.8,level));
  sap=mix(sap,vec3(.905,.966,.443),smoothstep(.74,1.13,level+.032*brush.x));
  paint=mix(paint,sap*(.78+.35*tone.y),fresh.y*(.61+.37*tone.w));
  gl_FragColor=vec4(paint,1.);
 }`});
 const field=mesh(scene,g,m);field.frustumCulled=false;
}
ears(touch?3490:4680,13,23,-6,0,.49,4,fieldKit.close);
ears(touch?3890:5620,26,46,-2,1,1.11,3,fieldKit.mid);
ears(touch?4140:5460,61,78,8,2,2.35,2,fieldKit.far);
ears(touch?2150:3010,108,132,22,3,4.28,2,fieldKit.far);
// The foremost stems have real, divided seed heads. Each grain consists of
// two ridges and a long awn; the visual mass behind them comes from the sheets.
{
 const g=new T.InstancedBufferGeometry(),P=[],I=[],L=[],tone=[];
 function vertex(x,y,z,c){P.push(x,y,z);tone.push(c);return tone.length-1}
 for(let j=0;j<=5;j++){
  let v=j*.174,index=vertex(-.008,v,0,.11);
  vertex(.007,v,0,.54);
  if(j)I.push(index-2,index-1,index,index-1,index+1,index)
 }
 for(let j=0;j<13;j++){
  const k=j%2?1:-1,t=j/12,h=.741+.23*t,size=.59+.4*sin(pi*t);
  const u=(.025+.015*size)*k,y=h+.053+.025*size;
  let n=vertex(-.007*k,h,0,.12);
  vertex(k*.024*size,h+.034,.015,.80);vertex(k*.05*size,h+.032,.002,.24);
  vertex(u,y,.007,.89);vertex(u*1.77,y+.089-t*.045,0,.95);
  vertex(u-.017*k,y-.024,.012,.99);
  I.push(n,n+1,n+2,n+1,n+2,n+3,n+2,n+3,n+4,n+1,n+3,n+5);
 }
 for(let k of [-1,1]){
  let n=vertex(0,.344+.064*k,0,.13);
  vertex(.054*k,.484+.073*k,.036,.41);
  vertex(.086*k,.476+.073*k,-.027,.14);
  vertex(.226*k,.61+.026*k,.033,.89);
  I.push(n,n+1,n+2,n+1,n+2,n+3)
 }
 const count=touch?536:812;
 for(let j=0;j<count;j++){
   let near=fieldKit.pick(),d=fieldKit.range(0,18);
   L.push((j%2?-1:1)*(.97+6.1*near**1.6),d,fieldKit.pick(),fieldKit.pick())
 }
 attr(g,'position',P,3);attr(g,'glaze',tone,1);g.setIndex(I);
 g.setAttribute('stem',new T.InstancedBufferAttribute(new Float32Array(L),4));
 g.instanceCount=count;clusters.push([g,count]);
 const seedHeads=mesh(scene,g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,
 vertexShader:fieldKit.gl+`
 attribute vec4 stem;
 attribute float glaze;
 varying vec3 hue;
 void main(){
  float d=mod(stem.y-dist,18.)-(roam>.5?9.:5.5),s=d+dist,x=way(s)+stem.x;
  if(roam>.5)x=mod(stem.x-heroX+7.2,14.4)+heroX-7.2;
  float n=fieldNoise(x,s),a=stem.z,b=stem.w,v=position.y,gale=gust(x,s),drift=pulse(x,s);
  float part=1.-smoothstep(.22,1.72,length(vec2(x-heroX,(d+.68)*.4)));
  part*=1.-smoothstep(.21,1.48,height);
  float fade=smoothstep(-5.5,-3.91,d)*(1.-smoothstep(7.1,12.1,d));
  if(roam>.5)fade=1.-smoothstep(.52,.99,max(abs(d)*.111,abs(x-heroX)*.139));
  float lane=pathEdge(x,s,n);
  float bend=.218+.62*gale+.16*n+.25*(a-.5)+.19*drift+.076*sin(time*3.7+19.*b+s);
  float h=(.56+lane*.982)*(.86+.31*b+.084*drift+.051*n)*(1.-.196*abs(bend)+.085*gale);
  h*=fade*(1.-.57*part)*(1.-.79*forkEdge(x,s));
  float arch=(.18*v+.82*v*v)*h*bend+.17*sin(a*127.)*v*h;
  float turn=v*v*(v-.18)*part*sign(x-heroX)*1.19;
  float rotateSeed=sin(a*6.+b*5.8)*.94;
  float w=.96+.37*a;
  vec3 p=vec3(x+arch+turn+position.x*w*cos(rotateSeed),
      soil(x,s)-.061+h*v-position.x*bend*w,
      -s+v*v*(b-.69)*.38+position.z+position.x*sin(rotateSeed));
  float natural=.5*gale+.19*drift+.23*n;
  float level=.037+.72*glaze+.29*a+.07*natural;
  vec3 shadow=mix(vec3(.343,.213,.069),vec3(.417,.42,.124),smoothstep(.0,.98,b));
  vec3 oat=mix(vec3(.82,.447,.075),vec3(1.,.806,.194),a);
  vec3 head=mix(shadow,oat,smoothstep(.08,.61,level));
  head=mix(head,vec3(1.,.968,.726),smoothstep(.52,1.08,level));
  hue=head*(.914+.24*natural)+vec3(.033,.024,.005)*a;
  hue+=vec3(.29,.31,.02)*aureole(x,s);
  vec3 sprig=mix(vec3(.034,.266,.175),vec3(.423,.712,.138),smoothstep(.14,.7,level));
  hue=mix(hue,mix(sprig,vec3(.79,.947,.45),smoothstep(.6,1.,level)),green*.96);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,fragmentShader:'varying vec3 hue;void main(){gl_FragColor=vec4(hue,1.);}'
 }));
 seedHeads.frustumCulled=false
}
// Raised strokes run in the tangent direction of the moving wheat.
const aPos=[],aUV=[],aIdx=[];
for(let j=0;j<73;j++){let off=r(-1.47,1.47),s=r(0,51),l=r(.68,3.7),w=r(.013,.064);
 for(let k=0;k<5;k++){let h=k/4,d=sin(h*pi)*w,st=aPos.length/3;
 aPos.push(off-d,s,h*l,off+d,s,h*l);aUV.push(h,0,h,1);if(k)aIdx.push(st-2,st-1,st,st,st-1,st+1)}}
const silk=new T.BufferGeometry();attr(silk,'position',aPos,3);attr(silk,'uv',aUV,2);silk.setIndex(aIdx);
const road=mesh(scene,silk,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:fieldGL+`
 varying float a;uniform float progression;
 void main(){float d=mod(position.y-dist+time*4.,51.)-6.+position.z;
 float s=dist+d,x=way(s)+position.x+.095*sin(s*1.9+time);float y=soil(x,s)+.448+.058*wave(x,s)+.10*abs(position.x);
 a=sin(uv.x*3.141592)*smoothstep(-4.,0.,d)*(1.-smoothstep(26.,42.,d))* (.67+.2*progression);
 gl_Position=projectionMatrix*viewMatrix*vec4(x,y,-s,1.);}`,fragmentShader:`varying float a;void main(){gl_FragColor=vec4(1.,.988,.668,a);}`}));
road.frustumCulled=false;


// Build the crowns as overlapping three-dimensional impasto strokes.
function crown(olive,style){
 const P=[],C=[],I=[],white=new T.Color(),setColor=(s,v)=>{white.set(s).multiplyScalar(v);C.push(white.r,white.g,white.b)};
 const colors=olive?['#394d36','#305046','#577045','#486954','#85813b','#81966a','#c4bd75','#a8b176','#788f76']:['#0e272c','#0f2428','#1a3635','#152e30','#163339','#2a513d','#325536','#475d2c','#134056','#182f3a','#56682e'];
 function stroke(a,b,w,color,n){let m=P.length/3;for(let i=0;i<6;i++){let k=i/5,pt=a(k),radius=w*(.062+.94*pow(sin(k*pi),.7));for(let side of [-1,1]){
 P.push(pt[0]+radius*b[0]*side,pt[1]+radius*b[1]*side,pt[2]+radius*b[2]*side);setColor(color,(.77+k*.33+side*.24)*n)}
 if(i>0){let u=m+i*2;I.push(u-2,u-1,u,u,u-1,u+1)}}}
 if(!olive){
 for(let j=0;j<9;j++){
 const a=j*2.4,h=j===0?1:r(.34,.87),offset=j===0?0:r(.017,.087),w=j===0?.094:r(.029,.063),bend=r(.012,.035);
 function point(y,bb,rad){let m=y/h,F=(.24+.76*sin(.38+m*2.68))*(1.-m**3),d0=sin(m*8+style)*.019*m+sin(y*22)*.007,X=cos(a)*offset*(1.-.76*y)+sin(m*7+a)*bend*m+cos(bb)*w*F*rad;
 return [d0+X,y,sin(a)*offset*(1.-.76*y)+sin(bb)*w*F*rad]}
 for(let i=0;i<10;i++){let angle=i*tau/10,before=P.length/3;
 for(let k=0;k<=13;k++){let y=h*k/13;
 for(let l=0;l<2;l++){P.push(...point(y,angle+l*tau/10,.96));setColor(colors[(j+i)%5],.58+y*.59+.12*sin(i*3.14+k*.77))}
 let u=before+k*2;if(k)I.push(u-2,u-1,u,u,u-1,u+1)}}
 for(let i=0;i<(j?40:86);i++){
 const a0=r(0,tau),s0=r(.05,h*.97),len=min(h-s0+.022,r(.044,.24)),q=r(-.64,.64);
 stroke(k=>point(s0+k*len,a0+q*sin(pi*k)+.38*k,1.17+.37*k),[-sin(a0),0,cos(a0)],r(.002,.010),choice(colors),1.-.35*cos(a0)+.25*(s0/h))
 }}
 }else{
 for(let j=0;j<8;j++){let angle=j*2.4,x0=cos(angle)*r(.05,.35),z0=sin(angle)*.23,y0=r(.36,.77),rad=r(.21,.39);
 for(let k=0;k<50;k++){
 let az=r(0,tau),el=r(-1.4,1.4),l=r(.5,1.65),off=r(.01,.1);
 stroke(t=>[x0+cos(az+t*.5)*cos(el+l*(t-.5))*rad+off*sin(t*4),y0+rad*.86*sin(el+l*(t-.5)),z0+sin(az+t*.5)*cos(el+l*(t-.5))*rad],
 [-sin(az),.13,cos(az)],r(.011,.058),choice(colors),.7+.33*sin(el)-.14*cos(az))
 }
 }}
 const g=new T.BufferGeometry();attr(g,'position',P,3);attr(g,'color',C,3);g.setIndex(I);return g
}
const treeShapes=[crown(false,0),crown(false,2),crown(true,0),crown(true,1)],treeMat=basic(0xffffff,{side:T.DoubleSide,vertexColors:true});
// A crown bends above its roots. Short alternating flecks catch the wind
// separately from this larger motion, like ridges of paint on the tree.
treeMat.onBeforeCompile=sh=>{
 sh.uniforms.windClock=U.time;sh.uniforms.groove={value:fieldKit.paint};sh.uniforms.newLeaves=U.green;
 sh.vertexShader='uniform float windClock,newLeaves; varying vec2 bough;varying vec2 crossHatch;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  vec3 root=modelMatrix[3].xyz;
  float phase=windClock*1.82+root.z*.15-root.x*.09;
  float gust=sin(phase+position.y*2.+sin(position.x*11.));
  transformed.x+=position.y*position.y*(.026*gust+.007*sin(phase*2.4+position.y*23.))*(1.+newLeaves*.75);
  transformed.z+=.013*position.y*position.y*cos(phase*1.4+position.y*13.);
  transformed.xz*=1.+newLeaves*.16*smoothstep(.1,.52,position.y);
  transformed.y+=position.y*.014*sin(phase+position.x*7.)+newLeaves*.05*position.y;
  vec2 axis=vec2(position.x+position.z*.61,position.z-position.x*.57);
  bough=vec2(axis.x+.023*sin(position.y*19.+position.z*8.),position.y);
  crossHatch=vec2(axis.y+.035*sin(position.y*18.+position.x*17.),position.y);
  `);
 sh.fragmentShader='uniform sampler2D groove;uniform float windClock,newLeaves;varying vec2 bough;varying vec2 crossHatch;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  float f=texture2D(groove,bough*vec2(4.39,.86)).x-.5;
  float side=texture2D(groove,crossHatch*vec2(3.75,.94)).x-.5;
  float ff=max(abs(dFdx(bough.x)),.00004),bb=max(abs(dFdx(crossHatch.x)),.00004);
  float join=clamp(bb/(ff+bb),.15,.85);
  f=mix(f,side,join);
  float n=texture2D(groove,vec2(bough.x*1.71+crossHatch.x*1.63,bough.y*.47)).x-.5;
  vec2 climb=bough*vec2(3.4,.78)-vec2(.002*sin(windClock*2.4),.048*windClock);
  float pulp=texture2D(groove,climb).x-.5;
  float bark=texture2D(groove,vec2(crossHatch.x*5.51-sin(bough.y*19.)*.072,crossHatch.y*1.16-windClock*.021)).x-.5;
  pulp=mix(pulp,bark,join);
  float lacquer=smoothstep(.041,.38,2.1*pulp+.87*n+.23*f)*clamp(.57+.47*sin(bough.y*28.-windClock*1.64+bough.x*24.),.06,1.0);
  diffuseColor.rgb*=clamp(.86+1.69*f+n*1.51+pulp*1.48,.31,1.86);
  diffuseColor.rgb+=vec3(.033,.059,.033)*lacquer+vec3(.028,.045,.086)*max(0.,3.1*side-.13);
  diffuseColor.rgb+=newLeaves*vec3(.11,.23,.036)*(.18+lacquer+.35*max(n,0.));
  diffuseColor.rgb+=vec3(.041,.083,.03)*max(.0,2.4*f+1.21*n);
  `)
};
const distantShapes=treeShapes.map((g,id)=>{if(id<2)return g;let l=g.clone(),idx=g.getIndex().array,arr=[];
 for(let i=0;i<idx.length;i+=30){if(i%60===0)arr.push(...idx.slice(i,i+30))}
 l.setIndex(arr);return l});
let grove=[];
function tree(x,s,h,k,w=1){let obj=mesh(scene,treeShapes[k],treeMat,x,soil(x,s)-.4,-s);obj.scale.set(h*w,h,h);obj.rotation.y=r(0,tau);obj.rotation.z=r(-.045,.045);grove.push({obj,s,h,k,baseAngle:obj.rotation.z})}
for(let i=0;i<54;i++){let s=15+i*23+r(-6,8),side=choice([-1,1]),x=side*r(15,43);
 if(i%3===1)tree(x,s,r(6,15),i%2,1.15);
 for(let j=0;j<r(2,5);j++)tree(x+r(-5,5),s+r(-5,5),r(2.5,5.5),2+j%2,1.26)
}
for(let i=0;i<24;i++){let s=i*49+35,x=(i%2?1:-1)*r(9.8,16.2);
 if(i%4===2)tree(x,s,r(8,14),0);
 tree(x,s+4,r(2.3,4),3,1.6);tree(x-1.3,s,r(2,3.4),2,1.2)}
for(let [j,s] of lifts.entries()){
 let sign=j===1?-1:1,x=path(s)+sign*8.6;tree(x,s,21,0,1.26);tree(x+sign*3.2,s+3,14,1,1.14);tree(x-sign*2,s-2,8.8,1);
 tree(x,s-3,3.3,3,1.48);tree(x+sign*4,s-3,3.9,2,1.63);tree(path(s)-sign*9,s+4,11.6,0,1.3)
}
tree(-7,11,3.7,2,1.33);tree(9.5,23,9,0,1.2);
tree(-13,61,13,1);tree(-16,65,9.3,0);
// Red poppies and white field daisies. Five folded petals and a dark centre
// keep their silhouettes readable from the ground as well as from above.
const flowerGeo=new T.InstancedBufferGeometry();
{
 const p=[],ix=[],tone=[],fieldSeeds=[];
 function pt(x,y,z,t){p.push(x,y,z);tone.push(t)}
 pt(-.011,0,0,0);pt(.011,0,0,0);
 pt(-.015,.51,0,0);pt(.005,.51,0,0);
 pt(-.008,1,0,0);pt(.008,1,0,0);
 ix.push(0,1,2,1,2,3,2,3,4,3,4,5);
 for(let k=0;k<5;k++){
  const a=k*tau/5,sx=cos(a),sz=sin(a),n=tone.length;
  function petal(z,h,d,t){
   const x=sx*d-sz*z,y=sz*d+sx*z;
   pt(x,1+h*.77-y*.638,h*.638+y*.77,t)
  }
  petal(0,0,0,.09);
  petal(-.048,.027,.039,.46);petal(.043,.018,.041,.64);
  petal(-.052,.057,.069,.90);petal(-.006,.046,.096,1.);
  petal(.05,.049,.073,.84);
  ix.push(n,n+1,n+2,n+1,n+2,n+4,n+3,n+1,n+4,n+4,n+2,n+5)
 }
 const start=tone.length;pt(0,1.021,.019,1.23);
 for(let j=0;j<=6;j++){
  const a=tau*j/6;pt(cos(a)*.023,1.016-sin(a)*.017,.014+sin(a)*.018,1.3);
  if(j)ix.push(start,start+j,start+j+1)
 }
 const rr=fieldKit.range;
 for(let j=0;j<64;j++){
  const x=rr(2.16,12.8)*(j%2?-1:1),s=rr(0,53);
  for(let i=0;i<7;i++)fieldSeeds.push(x+rr(-.71,.71),s+rr(-1.6,1.6),rr(1.08,1.57),rr(0,1))
 }
 flowerGeo.setIndex(ix);attr(flowerGeo,'position',p,3);attr(flowerGeo,'petalTone',tone,1);
 flowerGeo.setAttribute('loc',new T.InstancedBufferAttribute(new Float32Array(fieldSeeds),4));flowerGeo.instanceCount=fieldSeeds.length/4
}
const flowers=mesh(scene,flowerGeo,new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:fieldKit.gl+`
 attribute vec4 loc;
 attribute float petalTone;
 varying vec3 colorP;
 void main(){
  float d=mod(loc.y-dist,53.)-(roam>.5?23.:5.),s=dist+d,x=way(s)+loc.x;
  if(roam>.5)x=mod(x-heroX+14.,28.)+heroX-14.;
  float w=gust(x,s),n=fieldNoise(x,s),h=min(position.y,1.);
  float f=smoothstep(-5.,-3.5,d)*(1.-smoothstep(32.,48.,d));
  if(roam>.5)f=(1.-smoothstep(16.,23.,abs(d)))*(1.-smoothstep(10.,14.,abs(x-heroX)))*pathEdge(x,s,n);
  f*=1.-forkEdge(x,s);
  float lean=.246+.53*w+.28*(loc.w-.5)+.25*n;
  float foot=(1.-smoothstep(.32,1.45,length(vec2(x-heroX,d*.51))))*(1.-smoothstep(.1,1.5,height));
  float y=soil(x,s)-.042+(h*loc.z*f*(1.-.1*abs(lean))*(1.-.7*foot));
  float scale=(.75+.54*loc.w)*f*(1.+.41*green);
  float a=loc.w*2.2-1.1,xLocal=position.x*scale,b=position.y-h;
  vec3 p=vec3(x+h*h*(lean+foot*sign(x-heroX))+xLocal*cos(a)-b*sin(a),y+xLocal*sin(a)+b*cos(a),-s+position.z*scale-.08*h);
  vec3 dark=loc.w>.80?vec3(.68,.44,.15):vec3(.48,.089,.025);
  vec3 sun=loc.w>.80?vec3(1.,.98,.862):vec3(1.,.247,.046);
  colorP=mix(dark,sun,petalTone);
  if(petalTone<.01)colorP=vec3(.34,.38,.114);
  if(petalTone>1.1)colorP=loc.w>.8?vec3(.96,.53,.02):vec3(.17,.078,.05);
  colorP*=.93+.12*w+.11*n;
  colorP+=vec3(.085,.069,.036)*aureole(x,s);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,fragmentShader:'varying vec3 colorP;void main(){gl_FragColor=vec4(colorP,1.);}'}));
flowers.frustumCulled=false;
function updateWoods(s){
 fieldKit.density.value=detail;
 for (let q of grove){
  let d=q.s-s;
  const free=U.roam.value>.5;
  if(free)d=abs(d);
  q.obj.visible=d>-10&&d<146;
  if(free&&d<12){
   // Do not interpose a trunk when walking around the base of a tree.
   const ax=U.heroX.value,az=-s,bx=cam.position.x-ax,bz=cam.position.z-az;
   const cx=q.obj.position.x-ax,cz=q.obj.position.z-az;
   const p=clamp((cx*bx+cz*bz)/max(.1,bx*bx+bz*bz));
   if(p>.015&&Math.hypot(cx-p*bx,cz-p*bz)<(q.k<2?.14:.64)*q.h+.42)q.obj.visible=false
  }
  if(!q.obj.visible)continue;
  q.obj.geometry=d>(q.k<2?64:36)*detail?distantShapes[q.k]:treeShapes[q.k];
  q.obj.scale.y=q.h*ease(1,.04,(d-85)/61);
  q.obj.rotation.z=q.baseAngle-(q.k<2?.008:.014)*sin(.18*q.s-1.98*clock+q.obj.position.x*.26);
 }
}
// Orchard windbreaks on the low hills. Each grove is a fan of brush-shaped
// crowns, one instanced draw. The farm rows under them remain world locked.
{
 const geo=new T.InstancedBufferGeometry(),positions=[],tri=[],seeds=[];
 let m=490237;
 const random=()=>((m=Math.imul(m,1664525)+1013904223>>>0)/4294967296);
 for(let j=0;j<6;j++){
  const x=(j-2.5)*.32,hh=.68+random()*.39,w=.24+random()*.32;
  const lean=random()*.34-.17;
  const b=positions.length/3;
  positions.push(x-w*.85,-.34,0,x+w*.7,-.34,.15,x-w,.45,.22,x+w*.9,.48,.42,
    x+lean-w*.7,hh*.9,.64,x+lean+w*.63,hh*.82,.48,x+lean,hh,.94);
  for(const t of [0,1,2,2,1,3,2,3,4,4,3,5,4,5,6])tri.push(b+t)
 }
 for(let i=0;i<178;i++){
  const cx=(i%2?-1:1)*(10+random()*141),z=random()*342;
  const num=3+floor(random()*6),slope=random()*.44-.26;
  for(let j=0;j<num;j++)seeds.push(cx+j*3.22,z+j*slope*4+(random()-.5)*2.7,random(),random())
 }
 attr(geo,'position',positions,3);geo.setIndex(tri);
 geo.setAttribute('plot',new T.InstancedBufferAttribute(new Float32Array(seeds),4));geo.instanceCount=seeds.length/4;
 const rows=mesh(scene,geo,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...U,daub:uniform(fieldKit.paint)},vertexShader:fieldKit.gl+`
  attribute vec4 plot;varying vec4 bark;varying vec2 groundPoint;
  void main(){
   float x=plot.x,d=mod(plot.y-dist+171.,342.)-171.,s=d+dist;
   float radius=length(vec2(x-heroX,d));
   float fan=smoothstep(48.,91.,radius)*(1.-smoothstep(137.,170.,radius))*(1.-smoothstep(142.,166.,abs(x)));
   if(fan<.012||abs(x)<7.){gl_Position=vec4(-2.,-2.,-2.,1.);return;}
   float standHeight=(1.34+plot.z*3.83)*fan;
   float w=(1.69+1.7*plot.w)*fan;
   float base=soil(x,s)+longHill(x,s)+.32;
   vec3 n=vec3(x,base,-s)+vec3(viewMatrix[0][0],0.,viewMatrix[2][0])*position.x*w;
   n.y+=position.y*standHeight;
   bark=vec4(position.z,position.y,plot.w,smoothstep(74.,164.,radius));
   groundPoint=vec2(position.x*.47+plot.z*2.,position.y*.53+plot.w*4.);
   gl_Position=projectionMatrix*viewMatrix*vec4(n,1.);
  }`,fragmentShader:`
  varying vec4 bark;varying vec2 groundPoint;uniform sampler2D daub;
  void main(){
   float oil=texture2D(daub,groundPoint).r-.52;
   vec3 tree=mix(vec3(.127,.267,.202),vec3(.425,.542,.243),bark.z);
   tree*=.71+.28*bark.y+.36*bark.x;
   tree+=vec3(.27,.21,.056)*smoothstep(.59,.96,bark.y+oil+.34*bark.x);
   tree=mix(tree,vec3(.228,.408,.464),bark.w*.54);
   gl_FragColor=vec4(tree+vec3(.54,.55,.44)*oil,1.);
  }`}));
 rows.frustumCulled=false
}



// A single child rig, shared between the prologue and all four routes.
const hero=group(),leather='#783c23',silkRed='#cf301f';
