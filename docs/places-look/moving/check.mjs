// Does anything pass through anything else? node check.mjs: every picture of every loop, corner by corner. It names the second, the two things and how many triangles cross
import * as K from '../../../art/kit3.js';import {T,place} from '../../../art/things3.js';import motion from './motion.js';
// the samples bring mills of their own: not for the map
const FPS=12,only=process.argv[2],{SHOW,noting}=only==='map'?{SHOW:[]}:motion(K,T);
// one edge through one triangle
const cut=(p,i,q,j)=>{const P=k=>[p[i+k*3],p[i+k*3+1],p[i+k*3+2]],Q=k=>[q[j+k*3],q[j+k*3+1],q[j+k*3+2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const hit=(A,a,b,c)=>{for(let k=0;k<3;k++){const o=A[k],r=sub(A[(k+1)%3],o),e=sub(b,a),f=sub(c,a),h=x(r,f),t=d(e,h);if(Math.abs(t)<1e-9)continue;const s=sub(o,a),u=d(s,h)/t;if(u<0||u>1)continue;const g=x(s,e),v=d(r,g)/t;if(v<0||u+v>1)continue;const w=d(f,g)/t;if(w>=0&&w<=1)return true}return false},A=[P(0),P(1),P(2)],B=[Q(0),Q(1),Q(2)];return hit(A,...B)||hit(B,...A)};
const boxes=(p,a,b)=>{const r=[];for(let i=a*3;i<b*3;i+=9){const o=[i];for(let k=0;k<3;k++)o.push(Math.min(p[i+k],p[i+3+k],p[i+6+k]),Math.max(p[i+k],p[i+3+k],p[i+6+k]));r.push(o)}return r},meet=(a,b)=>a[1]<=b[2]&&b[1]<=a[2]&&a[3]<=b[4]&&b[3]<=a[4]&&a[5]<=b[6]&&b[5]<=a[6],round=l=>l.reduce((m,o)=>m.map((v,k)=>k===0?0:k%2?Math.min(v,o[k]):Math.max(v,o[k])),[0,1e9,-1e9,1e9,-1e9,1e9,-1e9]);
const crossing=(p,l,q,m)=>{const R=round(l),S=round(m);if(!meet(R,S))return 0;l=l.filter(a=>meet(a,S));m=m.filter(a=>meet(a,R));let c=0;for(const a of l)for(const b of m)if(meet(a,b)&&cut(p,a[0],q,b[0]))c++;return c};
// what may touch: a hand holds its sword, an arm its body, and people go through doors (left out there: near)
const fine=(a,b)=>{const[x,i]=a.split(' '),[y,j]=b.split(' ');return x===y&&x.length===1&&[i,j].includes('arm')&&!([i,j].includes('shield'))};
const DOORS=[[-76.3,-38.3],[10,-39.2]];let bad=0;
for(const q of SHOW){if(only&&!q.name.includes(only))continue;const still=place(q.name,q.line),sb=boxes(still.p,0,still.p.length/3),found=new Map;
 for(let i=0;i<q.sec*FPS;i++){K.begin();const m=noting(()=>{for(const[k,s,f]of q.move){const w=still.parts[k],at=w?[w.x,-w.y,w.z]:[0,0,k===-2?still.zc:0];K.at(...at,{s},()=>f(i/FPS))}}),p=K.end().p,g=m.map(([name,a,b])=>({name,l:boxes(p,a,b)}));
  const note=(a,b,c)=>{if(c){const k=a+' / '+b;if(!found.has(k))found.set(k,[]);found.get(k).push((i/FPS).toFixed(2)+'s×'+c)}};
  g.forEach((a,x)=>{g.slice(x+1).forEach(b=>{if(!fine(a.name,b.name))note(a.name,b.name,crossing(p,a.l,p,b.l))});
   // feet may touch the ground
   const l=a.l.filter(o=>o[3]>(/duck|wheel/.test(a.name)?4:/^[AB]|squire/.test(a.name)?5:1.9)),R=round(l),near=DOORS.some(([x,z])=>/maid|guard/.test(a.name)&&Math.hypot((R[1]+R[2])/2-x,(R[5]+R[6])/2-z)<11);if(!near){const c=crossing(p,l,still.p,sb);if(c)note(a.name,'the place',c+'@'+[R[1],R[3],R[5]].map(Math.round))}})}
 console.log(q.name+':',found.size?'':'nothing crosses in '+q.sec*FPS+' pictures');for(const[k,l]of found){bad++;console.log('  ',k,l.length,'pictures:',l.slice(0,14).join(' '))}}
// node check.mjs map: the same for what turns on the map itself (K.turning), all the way round
if(only==='map')for(const[key,[,,,line]]of Object.entries(JSON.parse((await import('node:fs')).readFileSync(new URL('../../../art/places.json',import.meta.url))))){if(!/mill@/.test(line))continue;const b=place(key,line.replace(/^\^[^aw ]/,'^0')),found=new Map,still=[];let from=0;for(const t of[...b.turns].sort((x,y)=>x.s-y.s)){still.push(...boxes(b.p,from,t.s));from=t.e}still.push(...boxes(b.p,from,b.p.length/3));
 const turned=(t,a)=>{const c=b.m.slice(t.e*3-3,t.e*3),[x,y,z]=t.axis,C=Math.cos(a),S=Math.sin(a),p=b.p.slice(t.s*3,t.e*3);for(let i=0;i<p.length;i+=3){const u=p[i]-c[0],v=p[i+1]-c[1],w=p[i+2]-c[2],d=(u*x+v*y+w*z)*(1-C);p[i]=c[0]+u*C+(y*w-z*v)*S+x*d;p[i+1]=c[1]+v*C+(z*u-x*w)*S+y*d;p[i+2]=c[2]+w*C+(x*v-y*u)*S+z*d}return p};
 for(let i=0;i<30;i++){const l=b.turns.map(t=>{const p=turned(t,-Math.sign(t.speed)*i/30*Math.PI/2);return{p,l:boxes(p,0,p.length/3)}});l.forEach((a,x)=>{const c=crossing(a.p,a.l.filter(o=>o[3]>3),b.p,still);if(c&&process.env.WHAT)for(const o of still)if(crossing(a.p,a.l,b.p,[o]))console.log(key,i,'at',o.slice(1).map(Math.round).join(' '),'sail',round(a.l).map(Math.round).join(' '));if(c)found.set('part '+x+' / place',(found.get('part '+x+' / place')||0)+1);l.slice(x+1).forEach((d,y)=>{if(crossing(a.p,a.l,d.p,d.l))found.set('part '+x+' / part '+(x+y+1),1)})})}
 console.log(key,found.size?[...found].join('; '):'fine');bad+=found.size}
process.exitCode=bad?1:0;
