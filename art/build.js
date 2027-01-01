// Builds the models of the places and things, away from the page so that the map stays smooth. In: {id, key, line} a place or {id, part: [name, colour]} a thing, full: with everything small. Out: the corners as short numbers, the biggest shapes first
import {place,part,T} from './things3.js';import {smoke,cyl,rod,rep,flag,at,box} from './kit3.js';
T.puff=()=>smoke(0,-8); // what comes out of a volcano
// what the game puts on the map. plate: the stop in front of a place, its colour says how it stands. glow: strokes around one that is still to do. won: the flag. dock: the pier of a harbour with its landing stage. dash: a stroke of a ship lane
T.plate=(a,b)=>{cyl(0,10,0,45,18,b,{nohatch:1});cyl(0,-8,0,34,2.5,a,{nohatch:1,flat:1})};
T.glow=()=>rep(14,i=>{const t=(i+.5)*Math.PI/7,c=Math.cos(t),d=Math.sin(t);rod([[c*57,-3,d*57],[c*(i%2?66:73),-3,d*(i%2?66:73)]],5,'y',{flat:1,w:1.2})});
T.won=a=>{rod('M0 4 V-58',4,'q');at(0,-54,0,{s:2},()=>flag(0,0,0,14,a))};
T.dock=()=>{for(const z of[50,120,190,260,330])for(const x of[-26,26])rod(`M${x} 70 V-14`,7,'q',{z});box(0,0,170,58,8,330,'n',{tex:'plank'});box(0,1,352,128,9,74,'n',{tex:'plank'});for(const x of[-58,58])rod(`M${x} 70 V-22`,8,'q',{z:382})};
T.dash=()=>rod([[-15,0,0],[15,0,0]],5,'q',{n:1,flat:1});

const MOST=4200;
// far: how many corners the very biggest shapes have, for the smallest pictures. full: all of it. Otherwise only the big shapes, for seeing it from far away
function pack(b,full){const n=b.p.length/3,shapes=[];for(let i=0,s=0;i<=n;i++)if(i===n||i&&b.o[i*4]!==b.o[i*4-4]){const a=s*3;shapes.push([s,i,Math.max(Math.min(b.h[a],b.h[a+1]),Math.min(b.h[a],b.h[a+2]),Math.min(b.h[a+1],b.h[a+2]))]);s=i}
 if(!full)shapes.sort((p,q)=>q[2]-p[2]);const seen=new Map,at=[],I=[];let t=0,far=0;
 for(const[s,e,size]of shapes){if(!full&&size<3.2)break;if(!full&&t+(e-s)/3>MOST)continue;t+=(e-s)/3;if(size>=7&&t<700||!far)far=t;for(let i=s;i<e;i++){const k=b.p[i*3].toFixed(1)+','+b.p[i*3+1].toFixed(1)+','+b.p[i*3+2].toFixed(1)+','+(b.n[i*3]*9|0)+','+(b.n[i*3+1]*9|0)+','+(b.n[i*3+2]*9|0)+','+b.o[i*4]+','+b.u[i*2].toFixed(1)+','+b.u[i*2+1].toFixed(1)+','+b.c[i*3];let j=seen.get(k);if(j===undefined){j=at.length;seen.set(k,j);at.push(i)}I.push(j)}}
 const m=at.length,g={position:new Int16Array(m*4),normal:new Int8Array(m*4),col:new Uint8Array(m*4),tuv:new Int16Array(m*2),mid:new Int16Array(m*4),half3:new Int16Array(m*4),opt:new Float32Array(m*4),index:m>65535?new Uint32Array(I):new Uint16Array(I)};
 at.forEach((i,j)=>{for(let k=0;k<3;k++){g.position[j*4+k]=b.p[i*3+k]*32;g.normal[j*4+k]=b.n[i*3+k]*127;g.col[j*4+k]=b.c[i*3+k]*255;g.mid[j*4+k]=b.m[i*3+k]*32;g.half3[j*4+k]=Math.max(1,b.h[i*3+k]*32)}g.tuv[j*2]=b.u[i*2]*16;g.tuv[j*2+1]=b.u[i*2+1]*16;for(let k=0;k<4;k++)g.opt[j*4+k]=b.o[i*4+k]});g.far=far*3;return g}
export const build=q=>{const b=q.part?part(...q.part):place(q.key,q.line.replace(/^\^[^aw ]/,'^0')),out=q.both?[pack(b,0),pack(b,1)]:[pack(b,q.full)];return{id:q.id,full:q.full,zc:b.zc||0,g:out}};
if(!globalThis.document)onmessage=({data:q})=>{const d=build(q);postMessage(d,d.g.flatMap(g=>Object.values(g).filter(a=>a.buffer).map(a=>a.buffer)))};
