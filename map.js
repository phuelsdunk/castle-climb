// The opening map: three continents with nine lands, every place is a piece (pieces.js), and you walk your piece from one to the next. The land comes from land/*.json (made by tools/map), the drawings from land.js, names and texts from land-data.js.
// One world that scrolls: every continent is drawn once, when it comes near the screen, below one small picture of the fog, and what changes (places, names, arrows, your piece) stands on top.
// Every place is a level. One good climb finishes it, and the roads to its next levels appear (order()); one with the other colour as well opens its tunnel or magic gate.
// S.mp: at: the key of the place you are at, b: places you have been to, s: places a chest showed you from far away, c: the colour of the first try, t: tries that didn't work, r: the puzzles on the roads, d: the day the last one came by itself. A place with a good climb counts as visited, so older saves open what they have.
// Nothing here tells you which opening a place is: you find out by playing it. Its name stands on the map after your first good climb there (or without the fog).
// Roads and crossings aren't saved: they follow from the levels that are finished.
import {LANDS,REGIONS,PLACES,QUESTS,WORLD} from './land-data.js';
import {DR,ground,near,cave,magic,post,won,chest,camp,ASSETS} from './land.js';
import {esc} from './explain.js';
const calm=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches,wait=t=>new Promise(r=>setTimeout(r,t));
const json=async f=>{const r=await fetch('land/'+f+'.json');if(!r.ok)throw Error(f);return r.json()};
const node=i=>i[0]==='J',other=(e,i)=>e.a===i?e.b:e.a,back=l=>[...l].reverse(),NM=i=>PLACES[i][1];
const two=(t,n)=>t.split(' ').reduce((a,w)=>{const l=a.at(-1);l&&(l+' '+w).length<=n?a[a.length-1]=l+' '+w:a.push(w);return a},[]);
const same=l=>{let n=0;while(l.length&&l[0][n]!==undefined&&l.every(w=>w[n]===l[0][n]))n++;return n};
const wind=l=>['east','south-east','south','south-west','west','north-west','north','north-east'][(Math.round(Math.atan2(l[24][1]-l[0][1],l[24][0]-l[0][0])/Math.PI*4)+8)%8];
/* Puzzles wait on the roads. r: 'continent:road' to {t: since when, k: which of QUESTS, i: its puzzle once you have looked, p: you sneaked past, m: you missed it}.
 One comes with most new roads and one every day, for BACK days at most when you were away. After BORED days it gets bored and leaves. One you missed stays until it is solved cleanly, here or in a puzzle camp */
export const BORED=7,BACK=3,MOST=6,DAY=864e5;
export const tidy=(r,miss,now)=>{for(const k in r)if(r[k].m?!miss.includes(r[k].i):now-r[k].t>BORED*DAY)delete r[k];return MOST-Object.values(r).filter(v=>!v.m).length};
// the last level on the way to a place that you can get to. It is finished before anything behind it appears
export const blocker=(trails,to,can)=>{const up=Object.fromEntries(trails.filter(t=>t.tree).map(t=>[t.b,t.a]));for(let i=to;i!==undefined;i=up[i])if(can(i))return i};
export const TRIES=3; // after that many the road appears without a win, so that nobody is stuck
/* which level opens which. Without an order the crossings would lead past the levels to half a continent. It grows from the harbour: every place belongs to one that is near by road, sooner to the opening it comes from, about three to each, and hardly any to rest, the places that collect odd moves.
 Returns the trails: the roads w from a to b, tree: finishing a opens b. The others join two levels that are both finished, so that you can walk in circles */
export function order(w,hub,rest=[]){const nb={},near={},n={},trails=[],kin=new Set(w.links.map(l=>l.a+'>'+l.b));
 w.ways.forEach((e,i)=>{if(e.k!=='r')return;const d=e.pts.reduce((s,p,i)=>i?s+Math.hypot(p[0]-e.pts[i-1][0],p[1]-e.pts[i-1][1]):0,0);(nb[e.a]??=[]).push([e.b,i,d]);(nb[e.b]??=[]).push([e.a,i,d])});
 for(const s in w.in){const d={[s]:0},p={[s]:[]},q=[s],o=near[s]={};while(q.length){q.sort((a,b)=>d[a]-d[b]);const i=q.shift();if(i!==s&&!node(i)){o[i]={d:d[i],w:p[i]};continue}for(const[j,k,l]of nb[i])if(!(d[j]<=d[i]+l)){d[j]=d[i]+l;p[j]=[...p[i],k];if(!q.includes(j))q.push(j)}}}
 const from={[hub]:hub};for(;;){let best=null;for(const a in from)for(const b in near[a])if(!(b in from)){const k=n[a]||0,c=near[a][b].d*(kin.has(a+'>'+b)?.4:1)+k*60+(k>2?1500:0)+(rest.includes(a)&&a!==hub?1500:0);if(!best||c<best[0])best=[c,a,b]}if(!best)break;const[,a,b]=best;from[b]=a;n[a]=(n[a]||0)+1;trails.push({a,b,w:near[a][b].w,tree:true})}
 for(const a in near)for(const b in near[a])if(+a<+b&&from[a]!==b&&from[b]!==a)trails.push({a,b,w:near[a][b].w});return trails}
const NEAR=.645,WIDE=.42,FAR=.17,SOFT=10,STOP=8; // the size on the screen: normal, from where on small things and buttons are left out, and place names too. SOFT: how much smaller the picture of the fog is. STOP: where on a road (0 to 24) you stand in front of its puzzle, which is at 12
// x: what app.js lends. pieces(): all pieces in the order of LIST with their state, climb(i)
export function map(x,{pieces,climb}){const{$}=x,view=$('mview'),stage=$('mstage'),mist=$('mist'),ink=mist.getContext('2d'),S=()=>x.S().mp;
 let all=null,c=null,ps=[],here='',last='',fog=true,busy=false,fresh=[],trip=null,meet=null,tent='',Z=NEAR; // c: the continent you are on, trip: the ship lane you are sailing, meet: the puzzle you stand at (e: its road, rest: the way after it), tent: the place whose puzzle camp is open, Z: the size now
 const L=LANDS.map((l,n)=>({n,at:l.at,hub:String(l.hub),ground:$('mg'+n),live:$('ml'+n),on:null,grow:[]}));
 const G=i=>c.w.at[i],of=i=>c.w.ways.filter(e=>e.a===i||e.b===i),key=i=>ps[i].key;
 // hit: finished once, both: with both colours, free: its roads are there. The harbours are where you begin, so theirs always are. on: the roads that are there, grow: those that have just appeared
 const been=i=>!node(i)&&!!(S().b[key(i)]||ps[i].got),hit=i=>!node(i)&&(ps[i].got>0||ps[i].built),both=i=>!node(i)&&(ps[i].built||ps[i].by.every(n=>n>0)),free=i=>hit(i)||LANDS.some(l=>l.hub===+i)||S().t[key(i)]>=TRIES;
 const links=o=>{const was=o.on;o.on=new Set();o.shown=new Set();for(const t of o.trails){if(t.tree?free(t.a)||been(t.b):free(t.a)&&free(t.b)){for(const i of t.w)o.on.add(i);if(t.tree&&free(t.a))o.shown.add(t.b)}}
  for(const i of o.on)for(const j of[o.w.ways[i].a,o.w.ways[i].b])if(node(j))o.shown.add(j);o.grow=was?[...o.on].filter(i=>!was.has(i)):[];for(const e of o.ground.querySelectorAll('[data-w]'))e.style.display=!fog||o.on.has(+e.dataset.w)?'':'none'};
 const known=(i,o=c)=>!fog||been(i)||o.shown.has(i)||!node(i)&&!!S().s[key(i)],open=(e,o=c)=>(e.k==='r'?o.on.has(o.w.ways.indexOf(e)):both(e.a)||both(e.b)),gate=(i,e)=>e.a===i?e.pa:e.pb;
 const load=o=>o.p??=json(o.n).then(w=>{o.w=w;o.K=near(w);for(const e of[o.ground,o.live]){e.setAttribute('viewBox',`0 0 ${w.w} ${w.h}`);e.style.cssText=`left:${o.at[0]/WORLD[0]*100}%;top:${o.at[1]/WORLD[1]*100}%;width:${w.w/WORLD[0]*100}%;height:${w.h/WORLD[1]*100}%`}o.ground.innerHTML=ground(o.n,w,LANDS[o.n],REGIONS);o.trails=order(w,o.hub,ps.flatMap((p,i)=>p.rest?[String(i)]:[]))},e=>{o.p=null;throw e});
 // a continent is drawn when it comes near the screen
 const seen=()=>{if($('openings').hidden)return;for(const o of L)if(!o.p){const s=all.lands[o.n],l=o.at[0]*Z+stage.offsetLeft-view.scrollLeft,t=o.at[1]*Z+stage.offsetTop-view.scrollTop;if(l<view.clientWidth+200&&t<view.clientHeight+200&&l+s.w*Z>-200&&t+s.h*Z>-200)load(o).then(()=>{links(o);draw(o)},()=>{})}};
 view.addEventListener('scroll',seen,{passive:true});mist.width=WORLD[0]/SOFT;mist.height=WORLD[1]/SOFT;
 const at=i=>{here=i;if(!node(i)){last=i;const m=S();m.at=key(i);m.b[key(i)]=1}};
 const where=k=>all.lands.findIndex(a=>k in a.in);

 /* the page. The place in the save decides where you are; at the start that is the place with the most good climbs, or else the first harbour */
 const page=()=>arrive().catch(()=>x.toast('The map didn\'t load. Reopen the game to try again.'));
 async function arrive(){if(busy)return;ps=pieces();
  if(!all){all=await json('all');$('msea').setAttribute('viewBox',`0 0 ${WORLD}`);$('mnames').setAttribute('viewBox',`0 0 ${WORLD}`);$('msea').innerHTML=all.lanes.map(l=>`<polyline points="${l.pts.join(' ')}" fill="none" stroke="#c9f3ee" stroke-width="9" stroke-dasharray="1 30" stroke-linecap="round"/>`).join('')}
  let i=ps.findIndex(p=>p.key===S().at);if(i<0){i=ps.reduce((b,p,i)=>p.got>(ps[b]?.got||0)?i:b,-1);if(i<0)i=LANDS[0].hub;last=''}
  const o=L[where(ps[i].key)];await load(o);if($('openings').hidden)return;c=o;if(last!==String(i)){meet=null;tent='';at(String(i))}for(const o of L)if(o.w)links(o);strew();if(meet&&!meet.pass&&!sits(meet.e))meet=null;tools();size(NEAR);for(const o of L)if(o.w)draw(o);look('auto');seen();if(meet?.pass)past()}
 const sits=(e,o=c)=>S().r[o.n+':'+o.w.ways.indexOf(e)];
 // new puzzles on the roads, first of all on one that has just appeared
 const strew=()=>{const m=S(),now=Date.now(),day=new Date().toLocaleDateString('sv'),gone=m.d?Math.round((Date.parse(day)-Date.parse(m.d))/DAY):1;let room=tidy(m.r,x.S().miss,now);
  const drop=l=>{l=l.filter(n=>{const e=c.w.ways[n];return!sits(e)&&e!==meet?.e&&Math.hypot(e.pts[0][0]-e.pts[24][0],e.pts[0][1]-e.pts[24][1])>150});if(room<1||!l.length)return;room--;m.r[c.n+':'+l[Math.random()*l.length|0]]={t:now,k:Math.random()*QUESTS.length|0}};
  if(c.grow.length&&Math.random()<.7)drop(c.grow);if(gone>0||gone<-1){m.d=day;for(let n=Math.max(1,Math.min(BACK,gone));n--;)drop([...c.on])}x.save()};
 const tools=()=>{view.classList.toggle('bare',!fog);$('mfog').setAttribute('aria-pressed',!fog);const f=x.S().om.length;$('cfix').hidden=!f;$('cfix').textContent=`Fix ${f}`;$('cfix').setAttribute('aria-label',`Fix ${f} opening mistakes`)};

 /* zooming: with two fingers, the wheel or the button. Zoomed out you look around, and a tap brings you closer again */
 const size=z=>{Z=Math.max(Math.min(view.clientWidth/WORLD[0],view.clientHeight/WORLD[1]),Math.min(1,z));stage.style.width=WORLD[0]*Z+'px';stage.style.height=WORLD[1]*Z+'px';view.classList.toggle('wide',Z<WIDE);view.classList.toggle('far',Z<FAR);$('mzoom').setAttribute('aria-label',Z<WIDE?'Zoom in':'Zoom out')};
 // p: the spot of the world that stays at x, y of the screen
 const spotAt=(x,y)=>[(view.scrollLeft+x-stage.offsetLeft)/Z,(view.scrollTop+y-stage.offsetTop)/Z];
 const zoom=(z,x=view.clientWidth/2,y=view.clientHeight/2,p=spotAt(x,y),glide=!calm)=>{const a=stage.getBoundingClientRect();stage.style.transform='';size(z);view.scrollTo(p[0]*Z+stage.offsetLeft-x,p[1]*Z+stage.offsetTop-y);seen();
  if(glide){const b=stage.getBoundingClientRect();stage.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width})`},{transform:'none'}],{duration:380,easing:'cubic-bezier(.3,.7,.2,1)'})}};
 const mine=()=>[c.at[0]+G(here)[0],c.at[1]+G(here)[1]];$('mzoom').onclick=()=>{if(c&&!busy)Z<WIDE?zoom(NEAR,undefined,undefined,mine()):zoom(0)};
 let grip=null;const pair=e=>{const[a,b]=e.touches,q=view.getBoundingClientRect();return[Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),(a.clientX+b.clientX)/2-q.left,(a.clientY+b.clientY)/2-q.top]};
 view.addEventListener('touchstart',e=>{if(e.touches.length===2&&c&&!busy){const[d,X,Y]=pair(e);grip={d,X,Y,k:1,p:spotAt(X,Y)}}},{passive:true});
 view.addEventListener('touchmove',e=>{if(!grip||e.touches.length<2)return;e.preventDefault();const[d,X,Y]=pair(e),o=grip;o.k=d/o.d;o.x=X;o.y=Y;stage.style.transform=`translate(${X-o.X+o.p[0]*Z*(1-o.k)}px,${Y-o.Y+o.p[1]*Z*(1-o.k)}px) scale(${o.k})`},{passive:false});
 const lift=e=>{if(!grip||e.touches.length>1)return;const o=grip;grip=null;if(o.x!==undefined)zoom(Z*o.k,o.x,o.y,o.p)};view.addEventListener('touchend',lift);view.addEventListener('touchcancel',lift);
 view.addEventListener('wheel',e=>{if(!e.ctrlKey||!c||busy)return;e.preventDefault();const q=view.getBoundingClientRect();zoom(Z*Math.exp(-e.deltaY*.01),e.clientX-q.left,e.clientY-q.top,undefined,false)},{passive:false});

 /* which moves lead where. The arrows name a move only when it is certain and leads one way */
 // a crossing with fewer than three roads so far is only a bend: no sign, and you walk on to the next stop
 const bend=(i,o=c)=>node(i)&&o.w.ways.filter(e=>(e.a===i||e.b===i)&&open(e,o)).length<3;
 const on=(e,i)=>{const l=[e];for(let j=other(e,i);bend(j);j=other(e,j)){const n=of(j).find(q=>q!==e&&open(q));if(!n)break;l.push(e=n)}return l};
 // is there a level you haven't finished down that road?
 const fresher=(j,i)=>{const seen=new Set([i,j]);for(const k of seen){if(k===i)continue;if(!node(k)){if(!hit(k))return true;continue}for(const e of of(k))if(open(e))seen.add(other(e,k))}return false};
 const exits=i=>{const on=c.w.links.filter(l=>l.a===last&&known(String(l.b))&&(node(i)||free(i))&&l.r.includes(i)&&l.r.at(-1)!==i),k=on.length>1?same(on.map(l=>l.w)):0;return of(i).filter(e=>open(e)).map(e=>{const j=other(e,i),l=e.k!=='r'?null:e.a===i?e.pts:back(e.pts),m=on.filter(l=>l.r[l.r.indexOf(i)+1]===j).map(l=>l.w),n=m.length?same(m):0,
  mv=e.k==='r'&&n?m[0].slice(Math.min(k,n-1),n).at(-1):'';return{e,j,l,mv,t:e.k==='t'?'Through the tunnel':e.k==='m'?'Through the magic gate':mv||`Road to the ${wind(l)}`,seen:!fresher(j,i)}}).map((o,i,l)=>o.mv&&l.some(q=>q!==o&&q.mv===o.mv)?{...o,mv:'',t:`Road to the ${wind(o.l)}`}:o)};
 const spot=(X,Y)=>`translate(${(X-30).toFixed(1)} ${(Y-55).toFixed(1)}) scale(1.340)`;
 const disc=(i,o)=>{const[x,y]=o.w.at[i],q=(node(i)?9:15)*o.K(y),f=!node(i)&&ps[i].built?['#ffce4a','#c98a12','#ffe58f']:!node(i)&&hit(i)?['#ff7a5c','#b5382a','#ffa58c']:['#f1ebc4','#8f8a5c','#fff'];return`<ellipse cx="${x}" cy="${y+7}" rx="${q+3}" ry="${(q+3)*.56}" fill="#0b3f3c" opacity=".35"/><ellipse cx="${x}" cy="${y+5}" rx="${q}" ry="${q*.56}" fill="${f[1]}"/><ellipse cx="${x}" cy="${y}" rx="${q}" ry="${q*.56}" fill="${f[0]}"/><ellipse cx="${x-q*.1}" cy="${y-q*.08}" rx="${q*.62}" ry="${q*.3}" fill="${f[2]}" opacity=".75"/>`};
 const tap=(a,b,t)=>`<g class="tap" ${a} role="button" tabindex="0" aria-label="${esc(t)}"${b}>`;
 // the fog: one picture for the whole world with holes where you have been
 const holes=()=>L.flatMap(o=>{if(!o.w)return[];const li=[],add=(x,y,r,f)=>li.push([(x+o.at[0])/SOFT,(y+o.at[1])/SOFT,r*1.25/SOFT,f]),born=new Set(o.grow.flatMap(n=>[o.w.ways[n].a,o.w.ways[n].b])),nu=i=>o===c&&fresh.includes(i)||born.has(i)&&!been(i);
  for(const i in o.w.at)if(known(i,o)){const[x,y]=o.w.at[i];add(x,y-(node(i)?0:30),node(i)?105:big(i)?190:155,nu(i));if(i===o.hub)add(x-120,y+130,170);if(o.w.camps[i])add(o.w.camps[i][0],o.w.camps[i][1]-30,125,nu(i))}
  for(const n of o.on)o.w.ways[n].pts.forEach((p,i)=>i%5===0&&add(...p,92,o.grow.includes(n)))
  return li}).concat(all.lanes.flatMap(l=>{const h=[l.a,l.b].map(n=>!!(S().b[key(LANDS[n].hub)]||ps[LANDS[n].hub].got)),on=(p,f)=>[p[0]/SOFT,p[1]/SOFT,150/SOFT,f];return l===trip||h[0]&&h[1]?l.pts.filter((_,i)=>i%2===0).map(p=>on(p,l===trip)):[...h[0]?l.pts.slice(0,9):[],...h[1]?l.pts.slice(-9):[]].map(p=>on(p))}));
 let turn=0;const cloud=()=>{const me=++turn,h=fog?holes():[],paint=k=>{ink.globalCompositeOperation='source-over';ink.clearRect(0,0,mist.width,mist.height);if(!fog)return;ink.fillStyle='#062f37f2';ink.fillRect(0,0,mist.width,mist.height);ink.globalCompositeOperation='destination-out';for(const[x,y,r,f]of h){const q=f?r*k:r;if(q<.1)continue;const g=ink.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,'#000');g.addColorStop(.55,'#000');g.addColorStop(.8,'#0008');g.addColorStop(1,'#0000');ink.fillStyle=g;ink.fillRect(x-q,y-q,2*q,2*q)}};
  if(calm||!h.some(l=>l[3]))return paint(1);const t0=performance.now(),f=t=>{if(me!==turn)return;const q=Math.max(0,Math.min(1,(t-t0)/800));paint(1-(1-q)**3);if(q<1)requestAnimationFrame(f)};paint(0);requestAnimationFrame(f);setTimeout(()=>me===turn&&paint(1),1000)};
 // a level to finish glows, and an arrow points at the one you are at
 const ring=(x,y)=>`<g fill="none" stroke="#ffce4a"><ellipse cx="${x}" cy="${y+2}" rx="31" ry="18" stroke-width="6"/><ellipse cx="${x}" cy="${y+2}" rx="43" ry="25" stroke-width="4" opacity=".5"/></g>`,mark=(x,y)=>`<g transform="translate(${x} ${y})" pointer-events="none"><g class="nod"><path d="M-15-13H15L0 11z" fill="#ffce4a" stroke="#7c2417" stroke-width="4" stroke-linejoin="round"/></g></g>`;
 // a name is known after a good climb
 const told=i=>!fog||hit(i);
 const big=i=>PLACES[i]?.[0]==='volcano';
 function draw(o=c){const w=o.w,W=w.w,me=o===c,hub=o.hub,K=o.K,G=i=>w.at[i],ids=Object.keys(w.at),P=ids.filter(i=>!node(i)),J=ids.filter(node),th=[]; // th: what stands on the land, from the back to the front
  for(const i of P)if(known(i)){const[X,y0]=G(i),sea=i===hub,bx=X+(sea?-130:0),y=y0+(sea?176:-22*K(y0)),k=K(y)*(big(i)?1:.88);th.push([y,`${tap(`data-n="${i}"`,'',(told(i)?NM(i):'A level you haven\'t finished yet')+(me&&i===here?'. Play it':''))}<rect x="${bx-58}" y="${y-95*k}" width="116" height="${95*k+58}" fill="transparent"/><g transform="translate(${bx} ${y}) scale(${k})">${DR[PLACES[i][0]]()}</g></g>`],[y0-1,disc(i,o)]);if(hit(i))th.push([y0+8,won(X+30,y0+7,both(i))]);else{th.push([y0-.5,ring(X,y0)]);if(me&&i===here&&!meet&&!tent)th.push([9e5,mark(X,i===hub?y0-72:y-(big(i)?165:140)*k)])}}
  for(const i of J)if(known(i,o)){if(bend(i,o)){const[x,y]=G(i);th.push([y-1,`<ellipse cx="${x}" cy="${y}" rx="${5.5*K(y)}" ry="${4.8*K(y)}" fill="#e9dfae"/>`])}else th.push([G(i)[1],disc(i,o)],[G(i)[1]-5,post(...G(i))])}
  // a road that has just appeared grows out of the level that opened it
  if(o.grow.length&&!calm){const at=new Set(P.filter(i=>free(i)&&!o.grow.every(n=>w.ways[n].a!==i&&w.ways[n].b!==i)));let l=[...o.grow],k=0;while(l.length){const e=l.map(n=>w.ways[n]),now=e.filter(e=>at.has(e.a)||at.has(e.b)),go=now.length?now:e;for(const e of go){const i=at.has(e.a)?e.a:e.b;th.push([-1,`<polyline class="grow" style="animation-delay:${k*.45}s" pathLength="1" points="${(i===e.a?e.pts:back(e.pts)).join(' ')}"/>`]);at.add(e.a).add(e.b)}l=l.filter(n=>!go.includes(w.ways[n]));k++}
   const g=o.grow,els=[...o.ground.querySelectorAll('[data-w]')].filter(e=>g.includes(+e.dataset.w));for(const e of els)e.style.display='none';setTimeout(()=>{for(const e of els)e.style.display='';for(const e of o.live.querySelectorAll('.grow'))e.remove()},k*450+500)}
  for(const e of w.ways)if(e.k!=='r'&&(!fog||open(e,o)))for(const i of[e.a,e.b])if(known(i)){const g=gate(i,e);th.push([g[1]+4,(e.k==='t'?cave:magic)(...g)])}
  if(fog)for(const n of o.on){const e=w.ways[n],v=sits(e,o);if(!v)continue;const[X,Y]=e.pts[12],q=QUESTS[v.k]||QUESTS[0],k=K(Y),s=v.m?'<path d="M8-7a10 10 0 101 9M9-14v8H1" fill="none" stroke="#136a76" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>':Date.now()-v.t>(BORED-2)*DAY?'<path d="M-9-8H0L-9 4H0M4-14h6l-6 8h6" fill="none" stroke="#6b7f86" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>':'<path d="M-3.500-14h7l-1.200 13h-4.600zM-3 2h6v5.500h-6z" fill="#ff5b3e"/>';
   th.push([Y+7,`${tap(`data-z="${n}"`,` transform="translate(${X} ${Y+4})"`,q[1]+(v.m?', to solve again':''))}<rect x="-38" y="-100" width="76" height="114" fill="transparent"/><g transform="scale(${k*(q[0]?.8:1)})">${q[0]==='chest'?chest():q[0]?ASSETS[q[0]].svg():`<ellipse cx="3" cy="1" rx="20" ry="6" fill="#0b3f3c" opacity=".4"/><g transform="translate(-29 -53)">${x.piece('n','b',1).replace('<svg','<svg width="58" height="58"')}</g>`}</g><g transform="translate(0 -78)"><path d="M-19-19h38v30H4l-6 10-4-10h-13z" fill="#fff3dc"/>${s}</g></g>`])}
  // the puzzle camp of each land, with a footpath from its level. The number: how many of today's three wait
  for(const i in w.camps)if(known(i,o)){const[X,Y]=w.camps[i],[a,b]=G(i),n=x.camp.left();th.push([-1,`<path d="M${a} ${b}L${X} ${Y+8}" stroke="#e9dfae" stroke-width="7" stroke-dasharray="1 15" stroke-linecap="round"/>`],[Y,`${tap(`data-c="${i}"`,` transform="translate(${X} ${Y})"`,'Puzzle camp')}<rect x="-58" y="-104" width="116" height="124" fill="transparent"/><g transform="scale(${K(Y)})">${camp()}</g>${n?`<circle cx="36" cy="-78" r="17" fill="#ff5b3e" stroke="#fff3dc" stroke-width="4"/><text x="36" y="-70" font-size="23" fill="#fff">${n}</text>`:''}</g>`])}
  const[mx,my]=me?stand():[0,0];if(me)th.push([my+9,`<g id="mme" transform="${spot(mx,my)}"><ellipse cx="23" cy="41" rx="17" ry="6" fill="#0b3f3c" opacity=".35"/><g class="mz"><g class="hop">${x.hero().replace('<svg','<svg width="45" height="45" overflow="visible"')}</g></g></g>`]);th.sort((a,b)=>a[0]-b[0]);
  const names=P.filter(i=>known(i)).map(i=>{const x0=G(i)[0]+(i===hub?-130:0),y=G(i)[1]+(i===hub?206:me&&i===here?-(big(i)?185:150)*K(G(i)[1]):42);
   return(!told(i)?'':`<text class="pname" y="${y}">${two(NM(i),13).map((t,j)=>`<tspan x="${Math.min(W-t.length*7,Math.max(t.length*7,x0))}" ${j?'dy="1em"':''}>${t}</tspan>`).join('')}</text>`)}).join('');
  const arrows=!me||meet||tent?'':exits(here).map(o=>{let x,y,a;if(!o.l){[x,y]=gate(here,o.e);y-=58;a=90}else{let i=1;while(i<16&&Math.hypot(o.l[i][0]-mx,o.l[i][1]-my)<76)i++;[x,y]=o.l[i];a=Math.atan2(o.l[i+1][1]-o.l[i-1][1],o.l[i+1][0]-o.l[i-1][0])*180/Math.PI}
   const t=o.mv,sx=x<mx?-1:1,n=t.length*10.5+22;return`${tap(`data-e="${w.ways.indexOf(o.e)}" data-to="${o.j}"`,` transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"`,o.t)}<circle r="37" fill="transparent"/>${t?`<g transform="translate(${sx*(n/2+12)} 0)"><rect x="${-n/2-8}" y="-17" width="${n+16}" height="34" rx="10" fill="#083f48"/><text x="${sx*6}" y="7" font-size="20" fill="#fff">${t}</text></g>`:''}<circle r="20" cy="3" fill="#083f48" opacity=".5"/><circle r="20" fill="${o.seen?'#c4e4e4':'#fff'}"/><path d="M-9 0H8M1-7l7 7-7 7" fill="none" stroke="${o.seen?'#136a76':'#e0422a'}" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${a.toFixed(0)})"/></g>`}).join('');
  // from a harbour the lanes lead out to sea
  const sails=!me||meet||tent||here!==hub?'':all.lanes.map((l,i)=>{if(l.a!==o.n&&l.b!==o.n)return'';const p=l.a===o.n?l.pts:back(l.pts),q=p.slice(0,12).find(q=>Math.hypot(q[0]-p[0][0],q[1]-p[0][1])>150&&all.lanes.every(m=>m===l||m.pts.every(t=>Math.hypot(q[0]-t[0],q[1]-t[1])>80)))||p[5+i*3],n=p[p.indexOf(q)+1],a=Math.atan2(n[1]-q[1],n[0]-q[0])*180/Math.PI;return`${tap(`data-s="${i}"`,` transform="translate(${q[0]-o.at[0]} ${q[1]-o.at[1]})"`,'Set sail')}<circle r="37" fill="transparent"/><circle r="20" cy="3" fill="#083f48" opacity=".5"/><circle r="20" fill="#fff"/><path d="M-9 0H8M1-7l7 7-7 7" fill="none" stroke="#136a76" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${a.toFixed(0)})"/></g>`}).join('');
  // zoomed out: the lands you have been to
  $('mnames').innerHTML=all.lands.flatMap((w,n)=>w.mid.map(([r,X,Y])=>{const l=ps.filter(p=>w.in[p.key]===r),k=l.filter(p=>S().b[p.key]||p.got).length;return k||!fog?`<text x="${LANDS[n].at[0]+X}" y="${LANDS[n].at[1]+Y}">${esc(REGIONS[r].name)}<tspan class="n" x="${LANDS[n].at[0]+X}" dy="1.1em">${k} of ${l.length}</tspan></text>`:''})).join('');
  o.live.innerHTML=th.map(t=>t[1]).join('')+names+`<g class="near">${arrows+sails+(me&&meet?offer(o):me&&tent?stalls():'')}</g>`;cloud();o.grow=[]}
 // where your piece stands: at a place, or in front of a puzzle
 const line=(e,i)=>e.a===i?e.pts:back(e.pts),stand=()=>meet?line(meet.e,here)[STOP]:G(here);
 const look=(b=calm?'auto':'smooth',[X,Y]=stand())=>view.scrollTo({left:(c.at[0]+X)*Z-view.clientWidth/2,top:(c.at[1]+Y)*Z-view.clientHeight*.55,behavior:b});
 // solve it, or go past it. That costs nothing: only who has looked at the puzzle can miss it
 const chip=(X,Y,k,t,w,f,g,h)=>`${tap(`data-do="${k}"`,` transform="translate(${X} ${Y})"`,t)}<rect x="${-w/2-4}" y="-34" width="${w+8}" height="68" fill="transparent"/><rect x="${-w/2}" y="-19" width="${w}" height="44" rx="22" fill="${g}"/><rect x="${-w/2}" y="-23" width="${w}" height="44" rx="22" fill="${f}"/><text y="7" font-size="24" fill="${h}">${t}</text></g>`,RED=['#ff5b3e','#7c2417','#2a0a06'],BLUE=['#136a76','#062f37','#fff'];
 const offer=()=>{const v=sits(meet.e),[X,Y]=meet.e.pts[12];return v?chip(X-78,Y+58,'solve',v.m?'Try again':'Solve',128,...RED)+chip(X+72,Y+58,'past',v.m?'Walk on':'Sneak past',150,...BLUE):''};
 // what the camp has
 const stalls=()=>{const[X,Y]=c.w.camps[tent],red=x.camp.left()?0:1;return x.camp.list().map(([k,t],i)=>chip(X,Y+56+i*70,k,t,320,...(i===red?RED:BLUE))).join('')};
 const visit=async i=>{if(tent===i)return shut();const l=here===i?[]:way(i);if(!l)return go(i);if(l.length)await walk(l);if(here!==i||meet&&l.length||$('openings').hidden)return;meet=null;tent=i;draw();const[X,Y]=c.w.camps[i];look(undefined,[X,Y+110])},shut=()=>{tent='';draw();look()};

 /* walking */
 const ride=async(e,i,u0=0,u1=1)=>{const m=$('mme');if(calm||!m)return;if(e.k!=='r'){const g=gate(i,e);m.setAttribute('transform',spot(g[0],g[1]+8));await wait(250);m.style.transition='opacity .35s';m.style.opacity=0;return wait(420)}
  const l=line(e,i),d=Math.hypot(l[0][0]-l[24][0],l[0][1]-l[24][1])*(u1-u0),T=320+d*2.2,n=Math.max(2,Math.round(d/42)),t0=performance.now();c.live.append(m);
  // a hidden page draws no frames: then the walk ends by itself
  await Promise.race([wait(T+400),new Promise(ok=>{const f=t=>{const q=Math.max(0,Math.min(1,(t-t0)/T)),j=(u0+(u1-u0)*q)*24,a=l[Math.floor(j)],b=l[Math.min(24,Math.floor(j)+1)],u=j%1;m.setAttribute('transform',spot(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-Math.abs(Math.sin(q*n*Math.PI))*16));q<1?requestAnimationFrame(f):ok()};requestAnimationFrame(f)})])};
 // a puzzle on the way stops you once. want: the road whose puzzle you are going to, half: you go on from a puzzle
 const walk=async(l,want,half)=>{if(busy||!l.length)return;busy=true;meet=null;tent='';let hi='';try{for(const[n,e]of l.entries()){const j=other(e,here),was=been(j),v=fog&&sits(e),from=half&&!n;if(v&&!from&&(e===want||!v.m&&!v.p)){look(undefined,e.pts[12]);await ride(e,here,0,STOP/24);meet={e,rest:l.slice(n+1)};break}look(undefined,G(j));await ride(e,here,from?STOP/24:0);if($('openings').hidden)break;fresh=was?[]:[j];if(!was&&!node(j)){const r=c.w.in[j];hi=ps.some((p,i)=>c.w.in[i]===r&&been(String(i)))?of(j).some(e=>e.k!=='r'&&!open(e))?'You feel a draught here…':'':`Welcome to ${REGIONS[r].name}!`;delete S().s[key(j)]}at(j);links(c);draw();fresh=[]}}finally{busy=false}if(meet)draw();x.save();look();if(hi)x.toast(hi)};
 const past=()=>{const{e,rest}=meet;walk([e,...rest],null,true)};
 // to a puzzle you tapped
 const toward=e=>{if(meet?.e===e)return;const[a,b]=[e.a,e.b].map(i=>way(i)).sort((a,b)=>(a?.length??99)-(b?.length??99));const l=a||b;if(!l)return x.toast('You can see it, but no road leads there yet.');const k=l.indexOf(e);walk(k<0?[...l,e]:l.slice(0,k+1),e)};
 // over the sea to another harbour: the view goes with the ship
 const sail=async l=>{if(busy)return;busy=true;tent='';try{const o=L[l.a===c.n?l.b:l.a],p=l.a===c.n?l.pts:back(l.pts),was=!!S().b[key(o.hub)];await load(o);links(o);draw(o);trip=l;fresh=[];draw();trip=null;const m=$('mme');
  if(!calm&&m){const T=Math.min(6500,1500+p.reduce((s,q,i)=>i?s+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0)*.8),t0=performance.now();m.innerHTML=`<g transform="scale(1.100)">${DR.ship()}</g>`;c.live.append(m);
   await Promise.race([wait(T+500),new Promise(ok=>{const f=t=>{const q=Math.max(0,Math.min(1,(t-t0)/T)),e=q*q*(3-2*q)*60,i=Math.min(59,Math.floor(e)),u=e-i,X=p[i][0]+(p[i+1][0]-p[i][0])*u,Y=p[i][1]+(p[i+1][1]-p[i][1])*u;m.setAttribute('transform',`translate(${X-c.at[0]} ${Y-c.at[1]+Math.sin(t/300)*4})`);view.scrollTo(X*Z-view.clientWidth/2,Y*Z-view.clientHeight*.55);q<1&&!$('openings').hidden?requestAnimationFrame(f):ok()};requestAnimationFrame(f)})])}
  if($('openings').hidden)return;const from=c;c=o;at(o.hub);fresh=was?[]:[o.hub];draw(from);draw();fresh=[];x.save();look();x.toast(was?`Back at ${LANDS[o.n].name}`:`Land in sight! ${LANDS[o.n].name}`)}catch{x.toast('The map didn\'t load. Reopen the game to try again.')}finally{busy=false}};
 // the shortest way over what you know, or over any road when there is none
 const way=(to,any)=>{const from={[here]:null},q=[here];for(const i of q){if(i===to){const l=[];for(let j=to;from[j];j=other(from[j],j))l.unshift(from[j]);return l}for(const e of of(i))if(any?e.k==='r':open(e)){const j=other(e,i);if(!(j in from)&&(any||open(e))){from[j]=e;q.push(j)}}}};
 view.onclick=ev=>{if(Z<WIDE){const q=view.getBoundingClientRect(),X=ev.clientX-q.left,Y=ev.clientY-q.top;if(c&&!busy)zoom(NEAR,X,Y);return}const g=ev.target.closest('.tap');if(busy)return;if(!g){if(tent)shut();return}const d=g.dataset;if(d.s)return sail(all.lanes[d.s]);if(d.e)return walk(on(c.w.ways[d.e],here));
  if(tent&&d.do)return x.camp.go(d.do);if(d.c)return g.closest('#ml'+c.n)?visit(d.c):port();
  if(d.do==='past'){const v=sits(meet.e);if(!v.m)v.p=1;return past()}if(d.do){const v=sits(meet.e),q=QUESTS[v.k]||QUESTS[0],id=x.quest(v.i,q[1],q[2],!v.m);if(id){v.i=id;x.save()}return}
  if(d.z)return c.on?.has(+d.z)&&g.closest('#ml'+c.n)?toward(c.w.ways[d.z]):port();
  if(d.n===here)return climb(+here);
  if(!c.w.at[d.n])return port();go(d.n)};
 // to any place you tap, or as far as the roads go: then you stand at the level that opens the way (blocker())
 const go=async to=>{let l=way(to)||been(to)&&way(to,1);if(l)return walk(l);const i=blocker(c.trails,to,i=>!!way(i));if(i===undefined)return;if(i!==here)await walk(way(i));if(here===i&&!meet)x.toast('Finish this level, and the road goes on.')};
 // a place on another continent: to the harbour
 const port=async()=>{if(here!==c.hub){const l=way(c.hub);if(l)await walk(l);if(here!==c.hub)return}x.toast('Set sail from here to get there.')};
 view.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.tap')){e.preventDefault();view.onclick(e)}};
 $('mfog').onclick=()=>{if(busy)return;fog=!fog;for(const o of L)if(o.w){links(o);o.grow=[];draw(o)}tools()};
 // what became of the puzzle you stand at. won: solved cleanly, it is gone and you walk on. solved: with a mistake, you walk on and it stays. missed: it stays. fled: you go back
 const quest=how=>{const v=meet&&sits(meet.e);if(!v)return'';if(how==='fled'){meet=null;return''}if(how==='missed'){v.m=1;return''}meet.pass=true;if(how!=='won')return'It stays on the road until you solve it without help.';
  delete S().r[c.n+':'+c.w.ways.indexOf(meet.e)];if(QUESTS[v.k]?.[0]!=='chest')return'The road is free.';const l=Object.keys(c.w.in).filter(i=>!known(i));if(!l.length)return'The chest is open.';const i=l[Math.random()*l.length|0];S().s[key(i)]=1;return`In the chest is a map. It shows a place far away in ${REGIONS[c.w.in[i]].name}.`};
 // does finishing this level open a road?
 const leads=k=>!!c&&k!==key(c.hub)&&c.trails.some(t=>t.tree&&key(t.a)===k&&!been(t.b));
 return{page,quest,leads}}
