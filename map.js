// The opening map: three continents with nine lands, every place is a piece (pieces.js), and you walk your piece from one to the next. The land comes from land/*.json (made by tools/map), the drawings from land.js, names and texts from land-data.js.
// One world that scrolls: every continent is drawn once, when it comes near the screen, below one small picture of the fog, and what changes (places, names, arrows, your piece) stands on top.
// S.mp: at: the key of the place you are at, b: places you have been to, s: places a side quest showed you from far away, q: side quests done. A place with a good climb counts as visited, so older saves open what they have.
// Roads and crossings aren't saved: a crossing is known when it lies between places you have been to.
import {LANDS,REGIONS,PLACES,QUESTS,WORLD} from './land-data.js';
import {DR,ground,world,near,cave,magic,post,flag} from './land.js';
import {esc} from './explain.js';
const calm=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches,wait=t=>new Promise(r=>setTimeout(r,t));
const json=async f=>{const r=await fetch('land/'+f+'.json');if(!r.ok)throw Error(f);return r.json()};
const node=i=>i[0]==='J',other=(e,i)=>e.a===i?e.b:e.a,back=l=>[...l].reverse(),NM=i=>node(i)?'A crossing':PLACES[i][1];
const two=(t,n)=>t.split(' ').reduce((a,w)=>{const l=a.at(-1);l&&(l+' '+w).length<=n?a[a.length-1]=l+' '+w:a.push(w);return a},[]);
const same=l=>{let n=0;while(l.length&&l[0][n]!==undefined&&l.every(w=>w[n]===l[0][n]))n++;return n};
const wind=l=>['east','south-east','south','south-west','west','north-west','north','north-east'][(Math.round(Math.atan2(l[24][1]-l[0][1],l[24][0]-l[0][0])/Math.PI*4)+8)%8];
const GLASS='<path d="M-3-3m-8 0a8 8 0 1016 0a8 8 0 10-16 0M4 4l7 7" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>';
const PX=.645,SOFT=10; // the size on the screen, and how much smaller the picture of the fog is
// x: what app.js lends. pieces(): all pieces in the order of LIST with their state, climb(i), explore(i), board(i): a small board
export function map(x,{pieces,climb,explore,board}){const{$}=x,view=$('mview'),stage=$('mstage'),mist=$('mist'),ink=mist.getContext('2d'),S=()=>x.S().mp;
 let all=null,c=null,ps=[],here='',last='',fog=true,far=false,busy=false,fresh=[],msg='',from=''; // c: the continent you are on
 const L=LANDS.map((l,n)=>({n,at:l.at,hub:String(l.hub),ground:$('mg'+n),live:$('ml'+n),cross:new Set()}));
 const G=i=>c.w.at[i],of=i=>c.w.ways.filter(e=>e.a===i||e.b===i),key=i=>ps[i].key;
 const been=(i,o=c)=>node(i)?o.cross.has(i):!!(S().b[key(i)]||ps[i].got),done=i=>!node(i)&&ps[i].got>0,known=(i,o=c)=>!fog||been(i,o)||!node(i)&&!!S().s[key(i)];
 const open=e=>e.k==='r'||!fog||done(e.a)||done(e.b),gate=(i,e)=>e.a===i?e.pa:e.pb;
 const count=r=>{const l=ps.filter(p=>all[REGIONS[r].on].in[p.key]===r);return`${l.filter(p=>S().b[p.key]||p.got).length} of ${l.length}`};
 // the crossings on the shortest road from one place you know to the next
 const links=o=>{const road={};for(const e of o.w.ways)if(e.k==='r')for(const[a,b]of[[e.a,e.b],[e.b,e.a]])(road[a]??=[]).push(b);
  for(const s in o.w.at)if(!node(s)&&been(s)){const from={[s]:null},q=[s];for(const i of q)if(i===s||node(i))for(const j of road[i])if(!(j in from)){from[j]=i;q.push(j);if(!node(j)&&been(j))for(let k=i;k!==s;k=from[k])o.cross.add(k)}}};
 const load=o=>o.p??=json(o.n).then(w=>{o.w=w;o.K=near(w);for(const e of[o.ground,o.live]){e.setAttribute('viewBox',`0 0 ${w.w} ${w.h}`);e.style.cssText=`left:${o.at[0]*PX}px;top:${o.at[1]*PX}px;width:${w.w*PX}px;height:${w.h*PX}px`}o.ground.innerHTML=ground(o.n,w,LANDS[o.n],REGIONS)},e=>{o.p=null;throw e});
 // a continent is drawn when it comes near the screen
 const seen=()=>{if(far||$('openings').hidden)return;for(const o of L)if(!o.p){const s=all[o.n],l=o.at[0]*PX-view.scrollLeft,t=o.at[1]*PX-view.scrollTop;if(l<view.clientWidth+200&&t<view.clientHeight+200&&l+s.w*PX>-200&&t+s.h*PX>-200)load(o).then(()=>{links(o);draw(o)},()=>{})}};
 view.addEventListener('scroll',seen,{passive:true});stage.style.cssText=`width:${WORLD[0]*PX}px;height:${WORLD[1]*PX}px`;mist.width=WORLD[0]/SOFT;mist.height=WORLD[1]/SOFT;
 const at=i=>{here=i;if(!node(i)){last=i;const m=S();m.at=key(i);m.b[key(i)]=1}};
 const where=k=>all.findIndex(a=>k in a.in);

 /* the page. The place in the save decides where you are */
 const page=()=>arrive().catch(()=>x.toast('The map didn\'t load. Reopen the game to try again.'));
 async function arrive(){if(busy)return;ps=pieces();all??=await json('all');if(S().at!==from)far=false; // a climb took you somewhere
  const i=String(ps.findIndex(p=>p.key===S().at));if(i==='-1'||far)return sea();
  const o=L[where(S().at)];await load(o);if($('openings').hidden)return;c=o;if(last!==i)at(i);for(const o of L)if(o.w)links(o);sign();show();for(const o of L)if(o.w)draw(o);look('auto');seen();msg=''}
 const show=()=>{stage.hidden=far;$('mfar').toggleAttribute('hidden',!far)};
 async function sea(){far=true;from=S().at;const on=all.map(a=>a.in[S().at]).find(r=>r!==undefined)??-1;$('mfar').setAttribute('viewBox',`0 0 ${WORLD}`);$('mfar').innerHTML=world(all,LANDS,REGIONS,WORLD,count,on,x.hero());show();
  const n=ps.filter(p=>S().b[p.key]||p.got).length;$('msign').innerHTML=`<div><h2>${on<0?'Where will you land?':'The world of openings'}</h2><p>${on<0?'Every land is a family of openings. Pick one and look around.':`You know ${n} of ${ps.length} places. Tap a land to go there.`}</p></div>`;tools();view.scrollTo(0,0)}
 const tools=()=>{$('mworld').hidden=far;$('mfog').hidden=far;$('mfog').setAttribute('aria-pressed',!fog);const f=x.S().om.length;$('cfix').hidden=!f;$('cfix').textContent=`Fix ${f}`;$('cfix').setAttribute('aria-label',`Fix ${f} opening mistakes`)};
 const go=r=>{far=false;const m=S(),k=key(REGIONS[r].hub);if(all[REGIONS[r].on].in[m.at]!==r){m.at=k;m.b[k]=1;last='';x.save()}return page()};

 /* which moves lead where. The arrows name a move only when it is certain and leads one way */
 const exits=i=>{const on=c.w.links.filter(l=>l.a===last&&l.r.includes(i)&&l.r.at(-1)!==i),k=on.length>1?same(on.map(l=>l.w)):0;return of(i).filter(open).map(e=>{const j=other(e,i),l=e.k!=='r'?null:e.a===i?e.pts:back(e.pts),m=on.filter(l=>l.r[l.r.indexOf(i)+1]===j).map(l=>l.w),n=m.length?same(m):0,
  mv=e.k==='r'&&n?m[0].slice(Math.min(k,n-1),n).at(-1):'';return{e,j,l,mv,t:e.k==='t'?'Through the tunnel':e.k==='m'?'Through the magic gate':mv||`Road to the ${wind(l)}`,seen:been(j)}}).map((o,i,l)=>o.mv&&l.some(q=>q!==o&&q.mv===o.mv)?{...o,mv:'',t:`Road to the ${wind(o.l)}`}:o)};
 const spot=(X,Y)=>`translate(${(X-30).toFixed(1)} ${(Y-55).toFixed(1)}) scale(1.340)`;
 const disc=(i,o)=>{const[x,y]=o.w.at[i],q=(node(i)?9:15)*o.K(y),f=!node(i)&&ps[i].built?['#ffce4a','#c98a12','#ffe58f']:!node(i)&&been(i,o)?['#ff7a5c','#b5382a','#ffa58c']:['#f1ebc4','#8f8a5c','#fff'];return`<ellipse cx="${x}" cy="${y+7}" rx="${q+3}" ry="${(q+3)*.56}" fill="#0b3f3c" opacity=".35"/><ellipse cx="${x}" cy="${y+5}" rx="${q}" ry="${q*.56}" fill="${f[1]}"/><ellipse cx="${x}" cy="${y}" rx="${q}" ry="${q*.56}" fill="${f[0]}"/><ellipse cx="${x-q*.1}" cy="${y-q*.08}" rx="${q*.62}" ry="${q*.3}" fill="${f[2]}" opacity=".75"/>`};
 const tap=(a,b,t)=>`<g class="pl" ${a} role="button" tabindex="0" aria-label="${esc(t)}"${b}>`;
 // the fog: one picture for the whole world with holes where you have been
 const holes=()=>L.flatMap(o=>{if(!o.w)return[];const li=[],add=(x,y,r,f)=>li.push([(x+o.at[0])/SOFT,(y+o.at[1])/SOFT,r*1.25/SOFT,f]),nu=i=>o===c&&fresh.includes(i);
  for(const i in o.w.at)if(known(i,o)){const[x,y]=o.w.at[i];add(x,y-(node(i)?0:30),node(i)?105:big(i)?190:155,nu(i));if(i===o.hub)add(x-120,y+130,170)}
  for(const e of o.w.ways)if(e.k==='r'){if(been(e.a,o)&&been(e.b,o))e.pts.forEach((p,i)=>i%5===0&&add(...p,92,nu(e.a)||nu(e.b)));else for(const[i,l]of[[e.a,e.pts],[e.b,back(e.pts)]])if(been(i,o))l.slice(0,13).forEach((p,k)=>k%4===0&&add(...p,82-k*3,nu(i)))}
  return li});
 let turn=0;const cloud=()=>{const me=++turn,h=fog?holes():[],paint=k=>{ink.globalCompositeOperation='source-over';ink.clearRect(0,0,mist.width,mist.height);if(!fog)return;ink.fillStyle='#062f37f2';ink.fillRect(0,0,mist.width,mist.height);ink.globalCompositeOperation='destination-out';for(const[x,y,r,f]of h){const q=f?r*k:r;if(q<.1)continue;const g=ink.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,'#000');g.addColorStop(.55,'#000');g.addColorStop(.8,'#0008');g.addColorStop(1,'#0000');ink.fillStyle=g;ink.fillRect(x-q,y-q,2*q,2*q)}};
  if(calm||!h.some(l=>l[3]))return paint(1);const t0=performance.now(),f=t=>{if(me!==turn)return;const q=Math.max(0,Math.min(1,(t-t0)/800));paint(1-(1-q)**3);if(q<1)requestAnimationFrame(f)};paint(0);requestAnimationFrame(f);setTimeout(()=>me===turn&&paint(1),1000)};
 const big=i=>PLACES[i]?.[0]==='volcano';
 function draw(o=c){const w=o.w,W=w.w,me=o===c,hub=o.hub,K=o.K,G=i=>w.at[i],ids=Object.keys(w.at),P=ids.filter(i=>!node(i)),J=ids.filter(node),th=[]; // th: what stands on the land, from the back to the front
  for(const i of P)if(known(i)){const[X,y0]=G(i),sea=i===hub,bx=X+(sea?-130:0),y=y0+(sea?176:-22*K(y0)),k=K(y)*(big(i)?1:.88);th.push([y,`${tap(`data-n="${i}"`,'',NM(i))}<rect x="${bx-58}" y="${y-95*k}" width="116" height="${95*k+58}" fill="transparent"/><g transform="translate(${bx} ${y}) scale(${k})">${DR[PLACES[i][0]]()}</g></g>`],[y0-1,disc(i,o)]);if(done(i))th.push([y0+1,`<g transform="translate(${X+13} ${y0-1}) scale(.9)">${flag(0,0)}</g>`])}
  for(const i of J)if(known(i,o))th.push([G(i)[1],disc(i,o)],[G(i)[1]-5,post(...G(i))]);
  for(const e of w.ways)if(e.k!=='r'&&open(e))for(const i of[e.a,e.b])if(known(i)){const g=gate(i,e);th.push([g[1]+4,(e.k==='t'?cave:magic)(...g)])}
  const[mx,my]=me?G(here):[0,0];if(me)th.push([my+9,`<g id="mme" transform="${spot(mx,my)}"><ellipse cx="23" cy="41" rx="17" ry="6" fill="#0b3f3c" opacity=".35"/><g class="hop">${x.hero().replace('<svg','<svg width="45" height="45" overflow="visible"')}</g></g>`]);th.sort((a,b)=>a[0]-b[0]);
  const names=P.filter(i=>known(i)).map(i=>{const x0=G(i)[0]+(i===hub?-130:0),y=G(i)[1]+(i===hub?206:36),q=w.quests.find(q=>q[0]===i);
   return(me&&i===here?'':`<text font-size="24" fill="#fff" stroke="#083f48" stroke-width="7">${two(NM(i),13).map((t,j)=>`<tspan x="${Math.min(W-t.length*7,Math.max(t.length*7,x0))}" y="${y+j*24}">${t}</tspan>`).join('')}</text>`)
   +(q&&been(i)&&!S().q[key(i)]?`${tap(`data-q="${i}"`,` transform="translate(${x0-(PLACES[i][0]==='city'?82:50)} ${G(i)[1]-88})"`,'Side quest: '+QUESTS[q[1]][0])}<circle r="34" fill="transparent"/><path d="M-19-17h38v30H4l-6 10-4-10h-13z" fill="#fff3dc"/><path d="M-3.500-12h7l-1.200 13h-4.600zM-3 4h6v5.500h-6z" fill="#ff5b3e"/></g>`:'')}).join('');
  const spots=[],arrows=!me?'':exits(here).map(o=>{let x,y,a;if(!o.l){[x,y]=gate(here,o.e);y-=58;a=90}else{let i=1;while(i<16&&Math.hypot(o.l[i][0]-mx,o.l[i][1]-my)<76)i++;[x,y]=o.l[i];a=Math.atan2(o.l[i+1][1]-o.l[i-1][1],o.l[i+1][0]-o.l[i-1][0])*180/Math.PI}
   const t=o.mv,sx=x<mx?-1:1,n=t.length*10.5+22,wide=t?n+28:20;spots.push([sx<0?x-wide:x-20,sx>0?x+wide:x+20,y]);return`${tap(`data-e="${w.ways.indexOf(o.e)}" data-to="${o.j}"`,` transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"`,o.t)}<circle r="37" fill="transparent"/>${t?`<g transform="translate(${sx*(n/2+12)} 0)"><rect x="${-n/2-8}" y="-17" width="${n+16}" height="34" rx="10" fill="#083f48"/><text x="${sx*6}" y="7" font-size="20" fill="#fff">${t}</text></g>`:''}<circle r="20" cy="3" fill="#083f48" opacity=".5"/><circle r="20" fill="${o.seen?'#c4e4e4':'#fff'}"/><path d="M-9 0H8M1-7l7 7-7 7" fill="none" stroke="${o.seen?'#136a76':'#e0422a'}" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${a.toFixed(0)})"/></g>`}).join('');
  // Climb and the magnifier stand below your piece, where no arrow is
  const dy=[42,66,90,114,138].find(d=>spots.every(([a,b,y])=>b<mx-78||a>mx+76||Math.abs(y-my-d)>42))??42,go=!me||node(here)?'':`${tap('data-do="climb"',` transform="translate(${mx-26} ${my+dy})"`,'Climb')}<path d="M-56-34H54V34H-56z" fill="transparent"/><rect x="-50" y="-17" width="100" height="38" rx="19" fill="#7c2417"/><rect x="-50" y="-20" width="100" height="38" rx="19" fill="#ff5b3e"/><text y="7" font-size="23" fill="#2a0a06">Climb</text></g>${tap('data-do="ex"',` transform="translate(${mx+54} ${my+dy})"`,'Explore')}<path d="M-25-34H36V34H-25z" fill="transparent"/><circle r="20" cy="2" fill="#062f37"/><circle r="20" cy="-1" fill="#136a76"/>${GLASS}</g>`;
  o.live.innerHTML=th.map(t=>t[1]).join('')+names+go+arrows;cloud()}
 function sign(){tools();const i=here,p=ps[node(i)?last:i],m=msg?`<strong>${esc(msg)}</strong> `:'',hid=!node(i)&&!done(i)&&of(i).some(e=>e.k!=='r'&&!open(e));
  const state=node(i)?'':p.built?`Built. ${p.found} of ${p.names} variation${p.names===1?'':'s'} found`:`White ${p.by[0]} of 3, Black ${p.by[1]} of 3${hid&&p.got===0?'. You feel a draught here…':''}`;
  $('msign').innerHTML=`${board(p)}<div><h2>${esc(node(i)?'Which way?':NM(i))}</h2><p>${m}${node(i)?`You come from ${esc(NM(last))}. Every road leads somewhere good.`:msg.length>40?'':esc(PLACES[i][2])}</p>${state?`<p class="st">${state}</p>`:''}</div>`}
 const look=(b=calm?'auto':'smooth',i=here)=>view.scrollTo({left:(c.at[0]+G(i)[0])*PX-view.clientWidth/2,top:(c.at[1]+G(i)[1])*PX-view.clientHeight*.55,behavior:b});

 /* walking */
 const ride=async(e,i)=>{const m=$('mme');if(calm||!m)return;if(e.k!=='r'){const g=gate(i,e);m.setAttribute('transform',spot(g[0],g[1]+8));await wait(250);m.style.transition='opacity .35s';m.style.opacity=0;return wait(420)}
  const l=e.a===i?e.pts:back(e.pts),d=Math.hypot(l[0][0]-l[24][0],l[0][1]-l[24][1]),T=320+d*2.2,n=Math.max(2,Math.round(d/42)),t0=performance.now();c.live.append(m);
  // a hidden page draws no frames: then the walk ends by itself
  await Promise.race([wait(T+400),new Promise(ok=>{const f=t=>{const q=Math.max(0,Math.min(1,(t-t0)/T)),j=q*24,a=l[Math.floor(j)],b=l[Math.min(24,Math.floor(j)+1)],u=j%1;m.setAttribute('transform',spot(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-Math.abs(Math.sin(q*n*Math.PI))*16));q<1?requestAnimationFrame(f):ok()};requestAnimationFrame(f)})])};
 const walk=async l=>{if(busy||!l.length)return;busy=true;msg='';try{for(const e of l){const j=other(e,here),was=been(j);look(undefined,j);await ride(e,here);if($('openings').hidden)break;fresh=was?[]:[j];if(!was&&!node(j)){const r=c.w.in[j];msg=ps.some((p,i)=>c.w.in[i]===r&&been(String(i)))?'You found a new place!':`Welcome to ${REGIONS[r].name}!`;delete S().s[key(j)]}if(node(j))c.cross.add(j);at(j);draw();fresh=[]}}finally{busy=false}x.save();if(!far){sign();look()}};
 // the shortest way over what you know, or over any road when there is none
 const way=(to,any)=>{const from={[here]:null},q=[here];for(const i of q){if(i===to){const l=[];for(let j=to;from[j];j=other(from[j],j))l.unshift(from[j]);return l}for(const e of of(i))if(any?e.k==='r':open(e)){const j=other(e,i);if(!(j in from)&&(any||j===to||been(j))){from[j]=e;q.push(j)}}}};
 view.onclick=ev=>{const g=ev.target.closest('.pl,[data-r]');if(!g||busy)return;const d=g.dataset;if(d.r)return go(+d.r);if(d.e)return walk([c.w.ways[d.e]]);if(d.do)return(d.do==='climb'?climb:explore)(+here);
  if(d.q){if(!c.w.at[d.q])return;if(d.q===here)return x.quest(QUESTS[c.w.quests.find(q=>q[0]===here)[1]]);return walk(way(d.q)||way(d.q,1)||[])}
  if(d.n===here){if(here===c.hub)sea();return}
  // on another continent: a boat takes you
  if(!c.w.at[d.n]){if(!been(d.n)&&fog)return;const m=S();m.at=key(d.n);m.b[m.at]=1;x.save();return page()}const l=way(d.n)||(been(d.n)||!fog)&&way(d.n,1);if(l)walk(l);else{msg=`You can see ${NM(d.n)}, but you don't know the way yet.`;sign();msg=''}};
 view.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.pl')){e.preventDefault();view.onclick(e)}};
 $('mworld').onclick=()=>{if(!busy)sea()};$('mfog').onclick=()=>{if(busy)return;fog=!fog;for(const o of L)if(o.w)draw(o);sign()};
 // a side quest is solved: you see a place far away
 const quest=()=>{const q=c?.w.quests.find(q=>q[0]===here);if(!q)return'';S().q[key(here)]=1;if(been(q[2]))return msg='Side quest done!';S().s[key(q[2])]=1;fresh=[q[2]];return msg=`Side quest done! In the distance you see ${NM(q[2])} in ${REGIONS[c.w.in[q[2]]].name}.`};
 // a climb ended here
 const news=t=>{msg=t};
 return{page,quest,news}}
