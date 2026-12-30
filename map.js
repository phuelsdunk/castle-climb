// The opening map: three continents with nine lands, every place is a piece (pieces.js), and you walk your piece from one to the next. The land comes from land/*.json (made by tools/map), the drawings from land.js, names and texts from land-data.js.
// One world that scrolls: every continent is drawn once, when it comes near the screen, below one small picture of the fog, and what changes (places, names, arrows, your piece) stands on top.
// S.mp: at: the key of the place you are at, b: places you have been to, s: places a side quest showed you from far away, q: side quests done. A place with a good climb counts as visited, so older saves open what they have.
// Nothing here tells you which opening a place is: you find out by playing it. Its name stands on the map after your first good climb there (or without the fog).
// Roads and crossings aren't saved: a crossing is known when it lies between places you have been to.
import {LANDS,REGIONS,PLACES,QUESTS,WORLD} from './land-data.js';
import {DR,ground,near,cave,magic,post,flag} from './land.js';
import {esc} from './explain.js';
const calm=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches,wait=t=>new Promise(r=>setTimeout(r,t));
const json=async f=>{const r=await fetch('land/'+f+'.json');if(!r.ok)throw Error(f);return r.json()};
const node=i=>i[0]==='J',other=(e,i)=>e.a===i?e.b:e.a,back=l=>[...l].reverse(),NM=i=>PLACES[i][1];
const two=(t,n)=>t.split(' ').reduce((a,w)=>{const l=a.at(-1);l&&(l+' '+w).length<=n?a[a.length-1]=l+' '+w:a.push(w);return a},[]);
const same=l=>{let n=0;while(l.length&&l[0][n]!==undefined&&l.every(w=>w[n]===l[0][n]))n++;return n};
const wind=l=>['east','south-east','south','south-west','west','north-west','north','north-east'][(Math.round(Math.atan2(l[24][1]-l[0][1],l[24][0]-l[0][0])/Math.PI*4)+8)%8];
const GLASS='<path d="M-3-3m-8 0a8 8 0 1016 0a8 8 0 10-16 0M4 4l7 7" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>';
const NEAR=.645,WIDE=.42,FAR=.17,SOFT=10; // the size on the screen: normal, from where on small things and buttons are left out, and place names too. SOFT: how much smaller the picture of the fog is
// x: what app.js lends. pieces(): all pieces in the order of LIST with their state, climb(i), explore(i)
export function map(x,{pieces,climb,explore}){const{$}=x,view=$('mview'),stage=$('mstage'),mist=$('mist'),ink=mist.getContext('2d'),S=()=>x.S().mp;
 let all=null,c=null,ps=[],here='',last='',fog=true,busy=false,fresh=[],trip=null,Z=NEAR; // c: the continent you are on, trip: the ship lane you are sailing, Z: the size now
 const L=LANDS.map((l,n)=>({n,at:l.at,hub:String(l.hub),ground:$('mg'+n),live:$('ml'+n),cross:new Set()}));
 const G=i=>c.w.at[i],of=i=>c.w.ways.filter(e=>e.a===i||e.b===i),key=i=>ps[i].key;
 const been=(i,o=c)=>node(i)?o.cross.has(i):!!(S().b[key(i)]||ps[i].got),done=i=>!node(i)&&ps[i].got>0,known=(i,o=c)=>!fog||been(i,o)||!node(i)&&!!S().s[key(i)];
 const open=e=>e.k==='r'||!fog||done(e.a)||done(e.b),gate=(i,e)=>e.a===i?e.pa:e.pb;
 // the crossings on the shortest road from one place you know to the next
 const links=o=>{const road={};for(const e of o.w.ways)if(e.k==='r')for(const[a,b]of[[e.a,e.b],[e.b,e.a]])(road[a]??=[]).push(b);
  for(const s in o.w.at)if(!node(s)&&been(s)){const from={[s]:null},q=[s];for(const i of q)if(i===s||node(i))for(const j of road[i])if(!(j in from)){from[j]=i;q.push(j);if(!node(j)&&been(j))for(let k=i;k!==s;k=from[k])o.cross.add(k)}}};
 const load=o=>o.p??=json(o.n).then(w=>{o.w=w;o.K=near(w);for(const e of[o.ground,o.live]){e.setAttribute('viewBox',`0 0 ${w.w} ${w.h}`);e.style.cssText=`left:${o.at[0]/WORLD[0]*100}%;top:${o.at[1]/WORLD[1]*100}%;width:${w.w/WORLD[0]*100}%;height:${w.h/WORLD[1]*100}%`}o.ground.innerHTML=ground(o.n,w,LANDS[o.n],REGIONS)},e=>{o.p=null;throw e});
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
  const o=L[where(ps[i].key)];await load(o);if($('openings').hidden)return;c=o;if(last!==String(i))at(String(i));for(const o of L)if(o.w)links(o);tools();size(NEAR);for(const o of L)if(o.w)draw(o);look('auto');seen()}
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
 const exits=i=>{const on=c.w.links.filter(l=>l.a===last&&l.r.includes(i)&&l.r.at(-1)!==i),k=on.length>1?same(on.map(l=>l.w)):0;return of(i).filter(open).map(e=>{const j=other(e,i),l=e.k!=='r'?null:e.a===i?e.pts:back(e.pts),m=on.filter(l=>l.r[l.r.indexOf(i)+1]===j).map(l=>l.w),n=m.length?same(m):0,
  mv=e.k==='r'&&n?m[0].slice(Math.min(k,n-1),n).at(-1):'';return{e,j,l,mv,t:e.k==='t'?'Through the tunnel':e.k==='m'?'Through the magic gate':mv||`Road to the ${wind(l)}`,seen:been(j)}}).map((o,i,l)=>o.mv&&l.some(q=>q!==o&&q.mv===o.mv)?{...o,mv:'',t:`Road to the ${wind(o.l)}`}:o)};
 const spot=(X,Y)=>`translate(${(X-30).toFixed(1)} ${(Y-55).toFixed(1)}) scale(1.340)`;
 const disc=(i,o)=>{const[x,y]=o.w.at[i],q=(node(i)?9:15)*o.K(y),f=!node(i)&&ps[i].built?['#ffce4a','#c98a12','#ffe58f']:!node(i)&&been(i,o)?['#ff7a5c','#b5382a','#ffa58c']:['#f1ebc4','#8f8a5c','#fff'];return`<ellipse cx="${x}" cy="${y+7}" rx="${q+3}" ry="${(q+3)*.56}" fill="#0b3f3c" opacity=".35"/><ellipse cx="${x}" cy="${y+5}" rx="${q}" ry="${q*.56}" fill="${f[1]}"/><ellipse cx="${x}" cy="${y}" rx="${q}" ry="${q*.56}" fill="${f[0]}"/><ellipse cx="${x-q*.1}" cy="${y-q*.08}" rx="${q*.62}" ry="${q*.3}" fill="${f[2]}" opacity=".75"/>`};
 // the good climbs as White and as Black, as six dots under Climb
 const pips=p=>[0,1].map(c=>[0,1,2].map(n=>`<circle cx="${(c*3+n-2.5)*14}" cy="32" r="5" fill="${n<p.by[c]?c?'#210a18':'#fff':'#062f3799'}" stroke="${c?'#210a18':'#fff'}" stroke-width="2.500"/>`).join('')).join('');
 const tap=(a,b,t)=>`<g class="tap" ${a} role="button" tabindex="0" aria-label="${esc(t)}"${b}>`;
 // the fog: one picture for the whole world with holes where you have been
 const holes=()=>L.flatMap(o=>{if(!o.w)return[];const li=[],add=(x,y,r,f)=>li.push([(x+o.at[0])/SOFT,(y+o.at[1])/SOFT,r*1.25/SOFT,f]),nu=i=>o===c&&fresh.includes(i);
  for(const i in o.w.at)if(known(i,o)){const[x,y]=o.w.at[i];add(x,y-(node(i)?0:30),node(i)?105:big(i)?190:155,nu(i));if(i===o.hub)add(x-120,y+130,170)}
  for(const e of o.w.ways)if(e.k==='r'){if(been(e.a,o)&&been(e.b,o))e.pts.forEach((p,i)=>i%5===0&&add(...p,92,nu(e.a)||nu(e.b)));else for(const[i,l]of[[e.a,e.pts],[e.b,back(e.pts)]])if(been(i,o))l.slice(0,13).forEach((p,k)=>k%4===0&&add(...p,82-k*3,nu(i)))}
  return li}).concat(all.lanes.flatMap(l=>{const h=[l.a,l.b].map(n=>!!(S().b[key(LANDS[n].hub)]||ps[LANDS[n].hub].got)),on=(p,f)=>[p[0]/SOFT,p[1]/SOFT,150/SOFT,f];return l===trip||h[0]&&h[1]?l.pts.filter((_,i)=>i%2===0).map(p=>on(p,l===trip)):[...h[0]?l.pts.slice(0,9):[],...h[1]?l.pts.slice(-9):[]].map(p=>on(p))}));
 let turn=0;const cloud=()=>{const me=++turn,h=fog?holes():[],paint=k=>{ink.globalCompositeOperation='source-over';ink.clearRect(0,0,mist.width,mist.height);if(!fog)return;ink.fillStyle='#062f37f2';ink.fillRect(0,0,mist.width,mist.height);ink.globalCompositeOperation='destination-out';for(const[x,y,r,f]of h){const q=f?r*k:r;if(q<.1)continue;const g=ink.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,'#000');g.addColorStop(.55,'#000');g.addColorStop(.8,'#0008');g.addColorStop(1,'#0000');ink.fillStyle=g;ink.fillRect(x-q,y-q,2*q,2*q)}};
  if(calm||!h.some(l=>l[3]))return paint(1);const t0=performance.now(),f=t=>{if(me!==turn)return;const q=Math.max(0,Math.min(1,(t-t0)/800));paint(1-(1-q)**3);if(q<1)requestAnimationFrame(f)};paint(0);requestAnimationFrame(f);setTimeout(()=>me===turn&&paint(1),1000)};
 // a name is known after a good climb
 const told=i=>!fog||done(i);
 const big=i=>PLACES[i]?.[0]==='volcano';
 function draw(o=c){const w=o.w,W=w.w,me=o===c,hub=o.hub,K=o.K,G=i=>w.at[i],ids=Object.keys(w.at),P=ids.filter(i=>!node(i)),J=ids.filter(node),th=[]; // th: what stands on the land, from the back to the front
  for(const i of P)if(known(i)){const[X,y0]=G(i),sea=i===hub,bx=X+(sea?-130:0),y=y0+(sea?176:-22*K(y0)),k=K(y)*(big(i)?1:.88);th.push([y,`${tap(`data-n="${i}"`,'',(told(i)?NM(i):'A place you haven\'t climbed yet')+(me&&i===here?'. Climb it':''))}<rect x="${bx-58}" y="${y-95*k}" width="116" height="${95*k+58}" fill="transparent"/><g transform="translate(${bx} ${y}) scale(${k})">${DR[PLACES[i][0]]()}</g></g>`],[y0-1,disc(i,o)]);if(done(i))th.push([y0+1,`<g transform="translate(${X+13} ${y0-1}) scale(.9)">${flag(0,0)}</g>`])}
  for(const i of J)if(known(i,o))th.push([G(i)[1],disc(i,o)],[G(i)[1]-5,post(...G(i))]);
  for(const e of w.ways)if(e.k!=='r'&&open(e))for(const i of[e.a,e.b])if(known(i)){const g=gate(i,e);th.push([g[1]+4,(e.k==='t'?cave:magic)(...g)])}
  const[mx,my]=me?G(here):[0,0];if(me)th.push([my+9,`<g id="mme" transform="${spot(mx,my)}"><ellipse cx="23" cy="41" rx="17" ry="6" fill="#0b3f3c" opacity=".35"/><g class="mz"><g class="hop">${x.hero().replace('<svg','<svg width="45" height="45" overflow="visible"')}</g></g></g>`]);th.sort((a,b)=>a[0]-b[0]);
  const names=P.filter(i=>known(i)).map(i=>{const x0=G(i)[0]+(i===hub?-130:0),y=G(i)[1]+(i===hub?206:36),q=w.quests.find(q=>q[0]===i);
   return(me&&i===here||!told(i)?'':`<text class="pname" y="${y}">${two(NM(i),13).map((t,j)=>`<tspan x="${Math.min(W-t.length*7,Math.max(t.length*7,x0))}" ${j?'dy="1em"':''}>${t}</tspan>`).join('')}</text>`)
   +(q&&been(i)&&!S().q[key(i)]?`${tap(`data-q="${i}"`,` transform="translate(${x0-(PLACES[i][0]==='city'?82:50)} ${G(i)[1]-88})"`,'Side quest: '+QUESTS[q[1]][0])}<circle r="34" fill="transparent"/><path d="M-19-17h38v30H4l-6 10-4-10h-13z" fill="#fff3dc"/><path d="M-3.500-12h7l-1.200 13h-4.600zM-3 4h6v5.500h-6z" fill="#ff5b3e"/></g>`:'')}).join('');
  const spots=[],arrows=!me?'':exits(here).map(o=>{let x,y,a;if(!o.l){[x,y]=gate(here,o.e);y-=58;a=90}else{let i=1;while(i<16&&Math.hypot(o.l[i][0]-mx,o.l[i][1]-my)<76)i++;[x,y]=o.l[i];a=Math.atan2(o.l[i+1][1]-o.l[i-1][1],o.l[i+1][0]-o.l[i-1][0])*180/Math.PI}
   const t=o.mv,sx=x<mx?-1:1,n=t.length*10.5+22,wide=t?n+28:20;spots.push([sx<0?x-wide:x-20,sx>0?x+wide:x+20,y]);return`${tap(`data-e="${w.ways.indexOf(o.e)}" data-to="${o.j}"`,` transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"`,o.t)}<circle r="37" fill="transparent"/>${t?`<g transform="translate(${sx*(n/2+12)} 0)"><rect x="${-n/2-8}" y="-17" width="${n+16}" height="34" rx="10" fill="#083f48"/><text x="${sx*6}" y="7" font-size="20" fill="#fff">${t}</text></g>`:''}<circle r="20" cy="3" fill="#083f48" opacity=".5"/><circle r="20" fill="${o.seen?'#c4e4e4':'#fff'}"/><path d="M-9 0H8M1-7l7 7-7 7" fill="none" stroke="${o.seen?'#136a76':'#e0422a'}" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${a.toFixed(0)})"/></g>`}).join('');
  // from a harbour the lanes lead out to sea
  const sails=!me||here!==hub?'':all.lanes.map((l,i)=>{if(l.a!==o.n&&l.b!==o.n)return'';const p=l.a===o.n?l.pts:back(l.pts),q=p.slice(0,12).find(q=>Math.hypot(q[0]-p[0][0],q[1]-p[0][1])>150&&all.lanes.every(m=>m===l||m.pts.every(t=>Math.hypot(q[0]-t[0],q[1]-t[1])>80)))||p[5+i*3],n=p[p.indexOf(q)+1],a=Math.atan2(n[1]-q[1],n[0]-q[0])*180/Math.PI;return`${tap(`data-s="${i}"`,` transform="translate(${q[0]-o.at[0]} ${q[1]-o.at[1]})"`,'Set sail')}<circle r="37" fill="transparent"/><circle r="20" cy="3" fill="#083f48" opacity=".5"/><circle r="20" fill="#fff"/><path d="M-9 0H8M1-7l7 7-7 7" fill="none" stroke="#136a76" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${a.toFixed(0)})"/></g>`}).join('');
  // Climb and the magnifier stand below your piece, where no arrow is
  const dy=[42,66,90,114,138].find(d=>spots.every(([a,b,y])=>b<mx-78||a>mx+76||Math.abs(y-my-d)>42))??42,go=!me||node(here)?'':`${tap('data-do="climb"',` transform="translate(${mx-26} ${my+dy})"`,`Climb. White ${ps[here].by[0]} of 3, Black ${ps[here].by[1]} of 3`)}<path d="M-56-34H54V34H-56z" fill="transparent"/><rect x="-50" y="-17" width="100" height="38" rx="19" fill="#7c2417"/><rect x="-50" y="-20" width="100" height="38" rx="19" fill="#ff5b3e"/><text y="7" font-size="23" fill="#2a0a06">Climb</text>${pips(ps[here])}</g>${tap('data-do="ex"',` transform="translate(${mx+54} ${my+dy})"`,'Explore')}<path d="M-25-34H36V34H-25z" fill="transparent"/><circle r="20" cy="2" fill="#062f37"/><circle r="20" cy="-1" fill="#136a76"/>${GLASS}</g>${told(here)?`<text class="pname" x="${mx}" y="${my+dy+66}">${NM(here)}</text>`:''}`;
  // zoomed out: the lands you have been to
  $('mnames').innerHTML=all.lands.flatMap((w,n)=>w.mid.map(([r,X,Y])=>{const l=ps.filter(p=>w.in[p.key]===r),k=l.filter(p=>S().b[p.key]||p.got).length;return k||!fog?`<text x="${LANDS[n].at[0]+X}" y="${LANDS[n].at[1]+Y}">${esc(REGIONS[r].name)}<tspan class="n" x="${LANDS[n].at[0]+X}" dy="1.1em">${k} of ${l.length}</tspan></text>`:''})).join('');
  o.live.innerHTML=th.map(t=>t[1]).join('')+names+`<g class="near">${go+arrows+sails}</g>`;cloud()}
 const look=(b=calm?'auto':'smooth',i=here)=>view.scrollTo({left:(c.at[0]+G(i)[0])*Z-view.clientWidth/2,top:(c.at[1]+G(i)[1])*Z-view.clientHeight*.55,behavior:b});

 /* walking */
 const ride=async(e,i)=>{const m=$('mme');if(calm||!m)return;if(e.k!=='r'){const g=gate(i,e);m.setAttribute('transform',spot(g[0],g[1]+8));await wait(250);m.style.transition='opacity .35s';m.style.opacity=0;return wait(420)}
  const l=e.a===i?e.pts:back(e.pts),d=Math.hypot(l[0][0]-l[24][0],l[0][1]-l[24][1]),T=320+d*2.2,n=Math.max(2,Math.round(d/42)),t0=performance.now();c.live.append(m);
  // a hidden page draws no frames: then the walk ends by itself
  await Promise.race([wait(T+400),new Promise(ok=>{const f=t=>{const q=Math.max(0,Math.min(1,(t-t0)/T)),j=q*24,a=l[Math.floor(j)],b=l[Math.min(24,Math.floor(j)+1)],u=j%1;m.setAttribute('transform',spot(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-Math.abs(Math.sin(q*n*Math.PI))*16));q<1?requestAnimationFrame(f):ok()};requestAnimationFrame(f)})])};
 const walk=async l=>{if(busy||!l.length)return;busy=true;let hi='';try{for(const e of l){const j=other(e,here),was=been(j);look(undefined,j);await ride(e,here);if($('openings').hidden)break;fresh=was?[]:[j];if(!was&&!node(j)){const r=c.w.in[j];hi=ps.some((p,i)=>c.w.in[i]===r&&been(String(i)))?of(j).some(e=>!open(e))?'You feel a draught here…':'':`Welcome to ${REGIONS[r].name}!`;delete S().s[key(j)]}if(node(j))c.cross.add(j);at(j);draw();fresh=[]}}finally{busy=false}x.save();look();if(hi)x.toast(hi)};
 // over the sea to another harbour: the view goes with the ship
 const sail=async l=>{if(busy)return;busy=true;try{const o=L[l.a===c.n?l.b:l.a],p=l.a===c.n?l.pts:back(l.pts),was=!!S().b[key(o.hub)];await load(o);links(o);draw(o);trip=l;fresh=[];draw();trip=null;const m=$('mme');
  if(!calm&&m){const T=Math.min(6500,1500+p.reduce((s,q,i)=>i?s+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0)*.8),t0=performance.now();m.innerHTML=`<g transform="scale(1.100)">${DR.ship()}</g>`;c.live.append(m);
   await Promise.race([wait(T+500),new Promise(ok=>{const f=t=>{const q=Math.max(0,Math.min(1,(t-t0)/T)),e=q*q*(3-2*q)*60,i=Math.min(59,Math.floor(e)),u=e-i,X=p[i][0]+(p[i+1][0]-p[i][0])*u,Y=p[i][1]+(p[i+1][1]-p[i][1])*u;m.setAttribute('transform',`translate(${X-c.at[0]} ${Y-c.at[1]+Math.sin(t/300)*4})`);view.scrollTo(X*Z-view.clientWidth/2,Y*Z-view.clientHeight*.55);q<1&&!$('openings').hidden?requestAnimationFrame(f):ok()};requestAnimationFrame(f)})])}
  if($('openings').hidden)return;const from=c;c=o;at(o.hub);fresh=was?[]:[o.hub];draw(from);draw();fresh=[];x.save();look();x.toast(was?`Back at ${LANDS[o.n].name}`:`Land in sight! ${LANDS[o.n].name}`)}catch{x.toast('The map didn\'t load. Reopen the game to try again.')}finally{busy=false}};
 // the shortest way over what you know, or over any road when there is none
 const way=(to,any)=>{const from={[here]:null},q=[here];for(const i of q){if(i===to){const l=[];for(let j=to;from[j];j=other(from[j],j))l.unshift(from[j]);return l}for(const e of of(i))if(any?e.k==='r':open(e)){const j=other(e,i);if(!(j in from)&&(any||j===to||been(j))){from[j]=e;q.push(j)}}}};
 view.onclick=ev=>{if(Z<WIDE){const q=view.getBoundingClientRect(),X=ev.clientX-q.left,Y=ev.clientY-q.top;if(c&&!busy)zoom(NEAR,X,Y);return}const g=ev.target.closest('.tap');if(!g||busy)return;const d=g.dataset;if(d.s)return sail(all.lanes[d.s]);if(d.e)return walk([c.w.ways[d.e]]);if(d.do)return(d.do==='climb'?climb:explore)(+here);
  if(d.q){if(!c.w.at[d.q])return x.toast('Only a ship gets you there. Find a harbour.');if(d.q===here)return x.quest(QUESTS[c.w.quests.find(q=>q[0]===here)[1]]);return walk(way(d.q)||way(d.q,1)||[])}
  if(d.n===here)return climb(+here);
  if(!c.w.at[d.n])return x.toast('Only a ship gets you there. Find a harbour.');const l=way(d.n)||(been(d.n)||!fog)&&way(d.n,1);if(l)walk(l);else x.toast('You can see it, but you don\'t know the way yet.')};
 view.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.tap')){e.preventDefault();view.onclick(e)}};
 $('mfog').onclick=()=>{if(busy)return;fog=!fog;for(const o of L)if(o.w)draw(o);tools()};
 // a side quest is solved: you see a place far away
 const quest=()=>{const q=c?.w.quests.find(q=>q[0]===here);if(!q)return'';S().q[key(here)]=1;if(been(q[2]))return'Side quest done!';S().s[key(q[2])]=1;return`Side quest done! You see something far away in ${REGIONS[c.w.in[q[2]]].name}.`};
 return{page,quest}}
