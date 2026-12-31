// The opening map in 3D, drawn with three.js: the land, the sea, the models and the camera. It knows nothing about the game: map.js says what stands where and puts the letters and buttons on top.
// The land is built from the heights of the generator (land/N.relief, tools/map), its colours are painted pictures (land/N.ground), and everything on it is a solid model made by code (models.js).
// The world has x to the right, y up the screen (so the map's y with a minus) and z up into the air
import * as T from './three.js';
import {make} from './models.js';
import {ASSETS,near} from './land.js';
import {LANDS,WORLD} from './land-data.js';
export const NEAR=.645,WIDE=.42; // the size on the screen: normal, and from where on names of places and buttons are left out
const MOST=1.6,SHARP=.3,FAR=.17,STEPS=[.14,.3,NEAR,1,MOST],FOV=30,TILT=42*Math.PI/180,MID=30,C=16,LOW=16; // SHARP: from where on the sharp squares are there. MID: fingers move the land as if it lay at this height. C: how wide a spot of the relief is
const get=f=>fetch('land/'+f).then(r=>{if(!r.ok)throw Error(f);return r}),calm=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
const canvas=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c},tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace='';t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;return t};
const paper=async b=>{const i=await createImageBitmap(b),c=canvas(i.width,i.height);c.getContext('2d').drawImage(i,0,0);i.close();return tex(c)};
const flat=o=>new T.MeshBasicMaterial(o),V=(x,y,z)=>new T.Vector3(x,y,z),Z1=V(0,0,1);
/* The look of the drawings in a real 3D world: one ordinary camera for everything, no lamp and no real shadows. TONE: every direction has its own shade, as if the sun stood in the south-west,
   so walls that meet never look the same, from whatever side; the darker, the bluer. Walls get darker towards their foot. */
const TONE='vec3 tone(vec3 c,vec3 n,float k){vec3 q=n*n;k*=q.x*(n.x>0.?.7:.9)+q.y*(n.y<0.?1.:.8)+q.z*(n.z>0.?1.07:.6);return c*k*mix(vec3(.93,.95,1.12),vec3(1.),smoothstep(.68,.98,k));}';
const drawn=({alpha=1,solid=alpha===1}={})=>new T.ShaderMaterial({side:T.DoubleSide,transparent:alpha<1,depthWrite:solid,uniforms:{alpha:{value:alpha}},vertexShader:`attribute vec3 color;varying vec3 tint,q;varying float up;
void main(){mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=m*instanceMatrix;
#endif
vec4 w=m*vec4(position,1.);tint=color;q=w.xyz;up=position.z*length(m[2].xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec3 tint,q;varying float up;uniform float alpha;${TONE}
void main(){vec3 n=normalize(cross(dFdx(q),dFdy(q)));if(dot(n,cameraPosition-q)<0.)n=-n;gl_FragColor=vec4(tone(tint,n,1.-.2*(1.-n.z*n.z)*(1.-smoothstep(0.,20.,up))),alpha);}`});
// the ground: its painted colours, lighter the higher it is. The faces of a ramp are flat, like those of the mountains
const earth=map=>new T.ShaderMaterial({uniforms:{map:{value:map},part:{value:new T.Vector4(1,1,0,0)}},vertexShader:'uniform vec4 part;varying vec2 v;varying vec3 q;void main(){v=uv*part.xy+part.zw;q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D map;varying vec2 v;varying vec3 q;void main(){vec3 c=texture2D(map,v).rgb,n=normalize(cross(dFdx(q),dFdy(q)));c=mix(c,vec3(.96,.93,.6),.2*clamp((q.z-16.)/132.,0.,1.));c*=1.+clamp(dot(n.z<0.?-n.xy:n.xy,vec2(-.6,-.8))*.6,-.3,.14);gl_FragColor=vec4(c,1.);}'});
const NOISE='uniform float ft;float fh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y);}';
const ink=h=>`vec3(${[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255).toFixed(3))})`,ROCKS=[['#b8694a','#d98a62','#c97853','#8a4a35'],['#8d8a92','#b4b1b6','#a09da5','#6a6872'],['#c49a5c','#e6c583','#d6b06f','#96703c']];
const geo=o=>{const g=new T.BufferGeometry();for(const k in o)g.setAttribute(k,new T.BufferAttribute(new Float32Array(o[k]),'uv,a'.includes(k)?2:3));return g};
// the spots along a line, d apart
const fine=(p,d)=>{const o=[];for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/d));for(let j=0;j<n;j++)o.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}return[...o,p.at(-1)]};

/* box: the element the map fills, cv: its canvas. x.tap(X,Y): a tap on the land, x.frame(t): before every picture, x.live(): is the map on the screen? */
export function world(box,cv,x){
const [WW,WH]=WORLD,time={value:0},lands=[];let DPR=Math.min(2,devicePixelRatio||1);
T.ColorManagement.enabled=false; // the colours go through as they are
const gl=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});gl.outputColorSpace=T.LinearSRGBColorSpace;gl.setPixelRatio(DPR);gl.setClearColor(0x176f7c); // the sea goes on behind its edge
const scene=new T.Scene(),cam=new T.PerspectiveCamera(FOV,1,1,1e5),add=o=>{scene.add(o);return o};
const solid=drawn(),shade=drawn({alpha:.36}),air=drawn({alpha:.6,solid:true}),shapes={},shape=id=>shapes[id]??=geo(make(id)),LIES=/^(pier|quay|bridge|spray|magic|dot|ring|pool|pad.*|won|gold)$/;

/* the sea: the same bands around the coast as on the painted land, with foam on the shore and small waves. shore: how far it is to the coast, 100 at most, for the whole world */
const SX=Math.ceil(WW/C),SY=Math.ceil(WH/C),shore=new Uint8Array(SX*SY).fill(255),deep=new T.DataTexture(shore,SX,SY,T.RedFormat);deep.unpackAlignment=1;deep.magFilter=deep.minFilter=T.LinearFilter;deep.needsUpdate=true;
const OUT=9000,sea=add(new T.Mesh(new T.PlaneGeometry(WW+2*OUT,WH+2*OUT),new T.ShaderMaterial({uniforms:{ft:time,d:{value:deep}},vertexShader:'varying vec2 p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xy;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`precision highp float;varying vec2 p;uniform sampler2D d;${NOISE}
void main(){vec2 q=p/vec2(230.,96.);q.x+=mod(floor(q.y),2.)*.5+ft*.02;vec2 c=floor(q),f=fract(q);float r=fh(mod(c,512.));f-=vec2(.35+.3*r,.5);float x=f.x*230.,y=f.y*96.,a=abs(y-abs(sin(x*.09))*7.),w=fwidth(p.x);
float line=(1.-smoothstep(1.6,1.6+1.5*w,a))*(1.-smoothstep(26.,34.,abs(x)))*max(0.,sin(ft*.7+r*40.))*step(.45,r);
vec2 u=vec2(p.x,-p.y)/vec2(${SX*C}.,${SY*C}.)+.5/vec2(${SX}.,${SY}.);float s=u.x<0.||u.y<0.||u.x>1.||u.y>1.?100.:texture2D(d,u).r*100.,e=fwidth(p.x);
vec3 o=mix(vec3(.161,.529,.573),vec3(.09,.435,.486),smoothstep(75.-e,75.+e,s));o=mix(vec3(.278,.655,.663),o,smoothstep(43.-e,43.+e,s));o=mix(vec3(.494,.808,.804),o,smoothstep(20.-e,20.+e,s));
o=mix(vec3(.933,.98,.98),o,smoothstep(-e,e,s-6.5-1.8*sin(ft*.9+fn(p/140.)*9.)));
gl_FragColor=vec4(mix(o,vec3(.79,.95,.93),line*.4*(1.-smoothstep(3.,7.,w))*step(43.,s)),1.);}`})));sea.position.set(WW/2,-WH/2,0);

/* what stands on the land. put() collects where each model stands, hand() makes one mesh of all that look the same, and gather() gives the graphics chip only those near the screen */
const wide=(id,n)=>shapes[id+n]??=Math.max(...[...shape(id).attributes.position.array].filter((v,i,l)=>i%3===n&&l[i+2-n]<16).map(Math.abs))*1.08; // half of what it covers on the ground, sideways (0) and front to back (1)
const put=(sets,o,id,x,y,k=1,q={})=>{const z=q.z??o.high(x,y)-1.5;(sets[id]??=[]).push({x:x+o.x,y:y+o.y,z,k,a:q.a||0,small:q.small});if(!LIES.test(id)&&q.z!==0)put(sets,o,'pool',x,y,wide(id,0)*k,{d:wide(id,1)/wide(id,0),a:q.a,z:z+2.2,small:q.small});if(q.d)sets[id].at(-1).d=q.d};
const hand=sets=>Object.entries(sets).map(([id,l])=>{const m=add(new T.InstancedMesh(shape(id),id==='pool'?shade:solid,l.length));m.frustumCulled=false;return{l,m}});
const drop=l=>{for(const{m}of l){scene.remove(m);m.dispose()}};
const m4=new T.Matrix4(),q4=new T.Quaternion();let got=null;
const gather=()=>{const r=Math.hypot(vw,vh)/2/eye.Z*1.6;if(got&&Math.hypot(got.x-eye.x,got.y-eye.y)<r*.18&&r<got.r*1.1&&r>got.r*.7)return;got={x:eye.x,y:eye.y,r};const R=r*1.3+150,far=eye.Z<FAR;
 for(const{l,m}of[...lands.flatMap(o=>[...o.still,...o.live]),...lane]){let n=0;for(const e of l)if(!(far&&e.small)&&Math.abs(e.x-eye.x)<R&&Math.abs(e.y-eye.y)<R){const k=e.k*(e.dot?Math.max(1,.3/eye.Z):1);m.setMatrixAt(n++,m4.compose(V(e.x,-e.y,e.z),q4.setFromAxisAngle(Z1,e.a),V(k,k*(e.d||1),k)))}m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true}};
let lane=[];
const kid=add(new T.Mesh(shape('pool'),shade)),ship=add(new T.Mesh(shape('ship'),solid));kid.scale.setScalar(16);ship.visible=kid.visible=false;
const clouds=Array.from({length:30},(_,i)=>{const r=n=>{const x=Math.sin(i*91.7+n*47.3)*1e4;return x-Math.floor(x)};const m=add(new T.Mesh(shape('puff'),air));m.scale.setScalar(1+r(4));return{m,x:r(1)*(WW+2000),y:r(2)*WH,z:420+160*r(3),v:14+14*r(5)}});

/* one continent. n: which, w: land/N.json. Its spots count from its own corner, x and y say where that lies in the world */
async function land(n,w){const[relief,small,ix,paint]=await Promise.all([get(n+'.relief').then(r=>r.arrayBuffer()).then(b=>new Int8Array(b)),get(n+'.webp').then(r=>r.blob()),get('ground.json').then(r=>r.json()),get(n+'.ground').then(r=>r.blob())]);
 const[ox,oy]=LANDS[n].at,W=w.w,H=w.h,NX=W/C,NY=H/C,RISE=[0,...w.levels.map(l=>l[1])],BASE=RISE.map((_,k)=>LOW+RISE.slice(0,k+1).reduce((a,b)=>a+b)),K=near(w),o={n,x:ox,y:oy,W,H,live:[],roads:[],mills:[]},stand=m=>{m.position.set(ox,-oy,0);return add(m)};
 // how high the land is. field(k): how far inside step k a spot lies, k=0 is the coast
 const F=(k,a,b)=>a<0||b<0||a>=NX||b>=NY?-.6:relief[6*(b*NX+a)+k]/127*.6,field=(k,x,y)=>{x/=C;y/=C;const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;return(F(k,a,b)*(1-u)+F(k,a+1,b)*u)*(1-v)+(F(k,a,b+1)*(1-u)+F(k,a+1,b+1)*u)*v};
 // where a road climbs, the ground below the step comes up to it: a small ramp 
 const swell=(k,x,y)=>{if(k>2)return 0;const i=k===1?5:4,v=(a,b)=>a<0||b<0||a>=NX||b>=NY?0:relief[6*(b*NX+a)+i]/127;x/=C;y/=C;const a=Math.floor(x),b=Math.floor(y),u=x-a,t=y-b;return RISE[k+1]*((v(a,b)*(1-u)+v(a+1,b)*u)*(1-t)+(v(a,b+1)*(1-u)+v(a+1,b+1)*u)*t)}; 
 const floor=(x,y)=>{let k=0;while(k<3&&field(k+1,x,y)>0)k++;return BASE[k]+swell(k,x,y)},high=o.high=(x,y)=>field(0,x,y)>0?floor(x,y):0;
 /* the land in squares: for each step its top, cut along its edge, and the cliff below that edge */
 const SIDE=ix.side,ROCK=ROCKS[LANDS[n].rock],plain=earth(await paper(small));
// the cliffs are planks as in the drawings: a is how far along the edge, a.y how far down (0 to 1); the coast (a.y below 0) is a plain sandy edge. On top hangs a lip of grass
const cliff=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;void main(){float x=mod(v.x,34.),w=fwidth(v.x);vec3 c=x>3.&&x<15.?${ink(ROCK[1])}:x>20.&&x<30.?${ink(ROCK[2])}:${ink(ROCK[0])};float l=min(mod(v.x,17.),17.-mod(v.x,17.));c=mix(c,${ink(ROCK[3])},(1.-smoothstep(1.5,1.5+w,l))*.55);c=mix(c,vec3(.043,.247,.235),.28*smoothstep(.62,.7,v.y));c=mix(${ink('#d3e6a0')},c,smoothstep(.09,.11,v.y));gl_FragColor=vec4(v.y<0.?${ink('#b98d54')}:c,1.);}`});
// one square of the relief at step k: the piece of land in it, and its edge from left to right as seen from outside
const cell=(k,a,b)=>{const c=[[a,b],[a+1,b],[a+1,b+1],[a,b+1]].map(([i,j])=>[i*C,j*C,F(k,i,j)]);if(c.every(q=>q[2]<=0))return null;const poly=[],rim=[];for(let i=0;i<4;i++){const p=c[i],q=c[(i+1)%4];if(p[2]>0)poly.push(p);if(p[2]>0!==q[2]>0){const t=p[2]/(p[2]-q[2]),e=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];poly.push(e);rim.push(e)}}
 const edge=[];for(let i=0;i+1<rim.length;i+=2){const[p,q]=[rim[i],rim[i+1]],o=out(k,p);edge.push((q[0]-p[0])*o[1]<(q[1]-p[1])*o[0]?[p,q]:[q,p])}return{c,poly,edge}};
const out=(k,[x,y])=>{const gx=field(k,x+8,y)-field(k,x-8,y),gy=field(k,x,y+8)-field(k,x,y-8),l=Math.hypot(gx,gy)||1;return[-gx/l,-gy/l]};
// how far along its edge every piece starts, so the planks go on without a seam
const id=(k,p)=>k+':'+Math.round(p[0]*2)+','+Math.round(p[1]*2),along=new Map();{const next=new Map(),ends=new Set();for(let k=1;k<4;k++)for(let b=0;b<NY;b++)for(let a=0;a<NX;a++)for(const[p,q]of cell(k,a,b)?.edge||[]){next.set(id(k,p),[id(k,q),Math.hypot(q[0]-p[0],q[1]-p[1])]);ends.add(id(k,q))}
 for(const first of[...[...next.keys()].filter(i=>!ends.has(i)),...next.keys()])for(let i=first,s=0;next.has(i)&&!along.has(i);){along.set(i,s);const[j,l]=next.get(i);s+=l;i=j}}
const squares=[];for(let by=0;by*SIDE<H;by++)for(let bx=0;bx*SIDE<W;bx++){const P=[],U=[],R=[],Q=[],n=SIDE/C,runs=[];
 // flat ground is one long strip and not many small squares, half a step wider on all sides so that no gap shines through
 const strip=(k,b)=>{const q=runs[k];if(!q)return;runs[k]=null;const[x,X,y,Y]=[q[0]*C-.5,q[1]*C+.5,b*C-.5,b*C+C+.5];for(const[u,v]of[[x,y],[X,Y],[X,y],[x,y],[x,Y],[X,Y]]){P.push(u,-v,BASE[k]);U.push(u/W,1-v/H)}};
 for(let b=by*n;b<by*n+n&&b<NY;b++,runs.forEach((_,k)=>strip(k,b-1)))for(let a=bx*n;a<bx*n+n&&a<NX;a++)for(let k=0;k<4;k++){const o=cell(k,a,b);if(!o)break;const{c,poly,edge}=o;if(k<3&&c.every(q=>F(k+1,q[0]/C,q[1]/C)>.02))continue;
  if(c.every(q=>q[2]>0&&!swell(k,q[0],q[1]))){if(runs[k]?.[1]!==a){strip(k,b);runs[k]=[a,a]}runs[k][1]++;continue}
  const z=(x,y)=>BASE[k]+swell(k,x,y),put=([x,y])=>{P.push(x,-y,z(x,y));U.push(x/W,1-y/H)};for(let i=2;i<poly.length;i++){put(poly[0]);put(poly[i]);put(poly[i-1])}
  for(const[p,q]of edge){const s=along.get(id(k,p))||0,l=s+Math.hypot(q[0]-p[0],q[1]-p[1]),left=e=>k?z(...e)-BASE[k-1]-swell(k-1,...e):LOW;const low=k&&Math.max(left(p),left(q))<7;if(low&&left(p)<.5&&left(q)<.5)continue;const f=(e,d)=>{const o=out(k,e);return[e[0]+o[0]*d*4,-(e[1]+o[1]*d*4),z(...e)-d*(left(e)+1)]};for(const[e,d,u]of[[p,0,s],[q,0,l],[q,1,l],[p,0,s],[q,1,l],[p,1,s]]){R.push(...f(e,d));Q.push(u,k?low?0:d:-1)}}}
 if(!P.length)continue;const land=stand(new T.Mesh(geo({position:P,uv:U}),plain));if(R.length)stand(new T.Mesh(geo({position:R,a:Q}),cliff));
 const s=ix.lands[o.n].find(q=>q[0]===bx&&q[1]===by);if(s)squares.push({x:bx*SIDE+ox,y:by*SIDE+oy,part:[W/SIDE,H/SIDE,-bx,1-H/SIDE+by],paint,plain,side:SIDE,at:s[2],n:s[3],land,mat:null,busy:false,seen:0})}

 o.squares=squares;
 // the sea learns where this coast is
const dist=new Float32Array(NX*NY).fill(100);for(let b=0;b<NY;b++)for(let a=0;a<NX;a++){const f=F(0,a,b),g=Math.hypot(F(0,a+1,b)-F(0,a-1,b),F(0,a,b+1)-F(0,a,b-1))/2/C;if(f>=0)dist[b*NX+a]=0;else if([[1,0],[-1,0],[0,1],[0,-1]].some(([x,y])=>F(0,a+x,b+y)>0))dist[b*NX+a]=Math.min(C,-f/(g||1))}
for(const s of[1,-1])for(let n=0;n<NX*NY;n++){const i=s>0?n:NX*NY-1-n,a=i%NX,b=i/NX|0;for(const[x,y]of[[-s,0],[0,-s],[-s,-s],[s,-s]])if(a+x>=0&&a+x<NX&&b+y>=0&&b+y<NY)dist[i]=Math.min(dist[i],dist[i+x+y*NX]+C*Math.hypot(x,y))}
 for(let b=Math.ceil(oy/C);b<Math.min(SY,(oy+H)/C-1);b++)for(let a=Math.ceil(ox/C);a<Math.min(SX,(ox+W)/C-1);a++){const x=a-ox/C,y=b-oy/C,i=x|0,j=y|0,u=x-i,v=y-j,q=j*NX+i,d=(dist[q]*(1-u)+dist[q+1]*u)*(1-v)+(dist[q+NX]*(1-u)+dist[q+NX+1]*u)*v;shore[b*SX+a]=Math.min(shore[b*SX+a],d*2.55)}deep.needsUpdate=true;
 // the roads lie on the ground as two bands, a light rim and the way itself, a round end on both sides. Which of them are there is up to show()
 const road=l=>({l,band(more){if(this[more])return this[more];const P=[],g=(x,y,z)=>[x,-y,Math.max(z-3,high(x,y))+1.6+(more?0:.6)],rows=l.map((p,i)=>{const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=-(b[1]-a[1])/d,v=(b[0]-a[0])/d,h=5.5*K(p[1])-1+(more?2.6:0);return[-1,-.33,.33,1].map(s=>g(p[0]+u*h*s,p[1]+v*h*s,p[2]))});
  for(let i=1;i<rows.length;i++)for(let j=0;j<3;j++){const[a,b,c,d]=[rows[i-1][j],rows[i-1][j+1],rows[i][j+1],rows[i][j]];P.push(...a,...b,...c,...a,...c,...d)}const body=P.length;for(const p of[l[0],l.at(-1)]){const h=5.5*K(p[1])-1+(more?2.6:0),q=t=>g(p[0]+h*Math.cos(t),p[1]+h*Math.sin(t),p[2]);for(let i=0;i<12;i++)P.push(...g(...p),...q(i*Math.PI/6),...q((i+1)*Math.PI/6))}return this[more]={P,body}}});
 o.ways={};w.ways.forEach((e,i)=>{const l=fine(e.pts,9).map(([x,y])=>{let z=high(x,y);for(const b of w.bridges){const d=Math.hypot(b[0]-x,b[1]-y);if(d<33)z=Math.max(z,high(b[0],b[1])+12-9*(d/33)**2)}return[x,y,z]});const m=e.pts[12],n=l.reduce((b,p,k)=>Math.hypot(p[0]-m[0],p[1]-m[1])<Math.hypot(l[b][0]-m[0],l[b][1]-m[1])?k:b,0);o.ways[i]=road(l);o.ways[i+'a']=road(l.slice(0,n+1));o.ways[i+'b']=road(l.slice(n))}); // a and b: from that end to the middle, where a puzzle blocks the road
 // what always stands there
 const S={},still=(...a)=>put(S,o,...a),hub=w.at[LANDS[n].hub];
 for(const[x,y,q,c]of w.t)still('pn'+c,x,y,q,{small:1,a:x});for(const[x,y,q,c]of w.o)still('ok'+c,x,y,q,{small:1,a:x});for(const[x,y,q,v]of w.M)still('mt'+v,x,y,q,{a:x%2?Math.PI:0});
 for(const[x,y,id]of w.A)if(!ASSETS[id].flat||id==='wheat')still(id,x,y,K(y)*.95,{small:1});for(const[x,y]of w.S0)still('stones',x,y);for(const s of[-1,1])still('king',hub[0]+104*s,hub[1]+10);for(const[id,x,y,k]of w.sea)still(id,x,y,k,{z:0});
 // which road each bridge carries
 o.bridges=w.bridges.map(b=>{let m=1e9,i=0;w.ways.forEach((_,k)=>{for(const h of'ab')o.ways[k+h].l.forEach(p=>{const d=Math.hypot(p[0]-b[0],p[1]-b[1]);if(d<m){m=d;i=[k,h]}})});return[i,b]});
 // where a river meets a cliff it falls
 {const P=[],U=[];for(const r of w.rivers){const l=fine(r.p,4),z=l.map(q=>high(...q));for(let i=1;i<l.length;i++){const s=Math.sign(z[i-1]-z[i]);if(Math.abs(z[i-1]-z[i])<20)continue;const[a,b]=s>0?[i-1,i]:[i,i-1],q=7+9*Math.min(1,i/l.length*1.5)+2,dx=l[b][0]-l[a][0],dy=l[b][1]-l[a][1],n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,Z=[[-6,z[a]+1.2],[5,z[a]+1.2],[9,z[a]-8],[13,z[b]+.5]].map(([d,h])=>[l[a][0]+ux*d,l[a][1]+uy*d,h]);
  for(let j=1;j<4;j++){const c=(e,t,v)=>[[e[0]-uy*q*t,-(e[1]+ux*q*t),e[2]],[t>0?q/18:0,v]],m=[c(Z[j-1],-1,-Z[j-1][2]/40),c(Z[j-1],1,-Z[j-1][2]/40),c(Z[j],1,-Z[j][2]/40),c(Z[j],-1,-Z[j][2]/40)];for(const n of[0,1,2,0,2,3]){P.push(...m[n][0]);U.push(...m[n][1])}}
  for(let j=-2;j<3;j++)still('spray',Z[3][0]-uy*q*j*.45,Z[3][1]+ux*q*j*.45,.8+.25*((j+i)%3),{z:z[b]})}}
  if(P.length)stand(new T.Mesh(geo({position:P,uv:U}),flat({map:flow,side:T.DoubleSide})))}
 o.still=hand(S);lands.push(o);got=null;return o}
const stripes=canvas(64,64);{const k=stripes.getContext('2d');k.fillStyle='#4fb3c0';k.fillRect(0,0,64,64);k.fillStyle='#d6f3f5';for(const[x,y,h]of[[6,0,40],[20,24,34],[34,6,44],[50,30,30]])k.fillRect(x,y,7,h)}
const flow=tex(stripes);flow.wrapS=flow.wrapT=T.RepeatWrapping;
const RIM=flat({color:'#c9bf86',side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}),WAY=flat({color:'#efe6b8',side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});
const lay=(o,list)=>list.length?[[RIM,1],[WAY,0]].map(([m,more])=>{const P=list.map(b=>b.band(more).P),a=new Float32Array(P.reduce((s,p)=>s+p.length,0));let n=0;for(const p of P){a.set(p,n);n+=p.length}const e=add(new T.Mesh(geo({position:a}),m));e.position.set(o.x,-o.y,0);return e}):[];
const lift=l=>{for(const e of l){scene.remove(e);e.geometry.dispose()}};
// what is on continent o now. on: the numbers of the roads that are there, things: [model, x, y, size, more]
const show=(o,on,things)=>{on=new Set([...on].map(String));lift(o.roads);o.roads=lay(o,[...on].map(i=>o.ways[i]).filter(Boolean));drop(o.live);for(const m of o.mills)scene.remove(m);o.mills=[];const S={};for(const[[i,h],b]of o.bridges)if(on.has(String(i))||on.has(i+h))put(S,o,'bridge',b[0],b[1],1,{a:-b[2]*Math.PI/180,z:o.high(b[0],b[1])});
 for(const[id,x,y,k,q]of things){put(S,o,id,x,y,k,q);if(id==='mill'){const s=add(new T.Mesh(shape('sails'),solid));s.scale.setScalar(k);s.position.set(o.x+x,-o.y-y-26*k,(q?.z??o.high(x,y)-1.5)+66*k);o.mills.push(s)}}o.live=hand(S);got=null;stir()};
// roads that grow: list of [number, backwards, when it starts in seconds]
const grown=[],grow=(o,list)=>{for(const[i,back,wait]of list){const e=o.ways[i];if(!e)continue;const m=lay(o,[e]);m.forEach((q,k)=>{const p=q.geometry.attributes.position.array,b=e.band(k?0:1).body;if(back){const t=new Float32Array(b);for(let j=0;j<b;j+=9)t.set(p.subarray(b-9-j,b-j),j);p.set(t)}q.geometry.setDrawRange(0,0)});grown.push({m,at:performance.now()+wait*1000,n:e.band(1).body/3})}stir()};

/* where you look: x, y of the world in the middle of the screen, Z: the size, turn: how far the map is turned, in degrees */
const eye={x:0,y:0,Z:NEAR};let turn=0,vw=1,vh=1,aim=null,goal=null,glide=null,back=null,busy=0;const up=V(0,0,0),v3=V(0,0,0);
const stir=(ms=400)=>busy=Math.max(busy,performance.now()+ms); // everything smooth for a while; a map that lies still is drawn less often, to spare the battery
const least=()=>Math.min(vw/WW,vh/WH)*1.02,held=(v,size,half)=>{const e=Math.min(size/2,half*.5+2*Math.max(0,half-size*.35));return Math.max(e,Math.min(size-e,v))};
const place=()=>{eye.Z=Math.max(least(),Math.min(MOST,eye.Z));eye.x=held(eye.x,WW,vw/2/eye.Z);eye.y=held(eye.y,WH+200,vh/2/eye.Z);const b=turn*Math.PI/180,r=vh/2/Math.tan(FOV*Math.PI/360)/eye.Z,s=Math.sin(b),c=Math.cos(b),a=TILT;cam.position.set(eye.x+r*Math.sin(a)*s,-eye.y-r*Math.sin(a)*c,MID+r*Math.cos(a));up.set(-Math.cos(a)*s,Math.cos(a)*c,Math.sin(a));cam.up.copy(up);cam.near=r*.15;cam.far=r*6+3000;cam.lookAt(eye.x,-eye.y,MID);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
const size=()=>{if(!box.clientWidth)return;vw=box.clientWidth;vh=box.clientHeight;gl.setSize(vw,vh,false);cam.aspect=vw/vh;got=null;place();stir()};new ResizeObserver(size).observe(box);
// the spot of the world below a spot of the screen, and the other way round
const at=(X,Y)=>{v3.set(X/vw*2-1,1-Y/vh*2,.5).unproject(cam).sub(cam.position);const k=(MID-cam.position.z)/v3.z;return[cam.position.x+v3.x*k,-(cam.position.y+v3.y*k)]},on=(x,y,z=MID)=>{v3.set(x,-y,z).project(cam);return[(v3.x+1)/2*vw,(1-v3.y)/2*vh]};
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
let making=0;const sharpen=async q=>{q.busy=true;making++;try{const t=await paper(q.paint.slice(q.at,q.at+q.n,'image/webp'));q.mat=earth(t);q.mat.uniforms.part.value.set(...q.part);q.land.material=q.mat;stir(50)}catch{q.dead=true}finally{q.busy=false;making--}},dull=q=>{q.land.material=q.plain;q.mat.uniforms.map.value.dispose();q.mat.dispose();q.mat=null};
const clear=()=>{const l=[at(0,0),at(vw,0),at(0,vh),at(vw,vh)],xs=l.map(q=>q[0]),ys=l.map(q=>q[1]),[a,b,e,f]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)],t=performance.now();let want=null,far=1e9;for(const o of lands)for(const q of o.squares){const S=q.side,m=S*.4;if(eye.Z>=SHARP&&q.x+S>a-m&&q.x<b+m&&q.y+S>e-m&&q.y<f+m){q.seen=t;if(!q.mat&&!q.busy&&!q.dead){const s=Math.hypot(q.x+S/2-eye.x,q.y+S/2-eye.y);if(s<far){far=s;want=q}}}else if(q.mat&&t-q.seen>4000)dull(q)}if(want&&making<2)sharpen(want)};

/* the mist over everything you haven't reached. want: how clear every spot of the world should be, seen: how clear it is already, because it lifts slowly. Without reveal() there is no mist */
const FS=32,FX=Math.ceil(WW/FS),FY=Math.ceil(WH/FS),want=new Uint8Array(FX*FY),seen=new Uint8Array(FX*FY),veil=new T.DataTexture(seen,FX,FY,T.RedFormat);veil.unpackAlignment=1;veil.magFilter=veil.minFilter=T.LinearFilter;
const mist=add(new T.Mesh(new T.PlaneGeometry(WW*9,WH*9),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{ft:time,d:{value:veil},boat:{value:V(-1e5,0,0)}},vertexShader:'varying vec2 p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xy;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`precision highp float;varying vec2 p;uniform sampler2D d;uniform vec3 boat;${NOISE}
float cl(vec2 q){q+=ft*.02;return fn(q)*.55+fn(q*2.1+7.)*.3+fn(q*4.3+3.)*.15;}
void main(){vec2 u=vec2(p.x,-p.y)/vec2(${FX*FS}.,${FY*FS}.);float s=u.x<0.||u.y<0.||u.x>1.||u.y>1.?0.:texture2D(d,u).r;s=max(s,1.-smoothstep(250.,700.,distance(p,boat.xy)));float w=fwidth(p.x);if(s>.95){gl_FragColor=vec4(0.);return;} // most of the screen: no work for a phone
float n=mix(cl(p/190.),cl(p/1400.),smoothstep(3.,9.,w));gl_FragColor=vec4(mix(vec3(.8,.89,.93),vec3(.95,.97,.97),n),(1.-smoothstep(.25,.62,s+(n-.5)*.5*(1.-s)))*(.68+.2*n));}`})));mist.position.set(WW/2,-WH/2,MID);mist.renderOrder=99;mist.visible=false;
// l: [x, y, how far it is clear around there]
let lifting=false;const reveal=l=>{want.fill(0);for(const[x,y,r]of l){const k=Math.ceil(r/FS),a=x/FS|0,b=y/FS|0;for(let Y=Math.max(0,b-k);Y<=Math.min(FY-1,b+k);Y++)for(let X=Math.max(0,a-k);X<=Math.min(FX-1,a+k);X++){const v=Math.min(255,(1-Math.hypot(X-a,Y-b)*FS/r)*434);if(v>want[Y*FX+X])want[Y*FX+X]=v}}
 if(calm||!mist.visible){seen.set(want);veil.needsUpdate=mist.visible=true}else lifting=true;stir()};
const thin=()=>{lifting=false;for(let i=0;i<want.length;i++)if(seen[i]!==want[i]){seen[i]=seen[i]<want[i]?Math.min(want[i],seen[i]+7):want[i];lifting=true}veil.needsUpdate=true};

/* every frame */
let was=0,drew=0,on9=false,told=0,n9=0,slow=0;
const frame=t=>{if(!x.live()){on9=false;return}requestAnimationFrame(frame);const dt=Math.min(.05,(t-was)/1000||0);was=t;const moving=t<busy||lifting||hands.size||aim||goal||glide||grown.length||ship.visible;if(!moving&&t-drew<40){told=0;return}drew=t;time.value=calm?0:t/1000;
 if(aim){const k=Math.log(aim.Z/eye.Z);if(calm||Math.abs(k)<.002){zoom(aim.Z,aim.X,aim.Y);aim=null}else zoom(eye.Z*Math.exp(k*(1-Math.exp(-dt*9))),aim.X,aim.Y)}
 if(goal){const s=1-Math.exp(-dt*4.5);eye.x+=(goal.x-eye.x)*s;eye.y+=(goal.y-eye.y)*s;eye.Z*=(goal.Z/eye.Z)**s;if(Math.hypot(goal.x-eye.x,goal.y-eye.y)<1&&Math.abs(goal.Z/eye.Z-1)<.004)goal=null}
 if(glide&&!hands.size){eye.x+=glide[0]*dt*1000;eye.y+=glide[1]*dt*1000;const k=Math.exp(-dt*3.5);glide=[glide[0]*k,glide[1]*k];if(Math.hypot(...glide)*eye.Z<.01)glide=null}
 place();x.frame(t);gather();flow.offset.y=time.value*.9%1;for(const o of lands)for(const s of o.mills)s.rotation.y=calm?0:t/2600;
 for(let i=grown.length;i--;){const g=grown[i],k=(t-g.at)/500;if(k>1.02){lift(g.m);grown.splice(i,1)}else for(const[j,q]of g.m.entries())q.geometry.setDrawRange(0,Math.max(0,Math.floor(g.n*Math.min(1,k)/18)*18))}
 {const v=(eye.Z-.3)/.35,a=.55*(1-Math.max(0,Math.min(1,v)));air.uniforms.alpha.value=a;for(const q of clouds){q.m.visible=a>.01;q.m.position.set((q.x+time.value*q.v)%(WW+2000)-1000,-q.y,q.z)}}
 if(lifting)thin();clear();gl.render(scene,cam);
 // a phone that can't keep up gets fewer dots
 if(!moving)told=0;else if(!told){told=t;n9=0}else{n9++;if(t-told>1000){slow=n9*1000/(t-told)<40?slow+1:0;told=0;if(slow>2&&DPR>1){DPR=Math.max(1,DPR-.5);slow=0;gl.setPixelRatio(DPR);gl.setSize(vw,vh,false)}}}};
const run=()=>{size();if(!on9){on9=true;was=0;requestAnimationFrame(frame)}};
return{reveal,clearAt:(x,y)=>want[(y/FS|0)*FX+(x/FS|0)]>120,gl,eye,land,show,grow,run,fly,step,on,at,stir,least,lands,most:MOST,turn:()=>turn,north:(d=0)=>{turn=d;place();stir()},
 // roads and ship lanes: dots on the water
 lanes:l=>{const S={};S.dot=l.flatMap(p=>fine(p,31).map(([x,y])=>({x,y,z:2,k:1,a:0,dot:1})));lane=hand(S);got=null},
 // the soft shadow below your piece, and the ship you sail with
 foot:(x,y,z)=>{kid.visible=true;kid.position.set(x,-y,z+.8)},ship:(x,y,a,t)=>{ship.visible=x!==undefined;mist.material.uniforms.boat.value.set(x??-1e5,-(y??0),0);if(ship.visible){ship.position.set(x,-y,Math.sin(t/400)*2);ship.rotation.set(Math.sin(t/700)*.06,0,a);kid.visible=false}}}}
