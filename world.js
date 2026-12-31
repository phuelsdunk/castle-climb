// The opening map in 3D, drawn with three.js: the land, the sea, the models and the camera. It knows nothing about the game: map.js says what stands where and puts the letters and buttons on top.
// The land is built from the heights of the generator (land/N.relief, tools/map) with its mountains and volcanoes (rocks()), its colours are painted pictures (land/N.ground), and everything on it is a solid model made by code (models.js).
// The world has x to the right, y up the screen (so the map's y with a minus) and z up into the air
import * as T from './three.js';
import {make} from './models.js';
import {figure} from './figure.js';
import {ASSETS,near} from './land.js';
import {LANDS,WORLD} from './land-data.js';
export const NEAR=.645,WIDE=.42; // the size on the screen: normal, and from where on names of places and buttons are left out
const MOST=1.6,SHARP=.3,FAR=.17,STEPS=[.14,.3,NEAR,1,MOST],TILT=42*Math.PI/180,MID=30,C=16; // SHARP: from where on the sharp squares are there. MID: fingers move the land as if it lay at this height. C: how wide a spot of the relief is
const get=f=>fetch('land/'+f).then(r=>{if(!r.ok)throw Error(f);return r}),calm=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
const canvas=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c},tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace='';t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;return t};
const paper=async b=>{const i=await createImageBitmap(b),c=canvas(i.width,i.height);c.getContext('2d').drawImage(i,0,0);i.close();return tex(c)};
// The camera looks from the side but is parallel: nothing gets smaller with distance. Every corner is worked out from the middle of the world and in whole dots of the screen (spot()), so a map that moves looks exactly the same, just somewhere else. PAD: so many dots more are drawn on every side, for the ink lines at the edge
const V=(x,y,z)=>new T.Vector3(x,y,z),PAD=26,GRID=Object.fromEntries(['gx','gy','gz','go','gs'].map(k=>[k,{value:V(1,1,1)}])),
 SPOT=`uniform vec3 gx,gy,gz,go,gs;vec4 spot(vec3 w){w-=vec3(${WORLD[0]/2}.,-${WORLD[1]/2}.,0.);vec2 p=floor(vec2(dot(gx,w),dot(gy,w))*256.+.5)/256.;return vec4((p+go.xy)/gs.xy,-dot(gz,w)/40000.,1.);}`,
 flat=({color,...o})=>new T.ShaderMaterial({...o,uniforms:{...GRID,tint:{value:V(...[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255))}},vertexShader:SPOT+'void main(){gl_Position=spot((modelMatrix*vec4(position,1.)).xyz);}',fragmentShader:'uniform vec3 tint;void main(){gl_FragColor=vec4(tint,.8);}'}),Z1=V(0,0,1);
/* The look of the drawings in a real 3D world: one ordinary camera for everything, no lamp and no real shadows. TONE: every direction has its own shade, as if the sun stood in the south-west,
   so walls that meet never look the same, from whatever side; the darker, the bluer. Walls get darker towards their foot. */
const TONE='vec3 tone(vec3 c,vec3 n,float k){vec3 q=n*n;k*=q.x*(n.x>0.?.7:.9)+q.y*(n.y<0.?1.:.8)+q.z*(n.z>0.?1.07:.6);k=k>.93?1.06:k>.78?.9:.72;return c*k*mix(vec3(.93,.95,1.12),vec3(1.),smoothstep(.68,.98,k));}';
const drawn=({alpha=1,solid=alpha===1,mark=1}={})=>new T.ShaderMaterial({side:T.DoubleSide,transparent:alpha<1,depthWrite:solid,uniforms:{...GRID,alpha:{value:alpha*mark}},vertexShader:`${SPOT}attribute vec3 color;varying vec3 tint,q;
void main(){mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=m*instanceMatrix;
#endif
vec4 w=m*vec4(position,1.);tint=color;q=mat3(m)*position;gl_Position=spot(w.xyz);}`,fragmentShader:`uniform vec3 gz;varying vec3 tint,q;uniform float alpha;${TONE}
void main(){vec3 n=normalize(cross(dFdx(q),dFdy(q)));if(dot(n,gz)<0.)n=-n;gl_FragColor=vec4(tone(tint,n,1.),alpha);}`});
const NOISE='uniform float ft;float fh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y);}';
// a volcano: lava runs down from the hollow at its top. d: how far from the middle, R: how wide it is
const FIRE=`float pen(float d,float t,float w){return 1.-smoothstep(t,t+w*1.3,d);}
vec3 fire(vec3 c,vec2 d,float R){vec3 I=vec3(.36,.18,.2),red=vec3(.82,.24,.15);float W=fwidth(d.x),r=length(d)/R,a=atan(d.y,d.x)+.35*sin(r*11.),k=a*1.1141+3.5,f=(fract(k)-.5)/1.1141*r*R,len=.45+.42*fh(vec2(floor(k),5.)),b=R*.085*(1.-smoothstep(.1,len,r))+.01,e=max(abs(f)-b,(r-len)*R),g=(r-.27)*R;
if(r>.2){c=mix(c,red,step(e,0.));c=mix(c,I,pen(abs(e),.6,W)*step(r,len+.02));}c=mix(c,red,step(g,0.));c=mix(c,vec3(.95,.72,.27),step(r,.15+.03*sin(a*7.)));return mix(c,I,pen(abs(g),.8,W));}`;
// the ground: its painted colours, lighter the higher it is. a: how steep it is, for light and shade. rock: how high the mountain is there, and how near its top. vents: the volcanoes, their middle and how wide they are
const earth=(map,wide,vents)=>new T.ShaderMaterial({uniforms:{...GRID,map:{value:map},part:{value:new T.Vector4(1,1,0,0)},wide:{value:wide},vents:{value:vents}},vertexShader:SPOT+'attribute vec2 a;attribute vec2 rock;varying vec2 g,m;uniform vec4 part;uniform vec3 wide;varying vec2 v;varying vec3 q;void main(){g=a;m=rock;v=vec2(position.x/wide.x,1.+position.y/wide.y)*part.xy+part.zw;q=position;gl_Position=spot((modelMatrix*vec4(position,1.)).xyz);}',fragmentShader:`uniform sampler2D map;uniform vec3 vents[3];varying vec2 v,g,m;varying vec3 q;${NOISE}${FIRE}
void main(){vec3 c=mix(texture2D(map,v).rgb,vec3(.96,.93,.6),.2*clamp((q.z-16.)/132.,0.,1.))*(1.+clamp(dot(g,vec2(.62,-.7))*.65,-.3,.13));
if(m.x>0.){float b=sin(q.x*.09+2.*sin(q.y*.06))+.6*sin(q.y*.21-q.x*.13),l=dot(normalize(vec3(-g.x,g.y,1.)).xy,vec2(-.8,-.6))+.04*b;vec3 k=l>.56?vec3(.74,.79,.92):l>.2?vec3(.60,.66,.83):l>-.12?vec3(.49,.54,.74):vec3(.38,.42,.63);k=mix(k,l>.3?vec3(1.):l>-.05?vec3(.86,.90,.98):vec3(.70,.76,.91),smoothstep(-.01,.01,m.y-.6-.06*b+.12*step(l,.1)));float f=m.x+7.*b;c=mix(c,vec3(.62,.66,.62),.55*smoothstep(3.,9.,f)*step(1.,m.x));
for(int i=0;i<3;i++){vec3 w=vents[i];if(distance(q.xy,w.xy)<w.z*1.2){k=l>.3?vec3(.80,.56,.50):l>-.05?vec3(.66,.43,.41):vec3(.47,.30,.34);k=fire(k,q.xy-w.xy,w.z);}}c=mix(c,k,smoothstep(13.,16.,f));}gl_FragColor=vec4(c,.8);}`});
/* the mountains and volcanoes of a land (w.peaks and w.vents, tools/map/hills.mjs): how high the rock is at a spot above the ground, and how near its top (snow from .6). A peak is a jagged cone, two that belong together have a ridge between them */
const rocks=w=>{const vents=Object.values(w.vents),near=new Map(),G=64,NONE=[0,0];for(const p of w.peaks){const[x,y,x2,y2,,,,R,R2]=p,r=Math.max(R,R2)*1.2;for(let b=Math.floor((Math.min(y,y2)-r)/G);b<=(Math.max(y,y2)+r)/G;b++)for(let a=Math.floor((Math.min(x,x2)-r)/G);a<=(Math.max(x,x2)+r)/G;a++){const i=b*1e4+a;near.get(i)?.push(p)||near.set(i,[p])}}
 return(x,y)=>{for(const[a,b,R]of vents){const X=x-a,Y=y-b;if(Math.abs(X)>R*1.2||Math.abs(Y)>R*1.2)continue;const d=Math.hypot(X,Y)/R,t=Math.atan2(Y,X);if(d>=1.2)continue;const q=d/(1+Math.min(1,Math.max(0,d*2.5-.8))*(.09*Math.sin(t*3+a)+.05*Math.sin(t*7+b))),h=q>=1?0:q>.27?((1-q)/.73)**1.3:1-.3*Math.min(1,(.27-q)/.12);return[h*R*1.05,h*.5]}
  const l=near.get(Math.floor(y/G)*1e4+Math.floor(x/G));if(!l)return NONE;let m=0,f=0;for(const[ax,ay,bx,by,s,H1,H2,R1,R2]of l){const X=bx-ax,Y=by-ay,L=X*X+Y*Y,u=L?Math.max(0,Math.min(1,((x-ax)*X+(y-ay)*Y)/L)):0,dx=x-ax-X*u,dy=y-ay-Y*u,d=Math.sqrt(dx*dx+dy*dy);if(d>=Math.max(R1,R2)*1.2)continue;const a=Math.atan2(dy,dx),q=d/((R1+(R2-R1)*u)*(L?1:1+.13*Math.sin(a*3+s)+.07*Math.sin(a*5+s*2)));if(q>=1)continue;
   const H=(H1+(H2-H1)*u)*(L?1-.16*Math.sin(u*Math.PI)+.1*Math.sin(u*9+s):1),h=H*(1-q)**1.12*(1+(L?.1*Math.sin(d*.16+u*21+s):q*(.5*Math.abs(Math.sin(a*2.5+s+q*1.3))+.22*Math.sin(a*9+s*3+q*5)-.3)));if(h>m){m=h;f=h/Math.max(110,H)}}return[m,f]}};
const geo=o=>{const g=new T.BufferGeometry();for(const k in o)g.setAttribute(k,new T.BufferAttribute(new Float32Array(o[k]),k==='position'||k==='color'?3:2));return g};
// the spots along a line, d apart
const fine=(p,d)=>{const o=[];for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/d));for(let j=0;j<n;j++)o.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}return[...o,p.at(-1)]};

/* box: the element the map fills, cv: its canvas. x.tap(X,Y): a tap on the land, x.frame(t): before every picture, x.live(): is the map on the screen? */
export function world(box,cv,x){
const [WW,WH]=WORLD,time={value:0},lands=[];let DPR=Math.min(2,devicePixelRatio||1);
T.ColorManagement.enabled=false; // the colours go through as they are
const gl=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});gl.outputColorSpace=T.LinearSRGBColorSpace;gl.setPixelRatio(DPR);gl.setClearColor(0x176f7c); // the sea goes on behind its edge
const scene=new T.Scene(),cam=new T.OrthographicCamera(),add=o=>{scene.add(o);return o};
const solid=drawn({mark:.8}),house=drawn(),shade=drawn({alpha:.36}),air=drawn({alpha:.6,solid:true}),shapes={},shape=id=>shapes[id]??=geo(make(id)),LIES=/^(pier|quay|bridge|magic|dot|ring|pool|pad.*|won|gold)$/;

/* the sea: the same bands around the coast as on the painted land, with foam on the shore and small waves. shore: how far it is to the coast, 100 at most, for the whole world */
const SX=Math.ceil(WW/C),SY=Math.ceil(WH/C),shore=new Uint8Array(SX*SY).fill(255),deep=new T.DataTexture(shore,SX,SY,T.RedFormat);deep.unpackAlignment=1;deep.magFilter=deep.minFilter=T.LinearFilter;deep.needsUpdate=true;
const OUT=9000,sea=add(new T.Mesh(new T.PlaneGeometry(WW+2*OUT,WH+2*OUT),new T.ShaderMaterial({uniforms:{...GRID,ft:time,d:{value:deep}},vertexShader:SPOT+'varying vec2 p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xy;gl_Position=spot(q.xyz);}',fragmentShader:`precision highp float;varying vec2 p;uniform sampler2D d;${NOISE}
void main(){vec2 q=p/vec2(230.,96.);q.x+=mod(floor(q.y),2.)*.5+ft*.02;vec2 c=floor(q),f=fract(q);float r=fh(mod(c,512.));f-=vec2(.35+.3*r,.5);float x=f.x*230.,y=f.y*96.,a=abs(y-abs(sin(x*.09))*7.),w=fwidth(p.x);
float line=(1.-smoothstep(1.6,1.6+1.5*w,a))*(1.-smoothstep(26.,34.,abs(x)))*max(0.,sin(ft*.7+r*40.))*step(.45,r);
vec2 u=vec2(p.x,-p.y)/vec2(${SX*C}.,${SY*C}.)+.5/vec2(${SX}.,${SY}.);float s=u.x<0.||u.y<0.||u.x>1.||u.y>1.?100.:texture2D(d,u).r*100.,e=fwidth(p.x);
vec3 o=mix(vec3(.161,.529,.573),vec3(.09,.435,.486),smoothstep(75.-e,75.+e,s));o=mix(vec3(.278,.655,.663),o,smoothstep(43.-e,43.+e,s));o=mix(vec3(.494,.808,.804),o,smoothstep(20.-e,20.+e,s));
o=mix(vec3(.933,.98,.98),o,smoothstep(-e,e,s-6.5-1.8*sin(ft*.9+fn(p/140.)*9.)));
gl_FragColor=vec4(mix(o,vec3(.79,.95,.93),line*.4*(1.-smoothstep(3.,7.,w))*step(43.,s)),.8);}`})));sea.position.set(WW/2,-WH/2,0);

/* what stands on the land. put() collects where each model stands, hand() makes one mesh of all that look the same, and gather() gives the graphics chip only those near the screen */
const wide=(id,n)=>shapes[id+n]??=Math.max(...[...shape(id).attributes.position.array].filter((v,i,l)=>i%3===n&&l[i+2-n]<16).map(Math.abs))*1.08; // half of what it covers on the ground, sideways (0) and front to back (1)
const put=(sets,o,id,x,y,k=1,q={})=>{const e=q.z===undefined&&wide(id,0)>30?wide(id,0)*k*.5:0,z=q.z??Math.min(o.high(x,y),...(e?[[e,0],[-e,0],[0,e],[0,-e*.6]].map(([a,b])=>o.high(x+a,y+b)):[]))-1.5;(sets[id]??=[]).push({x:x+o.x,y:y+o.y,z,k,a:q.a||0,small:q.small});if(!LIES.test(id)&&q.z!==0)put(sets,o,'pool',x,y,wide(id,0)*k,{d:wide(id,1)/wide(id,0),a:q.a,z:z+2.2,small:q.small});if(q.d)sets[id].at(-1).d=q.d};
const hand=(sets,mat=solid)=>Object.entries(sets).map(([id,l])=>{const m=add(new T.InstancedMesh(shape(id),id==='pool'?shade:id==='ring'||id==='bridge'?solid:mat,l.length));m.frustumCulled=false;return{l,m}});
const drop=l=>{for(const{m}of l){scene.remove(m);m.dispose()}};
const m4=new T.Matrix4(),q4=new T.Quaternion();let got=null;
const gather=()=>{const r=Math.hypot(vw,vh)/2/eye.Z*1.6;if(got&&Math.hypot(got.x-eye.x,got.y-eye.y)<r*.18&&r<got.r*1.1&&r>got.r*.7)return;got={x:eye.x,y:eye.y,r};const R=r*1.3+150,far=eye.Z<FAR;
 for(const{l,m}of[...lands.flatMap(o=>[...o.still,...o.live]),...lane]){let n=0;for(const e of l)if(!(far&&e.small)&&Math.abs(e.x-eye.x)<R&&Math.abs(e.y-eye.y)<R){const k=e.k*(e.dot?Math.max(1,.3/eye.Z):1);m.setMatrixAt(n++,m4.compose(V(e.x,-e.y,e.z),q4.setFromAxisAngle(Z1,e.a),V(k,k*(e.d||1),k)))}m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true}};
let lane=[];
const kid=add(new T.Mesh(shape('pool'),shade)),ship=add(new T.Mesh(shape('ship'),solid));kid.scale.setScalar(18);ship.visible=kid.visible=false;
const clouds=Array.from({length:30},(_,i)=>{const r=n=>{const x=Math.sin(i*91.7+n*47.3)*1e4;return x-Math.floor(x)};const m=add(new T.Mesh(shape('puff'),air));m.scale.setScalar(1+r(4));return{m,x:r(1)*(WW+2000),y:r(2)*WH,z:420+160*r(3),v:14+14*r(5)}});

/* one continent. n: which, w: land/N.json. Its spots count from its own corner, x and y say where that lies in the world */
async function land(n,w){const[relief,small,ix,paint]=await Promise.all([get(n+'.relief').then(r=>r.arrayBuffer()),get(n+'.webp').then(r=>r.blob()),get('ground.json').then(r=>r.json()),get(n+'.ground').then(r=>r.blob())]);
 const[ox,oy]=LANDS[n].at,W=w.w,H=w.h,NX=W/C,NY=H/C,K=near(w),o={n,x:ox,y:oy,W,H,live:[],roads:[],mills:[]},stand=m=>{m.position.set(ox,-oy,0);return add(m)};
 // F: how far inside the coast a spot of the relief lies, high: how high the land is, with its mountains, and 0 on the sea
 const heights=new Uint16Array(relief,0,NX*NY),inside=new Int8Array(relief,2*NX*NY),F=(a,b)=>a<0||b<0||a>=NX||b>=NY?-.6:inside[b*NX+a]/127*.6,E=(a,b)=>heights[Math.max(0,Math.min(NY-1,b))*NX+Math.max(0,Math.min(NX-1,a))]/64,
  mid=(f,x,y)=>{x/=C;y/=C;const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;return(f(a,b)*(1-u)+f(a+1,b)*u)*(1-v)+(f(a,b+1)*(1-u)+f(a+1,b+1)*u)*v},rock=rocks(w),top=(x,y)=>mid(E,x,y)+rock(x,y)[0],high=o.high=(x,y)=>mid(F,x,y)>0?top(x,y):0;
 // the land in squares: its top, cut along the coast, and the sandy edge below that
 const SIDE=ix.side,wideness=V(W,H,0),vents=[0,1,2].map(i=>Object.values(w.vents)[i]||[-1e5,0,0]).map(([x,y,R])=>V(x,-y,R)),ground=map=>earth(map,wideness,vents),plain=ground(await paper(small)),squares=[];
 for(let by=0;by*SIDE<H;by++)for(let bx=0;bx*SIDE<W;bx++){const P=[],N=[],M=[],I=[],R=[],n=SIDE/C,side=2*n+1,known=new Int32Array(side*side); // P: corners, N: how steep it is there, M: the mountain there, I: three corners for each triangle
  const corner=(x,y)=>{const u=(x-bx*SIDE)/8,v=(y-by*SIDE)/8,k=Number.isInteger(u)&&Number.isInteger(v)?v*side+u:-1;let i=known[k];if(!i){i=known[k]=P.length/3+1;P.push(x,-y,top(x,y));N.push((top(x+10,y)-top(x-10,y))/20,(top(x,y+10)-top(x,y-10))/20);M.push(...rock(x,y))}return i-1};
  for(let b=by*n;b<by*n+n&&b<NY;b++)for(let a=bx*n;a<bx*n+n&&a<NX;a++){const c=[[a,b],[a+1,b],[a+1,b+1],[a,b+1]].map(([i,j])=>[i*C,j*C,F(i,j)]);if(c.every(q=>q[2]<=0))continue;
   if([[0,0],[1,0],[0,1],[1,1],[.5,.5]].some(([u,v])=>rock((a+u)*C,(b+v)*C)[0]>0)){for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]])for(const[u,v]of(i+j)%2?[[0,0],[1,1],[1,0],[0,0],[0,1],[1,1]]:[[0,0],[0,1],[1,0],[1,0],[0,1],[1,1]])I.push(corner((a+(i+u)/2)*C,(b+(j+v)/2)*C));continue} // finer where a mountain stands
   const poly=[],rim=[];for(let i=0;i<4;i++){const p=c[i],q=c[(i+1)%4];if(p[2]>0)poly.push(p);if(p[2]>0!==q[2]>0){const t=p[2]/(p[2]-q[2]),e=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];poly.push(e);rim.push(e)}}
   const l=poly.map(([x,y])=>corner(x,y));for(let i=2;i<l.length;i++)I.push(l[0],l[i],l[i-1]);
   for(let i=0;i+1<rim.length;i+=2){const f=([x,y],d)=>{const gx=mid(F,x+8,y)-mid(F,x-8,y),gy=mid(F,x,y+8)-mid(F,x,y-8),l=Math.hypot(gx,gy)||1;return[x-gx/l*d*4,-(y-gy/l*d*4),d?-1:top(x,y)]},[p,q]=[rim[i],rim[i+1]];R.push(...f(p,0),...f(q,0),...f(q,1),...f(p,0),...f(q,1),...f(p,1))}}
  if(!I.length)continue;const g=geo({position:P,a:N,rock:M});g.setIndex(I);const land=stand(new T.Mesh(g,plain));if(R.length)stand(new T.Mesh(geo({position:R}),EDGE));
  const s=ix.lands[o.n].find(q=>q[0]===bx&&q[1]===by);if(s)squares.push({x:bx*SIDE+ox,y:by*SIDE+oy,part:[W/SIDE,H/SIDE,-bx,1-H/SIDE+by],paint,plain,ground,side:SIDE,at:s[2],n:s[3],land,mat:null,busy:false,seen:0})}

 o.squares=squares;
 // the sea learns where this coast is
const dist=new Float32Array(NX*NY).fill(100);for(let b=0;b<NY;b++)for(let a=0;a<NX;a++){const f=F(a,b),g=Math.hypot(F(a+1,b)-F(a-1,b),F(a,b+1)-F(a,b-1))/2/C;if(f>=0)dist[b*NX+a]=0;else if([[1,0],[-1,0],[0,1],[0,-1]].some(([x,y])=>F(a+x,b+y)>0))dist[b*NX+a]=Math.min(C,-f/(g||1))}
for(const s of[1,-1])for(let n=0;n<NX*NY;n++){const i=s>0?n:NX*NY-1-n,a=i%NX,b=i/NX|0;for(const[x,y]of[[-s,0],[0,-s],[-s,-s],[s,-s]])if(a+x>=0&&a+x<NX&&b+y>=0&&b+y<NY)dist[i]=Math.min(dist[i],dist[i+x+y*NX]+C*Math.hypot(x,y))}
 for(let b=Math.ceil(oy/C);b<Math.min(SY,(oy+H)/C-1);b++)for(let a=Math.ceil(ox/C);a<Math.min(SX,(ox+W)/C-1);a++){const x=a-ox/C,y=b-oy/C,i=x|0,j=y|0,u=x-i,v=y-j,q=j*NX+i,d=(dist[q]*(1-u)+dist[q+1]*u)*(1-v)+(dist[q+NX]*(1-u)+dist[q+NX+1]*u)*v;shore[b*SX+a]=Math.min(shore[b*SX+a],d*2.55)}deep.needsUpdate=true;
 // the roads lie on the ground as two bands, a light rim and the way itself, a round end on both sides. Which of them are there is up to show()
 const road=l=>({l,band(more){if(this[more])return this[more];const P=[],g=(x,y,z)=>[x,-y,Math.max(z-3,high(x,y))+1.6+(more?0:.6)],rows=l.map((p,i)=>{const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=-(b[1]-a[1])/d,v=(b[0]-a[0])/d,h=5.5*K(p[1])-1+(more?2.6:0);return[-1,-.33,.33,1].map(s=>g(p[0]+u*h*s,p[1]+v*h*s,p[2]))});
  for(let i=1;i<rows.length;i++)for(let j=0;j<3;j++){const[a,b,c,d]=[rows[i-1][j],rows[i-1][j+1],rows[i][j+1],rows[i][j]];P.push(...a,...b,...c,...a,...c,...d)}const body=P.length;for(const p of[l[0],l.at(-1)]){const h=5.5*K(p[1])-1+(more?2.6:0),q=t=>g(p[0]+h*Math.cos(t),p[1]+h*Math.sin(t),p[2]);for(let i=0;i<12;i++)P.push(...g(...p),...q(i*Math.PI/6),...q((i+1)*Math.PI/6))}return this[more]={P,body}}});
 o.ways={};w.ways.forEach((e,i)=>{const l=fine(e.pts,9).map(([x,y])=>{let z=high(x,y);for(const b of w.bridges){const d=Math.hypot(b[0]-x,b[1]-y);if(d<33)z=Math.max(z,high(b[0],b[1])+12-9*(d/33)**2)}return[x,y,z]});const m=e.pts[12],n=l.reduce((b,p,k)=>Math.hypot(p[0]-m[0],p[1]-m[1])<Math.hypot(l[b][0]-m[0],l[b][1]-m[1])?k:b,0);o.ways[i]=road(l);o.ways[i+'a']=road(l.slice(0,n+1));o.ways[i+'b']=road(l.slice(n))}); // a and b: from that end to the middle, where a puzzle blocks the road
 // what always stands there
 const S={},still=(...a)=>put(S,o,...a),hub=w.at[LANDS[n].hub];
 for(const[x,y,q,c]of w.t)still('pn'+c,x,y,q,{small:1,a:x});for(const[x,y,q,c]of w.o)still('ok'+c,x,y,q,{small:1,a:x});
 for(const[x,y,id]of w.A)if(!ASSETS[id].flat||id==='wheat')still(id,x,y,K(y)*.95,{small:1});for(const[x,y]of w.S0)still('stones',x,y);for(const s of[-1,1])still('king',hub[0]+104*s,hub[1]+10);for(const[id,x,y,k]of w.sea)still(id,x,y,k,{z:0});
 // which road each bridge carries
 o.bridges=w.bridges.map(b=>{let m=1e9,i=0;w.ways.forEach((_,k)=>{for(const h of'ab')o.ways[k+h].l.forEach(p=>{const d=Math.hypot(p[0]-b[0],p[1]-b[1]);if(d<m){m=d;i=[k,h]}})});return[i,b]});
 o.still=hand(S);lands.push(o);got=null;return o}
const EDGE=flat({color:'#b98d54',side:T.DoubleSide}),RIM=flat({color:'#c9bf86',side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}),WAY=flat({color:'#efe6b8',side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});
const lay=(o,list)=>list.length?[[RIM,1],[WAY,0]].map(([m,more])=>{const P=list.map(b=>b.band(more).P),a=new Float32Array(P.reduce((s,p)=>s+p.length,0));let n=0;for(const p of P){a.set(p,n);n+=p.length}const e=add(new T.Mesh(geo({position:a}),m));e.renderOrder=-1;e.position.set(o.x,-o.y,0);return e}):[];
const lift=l=>{for(const e of l){scene.remove(e);e.geometry.dispose()}};
// what is on continent o now. on: the numbers of the roads that are there, things: [model, x, y, size, more]
const show=(o,on,things)=>{on=new Set([...on].map(String));lift(o.roads);o.roads=lay(o,[...on].map(i=>o.ways[i]).filter(Boolean));drop(o.live);for(const m of o.mills)scene.remove(m);o.mills=[];const S={};for(const[[i,h],b]of o.bridges)if(on.has(String(i))||on.has(i+h))put(S,o,'bridge',b[0],b[1],1,{a:-b[2]*Math.PI/180,z:o.high(b[0],b[1])});
 for(const[id,x,y,k,q]of things){put(S,o,id,x,y,k,q);if(id==='mill'){const s=add(new T.Mesh(shape('sails'),house));s.scale.setScalar(k);s.position.set(o.x+x,-o.y-y-26*k,(q?.z??o.high(x,y)-1.5)+66*k);o.mills.push(s)}}o.live=hand(S,house);got=null;stir()};
// roads that grow: list of [number, backwards, when it starts in seconds]
const grown=[],grow=(o,list)=>{for(const[i,back,wait]of list){const e=o.ways[i];if(!e)continue;const m=lay(o,[e]);m.forEach((q,k)=>{const p=q.geometry.attributes.position.array,b=e.band(k?0:1).body;if(back){const t=new Float32Array(b);for(let j=0;j<b;j+=9)t.set(p.subarray(b-9-j,b-j),j);p.set(t)}q.geometry.setDrawRange(0,0)});grown.push({m,at:performance.now()+wait*1000,n:e.band(1).body/3})}stir()};

/* where you look: x, y of the world in the middle of the screen, Z: the size, turn: how far the map is turned, in degrees */
const eye={x:0,y:0,Z:NEAR};let turn=0,vw=1,vh=1,aim=null,goal=null,glide=null,back=null,busy=0;const back3=V(0,0,1),v3=V(0,0,0);
const stir=(ms=400)=>busy=Math.max(busy,performance.now()+ms); // everything smooth for a while; a map that lies still is drawn less often, to spare the battery
const least=()=>Math.min(vw/WW,vh/WH)*1.02,held=(v,size,half)=>{const e=Math.min(size/2,half*.5+2*Math.max(0,half-size*.35));return Math.max(e,Math.min(size-e,v))};
const place=()=>{eye.Z=Math.max(least(),Math.min(MOST,eye.Z));eye.x=held(eye.x,WW,vw/2/eye.Z);eye.y=held(eye.y,WH+200,vh/2/eye.Z);const b=turn*Math.PI/180,s=Math.sin(b),c=Math.cos(b),S=Math.sin(TILT),K=Math.cos(TILT),far=(vh+vw)/eye.Z+1500,dot=eye.Z*DPR;
 // the picture moves by whole dots only: then every line, tree and brush stroke is drawn exactly as before, just somewhere else. eye itself stays exact, so slow fingers lose nothing
 const n=[1,2,3,4].find(n=>Number.isInteger(n*devicePixelRatio/DPR))??1,whole=v=>Math.round(v*dot/n)*n/dot,ex=eye.x-WW/2,ey=eye.y-WH/2,u=whole(ex*c-ey*s),v=whole((-ex*s-ey*c)*K+MID*S),h=(v-MID*S)/K,X=WW/2+u*c-h*s,Y=-WH/2+u*s+h*c,W=cv.width+2*PAD,H=cv.height+2*PAD;
 GRID.gx.value.set(c*dot,s*dot,0);GRID.gy.value.set(-s*K*dot,c*K*dot,S*dot);GRID.gz.value.set(S*s,-S*c,K);GRID.go.value.set(-Math.round(u*dot),-Math.round(v*dot),0);GRID.gs.value.set(W/2,H/2,0);
 cam.left=-W/2/dot;cam.right=-cam.left;cam.top=H/2/dot;cam.bottom=-cam.top;cam.near=1;cam.far=2*far;back3.set(S*s,-S*c,K);cam.position.set(X+far*S*s,Y-far*S*c,MID+far*K);cam.up.set(-K*s,K*c,S);cam.lookAt(X,Y,MID);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
const fit=()=>{gl.setSize(vw,vh,false);cv.style.width=cv.width/DPR+'px';cv.style.height=cv.height/DPR+'px'}; // never stretched, not even by half a dot
const size=()=>{if(!box.clientWidth)return;vw=box.clientWidth;vh=box.clientHeight;fit();got=null;place();stir()};new ResizeObserver(size).observe(box);
// the spot of the world below a spot of the screen, and the other way round
const at=(X,Y)=>{v3.set((X-vw/2)*eye.Z**-1/cam.right,(vh/2-Y)/eye.Z/cam.top,0).unproject(cam);const k=(MID-v3.z)/back3.z;return[v3.x+back3.x*k,-(v3.y+back3.y*k)]},on=(x,y,z=MID)=>{v3.set(x,-y,z).project(cam);return[vw/2+v3.x*cam.right*eye.Z,vh/2-v3.y*cam.top*eye.Z]};
const zoom=(Z,X,Y)=>{const a=at(X,Y);eye.Z=Z;place();const b=at(X,Y);eye.x+=a[0]-b[0];eye.y+=a[1]-b[1];place()};
const twist=(a,X,Y)=>{const p=at(X,Y);turn=((turn+a+540)%360+360)%360-180;place();const q=at(X,Y);eye.x+=p[0]-q[0];eye.y+=p[1]-q[1];place()};
// go somewhere. now: at once
const fly=(x,y,Z=eye.Z,now=calm)=>{aim=glide=back=null;if(now){Object.assign(eye,{x,y,Z});goal=null;place()}else goal={x,y,Z};stir()};
// one step closer or further away, and the whole world as the last one. From there one step leads back to where you were
const step=n=>{const Z=aim?.Z??goal?.Z??eye.Z,l=n>0?STEPS.find(z=>z>Z*1.05):STEPS.findLast(z=>z<Z/1.05&&z>least()*1.05)??0;if(l===undefined)return;if(n<0)back??={x:eye.x,y:eye.y};const b=back;fly(n>0&&b?b.x:eye.x,n>0&&b?b.y:eye.y,Math.max(least(),l));back=n<0||l<WIDE?b:null};
/* fingers, mouse and wheel. Buttons on the map keep their click, unless the finger moved */
const hands=new Map();let pinch=null,moved=0,last=0,stole=false;const spot=e=>{const q=box.getBoundingClientRect();return{x:e.clientX-q.left,y:e.clientY-q.top}},two=()=>{const[a,b]=[...hands.values()];return{a:Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI,d:Math.hypot(a.x-b.x,a.y-b.y)||1,X:(a.x+b.x)/2,Y:(a.y+b.y)/2}};
box.addEventListener('pointerdown',e=>{if(hands.size>1)return;hands.set(e.pointerId,{...spot(e),turn:e.button===2||e.shiftKey});if(hands.size===1)moved=0;else moved=99;pinch=hands.size===2?{...two(),t:0}:null;goal=glide=aim=null;stir()});
addEventListener('pointermove',e=>{const h=hands.get(e.pointerId);if(!h)return;const{x,y}=h;Object.assign(h,spot(e));stir();if(hands.size===1){moved+=Math.hypot(h.x-x,h.y-y);if(moved<6)return;back=null;if(h.turn)return twist((x-h.x)*.4,vw/2,vh/2);const a=at(x,y),b=at(h.x,h.y),t=performance.now(),s=Math.max(8,t-last);last=t;eye.x+=a[0]-b[0];eye.y+=a[1]-b[1];glide=[(a[0]-b[0])/s*.6+(glide?.[0]||0)*.4,(a[1]-b[1])/s*.6+(glide?.[1]||0)*.4];place()}
 else{back=null;const q=two(),a=at(pinch.X,pinch.Y),b=at(q.X,q.Y);eye.x+=a[0]-b[0];eye.y+=a[1]-b[1];place();zoom(eye.Z*q.d/pinch.d,q.X,q.Y);const t=(q.a-pinch.a+540)%360-180;pinch={...q,t:pinch.t+t,on:pinch.on}; // the first few degrees are only a hand that isn't quite still
  if(pinch.on)twist(t,q.X,q.Y);else if(Math.abs(pinch.t)>8)pinch.on=1}});
const leave=e=>{const h=hands.get(e.pointerId);if(!h)return;hands.delete(e.pointerId);pinch=null;stole=moved>=6;if(hands.size)return glide=null;if(calm||h.turn||performance.now()-last>60)glide=null;if(e.type==='pointerup'&&!stole&&!h.turn&&!e.target.closest?.('button'))x.tap(h.x,h.y)};addEventListener('pointerup',leave);addEventListener('pointercancel',leave);
box.addEventListener('click',e=>{if(stole&&e.detail){e.stopPropagation();e.preventDefault()}},true);box.addEventListener('contextmenu',e=>e.preventDefault());
box.addEventListener('wheel',e=>{e.preventDefault();goal=back=null;const q=spot(e);aim={Z:Math.max(least(),Math.min(MOST,(aim?.Z??eye.Z)*Math.exp(-Math.max(-80,Math.min(80,e.deltaY*(e.deltaMode?20:1)))*(e.ctrlKey?.012:.003)))),X:q.x,Y:q.y};stir()},{passive:false});
// Safari would zoom the whole page
for(const t of['gesturestart','gesturechange'])box.addEventListener(t,e=>e.preventDefault(),{passive:false});

// the painted squares that are needed: sharp near the middle first, and gone again a while after you left
let making=0;const sharpen=async q=>{q.busy=true;making++;try{const t=await paper(q.paint.slice(q.at,q.at+q.n,'image/webp'));q.mat=q.ground(t);q.mat.uniforms.part.value.set(...q.part);q.land.material=q.mat;stir(50)}catch{q.dead=true}finally{q.busy=false;making--}},dull=q=>{q.land.material=q.plain;q.mat.uniforms.map.value.dispose();q.mat.dispose();q.mat=null};
const clear=()=>{const l=[at(0,0),at(vw,0),at(0,vh),at(vw,vh)],xs=l.map(q=>q[0]),ys=l.map(q=>q[1]),[a,b,e,f]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)],t=performance.now();let want=null,far=1e9;for(const o of lands)for(const q of o.squares){const S=q.side,m=S*.4;if(eye.Z>=SHARP&&q.x+S>a-m&&q.x<b+m&&q.y+S>e-m&&q.y<f+m){q.seen=t;if(!q.mat&&!q.busy&&!q.dead){const s=Math.hypot(q.x+S/2-eye.x,q.y+S/2-eye.y);if(s<far){far=s;want=q}}}else if(q.mat&&t-q.seen>4000)dull(q)}if(want&&making<2)sharpen(want)};

/* the mist over everything you haven't reached. want: how clear every spot of the world should be, seen: how clear it is already, because it lifts slowly. Without reveal() there is no mist */
const FS=32,FX=Math.ceil(WW/FS),FY=Math.ceil(WH/FS),want=new Uint8Array(FX*FY),seen=new Uint8Array(FX*FY),veil=new T.DataTexture(seen,FX,FY,T.RedFormat);veil.unpackAlignment=1;veil.magFilter=veil.minFilter=T.LinearFilter;
const mist=add(new T.Mesh(new T.PlaneGeometry(WW*9,WH*9),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:5,blendSrc:204,blendDst:205,blendSrcAlpha:200,blendDstAlpha:205,uniforms:{...GRID,ft:time,d:{value:veil},boat:{value:V(-1e5,0,0)}},vertexShader:SPOT+'varying vec2 p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xy;gl_Position=spot(q.xyz);gl_Position.z=0.;}',fragmentShader:`precision highp float;varying vec2 p;uniform sampler2D d;uniform vec3 boat;${NOISE}
float cl(vec2 q){q+=ft*.02;return fn(q)*.55+fn(q*2.1+7.)*.3+fn(q*4.3+3.)*.15;}
void main(){vec2 u=vec2(p.x,-p.y)/vec2(${FX*FS}.,${FY*FS}.);float s=u.x<0.||u.y<0.||u.x>1.||u.y>1.?0.:texture2D(d,u).r;s=max(s,1.-smoothstep(250.,700.,distance(p,boat.xy)));float w=fwidth(p.x);if(s>.95){gl_FragColor=vec4(0.);return;} // most of the screen: no work for a phone
float n=mix(cl(p/190.),cl(p/1400.),smoothstep(3.,9.,w));gl_FragColor=vec4(mix(vec3(.8,.89,.93),vec3(.95,.97,.97),n),(1.-smoothstep(.25,.62,s+(n-.5)*.5*(1.-s)))*(.68+.2*n));}`})));mist.position.set(WW/2,-WH/2,MID);mist.renderOrder=99;mist.visible=false;
// l: [x, y, how far it is clear around there]
let lifting=false;const reveal=l=>{want.fill(0);for(const[x,y,r]of l){const k=Math.ceil(r/FS),a=x/FS|0,b=y/FS|0;for(let Y=Math.max(0,b-k);Y<=Math.min(FY-1,b+k);Y++)for(let X=Math.max(0,a-k);X<=Math.min(FX-1,a+k);X++){const v=Math.min(255,(1-Math.hypot(X-a,Y-b)*FS/r)*434);if(v>want[Y*FX+X])want[Y*FX+X]=v}}
 if(calm||!mist.visible){seen.set(want);veil.needsUpdate=mist.visible=true}else lifting=true;stir()};
const thin=()=>{lifting=false;for(let i=0;i<want.length;i++)if(seen[i]!==want[i]){seen[i]=seen[i]<want[i]?Math.min(want[i],seen[i]+7):want[i];lifting=true}veil.needsUpdate=true};

/* The look of a painting: the map is drawn into a picture first, with how far away every dot is. From that a second pass lays paper, watercolour and thin pencil lines over it, where the depth has an edge.
   Alpha is only a mark: 1 for what you can play (places and their signs), which gets fuller colours, a darker outline and a little light around it, .8 for everything else */
const pic=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthTexture:new T.DepthTexture(1,1,T.FloatType)}),U={cut:{value:0},lie:{value:V(1,0,0)},c:{value:pic.texture},d:{value:pic.depthTexture},s:{value:V(1,1,1)},cam:{value:V(1,2,1)},o:{value:V(0,0,0)}};
const page=new T.Scene(),sheet=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:U,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;precision highp sampler2D;uniform sampler2D c,d;uniform vec3 s,cam,o,lie;uniform float cut;${NOISE.replace('uniform float ft;','')}
// paint and paper lie on the land and grow with it, or they would race over it while you zoom or turn. Two sizes, one twice as fine, take turns, so that the strokes stay about as big on the screen. lie: how the map is turned, and how far it is on the way to the finer one
vec2 w;float brush(vec2 e){float k=lie.z;return(mix(fn(w*e),fn(w*e*2.+9.),k)-.5)/sqrt(k*k+(1.-k)*(1.-k))+.5;}float brush(float d){return brush(vec2(1./d));}
float far(ivec2 p){return texelFetch(d,p,0).r*80000.;}
float bend(ivec2 p,ivec2 e,float m){return abs(far(p+e)+far(p-e)-2.*m);}
ivec2 G;vec2 R;
vec4 dotAt(vec2 e){vec2 a=R+e,i=floor(a),f=a-i;ivec2 b=G+ivec2(i);return mix(mix(texelFetch(c,b,0),texelFetch(c,b+ivec2(1,0),0),f.x),mix(texelFetch(c,b+ivec2(0,1),0),texelFetch(c,b+ivec2(1),0),f.x),f.y);}
float mark(vec2 e){return step(.96,texelFetch(c,G+ivec2(floor(R+e+.5)),0).a);}
void main(){G=ivec2(gl_FragCoord.xy)+ivec2(${PAD});w=(vec2(G)-o.xy)/s.z;w=mat2(lie.x,lie.y,-lie.y,lie.x)*vec2(w.x,w.y/${Math.cos(TILT).toFixed(4)})*exp2(-lie.z);R=(vec2(brush(7.),brush(vec2(-1./7.)))-.5)*(cut>0.?.8:2.6)*s.z;vec4 t=dotAt(vec2(0));vec3 q=t.rgb;
ivec2 P=G+ivec2(floor(R+.5));int e=max(1,int(.7*s.z+.5)),z7=max(1,int(float(e)*.7+.5));float m=far(P),l=max(max(bend(P,ivec2(e,0),m),bend(P,ivec2(0,e),m)),max(bend(P,ivec2(z7,z7),m),bend(P,ivec2(z7,-z7),m)))*cam.z;
float rim=smoothstep(5.,10.,l),fold=smoothstep(1.5,3.,l),a=smoothstep(.45,.95,t.a/.8);
vec3 g=abs(dotAt(vec2(2.5,0)*s.z).rgb-q)+abs(dotAt(vec2(0,2.5)*s.z).rgb-q);float n=brush(70.)*.6+brush(23.)*.4;
q=1.-(1.-q)*(.46+.4*n+.1*(brush(2.5)-.5));q*=1.-.16*smoothstep(.12,.5,g.r+g.g+g.b);q=mix(q,vec3(.24,.21,.34),a*max(rim*.8,fold*.35)*(.45+.55*brush(11.)));q=mix(q,vec3(.985,.97,.94),.1);q-=.035*brush(1.3);
float b=smoothstep(.94,.99,t.a),n1=0.,n2=0.;for(int i=0;i<12;i++){float h=float(i)*.5236;vec2 z=vec2(cos(h),sin(h))*s.z;n1=max(n1,mark(z*1.3));n2+=mark(z*5.)+mark(z*3.5);}
vec3 u=t.rgb;u=mix(vec3(dot(u,vec3(.3,.59,.11))),u,1.14);u=u*(.95+.09*brush(30.));u=mix(u,vec3(.2,.13,.22),max(rim*.85,fold*.5));
q=mix(q,vec3(1.,.985,.94),(1.-b)*a*min(1.,n2/12.)*.38);q=mix(q,vec3(.2,.13,.22),(1.-b)*a*n1*.75);q=mix(q,u,b);
gl_FragColor=vec4(q,cut>0.?max(b,n1):1.);}`}));sheet.frustumCulled=false;page.add(sheet);
const paint=()=>{const W=cv.width+2*PAD,H=cv.height+2*PAD;if(pic.width!==W||pic.height!==H)pic.setSize(W,H);U.s.value.set(W,H,DPR);U.cam.value.set(0,0,eye.Z);U.o.value.copy(GRID.go.value);{const k=Math.log2(eye.Z/NEAR),b=turn*Math.PI/180;U.lie.value.set(Math.cos(b),Math.sin(b),k-Math.floor(k))}
 gl.setRenderTarget(pic);gl.render(scene,cam);gl.setRenderTarget(null);gl.render(page,cam)};

/* Pictures of the pieces people play as (figure.js), painted like the map, with nothing around them: on the map, in games and in lists. Drawn twice as big as needed, so that every edge is soft. above: seen from as high as the land, so that the foot lies flat on the map
   SKIN: rounder light than on the map: three washes that run into each other, the paint a bit uneven, and metal that shines */
const SKIN=new T.ShaderMaterial({side:T.DoubleSide,uniforms:GRID,vertexShader:SPOT+'attribute vec3 color;attribute float shine;varying vec3 tint,q,m;varying float g;void main(){tint=color;q=position;m=normal;g=shine;gl_Position=spot((modelMatrix*vec4(position,1.)).xyz);}',fragmentShader:`uniform vec3 gz;varying vec3 tint,q,m;varying float g;${NOISE}
void main(){vec3 n=normalize(m),f=cross(dFdx(q),dFdy(q)),L=normalize(vec3(-.55,-.62,.68));if(dot(f,gz)<0.)f=-f;if(dot(n,f)<0.)n=-n;
float w=fn(q.xz*.45+q.y*.3),d=dot(n,L)+.16*(w-.5),v=max(0.,dot(n,gz));vec3 c=tint*mix(vec3(.60,.58,.76),vec3(.84,.82,.90),smoothstep(-.45,-.05,d));c=mix(c,tint*1.03,smoothstep(.12,.5,d));
c*=1.-.22*pow(1.-v,3.);float h=dot(n,normalize(L+gz)),r=dot(reflect(-gz,n),vec3(0.,0.,1.));c=mix(c,vec3(1.),smoothstep(.93,.985,h)*(g>.5?.8:.28));if(g>.5)c*=.88+.26*smoothstep(-.1,.25,r)-.16*smoothstep(.45,.6,r);
gl_FragColor=vec4(c*(.95+.06*w+.04*fn(q.xz*2.2)),1.);}`});
const lone=new T.Scene(),out=new T.WebGLRenderTarget(1,1),BIG=704;
const portrait=(o,above)=>{const p=figure(o),g=new T.BufferGeometry();for(const k in p)g.setAttribute(k,new T.BufferAttribute(p[k],k==='shine'?1:3));
 const m=new T.Mesh(g,SKIN),n=BIG,W=n+2*PAD,k=n/(above?58:49),line=n/210,keep=Object.values(GRID).map(u=>[u.value,u.value.clone()]),b=-.3,s=Math.sin(b),c=Math.cos(b),up=above?Math.PI/2-TILT:.3,S=Math.sin(up),K=Math.cos(up);m.frustumCulled=false;m.position.set(WW/2,-WH/2,0);lone.add(m);
 GRID.gx.value.set(c*k,s*k,0);GRID.gy.value.set(-s*S*k,c*S*k,K*k);GRID.gz.value.set(K*s,-K*c,S);GRID.go.value.set(0,-Math.round((above?20.5:18.5)*K*k),0);GRID.gs.value.set(W/2,W/2,0);pic.setSize(W,W);out.setSize(n,n);U.s.value.set(W,W,line);U.cam.value.set(0,0,k/line);U.o.value.set(0,0,0);U.lie.value.set(1,0,0);U.cut.value=1;
 gl.setClearColor(0,0);gl.setRenderTarget(pic);gl.render(lone,cam);gl.setRenderTarget(out);gl.render(page,cam);const px=new Uint8Array(n*n*4);gl.readRenderTargetPixels(out,0,0,n,n,px);gl.setRenderTarget(null);gl.setClearColor(0x176f7c);U.cut.value=0;for(const[u,v]of keep)u.copy(v);lone.remove(m);g.dispose();stir();
 const q=canvas(n,n),x=q.getContext('2d'),d=x.createImageData(n,n);for(let y=0;y<n;y++)d.data.set(px.subarray((n-1-y)*n*4,(n-y)*n*4),y*n*4);x.putImageData(d,0,0);const half=canvas(n/2,n/2),z=half.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(q,0,0,n/2,n/2);return half.toDataURL()};

/* every frame */
let was=0,drew=0,on9=false,told=0,n9=0,slow=0;
const frame=t=>{if(!x.live()){on9=false;return}requestAnimationFrame(frame);const dt=Math.min(.05,(t-was)/1000||0);was=t;const moving=t<busy||lifting||hands.size||aim||goal||glide||grown.length||ship.visible;if(!moving&&t-drew<40){told=0;return}drew=t;time.value=calm?0:t/1000;
 if(aim){const k=Math.log(aim.Z/eye.Z);if(calm||Math.abs(k)<.002){zoom(aim.Z,aim.X,aim.Y);aim=null}else zoom(eye.Z*Math.exp(k*(1-Math.exp(-dt*9))),aim.X,aim.Y)}
 if(goal){const s=1-Math.exp(-dt*4.5);eye.x+=(goal.x-eye.x)*s;eye.y+=(goal.y-eye.y)*s;eye.Z*=(goal.Z/eye.Z)**s;if(Math.hypot(goal.x-eye.x,goal.y-eye.y)<1&&Math.abs(goal.Z/eye.Z-1)<.004)goal=null}
 if(glide&&!hands.size){eye.x+=glide[0]*dt*1000;eye.y+=glide[1]*dt*1000;const k=Math.exp(-dt*3.5);glide=[glide[0]*k,glide[1]*k];if(Math.hypot(...glide)*eye.Z<.01)glide=null}
 place();x.frame(t);gather();for(const o of lands)for(const s of o.mills)s.rotation.y=calm?0:t/2600;
 for(let i=grown.length;i--;){const g=grown[i],k=(t-g.at)/500;if(k>1.02){lift(g.m);grown.splice(i,1)}else for(const[j,q]of g.m.entries())q.geometry.setDrawRange(0,Math.max(0,Math.floor(g.n*Math.min(1,k)/18)*18))}
 {const v=(eye.Z-.3)/.35,a=.55*(1-Math.max(0,Math.min(1,v)));air.uniforms.alpha.value=a;for(const q of clouds){q.m.visible=a>.01;q.m.position.set((q.x+time.value*q.v)%(WW+2000)-1000,-q.y,q.z)}}
 // a phone that can't keep up gets fewer dots, before the picture is drawn: a new size empties the canvas
 if(!moving)told=0;else if(!told){told=t;n9=0}else{n9++;if(t-told>1000){slow=n9*1000/(t-told)<40?slow+1:0;told=0;if(slow>2&&DPR>1){DPR=Math.max(1,DPR-.5);slow=0;gl.setPixelRatio(DPR);fit()}}}
 if(lifting)thin();clear();paint()};
const run=()=>{size();if(!on9){on9=true;was=0;requestAnimationFrame(frame)}};
return{portrait,reveal,clearAt:(x,y)=>want[(y/FS|0)*FX+(x/FS|0)]>120,gl,eye,land,show,grow,run,fly,step,on,at,stir,least,lands,most:MOST,turn:()=>turn,north:(d=0)=>{turn=d;place();stir()},
 // roads and ship lanes: dots on the water
 lanes:l=>{const S={};S.dot=l.flatMap(p=>fine(p,31).map(([x,y])=>({x,y,z:2,k:1,a:0,dot:1})));lane=hand(S);got=null},
 // the soft shadow below your piece, and the ship you sail with
 foot:(x,y,z)=>{kid.visible=true;kid.position.set(x,-y,z+.8)},ship:(x,y,a,t)=>{ship.visible=x!==undefined;mist.material.uniforms.boat.value.set(x??-1e5,-(y??0),0);if(ship.visible){ship.position.set(x,-y,Math.sin(t/400)*2);ship.rotation.set(Math.sin(t/700)*.06,0,a);kid.visible=false}}}}
