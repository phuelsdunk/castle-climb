// Builds the models of the places and things, away from the page so that the map stays smooth. In: {id, key, line} a place, {id, part: [name, colour]} a thing or {id, person} somebody, full: with everything small. Out: the corners as short numbers, the biggest shapes first
import {place,part,T} from './things3.js';import {smoke,cyl,rod,at,box,ext} from './kit3.js';import {tiles} from './floors.js';import {person} from './people3.js';
T.puff=()=>smoke(0,-8); // what comes out of a volcano
// what the game puts on the map. floor: the stop in front of a place, which says how far you are (floors.js). plate: a stop without a level. dock: the pier of a harbour with its landing stage. queenship: the ship of the Queen's Harbour. dash: a stroke of a ship lane
T.plate=(a,b)=>{cyl(0,10,0,45,18,b,{nohatch:1});cyl(0,-8,0,34,2.5,a,{nohatch:1,flat:1})};
const lay=(q,c,y,h,o)=>at(0,y,0,{rx:90},()=>ext(q,c,h,o));
T.floor=k=>{const f=tiles(+k);lay(f.out,f.side,2,16,{w:1.9});lay(f.out,f.rim,-6.6,1.2,{w:1.9,nohatch:1});lay(f.inn,f.ground,-7.3,1,{w:f.gw||1.2,flat:1});for(const[q,c,w,h]of f.t)lay(q,c,-7.6-h*.5,1,{flat:1,...(w?{w}:{n:1})})};
T.dock=()=>{for(const z of[50,120,190,260,330])for(const x of[-26,26])rod(`M${x} 70 V-14`,7,'q',{z});box(0,0,170,58,8,330,'n',{tex:'plank'});box(0,1,352,128,9,74,'n',{tex:'plank'});for(const x of[-58,58])rod(`M${x} 70 V-22`,8,'q',{z:382});for(const[n,x,z,s]of[['lantern',-50,330,.6],['barrel',50,328,.5],['chest',47,366,.36]])at(x,-8,z,{s},()=>T[n](undefined,undefined,{}))};
T.queenship=(a,b)=>T.ship(a,b,{queen:1});
T.dash=()=>rod([[-15,0,0],[15,0,0]],5,'q',{n:1,flat:1});

const MOST=4200;
// far: how many corners the very biggest shapes have, for the smallest pictures. full: all of it. Otherwise only the big shapes, for seeing it from far away
// what turns (K.turning) is packed by itself: only says which corners belong to it
function pack(b,full,only=i=>!b.turns.some(t=>i>=t.s&&i<t.e)){const n=b.p.length/3,shapes=[];for(let i=0,s=0;i<=n;i++)if(i===n||i&&b.o[i*4]!==b.o[i*4-4]){const a=s*3;if(only(s))shapes.push([s,i,Math.max(Math.min(b.h[a],b.h[a+1]),Math.min(b.h[a],b.h[a+2]),Math.min(b.h[a+1],b.h[a+2]))]);s=i}
 if(!full)shapes.sort((p,q)=>q[2]-p[2]);const seen=new Map,at=[],I=[];let t=0,far=0;
 for(const[s,e,size]of shapes){if(!full&&size<3.2)break;if(!full&&t+(e-s)/3>MOST)continue;t+=(e-s)/3;if(size>=7&&t<700||!far)far=t;for(let i=s;i<e;i++){const k=b.p[i*3].toFixed(1)+','+b.p[i*3+1].toFixed(1)+','+b.p[i*3+2].toFixed(1)+','+(b.n[i*3]*9|0)+','+(b.n[i*3+1]*9|0)+','+(b.n[i*3+2]*9|0)+','+b.o[i*4]+','+b.u[i*2].toFixed(1)+','+b.u[i*2+1].toFixed(1)+','+b.c[i*3];let j=seen.get(k);if(j===undefined){j=at.length;seen.set(k,j);at.push(i)}I.push(j)}}
 const m=at.length,g={position:new Int16Array(m*4),normal:new Int8Array(m*4),col:new Uint8Array(m*4),tuv:new Int16Array(m*2),mid:new Int16Array(m*4),half3:new Int16Array(m*4),opt:new Float32Array(m*4),index:m>65535?new Uint32Array(I):new Uint16Array(I)};
 at.forEach((i,j)=>{for(let k=0;k<3;k++){g.position[j*4+k]=b.p[i*3+k]*32;g.normal[j*4+k]=b.n[i*3+k]*127;g.col[j*4+k]=b.c[i*3+k]*255;g.mid[j*4+k]=b.m[i*3+k]*32;g.half3[j*4+k]=Math.max(1,b.h[i*3+k]*32)}g.tuv[j*2]=b.u[i*2]*16;g.tuv[j*2+1]=b.u[i*2+1]*16;for(let k=0;k<4;k++)g.opt[j*4+k]=b.o[i*4+k]});g.far=far*3;return g}
export const build=q=>{const b=q.person?person(q.person):q.part?part(...q.part):place(q.key,q.line.replace(/^\^[^aw ]/,'^0')),out=q.both?[pack(b,0),pack(b,1)]:[pack(b,q.full)];
 // at: the middle of the last shape, which is the axle. r: how far it reaches around that
 const turns=q.part?[]:b.turns.map(t=>{const at=b.m.slice(t.e*3-3,t.e*3);let r=0;for(let i=t.s*3;i<t.e*3;i+=3)r=Math.max(r,Math.hypot(b.p[i]-at[0],b.p[i+1]-at[1],b.p[i+2]-at[2]));return{g:pack(b,q.full,i=>i>=t.s&&i<t.e),at,r,axis:t.axis,speed:t.speed}});
 return{id:q.id,full:q.full,zc:b.zc||0,g:out,turns}};
if(!globalThis.document)onmessage=({data:q})=>{const d=build(q);postMessage(d,[...d.g,...d.turns.map(t=>t.g)].flatMap(g=>Object.values(g).filter(a=>a.buffer).map(a=>a.buffer)))};
