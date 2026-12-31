// The land around the network: a part of terrain.mjs, which puts the generator's noise, cliffs and valleys in where the marks are
const world=seed=>{let r0=seed*7919+13+RG*104729;const rnd=()=>(r0=r0*16807%2147483647)/2147483647;for(let i=0;i<5;i++)rnd();
/*noise*/
 const ids=Object.keys(pos0),pos={},put=(i,p)=>pos[i]=p;
 // only who is joined to whom comes from the network. The whole plan is bent like a sheet of rubber, so that no roads cross, and then every place looks for a spot of its own nearby, not too close to the others
 for(const i of ids){const[x,y]=pos0[i],f=(o,s)=>fbm(x,y,s,o);put(i,[x+330*f(110,1050)+130*f(130,420),y+330*f(120,1050)+130*f(140,420)])}
 const links=NET.roads.flatMap((r,i)=>pos[name[r.a]]&&pos[name[r.b]]?[[name[r.a],name[r.b],r.kind,i]]:[]),turn=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]),cross=(a,b,c,d)=>turn(a,b,c)*turn(a,b,d)<0&&turn(c,d,a)*turn(c,d,b)<0,
  toLine=(p,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*u+(p[1]-a[1])*v)/(u*u+v*v)));return Math.hypot(p[0]-a[0]-u*t,p[1]-a[1]-v*t)};
 {const mine=Object.fromEntries(ids.map(i=>[i,links.filter(l=>l[0]===i||l[1]===i)])),size=i=>i[0]==='J'?.6:1;
  const cost=(i,p)=>{let s=0;for(const j of ids)if(j!==i){const d=Math.hypot(p[0]-pos[j][0],(p[1]-pos[j][1])*.95),m=185*(size(i)+size(j))/2;if(d<m)s+=((m-d)/22)**2}
   for(const l of mine[i]){const o=l[0]===i?l[1]:l[0],q=pos[o],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d>330)s+=((d-330)/45)**2;if(d<150)s+=((150-d)/20)**2;for(const m of links)if(!m.includes(i)&&!m.includes(o)&&cross(p,q,pos[m[0]],pos[m[1]]))s+=400;for(const j of ids)if(j!==i&&j!==o){const e=toLine(pos[j],p,q);if(e<95)s+=((95-e)/18)**2}
    for(const m of mine[i])if(m!==l){const z=pos[m[0]===i?m[1]:m[0]],a=Math.abs(Math.atan2(turn(p,q,z),(q[0]-p[0])*(z[0]-p[0])+(q[1]-p[1])*(z[1]-p[1])));if(a<.7)s+=((.7-a)*7)**2}}
   for(const m of links)if(!m.includes(i)){const e=toLine(p,pos[m[0]],pos[m[1]]);if(e<95)s+=((95-e)/18)**2}
   return s-1.6*val(p[0]/130,p[1]/130,200+(i[0]==='J'?1:0))};
  for(let t=0;t<14;t++)for(const i of ids){let b=[cost(i,pos[i]),pos[i]];for(let k=0;k<7;k++){const a=rnd()*6.283,d=(90-5*t)*rnd(),p=[pos[i][0]+Math.cos(a)*d,pos[i][1]+Math.sin(a)*d],c=cost(i,p);if(c<b[0])b=[c,p]}put(i,b[1])}}
 const crossed=links.reduce((s,l,i)=>s+links.slice(0,i).filter(m=>!m.includes(l[0])&&!m.includes(l[1])&&cross(pos[l[0]],pos[l[1]],pos[m[0]],pos[m[1]])).length,0);if(crossed)return{bad:crossed+' roads cross'};
 const hub=pos[HUB],cells=on=>Array.from({length:N},(_,c)=>c).filter(on),xy=c=>[(X(c)+.5)*C,(Y(c)+.5)*C],cell=p=>at(p[0]/C,p[1]/C);
 const ways=links.map(([a,b,s,i])=>({a,b,k:'r',i,s,pts:Array.from({length:25},(_,j)=>[0,1].map(z=>pos[a][z]+(pos[b][z]-pos[a][z])*j/24))}));
 // how far every spot is from the nearest road, and to which end of it it belongs
 const far=new Float32Array(N).fill(1e9),own=Array(N).fill(HUB),lane=new Int32Array(N).fill(-1);ways.forEach((e,z)=>e.pts.forEach((p,j)=>{const x=p[0]/C|0,y=p[1]/C|0;for(let b=-24;b<=24;b++)for(let a=-24;a<=24;a++){const c=c0(x+a,y+b);if(c<0)continue;const q=xy(c),d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<far[c]){far[c]=d;own[c]=j<12?e.a:e.b;lane[c]=z}}}));
 // 1 the land reaches past the roads, sometimes more and sometimes less. No lakes and no narrow inlets; the harbour gets open water in front of it
 let on=Uint8Array.from(far,(d,c)=>{const[x,y]=xy(c);return d<Math.max(150,205+120*fbm(x,y,520,30)+60*fbm(x,y,170,35))?1:0});
 {const a=spread(cells(c=>on[c])),b=spread(cells(c=>a[c]>7));on=on.map((_,c)=>b[c]>7?1:0);
  for(let k=0;k<40;k++)for(let a=-13;a<=13;a++){const x=(hub[0]/C|0)+a+Math.round(4*val(k/7,3,90)),y=(hub[1]/C|0)+k+7,c=c0(x,y);if(c>=0&&far[c]>84)on[c]=0}
  const sea=spread(cells(c=>!on[c]&&(!X(c)||!Y(c)||X(c)===NX-1||Y(c)===NY-1)),c=>!on[c]);on=on.map((_,c)=>sea[c]>1e8?1:0);
  const isle=spread([cell(hub)],c=>on[c]);on=on.map((v,c)=>isle[c]<1e8?1:0)}
 const signed=(on,k)=>{const a=spread(cells(c=>!on[c])),b=spread(cells(c=>on[c]));let g=Float32Array.from(on,(v,c)=>v?a[c]-.5:.5-b[c]);for(let t=0;t<k;t++)g=g.map((v,c)=>{let s=v,n=1;for(const[x,y]of D8){const q=c+x+y*NX;if(q>=0&&q<N){s+=g[q];n++}}return s/n});return g};
 const L=signed(on,5).map(v=>v*.12),coast=spread(cells(c=>L[c]<=0)),main=c=>L[c]>0;
 // 2 how high every place lies: its neighbours by road and those close to it are at most one step away, and nobody stands alone on a step
 const near=Object.fromEntries(ids.map(i=>[i,[]])),beside={};for(const e of ways){near[e.a].push(e.b);near[e.b].push(e.a)}for(const i of ids)beside[i]=ids.filter(j=>j!==i&&Math.hypot(pos[i][0]-pos[j][0],pos[i][1]-pos[j][1])<330);
 let up=Object.fromEntries(ids.map(i=>[i,fbm(...pos[i],760,40)*1.3+Math.min(coast[cell(pos[i])],34)/34*.8+(1-pos[i][1]/H)*.35]));for(let t=0;t<4;t++)up=Object.fromEntries(ids.map(i=>[i,(up[i]+near[i].reduce((s,j)=>s+up[j],0))/(near[i].length+1)]));
 const row=Object.values(up).sort((a,b)=>a-b),mark=[.36,.66,.86].map(q=>row[row.length*q|0]),high=Object.fromEntries(ids.map(i=>[i,i===HUB?0:Math.min(mark.filter(m=>up[i]>m).length,[0,1,2,3].filter(k=>!k||coast[cell(pos[i])]>10+k*4).at(-1))]));
 for(let t=0;t<12;t++)for(const i of ids){const l=near[i].map(j=>high[j]);if(i!==HUB&&l.length&&!l.includes(high[i]))high[i]=Math.max(...l)<high[i]?Math.max(...l):Math.min(...l);high[i]=Math.min(high[i],...near[i].concat(beside[i]).map(j=>high[j]+1))}
 const F=[0,1,2].map(k=>Float32Array.from(own,(i,c)=>L[c]<=0?-1:high[i]>k?1:-1));
/*cliffs*/
 // every place stands on level ground
 const level=()=>{for(const i of ids){const[x,y]=pos[i],J=i[0]==='J',w=J?26:70,h=J?26:88,d=J?26:44;for(let b=-14;b<=14;b++)for(let a=-14;a<=14;a++){const c=c0((x/C|0)+a,(y/C|0)+b);if(c<0||L[c]<=0)continue;const[u,v]=xy(c),q=Math.max(Math.abs(u-x)-w,y-h-v,v-y-d);if(q<16)F.forEach((f,k)=>{const s=high[i]>k?1:-1;f[c]=s*Math.max(s*f[c],q<0?.3:.08)})}}count()};level();
 // 3 rivers: each spot learns the cheapest way to the sea. Places are in the way, and a road is crossed, not followed
 const down=new Int32Array(N).fill(-1),len=new Int32Array(N),price=new Float32Array(N).fill(1e9),hp=heap(),done=new Uint8Array(N),by=spread(ids.filter(i=>i[0]!=='J').flatMap(i=>[-4,-2,0,1].map(b=>cell(pos[i])+b*NX))),fork=spread(ids.filter(i=>i[0]==='J').map(i=>cell(pos[i])));for(const c of cells(c=>L[c]<=0)){price[c]=0;hp.push(0,c)}
 while(hp.n){const[h,c]=hp.pop();if(done[c])continue;done[c]=1;for(const[a,b]of D8){const n=c0(X(c)+a,Y(c)+b);if(n<0||done[n]||L[n]<=0||by[n]<6||fork[n]<4||Math.hypot(X(n)*C-hub[0],Y(n)*C-hub[1])<330)continue;const[x,y]=xy(n),w=h+Math.hypot(a,b)*(1+2.4*Math.max(0,.4+fbm(x,y,130,50))+(far[n]<44?7:0)+(by[n]<9?4:0))+(tier[n]<tier[c]?40:0);if(w<price[n]){price[n]=w;down[n]=c;len[n]=len[c]+1;hp.push(w,n)}}}
 const wet=new Uint8Array(N),rivers=[];for(const s of cells(c=>price[c]<1e8&&tier[c]>=1&&far[c]>60&&by[c]>7).sort((a,b)=>len[b]+tier[b]*12-len[a]-tier[a]*12)){if(rivers.length>=Math.round(2.2*Q*Q))break;const p=[];let c=s;while(c>=0&&L[c]>0&&!wet[c]){p.push(c);c=down[c]}if(p.length<(rivers.length?20:26)||p.some(q=>rivers.some(r=>r.c.some(z=>Math.hypot(X(z)-X(p[0]),Y(z)-Y(p[0]))<24))))continue;for(let i=0;i<3&&c>=0;i++){p.push(c);c=down[c]}p.forEach(q=>wet[q]=1);
  rivers.push({c:p,...stream(p.map(xy),T,L[p.at(-1)]<=0,rivers.flatMap(r=>r.pts))})}
/*valleys*/
 level();const river=spread(cells(c=>wet[c]));
 // 4 every road looks for its way over the ground, as in the generator, but only through the strip of land that is nearer to it than to any other road: so roads wind and never cross
 {const home=Array(N).fill('');for(const i of ids)if(i[0]!=='J'&&i!==HUB)for(let b=-5;b<=1;b++)for(let a=-3;a<=3;a++){const c=c0((pos[i][0]/C|0)+a,(pos[i][1]/C|0)+b);if(c>=0)home[c]=i}
  const wind=Float32Array.from(home,(_,c)=>1+5*Math.max(0,.3+val(X(c)/5,Y(c)/5,70))),edge=spread(cells(c=>L[c]>0&&D8.some(([x,y])=>tier[c+x+y*NX]!==tier[c]))),rim=spread(cells(c=>D8.some(([x,y])=>{const n=c+x+y*NX;return n>=0&&n<N&&lane[n]!==lane[c]})));wet.fill(0);for(const r of rivers)for(const p of r.pts)for(const[a,b]of[[0,0],[-9,0],[9,0],[0,-9],[0,9]]){const c=at((p[0]+a)/C,(p[1]+b)/C);if(L[c]>0)wet[c]=1}const water=spread(cells(c=>wet[c]));
  ways.forEach((e,z)=>{const s=cell(pos[e.a]),t=cell(pos[e.b]),d=new Map([[s,0]]),from=new Map,h=heap();h.push(0,s);while(h.n){const[k,c]=h.pop();if(k>d.get(c))continue;if(c===t)break;for(const[x,y]of D8){const n=c0(X(c)+x,Y(c)+y);if(n<0||L[n]<=0||coast[n]<2)continue;const p=xy(n),close=Math.min(Math.hypot(p[0]-pos[e.a][0],p[1]-pos[e.a][1]),Math.hypot(p[0]-pos[e.b][0],p[1]-pos[e.b][1]))<70;if(lane[n]!==z&&!close||home[n]&&home[n]!==e.a&&home[n]!==e.b)continue;
    const w=k+Math.hypot(x,y)*(wind[n]*(water[n]<3?1.8:1)*(edge[n]<4?2.6:1)*(home[n]?1.6:1)*(!close&&rim[n]<3?3:1))+Math.abs(tier[n]-tier[c])*45+(wet[n]?wet[c]?4:16:0);if(!(d.get(n)<=w)){d.set(n,w);from.set(n,c);h.push(w,n)}}}
   if(!from.has(t)){e.lost=1;return}const l=[t];while(l[0]!==s)l.unshift(from.get(l[0]));e.pts=even(smooth([pos[e.a],...l.slice(2,-2).map(xy).filter((_,i)=>i%2===0),pos[e.b]],3),25)})}
 const meet=ways.reduce((s,e,i)=>s+ways.slice(0,i).filter(o=>{const l=e.pts,m=o.pts;for(let i=1;i<25;i++)for(let j=1;j<25;j++)if(cross(l[i-1],l[i],m[j-1],m[j])&&![e.a,e.b].some(n=>(n===o.a||n===o.b)&&Math.hypot(l[i][0]-pos[n][0],l[i][1]-pos[n][1])<60))return 1}).length,0);
 // where a road climbs, and where a river falls
 const steps=[],falls=[];let bumps=0;for(const e of ways){const l=even(e.pts,90),t=l.map(p=>T(...p));let was=0;for(let i=1;i<90;i++)if(t[i]!==t[i-1]){const s=t[i]-t[i-1];if(was&&was*s<0)bumps++;was=s;steps.push([...l[i].map(Math.round),Math.round(Math.atan2(l[i][1]-l[i-1][1],l[i][0]-l[i-1][0])*180/Math.PI)+(s>0?180:0),Math.max(t[i],t[i-1])])}}
 rivers.forEach((r,i)=>{for(let j=1;j<r.pts.length;j++){const a=T(...r.pts[j-1]),b=T(...r.pts[j]);if(b>=0&&b<a)falls.push([r.pts[j][0]|0,r.pts[j][1]|0,FACE[a],i])}});
 const crooked=ids.filter(i=>T(...pos[i])!==high[i]).length,sunk=ways.reduce((s,e)=>s+e.pts.filter(p=>T(...p)<0).length,0),bathing=ids.filter(i=>i[0]!=='J'&&rivers.some(r=>r.pts.some(p=>Math.abs(p[0]-pos[i][0])<56&&p[1]>pos[i][1]-70&&p[1]<pos[i][1]+20))).length;
 if(meet||crooked||sunk||bathing||ways.some(e=>e.lost))return{bad:JSON.stringify({meet,crooked,sunk,bathing,lost:ways.filter(e=>e.lost).length})};
 return{seed,at:pos,ways,links:[],L,F,tier,T,flat,rivers,river,coast,main,rnd,fbm,wet,pos,steps,falls,told:{places:PL.length,roads:ways.length,rivers:rivers.length,steps:[0,1,2,3].map(k=>ids.filter(i=>high[i]===k).length),climbs:steps.length,'up and down on one road':bumps,winding:+(ways.reduce((s,e)=>s+e.pts.reduce((t,p,i)=>i?t+Math.hypot(p[0]-e.pts[i-1][0],p[1]-e.pts[i-1][1]):0,0)/Math.hypot(e.pts[0][0]-e.pts[24][0],e.pts[0][1]-e.pts[24][1]),0)/ways.length).toFixed(2)}}};
const c0=(x,y)=>x<0||y<0||x>=NX||y>=NY?-1:y*NX+x;
