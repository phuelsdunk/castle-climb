// Does anything pass through anything else? node check.mjs: every picture of every loop, corner by corner. It names the second, the two things and how many triangles cross
import * as K from '../../../art/kit3.js';import {T,place} from '../../../art/things3.js';import motion from './motion.js';
const {SHOW,noting}=motion(K,T),FPS=12,only=process.argv[2];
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
process.exitCode=bad?1:0;
