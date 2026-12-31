// The generator of the land. It made the map of version 10 by itself; since version 11 docs/opening-map/terrain.mjs takes its parts out of this text and runs them: noise, coasts, cliffs, rivers, borders and
// everything that stands on the land. It is a text to cut from and can't be run by itself.
const heap=()=>{const h=[];return{get n(){return h.length},push(k,v){let i=h.push([k,v])-1;while(i&&h[(i-1)>>1][0]>h[i][0]){const p=(i-1)>>1;[h[p],h[i]]=[h[i],h[p]];i=p}},pop(){const t=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){let m=i,a=2*i+1;if(a<h.length&&h[a][0]<h[m][0])m=a;if(a+1<h.length&&h[a+1][0]<h[m][0])m=a+1;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return t}}};
const spread=(from,ok)=>{const d=new Float32Array(N).fill(1e9),q=[...from];for(const c of q)d[c]=0;for(const c of q)for(const[a,b]of D8.slice(0,4)){const x=X(c)+a,y=Y(c)+b;if(x<0||y<0||x>=NX||y>=NY)continue;const n=at(x,y);if(d[n]>1e8&&(!ok||ok(n))){d[n]=d[c]+1;q.push(n)}}return d};
// the line around everything above 0, as smooth paths
const outline=(f,min=10)=>{const g=(x,y)=>x<0||y<0||x>=NX||y>=NY?-1:f[at(x,y)],nx={},pt={};const P=(x,y,a,b,h)=>{const k=`${x},${y},${h}`;const t=a/(a-b);pt[k]=h?[(x+t+.5)*C,(y+.5)*C]:[(x+.5)*C,(y+t+.5)*C];return k};
 for(let y=-1;y<NY;y++)for(let x=-1;x<NX;x++){const a=g(x,y),b=g(x+1,y),c=g(x+1,y+1),d=g(x,y+1),s=(a>0)*8+(b>0)*4+(c>0)*2+(d>0)*1;if(!s||s===15)continue;const T=()=>P(x,y,a,b,1),R=()=>P(x+1,y,b,c,0),B=()=>P(x,y+1,d,c,1),L=()=>P(x,y,a,d,0),j=(p,q)=>{nx[p]=q};
  ({1:()=>j(B(),L()),2:()=>j(R(),B()),3:()=>j(R(),L()),4:()=>j(T(),R()),5:()=>{j(T(),L());j(B(),R())},6:()=>j(T(),B()),7:()=>j(T(),L()),8:()=>j(L(),T()),9:()=>j(B(),T()),10:()=>{j(L(),B());j(R(),T())},11:()=>j(R(),T()),12:()=>j(L(),R()),13:()=>j(B(),R()),14:()=>j(L(),B())})[s]()}
 const out=[],seen=new Set();for(const k in nx){if(seen.has(k))continue;const r=[];let q=k;while(q&&!seen.has(q)){seen.add(q);r.push(pt[q]);q=nx[q]}let A=0;r.forEach((p,i)=>{const n=r[(i+1)%r.length];A+=p[0]*n[1]-n[0]*p[1]});if(r.length>5&&Math.abs(A)/2>min*C*C)out.push(r)}
 return out.map(r=>{const m=(a,b)=>`${((a[0]+b[0])/2)|0} ${((a[1]+b[1])/2)|0}`;return`M${m(r.at(-1),r[0])}`+r.map((p,i)=>`Q${p[0]|0} ${p[1]|0} ${m(p,r[(i+1)%r.length])}`).join('')+'z'}).join('')};
const smooth=(l,n=2)=>{for(;n--;)l=[l[0],...l.slice(1).flatMap((b,i)=>{const a=l[i];return[[a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]]}),l.at(-1)];return l};
const even=(l,n)=>{const s=[0];for(let i=1;i<l.length;i++)s.push(s[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));let j=1;return Array.from({length:n},(_,k)=>{const t=s.at(-1)*k/(n-1);while(j<l.length-1&&s[j]<t)j++;const u=(t-s[j-1])/((s[j]-s[j-1])||1);return[+(l[j-1][0]+(l[j][0]-l[j-1][0])*u).toFixed(1),+(l[j-1][1]+(l[j][1]-l[j-1][1])*u).toFixed(1)]})};
const FACE=[0,40,46,46]; // how high the cliff of each level is
const round=(l,k,n)=>{for(;n--;)l=l.map((p,i)=>{const q=Math.min(k,i,l.length-1-i);if(!q)return p;let x=0,y=0;for(let j=-q;j<=q;j++){x+=l[i+j][0];y+=l[i+j][1]}return[x/(2*q+1),y/(2*q+1)]});return l};
// a river from its cells: soft bends, falls, and an end in the sea or in the middle of the river it joins
const stream=(l,T,sea,others)=>{l=round(l,5,2);const n=l.length;l=l.map((p,i)=>{const a=l[Math.max(0,i-2)],b=l[Math.min(n-1,i+2)],h=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=Math.sin(i/(n-1)*Math.PI)**.5*Math.sin(i*C/54)*9;return[p[0]-(b[1]-a[1])/h*w,p[1]+(b[0]-a[0])/h*w]});
 if(!sea&&others.length){const e=l.at(-1);l.push(others.reduce((a,b)=>Math.hypot(b[0]-e[0],b[1]-e[1])<Math.hypot(a[0]-e[0],a[1]-e[1])?b:a))}
 l=even(l,Math.max(12,n*3));l=round(l,2,1);if(sea){const a=l.at(-9)||l[0],b=l.at(-1),h=Math.hypot(b[0]-a[0],b[1]-a[1])||1;for(let k=1;k<=5;k++)l.push([b[0]+(b[0]-a[0])/h*k*10,b[1]+(b[1]-a[1])/h*k*10])}return{pts:l,sea}};

const world=(seed,again=ME.roads||0)=>{let r0=seed*7919+13+RG*104729;const rnd=()=>(r0=r0*16807%2147483647)/2147483647;for(let i=0;i<5;i++)rnd();
 const tab=Array.from({length:4096},rnd),val=(x,y,o)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,s=u*u*(3-2*u),t=v*v*(3-2*v),h=(i,j)=>tab[((i*374761+j*668265+o*9973)>>>0)%4096];return((h(a,b)*(1-s)+h(a+1,b)*s)*(1-t)+(h(a,b+1)*(1-s)+h(a+1,b+1)*s)*t)*2-1},fbm=(x,y,s,o)=>val(x/s,y/s,o)*.6+val(x*2/s,y*2/s,o+1)*.27+val(x*4/s,y*4/s,o+2)*.13;
 const quant=(f,on,q)=>{const l=[];for(let c=0;c<N;c++)if(on(c))l.push(f[c]);l.sort((a,b)=>a-b);return l[l.length*q|0]};
 // 1 the land: a few overlapping humps, bent and frayed by noise
 const side=rnd()<.5?-1:1,hump=[[side*.1,-.02,.5],[-side*(.3+rnd()*.2),-.45-rnd()*.15,.36],[side*(.45+rnd()*.15),-.3-rnd()*.2,.38],[(rnd()-.5)*.6,.5+rnd()*.12,.4],[-side*(.4+rnd()*.15),.25+rnd()*.15,.32]],raw=new Float32Array(N);
 for(let c=0;c<N;c++){const x=(X(c)+.5)*C,y=(Y(c)+.5)*C,u=(x-W/2)/(1020*Q)+.34*fbm(x,y,560,10),v=(y-sy(1740)-150*Math.max(0,1-Q))/(1130*Q)+.28*fbm(x,y,560,20);let m=-9;for(const[a,b,r]of hump)m=Math.max(m,1-Math.hypot(u-a,v-b)/r);const e=(Math.min(x-60,W-60-x,y-500,H-250-y)+150*fbm(x,y,300,50))/300;raw[c]=Math.min(m,1)*.8+.5*fbm(x,y,330,30)+.16*fbm(x,y,120,35)-(e<1?1.1*(1-e)**2:0)} // the sea gets deeper towards the edge
 const sea=quant(raw,c=>1,1-.365*Q*Q*2496*3008/W/H),L=raw.map(v=>v-sea),comp=new Int32Array(N);const coast=spread(Array.from({length:N},(_,c)=>c).filter(c=>L[c]<=0));
 let best=0,size=0,k=0;for(let c=0;c<N;c++)if(coast[c]>1&&!comp[c]){k++;const d=spread([c],n=>coast[n]>1);let n=0;for(let q=0;q<N;q++)if(d[q]<1e8){comp[q]=k;n++}if(n>size){size=n;best=k}}
 let rim=0;for(let c=0;c<N;c++)if(L[c]>0){const x=X(c)*C,y=Y(c)*C;if(Math.min(x-60,W-60-x,y-500,H-250-y)<0)rim++}if(rim)return{bad:'touches the edge'};
 const main=c=>comp[c]===best; // the mainland, as far as a road can get: the last strip along the water is too narrow for one
 for(let i=0;i<again;i++)rnd(); // the same coast, other roads
 let E=new Float32Array(N);for(let c=0;c<N;c++){const x=X(c)*C,y=Y(c)*C;E[c]=L[c]<=0?-1:fbm(x,y,460,40)*.55+(1-y/H)*.75+Math.min(coast[c],14)/14*.55}
 for(let t=0;t<2;t++){const F=E.slice();for(let c=0;c<N;c++)if(L[c]>0){let s=0,n=0;for(const[a,b]of D8){const q=at(X(c)+a,Y(c)+b);if(L[q]>0){s+=E[q];n++}}if(n)F[c]=(E[c]+s)/(n+1)}E=F}
 const cut=[.4,.68,.87].map(q=>quant(E,main,q)),lev=c=>L[c]<=0?-1:Math.min(cut.filter((q,i)=>E[c]>q&&coast[c]>2+i*2).length,3),F=cut.map((q,i)=>{const f=new Float32Array(N);for(let c=0;c<N;c++)f[c]=L[c]<=0?-1:Math.min((E[c]-q)*6,(coast[c]-(2+i*2)-.5)*.3);return f});
 F.forEach((f,k)=>{const cells=on=>Array.from({length:N},(_,c)=>c).filter(on),land=c=>L[c]>0;let on=Uint8Array.from(f,v=>v>0);
  // nothing narrow: first no necks and corners, then no notches; no small patches; and a wide shelf in front of the next step
  const wide=(m,n)=>{const d=spread(cells(c=>!m[c])),e=spread(cells(c=>d[c]>n));return m.map((v,c)=>v&&e[c]<=n?1:0)},big=(m,n)=>{const seen=new Uint8Array(N),o=new Uint8Array(N);for(let c=0;c<N;c++)if(m[c]&&!seen[c]){const d=spread([c],q=>m[q]),l=cells(q=>d[q]<1e8);l.forEach(q=>{seen[q]=1;o[q]=l.length>=n?1:0})}return o};
  on=big(wide(on,7),500);const gap=big(wide(on.map((v,c)=>land(c)&&!v?1:0),6),500);on=on.map((v,c)=>land(c)&&coast[c]>6+k*4&&!gap[c]?1:0);if(k){const d=spread(cells(c=>F[k-1][c]<=0));on=on.map((v,c)=>v&&d[c]>9?1:0)}on=big(on,400);
  const a=spread(cells(c=>!on[c])),b=spread(cells(c=>on[c]));let g=f.map((v,c)=>on[c]?a[c]-.5:.5-b[c]);for(let t=0;t<6;t++)g=g.map((v,c)=>{let s=v,n=1;for(const[x,y]of D8){const q=c+x+y*NX;if(q>=0&&q<N){s+=g[q];n++}}return s/n});for(let c=0;c<N;c++)f[c]=land(c)?Math.max(-1,Math.min(1,g[c]*.12)):-1});
 const tier=new Int8Array(N),count=()=>{for(let c=0;c<N;c++)tier[c]=L[c]<=0?-1:F.filter(f=>f[c]>0).length};count();
 const T=(x,y)=>{const a=x/C|0,b=y/C|0;return a<0||b<0||a>=NX||b>=NY?-1:tier[at(a,b)]},flat=(x,y,w,u=62,d=20)=>{const t=T(x,y);if(t<0)return 0;for(let a=-w;a<=w;a+=Math.max(8,w/3))for(let b=-u;b<=d;b+=12)if(T(x+a,y+b)!==t)return 0;return 1};

 // rivers: from the sea upwards every spot learns where its water goes, so all of them arrive
 const down=new Int32Array(N).fill(-1),len=new Int32Array(N),hp=heap(),hs=new Uint8Array(N);for(let c=0;c<N;c++)if(L[c]<=0){hs[c]=1;hp.push(-9,c)}
 while(hp.n){const[h,c]=hp.pop();for(const[a,b]of D8){const x=X(c)+a,y=Y(c)+b;if(x<0||y<0||x>=NX||y>=NY)continue;const n=at(x,y);if(hs[n])continue;hs[n]=1;down[n]=c;len[n]=len[c]+1;hp.push(Math.max(h,E[n]+.16*fbm(x*C,y*C,120,50)),n)}}
 const wet=new Uint8Array(N),rivers=[];const src=Array.from({length:N},(_,c)=>c).filter(c=>main(c)&&tier[c]>=2&&flat(X(c)*C,Y(c)*C,40)).sort((a,b)=>len[b]-len[a]);
 for(const s of src){if(rivers.length>=Math.max(2,Math.round(3*Q*Q)))break;const p=[];let c=s;while(c>=0&&L[c]>0&&!wet[c]){p.push(c);c=down[c]}if(p.length<(rivers.length?24:40)*Math.min(Q,1.2)||p.some(q=>rivers.some(r=>r.c.some(z=>Math.hypot(X(z)-X(p[0]),Y(z)-Y(p[0]))<20))))continue;for(let i=0;i<3&&c>=0;i++){p.push(c);c=down[c]}p.forEach(q=>wet[q]=1);
  rivers.push({c:p,...stream(p.map(q=>[(X(q)+.5)*C,(Y(q)+.5)*C]),T,L[p.at(-1)]<=0,rivers.flatMap(r=>r.pts))})}
 if(!rivers.length)return{bad:'no river'};
 // a river never climbs: below every spot it is at most as high as above it, and the land beside it opens into a valley. More than once, because one valley can cut into the river next to it
 {for(let go=0;go<5;go++){const low=new Int8Array(N).fill(9);for(const r of rivers){let t=9;for(const[x,y]of r.pts){const v=T(x,y);if(v<0)continue;t=Math.min(t,v);const c=at(x/C,y/C);low[c]=Math.min(low[c],t)}}
  for(let k=0;k<3;k++){const d=spread(Array.from({length:N},(_,c)=>c).filter(c=>low[c]<=k)),f=F[k];for(let c=0;c<N;c++)f[c]=Math.min(f[c],(d[c]-3.5-3*(k-Math.min(k,2)))*.1)}
  for(let k=1;k<3;k++){const d=spread(Array.from({length:N},(_,c)=>c).filter(c=>F[k-1][c]<=0));for(let c=0;c<N;c++)F[k][c]=Math.min(F[k][c],(d[c]-6)*.1)}count()}
  // round edges: a zigzag looks splintered from the side
  F.forEach((f,k)=>{let g=f;for(let t=0;t<8;t++)g=g.map((v,c)=>{if(L[c]<=0)return v;let s=v,n=1;for(const[x,y]of D8){const q=c+x+y*NX;if(L[q]>0){s+=g[q];n++}}return s/n});for(let c=0;c<N;c++)f[c]=k&&F[k-1][c]<=.1?Math.min(g[c],-.05):g[c]});count()}
 const soak=(l,on)=>{for(const[x,y]of l)for(const[a,b]of[[0,0],[-9,0],[9,0],[0,-9],[0,9]]){const c=at((x+a)/C,(y+b)/C);if(L[c]>0)on[c]=1}};
 for(const r of rivers)soak(smooth(r.c.filter((_,i)=>i%3===0||i===r.c.length-1).map(q=>[(X(q)+.5)*C,(Y(q)+.5)*C]),3),wet); // the places settle along the plain course, roads and bridges go by the real one
 const river=spread(Array.from({length:N},(_,c)=>c).filter(c=>wet[c]));
 // 2 where people would settle
 let hb=null;for(let c=0;c<N;c++){const x=X(c)*C+8,y=Y(c)*C+8;if(!main(c)||!flat(x,y,48,40,18)||river[c]<6)continue;let ok=1;for(let a=-190;a<=32&&ok;a+=16)for(let b=130;b<=250;b+=16)if(T(x+a,y+b)>=0||y+b>H-30){ok=0;break}for(const a of[-104,104])if(!flat(x+a,y+20,34,20,10))ok=0;if(ok&&(!hb||y>hb[1]))hb=[x,y]}
 if(!hb)return{bad:'no harbour'};
 const sites= // here docs/opening-map/around.js goes on: the network finds its place
const share=w=>{const f=MINE.map(()=>new Float32Array(N)),g=PL.map(i=>[...w.at[i],MINE.indexOf(land(i))]);for(let c=0;c<N;c++){const x=X(c)*C+90*w.fbm(X(c)*C,Y(c)*C,260,110),y=Y(c)*C+90*w.fbm(X(c)*C,Y(c)*C,260,120),d=MINE.map(()=>1e9);for(const[a,b,r]of g){const e=Math.hypot(a-x,(b-y)*1.1);if(e<d[r])d[r]=e}MINE.forEach((_,r)=>{f[r][c]=MINE.length<2?1:Math.max(-3,Math.min(3,(Math.min(...d.filter((_,q)=>q!==r))-d[r])/40))})}return f};
// mid: the spot of each land that is furthest from any border
const LONG=Math.max(...SPOTS.map(s=>s[1]?.length||13)); // the kinds change places at the end, so every spot has room for the longest name
const furnish=w=>{let lost=0;const F=share(w),edge=c=>MINE.length>1&&Math.max(...F.map(f=>f[c]))<1.6,mid=MINE.map((_,r)=>{const inn=c=>w.main(c)&&F[r][c]>0,d=spread(Array.from({length:N},(_,c)=>c).filter(c=>!inn(c)));let b=0;for(let c=0;c<N;c++)if(d[c]>d[b])b=c;return[X(b)*C,Y(b)*C]});const{T,flat,rnd,fbm,tier,coast,L,ways,rivers}=w,G=w.at,rp=ways.flatMap(e=>e.pts),RP=rivers.flatMap(r=>r.pts),PLS=PL.map(i=>[...G[i],i]),J=Object.keys(G).filter(n=>n[0]==='J').map(n=>G[n]);
 const Ky=y=>.8+.24*(y-400)/(H-658),wideOf=i=>kind(i)==='volcano'?150:kind(i)==='city'?104:66,gates=[];
 const clear=(x,y,w,h,d)=>rp.every(p=>Math.abs(p[0]-x)>w+13||p[1]<y-h-10||p[1]>y+d+12)&&RP.every(p=>Math.abs(p[0]-x)>w+24||p[1]<y-h*.3-20||p[1]>y+d+22);
 const hb=G[HUB],kings=[];
 const pass=[];
 const free=(x,y,w,h,d,taken=[],level=1)=>x>w&&x<W-w&&(level?flat(x,y,w,Math.min(62,h*.4+50),d+4):T(x-w,y)>=0&&T(x+w,y)>=0&&T(x,y)>=0)&&clear(x,y,w,h,d)&&PLS.every(([a,b,i])=>Math.abs(a-x)>w+wideOf(i)||y-h>b+76||y+d<b-(kind(i)==='volcano'?175:128))&&gates.every(g=>Math.abs(g[0]-x)>w+32||y-h>g[1]+10||y+d<g[1]-54)&&J.every(p=>Math.abs(p[0]+30-x)>w+36||y-h>p[1]+12||y+d<p[1]-58)&&taken.every(t=>Math.abs(t[0]-x)>(w+t[2])*.8||y-h*.8>t[1]+t[4]||y+d<t[1]-t[3]);
/*spots*/ const got=[...kings,...built],spot=()=>{let c;do c=rnd()*N|0;while(L[c]<=0);return[X(c)*C+rnd()*C,Y(c)*C+rnd()*C]};
 // 3D: where a road climbs a step it gets a small ramp: l has its spots from the edge down, each with how high it is (1 to 0). Rocks, bushes and small trees on both sides tie it to the cliff
 const ramps=[],beside=[];{for(const e of ways){const l=even(e.pts,Math.max(30,e.pts.reduce((s,p,i)=>i?s+Math.hypot(p[0]-e.pts[i-1][0],p[1]-e.pts[i-1][1]):0,0)/6|0)),h=l.map(p=>T(...p));for(let i=1;i<l.length;i++)if(h[i]!==h[i-1]){const s=h[i]>h[i-1]?-1:1,low=s<0?i-1:i;let m=0;while(m<9&&l[low+s*(m+5)]&&h[low+s*(m+1)]===h[low])m++;
   ramps.push({k:Math.max(h[i],h[i-1]),l:[...[3,2,1].map(n=>l[low-s*n]).filter(Boolean).map(p=>[...p,1]),...Array.from({length:m+1},(_,n)=>[...l[low+s*n],1-n/(m||1)])]})}}
  const lone=(x,y,q)=>T(x,y)>=0&&ways.every(e=>e.pts.every((p,i)=>!i||[0,.5,1].every(u=>Math.hypot(p[0]*u+e.pts[i-1][0]*(1-u)-x,p[1]*u+e.pts[i-1][1]*(1-u)-y)>q)))&&RP.every(p=>Math.hypot(p[0]-x,p[1]-y)>28)&&PLS.concat(built).every(p=>Math.hypot(p[0]-x,p[1]-y)>44&&Math.hypot(p[0]-x,p[1]-46-y)>56);
  for(const{l}of ramps)for(const side of[-1,1])for(let i=1,n=0;i<l.length-1;i+=3,n++){const a=l[i-1],b=l[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,far=30+rnd()*6,x=l[i][0]-(b[1]-a[1])/d*far*side,y=l[i][1]+(b[0]-a[0])/d*far*side;if(!lone(x,y,22))continue;beside.push([x|0,y|0,(n+(side>0))%3]);got.push([x,y,24,30,12])}}
 // 3D: neighbours that no road joins, or only a long way round, need something in between that shows why: a river, a cliff, the sea, or else mountains, a wood or boulders
 const wall={M:[],t:[],A:[]},told={river:0,cliff:0,'mountains or wood':0,nothing:0};{
  const net={},all=Object.keys(G).filter(n=>n[0]!=='J'),gap=(l,x,y)=>l.reduce((m,p)=>Math.min(m,Math.hypot(p[0]-x,p[1]-y)),1e9);for(const e of ways){const l=e.pts.reduce((s,p,i)=>i?s+Math.hypot(p[0]-e.pts[i-1][0],p[1]-e.pts[i-1][1]):0,0);(net[e.a]??=[]).push([e.b,l]);(net[e.b]??=[]).push([e.a,l])}
  const roads=ways.flatMap(e=>even(e.pts,60)),homes=[...all.flatMap(n=>{const k=PLACES[n]?kind(n):'',big=k==='volcano'||k==='city'?1.7:1;return[[...G[n],34],[G[n][0],G[n][1]-46*big,60*big]]}),...kings.map(q=>[q[0],q[1],60])];
  const room=(x,y)=>{if(T(x,y)<0)return 0;let m=Math.min(coast[at(x/C,y/C)]*C-20,gap(roads,x,y)-17,gap(RP,x,y)-24);for(const[a,b,q]of homes)m=Math.min(m,Math.hypot(a-x,b-y)-q);for(const q of wall.M)m=Math.min(m,Math.hypot(q[0]-x,q[1]-y)-48*q[2]);for(let a=0;a<8;a++)while(m>12&&T(x+Math.cos(a*.785)*m,y+Math.sin(a*.785)*m)!==T(x,y))m-=8;return m};
  const near=(a,far)=>{const d={[a]:0},h=heap();h.push(0,a);while(h.n){const[k,c]=h.pop();if(k>d[c]||k>far)continue;for(const[n,l]of net[c]||[])if(!(d[n]<=k+l)){d[n]=k+l;h.push(k+l,n)}}return d};
  all.forEach((a,i)=>{const[ax,ay]=G[a],way=near(a,1100);all.slice(i+1).forEach(b=>{const[bx,by]=G[b],d=Math.hypot(ax-bx,ay-by);if(d>340||way[b]<d*2.2||all.some(n=>n!==a&&n!==b&&Math.hypot(G[n][0]-ax,G[n][1]-ay)<d&&Math.hypot(G[n][0]-bx,G[n][1]-by)<d))return;
   let water=0,step=0;for(let k=1;k<30;k++){const x=ax+(bx-ax)*k/30,y=ay+(by-ay)*k/30;if(T(x,y)<0||gap(RP,x,y)<14)water=1;else if(T(x,y)!==T(ax,ay))step=1}
   if(water)return told.river++;if(step)return told.cliff++
   let best=null;for(let k=8;k<=22;k++){const x=ax+(bx-ax)*k/30,y=ay+(by-ay)*k/30,m=room(x,y);if(!best||m>best[2])best=[x,y,m]}
   const ux=-(by-ay)/d,uy=(bx-ax)/d;let n=0;for(let side=0;side<2;side++)for(let q=0;q<d*.6;){const s=side?-q-14:q,j=(rnd()-.5)*16,x=best[0]+ux*s+uy*j,y=best[1]+uy*s-ux*j,m=room(x,y);
    if(m>34){const k=Math.min(.75,m/62);wall.M.push([x|0,y|0,+k.toFixed(2),rnd()*2|0]);got.push([x,y,58*k,60*k,34*k]);q+=74*k;n++}
    else if(m>18&&rnd()<.35){wall.A.push([x|0,y|0,'rocks']);got.push([x,y,26,24,14]);homes.push([x,y,20]);q+=40;n++}
    else{if(m>6)for(const o of[-9,9]){const u=x+uy*o,v=y-ux*o;if(room(u,v)>4){wall.t.push([u|0,v|0,+(.85+rnd()*.3).toFixed(2),rnd()*3|0]);got.push([u,v,12,30,6]);n++}}q+=22}}
   told[n>2?'mountains or wood':'nothing']++})})}
 const names=[];for(const[ax,ay,t,r] of MINE.flatMap((q,r)=>REGIONS[q].lore.map((t,i)=>[mid[r][0]+(i?150:-150),mid[r][1]+(i?240:-240),t,r]))){let b=null;const w=t.length*13;for(let c=0;c<N;c++){if(L[c]<=0||F[r][c]<=0)continue;const x=X(c)*C,y=Y(c)*C;if(names.some(q=>Math.abs(q[0]-x)<360&&Math.abs(q[1]-y)<220))continue;const d=Math.hypot(x-ax,y-ay);if((!b||d<b[2])&&d<1100&&free(x,y,w,26,8,got))b=[x,y,d]}if(b){names.push([b[0],b[1],t]);got.push([b[0],b[1],w*1.3+30,40,16])}}
 const S0=[],M=[...wall.M],A=[...wall.A,...beside.filter(b=>b[2]).map(b=>[b[0],b[1],b[2]>1?'bush':'rocks'])],t=[...wall.t,...beside.filter(b=>!b[2]).map(b=>[b[0],b[1],.8,b[0]%3])],o=[],f=[];
 for(let i=0;i<3000&&S0.length<Math.round(4*Q*Q);i++){const[x,y]=spot();if(free(x,y,48,36,18,got)&&S0.every(s=>Math.hypot(s[0]-x,s[1]-y)>480)){S0.push([x|0,y|0]);got.push([x,y,54,40,20])}}
 // mountains stand on the high land, close together
 for(let i=0;i<9000&&M.length<24*Q*Q;i++){const[x,y]=spot(),l=T(x,y),k=.7+rnd()*.4+l*.05;if(rnd()>[.06,.2,.7,1][l]*.6+(edge(at(x/C,y/C))?.8:0)+(M.some(m=>Math.hypot(m[0]-x,m[1]-y)<150)?.25:0))continue;if(free(x,y,60*k,100*k,10,got)&&M.every(m=>Math.abs(m[0]-x)>80||Math.abs(m[1]-y)>38)){M.push([x|0,y|0,+k.toFixed(2),rnd()*2|0])}}
 for(const m of M.slice(wall.M.length))got.push([m[0],m[1],66*m[2],70*m[2],24]);
 for(const[id,a]of Object.entries(ASSETS))if(a.on==='land')for(let i=0,n=0;i<1300&&n<Math.ceil(a.n*Q*Q);i++){const[x,y]=spot();if(free(x,y,a.w,a.h,a.d,got)&&A.every(q=>q[2]!==id||Math.hypot(q[0]-x,q[1]-y)>250)){A.push([x|0,y|0,id]);got.push([x,y,a.w,a.h,a.d+6]);n++}}
 const wood=(x,y)=>fbm(x,y,260,80);
 for(let i=0;i<16000&&t.length<330*Q*Q;i++){const[x,y]=spot();if(wood(x,y)>.1&&free(x,y,15,40,4,got)&&t.every(p=>Math.hypot(p[0]-x,(p[1]-y)*1.3)>25))t.push([x|0,y|0,+((.85+rnd()*.4)*Ky(y)).toFixed(2),rnd()*3|0])}
 for(let i=0;i<7000&&o.length<46*Q*Q;i++){const[x,y]=spot();if(wood(x,y)<-.06&&free(x,y,28,56,6,got)&&t.concat(o).every(p=>Math.hypot(p[0]-x,(p[1]-y)*1.3)>58))o.push([x|0,y|0,+((.85+rnd()*.3)*Ky(y)).toFixed(2),rnd()*3|0])}
 for(let i=0;i<900&&f.length<130*Q*Q;i++){const[x,y]=spot();if(free(x,y,12,10,4,got))f.push([x|0,y|0,rnd()*3|0])}
 // at sea: as near as possible to where it is wanted
 const sea=[],busy=[[hb[0],hb[1]+190,150]];for(const[id,l]of[...Object.entries(ASSETS).filter(([,a])=>a.on==='sea').map(([id,a])=>[id,a.at]),['compass',[[250,2850,1]]]])for(const[ax0,ay0,k]of l){const ax=sx(ax0),ay=sy(ay0);const w=((ASSETS[id]?.w||60)+22)*k;let b=null;for(let y=600;y<H-40;y+=16)for(let x=w+6;x<W-w-6;x+=16){const d=Math.hypot(x-ax,y-ay);if(b&&d>=b[2]||busy.some(q=>Math.hypot(q[0]-x,q[1]-y)<q[2]+w))continue;let ok=1;for(let a=-w;a<=w&&ok;a+=16)for(let c=-(ASSETS[id]?.h||60)*k-20;c<=40;c+=16)if(T(x+a,y+c)>=0||T(x+a,y+c-50)>=0&&c<-10)ok=0;if(ok)b=[x,y,d]}if(b){sea.push([id,b[0],b[1],k]);busy.push([b[0],b[1],w])}}
 const patch=(fn)=>{const g=new Float32Array(N);for(let c=0;c<N;c++)g[c]=L[c]<=0?-1:Math.min(fn(X(c)*C,Y(c)*C),(coast[c]-1.5)*.2);return outline(g,25)};
 const bridges=[];for(const e of ways){let on=0,s=[];e.pts.forEach((p,i)=>{if(!i||i===24)return;let m=1e9;for(const r of RP)m=Math.min(m,Math.hypot(r[0]-p[0],r[1]-p[1]));s.push([m,i])});const fine=even(e.pts,120);fine.forEach((p,i)=>{let m=1e9;for(const r of RP)m=Math.min(m,Math.hypot(r[0]-p[0],r[1]-p[1]));if(m<10){if(!on||on[0]>m){if(!on)bridges.push(on=[m,0,0,0]);const a=fine[Math.max(0,i-3)],b=fine[Math.min(119,i+3)];on[0]=m;on[1]=p[0]|0;on[2]=p[1]|0;on[3]=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI|0}}else if(m>26)on=0})}
 // 3D: a small ramp where a road climbs. rise: how much the ground below each step comes up towards it, 1 is all the way
 const rise=[1,2,3].map(k=>{const g=new Float32Array(N),f=w.F[k-1];for(const q of ramps)if(q.k===k)for(const[x,y,h]of q.l)for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++){const c=at(x/C,y/C)+a+b*NX,d=Math.hypot(X(c)*C-x,Y(c)*C-y),v=h*Math.max(0,Math.min(1,(36-d)/14));if(L[c]>0&&v>g[c])g[c]=v}return g});
 for(let i=0,n=0;i<9000&&n<70*Q*Q;i++){const[x,y]=spot(),c=at(x/C,y/C),k=T(x,y);if(k<0||k>2||!(w.F[k][c]>-.45&&w.F[k][c]<=-.05))continue;const id=rnd()<.6?'rocks':'bush';if(free(x,y,20,22,8,got)){A.push([x|0,y|0,id]);got.push([x,y,24,24,12]);n++}} // boulders and bushes at the foot of the cliffs
 const r1=a=>a.map(v=>v|0);

 return{w:W,h:H,lands:MINE.map((q,r)=>[q,outline(F[r],30),mid[r].map(v=>v|0)]),seed:w.seed,key:Object.fromEntries(PL.map(i=>[i,D.key[i]??i])),in:Object.fromEntries(PL.map(i=>[i,land(i)])),at:Object.fromEntries(Object.entries(G).map(([k,p])=>[k,r1(p)])),ways:[...ways.map(e=>({a:e.a,b:e.b,k:'r',...(e.s&&{s:1}),pts:e.pts.map(r1)})),...pass],links:w.links,coast:outline(L,18),grass:outline(L.map((v,c)=>v<=0?v:Math.min(v,(coast[c]-1.3)*.06)),14),levels:w.F.map((f,i)=>[outline(f,14),FACE[i+1]]),patches:[patch((x,y)=>fbm(x,y,330,90)-.16),patch((x,y)=>fbm(x,y,330,95)-.18),patch((x,y)=>.5-Math.hypot((x-mid[0][0])/660,(y-mid[0][1])/560)+fbm(x,y,240,97)*.5)],rivers:rivers.map(r=>({p:even(r.pts,Math.max(16,r.c.length*.9|0)).map(r1),...(r.sea&&{sea:1})})),bridges:bridges.map(b=>b.slice(1)),names,M,S0,A,t,o,f,sea,rise,told:{...told,...(lost&&{lack:lost})}}};
// the end: terrain.mjs takes everything up to here
