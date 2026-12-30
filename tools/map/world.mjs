// Makes the land and everything on it: node world.mjs [seed]. Writes data/world.json. Without a seed it tries many and keeps the best.
// 1 the land: heights from noise, the sea around it, rivers that run downhill. 2 the places settle: near water, on flat ground, close to the
// openings they belong to. 3 roads, one by one, each the cheapest way: climbing and bridges cost, an existing road is nearly free. 4 the small things.
import fs from 'fs';import{execFile}from'child_process';process.chdir(new URL('.',import.meta.url).pathname);
const T0=JSON.parse(fs.readFileSync('data/moves.json')),W=2496,H=3008,C=16,NX=W/C,NY=H/C,N=NX*NY,X=c=>c%NX,Y=c=>c/NX|0,at=(x,y)=>(y|0)*NX+(x|0),D8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
const {ASSETS}=new Function('const calm=1;'+fs.readFileSync('places.js')+fs.readFileSync('assets.js')+';return{ASSETS}')();
const ND=Object.fromEntries(T0.map(o=>[o.id,o])),PL=T0.filter(o=>typeof o.id==='number').map(o=>String(o.id));
// which places belong together: the moves of the book, then the same boards by other moves
const LINKS=PL.filter(i=>i!=='0').map(i=>{const w=[];let o=ND[i];do{w.unshift(o.w.replace(/^\w+: /,''));o=ND[o.up]}while(typeof o.id==='string');return{a:String(o.id),b:i,w}});
const MORE=['72 15','15 64','110 92','94 92','50 7','7 101','126 132','142 123','129 125','80 100'].map(s=>{const[a,b]=s.split(' ');return{a,b}});
const PASS=[...['32 47','64 133','7 80','72 2','142 143'].map(s=>[...s.split(' '),'t']),...['106 123','85 64','127 59','99 126'].map(s=>[...s.split(' '),'m'])];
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

const world=seed=>{let r0=seed*7919+13;const rnd=()=>(r0=r0*16807%2147483647)/2147483647;for(let i=0;i<5;i++)rnd();
 const tab=Array.from({length:4096},rnd),val=(x,y,o)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,s=u*u*(3-2*u),t=v*v*(3-2*v),h=(i,j)=>tab[((i*374761+j*668265+o*9973)>>>0)%4096];return((h(a,b)*(1-s)+h(a+1,b)*s)*(1-t)+(h(a,b+1)*(1-s)+h(a+1,b+1)*s)*t)*2-1},fbm=(x,y,s,o)=>val(x/s,y/s,o)*.6+val(x*2/s,y*2/s,o+1)*.27+val(x*4/s,y*4/s,o+2)*.13;
 const quant=(f,on,q)=>{const l=[];for(let c=0;c<N;c++)if(on(c))l.push(f[c]);l.sort((a,b)=>a-b);return l[l.length*q|0]};
 // 1 the land: a few overlapping humps, bent and frayed by noise
 const side=rnd()<.5?-1:1,hump=[[side*.1,-.02,.5],[-side*(.3+rnd()*.2),-.45-rnd()*.15,.36],[side*(.45+rnd()*.15),-.3-rnd()*.2,.38],[(rnd()-.5)*.6,.5+rnd()*.12,.4],[-side*(.4+rnd()*.15),.25+rnd()*.15,.32]],raw=new Float32Array(N);
 for(let c=0;c<N;c++){const x=(X(c)+.5)*C,y=(Y(c)+.5)*C,u=(x-W/2)/1020+.34*fbm(x,y,560,10),v=(y-1740)/1130+.28*fbm(x,y,560,20);let m=-9;for(const[a,b,r]of hump)m=Math.max(m,1-Math.hypot(u-a,v-b)/r);raw[c]=Math.min(m,1)*.8+.5*fbm(x,y,330,30)+.16*fbm(x,y,120,35)}
 const sea=quant(raw,c=>1,.635),L=raw.map(v=>v-sea),comp=new Int32Array(N);let best=0,size=0,k=0;for(let c=0;c<N;c++)if(L[c]>0&&!comp[c]){k++;const d=spread([c],n=>L[n]>0);let n=0;for(let q=0;q<N;q++)if(d[q]<1e8){comp[q]=k;n++}if(n>size){size=n;best=k}}
 let rim=0;for(let c=0;c<N;c++)if(L[c]>0){const x=X(c)*C,y=Y(c)*C;if(Math.min(x-60,W-60-x,y-500,H-250-y)<0)rim++}if(rim)return{bad:'touches the edge'};
 const main=c=>comp[c]===best,coast=spread(Array.from({length:N},(_,c)=>c).filter(c=>L[c]<=0));
 let E=new Float32Array(N);for(let c=0;c<N;c++){const x=X(c)*C,y=Y(c)*C;E[c]=L[c]<=0?-1:fbm(x,y,460,40)*.55+(1-y/H)*.75+Math.min(coast[c],14)/14*.55}
 for(let t=0;t<2;t++){const F=E.slice();for(let c=0;c<N;c++)if(L[c]>0){let s=0,n=0;for(const[a,b]of D8){const q=at(X(c)+a,Y(c)+b);if(L[q]>0){s+=E[q];n++}}if(n)F[c]=(E[c]+s)/(n+1)}E=F}
 const cut=[.4,.68,.87].map(q=>quant(E,main,q)),lev=c=>L[c]<=0?-1:Math.min(cut.filter((q,i)=>E[c]>q&&coast[c]>2+i*2).length,3),F=cut.map((q,i)=>{const f=new Float32Array(N);for(let c=0;c<N;c++)f[c]=L[c]<=0?-1:Math.min((E[c]-q)*6,(coast[c]-(2+i*2)-.5)*.3);return f});
 const tier=new Int8Array(N);for(let c=0;c<N;c++)tier[c]=L[c]<=0?-1:F.filter(f=>f[c]>0).length;
 const T=(x,y)=>{const a=x/C|0,b=y/C|0;return a<0||b<0||a>=NX||b>=NY?-1:tier[at(a,b)]},flat=(x,y,w,u=62,d=20)=>{const t=T(x,y);if(t<0)return 0;for(let a=-w;a<=w;a+=Math.max(8,w/3))for(let b=-u;b<=d;b+=12)if(T(x+a,y+b)!==t)return 0;return 1};
 const face=new Uint8Array(N);for(let c=0;c<N;c++)if(tier[c]>=0)for(let b=1;b<4;b++)if(Y(c)>=b&&tier[c-b*NX]>tier[c])face[c]=1;
 // rivers: from the sea upwards every spot learns where its water goes, so all of them arrive
 const down=new Int32Array(N).fill(-1),len=new Int32Array(N),hp=heap(),hs=new Uint8Array(N);for(let c=0;c<N;c++)if(L[c]<=0){hs[c]=1;hp.push(-9,c)}
 while(hp.n){const[h,c]=hp.pop();for(const[a,b]of D8){const x=X(c)+a,y=Y(c)+b;if(x<0||y<0||x>=NX||y>=NY)continue;const n=at(x,y);if(hs[n])continue;hs[n]=1;down[n]=c;len[n]=len[c]+1;hp.push(Math.max(h,E[n]+.16*fbm(x*C,y*C,120,50)),n)}}
 const wet=new Uint8Array(N),rivers=[];const src=Array.from({length:N},(_,c)=>c).filter(c=>main(c)&&tier[c]>=2&&flat(X(c)*C,Y(c)*C,40)).sort((a,b)=>len[b]-len[a]);
 for(const s of src){if(rivers.length>=3)break;const p=[];let c=s;while(c>=0&&L[c]>0&&!wet[c]){p.push(c);c=down[c]}if(p.length<(rivers.length?24:40)||p.some(q=>rivers.some(r=>r.c.some(z=>Math.hypot(X(z)-X(p[0]),Y(z)-Y(p[0]))<20))))continue;for(let i=0;i<3&&c>=0;i++){p.push(c);c=down[c]}p.forEach(q=>wet[q]=1);
  rivers.push({c:p,pts:smooth(p.filter((_,i)=>i%3===0||i===p.length-1).map(q=>[(X(q)+.5)*C,(Y(q)+.5)*C]),3)})}
 if(!rivers.length)return{bad:'no river'};
 for(const r of rivers)for(const[x,y]of r.pts)for(const[a,b]of[[0,0],[-9,0],[9,0],[0,-9],[0,9]]){const c=at((x+a)/C,(y+b)/C);if(L[c]>0)wet[c]=1}
 const river=spread(Array.from({length:N},(_,c)=>c).filter(c=>wet[c]));
 // 2 where people would settle
 let hb=null;for(let c=0;c<N;c++){const x=X(c)*C+8,y=Y(c)*C+8;if(!main(c)||!flat(x,y,48,40,18)||river[c]<6)continue;let ok=1;for(let a=-190;a<=32&&ok;a+=16)for(let b=130;b<=250;b+=16)if(T(x+a,y+b)>=0||y+b>H-30){ok=0;break}for(const a of[-104,104])if(!flat(x+a,y+20,34,20,10))ok=0;if(ok&&(!hb||y>hb[1]))hb=[x,y]}
 if(!hb)return{bad:'no harbour'};
 const sites=[];for(let c=0;c<N;c++){const x=X(c)*C+8,y=Y(c)*C+8;if(!main(c)||y<640||!flat(x,y,54,72,46)||river[c]<4||coast[c]<4)continue;const near=Math.min(river[c],coast[c]*1.2);sites.push([x,y,1.4-Math.abs(near-6)*.09-tier[c]*.12+rnd()*.5,c])}
 sites.sort((a,b)=>b[2]-a[2]);const S=[];const far=(a,b)=>Math.hypot((a[0]-b[0])/172,(a[1]-b[1])/200);for(const s of sites)if(far(s,hb)>1.05&&S.every(q=>far(q,s)>1))S.push(s);if(S.length<32)return{bad:'only '+S.length+' sites'};
 const who=PL.filter(i=>i!=='0'),pos={};let order=S.map((_,i)=>i);const p=i=>i==='0'?hb:S[order[who.indexOf(i)]],all=[...LINKS.map(l=>[l.a,l.b,1]),...MORE.map(l=>[l.a,l.b,.45])];
 const ix=Object.fromEntries(who.map((w,i)=>[w,i])),A=all.map(l=>[l[0]==='0'?-1:ix[l[0]],ix[l[1]],l[2]]),pt=i=>i<0?hb:S[order[i]];
 const crossing=(a,b,c,d)=>{const o=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]));return a!==c&&a!==d&&b!==c&&b!==d&&o(a,b,c)!==o(a,b,d)&&o(c,d,a)!==o(c,d,b)};
 const cost=()=>{let s=0;const l=A.map(a=>[pt(a[0]),pt(a[1])]);A.forEach((a,i)=>{const d=Math.hypot(l[i][0][0]-l[i][1][0],l[i][0][1]-l[i][1][1])/250;s+=a[2]*d*d;for(let j=0;j<i;j++)if(crossing(...l[i],...l[j]))s+=2.2*a[2]});for(let i=0;i<who.length;i++)s-=S[order[i]][2]*.5;
  const v=pt(ix[123]),b=pt(ix[125]),c=pt(ix[59]);s+=(v[1]-560)/190+(3-tier[v[3]])*1.2+Math.max(0,Math.min(river[b[3]],coast[b[3]])-5)*.25+tier[c[3]]*.2;return s};
 let now=cost(),top=now,keep=order.slice();for(let i=0,M=18000;i<M;i++){const a=rnd()*who.length|0,b=rnd()*order.length|0;if(a===b)continue;[order[a],order[b]]=[order[b],order[a]];const n=cost(),t=6*(1-i/M)**2+.02;if(n<now||rnd()<Math.exp((now-n)/t)){now=n;if(n<top){top=n;keep=order.slice()}}else[order[a],order[b]]=[order[b],order[a]]}
 order=keep;pos['0']=hb;for(const w of who)pos[w]=p(w).slice(0,2);
 // 3 roads: the cheapest way for each, one after the other
 const cell=i=>at(pos[i][0]/C,pos[i][1]/C),home=new Uint8Array(N),stop={};for(const i of PL){const c=cell(i);stop[c]=i;if(i==='0')continue;for(let b=(i==='123'?-9:-6);b<=-1;b++)for(let a=(i==='123'?-8:-4);a<=(i==='123'?8:4);a++){const q=c+b*NX+a;if(q>=0)home[q]=1}for(let b=1;b<=3;b++)for(let a=-3;a<=3;a++)if(home[c+b*NX+a]!==1&&Math.abs(a)<3-0&&b>0)home[c+b*NX+a]=2}
 for(const x of[-104,104])for(let a=-3;a<=3;a++)for(let b=-5;b<=1;b++)home[at((hb[0]+x)/C+a,(hb[1]+25)/C+b)]=1;
 const road=new Uint8Array(N),beside=new Uint8Array(N),wind=new Float32Array(N);for(let c=0;c<N;c++)wind[c]=1+2.6*Math.max(0,.3+val(X(c)/4.5,Y(c)/4.5,70));
 const by=spread(PL.map(cell)); // how far the nearest place is: a road forks well away from it, or leaves it on another side
 const build=(a,b)=>{const s=cell(a),e=cell(b),d=new Float64Array(N).fill(1e15),from=new Int32Array(N).fill(-1),h=heap();d[s]=0;h.push(0,s);while(h.n){const[k,c]=h.pop();if(k>d[c])continue;if(c===e)break;for(const[x,y]of D8){const n=c+y*NX+x;if(L[n]<=0||coast[n]<2||home[n]===1)continue;const l=Math.hypot(x,y),old=road[c]&&road[n];
   let w=l*(old?.1:wind[n]*(face[n]?3.2:1)*(beside[n]&&!road[n]?by[n]<9?6:2.2:1)*(home[n]===2?2.5:1))+(old?0:Math.abs(tier[n]-tier[c])*7+(wet[n]&&!wet[c]?16:0)+(road[n]&&!road[c]&&n!==e&&!stop[n]?1.5:0)+(!!road[n]!==!!road[c]&&by[n]<9&&n!==e&&c!==s?14:0));if(stop[n]&&n!==e)w+=9;
   if(d[c]+w<d[n]){d[n]=d[c]+w;from[n]=c;h.push(d[n],n)}}}
  if(from[e]<0)return null;const l=[e];while(l.at(-1)!==s)l.push(from[l.at(-1)]);l.reverse();for(const c of l){road[c]=1;for(const[x,y]of D8)beside[c+y*NX+x]=1}return l};
 const way=l=>Math.hypot(pos[l.a][0]-pos[l.b][0],pos[l.a][1]-pos[l.b][1]),todo=[...LINKS.slice().sort((a,b)=>way(a)-way(b)),...MORE];for(const l of todo){l.path=build(l.a,l.b);if(!l.path)return{bad:'no way '+l.a+'-'+l.b}}
 // where stretches of road meet there is a crossing; two that are nearly at the same spot become one
 const adj={};for(const l of todo)l.path.forEach((c,i)=>{if(i){const q=l.path[i-1];(adj[c]??=new Set).add(q);(adj[q]??=new Set).add(c)}});
 const isN=c=>stop[c]!==undefined||adj[c].size!==2,rep={},find=c=>rep[c]===undefined||rep[c]===c?c:find(rep[c]),segs=[];
 for(const c0 in adj){const c=+c0;if(!isN(c))continue;for(const n of adj[c]){const l=[c,n];while(!isN(l.at(-1))){const[a,b]=adj[l.at(-1)];l.push(a===l.at(-2)?b:a)}if(l[0]<l.at(-1)||l[0]===l.at(-1)&&l[1]<l.at(-2))segs.push(l)}}
 segs.sort((a,b)=>a.length-b.length);for(const l of segs){const a=find(l[0]),b=find(l.at(-1));if(a===b||l.length>(stop[a]!==undefined||stop[b]!==undefined?3:6))continue;if(stop[a]!==undefined&&stop[b]!==undefined)continue;stop[a]!==undefined?rep[b]=a:rep[a]=b}
 const id={},name=c=>{const r=find(c);return stop[r]??(id[r]??='J'+Object.keys(id).length)},xy=c=>[(X(c)+.5)*C,(Y(c)+.5)*C],atn={...pos},E2={};
 for(const l of segs){const a=name(l[0]),b=name(l.at(-1));if(a===b)continue;for(const[n,c]of[[a,l[0]],[b,l.at(-1)]])if(n[0]==='J')atn[n]??=xy(find(c));const k=[a,b].sort().join();if(E2[k]&&E2[k].n<=l.length)continue;E2[k]={a,b,n:l.length,l}}
 // a crossing with two ways is no crossing
 let ways=Object.values(E2);for(let go=1;go;){go=0;for(const n in atn)if(n[0]==='J'){const m=ways.filter(e=>e.a===n||e.b===n);if(m.length===2){const o=e=>e.a===n?e.b:e.a,x=o(m[0]),y=o(m[1]);if(x===y||ways.some(e=>e.a===x&&e.b===y||e.a===y&&e.b===x)){if(m[0].n+m[1].n>0&&x!==y){ways=ways.filter(e=>!m.includes(e));delete atn[n];go=1;break}continue}const f=m[0].a===n?[...m[0].l].reverse():m[0].l,g=m[1].a===n?m[1].l:[...m[1].l].reverse();ways=ways.filter(e=>!m.includes(e));ways.push({a:x,b:y,n:m[0].n+m[1].n,l:[...f,...g.slice(1)]});delete atn[n];go=1;break}if(m.length<2){ways=ways.filter(e=>!m.includes(e));delete atn[n];go=1;break}}}
 for(const e of ways){const m=e.l.slice(2,-2).map(xy),l=[atn[e.a],...m.filter((_,i)=>i%2===0),atn[e.b]];{const q=even(smooth(l,3),25),D=e.l.length*C;e.pts=q.map((p,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(24,i+1)],h=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=Math.sin(i/24*Math.PI)*Math.sin(i/24*Math.PI*Math.max(2,Math.round(D/110)))*Math.min(9,D*.03);return[+(p[0]-(b[1]-a[1])/h*w).toFixed(1),+(p[1]+(b[0]-a[0])/h*w).toFixed(1)]})}e.k='r'}
 // how each opening leads to the next over these roads
 const net={};for(const e of ways){(net[e.a]??=[]).push([e.b,e.n]);(net[e.b]??=[]).push([e.a,e.n])}
 const route=(a,b)=>{const d={[a]:0},f={},h=heap();h.push(0,a);while(h.n){const[k,c]=h.pop();if(c===b)break;if(k>d[c])continue;for(const[n,w]of net[c]||[]){const q=k+w+(n[0]!=='J'&&n!==b?6:0);if(!(d[n]<=q)){d[n]=q;f[n]=c;h.push(q,n)}}}if(d[b]===undefined)return null;const l=[b];while(l[0]!==a)l.unshift(f[l[0]]);return l};
 const links=LINKS.map(l=>({a:l.a,b:l.b,w:l.w,r:route(l.a,l.b)}));if(links.some(l=>!l.r))return{bad:'roads are not joined'};
 const deg={};for(const e of ways){deg[e.a]=(deg[e.a]||0)+1;deg[e.b]=(deg[e.b]||0)+1}for(const[a,b]of PASS){deg[a]++;deg[b]++}
 const many=Object.values(deg).filter(d=>d>4).length,J=Object.keys(atn).filter(n=>n[0]==='J').length,through=links.reduce((s,l)=>s+l.r.slice(1,-1).filter(n=>n[0]!=='J').length,0),long=ways.reduce((s,e)=>s+e.n,0);
 // two roads that leave a stop side by side: they should have been one
 const twins=Object.keys(atn).reduce((s,n)=>{const l=ways.filter(e=>e.a===n||e.b===n).map(e=>{const p=e.a===n?e.pts:[...e.pts].reverse();let d=0,k=1;for(;k<24&&(d+=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]))<80;k++);return p[k]});return s+l.reduce((t,p,i)=>t+l.slice(0,i).filter(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<50).length,0)},0);
 return{seed,twins,score:twins*40+many*40+through*4+top*.6+long*.03-Math.min(J,22),many,J,through,top:+top.toFixed(1),ways,links,at:atn,L,F,tier,T,flat,rivers,river,coast,main,rnd,fbm,face,wet,pos}};

const furnish=w=>{const{T,flat,rnd,fbm,tier,coast,L,ways,rivers}=w,G=w.at,rp=ways.flatMap(e=>e.pts),RP=rivers.flatMap(r=>r.pts),PLS=PL.map(i=>[...G[i],i]),J=Object.keys(G).filter(n=>n[0]==='J').map(n=>G[n]);
 const Ky=y=>.8+.24*(y-400)/2350,wideOf=i=>i==='123'?150:i==='59'?104:66,gates=[];
 const clear=(x,y,w,h,d)=>rp.every(p=>Math.abs(p[0]-x)>w+13||p[1]<y-h-10||p[1]>y+d+12)&&RP.every(p=>Math.abs(p[0]-x)>w+24||p[1]<y-h*.3-20||p[1]>y+d+22);
 const hb=G[0],kings=[-104,104].map(x=>[hb[0]+x,hb[1]+25,40,120,14]);
 const pass=PASS.map(([a,b,k])=>({a,b,k}));for(const e of pass)for(const s of['a','b']){const[x,y]=G[e[s]],q=({59:100,123:165}[e[s]]||80);let best=null;for(const dx of[1,-1,1.35,-1.35,1.7,-1.7])for(const dy of[-8,-40,14,-66,40]){const X0=x+dx*q,Y0=y+dy;if(T(X0,Y0)<0||gates.some(g=>Math.hypot(g[0]-X0,g[1]-Y0)<70))continue;const c=(clear(X0,Y0,26,44,6)?0:5)+(flat(X0,Y0,22,46,6)?0:3)+(PLS.some(p=>p[2]!==e[s]&&Math.abs(p[0]-X0)<100&&Y0>p[1]-130&&Y0<p[1]+90)?4:0)+(kings.some(k=>Math.abs(k[0]-X0)<80&&Math.abs(k[1]-Y0)<110)?12:0)+Math.abs(dy)/60+Math.abs(dx)*.3;if(!best||c<best[0])best=[c,X0,Y0]}best??=[0,x+q,y];e['p'+s]=[best[1]|0,best[2]|0];gates.push(e['p'+s])}
 const free=(x,y,w,h,d,taken=[],level=1)=>x>w&&x<W-w&&(level?flat(x,y,w,Math.min(62,h*.4+50),d+4):T(x-w,y)>=0&&T(x+w,y)>=0&&T(x,y)>=0)&&clear(x,y,w,h,d)&&PLS.every(([a,b,i])=>Math.abs(a-x)>w+wideOf(i)||y-h>b+76||y+d<b-(i==='123'?175:128))&&gates.every(g=>Math.abs(g[0]-x)>w+32||y-h>g[1]+10||y+d<g[1]-54)&&J.every(p=>Math.abs(p[0]+30-x)>w+36||y-h>p[1]+12||y+d<p[1]-58)&&taken.every(t=>Math.abs(t[0]-x)>(w+t[2])*.8||y-h*.8>t[1]+t[4]||y+d<t[1]-t[3]);
 const got=[...kings],spot=()=>{let c;do c=rnd()*N|0;while(L[c]<=0);return[X(c)*C+rnd()*C,Y(c)*C+rnd()*C]};
 const names=[];for(const[ax,ay,t]of[[600,2150,'Whispering Wood'],[1500,2050,'The Golden Vale'],[1300,900,'Stormwind'],[600,1200,'Embermoor']]){let b=null;const w=t.length*11.5;for(let c=0;c<N;c++){if(L[c]<=0)continue;const x=X(c)*C,y=Y(c)*C,d=Math.hypot(x-ax,y-ay);if((!b||d<b[2])&&d<620&&free(x,y,w,26,8,got))b=[x,y,d]}if(b){names.push([b[0],b[1],t]);got.push([b[0],b[1],w*1.3+30,40,16])}}
 const S0=[],M=[],A=[],t=[],o=[],f=[];
 for(let i=0;i<3000&&S0.length<4;i++){const[x,y]=spot();if(free(x,y,48,36,18,got)&&S0.every(s=>Math.hypot(s[0]-x,s[1]-y)>480)){S0.push([x|0,y|0]);got.push([x,y,54,40,20])}}
 // mountains stand on the high land, close together
 for(let i=0;i<9000&&M.length<46;i++){const[x,y]=spot(),l=T(x,y),k=.7+rnd()*.4+l*.05;if(rnd()>[.06,.2,.7,1][l]+(M.some(m=>Math.hypot(m[0]-x,m[1]-y)<150)?.25:0))continue;if(free(x,y,60*k,100*k,10,got)&&M.every(m=>Math.abs(m[0]-x)>80||Math.abs(m[1]-y)>38)){M.push([x|0,y|0,+k.toFixed(2),rnd()*2|0])}}
 for(const m of M)got.push([m[0],m[1],66*m[2],70*m[2],24]);
 for(const[id,a]of Object.entries(ASSETS))if(a.on==='land')for(let i=0,n=0;i<1300&&n<a.n;i++){const[x,y]=spot();if(free(x,y,a.w,a.h,a.d,got)&&A.every(q=>q[2]!==id||Math.hypot(q[0]-x,q[1]-y)>250)){A.push([x|0,y|0,id]);got.push([x,y,a.w,a.h,a.d+6]);n++}}
 const wood=(x,y)=>fbm(x,y,260,80);
 for(let i=0;i<16000&&t.length<330;i++){const[x,y]=spot();if(wood(x,y)>.1&&free(x,y,15,40,4,got)&&t.every(p=>Math.hypot(p[0]-x,(p[1]-y)*1.3)>25))t.push([x|0,y|0,+((.85+rnd()*.4)*Ky(y)).toFixed(2),rnd()*3|0])}
 for(let i=0;i<7000&&o.length<46;i++){const[x,y]=spot();if(wood(x,y)<-.06&&free(x,y,28,56,6,got)&&t.concat(o).every(p=>Math.hypot(p[0]-x,(p[1]-y)*1.3)>58))o.push([x|0,y|0,+((.85+rnd()*.3)*Ky(y)).toFixed(2),rnd()*3|0])}
 for(let i=0;i<900&&f.length<130;i++){const[x,y]=spot();if(free(x,y,12,10,4,got))f.push([x|0,y|0,rnd()*3|0])}
 // at sea: as near as possible to where it is wanted
 const sea=[],busy=[[hb[0]-120,hb[1]+190,110]];for(const[id,l]of[...Object.entries(ASSETS).filter(([,a])=>a.on==='sea').map(([id,a])=>[id,a.at]),['compass',[[250,2850,1]]]])for(const[ax,ay,k]of l){const w=((ASSETS[id]?.w||60)+22)*k;let b=null;for(let y=600;y<H-40;y+=16)for(let x=w+6;x<W-w-6;x+=16){const d=Math.hypot(x-ax,y-ay);if(b&&d>=b[2]||busy.some(q=>Math.hypot(q[0]-x,q[1]-y)<q[2]+w))continue;let ok=1;for(let a=-w;a<=w&&ok;a+=16)for(let c=-(ASSETS[id]?.h||60)*k-20;c<=40;c+=16)if(T(x+a,y+c)>=0||T(x+a,y+c-50)>=0&&c<-10)ok=0;if(ok)b=[x,y,d]}if(b){sea.push([id,b[0],b[1],k]);busy.push([b[0],b[1],w])}}
 const patch=(fn)=>{const g=new Float32Array(N);for(let c=0;c<N;c++)g[c]=L[c]<=0?-1:Math.min(fn(X(c)*C,Y(c)*C),(coast[c]-1.5)*.2);return outline(g,25)};
 // steps where a road comes down a cliff, a fall where a river does
 const drops=(pts,out)=>{for(const s of[1,-1]){const l=s>0?pts:[...pts].reverse();for(let i=1;i<l.length;i++){let a=l[i-1],b=l[i];const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4);for(let j=1;j<=n;j++){const p=[a[0]+(b[0]-a[0])*(j-1)/n,a[1]+(b[1]-a[1])*(j-1)/n],q=[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n],u=T(...p),v=T(...q);if(u>v&&v>=0){const h=FACE[u];let e=q,m=i,z=[q];for(let g=j;m<l.length&&e[1]-q[1]<h&&z.length<60;g++){const c=l[m-1],d=l[m],k=Math.ceil(Math.hypot(d[0]-c[0],d[1]-c[1])/4);if(g>k){m++;g=0;continue}e=[c[0]+(d[0]-c[0])*g/k,c[1]+(d[1]-c[1])*g/k];z.push(e)}out(q,z,h,u)}}}}};
 const steps=[],falls=[];for(const e of ways)drops(e.pts,(q,z,h)=>{if(z.at(-1)[1]-q[1]<14)return;for(let y=-6;y<=h;y+=8){const p=z.find(r=>r[1]-q[1]>=y);if(!p)break;steps.push([+p[0].toFixed(1),+(q[1]+y).toFixed(1)])}});
 for(const r of rivers)drops(r.pts,(q,z,h)=>{if(z.at(-1)[1]-q[1]>h*.6&&!falls.some(f=>Math.hypot(f[0]-q[0],f[1]-q[1])<60))falls.push([q[0]|0,q[1]|0,h])});
 const bridges=[];for(const e of ways){let on=0,s=[];e.pts.forEach((p,i)=>{if(!i||i===24)return;let m=1e9;for(const r of RP)m=Math.min(m,Math.hypot(r[0]-p[0],r[1]-p[1]));s.push([m,i])});const fine=even(e.pts,120);fine.forEach((p,i)=>{let m=1e9;for(const r of RP)m=Math.min(m,Math.hypot(r[0]-p[0],r[1]-p[1]));if(m<10){if(!on||on[0]>m){if(!on)bridges.push(on=[m,0,0,0]);const a=fine[Math.max(0,i-3)],b=fine[Math.min(119,i+3)];on[0]=m;on[1]=p[0]|0;on[2]=p[1]|0;on[3]=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI|0}}else if(m>26)on=0})}
 const lim=(q,i)=>q; const r1=a=>a.map(v=>v|0);
 return{seed:w.seed,at:Object.fromEntries(Object.entries(G).map(([k,p])=>[k,r1(p)])),ways:[...ways.map(e=>({a:e.a,b:e.b,k:'r',pts:e.pts})),...pass],links:w.links,coast:outline(L,3),grass:outline(L.map((v,c)=>v<=0?v:Math.min(v,(coast[c]-1.3)*.06)),3),levels:w.F.map((f,i)=>[outline(f,14),FACE[i+1]]),patches:[patch((x,y)=>fbm(x,y,330,90)-.16),patch((x,y)=>fbm(x,y,330,95)-.18),patch((x,y)=>.5-Math.hypot((x-1550)/660,(y-2050)/560)+fbm(x,y,240,97)*.5)],rivers:rivers.map(r=>even(r.pts,Math.max(12,r.c.length/2|0)).map(r1)),falls,steps,bridges:bridges.map(b=>b.slice(1)),names,M,S0,A,t,o,f,sea}};
// three at a time look for the best land, then that one is made
const[seed,from]=process.argv.slice(2),say=w=>`${w.seed} score ${w.score.toFixed(1)}, side by side ${w.twins}, over 4 ways ${w.many}, crossings ${w.J}, through a place ${w.through}`;
if(seed==='try'){let b=null;const t0=Date.now();for(let s=+from;Date.now()-t0<42000;s+=3){const w=world(s);if(!w.bad&&(!b||w.score<b.score))b=w}console.log(b?`${b.score} ${b.seed}`:'')}
else{const best=seed||(await Promise.all([1,2,3].map(k=>new Promise(d=>execFile('node',['world.mjs','try',k],(e,o)=>{if(e)throw e;d(o.trim().split(' ').map(Number))}))))).filter(x=>x.length>1).sort((a,b)=>a[0]-b[0])[0][1],b=world(+best);
 if(b.bad)throw b.bad;fs.writeFileSync('data/world.json',JSON.stringify(furnish(b)));console.log(say(b))}
