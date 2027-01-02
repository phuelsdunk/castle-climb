// The opening map in 3D, drawn in pen and watercolour with three.js: the land, the sea, the models and the camera. It knows nothing about the game: map.js says what stands where and puts the letters and buttons on top.
// The land is built from the heights of the generator (data/relief-N, art/ground.js), its colours come from the lands (art/themes.js), and everything on it is a solid model made by code (art/things3.js, built beside the page by art/build.js).
// Two steps make the picture (art/look.js): first colours, shades and the number of every shape, then the ink where these change. Nothing is drawn while nothing changes.
// Here x goes to the right, y up into the air and z towards you, so the y of the map is z
import * as T from './three.js';
import {json,unpack} from './pack.js';
import {paint,finish,NOISE} from './art/look.js';
import {island,whose,C,wide,level} from './art/ground.js';
import {THEME,THINGS,SEA} from './art/themes.js';
import {LANDS,WORLD,REGIONS} from './land-data.js';
export const NEAR=.645,WIDE=.42; // the size on the screen: normal, and from where on names of places and buttons are left out
const MOST=1.6,STEPS=[.14,.3,NEAR,1,MOST],TILT=38,MID=30; // MID: fingers move the land as if it lay at this height
const {max,min,abs,hypot,floor,ceil,round,log2,sin,cos,PI}=Math,lim=(v,a=0,b=1)=>max(a,min(b,v)),DEEP=40000,SPOT=8,CH=32,[WW,WH]=WORLD;
const calm=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
const VIEW='uniform vec3 X,Y,Z,eye;uniform vec2 zoom;',OUT=`gl_Position=vec4(dot(wp,X)*zoom.x,dot(wp,Y)*zoom.y,-dot(wp,Z)/${DEEP}.,1.);`;
// light and hatching on the ground, in the measures of the drawings. W: a spot on the paper
const INKS=`${NOISE}const vec3 INK=vec3(.231,.165,.106);uniform float pen,pale,turn2;
// a mark in two sizes, one twice as big: while you zoom one fades into the other, so nothing jumps and nothing slides over the land
#define TWO(f) (turn2<=0.?f(W,1.):turn2>=1.?f(W*.5,.5):mix(f(W,1.),f(W*.5,.5),turn2))
#define HATCH(p,s) hatch(p)
#define TUFT(p,s) tuft(p,s,much)
float ln(float d,float w){float f=fwidth(d)*.75+.0001;return 1.-smoothstep(w*.5-f,w*.5+f,d);}
// for marks that stand in boxes: how soft the edge is comes from the zoom (s: 1 or .5, as in TWO), never from fwidth(), which jumps where two boxes meet and drew their edges as a grid on iPhones
float ln(float d,float w,float s){float f=.95*s/(px*pen);return 1.-smoothstep(w*.5-f,w*.5+f,d);}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
float hatch(vec2 p){float g=mod(p.x*.8-p.y+.9*vn(p*.16),5.6);return ln(abs(g-2.8),.85);}
float tuft(vec2 p,float s0,float much){vec2 s=vec2(44.,34.),i=floor(p/s),q=p-i*s;if(h1(i)>much)return 0.;q-=vec2(10.+h1(i+2.)*24.,8.+h1(i+4.)*10.);return max(ln(seg(q,vec2(0),vec2(0,9)),1.3,s0),max(ln(seg(q,vec2(0),vec2(-3.5,7)),1.3,s0),ln(seg(q,vec2(0),vec2(3.5,7)),1.3,s0)));}
float wave(vec2 p,float s0){vec2 s=vec2(74.,46.),i=floor(p/s),q=p-i*s;if(h1(i)>.5)return 0.;q-=vec2(8.+h1(i+2.)*30.,12.+h1(i+4.)*22.);if(q.x<0.||q.x>24.)return 0.;return ln(abs(q.y-3.*sin(q.x*.5236)),1.3,s0);}
`;
const soil=()=>new T.ShaderMaterial({glslVersion:'300 es',side:T.DoubleSide,uniforms:{X:{value:0},Y:{value:0},Z:{value:0},eye:{value:0},zoom:{value:0},pen:{value:0},turn2:{value:0},grow:{value:0},way:{value:null},pale:{value:0},px:{value:1},sd:{value:null},tint:{value:null},high:{value:null},stone:{value:null},size:{value:new T.Vector3}},vertexShader:VIEW+`in vec4 rock;uniform vec3 size;out vec3 P,M;out vec2 D,uv0;out vec3 R;void main(){vec3 g=(modelMatrix*vec4(position,1.)).xyz,wp=g-eye;P=g;M=normal;R=rock.xyz;uv0=position.xz/size.xy;D=vec2(dot(g-vec3(9560.,0.,9816.),X),dot(g-vec3(9560.,0.,9816.),Y));${OUT}}`,fragmentShader:`precision highp float;layout(location=0) out vec4 a;layout(location=1) out vec4 b;in vec3 P,M,R;in vec2 D,uv0;uniform vec3 X,Y,Z;uniform float px;uniform float grow;uniform sampler2D way,sd,tint,high,stone;${INKS}
void main(){vec4 s=texture(sd,uv0),r2=texture(way,uv0);float coast=s.r*255.-128.;if(coast<0.)discard;vec3 m=normalize(M),n=vec3(dot(m,X),dot(m,Y),dot(m,Z));vec2 W=D/pen;
 float river=s.g*64.-32.,road=min(r2.r,r2.b<=grow?r2.g:1.)*64.,rk=R.x*255.,near=smoothstep(.1,.3,px),k=vn(P.xz*.02)*.6+vn(P.xz*.07)*.4-.5,elev=P.y-rk;
 // the wash of the land, stronger on the hills, with patches where the brush was wetter
 vec3 w=texture(tint,uv0).rgb,hi=texture(high,uv0).rgb,c=mix(w,hi,.85*smoothstep(26.,74.,elev+k*26.));float p=vn(P.xz*.0065+7.)+.12*k;c=mix(c,hi,.2*smoothstep(.66,.672,p));c=mix(c,vec3(1.,.965,.867),.2*(1.-smoothstep(.27,.282,p)));
 c=mix(vec3(.902,.827,.627),c,smoothstep(8.5,9.5,coast+k*3.));if(pale>.5)c=vec3(.98,.965,.918);
 float steep=1.-m.y,dark=smoothstep(.2,.235,n.x+k*.16)*smoothstep(.015,.05,steep),lit=(1.-smoothstep(-.235,-.2,n.x+k*.16))*smoothstep(.015,.05,steep),h=TWO(HATCH),ink=0.,much=.16+.3*smoothstep(.05,.2,steep);
 // the line over a hill comes from finish() in art/look.js, as every outline does: then it is as wide as all others
 bool wet=river>0.&&rk<12.;
 if(rk>7.){ // rock: its own colour, snow near the top, lava on a volcano
  float f=R.y,e=smoothstep(7.,10.,rk+k*4.);vec3 r=R.z>.5?vec3(.50,.45,.40):texture(stone,uv0).rgb;float sn=f-.7+.07*sin(W.x*.16)+.05*sin(W.x*.37+2.);if(pale>.5)r=c;
  if(R.z>.5){float q=f*2.;if(q>.8+.06*sin(W.x*.3)||(q>.36+.12*sin(W.x*.45)&&abs(n.x)<.1+.1*(q-.4)))r=pale>.5?r:vec3(.776,.478,.282);}else{if(sn>0.&&pale<.5)r=vec3(.949,.914,.831);ink=max(ink,.9*ln(abs(sn)/max(fwidth(sn),1e-5)*fwidth(W.x),1.5));}
  c=mix(c,r,e);dark=smoothstep(.0,.05,n.x+k*.1);lit=1.-smoothstep(-.45,-.4,n.x);
  // the fold between the light and the dark side
  ink*=smoothstep(.04,.25,px);ink=max(ink,.75*smoothstep(.04,.25,px)*e*smoothstep(.3,.42,steep)*ln(abs(n.x+k*.1)/max(fwidth(n.x+k*.1),1e-5)*fwidth(W.x),1.2));}
 if(pale<.5){c=mix(c,vec3(1.,.965,.867),.26*lit);c=mix(c,vec3(.29,.2,.133),(rk>7.?.22:.13)*dark);}
 c=mix(c,INK,(pale>.5?.55:.36)*dark*h);
 if(rk<5.&&!wet&&road>14.&&coast>10.)ink=max(ink,.7*TWO(TUFT));
 float id=rk>7.?4.:2.,wt=.34;
 if(wet){c=pale>.5?c:vec3(.663,.765,.753);id=3.;wt=.3;ink=0.;}
 // roads: a light band, a broken line on both sides, never thinner than a dot or two
 if(rk<12.){float half0=max(5.6,2./px),o=.9*pen*(1.+turn2);c=mix(c,pale>.5?vec3(.98,.965,.918):vec3(.937,.875,.698),smoothstep(half0+.6/px,half0-.6/px,road));if(road<half0+2.*o){ink*=step(half0,road);ink=max(ink,.8*near*ln(abs(road-half0)/o,1.5)*smoothstep(.3,.36,vn(P.xz*.13+5.)));}if(wet&&road<half0){id=2.;wt=.34;}}
 a=vec4(mix(c,INK,ink),wt);b=vec4((64.*256./256.)/255.,id/255.,n.x*.5+.5,n.y*.5+.5);}`});
const sea=()=>new T.ShaderMaterial({glslVersion:'300 es',side:T.DoubleSide,uniforms:{X:{value:0},Y:{value:0},Z:{value:0},eye:{value:0},zoom:{value:0},pen:{value:0},turn2:{value:0},pale:{value:0},px:{value:1},shore:{value:null}},vertexShader:VIEW+`out vec3 P;out vec2 D;void main(){vec3 wp=position-eye;P=position;D=vec2(dot(position-vec3(9560.,0.,9816.),X),dot(position-vec3(9560.,0.,9816.),Y));${OUT}}`,fragmentShader:`precision highp float;layout(location=0) out vec4 a;layout(location=1) out vec4 b;in vec3 P;in vec2 D;uniform vec3 Z;uniform float px;uniform sampler2D shore;${INKS}
void main(){vec2 W=D/pen,u=P.xz/vec2(${WORLD});float d=texture(shore,u).r*255.;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)d=255.;vec3 c=pale>.5?vec3(.98,.965,.918):vec3(.663,.765,.753);vec2 q=P.xz+420.*(vec2(vn(P.zx*.0021),vn(P.xz*.0023+9.))-.5)+vec2(P.z,-P.x)*.6;float k=vn(q*.0016+3.)*.6+vn(q.yx*.0041)*.4+.05*vn(P.xz*.05);if(pale<.5){c=mix(c,vec3(.58,.70,.70),.28*smoothstep(.6,.62+.004/px,k));c=mix(c,vec3(1.,.965,.867),.13*(1.-smoothstep(.34-.004/px,.36,k)));c=mix(c,vec3(.80,.86,.82),.5*(1.-smoothstep(4.,42.,d)));}
 float w=.8*pen*(1.+turn2)+.25/px,i=0.;for(int j=0;j<3;j++){float r=j==0?10.:j==1?22.:37.;i=max(i,(j==0?.5:j==1?.3:.2)*(1.-smoothstep(w*.5,w*.5+.8/px,abs(d-r-1.6*sin(W.x*.05)))));}
 i=max(i*smoothstep(.06,.2,px),.42*TWO(wave)*step(48.,d));a=vec4(mix(c,INK,i),.5);b=vec4(64./255.,1./255.,.5,.5);}`});
// one shader for all that stands on the land: the one of the single places, with a place in the world
const model=()=>{const m=paint(),f=m.fragmentShader;for(const u of['X','Y','Z'])m.uniforms[u].value=0;Object.assign(m.uniforms,{eye:{value:0},zoom:{value:0},zc:{value:0},add:{value:0}});m.vertexShader=VIEW+`uniform float zc,add;in vec4 col;in vec2 tuv;in vec3 mid,half3;in vec4 opt;out vec3 C;out vec2 S,Q,D;out vec3 N;flat out vec4 O;
void main(){mat4 m=modelMatrix;float i=mod(opt.x,16384.),more=add;
#ifdef USE_INSTANCING
m=m*instanceMatrix;more+=mod(floor(m[3].x)*61.,16300.)+mod(floor(m[3].z)*37.,16300.); // from where it stands, so that it looks the same in every picture
#endif
 float s=length(m[0].xyz);mat3 R=mat3(m)/s;vec3 x=X*R,y=Y*R,z=Z*R,p=position/32.,v=p-mid/32.,h=half3/32.,e=h;bool r=mod(floor(opt.y/16.),2.)>.5;if(r)h.x=h.z=max(h.x,h.z);
 float w=r?length(vec2(x.x*e.x,x.z*e.z)):dot(abs(x),h),t=r?length(y*e):dot(abs(y),h);D=vec2(dot(v,x),dot(v,y));S=D/vec2(max(w,.01),max(t,.01));Q=tuv/16.;C=col.rgb;O=opt;O.x=opt.x-i+mod(i+more,16300.)+20.;N=vec3(dot(normal,x),dot(normal,y),dot(normal,z));
 vec3 wp=(m*vec4(p-vec3(0.,0.,zc),1.)).xyz-eye;${OUT}}`;m.fragmentShader=f;return m};
const tex=(d,w,h,near)=>{const t=new T.DataTexture(d,w,h);t.minFilter=t.magFilter=near?1003:T.LinearFilter;t.needsUpdate=true;return t};
const geo=g=>{const o=new T.BufferGeometry,four={position:4,normal:4,col:4,tuv:2,mid:4,half3:4,opt:4};for(const k in four)o.setAttribute(k,new T.BufferAttribute(g[k],four[k],k==='normal'||k==='col'));o.setIndex(new T.BufferAttribute(g.index,1));o.userData.far=g.far;return o};
// the spots along a line, d apart
const fine=(p,d)=>{const o=[];for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/d));for(let j=0;j<n;j++)o.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}return[...o,p.at(-1)]};

/* box: the element the map fills, cv: its canvas. x.tap(X,Y): a tap on the land, x.frame(t): before every picture, x.live(): is the map on the screen?, x.free(): may fingers turn and tilt it? */
export function world(box,cv,x){
// FULL: the dots of the screen, for the picture that stands still. Zooming and whatever else needs a whole new picture every time is done with fewer on a slow phone (rough): without averaging (plain) and then with low dots. weak: even moving the map is too much
const FULL=min(3,devicePixelRatio||1);let DPR=FULL,low=FULL,plain=false,rough=false,weak=false,SS=2,smooth=true,need=true;const lands=[],V=(x,y,z)=>new T.Vector3(x,y,z);
const gl=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});gl.setPixelRatio(1);gl.setClearColor(0,0);
const scene=new T.Scene(),page=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,-1,1),add=(g,m)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=m===thing?0:1;scene.add(o);return o};
// what every shader of the map knows: the three directions of the screen in the world, where you look and how big
const U={X:V(1,0,0),Y:V(0,1,0),Z:V(0,0,1),eye:V(0,0,0),zoom:{x:1,y:1,isVector2:true,toArray(a=[],i=0){a[i]=this.x;a[i+1]=this.y;return a}}},mats=[],share=m=>{for(const k in U)m.uniforms[k].value=U[k];mats.push(m);return m};
const thing=share(model()),F=finish(`#define WORLD ${DEEP*2}.\n#define INKED`);Object.assign(F.uniforms,{far:{value:3.5},ground:{value:8},soft:{value:1}});{const s=new T.Mesh(new T.PlaneGeometry(2,2),F);s.frustumCulled=false;page.add(s)}
// set just before a mesh is drawn, because all things share one shader. zc: the middle of its depth, more: added to the numbers of its shapes, so that two things side by side get a line between them
const own=(e,zc,more)=>{e.onBeforeRender=()=>{thing.uniforms.zc.value=zc;thing.uniforms.add.value=more;thing.uniformsNeedUpdate=true};return e};

/* the crew builds the models beside the page, what is nearest to the middle of the view first */
const due=new Map(),jobs=[];let ids=0;const crew=Array.from({length:max(1,min(4,(navigator.hardwareConcurrency||2)-1))},()=>{const w=new Worker(new URL('./art/build.js',import.meta.url),{type:'module'});w.free=true;w.onmessage=({data:d})=>{w.free=true;w.q=null;const f=due.get(d.id);due.delete(d.id);if(!f(d))need=true;next()};// where a browser allows no such helper, the page builds them itself
 w.onerror=e=>{if(w.alone)return;w.alone=import('./art/build.js');w.postMessage=q=>w.alone.then(b=>setTimeout(()=>w.onmessage({data:b.build(q)})));if(w.q)w.postMessage(w.q)};return w});
const next=()=>{for(const w of crew)if(w.free&&jobs.length){let b=0,m=1e12;jobs.forEach((j,i)=>{const d=j.at?hypot(j.at.x-eye.x,j.at.y-eye.y):-1;if(d<m){m=d;b=i}});const[j]=jobs.splice(b,1);j.q.id=++ids;due.set(j.q.id,j.done);w.free=false;w.postMessage(w.q=j.q)}},ask=(q,done,at)=>{jobs.push({q,done,at});next()};

/* the sea: paper blue with a few waves, and three lines around every coast. shore: how far it is to the coast, 255 at most, for the whole world */
const SX=ceil(WW/C),SY=ceil(WH/C),shore=new Uint8Array(SX*SY).fill(255),deep=new T.DataTexture(shore,SX,SY,T.RedFormat);deep.unpackAlignment=1;deep.magFilter=deep.minFilter=T.LinearFilter;deep.needsUpdate=true;
{const m=share(sea()),g=new T.BufferGeometry,E=3e4;m.uniforms.shore.value=deep;g.setAttribute('position',new T.BufferAttribute(new Float32Array([-E,-2,-E,-E,-2,WH+E,WW+E,-2,WH+E,-E,-2,-E,WW+E,-2,WH+E,WW+E,-2,-E]),3));add(g,m).renderOrder=2} // from front to back: what is covered is never painted

/* small things: everything that looks the same is one mesh, and gather() gives the graphics chip only those near the screen.
   still: what always stands there, live: what the game puts there, by continent. Each is {x, y, z: how high, k: size, a: turned, r: 0 to 1, who stays when there are fewer} */
const kinds=new Map(),kind=(part,col)=>{const id=part+'.'+(col||'');let t=kinds.get(id);if(!t){t={still:[],live:{},mesh:[],add:(kinds.size+1)*977};kinds.set(id,t);ask({part:[part,...col?col.split(','):[]],both:1},d=>{t.geo=d.g.map(geo);got=null})}return t};
const mesh=(t,i,n)=>{let m=t.mesh[i];if(!m||m.cap<n){m?.dispose();if(m)scene.remove(m);m=t.mesh[i]=new T.InstancedMesh(t.geo[i],thing,m?n*2:max(n,8));m.cap=m.instanceMatrix.count;m.frustumCulled=false;own(m,0,t.add);scene.add(m)}return m};
const m4=new T.Matrix4();let got=null;
// how the map gets simpler the further away it is, like a map on paper: fewer trees, but bigger ones. Places, stops and you keep their size on the land (the player's wish)
const many=()=>eye.Z*min(2,FULL)<.09?0:lim((eye.Z/WIDE)**1.1,.14,1);
const DOTS=.04; // with the whole world on the screen a place would only be a dot of ink: then there is just land
// Only what is on the screen or a little beside it. A new size always sets everything again: later, in the middle of a move, it would be seen
const gather=()=>{const r=hypot(vw,vh)/2/eye.Z,far=r*.15;if(got&&got.Z===eye.Z&&abs(got.turn-turn)<2&&abs(got.tilt-tilt)<2&&hypot(got.x-eye.x,got.y-eye.y)<far)return;got={x:eye.x,y:eye.y,Z:eye.Z,turn,tilt};const A=vw/2/eye.Z+far*1.3+160,B=vh/2/eye.Z/S+far*1.3+260,much=many(),grow=much?much**-.35:1,dots=eye.Z*min(2,FULL),near=dots>1.9,tiny=dots<.6; // trees are small: their finest lines show only from very near
 for(const t of kinds.values())if(t.geo){const l=[];for(const[list,live]of[[t.still,0],...Object.values(t.live).map(l=>[l,1])])for(const e of list){const p=e.x-eye.x,q=e.y-eye.y;if(abs(p*co-q*si)>A||abs(p*si+q*co)>B)continue;const k=live?eye.Z<DOTS&&!e.dot?0:e.k*(e.dot?max(1,.34/eye.Z):1):e.k*grow*(e.r===undefined?+(much>0):lim((much-e.r)/.1+1));if(k>.01)l.push([e,k])}
  for(const m of t.mesh)if(m)m.visible=false;if(!l.length)continue;const m=mesh(t,near?1:0,l.length);l.forEach(([e,k],i)=>{const c=cos(e.a||0)*k,s=sin(e.a||0)*k;m.setMatrixAt(i,m4.set(c,0,s,e.x,0,k,0,e.z,-s,0,c,e.y,0,0,0,1))});if(!near)m.geometry.setDrawRange(0,tiny?m.geometry.userData.far:Infinity);m.count=l.length;m.visible=true;m.instanceMatrix.needsUpdate=true}};
let ship=null;const fleet={}; // fleet: the ships that have sailed so far, null while one is being built
const SHIP={visible:false};

/* one continent. n: which, w: land/N.json, packed as data/land-N. Its spots count from its own corner, x and y say where that lies in the world */
let lines;const pause=(()=>{let t=0;return async()=>{const n=performance.now();if(n-t>14){await new Promise(r=>setTimeout(r));t=performance.now()}}})(); // the page stays alive while a continent is made
async function land(n,w){lines??=json('places').catch(e=>{lines=null;throw e});const[buf,L]=await Promise.all([unpack('relief-'+n,w.w/16,w.w*w.h/256),lines]),[ox,oy]=LANDS[n].at,stops=Object.entries(w.at).filter(([i])=>L[i]),region=i=>w.in[i]??REGIONS.length-1;
 // a place stands behind its stop, where it covers no floor (docs/places-look/clear.mjs). Both need level ground
 const g=island(w,buf,level(w,L)),o={n,x:ox,y:oy,high:g.high,places:new Map(),cells:[],ways:{},growing:null};
 const{F,rock,NX,NY}=g,A=ceil(w.w/SPOT),B=ceil(w.h/SPOT),sd=new Uint8Array(A*B*4),wet=new Float32Array(A*B).fill(-32);
 const draw=(l,R,f,not=[])=>{for(let i=1;i<l.length;i++){const[a,b]=[l[i-1],l[i]];if(not.some(p=>hypot(p[0]-a[0],p[1]-a[1])<25))continue;const X=b[0]-a[0],Y=b[1]-a[1],Q=X*X+Y*Y||1;for(let y=max(0,floor((min(a[1],b[1])-R)/SPOT));y<=min(B-1,(max(a[1],b[1])+R)/SPOT);y++)for(let x=max(0,floor((min(a[0],b[0])-R)/SPOT));x<=min(A-1,(max(a[0],b[0])+R)/SPOT);x++){const px=(x+.5)*SPOT-a[0],py=(y+.5)*SPOT-a[1],u=lim((px*X+py*Y)/Q);f(y*A+x,hypot(px-X*u,py-Y*u),i-1+u)}}};
 for(const r of w.rivers)draw(r.p,58,(i,d,t)=>{const a=floor(t),e=min(a+1,r.p.length-1);wet[i]=max(wet[i],wide(r,a)+(wide(r,e)-wide(r,a))*(t-a)-d)});
 for(let y=0;y<B;y++){if(!(y%32))await pause();for(let x=0;x<A;x++){const i=y*A+x;sd[i*4]=lim(round(F((x+.5)*SPOT,(y+.5)*SPOT)+128),0,255);sd[i*4+1]=lim((wet[i]+32)*4,0,255);sd[i*4+3]=255}}
 // the colours of the lands run into each other at their borders; woods are darker, so that they still show from far away
 const who=whose(stops.map(([i,[x,y]])=>[x,y,region(i)])),W=32,a=ceil(w.w/W),b=ceil(w.h/W),reg=new Uint8Array(a*b);for(let j=0;j<b;j++){await pause();for(let i=0;i<a;i++)reg[j*a+i]=who(i*W+16,j*W+16)}
 const wash=key=>{const c=document.createElement('canvas'),d=document.createElement('canvas');c.width=d.width=a;c.height=d.height=b;const p=c.getContext('2d'),q=d.getContext('2d',{willReadFrequently:true});for(let j=0;j<b;j++)for(let i=0;i<a;i++){p.fillStyle=THEME[reg[j*a+i]][key];p.fillRect(i,j,1,1)}
  p.scale(1/W,1/W);if(key!=='rock'){p.globalAlpha=.2;p.fillStyle='#5f7a4a';for(const[x,y]of[...w.t,...w.o]){p.beginPath();p.arc(x,y,34,0,7);p.fill()}}
  // soft borders. Not with a filter: Safari has none on a canvas
  const m=p.getImageData(0,0,a,b).data;let s=Float32Array.from(m),t=new Float32Array(m.length);for(let k=0;k<2;k++){for(let j=0;j<b;j++)for(let i=0;i<a;i++)for(let z=0;z<4;z++){let v=0,n=0;for(let e=-2;e<=2;e++){const I=k?i:i+e,J=k?j+e:j;if(I<0||J<0||I>=a||J>=b)continue;v+=s[(J*a+I)*4+z];n++}t[(j*a+i)*4+z]=v/n}[s,t]=[t,s]}return tex(Uint8Array.from(s),a,b)};
 const m=share(soil()),u=m.uniforms;u.sd.value=tex(sd,A,B);u.tint.value=wash('wash');u.high.value=wash('hill');u.stone.value=wash('rock');u.size.value.set(A*SPOT,B*SPOT,0);o.way=new Uint8Array(A*B*4).fill(255);u.way.value=o.road=tex(o.way,A,B);o.mat=m;
 // squares of ground, twice as fine where a mountain stands and half as fine from far away
 const J={},index=(n,s=1)=>J[n+'/'+s]??=(()=>{const I=[],r=(n+1)*s;for(let b=0;b<n;b+=s)for(let a=0;a<n;a+=s){const i=b*(n+1)+a;(a/s+b/s)%2?I.push(i,i+r,i+s,i+s,i+r,i+r+s):I.push(i,i+r,i+r+s,i,i+r+s,i+s)}return new T.BufferAttribute(new Uint16Array(I),1)})();
 for(let b=0;b*CH<NY;b++)for(let a=0;a*CH<NX;a++){await pause();let dry=0,rk=0,top=0;for(let j=-1;j<=CH+1;j++)for(let i=-1;i<=CH+1;i++){const x=(a*CH+i)*C,y=(b*CH+j)*C;if(F(x,y)>0)dry=1;if(!rk&&!(i%2)&&!(j%2)&&rock(x,y)[0]>0)rk=1}if(!dry)continue;
  const n=rk?CH*2:CH,q=CH*C/n,P=new Float32Array((n+1)**2*3),M=new Int8Array((n+1)**2*4),R=new Uint8Array((n+1)**2*4),H=g.high;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=a*CH*C+i*q,y=b*CH*C+j*q,k=j*(n+1)+i;let h=H(x,y);if(rk&&(i===0||i===n)&&j%2)h=(H(x,y-q)+H(x,y+q))/2;if(rk&&(j===0||j===n)&&i%2)h=(H(x-q,y)+H(x+q,y))/2;const r=rock(x,y),e=r[0]>0?6:12,dx=(H(x-e,y)-H(x+e,y))/2/e,dz=(H(x,y-e)-H(x,y+e))/2/e,l=hypot(dx,1,dz);P.set([x,h,y],k*3);top=max(top,h);M.set([dx/l*127,127/l,dz/l*127,0],k*4);R.set([min(255,r[0]),r[1]*255,r[2]?255:0,0],k*4)}
  const e=new T.BufferGeometry;e.setAttribute('position',new T.BufferAttribute(P,3));e.setAttribute('normal',new T.BufferAttribute(M,4,true));e.setAttribute('rock',new T.BufferAttribute(R,4,true));e.setIndex(index(n));const s=add(e,m);s.position.set(ox,0,oy);o.cells.push({e:s,fine:index(n),rough:index(n,rk?2:1),x:ox+(a+.5)*CH*C,y:oy+(b+.5)*CH*C,r:CH*C*.71,h:top})}
 // the sea learns where this coast is
 await pause();const dist=new Float32Array(NX*NY).fill(255),f=(a,b)=>a<0||b<0||a>=NX||b>=NY?-9:F(a*C,b*C);for(let b=0;b<NY;b++)for(let a=0;a<NX;a++){const v=f(a,b);if(v>0)dist[b*NX+a]=0;else{let m=0;for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=f(a+x,b+y);if(q>0)m=max(m,q/(q-v))}if(m)dist[b*NX+a]=C*(1-m)}}
 for(const s of[1,-1])for(let n=0;n<NX*NY;n++){const i=s>0?n:NX*NY-1-n,a=i%NX,b=i/NX|0;for(const[x,y]of[[-s,0],[0,-s],[-s,-s],[s,-s]])if(a+x>=0&&a+x<NX&&b+y>=0&&b+y<NY)dist[i]=min(dist[i],dist[i+x+y*NX]+C*hypot(x,y))}
 for(let b=0;b<NY;b++)for(let a=0;a<NX;a++){const i=(b+round(oy/C))*SX+a+round(ox/C);if(a+round(ox/C)>=0&&a+round(ox/C)<SX&&b+round(oy/C)>=0&&i<shore.length&&i>=0)shore[i]=min(shore[i],dist[b*NX+a])}deep.needsUpdate=true;
 // the roads, a spot every 9 steps. A bridge lifts them
 w.ways.forEach((e,i)=>o.ways[i]={l:fine(e.pts,9).map(([x,y])=>{let z=g.high(x,y);for(const b of w.bridges){const d=hypot(b[0]-x,b[1]-y);if(d<33)z=max(z,g.high(b[0],b[1])+12-9*(d/33)**2)}return[x,y,z]})});
 o.draw=(l,R,f)=>draw(l,R,f,w.bridges); // no road under a bridge, or it shows through the arch
 o.bridges=w.bridges.map(b=>{let m=1e9,i=0;w.ways.forEach((_,k)=>{o.ways[k].l.forEach(p=>{const d=hypot(p[0]-b[0],p[1]-b[1]);if(d<m){m=d;i=k}})});return[i,b]}); // which road each bridge carries
 // what always stands there
 const clear=stops.flatMap(([i,[x,y]])=>{const[,A,B,,a,b,c]=L[i]||[];return[[x,y,44],...A?[[-1,-1],[1,-1],[-1,1],[1,1]].map(([i,j])=>[x+a+i*A*.4,y-b+j*B*.3,A*.6]):[],...c?[[x+a+c[0],y-b+c[1],c[2]+16]]:[]]});
 const put=(l,x,y,k=1,z)=>{if(l&&(z!==undefined||g.rock(x,y)[0]<14)){ // nothing grows on bare rock
 if(z===undefined&&clear.some(([X,Y,A])=>{if(abs(x-X)>A||y-Y<-22||y-Y>400)return false;const d=y-Y-(g.high(x,y)-g.high(X,Y))/Math.tan(TILT*PI/180);return d>-22&&d<90}))return; // and nothing in front of a floor, a building or people, as you see it with north up
 const t=kind(l[0],l[2]);t.still.push({x:x+ox,y:y+oy,z:z??g.high(x,y),k:l[1]*k,a:0,r:abs(sin(x*12.9898+y*78.233)*43758.5453)%1})}},of=(x,y)=>THEME[who(x,y)];
 for(const[x,y,k,v]of w.t)put(of(x,y).t[v],x,y,k);for(const[x,y,k]of w.o)put(of(x,y).o,x,y,k);for(const[x,y,i]of w.A)put(of(x,y).more[i]||THINGS[i],x,y);for(const[x,y]of w.S0)put(['stones',.34],x,y);for(const[i,x,y,k]of w.sea)put(SEA[i],x,y,k,0);for(const v of Object.values(w.vents))put(['puff',.6],v[0],v[1],1,g.low(v[0],v[1])+v[2]*1.12);
 for(const[i,[x,y]]of stops){const[s,half,rz,line,side,back]=L[i],X=x+side,Y=y-back;o.places.set(i,{key:i,line,s,side,back,x:X+ox,y:Y+oy,z:g.high(X,Y)+1.2,r:max(half,rz)+20,n:places.length+1});places.push(o.places.get(i))}
 lands.push(o);got=null;need=true;return o}

/* the places: a small model of each for far away, and one with everything small for near. Only what has been on the screen is ever built */
const places=[],stand=(q,d)=>{const e=own(add(geo(d.g[0]),thing),d.zc,q.n*523%16000);e.visible=false;e.turns=d.turns.map(t=>{const o=own(new T.Mesh(geo(t.g),thing),d.zc,q.n*523%16000);o.frustumCulled=o.visible=o.matrixAutoUpdate=false;wind.add(o);return{...t,o,axis:V(...t.axis),at:[t.at[0],t.at[1],t.at[2]-d.zc]}});return e};
/* what turns: sails and water wheels (K.turning in art/kit3.js). Each is built once and only turned, TICKS times a second, while the map stands still, from NEARBY on and not for longer than REST after the last touch.
   Only a rectangle around it is painted: what stands still there is kept (q.keep: colours, numbers and depth), so the land and the houses are not painted again */
const TICKS=12,NEARBY=WIDE,REST=60000,MILLS=4,wind=new T.Scene();let lively=!calm,clock=0,tock=0;const ma=new T.Matrix4(),mb=new T.Matrix4();
const pose=(e,on)=>{if(on)e.updateMatrix();for(const t of e.turns){t.o.visible=on;if(!on)continue;const[x,y,z]=t.at;ma.makeRotationAxis(t.axis,-t.speed*clock*PI/30);mb.makeTranslation(-x,-y,-z);ma.multiply(mb);mb.makeTranslation(x,y,z);ma.premultiply(mb);t.o.matrix.multiplyMatrices(e.matrix,ma)}};
// only what may be seen in this part of the screen is sent to the graphics chip
const cull=s=>{for(const o of lands)for(const q of o.cells)q.e.visible=see(q.x,q.y,0,q.r,q.h,s);for(const q of places)if(q.now)q.now.visible=see(q.x,q.y,q.z,q.r*1.3,q.s*280,s)};
// the land with everything on it, into the part of rt that is set
const paintAll=()=>{gl.setRenderTarget(rt);gl.render(scene,cam);paintWind()},paintWind=()=>{gl.autoClear=false;gl.setRenderTarget(rt);gl.render(wind,cam);gl.autoClear=true};
// a rectangle from one target to another, with its depth. ox, oy: where it begins there
const moveAll=new T.ShaderMaterial({glslVersion:'300 es',depthFunc:1,uniforms:{a:{value:null},b:{value:null},z:{value:null},by:{value:V(0,0,0)}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float;precision highp sampler2D;uniform sampler2D a,b,z;uniform vec3 by;layout(location=0) out vec4 o;layout(location=1) out vec4 p;void main(){ivec2 i=ivec2(gl_FragCoord.xy)+ivec2(by.xy);o=texelFetch(a,i,0);p=texelFetch(b,i,0);gl_FragDepth=texelFetch(z,i,0).r;}'}),carrier=new T.Scene();{const s=new T.Mesh(new T.PlaneGeometry(2,2),moveAll);s.frustumCulled=false;carrier.add(s)}
const carry=(from,to,x,y)=>{const u=moveAll.uniforms;u.a.value=from.textures[0];u.b.value=from.textures[1];u.z.value=from.depthTexture;u.by.value.set(x,y,0);gl.autoClear=false;gl.setRenderTarget(to);gl.render(carrier,cam);gl.autoClear=true};
// where the turning parts of a place are on the screen: left, top, right, bottom
const swept=(q,e)=>{const r=[1e9,1e9,-1e9,-1e9],k=e.scale.x;for(const t of e.turns){const[x,y]=on(e.position.x+t.at[0]*k,e.position.z+t.at[2]*k,e.position.y+t.at[1]*k),R=t.r*k*eye.Z,a=R*Math.sqrt(1-min(1,t.axis.dot(U.X)**2))+12*k*eye.Z,b=R*Math.sqrt(1-min(1,t.axis.dot(U.Y)**2))+12*k*eye.Z;r[0]=min(r[0],x-a);r[1]=min(r[1],y-b);r[2]=max(r[2],x+a);r[3]=max(r[3],y+b)}return r};
const blow=t=>{if(!lively||!prev||eye.Z<NEARBY||t-busy>REST||t-tock<1000/TICKS-4)return;const all=places.filter(q=>q.now?.turns.length);if(!all.length)return;clock+=min(.1,(t-tock)/1000);tock=t;
 all.sort((a,b)=>hypot(a.x-eye.x,a.y-eye.y)-hypot(b.x-eye.x,b.y-eye.y));let any=false,fresh=false;for(const q of all.slice(0,MILLS)){if(q.kept!==prev){if(fresh)continue;fresh=true} // keeping what stands still is the dear part: one place at a time
  const e=q.now,[l,o,r,u]=swept(q,e),reach=ceil(2.2*F.uniforms.unit.value)+3,w=pics[0].width,h=pics[0].height,a=max(0,floor(l*DPR)),b=max(0,floor(h-u*DPR)),n=min(w,ceil(r*DPR))-a,m=min(h,ceil(h-o*DPR))-b;if(n<1||m<1)continue;
  const x=max(0,a*SS-reach),y=max(0,b*SS-reach),W=min(rt.width,(a+n)*SS+reach)-x,H=min(rt.height,(b+m)*SS+reach)-y;rt.scissorTest=true;rt.scissor.set(x,y,W,H);
  if(q.kept!==prev){if(!q.keep||q.keep.width!==W||q.keep.height!==H){drop(q);q.keep=sheets(W,H)}const E=reach/SS;cull([a-E,h-b-m-E,a+n+E,h-b+E].map(v=>v/DPR));gl.setRenderTarget(rt);gl.render(scene,cam);carry(rt,q.keep,x,y);q.kept=prev}else carry(q.keep,rt,-x,-y);
  pose(e,true);paintWind();pics[0].scissorTest=true;pics[0].scissor.set(a,b,n,m);gl.setRenderTarget(pics[0]);gl.render(page,cam);pics[0].scissorTest=false;any=true}
 rt.scissorTest=false;if(any)lay(pics[0],null)};
const drop=q=>{q.keep?.depthTexture.dispose();q.keep?.dispose();q.keep=q.kept=null};
const houses=()=>{const near=.5*eye.Z*min(2,FULL)>.3,tiny=eye.Z*min(2,FULL)<.3;let full=0;for(const q of places)if(q.full)full++;
 for(const q of places){const on=q.on&&eye.Z>DOTS&&see(q.x,q.y,q.z,q.r*1.3,q.s*280);if(on&&!q[near?'full':'lite']&&!q.busy){q.busy=true;ask({key:q.key,line:q.line,full:+near},d=>{q.busy=false;q[near?'full':'lite']=stand(q,d);return patch.push(q)},q)}
  if(q.full&&!on&&full>50){full--;q.full.geometry.dispose();for(const t of q.full.turns){t.o.geometry.dispose();wind.remove(t.o)}scene.remove(q.full);q.full=null}if(!on&&q.keep)drop(q);const e=near?q.full||q.lite:q.lite||q.full;q.now=on&&e||null;for(const m of[q.full,q.lite])if(m)m.visible=m===q.now;if(on&&e){e.position.set(q.x,q.z,q.y);e.scale.setScalar(q.s);if(e===q.lite)e.geometry.setDrawRange(0,tiny?e.geometry.userData.far:Infinity)}for(const m of[q.full,q.lite])if(m)pose(m,m.visible)}};

/* you, a model like all others: a hill or a house can stand in front of you, and you tilt with the land. You turn to whoever looks at the map, or by yaw degrees from there, and lean back LEAN degrees, so that more of your face is seen. STEPPED models for two steps and one for standing, each built once.
   who: how you look (people.js), nothing when you aren't there. gait: how far the two steps are, 0 to 1, or null. Says whether you are in the picture: until the first model is there, map.js shows a flat one */
const LEAN=12,STEPPED=8,TALL=.636,self={key:'',poses:[],now:null,was:null,is:''};
const you=(who,x,y,z,yaw,gait)=>{const key=who?JSON.stringify(who):self.key;
 if(key!==self.key){const old=self.poses;self.key=key;self.poses=[];for(let i=STEPPED;i>=0;i--)ask({person:{...who,walk:i<STEPPED?i/STEPPED:undefined},full:1},d=>{if(self.key!==key)return true;const e=self.poses[i]=own(add(geo(d.g[0]),thing),0,15500);e.visible=false;e.scale.setScalar(TALL);if(i===STEPPED)for(const m of old)if(m){scene.remove(m);m.geometry.dispose()}return true})}
 const e=who&&(self.poses[gait===null?STEPPED:floor(gait*STEPPED)%STEPPED]||self.poses[STEPPED])||null,is=e?[e.id,x,y,z,yaw,turn].join():'';if(is===self.is)return!!e;self.is=is;
 if(self.now)self.now.visible=false;if(e){e.visible=true;e.position.set(x,z,y);e.rotation.set(-LEAN*PI/180,turn*PI/180,0,'YXZ');e.rotateY(-yaw*PI/180)}self.now=e;
 const now=e&&{box:[x-60,y-60,x+60,y+60],low:z-10,high:z+140};for(const b of[self.was,now])if(b)patch.push(b);self.was=now;return!!e};

// what the names of map.js mean: [part, size, colours]
const SIGN={floor0:['floor',.5,'0'],floor1:['floor',.5,'1'],floor2:['floor',.5,'2'],floor3:['floor',.5,'3'],floor4:['floor',.5,'4'],pad2:['plate',.5,'p,k'],dock:['dock',.5],ship0:['ship',.62,'w,b'],ship1:['queenship',.62,'w,p'],ship2:['ship',.62,'w,r'],ship3:['ship',.62,'y,r'],cave:['cave',.4],magic:['runestone',.5],bridge:['footbridge',.42]};
/* what is on continent o now. on: the numbers of the roads that are there, things: [name in SIGN or @ and a place, x, y, size, more], grow: the roads that grow now, [number, backwards], for ms. They stay until the next show() */
const show=(o,on,things,grow=[],ms)=>{on=new Set([...on].map(String));const W=o.way;W.fill(255);for(const i of on)if(o.ways[i])o.draw(o.ways[i].l,64,(k,d)=>{const v=min(255,d*4);if(v<W[k*4])W[k*4]=v});
 for(const[i,back]of grow){const l=o.ways[i].l,n=l.length-1;o.draw(l,64,(k,d,t)=>{const v=min(255,d*4);if(v<W[k*4+1]){W[k*4+1]=v;W[k*4+2]=min(253,(back?n-t:t)/n*253)}});on.add(String(i))}
 o.road.needsUpdate=true;o.growing=grow.length?{at:performance.now(),ms,grow}:null;for(const t of kinds.values())delete t.live[o.n];for(const q of o.places.values())q.on=false;
 const put=(id,x,y,k=1,q={})=>{const[p,s,c]=SIGN[id];(kind(p,c).live[o.n]??=[]).push({x:x+o.x,y:y+o.y,z:q.z??o.high(x,y),k:s*k,a:q.a||0})};
 for(const[i,b]of o.bridges)if(on.has(String(i)))put('bridge',b[0],b[1],1,{a:-b[2]*PI/180,z:o.high(b[0],b[1])+1});for(const[id,x,y,k,q]of things)if(id[0]==='@'){const p=o.places.get(id.slice(1));if(p)p.on=true}else put(id,x,y,k,q);got=null;need=true;stir()};
// what a growing road changes from a to b (0 to 1): the land around its tip, and around all of it at the end
const tip=(o,l,back,a,b)=>{const n=l.length-1,f=max(0,floor(a*n)-1),t=min(n,ceil(b*n)+1),p=b<1?back?l.slice(n-t,n-f+1):l.slice(f,t+1):l,[X,Y,H]=[0,1,2].map(k=>p.map(q=>q[k]));return{box:[min(...X)+o.x-80,min(...Y)+o.y-80,max(...X)+o.x+80,max(...Y)+o.y+80],low:min(...H)-60,high:max(...H)+60}};
const growing=t=>{let l=false;for(const o of lands){const g=o.growing,u=o.mat.uniforms.grow,v=g?lim((t-g.at)/g.ms):0;if(v!==u.value||g&&t-g.at<g.ms+100)l=true;if(g&&v!==u.value)for(const[i,back]of g.grow)patch.push(tip(o,o.ways[i].l,back,min(u.value,v),v));u.value=v}return l};

/* where you look: x, y of the map in the middle of the screen, Z: the size, turn: how far the map is turned, tilt: how steeply you look down, both in degrees. North is up and the tilt is TILT, until whoever unlocked it (x.free) turns it with two fingers. homing: on the way back to that */
const eye={x:0,y:0,Z:NEAR};let turn=0,tilt=TILT,homing=false,vw=1,vh=1,aim=null,goal=null,glide=null,back=null,led=true,busy=0,co=1,si=0,S=sin(TILT*PI/180),K=cos(TILT*PI/180);
const stir=(ms=400)=>busy=max(busy,performance.now()+ms); // everything smooth for a while
const least=()=>min(vw/WW,vh/WH)*1.02,held=(v,size,half)=>{const e=min(size/2,half*.5+2*max(0,half-size*.35));return max(e,min(size-e,v))};
const place=()=>{eye.Z=max(least(),min(MOST,eye.Z));eye.x=held(eye.x,WW,vw/2/eye.Z);eye.y=held(eye.y,WH+200,vh/2/eye.Z);co=cos(turn*PI/180);si=sin(turn*PI/180);S=sin(tilt*PI/180);K=cos(tilt*PI/180)};
const size=()=>{if(!box.clientWidth)return;vw=box.clientWidth;vh=box.clientHeight;got=null;need=true;place();stir()};new ResizeObserver(size).observe(box);
// the spot of the map below a spot of the screen (at the height MID), and the other way round
const at=(X,Y)=>{const p=(X-vw/2)/eye.Z,d=(Y-vh/2)/eye.Z/S;return[eye.x+p*co+d*si,eye.y-p*si+d*co]},on=(x,y,z=MID)=>{const[u,v]=snap();return[vw/2+((x-WW/2)*co-(y-WH/2)*si-u)*eye.Z,vh/2+(((x-WW/2)*si+(y-WH/2)*co)*S-v-(z-MID)*K)*eye.Z]};
// The picture moves by whole dots only: then every line and brush stroke is drawn exactly as before, just somewhere else. Names and the piece (on) move with the very same steps, so nothing slides over the land. eye itself stays exact, so slow fingers lose nothing
const snap=()=>{const dot=eye.Z*DPR,n=[1,2,3,4].find(n=>Number.isInteger(n*devicePixelRatio/DPR))??1,whole=v=>round(v*dot/n)*n/dot,x=eye.x-WW/2,y=eye.y-WH/2;return[whole(x*co-y*si),whole((x*si+y*co)*S)]};
// is it on the screen, or in that part of it: left, top, right, bottom?
const see=(x,y,z,r,up,[a,b,c,d]=[0,0,vw,vh])=>{const[p,q]=on(x,y,z),Z=eye.Z;return p>a-r*Z&&p<c+r*Z&&q>b-r*Z&&q-up*Z<d+r*Z};
const zoom=(Z,X,Y)=>{const a=at(X,Y);eye.Z=Z;place();const b=at(X,Y);eye.x+=a[0]-b[0];eye.y+=a[1]-b[1];place()};
const north=(d=0,t=TILT)=>{turn=((d+180)%360+360)%360-180;tilt=lim(t,25,65);homing=false;place();stir()};
// go somewhere. now: at once
const fly=(x,y,Z=eye.Z,now=calm)=>{aim=glide=back=null;led=true;if(now){Object.assign(eye,{x,y,Z});goal=null;place()}else goal={x,y,Z};stir()};
// go along with your piece while it walks. The zoom stays yours, and whoever drags the map (led) isn't pulled back
// v: how fast that is (land in one ms): on a long way the view keeps up
const follow=(x,y,v=0)=>{if(!led||hands.size)return;goal={Z:aim?.Z??goal?.Z??eye.Z,x,y,k:max(4.5,v*7)};if(back)back={x,y}};
// one step closer or further away, and the whole world as the last one. From there one step leads back to where you were
const step=n=>{const Z=aim?.Z??goal?.Z??eye.Z,l=n>0?STEPS.find(z=>z>Z*1.05):STEPS.findLast(z=>z<Z/1.05&&z>least()*1.05)??0;if(l===undefined)return;if(n<0)back??={x:eye.x,y:eye.y};const b=back;fly(n>0&&b?b.x:eye.x,n>0&&b?b.y:eye.y,Math.max(least(),l));back=n<0||l<WIDE?b:null};
/* two fingers as on other maps: twist to turn, slide both up or down to tilt. With a mouse: drag with the right button, or with Ctrl.
   way: what two fingers are doing. It is decided once both have moved a little (from: where they began): tilt, or else moving, zooming and turning, which begins after TWIST degrees, so that nobody turns the map while zooming */
const TWIST=12,choose=(f,q)=>{const[u,v]=['a','b'].map(k=>[q[k].x-f[k].x,q[k].y-f[k].y]),[m,n]=[u,v].map(p=>Math.hypot(...p));if(min(m,n)<6&&max(m,n)<18)return null;return{tilt:min(m,n)>=6&&u[1]*v[1]>0&&[u,v].every(p=>abs(p[1])>abs(p[0])*1.7)&&abs(f.a.x-f.b.x)>abs(f.a.y-f.b.y),sum:0}};
/* fingers, mouse and wheel. Buttons on the map keep their click, unless the finger moved */
const hands=new Map();let pinch=null,way=null,swing=false,moved=0,last=0,stole=false;const spot=e=>{const q=box.getBoundingClientRect();return{x:e.clientX-q.left,y:e.clientY-q.top}},two=()=>{const[a,b]=[...hands.values()];return{a:{...a},b:{...b},r:Math.atan2(b.y-a.y,b.x-a.x)*180/PI,d:Math.hypot(a.x-b.x,a.y-b.y)||1,X:(a.x+b.x)/2,Y:(a.y+b.y)/2}};
box.addEventListener('pointerdown',e=>{if(hands.size>1)return;hands.set(e.pointerId,spot(e));if(hands.size===1)moved=0;else moved=99;pinch=hands.size===2?two():null;way=x.free?.()?null:{};swing=!!x.free?.()&&(e.button===2||e.ctrlKey);goal=glide=aim=null;stir()});
addEventListener('pointermove',e=>{const h=hands.get(e.pointerId);if(!h)return;const{x,y}=h;Object.assign(h,spot(e));stir();if(hands.size===1){moved+=Math.hypot(h.x-x,h.y-y);if(moved<6)return;if(swing)return north(turn+(h.x-x)*.5,tilt+(h.y-y)*.25);back=null;led=false;const a=at(x,y),b=at(h.x,h.y),t=performance.now(),s=Math.max(8,t-last);last=t;eye.x+=a[0]-b[0];eye.y+=a[1]-b[1];glide=[(a[0]-b[0])/s*.6+(glide?.[0]||0)*.4,(a[1]-b[1])/s*.6+(glide?.[1]||0)*.4];place()}
 else{const q=two();if(!way){way=choose(pinch,q);if(way)pinch=q;return}if(way.tilt){north(turn,tilt+(q.Y-pinch.Y)*.25);pinch=q;return}back=null;led=false;const a=at(pinch.X,pinch.Y),b=at(q.X,q.Y);eye.x+=a[0]-b[0];eye.y+=a[1]-b[1];place();zoom(eye.Z*q.d/pinch.d,q.X,q.Y);
  if(way.sum!==undefined){const d=((q.r-pinch.r+540)%360)-180,by=(way.sum+=d,way.on?d:way.sum-lim(way.sum,-TWIST,TWIST));if(by){way.on=true;const a=at(q.X,q.Y);north(turn+by,tilt);const b=at(q.X,q.Y);eye.x+=a[0]-b[0];eye.y+=a[1]-b[1];place()}}pinch=q}});
const leave=e=>{const h=hands.get(e.pointerId);if(!h)return;hands.delete(e.pointerId);pinch=null;stole=moved>=6;if(hands.size)return glide=null;if(calm||performance.now()-last>60)glide=null;if(e.type==='pointerup'&&!stole&&!e.target.closest?.('button'))x.tap(h.x,h.y)};addEventListener('pointerup',leave);addEventListener('pointercancel',leave);
box.addEventListener('click',e=>{if(stole&&e.detail){e.stopPropagation();e.preventDefault()}},true);box.addEventListener('contextmenu',e=>e.preventDefault());
box.addEventListener('wheel',e=>{e.preventDefault();goal=back=null;const q=spot(e);aim={Z:Math.max(least(),Math.min(MOST,(aim?.Z??eye.Z)*Math.exp(-Math.max(-80,Math.min(80,e.deltaY*(e.deltaMode?20:1)))*(e.ctrlKey?.012:.003)))),X:q.x,Y:q.y};stir()},{passive:false});
// Safari would zoom the whole page
for(const t of['gesturestart','gesturechange'])box.addEventListener(t,e=>e.preventDefault(),{passive:false});


/* the mist over everything you haven't reached: there the map isn't painted yet, only paper with a faint sketch (art/look.js). want: how clear every spot of the world should be, seen: how clear it is already, because the paint comes slowly. Without reveal() there is no mist */
const HAZE=150,FS=32,FX=Math.ceil(WW/FS),FY=Math.ceil(WH/FS),want=new Uint8Array(FX*FY),seen=new Uint8Array(FX*FY),veil=new T.DataTexture(seen,FX,FY,T.RedFormat);veil.unpackAlignment=1;veil.magFilter=veil.minFilter=T.LinearFilter;
let misty=false;// l: [x, y, how far it is clear around there]
let lifting=false;const reveal=l=>{want.fill(0);for(const[x,y,r]of l){const k=Math.ceil(r/FS),a=x/FS|0,b=y/FS|0;for(let Y=Math.max(0,b-k);Y<=Math.min(FY-1,b+k);Y++)for(let X=Math.max(0,a-k);X<=Math.min(FX-1,a+k);X++){const v=Math.min(255,(1-Math.hypot(X-a,Y-b)*FS/r)*434);if(v>want[Y*FX+X])want[Y*FX+X]=v}}
 // small spots of mist in the middle of land you know would look like holes in the paper
 {const done=new Uint8Array(FX*FY);for(let i=0;i<want.length;i++)if(!done[i]&&want[i]<HAZE){const l=[i];done[i]=1;for(const j of l)for(const k of[j%FX?j-1:-1,(j+1)%FX?j+1:-1,j-FX,j+FX])if(k>=0&&k<want.length&&!done[k]&&want[k]<HAZE){done[k]=1;l.push(k)}if(l.length<700)for(const j of l)want[j]=HAZE}}

 if(calm||!misty){seen.set(want);veil.needsUpdate=misty=true}else lifting=true;need=true;stir()};
const thin=()=>{lifting=false;let a=FX,b=FY,c=0,d=0;for(let i=0;i<want.length;i++)if(seen[i]!==want[i]){seen[i]=seen[i]<want[i]?Math.min(want[i],seen[i]+7):want[i];lifting=true;const x=i%FX,y=i/FX|0;a=min(a,x);b=min(b,y);c=max(c,x);d=max(d,y)}veil.needsUpdate=true;if(lifting)patch.push({box:[a-1,b-1,c+2,d+2].map(v=>v*FS),low:MID,high:MID,mist:true})};

/* one picture */
// The land is painted SS times as fine as the screen and then averaged, so that edges have no steps. Up to 21 million dots (250 MB): enough for every phone, for most tablets and for laptops. Whoever can't keep up paints fewer while the map moves, whoever runs out of memory always
// The picture can also be lost because the app was in the background: that says nothing about the memory
let back9=-1e9;document.addEventListener('visibilitychange',()=>back9=performance.now());cv.addEventListener('webglcontextlost',()=>{if(!document.hidden&&performance.now()-back9>2000)smooth=false});
cv.addEventListener('webglcontextrestored',()=>{got=null;need=true;stir()});
// Moving the map changes nothing in the picture but where it lies. So the last one (pics[0]) is moved along and only what is new gets painted: the strip that comes in at the edge, a place whose model has just arrived, a road that grows and mist that lifts (patch). Mist needs only the ink again, as long as rt still holds the whole land of this picture (whole). all: everything, as it has to be for another size or when something changes
const copy=new T.ShaderMaterial({glslVersion:'300 es',depthTest:false,depthWrite:false,uniforms:{t:{value:null},by:{value:V(0,0,0)}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float;uniform sampler2D t;uniform vec3 by;out vec4 o;void main(){o=texelFetch(t,clamp(ivec2(gl_FragCoord.xy)+ivec2(by.xy),ivec2(0),textureSize(t,0)-1),0);}'}),sheet=new T.Scene();{const s=new T.Mesh(new T.PlaneGeometry(2,2),copy);s.frustumCulled=false;sheet.add(s)}
const lay=(from,to,x=0,y=0)=>{copy.uniforms.t.value=from.texture;copy.uniforms.by.value.set(x,y,0);if(to)to.scissorTest=false;gl.setRenderTarget(to);gl.render(sheet,cam)};
let patch=[],pics=[],prev=null,whole=false;
// where a patch lies on the screen: left, top, right, bottom
const spread=(q,b)=>{if(q.box){const[l,t,r,m]=q.box,p=[l,r].flatMap(x=>[t,m].flatMap(y=>[q.low,q.high].map(z=>on(x,y,z)))),X=p.map(p=>p[0]),Y=p.map(p=>p[1]);return[min(...X),min(...Y),max(...X),max(...Y)]}const[x,y]=on(q.x,q.y,q.z),r=q.r*1.3*b;return[x-r,y-q.s*280*b,x+r,y+r]};
// two pictures, colours and numbers, with their depth
const sheets=(W,H)=>new T.WebGLRenderTarget(W,H,{count:2,minFilter:1003,magFilter:1003,depthTexture:new T.DepthTexture(W,H,T.FloatType)});
let rt;const draw=all=>{const w=round(vw*DPR),h=round(vh*DPR);SS=smooth&&!(rough&&plain)&&w*h*4<=21e6?2:1;const W=w*SS,H=h*SS,dot=eye.Z*DPR*SS;if(!rt||rt.width!==W||rt.height!==H){rt?.dispose();rt=sheets(W,H);for(const p of pics)p.dispose();pics=[0,1].map(()=>new T.WebGLRenderTarget(w,h,{minFilter:1003,magFilter:1003,depthBuffer:false}));prev=null;gl.setSize(w,h,false);cv.style.width=w/DPR+'px';cv.style.height=h/DPR+'px'} // never stretched, not even by half a dot
 const[u,v]=snap(),now={x:round(u*eye.Z*DPR),y:round(v*eye.Z*DPR),is:[eye.Z,turn,tilt,DPR,SS].join()};all||=prev?.is!==now.is;const X=all?0:now.x-prev.x,Y=all?0:now.y-prev.y;if(!all&&!X&&!Y&&!patch.length)return;
 const d=v/S,x=WW/2+u*co+d*si,y=WH/2-u*si+d*co;
 U.X.set(co,0,-si);U.Y.set(-si*S,K,-co*S);U.Z.set(si*K,S,co*K);U.eye.set(x,MID,y);U.zoom.x=2*dot/W;U.zoom.y=2*dot/H;
 // pen: how wide one step of the drawing is on the land. Half a step of the land, as at the places, and twice that each time the lines would get too close
 const step=.5*eye.Z*DPR,l=max(0,log2(.62*DPR**.5/step)),pen=.5*2**floor(l),t=lim((l%1-.25)*2),two=t*t*(3-2*t);for(const m of mats){const u=m.uniforms;if(u.pen){u.pen.value=pen;u.turn2.value=two}if(u.px)u.px.value=dot;if(u.fade)u.fade.value=lim((step-.28)/.3)}
 const f=F.uniforms;f.c.value=rt.textures[0];f.d.value=rt.textures[1];f.z.value=rt.depthTexture;f.ss.value=SS;f.unit.value=max(step,.62*DPR)*SS;f.lie.value.set(pen*dot,two,0);f.off.value.set(W/2-u*dot,H/2+(v-MID*K)*dot,0);f.soft.value=.5+.5*lim((step-.04)/.14);f.far.value=max(3.5,2.4*f.unit.value/dot);f.ground.value=max(16,12*f.unit.value/dot);
 f.ma.value.set(co/dot,-si/dot,0);f.mb.value.set(-si/S/dot,-co/S/dot,0);f.mo.value.set(x-f.ma.value.x*W/2-f.mb.value.x*H/2,y-f.ma.value.y*W/2-f.mb.value.y*H/2,0);f.misty.value=+misty;f.veil.value=veil;f.wide.value.set(FX*FS,FY*FS,0);
 for(const o of lands)for(const q of o.cells){q.e.visible=see(q.x,q.y,0,q.r,q.h);q.e.geometry.index=eye.Z<.16?q.rough:q.fine}gather();houses();if(ship)ship.visible=SHIP.visible;
 // reach: how far the ink looks around and the hand trembles, in painted dots. At the edge of the picture there was nothing to see there, so that is painted again too
 const reach=ceil(2.2*f.unit.value)+3,e=ceil(reach/SS);let parts=[];
 if(!all){if(X)parts.push([X>0?w-X-e:0,0,abs(X)+e,h]);if(Y)parts.push([0,Y>0?0:h+Y-e,w,abs(Y)+e]);const b=eye.Z;
  whole&&=!X&&!Y;for(const q of patch){const[l,t,r,u]=spread(q,b),a=max(0,floor(l*DPR)-e),c=max(0,floor(h-u*DPR)-e),n=min(w,ceil(r*DPR)+e)-a,m=min(h,ceil(h-t*DPR)+e)-c;if(n>0&&m>0)parts.push([a,c,n,m,whole&&q.mist])}
  if(!parts.length){patch=[];return}if(parts.reduce((s,q)=>s+(q[4]?0:q[2]*q[3]),0)>w*h*.6)all=true}
 patch=[];if(all){parts=[[0,0,w,h]];whole=true}else lay(pics[0],pics[1],X,-Y);
 for(const[a,b,n,m,inked]of parts){rt.scissorTest=pics[1].scissorTest=true;const x=max(0,a*SS-reach),y=max(0,b*SS-reach);rt.scissor.set(x,y,min(W,(a+n)*SS+reach)-x,min(H,(b+m)*SS+reach)-y);pics[1].scissor.set(a,b,n,m);
  if(!inked){const s=[a-e,h-b-m-e,a+n+e,h-b+e].map(v=>v/DPR);cull(s);
   paintAll()}
  gl.setRenderTarget(pics[1]);gl.render(page,cam)}
 rt.scissorTest=false;lay(pics[1],null);pics.reverse();prev=now};

/* every frame */
let was=0,drew=0,on9=false,size9='',told=0,n9=0,slow=0;
const frame=t=>{if(!x.live()){on9=false;return}requestAnimationFrame(frame);const dt=Math.min(.05,(t-was)/1000||0);was=t;const changes=growing(t)||lifting||SHIP.visible,moving=t<busy||changes||hands.size||aim||goal||glide||homing;if(!moving&&!need&&!patch.length&&t-drew<40){told=0;return}drew=t;
 if(aim){const k=Math.log(aim.Z/eye.Z);if(calm||Math.abs(k)<.002){zoom(aim.Z,aim.X,aim.Y);aim=null}else zoom(eye.Z*Math.exp(k*(1-Math.exp(-dt*9))),aim.X,aim.Y)}
 if(goal){const s=1-Math.exp(-dt*(goal.k??4.5));eye.x+=(goal.x-eye.x)*s;eye.y+=(goal.y-eye.y)*s;eye.Z*=(goal.Z/eye.Z)**s;if(Math.hypot(goal.x-eye.x,goal.y-eye.y)<1&&Math.abs(goal.Z/eye.Z-1)<.004)goal=null}
 if(homing){const k=calm?0:Math.exp(-dt*6);turn*=k;tilt=TILT+(tilt-TILT)*k;if(abs(turn)+abs(tilt-TILT)<.1){turn=0;tilt=TILT;homing=false}}
 if(glide&&!hands.size){eye.x+=glide[0]*dt*1000;eye.y+=glide[1]*dt*1000;const k=Math.exp(-dt*3.5);glide=[glide[0]*k,glide[1]*k];if(Math.hypot(...glide)*eye.Z<.01)glide=null}
 // standing still it is painted with all dots again, but not before all models are there: each one means a new picture
 place();{const view=[eye.Z,turn,tilt].join(),r=changes||view!==size9||!!moving&&(weak||rough)||rough&&due.size>0;size9=view;if(r!==rough){rough=r;told=0;DPR=r?low:FULL;need||=plain||low<FULL}}
 x.frame(t);
 // a phone that can't keep up gets fewer dots, a very slow one after a second already (not while models are built: that only hitches), before the picture is drawn: a new size empties the canvas
 if(!moving||due.size)told=0;else if(!told){told=t;n9=0}else{n9++;if(t-told>1000){{const fps=n9*1000/(t-told);slow=fps<20?3:fps<40?slow+1:0}told=0;if(slow>2&&(SS>1||DPR>1)){if(!rough)weak=true;if(SS>1)plain=true;else low=Math.max(1,min(low,DPR-.5));if(rough)DPR=low;slow=0;need=true}}}
 if(lifting)thin();if(moving||need||patch.length){const all=need||SHIP.visible;need=false;draw(all)}else blow(t)};
const run=()=>{size();need=true;if(!on9){on9=true;was=0;requestAnimationFrame(frame)}};
return{reveal,you,lean:LEAN,set lively(v){lively=v},blow,clearAt:(x,y)=>want[(y/FS|0)*FX+(x/FS|0)]>120,gl,eye,land,show,run,fly,follow,step,on,at,stir,least,lands,most:MOST,get turn(){return turn},get tilt(){return tilt},north,level:()=>{homing=true;stir()},
 left:()=>jobs.length+due.size,
 // what the ground is, dot by dot and without anything on it: 1 sea, 3 river, 4 rock, 2 other land. For docs/places-look/land/check.cjs
 mask:()=>{draw(true);const l=scene.children.filter(e=>e.material===thing&&e.visible),W=rt.width,H=rt.height,d=new Uint8Array(W*H*4),o=new Uint8Array(W*H);for(const e of l)e.visible=false;gl.setRenderTarget(rt);gl.clear();gl.render(scene,cam);gl.readRenderTargetPixels(rt,0,0,W,H,d,undefined,1);gl.setRenderTarget(null);need=true;for(const e of l)e.visible=true;for(let y=0;y<H;y++)for(let x=0;x<W;x++)o[(H-1-y)*W+x]=d[(y*W+x)*4+1];return o},
 // ship lanes: strokes on the water. Lanes that run together share them
 lanes:l=>{const put=[];kind('dash').live.sea=l.flatMap(p=>{const q=fine(p,60);return q.flatMap(([x,y],i)=>{if(put.some(([a,b])=>hypot(a-x,b-y)<52))return[];put.push([x,y]);const[a,b]=[q[max(0,i-1)],q[min(q.length-1,i+1)]];return{x,y,z:2,k:.8,a:Math.atan2(a[1]-b[1],b[0]-a[0]),dot:1}})});got=null;need=true},
 // the ship you sail with, id: its name in SIGN
 ship:(x,y,a,t,id)=>{SHIP.visible=x!==undefined;F.uniforms.boat.value.set(x??-1e5,y??0,0);need=true;if(!SHIP.visible)return;if(ship)ship.visible=false;ship=fleet[id];if(!ship){if(ship===undefined){fleet[id]=null;const[p,s,c]=SIGN[id];ask({part:[p,...c.split(',')],both:0,full:1},d=>{fleet[id]=own(add(geo(d.g[0]),thing),0,15000);fleet[id].scale.setScalar(s);fleet[id].visible=false /* the trip may be over by now */})}return}ship.visible=true;ship.position.set(x,sin(t/400)*2,y);ship.rotation.y=a}}}
