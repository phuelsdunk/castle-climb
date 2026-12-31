// The heights of an island: the steps of the generator (world.mjs) become soft land, with round hills where there is room, level ground under places, roads that hardly climb and rivers in valleys.
// docs/opening-map/terrain.mjs runs it. steps: how far inside the coast (0) and each step (1 to 3) every spot lies. Puts into w what the app works out by itself: peaks (mountains) and vents (volcanoes)
import {PLACES} from '../../land-data.js';
const C=16,RISE=[0,40,46,46],lim=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>t*t*(3-2*t),far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const fine=(p,d)=>p.slice(1).flatMap((b,i)=>{const a=p[i],n=Math.max(1,Math.round(far(a,b)/d));return Array.from({length:n},(_,j)=>[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}).concat([p.at(-1)]);
export function hills(w,steps){const NX=w.w/C,NY=w.h/C,N=NX*NY,each=f=>Float32Array.from({length:N},(_,i)=>f(i%NX,i/NX|0,i)),dry=(a,b)=>a>=0&&b>=0&&a<NX&&b<NY&&steps[4*(b*NX+a)]>0;
 // smears heights out, three times over R spots both ways
 const line=(s,R,A,B,p,q)=>{const t=new Float32Array(N);for(let j=0;j<B;j++){const v=i=>s[lim(i,0,A-1)*p+j*q];let m=0;for(let i=-R;i<=R;i++)m+=v(i);for(let i=0;i<A;i++){t[i*p+j*q]=m/(2*R+1);m+=v(i+R+1)-v(i-R)}}return t},smear=(s,R)=>{for(let i=0;i<3;i++)s=line(line(s,R,NX,NY,1,NX),R,NY,NX,NX,1);return s};
 let g=smear(each((_,__,i)=>[1,2,3].reduce((s,k)=>s+(steps[4*i+k]>0?RISE[k]:0),0)),5);
 const v=(a,b)=>g[lim(b,0,NY-1)*NX+lim(a,0,NX-1)],raw=(x,y)=>{x/=C;y/=C;const a=Math.floor(x),b=Math.floor(y),u=x-a,t=y-b;return(v(a,b)*(1-u)+v(a+1,b)*u)*(1-t)+(v(a,b+1)*(1-u)+v(a+1,b+1)*u)*t};
 // the wide shape of the land counts most, a little unevenness on top, and it runs out to nothing at the beach
 const rnd=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s)},bump=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=ease(x-a),t=ease(y-b);return(rnd(a,b)*(1-u)+rnd(a+1,b)*u)*(1-t)+(rnd(a,b+1)*(1-u)+rnd(a+1,b+1)*u)*t};
 const broad=smear(g,11),inland=smear(each((a,b)=>+dry(a,b)),6);g=each((a,b,i)=>1.3*ease(lim((inland[i]-.55)/.42))*(.55*g[i]+.5*broad[i]+34*bump(a/19,b/19)+10*bump(a/8+50,b/8)));
 // level ground under every place, and a valley for every river, which never climbs. l: spots with their height, r: how far it reaches, r0: how far it is level
 const level=(l,r,r0)=>{const m=new Map();for(const[x,y,h]of l)for(let b=Math.max(0,Math.ceil((y-r)/C));b<=Math.min(NY-1,(y+r)/C);b++)for(let a=Math.max(0,Math.ceil((x-r)/C));a<=Math.min(NX-1,(x+r)/C);a++){const d=far([a*C,b*C],[x,y]),i=b*NX+a;if(d<(m.get(i)?.[0]??r))m.set(i,[d,h])}for(const[i,[d,h]]of m)g[i]+=(h-g[i])*ease(1-lim((d-r0)/(r-r0)))};
 const spots=Object.values(w.at);level(spots.map(([x,y])=>[x,y,raw(x,y)]),125,45);
 level(w.rivers.flatMap(r=>{let h=1e9;return fine(r.p,10).map(([x,y])=>[x,y,h=Math.min(h,raw(x,y))])}),110,26);
 // d: how far every spot is from everything that must stay free
 const d=new Float32Array(N).fill(1e9),mark=(x,y,m)=>{const i=Math.round(y/C)*NX+Math.round(x/C);if(i>=0&&i<N)d[i]=Math.min(d[i],-m)},spread=()=>{for(const s of[1,-1])for(let n=0;n<N;n++){const i=s>0?n:N-1-n,a=i%NX,b=i/NX|0;for(const[x,y]of[[-s,0],[0,-s],[-s,-s],[s,-s]])if(a+x>=0&&a+x<NX&&b+y>=0&&b+y<NY)d[i]=Math.min(d[i],d[i+x+y*NX]+C*Math.hypot(x,y))}},room=(x,y)=>d[Math.round(y/C)*NX+Math.round(x/C)]??0;
 for(const e of w.ways)for(const p of fine(e.pts,14))mark(...p,22);for(const r of w.rivers)for(const p of fine(r.p,14))mark(...p,26);for(const p of spots)mark(...p,62);for(const n of w.names)mark(n[0],n[1],30);for(let i=0;i<N;i++)if(!dry(i%NX,i/NX|0))mark(i%NX*C,(i/NX|0)*C,18);spread();
 // volcanoes: each beside its place, behind it if possible
 w.vents={};for(const i in w.at){const want={volcano:98,hill:80}[PLACES[i]?.[0]];if(!want)continue;const[x,y]=w.at[i];let best=null,top=0;for(let X=-240;X<=240;X+=8)for(let Y=-240;Y<=120;Y+=8){const R=Math.min(want,room(x+X,y+Y)),s=R*3-Math.hypot(X,Y)*.5-Math.max(0,Y);if(R>=60&&s>top){top=s;best=[x+X,y+Y,Math.round(R)]}}if(!best)throw Error('no room for the volcano of '+i);w.vents[i]=best;mark(...best)}
 const vents=Object.values(w.vents),clear=l=>l.filter(m=>vents.every(v=>far(m,v)>v[2]+14));for(const k of['t','o','A','S0'])w[k]=clear(w[k]);w.M=w.M.filter(m=>vents.every(v=>far(m,v)>v[2]+40));spread();
 // mountains: every spot of the generator is a top, tops close together are joined by a ridge, and none reaches a road, a river or a place. [x, y, x, y, number, height, height, half its width, half its width]
 const tops=w.M.map(([x,y,k],i)=>{const R=lim(room(x,y)+8,34,112*k);return{x,y,s:i*1.7,R,H:Math.min(185,R*1.55)}}),peaks=tops.map(t=>[t.x,t.y,t.x,t.y,t.s,t.H,t.H,t.R,t.R]);
 tops.forEach((a,i)=>{for(const b of tops.slice(0,i)){if(far([a.x,a.y],[b.x,b.y])>215)continue;const m=Math.min(...[.25,.5,.75].map(u=>room(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u)));if(m<30)continue;const q=Math.min(1,m/70)*.68;peaks.push([a.x,a.y,b.x,b.y,a.s+b.s,a.H*q,b.H*q,Math.min(a.R*.8,m+8),Math.min(b.R*.8,m+8)])}});w.peaks=peaks.map(p=>p.map(v=>+v.toFixed(1)));
 // round hills on the land that is left: the more room, the bigger, and close ones run into each other
 for(const[x,y,k]of w.M)mark(x,y,95*k);spread();
 const l=[],set=[];for(let b=2;b<NY;b+=2)for(let a=2;a<NX;a+=2){const v=d[b*NX+a];if(v>54&&v<1e8)l.push([a*C,b*C,Math.min(v,190)*(.72+.28*Math.abs(Math.sin(a*12.9+b*78.2)))])}for(const h of l.sort((p,q)=>q[2]-p[2])){if(h[2]<48)break;if(!set.some(p=>far(p,h)<(p[2]+h[2])*.74))set.push(h)}
 const up=new Float32Array(N);for(const[x,y,R]of set)for(let b=Math.max(0,Math.floor((y-R)/C));b<=Math.min(NY-1,(y+R)/C);b++)for(let a=Math.floor((x-R)/C);a<=(x+R)/C;a++){const t=far([a*C,b*C],[x,y])/R,i=b*NX+a;if(t<1&&a>=0&&a<NX)up[i]=Math.max(up[i],Math.min(170,R*.9)*(1-t*t)**.9)}g=g.map((h,i)=>h+up[i]);
 // things as wide as a cart need ground that is nearly level, or one side sinks into it
 const flat=([x,y])=>{const h=[[0,0],[26,0],[-26,0],[0,26],[0,-26]].map(([a,b])=>raw(x+a,y+b));return Math.max(...h)-Math.min(...h)<16};w.A=w.A.filter(flat);w.S0=w.S0.filter(flat);
 return g.map(h=>h+16)} // the beach lies 16 above the sea
