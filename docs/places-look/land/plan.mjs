// node plan.mjs : reads the map of the app and the places, and writes plans.json: one square of every land for the 2D sketches
import fs from 'fs';import {island,whose,C} from '../../../art/ground.js';import {relief} from '../../../pack.js';import {place} from '../../../art/things3.js';import {LANDS} from '../../../land-data.js';
const R='../../../',J=f=>JSON.parse(fs.readFileSync(f)),ART=J(R+'art/places.json'),places=J('../places.json');
const plans=[];
LANDS.forEach((l,n)=>{const w=J(R+`land/${n}.json`),bin=fs.readFileSync(R+`land/${n}.relief`),all=Object.entries(w.at),out=[];
 for(const p of places){const a=w.at[p.key];if(!a)continue;out.push([p.key,p.name,p.land,0,...a,...ART[p.key]])}
 const ab=relief(bin,w.w/C,w.w*w.h/C/C),o=island(w,ab,out.map(p=>[p[4],p[5],p[7],p[8]]));
 const own=whose(out.map(p=>[p[4],p[5],p[2]]));
 // one square for each land: where most different things are close together
 const tops=w.peaks.filter(p=>p[0]===p[2]&&p[1]===p[3]),HW=480,HD=480;
 for(const reg of[...new Set(out.map(p=>p[2]))]){const mine=out.filter(p=>p[2]===reg),wet=w.rivers.flatMap(r=>r.p);let best=-1,c;
  for(const p of mine)for(const[dx,dy]of[[0,0],[170,90],[-170,90],[120,-140],[-120,-140]]){const x=p[4]+dx,y=p[5]+dy,inn=(q,k=1)=>Math.abs(q[0]-x)<HW*k&&Math.abs(q[1]-y)<HD*k;let sea=0;for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++)if(o.F(x+a*110,y+b*110)<=0)sea++;
   const v=Math.min(9,mine.filter(q=>inn([q[4],q[5]],.85)).length)+Math.min(4,tops.filter(t=>inn(t,.8)).length)+Math.min(4,wet.filter(q=>inn(q,.8)).length/8)+(sea>6&&sea<28?4:0)+Object.values(w.vents).filter(t=>inn(t,.7)).length*3;if(v>best&&own(x,y)===reg){best=v;c=[x,y]}}
  const[x,y]=c,inn=(q,m=480)=>Math.abs(q[0]-x)<HW+m&&Math.abs(q[1]-y)<HD+m,h=(a,b)=>Math.round(o.high(a,b)),put=q=>[q[0]-x,q[1]-y,h(q[0],q[1])];
  // hills: the tops of the ground without its rocks, and how far down and out they go
  const hills=[],N=76,G=[];for(let b=-N;b<=N;b++)for(let a=-N;a<=N;a++)G.push(o.low(x+a*C,y+b*C));const at=(a,b)=>G[(b+N)*(2*N+1)+a+N]??0;
  for(let b=-62;b<=62;b++)for(let a=-62;a<=62;a++){const v=at(a,b);if(v<30||o.F(x+a*C,y+b*C)<=0)continue;let top=1;for(let j=-3;j<=3&&top;j++)for(let i=-3;i<=3;i++)if((i||j)&&(at(a+i,b+j)>v||at(a+i,b+j)===v&&(j<0||!j&&i<0))){top=0;break}if(!top)continue;
   // in eight directions to where it stops falling
   const ends=[];for(let k=0;k<8;k++){const u=Math.cos(k*Math.PI/4),t=Math.sin(k*Math.PI/4);let r=1,w0=v;for(;r<16;r++){const q=at(Math.round(a+u*r),Math.round(b+t*r));if(q>w0+.3||r>5&&q>w0-.6)break;w0=q}ends.push([r*C,w0])}const Rm=ends.reduce((s,e)=>s+e[0],0)/8,base=ends.map(e=>e[1]).sort((p,q)=>p-q)[3];if(v-base>20)hills.push([a*C,b*C,Math.round(v),Math.round(base),Math.round(Rm)])}
  const grid=[];for(let b=-N;b<=N;b++)for(let a=-N;a<=N;a++)grid.push(Math.round(o.F(x+a*C,y+b*C)));
  plans.push({land:reg,isle:n,x,y,N,C,half:[HW,HD],grid,hills,tops:tops.filter(t=>inn(t)).map(t=>[t[0]-x,t[1]-y,Math.round(o.low(t[0],t[1])),t[5],t[7]]),ridges:w.peaks.filter(p=>(p[0]!==p[2]||p[1]!==p[3])&&inn(p)).map(p=>[p[0]-x,p[1]-y,p[2]-x,p[3]-y,Math.round(o.low((p[0]+p[2])/2,(p[1]+p[3])/2)),Math.round(o.rock((p[0]+p[2])/2,(p[1]+p[3])/2)[0]),(p[7]+p[8])/2]),
   vents:Object.values(w.vents).filter(t=>inn(t)).map(t=>[t[0]-x,t[1]-y,Math.round(o.low(t[0],t[1])),t[2]*1.05,t[2]]),rivers:w.rivers.map(r=>{let q=r.p.map((p,i)=>inn(p,300)?[...put(p),i]:0).filter(Boolean);return q.length>1?{p:q,n:r.p.length,sea:r.sea}:0}).filter(Boolean),ways:w.ways.map(e=>e.pts.filter(p=>inn(p)).map(put)).filter(e=>e.length>1),bridges:w.bridges.filter(b=>inn(b)).map(b=>[...put(b),b[2]]),t:w.t.filter(t=>inn(t)).map(t=>[...put(t),t[2],t[3]]),o:w.o.filter(t=>inn(t)).map(t=>[...put(t),t[2],t[3]]),A:w.A.filter(t=>inn(t)).map(t=>[...put(t),t[2]]),
   own:Array.from({length:61*61},(_,i)=>own(x+(i%61-30)*40,y+((i/61|0)-30)*40)),places:out.filter(p=>inn([p[4],p[5]])).map(p=>({key:p[0],name:p[1],line:p[9],s:p[6],p:put([p[4],p[5]]),plan:place(p[0],p[9]).plan,w:p[7]}))})}});
fs.writeFileSync('plans.json',JSON.stringify(plans));for(const p of plans)console.log(p.land,p.x,p.y,'hills',p.hills.length,'tops',p.tops.length,'rivers',p.rivers.length,'places',p.places.length,'trees',p.t.length,'vents',p.vents.length,'sea',p.grid.filter(v=>v<0).length/p.grid.length);
