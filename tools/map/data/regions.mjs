import fs from 'fs';
const R=new URL('../../../',import.meta.url).pathname;process.chdir(new URL('.',import.meta.url).pathname);const B=await import(R+'book.js'),M=await import(R+'pieces.js'),{LIST}=await import(R+'pieces-data.js'),{Chess}=await import(R+'chess.js');
const ps=LIST.flatMap((_,k)=>M.pieces(k).map(p=>({...p,k}))),at=new Map(ps.map((p,i)=>[p.id,i]));
ps.forEach((p,i)=>{p.i=i;p.up=p.id?at.get(M.home(B.parent(p.id))):-1;p.n=p.id?B.kids(B.parent(p.id)).find(e=>e.to===p.id).n:0});
const CROSS=[42,58,26,43,13];
// order round the map: regions that share many positions lie side by side
const REG=[['Open Games',[8,9,31,34,54,62,73,119,120],26],['Sicilian',[0],58],['French',[6],58],['Caro-Kann',[4],58],['Wild Woods',[17,22,37,56],58],['London and Quiet Shores',[24,35,70,69,71,88,93,95,25,53,55,57],43],['Indian Lands',[12,14,28,33,66],13],["Queen's Gambit",[3,41,67],43],['English and Réti',[1,5,40],42]];
for(const p of ps){p.r=-1;if(CROSS.includes(p.i))continue;let q=p;for(;;){const r=REG.findIndex(g=>g[1].includes(q.i));if(r>=0){p.r=r;break}q=ps[q.up]}}
const seen=REG.map((_,r)=>ps.filter(p=>p.r===r).length);console.log(seen,seen.reduce((a,b)=>a+b)+CROSS.length);
// a road inside a region, or none for its first places
for(const p of ps)p.road=p.r>=0&&ps[p.up]?.r===p.r?p.up:-1;
// passages
const H=new Int32Array(B.N);for(let i=1;i<B.N;i++)H[i]=at.has(i)?i:H[B.parent(i)];
const P=new Map();for(let i=0;i<B.N;i++)for(const e of B.kids(i))if(B.parent(e.to)!==i&&H[e.to]!==H[i]){const a=at.get(H[i]),b=at.get(H[e.to]);if(ps[a].r<0||ps[b].r<0)continue;const k=Math.min(a,b)+','+Math.max(a,b),o=P.get(k)||{n:0,best:null};o.n+=e.n;if(!o.best||e.n>o.best.n)o.best={n:e.n,from:i,m:e.m,to:e.to};P.set(k,o)}
const anc=i=>{const o=[];while(i>=0){o.push(i);i=ps[i].up}return o};
const L=[...P].map(([k,o])=>{const[a,b]=k.split(',').map(Number);return{a,b,...o}}).filter(o=>!anc(o.a).includes(o.b)&&!anc(o.b).includes(o.a)).sort((x,y)=>y.n-x.n);
const kind=n=>n>=3000?0:n>=100?1:2;const cnt=[0,0,0];L.forEach(o=>cnt[kind(o.n)]++);console.log('bridges, tunnels, magic without crossroads',cnt,'between regions',[0,1,2].map(k=>L.filter(o=>kind(o.n)===k&&ps[o.a].r!==ps[o.b].r).length));
console.log('without any passage',ps.filter(p=>p.r>=0&&!L.some(o=>o.a===p.i||o.b===p.i)).map(p=>p.name));
console.log('Sicilian inside:',L.filter(o=>ps[o.a].r===1&&ps[o.b].r===1).slice(0,40).map(o=>`${o.a}-${o.b}:${o.n}`).join(' '));
const out=L.filter(o=>(ps[o.a].r===1)!==(ps[o.b].r===1));console.log('Sicilian to elsewhere',out.length,out.slice(0,14).map(o=>ps[o.a].name+' <-> '+ps[o.b].name+' '+o.n).join(' | '));
const san=(path)=>{const c=new Chess();return path.map(m=>c.move({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]}).san).join(' ')};
const two=o=>[san([...B.pathTo(o.best.from),o.best.m]),san(B.pathTo(o.best.to)),o.best.n,(()=>{const c=new Chess();for(const m of B.pathTo(o.best.to))c.move({from:m.slice(0,2),to:m.slice(2,4)});return c.fen().split(' ')[0]})()];
for(const o of[...out.slice(0,6),...L.filter(o=>ps[o.a].r===1&&ps[o.b].r===1).slice(0,8)])console.log(o.a,o.b,o.n,two(o).join(' // '));
// layout: a wheel first, then every place looks for room
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const N=ps.map(p=>({i:p.i,r:p.r,x:0,y:0,s:52}));let t=0;const tot=seen.reduce((a,b)=>a+Math.sqrt(b)+1.2,0);const ang=[];
REG.forEach((g,r)=>{const w=(Math.sqrt(seen[r])+1.2)/tot*Math.PI*2;ang[r]=t+w/2-Math.PI*.62;const kids=i=>ps.filter(p=>p.road===i),lv=(i)=>kids(i).reduce((a,k)=>a+lv(k.i),0)||1,tops=ps.filter(p=>p.r===r&&p.road<0),all=tops.reduce((a,p)=>a+lv(p.i),0);
 const put=(l,a0,a1,d)=>{const s=l.reduce((a,p)=>a+lv(p.i),0);let a=a0;for(const p of l){const b=a+(a1-a0)*lv(p.i)/s,m=(a+b)/2;N[p.i].x=Math.cos(m)*(500+d*110);N[p.i].y=Math.sin(m)*(500+d*110);put(kids(p.i),a,b,d+1);a=b}};put(tops,t-Math.PI*.62+w*.08,t+w*.92-Math.PI*.62,0);t+=w});
const cx=[[0,0],[Math.cos(ang[2])*190,Math.sin(ang[2])*190],[Math.cos(ang[0])*300,Math.sin(ang[0])*300],[Math.cos(ang[6])*170,Math.sin(ang[6])*170],[Math.cos(ang[6])*330,Math.sin(ang[6])*330]];CROSS.forEach((c,j)=>{N[c].x=cx[j][0];N[c].y=cx[j][1];N[c].fix=1});
REG.forEach((g,r)=>N.push({i:-1,r,x:Math.cos(ang[r])*640,y:Math.sin(ang[r])*640,s:92,mark:r}));
for(let it=0;it<900;it++){const f=1-it/1000;for(const a of N)if(!a.fix){const g=N.filter(b=>b.r===a.r),mx=g.reduce((s,b)=>s+b.x,0)/g.length,my=g.reduce((s,b)=>s+b.y,0)/g.length;a.x+=(mx-a.x)*.012*f;a.y+=(my-a.y)*.012*f;a.x*=1-.0035*f;a.y*=1-.0035*f;const u=a.i>=0?ps[a.i].road:-1;if(u>=0){const b=N[u],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,k=(d-104)/d*.12;a.x+=dx*k;a.y+=dy*k;b.x-=dx*k*.5;b.y-=dy*k*.5}}
 for(let x=0;x<N.length;x++)for(let y=x+1;y<N.length;y++){const a=N[x],b=N[y],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,min=(a.s+b.s)*(a.r===b.r?.98:1.9);if(d<min){const k=(min-d)/d/2*.7,q=a.fix?0:b.fix?2:1,z=b.fix?0:a.fix?2:1;a.x-=dx*k*q;a.y-=dy*k*q;b.x+=dx*k*z;b.y+=dy*k*z}}}
const X=N.map(n=>n.x),Y=N.map(n=>n.y),x0=Math.min(...X)-110,y0=Math.min(...Y)-110,W=Math.max(...X)+110-x0,HH=Math.max(...Y)+110-y0;console.log('map',W|0,HH|0);
const fen=p=>{const c=new Chess();for(const m of p.path)c.move({from:m.slice(0,2),to:m.slice(2,4)});return c.fen().split(' ')[0]};
const ex=(a,b)=>two(L.find(o=>o.a===Math.min(a,b)&&o.b===Math.max(a,b)));
fs.writeFileSync('regions.json',JSON.stringify({w:W|0,h:HH|0,cross:CROSS,reg:REG.map((g,r)=>({name:g[0],hub:g[2],tops:ps.filter(p=>p.r===r&&p.road<0).map(p=>p.i),mark:[N[ps.length+r].x-x0|0,N[ps.length+r].y-y0|0]})),p:ps.map(p=>[p.name,p.r,p.road,N[p.i].x-x0|0,N[p.i].y-y0|0,fen(p),M.names(p).size,p.n]),l:L.map(o=>[o.a,o.b,o.n])}));
const G=REG.map((g,r)=>({r:g[0],places:seen[r],to:REG.map((h,s)=>s===r?0:L.filter(o=>[ps[o.a].r,ps[o.b].r].sort().join()===[r,s].sort().join()).length)}));console.log(JSON.stringify(G));
