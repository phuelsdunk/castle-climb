// So that every floor can be seen whole: where each building stands, and how high the mountains are. app.mjs runs it, and tools/test.mjs checks the result with hidden().
// Everything in dots of the map, seen as in the game: something that is h higher covers what lies h * COT further back
import fs from 'fs';import {place} from '../../art/things3.js';import {island,level} from '../../art/ground.js';
const {abs,sqrt,max,min,round,hypot,cos,sin,PI}=Math,TILT=38*PI/180,COT=cos(TILT)/sin(TILT),R=31,GAP=2,TOP=4,FEW=7; // R: half a floor, TOP: how high it is, FEW: that many squares of 6 by 6 may be covered, of about 84
export const ground=(n,w)=>{const b=fs.readFileSync(new URL(`../../land/${n}.relief`,import.meta.url)),buf=b.buffer.slice(b.byteOffset,b.byteOffset+b.length);return L=>island(w,buf,level(w,L))};
// the spots of a building at size 1, fine: also between the corners. The game puts the middle of its depth (zc) on its place
const made=new Map(),spots=(i,line,fine)=>{const k=i+line+fine;if(!made.has(k)){const{p,zc=0}=place(i,line.replace(/^\^[^aw ]/,'^0')),m=new Map,N=fine?3:1;for(let t=0;t<p.length;t+=9)for(let u=0;u<=N;u++)for(let v=0;v<=N-u;v++){const a=u/N,c=v/N,d=1-a-c,[x,y,z]=[0,1,2].map(k=>p[t+k]*a+p[t+3+k]*c+p[t+6+k]*d-(k===2?zc:0));if(y>0)m.set((x/4|0)+','+(y/4|0)+','+(z/4|0),[x,y,z])}made.set(k,[...m.values()])}return made.get(k)};
// how far back a building has to stand for its own floor. up: how much higher than the floor its ground is
const need=(P,s,side,up)=>{const E=R+GAP;let m=-1e9;for(const[a,b,c]of P){const x=a*s+side,y=b*s+up,z=c*s;if(abs(x)<E&&y>TOP)m=max(m,(y<14?z:z-(y-TOP)*COT)+sqrt(E*E-x*x))}return m};
// how many squares of these floors a building covers. ups: as up, for each floor
const covers=(P,s,[X0,Y0],side,back,floors,ups)=>{const c=new Set;for(const[a,b,d]of P){const x=a*s+side+X0,z=d*s-back+Y0;floors.forEach(([fx,fy],n)=>{const y=b*s+ups[n],X=x-fx,Z=z-fy,V=Z-(y-TOP)*COT;if(y>TOP&&(X*X+V*V<R*R||y<14&&X*X+Z*Z<R*R))c.add(n+','+round(X/6)+','+round(V/6))})}return c.size};
const near=(w,ids,i)=>ids.filter(j=>j!==i&&abs(w.at[j][0]-w.at[i][0])<300&&abs(w.at[j][1]-w.at[i][1])<480);
// where the land hides a floor: [part of it, the spots of the land in front]
const behind=(g,[x,y])=>{const h=g.high(x,y)+TOP,hit=[];let all=0;for(let a=-28;a<=28;a+=7)for(let b=-28;b<=28;b+=7)if(a*a+b*b<=800){all++;for(let d=8;d<520;d+=8)if(g.high(x+a,y+b+d)>h+d/COT){hit.push([x+a,y+b+d]);break}}return[hit.length/all,hit]};
// what still hides a floor on an island, in words. fine: every spot, as when the places were set
export function hidden(n,w,L,fine){const g=ground(n,w)(L),ids=Object.keys(w.at).filter(i=>L[i]),out=[];for(const i of ids){const[s,,,line,side,back]=L[i],[x,y]=w.at[i],P=spots(i,line,fine),h=g.high(x+side,y-back)+1.2,all=[i,...near(w,ids,i)];for(const j of all)if(covers(P,s,w.at[i],side,back,[w.at[j]],[h-g.high(...w.at[j])])>=FEW)out.push(`${i} covers the floor of ${j}`);if(behind(g,w.at[i])[0]>.08)out.push(`the land hides the floor of ${i}`)}return out}
const inE=(x,y,cx,cy,a,b)=>((x-cx)/a)**2+((y-cy)/b)**2<1;
// L: the places of island n as app.mjs made them, [size, half width, half depth, line]: they get side and back, and a few get smaller. Mountains in w that hide a floor get lower, and never higher again: node docs/opening-map/app.mjs brings the old ones back
export function clear(n,w,L){const make=ground(n,w),ids=Object.keys(w.at).filter(i=>L[i]),was=Object.fromEntries(ids.map(i=>[i,[...L[i]]])),now=i=>was[i][2]*.8+18;for(const i of ids)L[i].push(0,round(now(i)));
 const set=(i,side,back,k)=>{const[s,a,b,line]=was[i];L[i]=[+(s*k).toFixed(3),round(a*k),round(b*k),line,side,back]};
 // roads, rivers and neighbours it would stand on
 const messy=(i,side,back,k)=>{const[x,y]=w.at[i],X=x+side,Y=y-back,A=was[i][1]*k,B=was[i][2]*k;let c=0;for(const e of w.ways)if(e.pts.some(p=>inE(p[0],p[1],X,Y,A*.75,B*.75)&&hypot(p[0]-x,p[1]-y)>40))c++;for(const v of w.rivers)c+=min(3,v.p.filter(p=>inE(p[0],p[1],X,Y,A*.9,B*.9)).length);for(const j of ids)if(j!==i&&hypot((w.at[j][0]+L[j][4]-X)/(A+L[j][1]),(w.at[j][1]-L[j][5]-Y)/(B+L[j][2]))<.8)c+=3;return c};
 // the ground is made level where a building stands, so after every round the heights are new and everything is looked at again
 for(let r=0;r<8;r++){const g=make(L);let bad=0;for(const i of ids){const at=w.at[i],P=spots(i,was[i][3],true),fl=near(w,ids,i).map(j=>w.at[j]),f=fl.map(q=>g.high(...q)),own=g.high(...at),high=(a,b)=>g.high(at[0]+a,at[1]-b)+1.2,wants=(a,b,k)=>need(P,was[i][0]*k,a,high(a,b)-own),hides=(a,b,k)=>{const h=high(a,b);return covers(P,was[i][0]*k,at,a,b,fl,f.map(v=>h-v))};
   const[s,,,,a0,b0]=L[i],k0=s/was[i][0];if(wants(a0,b0,k0)<=b0+GAP&&hides(a0,b0,k0)<FEW)continue;bad++;const mess=messy(i,0,now(i),1);let best=1e9,to;
   // the smallest change wins: to the side, back or smaller
   for(const k of[1,.92,.85,.78])for(let a=-72;a<=72;a+=6){let b=now(i)*k;for(let t=0;t<3;t++)b=max(b,wants(a,b,k));const cost=abs(a)*.6+b-now(i)*k+(1-k)*150+max(0,messy(i,a,b,k)-mess)*14;for(const more of[0,20,45]){if(cost+more>=best)break;const v=cost+more+max(0,hides(a,b+more,k)-3)*6;if(v<best){best=v;to=[a,round(b+more),k]}}}
   set(i,...to)}
  const g2=make(L),low=new Set;for(const i of ids){const[part,hit]=behind(g2,w.at[i]);if(part>.04)w.peaks.forEach(([x1,y1,x2,y2,,,,A,B],k)=>{const u=x2-x1,v=y2-y1,l=u*u+v*v;if(hit.some(([X,Y])=>{const t=l?max(0,min(1,((X-x1)*u+(Y-y1)*v)/l)):0;return hypot(X-x1-u*t,Y-y1-v*t)<max(A,B)*1.2}))low.add(k)})}
  for(const k of low)for(const q of[5,6])w.peaks[k][q]=+(w.peaks[k][q]*.9).toFixed(1);
  if(!bad&&!low.size)break}
 const left=hidden(n,w,L,true);console.log(`${n}: ${ids.filter(i=>L[i][4]||L[i][5]!==round(now(i))).length} buildings moved, ${ids.filter(i=>L[i][0]<was[i][0]).length} smaller. ${left.join(', ')||'Every floor is clear'}`)}
// node clear.mjs : only looks whether something hides a floor. tools/test.mjs runs it beside its own work, because building all the models takes a while
if(process.argv[1]?.endsWith('clear.mjs')){const J=f=>JSON.parse(fs.readFileSync(new URL('../../'+f,import.meta.url))),L=J('art/places.json'),out=[0,1,2,3].flatMap(n=>hidden(n,J(`land/${n}.json`),L));if(out.length){console.error(out.join('\n')+'\nRun node docs/places-look/app.mjs');process.exit(1)}}
