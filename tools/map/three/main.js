// A test, not part of the app: the first continent in 3D with three.js (README.md in the folder above). The land is built from the heights of the generator (0.relief),
// its colours are the painted ground of today (0.ground), and everything on it is a solid model made by code (models.js).
// The land has x to the right, y up the screen (so the map's y with a minus) and z up into the air
import * as T from './three.js';
import {make} from './models.js';
import {ASSETS,near} from '../../../land.js';
import {PLACES,LANDS,REGIONS,SPOTS} from '../../../land-data.js';
const $=i=>document.getElementById(i),get=f=>fetch(f).then(r=>{if(!r.ok)throw Error(f);return r}),json=f=>get(f).then(r=>r.json()),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const NEAR=.645,MOST=1.6,SHARP=.3,FOV=30,WIDE=.42; // sizes on the screen, as in map.js. SHARP: from where on the sharp squares are there
const say=t=>{$('say').textContent=t;$('say').hidden=!t};
try{
const [w,all,ix,relief,paint,small]=await Promise.all([json('../../../land/0.json'),json('../../../land/all.json'),json('ground.json'),get('0.relief').then(r=>r.arrayBuffer()).then(b=>new Int8Array(b)),get('0.ground').then(r=>r.blob()),get('0.small.webp').then(r=>r.blob())]);
T.ColorManagement.enabled=false; // the colours go through as they are
const K=near(w),me=LANDS[0],hub=String(me.hub),W=w.w,H=w.h,DPR=Math.min(2,devicePixelRatio||1),time={value:0},veiled={value:1},close={value:1}; // close: 1 near the land, 0 far above it
const gl=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});gl.outputColorSpace=T.LinearSRGBColorSpace;gl.setPixelRatio(DPR);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.shadowMap.autoUpdate=false;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(FOV,1,1,1e5),add=o=>{scene.add(o);return o};
const sun=add(new T.DirectionalLight(0xffffff,.62*Math.PI)),SUN=[-.52,-.42,.74];add(sun.target);add(new T.AmbientLight(0xffffff,.6*Math.PI));sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=4;sun.shadow.bias=-.0006;
const canvas=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c},tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace='';t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;return t};
const paper=async b=>{const i=await createImageBitmap(b),c=canvas(i.width,i.height);c.getContext('2d').drawImage(i,0,0);i.close();return tex(c)};

/* the fog: a map of what is known (mask) with an edge that drifts. Every material asks it how much of a spot can be seen */
const SOFT=10,veil=canvas(W/SOFT|0,H/SOFT|0),ink=veil.getContext('2d'),mask=new T.CanvasTexture(veil);mask.colorSpace='';
const FOG=`uniform float ft,fz,fo;uniform sampler2D fm;float fh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y);}
vec3 shroud(vec3 c,vec2 p){if(fo<.5)return c;vec2 q=p/420.;float a=fn(q+ft*.03)*.6+fn(q*2.3-ft*.05)*.4;vec2 u=p/vec2(${W}.,${H}.)+vec2(0.,1.)+(a-.5)*.022;vec2 b=smoothstep(0.,.05,u)*smoothstep(0.,.05,1.-u);float k=texture2D(fm,clamp(u,0.,1.)).a*b.x*b.y;return mix(c,mix(vec3(.024,.184,.216),vec3(.09,.33,.38),smoothstep(.45,.85,a)*.55*fz),(1.-k)*mix(.8,.95,fz));}`;
const fogs={ft:time,fz:close,fo:veiled,fm:{value:mask}};
const lit=o=>{const m=new T.MeshLambertMaterial(o);m.onBeforeCompile=s=>{Object.assign(s.uniforms,fogs);s.vertexShader='varying vec2 fp;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 vec4 fq=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 fq=instanceMatrix*fq;
 #endif
 fp=(modelMatrix*fq).xy;`);s.fragmentShader=`varying vec2 fp;${FOG}\n`+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=shroud(outgoingLight,fp);\n#include <opaque_fragment>')};return m};

/* how high the land is. f(k): how far inside step k a spot lies, k=0 is the coast */
const C=16,NX=W/C,NY=H/C,LOW=13,RISE=[0,...w.levels.map(l=>l[1])],BASE=RISE.map((_,k)=>LOW+RISE.slice(0,k+1).reduce((a,b)=>a+b)),SHORE=-.3;
const F=(k,a,b)=>a<0||b<0||a>=NX||b>=NY?-.6:relief[4*(b*NX+a)+k]/127*.6,field=(k,x,y)=>{x/=C;y/=C;const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;return(F(k,a,b)*(1-u)+F(k,a+1,b)*u)*(1-v)+(F(k,a,b+1)*(1-u)+F(k,a+1,b+1)*u)*v};
const roll=(x,y)=>4*Math.sin(x/190+1)*Math.cos(y/230)+3*Math.sin((x+y)/140),top=(k,x,y)=>{const f=field(0,x,y);return(k?BASE[k]:LOW*Math.tanh(f*10))+roll(x,y)*Math.max(0,Math.min(1,f*6))};
const floor=(x,y)=>{let k=0;while(k<3&&field(k+1,x,y)>0)k++;return top(k,x,y)},ground=(x,y)=>Math.max(0,floor(x,y));

/* the land in squares: for each step its top, cut along its edge, and the cliff below that edge */
const SIDE=ix.side,ROCK=[['#b8694a','#d98a62','#c97853'],['#8d8a92','#b4b1b6','#a09da5'],['#c49a5c','#e6c583','#d6b06f']][me.rock].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255));
const whole=await paper(small),plain=lit({map:whole}),cliff=lit({vertexColors:true,flatShading:true,side:T.DoubleSide});
const geo=(o,flat)=>{const g=new T.BufferGeometry();for(const k in o)g.setAttribute(k,new T.BufferAttribute(new Float32Array(o[k]),k==='uv'?2:3));if(!flat&&!o.normal)g.computeVertexNormals();return g};
const squares=[];for(let by=0;by*SIDE<H;by++)for(let bx=0;bx*SIDE<W;bx++){const P=[],U=[],N=[],R=[],Q=[],n=SIDE/C;
 for(let b=by*n;b<by*n+n&&b<NY;b++)for(let a=bx*n;a<bx*n+n&&a<NX;a++)for(let k=0;k<4;k++){const lim=k?0:SHORE,c=[[a,b],[a+1,b],[a+1,b+1],[a,b+1]].map(([i,j])=>[i*C,j*C,F(k,i,j)-lim]);if(c.every(q=>q[2]<=0))break;if(k<3&&c.every(q=>F(k+1,q[0]/C,q[1]/C)>.02))continue;
  const poly=[],rim=[];for(let i=0;i<4;i++){const p=c[i],q=c[(i+1)%4];if(p[2]>0)poly.push(p);if(p[2]>0!==q[2]>0){const t=p[2]/(p[2]-q[2]),e=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];poly.push(e);rim.push(e)}}
  const put=([x,y])=>{P.push(x,-y,top(k,x,y));U.push(x/W,1-y/H);const dx=(top(k,x+6,y)-top(k,x-6,y))/12,dy=(top(k,x,y-6)-top(k,x,y+6))/12,l=Math.hypot(dx*1.6,dy*1.6,1);N.push(-dx*1.6/l,-dy*1.6/l,1/l)};
  for(let i=2;i<poly.length;i++){put(poly[0]);put(poly[i]);put(poly[i-1])}
  if(k)for(let i=0;i+1<rim.length;i+=2){const out=([x,y])=>{const gx=field(k,x+8,y)-field(k,x-8,y),gy=field(k,x,y+8)-field(k,x,y-8),l=Math.hypot(gx,gy)||1;return[-gx/l,-gy/l]},[p,q]=((a,b)=>{const o=out(a);return(b[0]-a[0])*o[1]<(b[1]-a[1])*o[0]?[a,b]:[b,a]})(rim[i],rim[i+1]),u=out(p),v=out(q),z=e=>top(k,...e),rows=[0,.55,1.06],col=ROCK[(a*7+b*13)%3];
   for(let r=0;r<2;r++){const f=(e,o,s)=>[e[0]+o[0]*s*6,-(e[1]+o[1]*s*6),z(e)-s*RISE[k]],s=rows[r],t=rows[r+1],A=f(p,u,s),B=f(q,v,s),D=f(p,u,t),E=f(q,v,t);for(const e of[A,B,E,A,E,D]){R.push(...e);Q.push(...col.map(c=>c*(r?.86:1)))}}}}
 if(!P.length)continue;const land=add(new T.Mesh(geo({position:P,uv:U,normal:N}),plain));land.receiveShadow=true;if(R.length){const m=add(new T.Mesh(geo({position:R,color:Q}),cliff));m.castShadow=m.receiveShadow=true}
 const s=ix.squares.find(q=>q[0]===bx&&q[1]===by);if(s)squares.push({x:bx*SIDE,y:by*SIDE,at:s[2],n:s[3],land,mat:null,busy:false,seen:0})}
let making=0;const sharpen=async q=>{q.busy=true;making++;try{const t=await paper(paint.slice(q.at,q.at+q.n,'image/webp')),k=[W/SIDE,H/SIDE];t.repeat.set(...k);t.offset.set(-q.x/SIDE,1-k[1]+q.y/SIDE);q.mat=lit({map:t});q.land.material=q.mat}finally{q.busy=false;making--}};
const drop=q=>{q.land.material=plain;q.mat.map.dispose();q.mat.dispose();q.mat=null};

/* the sea: lighter near the coast, with foam on the shore and small waves */
const deep=new T.DataTexture(Uint8Array.from(relief,v=>v+128),NX,NY);deep.magFilter=deep.minFilter=T.LinearFilter;deep.needsUpdate=true;
const OUT=9000,sea=add(new T.Mesh(new T.PlaneGeometry(W+2*OUT,H+2*OUT),new T.ShaderMaterial({uniforms:{...fogs,d:{value:deep}},vertexShader:'varying vec2 p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xy;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`precision highp float;varying vec2 p;uniform sampler2D d;${FOG}
void main(){vec2 q=p/vec2(230.,96.);q.x+=mod(floor(q.y),2.)*.5+ft*.02;vec2 c=floor(q),f=fract(q);float r=fh(mod(c,512.));f-=vec2(.35+.3*r,.5);float x=f.x*230.,y=f.y*96.,a=abs(y-abs(sin(x*.09))*7.),w=fwidth(p.x);
float line=(1.-smoothstep(1.6,1.6+1.5*w,a))*(1.-smoothstep(26.,34.,abs(x)))*max(0.,sin(ft*.7+r*40.))*step(.45,r);
vec2 u=vec2(p.x,-p.y)/vec2(${W}.,${H}.)+.5/vec2(${NX}.,${NY}.);float s=u.x<0.||u.y<0.||u.x>1.||u.y>1.?-.6:(texture2D(d,u).r*255.-128.)/127.*.6;s+=(fn(p/60.)-.5)*.02;float e=fwidth(s);
vec3 o=mix(vec3(.09,.435,.486),vec3(.16,.54,.58),smoothstep(-.3-e,-.3+e,s));o=mix(o,vec3(.25,.66,.68),smoothstep(-.17-e,-.17+e,s));o=mix(o,vec3(.48,.82,.81),smoothstep(-.075-e,-.075+e,s));
float foam=-.018-.014*sin(ft*.9+fn(p/140.)*9.);o=mix(o,vec3(.95,1.,.98),smoothstep(foam-e,foam+e,s)*.9);
gl_FragColor=vec4(shroud(mix(o,vec3(.79,.95,.93),line*.4*(1.-smoothstep(3.,7.,w))*step(s,-.17)),p),1.);}`})));sea.position.set(W/2,-H/2,0);

/* the models. put() collects where each one stands; gather() hands those near the screen to the graphics chip */
const TALL=1.25; // seen from above everything looks squat, so it stands a little taller
const solid=lit({vertexColors:true,flatShading:true,side:T.DoubleSide}),shapes={},shape=id=>shapes[id]??=geo(make(id),1),sets={};
const put=(id,x,y,k=1,o={})=>{(sets[id]??=[]).push({x,y,z:o.z??ground(x,y)-1.5,k,a:o.a||0,h:o.h||k*(/pad|halo|pier|ship|bridge/.test(id)?1:TALL),small:o.small})},loose=(id,m=solid)=>{const e=add(new T.Mesh(shape(id),m));e.castShadow=false;return e};
const mills=[],V=(x,y,z)=>new T.Vector3(x,y,z);
for(const[i,[x,y0]]of Object.entries(w.at)){if(i[0]==='J')continue;const stall=i[0]==='S',harbour=i===hub,what=stall?'S'+i[2]:PLACES[i][0],k=K(y0)*(what==='volcano'?1:.88);
 put(stall?'pad2':'pad',x,y0,K(y0),{z:ground(x,y0)});if(!stall)put('halo',x,y0,K(y0),{z:Math.max(...[[0,0],[40,0],[-40,0],[0,40],[0,-40]].map(([a,b])=>floor(x+a,y0+b)).filter(z=>z<ground(x,y0)+15))+.5});if(harbour){put('ship',x-130,y0+176,k,{z:0});put('pier',x,y0,1,{z:ground(x,y0)-9});continue}
 const y=y0-(what==='volcano'?120:what==='city'?52:42)*K(y0),z=ground(x,y0)-1.5;put(what,x,y,k,{z});if(what==='mill'){const s=loose('sails');s.scale.setScalar(k);s.position.set(x,-y-26*k,z+66*k*TALL);mills.push(s)}}
for(const[x,y,q,c]of w.t)put('pn'+c,x,y,q,{small:1,a:x});for(const[x,y,q,c]of w.o)put('ok'+c,x,y,q,{small:1,a:x});for(const[x,y,q,v]of w.M)put('mt'+v,x,y,q,{a:x%2?Math.PI:0});
for(const[x,y,id]of w.A)if(!ASSETS[id].flat||id==='wheat')put(id,x,y,K(y)*.95,{small:1});for(const[x,y]of w.S0)put('stones',x,y);for(const s of[-1,1])put('king',w.at[hub][0]+104*s,w.at[hub][1]+10);
for(const[id,x,y,k]of w.sea)put(id,x,y,k,{z:0});for(const[x,y,a]of w.bridges)put('bridge',x,y,1,{a:-a*Math.PI/180,z:ground(x,y)});
for(const e of w.ways)if(e.k!=='r')for(const s of['a','b'])put(e.k==='t'?'cave':'magic',...e['p'+s],1);
/* a road never jumps: below a cliff it climbs on stairs. z of each spot: at least the ground, and no steeper than a stair */
const fine=(p,d)=>{const o=[];for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/d));for(let j=0;j<n;j++)o.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}return[...o,p.at(-1)]};
for(const e of w.ways)if(e.k==='r'){const l=e.fine=fine(e.pts,5).map(([x,y])=>{let z=ground(x,y);for(const b of w.bridges){const d=Math.hypot(b[0]-x,b[1]-y);if(d<33)z=Math.max(z,ground(b[0],b[1])+9-9*(d/33)**2+3)}return[x,y,z,ground(x,y)]}),d=i=>Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1])*1.05;
 for(let i=1;i<l.length;i++)l[i][2]=Math.max(l[i][2],l[i-1][2]-d(i));for(let i=l.length-2;i>=0;i--)l[i][2]=Math.max(l[i][2],l[i+1][2]-d(i+1));
 l.forEach(([x,y,z,g],i)=>{const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)];if(z-g>2&&!w.bridges.some(q=>Math.hypot(q[0]-x,q[1]-y)<36))put('step',x,y,1,{a:-Math.atan2(b[1]-a[1],b[0]-a[0]),z:g-3,h:z-g+3})})}
/* where a river meets a cliff it falls */
const stripes=canvas(64,64);{const k=stripes.getContext('2d');k.fillStyle='#4fb3c0';k.fillRect(0,0,64,64);k.fillStyle='#d6f3f5';for(const[x,y,h]of[[6,0,40],[20,24,34],[34,6,44],[50,30,30]])k.fillRect(x,y,7,h)}
const flow=tex(stripes);flow.wrapS=flow.wrapT=T.RepeatWrapping;{const P=[],U=[];for(const r of w.rivers){const l=fine(r.p,4),z=l.map(q=>ground(...q));for(let i=1;i<l.length;i++){const s=Math.sign(z[i-1]-z[i]);if(Math.abs(z[i-1]-z[i])<20)continue;const[a,b]=s>0?[i-1,i]:[i,i-1],q=7+9*Math.min(1,i/l.length*1.5)+2,dx=l[b][0]-l[a][0],dy=l[b][1]-l[a][1],n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,Z=[[-6,z[a]+1.2],[5,z[a]+1.2],[9,z[a]-8],[13,z[b]+.5]].map(([d,h])=>[l[a][0]+ux*d,l[a][1]+uy*d,h]);
  for(let j=1;j<4;j++){const c=(e,t,v)=>[[e[0]-uy*q*t,-(e[1]+ux*q*t),e[2]],[t>0?q/18:0,v]],m=[c(Z[j-1],-1,-Z[j-1][2]/40),c(Z[j-1],1,-Z[j-1][2]/40),c(Z[j],1,-Z[j][2]/40),c(Z[j],-1,-Z[j][2]/40)];for(const n of[0,1,2,0,2,3]){P.push(...m[n][0]);U.push(...m[n][1])}}
  for(let j=-2;j<3;j++)put('spray',Z[3][0]-uy*q*j*.45,Z[3][1]+ux*q*j*.45,.8+.25*((j+i)%3),{z:z[b]})}}
 if(P.length)add(new T.Mesh(geo({position:P,uv:U}),lit({map:flow,side:T.DoubleSide})))}
for(const id in sets){const l=sets[id],m=add(new T.InstancedMesh(shape(id),solid,l.length));m.frustumCulled=false;m.castShadow=!/halo|pad|spray/.test(id);m.receiveShadow=id!=='halo';sets[id]={l,m}}
const m4=new T.Matrix4(),q4=new T.Quaternion(),Z1=V(0,0,1);let got=null;
// the models around the screen, and their shadows: only when you have moved on
const gather=()=>{const r=Math.hypot(vw,vh)/2/eye.Z*(1+tilt/70);if(got&&Math.hypot(got.x-eye.x,got.y-eye.y)<r*.18&&r<got.r*1.1&&r>got.r*.7)return;got={x:eye.x,y:eye.y,r};const R=r*1.3+150,far=eye.Z<.17;
 for(const{l,m}of Object.values(sets)){let n=0;for(const e of l)if(!(far&&e.small)&&Math.abs(e.x-eye.x)<R&&Math.abs(e.y-eye.y)<R)m.setMatrixAt(n++,m4.compose(V(e.x,-e.y,e.z),q4.setFromAxisAngle(Z1,e.a),V(e.k,e.k,e.h)));m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true}
 const s=sun.shadow.camera;s.left=s.bottom=-R;s.right=s.top=R;s.near=1;s.far=2*R+3000;s.updateProjectionMatrix();sun.target.position.set(eye.x,-eye.y,0);sun.position.set(eye.x+SUN[0]*(R+1500),-eye.y+SUN[1]*(R+1500),SUN[2]*(R+1500));gl.shadowMap.needsUpdate=true};
const kid=loose('pawn'),spot=add(new T.Mesh(new T.CircleGeometry(17,20),new T.MeshBasicMaterial({color:0x0b3f3c,transparent:true,opacity:.35,depthWrite:false})));
// a ship goes out from the harbour and comes back
const lane=all.lanes[0].pts.map(([x,y])=>[x-me.at[0],y-me.at[1]]).slice(4,26),ship=loose('ship');ship.scale.setScalar(.8);
const air=new T.MeshLambertMaterial({color:0xffffff,emissive:0x8fb0b8,transparent:true}),clouds=Array.from({length:12},(_,i)=>{const r=n=>{const x=Math.sin(i*91.7+n*47.3)*1e4;return x-Math.floor(x)};const m=loose('puff',air);m.scale.setScalar(1+r(4));return{m,x:r(1)*(W+2000)-1000,y:r(2)*H,z:420+160*r(3),v:14+14*r(5)}});

const links={};for(const e of w.ways)if(e.k==='r')for(const[a,b]of[[e.a,e.b],[e.b,e.a]])(links[a]??=[]).push([b,e]);
const trip=(from,to)=>{const was={[from]:null},l=[from];for(const i of l){if(i===to)break;for(const[j,e]of links[i]||[])if(!(j in was)){was[j]=[i,e];l.push(j)}}if(!(to in was))return null;const o=[];for(let i=to;was[i];i=was[i][0])o.unshift([was[i][0],i,was[i][1]]);return o};
const known=new Set(),born=[],punch=(x,y,r)=>{x/=SOFT;y/=SOFT;r/=SOFT;if(r<.1)return;const q=ink.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#fff');q.addColorStop(.55,'#fff');q.addColorStop(.8,'#fff8');q.addColorStop(1,'#fff0');ink.fillStyle=q;ink.fillRect(x-r,y-r,2*r,2*r);mask.needsUpdate=true};
const find=(i,now)=>{if(known.has(i)||!w.at[i])return;known.add(i);const[x,y]=w.at[i],l=[[x,y-(i[0]==='J'?0:30),i[0]==='J'?130:200]];if(i===hub)l.push([x-120,y+130,215],...lane.map(q=>[...q,170]));for(const[j,e]of links[i]||[])if(known.has(j))for(const q of e.pts.filter((_,n)=>n%5===0))l.push([...q,115]);if(now)for(const q of l)punch(...q);else born.push({l,t:performance.now()})};
const around=(i,far)=>{const dist={[i]:0},l=[i];for(const a of l)for(const[b,e]of links[a]||[]){const s=dist[a]+Math.hypot(w.at[a][0]-w.at[b][0],w.at[a][1]-w.at[b][1]);if(s<far&&!(b in dist)){dist[b]=s;l.push(b)}}for(const a of l)find(a,1)};
const MILL='86';around(hub,1100);around(MILL,700);

/* where you look: x, y of the land in the middle of the screen, Z: the size, tilt and turn in degrees */
const start=w.at[hub],eye={x:start[0],y:start[1]-60,Z:NEAR};let tilt=46,turn=0,vw=1,vh=1,aim=null,goal=null,glide=null,here=hub,walk=null;const up=new T.Vector3(),v3=new T.Vector3();
const least=()=>Math.min(vw/W,vh/H)*.95,smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const MID=30; // fingers move the land as if it lay at this height
const place=()=>{eye.Z=Math.max(least(),Math.min(MOST,eye.Z));eye.x=Math.max(0,Math.min(W,eye.x));eye.y=Math.max(0,Math.min(H+500,eye.y));const a=tilt*Math.PI/180*(.55+.45*smooth(.12,.5,eye.Z)),b=turn*Math.PI/180,r=vh/2/Math.tan(FOV*Math.PI/360)/eye.Z,s=Math.sin(b),c=Math.cos(b);cam.position.set(eye.x+r*Math.sin(a)*s,-eye.y-r*Math.sin(a)*c,MID+r*Math.cos(a));up.set(-Math.cos(a)*s,Math.cos(a)*c,Math.sin(a));cam.up.copy(up);cam.near=r*.15;cam.far=r*6+3000;cam.lookAt(eye.x,-eye.y,MID);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
const size=()=>{vw=innerWidth;vh=innerHeight;gl.setSize(vw,vh,false);cam.aspect=vw/vh;place()};addEventListener('resize',size);
// the spot of the land below a spot of the screen, and the other way round
const at=(X,Y)=>{v3.set(X/vw*2-1,1-Y/vh*2,.5).unproject(cam).sub(cam.position);const k=(MID-cam.position.z)/v3.z;return[cam.position.x+v3.x*k,-(cam.position.y+v3.y*k)]},on=(x,y,z=MID)=>{v3.set(x,-y,z).project(cam);return[(v3.x+1)/2*vw,(1-v3.y)/2*vh]};
const zoom=(Z,X,Y)=>{const a=at(X,Y);eye.Z=Z;place();const b=at(X,Y);eye.x+=a[0]-b[0];eye.y+=a[1]-b[1];place()};
const fly=(i)=>{const[x,y]=w.at[i];goal={x,y:y-60,Z:Math.max(eye.Z,NEAR)};aim=glide=null};
$('harbour').onclick=()=>fly(hub);$('mill').onclick=()=>fly(MILL);$('fog').onclick=e=>{veiled.value=1-veiled.value;e.target.setAttribute('aria-pressed',!veiled.value)};$('tilt').oninput=e=>{tilt=+e.target.value;got=null};$('turn').oninput=e=>turn=+e.target.value;
const STEPS=[0,.14,.3,NEAR,1,MOST],step=n=>{const Z=aim?.Z??eye.Z,l=n>0?STEPS.find(z=>z>Z*1.05):STEPS.findLast(z=>z<Z/1.05);if(l!==undefined)aim={Z:Math.max(least(),l),X:vw/2,Y:vh/2};goal=null};$('more').onclick=()=>step(1);$('less').onclick=()=>step(-1);
const go=to=>{const l=trip(walk?walk.l[walk.n][1]:here,to);if(!l||!l.length&&!walk)return;const now=walk?[walk.l[walk.n]]:[];walk={l:[...now,...l],n:0,u:walk?walk.u:0};goal=null;walk.follow=true};
/* fingers, mouse and wheel */
const c=$('c'),hands=new Map();let pinch=null,moved=0,last=0;const two=()=>{const[a,b]=[...hands.values()];return{d:Math.hypot(a.x-b.x,a.y-b.y)||1,X:(a.x+b.x)/2,Y:(a.y+b.y)/2}};
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);hands.set(e.pointerId,{x:e.clientX,y:e.clientY});if(hands.size===1)moved=0;else moved=99;pinch=hands.size===2?two():null;goal=glide=aim=null;if(walk)walk.follow=false};
c.onpointermove=e=>{const h=hands.get(e.pointerId);if(!h)return;const x=h.x,y=h.y;h.x=e.clientX;h.y=e.clientY;if(hands.size===1){moved+=Math.hypot(h.x-x,h.y-y);if(moved<6)return;const a=at(x,y),b=at(h.x,h.y),t=performance.now(),s=Math.max(8,t-last);last=t;eye.x+=a[0]-b[0];eye.y+=a[1]-b[1];glide=[(a[0]-b[0])/s*.6+(glide?.[0]||0)*.4,(a[1]-b[1])/s*.6+(glide?.[1]||0)*.4];place()}
 else if(hands.size===2){const q=two(),a=at(pinch.X,pinch.Y),b=at(q.X,q.Y);eye.x+=a[0]-b[0];eye.y+=a[1]-b[1];place();zoom(eye.Z*q.d/pinch.d,q.X,q.Y);pinch=q}};
const lift=e=>{if(!hands.delete(e.pointerId))return;pinch=null;if(hands.size)return glide=null;if(performance.now()-last>60)glide=null;if(e.type==='pointerup'&&moved<6)tap(e.clientX,e.clientY)};c.onpointerup=lift;c.onpointercancel=lift;
c.addEventListener('wheel',e=>{e.preventDefault();goal=null;aim={Z:(aim?.Z??eye.Z)*Math.exp(-Math.max(-80,Math.min(80,e.deltaY*(e.deltaMode?20:1)))*(e.ctrlKey?.012:.003)),X:e.clientX,Y:e.clientY}},{passive:false});
const tap=(X,Y)=>{if(eye.Z<WIDE){aim={Z:NEAR,X,Y};return}let best=null,b=1e9;for(const i in w.at){if(i[0]==='J'||veiled.value&&!known.has(i))continue;const[x,y]=w.at[i],k=eye.Z*K(y),[a,q]=on(x,y,ground(x,y)),s=Math.max(0,Math.abs(a-X)-50*k)+Math.max(0,Y-q-22*k,q-115*k-Y);if(s<b){b=s;best=i}}if(b<14)go(best)};

/* the names stay letters of the page: always sharp */
const names=Object.entries(w.at).filter(([i])=>i[0]!=='J'&&i[0]!=='T').map(([i,[x,y]])=>({i,x,y:y+(i===hub?-120:16*K(y)+6),t:i[0]==='S'?SPOTS[i[2]][1]:PLACES[i][1]})),lands=w.lands.map(([r])=>{const ids=Object.keys(w.in).filter(i=>w.in[i]===r&&w.at[i]),l=ids.map(i=>w.at[i]);return{land:1,l:ids,t:REGIONS[r].name,x:l.reduce((a,q)=>a+q[0],0)/l.length,y:l.reduce((a,q)=>a+q[1],0)/l.length}});
const label=()=>{const close=eye.Z>=WIDE;for(const n of[...names,...lands]){const[X,Y]=on(n.x,n.y,n.z??=ground(n.x,n.y)),v=!!n.land!==close&&(!veiled.value||(n.land?n.l.some(i=>known.has(i)):known.has(n.i)))&&X>-70&&X<vw+70&&Y>-30&&Y<vh+10;if(v){if(!n.e){n.e=document.createElement('b');n.e.textContent=n.t;if(n.land)n.e.className='land';$('names').append(n.e)}n.e.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`}else if(n.e){n.e.remove();n.e=null}}};
// which squares are needed
const near4=()=>{const l=[at(0,0),at(vw,0),at(0,vh),at(vw,vh)],a=Math.min(...l.map(q=>q[0])),b=Math.max(...l.map(q=>q[0])),e=Math.min(...l.map(q=>q[1])),f=Math.max(...l.map(q=>q[1])),t=performance.now(),m=SIDE*.4;let want=null,far=1e9;for(const q of squares){const v=eye.Z>=SHARP&&q.x+SIDE>a-m&&q.x<b+m&&q.y+SIDE>e-m&&q.y<f+m;if(v){q.seen=t;if(!q.mat&&!q.busy){const s=Math.hypot(q.x+SIDE/2-eye.x,q.y+SIDE/2-eye.y);if(s<far){far=s;want=q}}}else if(q.mat&&t-q.seen>4000)drop(q)}if(want&&making<2)sharpen(want)};

/* every frame */
let was=0,shots=[],told=0,slow=0,dots=DPR;
const frame=t=>{requestAnimationFrame(frame);const dt=Math.min(.05,(t-was)/1000||0);if(was)shots.push(t-was);was=t;time.value=calm?0:t/1000;const ease=1-Math.exp(-dt*9);
 if(aim){const k=Math.log(aim.Z/eye.Z);if(Math.abs(k)<.002){zoom(aim.Z,aim.X,aim.Y);aim=null}else zoom(eye.Z*Math.exp(k*ease),aim.X,aim.Y)}
 if(goal){const s=1-Math.exp(-dt*4);eye.x+=(goal.x-eye.x)*s;eye.y+=(goal.y-eye.y)*s;eye.Z*=(goal.Z/eye.Z)**s;if(Math.hypot(goal.x-eye.x,goal.y-eye.y)<1)goal=null}
 if(glide&&!hands.size){eye.x+=glide[0]*dt*1000;eye.y+=glide[1]*dt*1000;const k=Math.exp(-dt*3.5);glide=[glide[0]*k,glide[1]*k];if(Math.hypot(...glide)*eye.Z<.01)glide=null}
 let[x,y]=w.at[here],z=ground(x,y)+2,hop=Math.abs(Math.sin(t/520))*(calm?0:5);
 if(walk){const[a,b,e]=walk.l[walk.n],p=e.a===a?e.fine:[...e.fine].reverse(),long=e.long??=p.reduce((s,q,i)=>i?s+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0)||1;walk.u=Math.min(1,walk.u+dt*300/long);const f=walk.u*(p.length-1),i=Math.min(p.length-2,f|0),r=f-i,m=n=>p[i][n]+(p[i+1][n]-p[i][n])*r;x=m(0);y=m(1);z=m(2)+1;hop=Math.abs(Math.sin(t/110))*12;
  if(walk.follow){eye.x+=(x-eye.x)*(1-Math.exp(-dt*3));eye.y+=(y-40-eye.y)*(1-Math.exp(-dt*3))}if(walk.u>=1){here=b;find(b);for(const[j]of links[b]||[])find(j);walk.u=0;if(++walk.n>=walk.l.length)walk=null}}
 place();gather();kid.position.set(x,-y,z+hop);spot.position.set(x,-y,z+.8);flow.offset.y=time.value*.9%1;
 for(const s of mills)s.rotation.y=calm?0:t/2600;
 {const f=calm?0:(t/2600)%(2*lane.length-2),back=f>=lane.length-1,q=back?2*lane.length-2-f:f,i=Math.min(lane.length-2,q|0),r=q-i,[a,b]=[lane[i],lane[i+1]];ship.position.set(a[0]+(b[0]-a[0])*r,-(a[1]+(b[1]-a[1])*r),Math.sin(t/400)*2);ship.rotation.set(calm?0:Math.sin(t/700)*.06,0,Math.atan2(a[1]-b[1],b[0]-a[0])+(back?Math.PI:0))}
 close.value=smooth(.12,.4,eye.Z);air.opacity=.6*(1-smooth(.5,.9,eye.Z));for(const q of clouds){q.m.visible=air.opacity>.01;q.m.position.set((q.x+time.value*q.v)%(W+2000)-1000,-q.y,q.z)}
 if(born.length){for(const b of born)for(const[x,y,r]of b.l)punch(x,y,r*Math.min(1,(t-b.t)/700));while(born.length&&t-born[0].t>750)born.shift()}
 near4();label();gl.render(scene,cam);
 if(t-told>1000){const l=shots.sort((a,b)=>a-b);if(told&&l.length)$('fps').textContent=`${Math.round(l.length*1000/(t-told))} frames a second, slowest ${Math.round(l.at(-1))} ms, sharpness ${dots}`;
  // a phone that can't keep up gets fewer dots
  slow=told&&l.length*1000/(t-told)<40?slow+1:0;if(slow===3&&dots>1){dots=Math.max(1,dots-.5);slow=0;gl.setPixelRatio(dots);gl.setSize(vw,vh,false)}shots=[];told=t}};
size();window.MAP={eye,w,gl,ground,squares,go,on,here:()=>here,known};say('');requestAnimationFrame(frame);
c.addEventListener('webglcontextlost',e=>{e.preventDefault();say('The graphics chip stopped the map. Reload the page.')});
}catch(e){console.error(e);say('The map didn\'t load. This test needs a browser with WebGL 2.')}
