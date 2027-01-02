// So that every floor can be seen whole: where each building stands, and how high the mountains are. app.mjs runs it, and tools/test.mjs checks the result with hidden().
// Everything in dots of the map, seen as in the game: something that is h higher covers what lies h * COT further back
import fs from 'fs';import {place,parse} from '../../art/things3.js';import {island,level,wide} from '../../art/ground.js';
const {abs,sqrt,max,min,round,hypot,cos,sin,PI}=Math,TILT=38*PI/180,COT=cos(TILT)/sin(TILT),R=31,GAP=2,TOP=4,FEW=7; // R: half a floor, TOP: how high it is, FEW: that many squares of 6 by 6 may be covered, of about 84
export const ground=(n,w)=>{const b=fs.readFileSync(new URL(`../../land/${n}.relief`,import.meta.url)),buf=b.buffer.slice(b.byteOffset,b.byteOffset+b.length);return L=>island(w,buf,level(w,L))};
// the spots of a building at size 1, fine: also between the corners. The game puts the middle of its depth (zc) on its place
const made=new Map(),spots=(i,line,fine)=>{const k=i+line+fine;if(!made.has(k)){const{p,zc=0}=place(i,line.replace(/^\^[^aw ]/,'^0')),m=new Map,N=fine?3:1;for(let t=0;t<p.length;t+=9)for(let u=0;u<=N;u++)for(let v=0;v<=N-u;v++){const a=u/N,c=v/N,d=1-a-c,[x,y,z]=[0,1,2].map(k=>p[t+k]*a+p[t+3+k]*c+p[t+6+k]*d-(k===2?zc:0));if(y>0)m.set((x/4|0)+','+(y/4|0)+','+(z/4|0),[x,y,z])}made.set(k,[...m.values()])}return made.get(k)};
// how far back a building has to stand for its own floor. up: how much higher than the floor its ground is
const need=(P,s,side,up)=>{const E=R+GAP;let m=-1e9;for(const[a,b,c]of P){const x=a*s+side,y=b*s+up,z=c*s;if(abs(x)<E&&y>TOP)m=max(m,(y<14?z:z-(y-TOP)*COT)+sqrt(E*E-x*x))}return m};
// how many squares of these floors a building covers. ups: as up, for each floor
const covers=(P,s,[X0,Y0],side,back,floors,ups)=>{const c=new Set;for(const[a,b,d]of P){const x=a*s+side+X0,z=d*s-back+Y0;floors.forEach(([fx,fy],n)=>{const y=b*s+ups[n],X=x-fx,Z=z-fy,V=Z-(y-TOP)*COT;if(y>TOP&&(X*X+V*V<R*R||y<14&&X*X+Z*Z<R*R))c.add(n+','+round(X/6)+','+round(V/6))})}return c.size};
// where the parts of a building touch the ground, at size 1: [is it meant to stand in water, its spots]
const WET=/^(pier|ship|boat|gulls|whale|heron|reeds)$/,stood=new Map(),feet=(i,line)=>{const k=i+line;if(!stood.has(k)){const b=place(i,line),l=parse(i,line).list;stood.set(k,b.parts.map((p,n)=>{const m=new Map;if(!p.y)for(const[x,y,z]of p.sk)if(y<6){const X=x+p.x,Z=z+p.z-(b.zc||0);m.set((X/7|0)+','+(Z/7|0),[X,Z])}return[WET.test(l[n].n),[...m.values()],l[n].n]}).filter(p=>p[1].length))}return stood.get(k)};
// who a place is about: where its people stand, at size 1 [x, z, half the width]. Nothing may hide them either
const CREW=/^(keeper|duel|lists|mermaid|dragonhead|sleeper|lady)$/,crew=(i,line)=>{const f=feet(i,line).filter(p=>CREW.test(p[2])).flatMap(p=>p[1]);if(!f.length)return;const X=f.map(p=>p[0]),Z=f.map(p=>p[1]),a=min(...X),b=max(...X);return[(a+b)/2,(min(...Z)+max(...Z))/2,min(60,(b-a)/2)]};
// where the land hides them or stands above their feet: [part of them, the spots of the land in front]. X, Y: where the building stands
const veiled=(g,c,s,X,Y)=>{if(!c)return[0,[]];const h=g.high(X,Y)+1.2,hit=[];for(const u of[-1,0,1])for(const up of[12,36]){const x=X+(c[0]+u*c[2])*s,y=Y+c[1]*s;for(let d=0;d<400;d+=8)if(g.high(x,y+d)>h+(d?up*s+d/COT:2)){hit.push([x,y+d]);break}}return[hit.length/6,hit]};
// where a mountain stands on a tenth or more of something that belongs to the place, or at all on its people and their sand: the spots there
const buried=(g,f,s,X,Y)=>{const h=g.high(X,Y);return f.flatMap(([,l,n])=>{const crew=CREW.test(n),hit=l.map(([x,y])=>[X+x*s,Y+y*s]).filter(([x,y])=>g.rock(x,y)[0]&&g.high(x,y)>h+(crew?2:10));return hit.length>l.length/(crew?50:10)?hit:[]})};
// what lies on the ground, in squares of 8 dots: 1 water, 2 road
const M=8,soil=(w,F)=>{const W=Math.ceil(w.w/M),H=Math.ceil(w.h/M),m=new Uint8Array(W*H),dot=(x,y,r,v)=>{for(let j=Math.floor((y-r)/M);j<=(y+r)/M;j++)for(let i=Math.floor((x-r)/M);i<=(x+r)/M;i++)if(i>=0&&j>=0&&i<W&&j<H&&hypot((i+.5)*M-x,(j+.5)*M-y)<=r)m[j*W+i]|=v};
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(F((i+.5)*M,(j+.5)*M)<=3)m[j*W+i]=1;
 const line=(p,r,v)=>p.forEach(([x,y],k)=>{const[a,b]=p[k+1]||[x,y],n=Math.ceil(hypot(a-x,b-y)/M)||1;for(let t=0;t<n;t++)dot(x+(a-x)*t/n,y+(b-y)*t/n,r(k),v)});
 for(const v of w.rivers)line(v.p,k=>wide(v,k)+2,1);for(const e of w.ways)line(e.pts,()=>7,2);return(x,y)=>m[(y/M|0)*W+(x/M|0)]||0};
// how badly a building stands there: the part that is worst off in water, on a road, in rock or in the air [0 to 1]. hill: does it stand on a volcano, then the rock is its own
const stands=(P,s,X,Y,on,rock,hill)=>{const h=hill?0:rock(X,Y)[0],o=[0,0,0];for(const[wet,f]of P){let a=0,b=0,c=0;for(const[x,z]of f){const q=on(x*s+X,z*s+Y);if(q&1&&!wet)a++;if(q&2)b++;if(!hill&&abs(rock(x*s+X,z*s+Y)[0]-h)>14)c++}o[0]=max(o[0],a/f.length);o[1]=max(o[1],b/f.length);o[2]=max(o[2],c/f.length)}return o};
const BAD=[.05,.6,.15],poor=o=>o.some((v,k)=>v>BAD[k]); // so much of a part may stand in water, on a road or in rock
const near=(w,ids,i)=>ids.filter(j=>j!==i&&abs(w.at[j][0]-w.at[i][0])<300&&abs(w.at[j][1]-w.at[i][1])<480);
// where the land hides a floor: [part of it, the spots of the land in front]
const behind=(g,[x,y])=>{const h=g.high(x,y)+TOP,hit=[];let all=0;for(let a=-28;a<=28;a+=7)for(let b=-28;b<=28;b+=7)if(a*a+b*b<=800){all++;for(let d=0;d<520;d+=8)if(g.high(x+a,y+b+d)>h+d/COT){hit.push([x+a,y+b+d]);break}}return[hit.length/all,hit]};
// what still hides a floor on an island or stands in water, in words. fine: every spot, as when the places were set
export function hidden(n,w,L,fine){const g=ground(n,w)(L),on=soil(w,g.F),ids=Object.keys(w.at).filter(i=>L[i]),out=[];for(const i of ids){const[s,,,line,side,back]=L[i],[x,y]=w.at[i],P=spots(i,line,fine),h=g.high(x+side,y-back)+1.2,all=[i,...near(w,ids,i)];for(const j of all)if(covers(P,s,w.at[i],side,back,[w.at[j]],[h-g.high(...w.at[j])])>=FEW)out.push(`${i} covers the floor of ${j}`);const wet=stands(feet(i,line),s,x+side,y-back,on,g.rock,1)[0];if(wet>BAD[0])out.push(`${i} stands in water (${round(wet*100)}%)`);if(veiled(g,crew(i,line),s,x+side,y-back)[0]>.4)out.push(`the land hides who stands at ${i}`);if(behind(g,w.at[i])[0]>.08)out.push(`the land hides the floor of ${i}`)}return out}
const inE=(x,y,cx,cy,a,b)=>((x-cx)/a)**2+((y-cy)/b)**2<1;
// L: the places of island n as app.mjs made them, [size, half width, half depth, line]: they get side and back, and a few get smaller. Mountains in w that hide a floor get lower, and never higher again: node docs/opening-map/app.mjs brings the old ones back
export function clear(n,w,L){const make=ground(n,w),ids=Object.keys(w.at).filter(i=>L[i]),was=Object.fromEntries(ids.map(i=>[i,[...L[i]]])),now=i=>was[i][2]*.65+18;for(const i of ids)L[i].push(0,round(now(i)));
 const set=(i,side,back,k)=>{const[s,a,b,line]=was[i];L[i]=[+(s*k).toFixed(3),round(a*k),round(b*k),line,side,back]};
 // roads, rivers and neighbours it would stand on
 const messy=(i,side,back,k)=>{const[x,y]=w.at[i],X=x+side,Y=y-back,A=was[i][1]*k,B=was[i][2]*k;let c=0;for(const e of w.ways)if(e.pts.some(p=>inE(p[0],p[1],X,Y,A*.75,B*.75)&&hypot(p[0]-x,p[1]-y)>40))c++;for(const v of w.rivers)c+=min(3,v.p.filter(p=>inE(p[0],p[1],X,Y,A*.9,B*.9)).length);for(const j of ids)if(j!==i&&hypot((w.at[j][0]+L[j][4]-X)/(A+L[j][1]),(w.at[j][1]-L[j][5]-Y)/(B+L[j][2]))<.8)c+=3;return c};
 // the ground is made level where a building stands, so after every round the heights are new and everything is looked at again
 const on=soil(w,make(L).F);
 for(let r=0;r<12;r++){const g=make(L);let bad=0;for(const i of ids){const at=w.at[i],P=spots(i,was[i][3],true),fl=[i,...near(w,ids,i)].map(j=>w.at[j]),f=fl.map(q=>g.high(...q)),own=g.high(...at),high=(a,b)=>g.high(at[0]+a,at[1]-b)+1.2,wants=(a,b,k)=>need(P,was[i][0]*k,a,high(a,b)-own),hides=(a,b,k)=>{const h=high(a,b);return covers(P,was[i][0]*k,at,a,b,fl,f.map(v=>h-v))};
   const Q=feet(i,was[i][3]),who=crew(i,was[i][3]),unseen=(a,b,k)=>veiled(g,who,was[i][0]*k,at[0]+a,at[1]-b)[0],foot=(a,b,k)=>stands(Q,was[i][0]*k,at[0]+a,at[1]-b,on,g.rock,i in w.vents),[s,,,,a0,b0]=L[i],k0=s/was[i][0];if(wants(a0,b0,k0)<=b0+GAP&&hides(a0,b0,k0)<FEW&&!poor(foot(a0,b0,k0))&&!unseen(a0,b0,k0))continue;const mess=messy(i,0,now(i),1);let best=1e9,to;
   // the smallest change wins: to the side, back or smaller
   for(const k of[1,.92,.85,.78,.7,.62])for(let a=-120;a<=120;a+=6){let b=Math.ceil(now(i)*k);for(let t=0;t<3;t++)b=max(b,Math.ceil(wants(a,b,k)));const cost=abs(a)*.6+b-now(i)*k+(1-k)*200+max(0,messy(i,a,b,k)-mess)*14;for(const more of[0,20,45,80,110]){if(cost+more>=best)break;let v=cost+more;const[p,q,t]=foot(a,b+more,k);v+=(p>.03?160+p*500:0)+q*50+t*60;if(v>=best)continue;const c=hides(a,b+more,k);v+=max(0,c-3)*6+(c<FEW?0:150);if(v<best)v+=unseen(a,b+more,k)*120;if(v<best){best=v;to=[a,b+more,k]}}}
   if(to[0]!==a0||to[1]!==b0||abs(to[2]-k0)>.01){bad++;set(i,...to)}}
  const g2=make(L),low=new Set;for(const i of ids){const[part,own]=behind(g2,w.at[i]),[s,,,line,a,b]=L[i],[no,them]=veiled(g2,crew(i,line),s,w.at[i][0]+a,w.at[i][1]-b),hit=[...part>.04?own:[],...no>.17?them:[],...buried(g2,feet(i,line),s,w.at[i][0]+a,w.at[i][1]-b)];if(hit.length)w.peaks.forEach(([x1,y1,x2,y2,,,,A,B],k)=>{const u=x2-x1,v=y2-y1,l=u*u+v*v;if(hit.some(([X,Y])=>{const t=l?max(0,min(1,((X-x1)*u+(Y-y1)*v)/l)):0;return hypot(X-x1-u*t,Y-y1-v*t)<max(A,B)*1.2}))low.add(k)})}
  for(const k of low)for(const q of[5,6])w.peaks[k][q]=+(w.peaks[k][q]*.85).toFixed(1);
  if(!bad&&!low.size)break}
 for(const i of ids){const c=crew(i,L[i][3]);if(c)L[i].push(c.map(v=>round(v*L[i][0])))}
 const left=hidden(n,w,L,true);console.log(`${n}: ${ids.filter(i=>L[i][4]||L[i][5]!==round(now(i))).length} buildings moved, ${ids.filter(i=>L[i][0]<was[i][0]).length} smaller. ${left.join(', ')||'Every floor is clear'}`)}
// node clear.mjs : only looks whether something hides a floor. tools/test.mjs runs it beside its own work, because building all the models takes a while
if(process.argv[1]?.endsWith('clear.mjs')){const J=f=>JSON.parse(fs.readFileSync(new URL('../../'+f,import.meta.url))),L=J('art/places.json'),out=[0,1,2,3].flatMap(n=>hidden(n,J(`land/${n}.json`),L));if(out.length){console.error(out.join('\n')+'\nRun node docs/places-look/app.mjs');process.exit(1)}}
