// A test, not part of the app: the first continent drawn by the graphics chip with three.js, from the same pictures and drawings as the map of the app (README.md in the folder above).
// The land lies flat. Everything on it is a card that always looks at you, so without a tilt it is the picture of today
import * as T from './three.js';
import {DR,SPOT,ASSETS,ground,RIM,near,pine,oak,mount,mist,king,stones} from '../../../land.js';
import {PLACES,LANDS,REGIONS,SPOTS} from '../../../land-data.js';
const $=i=>document.getElementById(i),R='../../../land/',json=f=>fetch(R+f+'.json').then(r=>r.json()),blob=f=>fetch(R+f).then(r=>r.blob()),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const NEAR=.645,MOST=1.6,SHARP=.3,FOV=30,WIDE=.42; // sizes on the screen, as in map.js. SHARP: from where on the sharp squares are there
const say=t=>{$('say').textContent=t;$('say').hidden=!t};
try{
const [w,all,ix,d,small]=await Promise.all([json(0),json('all'),json('tiles'),blob('0.tiles'),blob('0.webp')]);
const K=near(w),me=LANDS[0],hub=String(me.hub),g=ground(0,w,me,REGIONS),W=w.w+2*RIM,H=w.h+2*RIM,DPR=Math.min(3,devicePixelRatio||1);
const gl=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'});gl.outputColorSpace=T.LinearSRGBColorSpace;gl.setPixelRatio(DPR);gl.sortObjects=true; // the colours go through as they are
const scene=new T.Scene(),cam=new T.PerspectiveCamera(FOV,1,1,1e5),flat={transparent:true,depthTest:false,depthWrite:false},time={value:0},close={value:1}; // close: 1 near the land, 0 far above it
const add=(o,order)=>{o.renderOrder=order;scene.add(o);return o};
const tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace='';t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;return t};
const sheet=(x,y,wd,h,mat,order)=>{const m=new T.Mesh(new T.PlaneGeometry(wd,h),mat);m.position.set(x+wd/2,-y-h/2,0);return add(m,order)};
const load=async t=>{const i=new Image();i.src=URL.createObjectURL(new Blob([t],{type:'image/svg+xml'}));await i.decode();URL.revokeObjectURL(i.src);return i};
const canvas=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c};

/* the sea: small waves come and go */
const NOISE=`float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`,VERT='varying vec2 p;void main(){p=position.xy+vec2(modelMatrix[3]);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const OUT=9000;sheet(-OUT,-OUT,W+2*OUT,H+2*OUT,new T.ShaderMaterial({...flat,uniforms:{t:time},vertexShader:VERT,fragmentShader:`precision highp float;varying vec2 p;uniform float t;${NOISE}
void main(){vec2 q=p/vec2(230.,96.);q.x+=mod(floor(q.y),2.)*.5+t*.02;vec2 c=floor(q),f=fract(q);float r=h(mod(c,512.));f-=vec2(.35+.3*r,.5);float x=f.x*230.,y=f.y*96.,a=abs(y-abs(sin(x*.09))*7.),w=fwidth(p.x);
float line=(1.-smoothstep(1.6,1.6+1.5*w,a))*(1.-smoothstep(26.,34.,abs(x)))*max(0.,sin(t*.7+r*40.))*step(.45,r);gl_FragColor=vec4(mix(vec3(.09,.435,.486),vec3(.79,.95,.93),line*.4*(1.-smoothstep(3.,7.,w))),1.);}`}),-10);

/* the land with its roads: a small picture of everything, and sharp squares near the screen */
const roads=new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${g.roads}</svg>`,'image/svg+xml').documentElement;for(const e of roads.querySelectorAll('.lore'))e.remove();
const reach=w.ways.map(e=>e.pts?.reduce(([a,b,c,d],[x,y])=>[Math.min(a,x),Math.min(b,y),Math.max(c,x),Math.max(d,y)],[1e9,1e9,-1e9,-1e9]));
const road=(x,y,wd,h,px)=>{const s=roads.cloneNode(true);s.setAttribute('viewBox',`${x} ${y} ${wd} ${h}`);s.setAttribute('width',Math.round(wd*px));s.setAttribute('height',Math.round(h*px));for(const e of s.querySelectorAll('[data-w]')){const r=reach[e.dataset.w];if(!r||r[2]<x-40||r[0]>x+wd+40||r[3]<y-40||r[1]>y+h+90)e.remove()}return load(new XMLSerializer().serializeToString(s))};
{const i=await createImageBitmap(small),c=canvas(i.width,i.height),k=c.getContext('2d');k.drawImage(i,0,0);k.drawImage(await road(-RIM,-RIM,W,H,i.width/W),0,0,i.width,i.height);sheet(-RIM,-RIM,W,H,new T.MeshBasicMaterial({...flat,map:tex(c)}),-9)}
const SIDE=ix.side,squares=ix.lands[0].filter(q=>q[0]===0).map(([,x,y,at,n])=>({x:x*SIDE-RIM,y:y*SIDE-RIM,at,n,m:null,busy:false,seen:0}));
let making=0;const make=async q=>{q.busy=true;making++;try{const i=await createImageBitmap(d.slice(q.at,q.at+q.n,'image/webp')),c=canvas(i.width,i.height),k=c.getContext('2d');k.drawImage(i,0,0);k.drawImage(await road(q.x,q.y,SIDE,SIDE,i.width/SIDE),0,0,i.width,i.height);i.close();
  q.m=sheet(q.x,q.y,SIDE+.5,SIDE+.5,new T.MeshBasicMaterial({...flat,map:tex(c),opacity:0}),-8)}finally{q.busy=false;making--}};
const drop=q=>{scene.remove(q.m);q.m.geometry.dispose();q.m.material.map.dispose();q.m.material.dispose();q.m=null};

/* the cards. A drawing is made once, its foot stands at 0, 0 */
const box=t=>{const e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.innerHTML=`<g>${t}</g>`;document.body.append(e);const b=e.firstChild.getBBox();e.remove();return[Math.floor(b.x)-4,Math.floor(b.y)-4,Math.ceil(b.width)+8,Math.ceil(b.height)+8]};
const kinds={},trees=/<defs>.*?<\/defs>/s.exec(g.full())[0];
const kind=(id,f,px=3,b)=>kinds[id]??=(async()=>{const t=f(),v=b||box(t),c=canvas(v[2]*px,v[3]*px);c.getContext('2d').drawImage(await load(`<svg xmlns="http://www.w3.org/2000/svg" width="${c.width}" height="${c.height}" viewBox="${v.join(' ')}">${b?trees:''}${t}</svg>`),0,0);return{v,mat:new T.SpriteMaterial({map:tex(c),...flat})}})();
const card=async(id,f,x,y,k=1,o={})=>{const{v,mat}=await kind(id,f,o.px,o.box),s=new T.Sprite(o.own?mat.clone():mat);s.center.set(-v[0]/v[2],1+v[1]/v[3]);s.scale.set(v[2]*k*(o.flip?-1:1),v[3]*k,1);s.position.set(x,-y,o.z||0);return add(s,o.order??y)};
const little=[],mills=[],todo=[];
const bare=DR.mill().replace(/<g>(<g transform="rotate.*?)<\/g><circle/s,'<circle'),sails=/<g>(<g transform="rotate.*?<\/g>)<\/g><circle/s.exec(DR.mill())[1];
for(const[i,[x,y0]]of Object.entries(w.at)){if(i[0]==='J')continue;const stall=i[0]==='S',sea=i===hub,k=K(y0)*(PLACES[i]?.[0]==='volcano'?1:.88),y=y0+(sea?176:-22*K(y0)),X=x+(sea?-130:0),what=stall?'S'+i[2]:PLACES[i][0];
 todo.push(card('disc'+stall,()=>`<ellipse cy="7" rx="18" ry="10" fill="#0b3f3c" opacity=".35"/><ellipse cy="5" rx="15" ry="8.400" fill="${stall?'#5f3f8f':'#8f8a5c'}"/><ellipse rx="15" ry="8.400" fill="${stall?'#c4a6f0':'#f1ebc4'}"/>${stall?'':'<g fill="none" stroke="#ffce4a"><ellipse cy="2" rx="31" ry="18" stroke-width="5"/><ellipse cy="2" rx="43" ry="25" stroke-width="3.500" opacity=".5"/></g>'}`,x,y0,K(y0),{order:y0-1}),
  card(what,()=>what==='mill'?bare:stall?SPOT[i[2]]():DR[what](),X,y,k));
 if(what==='mill')todo.push(card('sails',()=>sails,X,y,k,{order:y+.1}).then(s=>mills.push([s,X,y,k])))}
for(const[x,y,q,c]of w.t)todo.push(card('pn'+c,()=>pine(0,0,1,c),x,y,q,{box:[-20,-62,44,72]}).then(s=>little.push(s)));
for(const[x,y,q,c]of w.o)todo.push(card('ok'+c,()=>oak(0,0,1,c),x,y,q,{box:[-30,-64,64,76]}).then(s=>little.push(s)));
for(const[x,y,q,v]of w.M){todo.push(card('mt'+v,()=>mount(0,0,1,v),x,y,q));if(v)todo.push(card('mist',()=>mist(0,0,64),x,y,1,{order:y+3}))}
for(const[x,y,id]of w.A)if(!ASSETS[id].flat)todo.push(card(id,()=>ASSETS[id].svg(),x,y,K(y)*.95).then(s=>little.push(s)));
for(const[x,y]of w.S0)todo.push(card('stones',()=>stones(0,0),x,y,1,{order:y+14}));
for(const f of[1,-1])todo.push(card('king'+f,()=>king(0,0,f),w.at[hub][0]-104*f,w.at[hub][1]+25,1));
await Promise.all(todo);
const kid=await card('me',()=>`<g transform="translate(-22.500 -41)"><ellipse cx="23" cy="41" rx="17" ry="6" fill="#0b3f3c" opacity=".35"/><g fill="#fffaf0" stroke="#3a2430" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round"><circle cx="22.5" cy="13.500" r="6.500"/><path d="M18.500 19h8c0 7 2 11 6 17h-20c4-6 6-10 6-17z"/><path d="M16.500 18.200h12" stroke-width="3.500"/><rect x="9.500" y="35.500" width="26" height="6" rx="3"/><g stroke="none" fill="#210a18"><circle cx="20" cy="11.200" r="1.300"/><circle cx="25" cy="11.200" r="1.300"/></g><path d="M20.700 13.500q1.800 2.200 3.600 0" fill="none" stroke="#210a18" stroke-width="1.100"/></g></g>`,...w.at[hub],1.34,{px:5});
// a ship goes out from the harbour and comes back
const lane=all.lanes[0].pts.map(([x,y])=>[x-me.at[0],y-me.at[1]]).slice(4,26),ship=await card('sail',()=>DR.ship(),...lane[0],.8,{own:1});

/* clouds high above the land, with their shadows: they pass faster than the ground */
const puff=canvas(256,128);{const k=puff.getContext('2d');for(const[x,y,r]of[[70,76,44],[118,58,54],[170,70,46],[205,84,30],[42,88,26]]){const q=k.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#fff');q.addColorStop(.6,'#fffc');q.addColorStop(1,'#fff0');k.fillStyle=q;k.fillRect(x-r,y-r,2*r,2*r)}}
const puffs=tex(puff),white=new T.SpriteMaterial({map:puffs,...flat}),dark=new T.SpriteMaterial({map:puffs,color:0x0b3f3c,...flat});
const clouds=Array.from({length:12},(_,i)=>{const r=n=>{const x=Math.sin(i*91.7+n*47.3)*1e4;return x-Math.floor(x)},s=new T.Sprite(white),u=new T.Sprite(dark),z=380+200*r(3),k=1+r(4);for(const e of[s,u])e.scale.set(420*k,190*k,1);add(s,2e6);add(u,9e5);return{s,u,x:r(1)*(W+2000)-1000,y:r(2)*(H+600)-300,z,v:14+14*r(5)}});

/* the fog. A map of what is known, with an edge that drifts */
const SOFT=10,veil=canvas(W/SOFT|0,H/SOFT|0),ink=veil.getContext('2d'),mask=new T.CanvasTexture(veil);mask.colorSpace='';
const links={};for(const e of w.ways)if(e.k==='r')for(const[a,b]of[[e.a,e.b],[e.b,e.a]])(links[a]??=[]).push([b,e]);
const trip=(from,to)=>{const was={[from]:null},l=[from];for(const i of l){if(i===to)break;for(const[j,e]of links[i]||[])if(!(j in was)){was[j]=[i,e];l.push(j)}}if(!(to in was))return null;const o=[];for(let i=to;was[i];i=was[i][0])o.unshift([was[i][0],i,was[i][1]]);return o};
const known=new Set(),born=[],punch=(x,y,r)=>{x=(x+RIM)/SOFT;y=(y+RIM)/SOFT;r/=SOFT;if(r<.1)return;const q=ink.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#fff');q.addColorStop(.55,'#fff');q.addColorStop(.8,'#fff8');q.addColorStop(1,'#fff0');ink.fillStyle=q;ink.fillRect(x-r,y-r,2*r,2*r);mask.needsUpdate=true};
const find=(i,now)=>{if(known.has(i)||!w.at[i])return;known.add(i);const[x,y]=w.at[i],l=[[x,y-(i[0]==='J'?0:30),i[0]==='J'?130:200]];if(i===hub)l.push([x-120,y+130,215],...lane.map(q=>[...q,170]));for(const[j,e]of links[i]||[])if(known.has(j))for(const q of e.pts.filter((_,n)=>n%5===0))l.push([...q,115]);if(now)for(const q of l)punch(...q);else born.push({l,t:performance.now()})};
const around=(i,far)=>{const dist={[i]:0},l=[i];for(const a of l)for(const[b,e]of links[a]||[]){const s=dist[a]+Math.hypot(w.at[a][0]-w.at[b][0],w.at[a][1]-w.at[b][1]);if(s<far&&!(b in dist)){dist[b]=s;l.push(b)}}for(const a of l)find(a,1)};
const MILL='86';around(hub,1100);around(MILL,700);
const fog=sheet(-OUT,-OUT,W+2*OUT,H+2*OUT,new T.ShaderMaterial({...flat,uniforms:{t:time,m:{value:mask},s:{value:[W,H]},z:close},vertexShader:VERT,fragmentShader:`precision highp float;varying vec2 p;uniform float t;uniform sampler2D m;uniform vec2 s;uniform float z;${NOISE}
void main(){vec2 q=p/420.;float a=n(q+t*.03)*.6+n(q*2.3-t*.05)*.4;vec2 u=(p+vec2(${RIM}.,${RIM}.*-1.))/s+vec2(0.,1.)+(a-.5)*.022;float k=u.x<0.||u.y<0.||u.x>1.||u.y>1.?0.:texture2D(m,u).a;gl_FragColor=vec4(mix(vec3(.024,.184,.216),vec3(.09,.33,.38),smoothstep(.45,.85,a)*.55*z),(1.-k)*mix(.8,.95,z));}`}),1e6);

/* where you look: x, y of the land in the middle of the screen, Z: the size, tilt in degrees */
const start=w.at[hub],eye={x:start[0],y:start[1]-60,Z:NEAR};let tilt=0,vw=1,vh=1,aim=null,goal=null,glide=null,here=hub,walk=null;const up=new T.Vector3(),v3=new T.Vector3();
const least=()=>Math.min(vw/W,vh/H)*.95,smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const place=()=>{eye.Z=Math.max(least(),Math.min(MOST,eye.Z));eye.x=Math.max(0,Math.min(w.w,eye.x));eye.y=Math.max(0,Math.min(w.h+500,eye.y));const a=tilt*Math.PI/180*smooth(.12,.5,eye.Z),r=vh/2/Math.tan(FOV*Math.PI/360)/eye.Z;cam.position.set(eye.x,-eye.y-r*Math.sin(a),r*Math.cos(a));up.set(0,Math.cos(a),Math.sin(a));cam.up.copy(up);cam.near=r*.05;cam.far=r*8+3000;cam.lookAt(eye.x,-eye.y,0);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
const size=()=>{vw=innerWidth;vh=innerHeight;gl.setSize(vw,vh,false);cam.aspect=vw/vh;place()};addEventListener('resize',size);
// the spot of the land below a spot of the screen, and the other way round
const at=(X,Y)=>{v3.set(X/vw*2-1,1-Y/vh*2,.5).unproject(cam).sub(cam.position);const k=-cam.position.z/v3.z;return[cam.position.x+v3.x*k,-(cam.position.y+v3.y*k)]},on=(x,y)=>{v3.set(x,-y,0).project(cam);return[(v3.x+1)/2*vw,(1-v3.y)/2*vh]};
const zoom=(Z,X,Y)=>{const a=at(X,Y);eye.Z=Z;place();const b=at(X,Y);eye.x+=a[0]-b[0];eye.y+=a[1]-b[1];place()};
const fly=(i)=>{const[x,y]=w.at[i];goal={x,y:y-60,Z:Math.max(eye.Z,NEAR)};aim=glide=null};
$('harbour').onclick=()=>fly(hub);$('mill').onclick=()=>fly(MILL);$('fog').onclick=e=>{fog.visible=!fog.visible;e.target.setAttribute('aria-pressed',!fog.visible)};$('tilt').querySelector('input').oninput=e=>tilt=+e.target.value;
const STEPS=[0,.14,.3,NEAR,1,MOST],step=n=>{const Z=aim?.Z??eye.Z,l=n>0?STEPS.find(z=>z>Z*1.05):STEPS.findLast(z=>z<Z/1.05);if(l!==undefined)aim={Z:Math.max(least(),l),X:vw/2,Y:vh/2};goal=null};$('more').onclick=()=>step(1);$('less').onclick=()=>step(-1);
const go=to=>{const l=trip(walk?walk.l[walk.n][1]:here,to);if(!l||!l.length&&!walk)return;const now=walk?[walk.l[walk.n]]:[];walk={l:[...now,...l],n:0,u:walk?walk.u:0};goal=null;walk.follow=true};
/* fingers, mouse and wheel */
const c=$('c'),hands=new Map();let pinch=null,moved=0,last=0;const two=()=>{const[a,b]=[...hands.values()];return{d:Math.hypot(a.x-b.x,a.y-b.y)||1,X:(a.x+b.x)/2,Y:(a.y+b.y)/2}};
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);hands.set(e.pointerId,{x:e.clientX,y:e.clientY});if(hands.size===1)moved=0;else moved=99;pinch=hands.size===2?two():null;goal=glide=aim=null;if(walk)walk.follow=false};
c.onpointermove=e=>{const h=hands.get(e.pointerId);if(!h)return;const x=h.x,y=h.y;h.x=e.clientX;h.y=e.clientY;if(hands.size===1){moved+=Math.hypot(h.x-x,h.y-y);if(moved<6)return;const a=at(x,y),b=at(h.x,h.y),t=performance.now(),s=Math.max(8,t-last);last=t;eye.x+=a[0]-b[0];eye.y+=a[1]-b[1];glide=[(a[0]-b[0])/s*.6+(glide?.[0]||0)*.4,(a[1]-b[1])/s*.6+(glide?.[1]||0)*.4];place()}
 else if(hands.size===2){const q=two(),a=at(pinch.X,pinch.Y),b=at(q.X,q.Y);eye.x+=a[0]-b[0];eye.y+=a[1]-b[1];place();zoom(eye.Z*q.d/pinch.d,q.X,q.Y);pinch=q}};
const lift=e=>{if(!hands.delete(e.pointerId))return;pinch=null;if(hands.size)return glide=null;if(performance.now()-last>60)glide=null;if(e.type==='pointerup'&&moved<6)tap(e.clientX,e.clientY)};c.onpointerup=lift;c.onpointercancel=lift;
c.addEventListener('wheel',e=>{e.preventDefault();goal=null;aim={Z:(aim?.Z??eye.Z)*Math.exp(-Math.max(-80,Math.min(80,e.deltaY*(e.deltaMode?20:1)))*(e.ctrlKey?.012:.003)),X:e.clientX,Y:e.clientY}},{passive:false});
const tap=(X,Y)=>{if(eye.Z<WIDE){aim={Z:NEAR,X,Y};return}let best=null,b=1e9;for(const i in w.at){if(i[0]==='J'||fog.visible&&!known.has(i))continue;const[x,y]=w.at[i],k=eye.Z*K(y),[a,q]=on(x,y),s=Math.max(0,Math.abs(a-X)-50*k)+Math.max(0,Y-q-22*k,q-115*k-Y);if(s<b){b=s;best=i}}if(b<14)go(best)};

/* the names stay letters of the page: always sharp */
const names=Object.entries(w.at).filter(([i])=>i[0]!=='J'&&i[0]!=='T').map(([i,[x,y]])=>({i,x,y:y+(i===hub?-120:16*K(y)+6),t:i[0]==='S'?SPOTS[i[2]][1]:PLACES[i][1]})),lands=w.lands.map(([r])=>{const ids=Object.keys(w.in).filter(i=>w.in[i]===r&&w.at[i]),l=ids.map(i=>w.at[i]);return{land:1,l:ids,t:REGIONS[r].name,x:l.reduce((a,q)=>a+q[0],0)/l.length,y:l.reduce((a,q)=>a+q[1],0)/l.length}});
const label=()=>{const close=eye.Z>=WIDE;for(const n of[...names,...lands]){const[X,Y]=on(n.x,n.y),v=!!n.land!==close&&(!fog.visible||(n.land?n.l.some(i=>known.has(i)):known.has(n.i)))&&X>-70&&X<vw+70&&Y>-30&&Y<vh+10;if(v){if(!n.e){n.e=document.createElement('b');n.e.textContent=n.t;if(n.land)n.e.className='land';$('names').append(n.e)}n.e.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`}else if(n.e){n.e.remove();n.e=null}}};
// which squares are needed
const near4=()=>{const l=[at(0,0),at(vw,0),at(0,vh),at(vw,vh)],a=Math.min(...l.map(q=>q[0])),b=Math.max(...l.map(q=>q[0])),e=Math.min(...l.map(q=>q[1])),f=Math.max(...l.map(q=>q[1])),t=performance.now(),m=SIDE*.4;let want=null,far=1e9;for(const q of squares){const v=eye.Z>=SHARP&&q.x+SIDE>a-m&&q.x<b+m&&q.y+SIDE>e-m&&q.y<f+m;if(v){q.seen=t;if(!q.m&&!q.busy){const s=Math.hypot(q.x+SIDE/2-eye.x,q.y+SIDE/2-eye.y);if(s<far){far=s;want=q}}}else if(q.m&&t-q.seen>4000)drop(q);if(q.m){q.m.visible=v;if(q.m.material.opacity<1)q.m.material.opacity=Math.min(1,q.m.material.opacity+.12)}}if(want&&making<2)make(want)};

/* every frame */
let was=0,shots=[],told=0,slow=0,dots=DPR;const cue=(x,y,dx=0,dy=0,k=1,s)=>s.position.set(x+dx*k,-y+dy*k*up.y,dy*k*up.z); // dy: above the ground on the screen
const frame=t=>{requestAnimationFrame(frame);const dt=Math.min(.05,(t-was)/1000||0);if(was)shots.push(t-was);was=t;time.value=calm?0:t/1000;const ease=1-Math.exp(-dt*9);
 if(aim){const k=Math.log(aim.Z/eye.Z);if(Math.abs(k)<.002){zoom(aim.Z,aim.X,aim.Y);aim=null}else zoom(eye.Z*Math.exp(k*ease),aim.X,aim.Y)}
 if(goal){const s=1-Math.exp(-dt*4);eye.x+=(goal.x-eye.x)*s;eye.y+=(goal.y-eye.y)*s;eye.Z*=(goal.Z/eye.Z)**s;if(Math.hypot(goal.x-eye.x,goal.y-eye.y)<1)goal=null}
 if(glide&&!hands.size){eye.x+=glide[0]*dt*1000;eye.y+=glide[1]*dt*1000;const k=Math.exp(-dt*3.5);glide=[glide[0]*k,glide[1]*k];if(Math.hypot(...glide)*eye.Z<.01)glide=null}
 let[x,y]=w.at[here],hop=Math.abs(Math.sin(t/520))*(calm?0:5);
 if(walk){const[a,b,e]=walk.l[walk.n],p=e.a===a?e.pts:[...e.pts].reverse(),long=p.reduce((s,q,i)=>i?s+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0)||1;walk.u=Math.min(1,walk.u+dt*300/long);const f=walk.u*(p.length-1),i=Math.min(p.length-2,f|0),r=f-i;x=p[i][0]+(p[i+1][0]-p[i][0])*r;y=p[i][1]+(p[i+1][1]-p[i][1])*r;hop=Math.abs(Math.sin(t/110))*12;
  if(walk.follow){eye.x+=(x-eye.x)*(1-Math.exp(-dt*3));eye.y+=(y-40-eye.y)*(1-Math.exp(-dt*3))}if(walk.u>=1){here=b;find(b);for(const[j]of links[b]||[])find(j);walk.u=0;if(++walk.n>=walk.l.length)walk=null}}
 place();cue(x,y,0,hop-4,1,kid);kid.renderOrder=y+6;
 for(const[s,X,Y,k]of mills){cue(X,Y,2,56,k,s);s.material.rotation=calm?0:-t/2600}
 {const f=calm?0:(t/2600)%(2*lane.length-2),q=f<lane.length-1?f:2*lane.length-2-f,i=Math.min(lane.length-2,q|0),r=q-i,X=lane[i][0]+(lane[i+1][0]-lane[i][0])*r,Y=lane[i][1]+(lane[i+1][1]-lane[i][1])*r;cue(X,Y,0,Math.sin(t/400)*2,1,ship);ship.renderOrder=Y;ship.material.rotation=calm?0:Math.sin(t/700)*.04}
 close.value=smooth(.12,.4,eye.Z);const thin=.42*(1-smooth(.75,1.3,eye.Z));white.opacity=thin;dark.opacity=thin*.28;for(const q of clouds){const X=(q.x+time.value*q.v)%(W+2000)-1000;q.s.position.set(X,-q.y,q.z);q.u.position.set(X+120,-q.y-170,0)}
 for(const s of little)s.visible=eye.Z>.17;
 if(born.length){for(const b of born)for(const[x,y,r]of b.l)punch(x,y,r*Math.min(1,(t-b.t)/700));while(born.length&&t-born[0].t>750)born.shift()}
 near4();label();gl.render(scene,cam);
 if(t-told>1000){const l=shots.sort((a,b)=>a-b);if(told&&l.length)$('fps').textContent=`${Math.round(l.length*1000/(t-told))} frames a second, slowest ${Math.round(l.at(-1))} ms, sharpness ${dots}`;
  // a phone that can't keep up gets fewer dots
  slow=told&&l.length*1000/(t-told)<40?slow+1:0;if(slow===3&&dots>1){dots=Math.max(1,dots-.5);slow=0;gl.setPixelRatio(dots);gl.setSize(vw,vh,false)}shots=[];told=t}};
size();window.MAP={eye,w,gl,squares,go,on,here:()=>here,known};say('');requestAnimationFrame(frame);
c.addEventListener('webglcontextlost',e=>{e.preventDefault();say('The graphics chip stopped the map. Reload the page.')});
}catch(e){console.error(e);say('The map didn\'t load. This test needs a browser with WebGL 2.')}
