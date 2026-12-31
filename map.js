// The opening map: three islands with nine lands, and Champions' Isle for what isn't a level (ISLE in land-data.js). You walk your piece from one to the next. The land comes from land/ (made by docs/opening-map and tools/map), names and texts from land-data.js. world.js draws all of it in 3D; this file knows the rules, says what stands where, and lays names, buttons and your piece over the picture.
// Every continent is loaded when it comes near the screen.
// Every place is a level: an opening, a puzzle place (TRICKS in land-data.js, played in app.js) or a place for games (GAMES, versus.js). Passing it is the only way on, as in Mario. One good climb finishes an opening, one win a place for games, and the roads to its next levels appear (order()), also the side road to a tunnel or magic gate: a stop of its own that brings you to another place, also one you haven't reached yet.
// S.mp: at: the key of the place you are at, b: places you have been to, also the tunnels and gates you have used, s: places a chest showed you from far away, c: the colour of the first try, t: tries that didn't work, k: the puzzle places, r: the puzzles on the roads, v: the land they stand on, d: the day the last one came by itself. A place with a good climb counts as visited, so older saves open what they have.
// Nothing here tells you which opening a place is: you find out by playing it. Its name stands on the map after your first good climb there.
// Roads and crossings aren't saved: they follow from the levels that are finished.
import {LANDS,REGIONS,PLACES,QUESTS,ISLE,MIXED,GAMES,spotName,TRICKS,THEMES,LEVELS} from './land-data.js';
import {DR,near,SPOT} from './land.js';
import {esc} from './explain.js';
import {painter,men} from './gear.js';
const calm=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches,wait=t=>new Promise(r=>setTimeout(r,t));
const json=async f=>{const r=await fetch('land/'+f+'.json');if(!r.ok)throw Error(f);return r.json()};
const node=i=>i[0]==='J',stall=i=>i in ISLE,door=i=>'tg'.includes(i[0]),lvl=i=>!node(i)&&!stall(i)&&!door(i),other=(e,i)=>e.a===i?e.b:e.a,back=l=>[...l].reverse(),NM=i=>PLACES[i][1];
const same=l=>{let n=0;while(l.length&&l[0][n]!==undefined&&l.every(w=>w[n]===l[0][n]))n++;return n};
const wind=l=>['east','south-east','south','south-west','west','north-west','north','north-east'][(Math.round(Math.atan2(l[24][1]-l[0][1],l[24][0]-l[0][0])/Math.PI*4)+8)%8];
/* Puzzles wait on the roads. r: 'continent:road' to {t: since when, k: which of QUESTS, i: its puzzle once you have looked, m: you missed it}.
 One comes with most new roads and one every day, for BACK days at most when you were away. After BORED days it gets bored and leaves. One you missed stays until it is solved cleanly, here or in a repair shop */
export const BORED=7,BACK=3,MOST=6,DAY=864e5;
export const tidy=(r,miss,now)=>{for(const k in r)if(r[k].m?!miss.includes(r[k].i):now-r[k].t>BORED*DAY)delete r[k];return MOST-Object.values(r).filter(v=>!v.m).length};
// the last level on the way to a place that you can get to (can) and haven't finished. It is finished before anything behind it appears
export const blocker=(trails,to,can)=>{const l=new Set([to]);for(const i of l){if(can(i))return i;for(const t of trails)if(t.b===i&&(t.tree||t.or))for(const j of[t.a,...t.x||[]])l.add(j)}};
export const TRIES=3,OPEN=10; // TRIES: after that many the road appears without a win, so that nobody is stuck. OPEN: how many places you pass before ships sail to the special island
/* which level opens which, from what the roads of the plan say (docs/opening-map): c: it lies behind that many further crossings, l: a round trip, e: it opens from both ends, s: a side road to a tunnel or magic gate, f: always open.
 Returns the trails: the roads w from a to b, tree: finishing a opens b, with x one of these openings, before the crossing, has to be finished too. or: so does this one, from either end: past a place that stands between two openings. The others join two levels that are both finished, so that you can walk in circles.
 home: the road that leads to a stop from the harbour's side */
export function order(w){const home={},level=i=>i in w.in,trails=[];
 for(const side of[0,1])w.ways.forEach((e,i)=>{if(!e.l&&!!(e.e||e.s)===!!side&&!(e.b in home))home[e.b]=i});
 w.ways.forEach((e,i)=>{if(e.s||e.f||!level(e.b))return;const l=[i],{b}=e;let{a}=e;while(!level(a)){l.unshift(home[a]);a=w.ways[home[a]].a}
  if(e.l)trails.push({a,b,w:l});else if(e.e)trails.push({a,b,w:l,or:true},{a:b,b:a,w:l,or:true});else trails.push({a,b,w:l,tree:true,c:e.c||0})});
 const from=t=>{let a=t.a;while(a in TRICKS||a in GAMES)a=trails.find(q=>q.tree&&q.b===a).a;return a}; // the opening a road comes from, past puzzles and games
 for(const t of trails)if(t.c){const l=trails.filter(q=>q.tree&&+q.b>=0&&q.c<t.c&&from(q)===from(t)).map(q=>q.b);if(l.length)t.x=l}
 return{trails,home}}
// a puzzle blocks like any other place: its road ends there (half: the end you can get to), and what lies behind it is not there yet. from: where you can be anyway, so wherever you have been stays
export function dam(ways,roads,from,shut){const to=new Set(from),on=new Set(),half=new Map();for(const i of to)for(const n of roads){const e=ways[n];if((e.a===i||e.b===i)&&!shut(n))to.add(e.a===i?e.b:e.a)}
 for(const n of roads){const a=to.has(ways[n].a),b=to.has(ways[n].b);if(a||b)on.add(n);if(a!==b)half.set(n,a?'a':'b')}return{to,on,half}}
/* the steps in which new roads grow, always away from the level you have just finished (from). grow, rest, half: see links().
 Each road is {n, h: the half that grows, was: the half that is already there, back: it grows from its end b} */
export function growth(ways,{on,grow,rest,half},from){const left=new Set(grow),steps=[],P=new Set([from]),ends=n=>[ways[n].a,ways[n].b],add=n=>ends(n).forEach(i=>P.add(i)); // P: where the roads have got to, nearest first
 if(rest.length){steps.push(rest.map(([n,h])=>({n,h:h==='a'?'b':'a',was:h,back:h==='b'})));rest.forEach(([n])=>add(n))}
 while(left.size){let now=[...left].filter(n=>ends(n).some(i=>P.has(i)));
  if(!now.length){const s=P.size;for(const i of P)for(const n of on)if(!left.has(n)&&ends(n).includes(i))add(n);if(P.size>s)continue;now=[...left]} // on along the roads that were there before
  const l=[...P],far=i=>P.has(i)?l.indexOf(i):1e9;steps.push(now.map(n=>({n,h:half.get(n)||'',was:'',back:far(ways[n].b)<far(ways[n].a)})));for(const n of now){add(n);left.delete(n)}}
 return steps}
const PACE=700; // how long one step of new roads grows, in ms
const NEAR=.645,WIDE=.42,STOP=12,QUAY=176; // sizes on the screen as in world.js. STOP: where on a road (0 to 24) its puzzle is, a place like any other. QUAY: how far the landing stage is from its harbour
// the drawings for the list of places: each is made once and kept as a picture
const kept={},pic=t=>URL.createObjectURL(new Blob([t],{type:'image/svg+xml'}));
// how much room a drawing takes
const box=t=>{const e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.innerHTML=`<g>${t}</g>`;document.body.append(e);const b=e.firstChild.getBBox();e.remove();return{x:b.x,y:b.y,w:b.width,h:b.height}};
// cut to size
const art=(k,f)=>{if(!kept[k]){const b=box(f()),v=[Math.floor(b.x)-5,Math.floor(b.y)-5,Math.ceil(b.w)+10,Math.ceil(b.h)+10],u=pic(`<svg xmlns="http://www.w3.org/2000/svg" width="${v[2]*2}" height="${v[3]*2}" viewBox="${v.join(' ')}">${f()}</svg>`);kept[k]=`<image href="${u}" x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}"/>`}return kept[k]};
// x: what app.js lends. pieces(): all pieces in the order of LIST with their state, climb(i)
export function map(x,{pieces,climb}){const{$}=x,view=$('mview'),S=()=>x.S().mp;
 let E=null,all=null,c=null,ps=[],here='',last='',busy=false,meet=null,dock=false; // E: the 3D world, c: the continent you are on, dock: you stand on the landing stage of its harbour, where the ships leave, meet: the puzzle you stand at (e: its road)
 const L=LANDS.map((l,n)=>({n,at:l.at,hub:String(l.hub),on:null,grow:[],half:new Map(),rest:[],steps:[],tags:[]})),FAR=L[3],LAST=REGIONS.length-1; // the special island and its land
 let isle,dots=-1;const lanes=()=>ships()?all.lanes.filter(l=>isle||l.b!==3):[]; // isle: is it open? Until then nothing shows that it is there. dots: how many lanes are drawn
 // the sea is a road too: no pier, ship or lane before the first harbour is passed. Whoever may sail to the special island has long been at sea
 const ships=()=>isle||LANDS.slice(0,3).some(l=>free(l.hub));
 const G=(i,o=c)=>o.w.at[i],of=i=>c.w.ways.filter(e=>e.a===i||e.b===i),key=i=>ps[i].key;
 // hit: finished once, both: with both colours, free: its roads are there. on: the roads that are there, grow: those that have just appeared, half: those that end at a puzzle, with the end you can get to, rest: those that go on again
 const been=i=>lvl(i)?!!(S().b[key(i)]||ps[i].got||x.S().ev[i]):!!S().b[i],hit=i=>lvl(i)&&(ps[i].got>0||ps[i].built),both=i=>lvl(i)&&(ps[i].built||ps[i].by.every(n=>n>0)),passed=i=>hit(i)||S().t[key(i)]>=TRIES,free=passed;
 const ready=(t,f=free)=>t.tree?f(t.a)&&(!t.x||t.x.some(f)):f(t.a)&&(t.or||f(t.b));
 // version 12 has other roads: the puzzles that waited on the old ones leave (missed ones are in the repair shop), and whoever played before finds the special island open
 const older=()=>{const m=S(),a=x.S();if(m.v===4)return;m.r={};if(a.n||a.xp||ps.some(p=>p.got))m.b.champ=1;m.v=4};
 const links=o=>{const was=o.on,{half}=o,{ways}=o.w;o.on=new Set();o.shown=new Set([o.hub]);for(const t of o.trails)if(ready(t)){for(const i of t.w)o.on.add(i);if(t.tree||t.or)o.shown.add(t.b)}
  // wherever you have been there is a way back to the harbour, or from a tunnel or gate to the place beside it
  for(const i in o.w.at)if(been(i))for(let j=i;j in o.home;){const n=o.home[j];o.on.add(n);j=ways[n].a;if(door(i))break}
  const ends=()=>{for(const i of o.on)o.shown.add(ways[i].a).add(ways[i].b)};ends();
  // the road to a tunnel or gate appears when the opening beside it is finished
  ways.forEach((e,i)=>{if(e.f||e.s&&free(e.a))o.on.add(i)});ends();prune(o);o.grow=was?[...o.on].filter(i=>!was.has(i)):[];o.rest=[...half].filter(([n])=>o.on.has(n)&&!o.half.has(n))};
 const prune=o=>{const{to,on,half}=dam(o.w.ways,o.on,[o.hub,...Object.keys(o.w.at).filter(been)],n=>blocks(S().r[o.n+':'+n]));o.on=on;o.half=half;o.shown=new Set([...o.shown].filter(i=>to.has(i)));o.grow=o.grow.filter(n=>on.has(n))};
 const known=(i,o=c)=>been(i)||o.shown.has(i)||lvl(i)&&!!S().s[key(i)],open=(e,o=c)=>o.on.has(o.w.ways.indexOf(e));
 const load=o=>o.p??=json(o.n).then(async w=>{await E.land(o.n,w).then(l=>o.g=l);o.w=w;o.K=near(w);Object.assign(o,order(w))}).catch(e=>{o.p=null;throw e});
 // a continent is loaded when it comes near the screen
 const seen=()=>{for(const o of L)if(!o.p&&(o!==FAR||isle)&&!(o.off>Date.now())){const s=all.lands[o.n],r=Math.hypot(view.clientWidth,view.clientHeight)/2/E.eye.Z+300;if(E.eye.x>o.at[0]-r&&E.eye.x<o.at[0]+s.w+r&&E.eye.y>o.at[1]-r&&E.eye.y<o.at[1]+s.h+r)load(o).then(()=>{links(o);draw(o)},()=>o.off=Date.now()+5000)}};
 const at=i=>{here=i;dock=false;const m=S();m.p=lvl(i)?'':c.n+':'+i;if(lvl(i)){last=i;m.at=key(i);m.b[key(i)]=1}x.tune()};
 const where=k=>all.lands.findIndex(a=>k in a.in);

 /* the page. The place in the save decides where you are; at the start that is the place with the most good climbs, or else the first harbour */
 const page=()=>arrive().catch(e=>{console.error(e);x.toast('The map didn\'t load. Reopen the game to try again.')});
 let made=null;const make=async()=>{const l=await json('all');
  try{E=(await import('./world.js')).world(view,$('mcv'),{tap,frame,live:()=>!$('openings').hidden});view.classList.add('on');globalThis.MAP=E;painter(E.portrait)} // MAP: for tools/map/shot.cjs
  // without 3D graphics the list of places still works: choosing the place where you are starts it
  catch(e){console.error(e);E=new Proxy({none:true,eye:{x:0,y:0,Z:NEAR},land:async()=>({high:()=>0})},{get:(t,k)=>t[k]??(()=>{})});x.toast('This browser can\'t draw the map. The list of places at the top still works.')}
  all=l};
 async function arrive(){if(busy)return;ps=pieces();for(const i in TRICKS){const k=S().k[i],by=[+!!k?.d,+!!k?.g];ps[i]={key:i,by,got:by[0]+by[1],built:!!k?.g}}for(const i in GAMES)ps[i]={key:i,by:[0,0],got:+!!S().w[i]};ps.champ={key:'champ',by:[0,0],got:1}
  await(made??=make().catch(e=>{made=null;throw e}));if($('openings').hidden||busy)return;
  let i=ps[S().at]?.key===S().at?S().at:ps.findIndex(p=>p.key===S().at);if(i<0){i=ps.reduce((b,p,i)=>p.got>(ps[b]?.got||0)?i:b,-1);if(i<0)i=LANDS[0].hub;last=''}
  const o=L[where(ps[i].key)];await load(o);if($('openings').hidden)return;older();c=o;const was=isle;isle=!!S().b.champ||Object.keys(ps).filter(i=>i!=='champ'&&passed(i)).length>=OPEN;{const l=lanes();if(l.length!==dots){dots=l.length;E.lanes(l.map(l=>l.pts))}}if(isle&&was===false)x.toast(`Ships now sail to ${LANDS[3].name}!`);const spot=S().p?.split(':');if(last!==String(i)){meet=null;if(door(spot?.[1]||'-'))here=last=String(i);else at(String(i))}for(const o of L)if(o.w)links(o);if(!lvl(here)&&!reach(c).has(here))at(last);if(spot?.[0]===String(c.n)&&reach(c).has(spot[1]))at(spot[1]);strew();portrait();rest();E.run();look(true,NEAR);drawAll()}
 const sits=(e,o=c)=>S().r[o.n+':'+o.w.ways.indexOf(e)];
 // new puzzles on the roads, first of all on one that has just appeared
 // does this puzzle block its road? Until it is solved, with help or not (o), or after TRIES misses (n). Those missed before version 12.3 have no n and stay open
 const blocks=v=>!!v&&!v.o&&(!v.m||v.n<TRIES);
 const strew=()=>{const m=S(),now=Date.now(),day=new Date().toLocaleDateString('sv'),gone=m.d?Math.round((Date.parse(day)-Date.parse(m.d))/DAY):1;let room=tidy(m.r,x.S().miss,now);
  const drop=l=>{l=l.filter(n=>{const e=c.w.ways[n];return!e.s&&!e.f&&!sits(e)&&e!==meet?.e&&Math.hypot(e.pts[0][0]-e.pts[24][0],e.pts[0][1]-e.pts[24][1])>150});if(room<1||!l.length)return;room--;m.r[c.n+':'+l[Math.random()*l.length|0]]={t:now,k:Math.random()*QUESTS.length|0}};
  if(c.grow.length&&Math.random()<.7)drop(c.grow);if(gone>0||gone<-1){m.d=day;for(let n=Math.max(1,Math.min(BACK,gone));n--;)drop([...c.on])}prune(c);x.save()};
 const portrait=()=>{const b=$('tome');b.innerHTML=x.hero();
  // always equally tall and in the middle, with room for crowns and gear inside the ring
  const{x:l,y:t,w,h}=box(x.bare()),d=h/.59;b.firstChild.setAttribute('viewBox',`${l+w/2-d/2} ${t+h/2-d/2} ${d} ${d}`)};

 /* which moves lead where. The arrows name a move only when it is certain and leads one way */
 // a crossing with fewer than three roads so far is only a bend: no sign, and you walk on to the next stop
 const bend=(i,o=c)=>node(i)&&o.w.ways.filter(e=>(e.a===i||e.b===i)&&open(e,o)).length<3;
 const on=(e,i)=>{const l=[e];for(let j=other(e,i);bend(j);j=other(e,j)){const n=of(j).find(q=>q!==e&&open(q));if(!n)break;l.push(e=n)}return l};
 // is there a level you haven't finished down that road?
 const fresher=(j,i)=>{const seen=new Set([i,j]);for(const k of seen){if(k===i)continue;if(lvl(k)){if(!hit(k))return true;continue}for(const e of of(k))if(open(e))seen.add(other(e,k))}return false};
 const exits=i=>{const on=c.w.links.filter(l=>l.a===last&&known(String(l.b))&&(!lvl(i)||free(i))&&l.r.includes(i)&&l.r.at(-1)!==i),k=on.length>1?same(on.map(l=>l.w)):0;return of(i).filter(e=>open(e)).map(e=>{const j=other(e,i),l=e.a===i?e.pts:back(e.pts),m=on.filter(l=>l.r[l.r.indexOf(i)+1]===j).map(l=>l.w),n=m.length?same(m):0,
  mv=n?m[0].slice(Math.min(k,n-1),n).at(-1):'';return{e,j,l,mv,t:mv||`Road to the ${wind(l)}`,seen:!fresher(j,i)}}).map((o,i,l)=>o.mv&&l.some(q=>q!==o&&q.mv===o.mv)?{...o,mv:'',t:`Road to the ${wind(o.l)}`}:o)};

 /* what stands on the land: models for world.js, and letters and buttons that lie over the picture (tags) */
 const what=i=>door(i)?i[0]==='t'?'cave':'magic':stall(i)?i:PLACES[i][0],size=(i,o)=>o.K(G(i,o)[1])*.88;
 const said=i=>door(i)?`${i[0]==='t'?'A tunnel':'A magic gate'}${been(i)?` to ${REGIONS[all.doors[all.doors[i].to].r].name}`:', nobody knows where to'}`:stall(i)?spotName(i):hit(i)?NM(i)+(TRICKS[i]?`, ${THEMES[TRICKS[i].t][0]}`:''):TRICKS[i]?LEVELS[TRICKS[i].lv]+' puzzles':GAMES[i]?'A place for a game':'A level you haven\'t finished yet';
 // a tag stays at x, y, z of its continent. y2: how far it lies below that spot on the screen, k: does it grow with the map? to: a spot it points at, wide: it stays when the map is far away
 const tag=(o,html,x,y,q={})=>{const e=document.createElement(q.go?'button':'div');e.className='tag '+(q.cls||'');e.innerHTML=html;if(q.go){e.setAttribute('aria-label',q.t);e.onclick=()=>busy||q.go()}$('mtags').append(e);const t={e,x:x+o.at[0],y:y+o.at[1],z:o.g.high(x,y),y2:0,...q};if(q.to)t.to=[q.to[0]+o.at[0],q.to[1]+o.at[1]];o.tags.push(t);return t};
 const ARROW='<svg viewBox="-20 -20 40 40"><path d="M-9 0H8M1-7l7 7-7 7" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 const HINT={again:'<path d="M8-7a10 10 0 101 9M9-14v8H1" fill="none" stroke="#136a76" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',new:'<path d="M-3.500-14h7l-1.200 13h-4.600zM-3 2h6v5.500h-6z" fill="#ff5b3e"/>',think:'<path d="M-10-4h.1M0-4h.1M10-4h.1" stroke="#6b7f86" stroke-width="7" stroke-linecap="round"/>'};
 const bubble=k=>`<svg viewBox="-22 -22 44 48"><path d="M-19-19h38v30H4l-6 10-4-10h-13z" fill="#fff3dc"/>${HINT[k]}</svg>`;
 // the button at the bottom, the same at every place: what a tap on it does, so does a tap on the place
 const enter=t=>{$('mdo').innerHTML=t?`<button>${t}</button>`:''};
 $('mdo').onclick=e=>{if(e.target.closest('button')&&!busy)play()};
 // next: the roads of the last step have grown, now comes the next step. Any other reason to draw shows everything at once
 function draw(o=c,next){if(next)o.steps.shift();else{o.steps=calm||E.none?[]:growth(o.w.ways,o,o===c?last:o.hub);o.grow=[];o.rest=[]}
  // late: the roads that aren't there yet, with the half that is. A place shows up when its road has reached it
  const w=o.w,me=o===c,now=o.steps[0]||[],late=new Map(o.steps.flat().map(q=>[q.n,q.was])),near=new Set([...o.on].filter(n=>!late.has(n)).flatMap(n=>[w.ways[n].a,w.ways[n].b])),soon=new Set([...late.keys()].flatMap(n=>[w.ways[n].a,w.ways[n].b]).filter(i=>!near.has(i)&&i!==o.hub&&!been(i)&&!(lvl(i)&&S().s[key(i)]))),ids=Object.keys(w.at).filter(i=>!node(i)&&known(i,o)&&!soon.has(i)),th=[],high=o.g.high;clearTimeout(o.later);for(const t of o.tags)t.e.remove();o.tags=[];o.spots=ids;fog();
  for(const i of ids){const[X,Y]=G(i,o),K=o.K(Y),k=size(i,o),z=high(X,Y),hub=i===o.hub,m=what(i);if(door(i)){th.push(['pad2',X,Y,K,{z}],[m,X,Y-36*K,k*1.6]);if(!been(i))th.push(['ring',X,Y,1,{z:z+2}]);continue}
   th.push([stall(i)?'pad2':both(i)?'pad3':hit(i)?'pad':'pad0',X,Y,K,{z}]);if(hit(i)||S().w[i])th.push([both(i)?'gold':'won',X+21,Y-1,1,{z}]);if(lvl(i)&&!hit(i))th.push(['ring',X,Y,1,{z:z+2}]);
   if(hub){if(ships())th.push(['ship',X-92,Y+196,k,{z:0}],['pier',X,Y,1,{z:z-9}],['quay',X,Y+QUAY-8,1,{z:z-9}])}else{const v=w.vents[i];th.push(v?[m,v[0],v[1],v[2]/100]:[m,X,Y-(m==='city'?52:42)*K,k])} // the fire of a volcano, which is part of the land
   if(stall(i)||GAMES[i]){const n=x.spots.left(i),who=x.spots.who(i),say=x.spots.sign(i),l=X-44*K,name=stall(i)||hit(i)?esc(spotName(i)):'';if(name||say)tag(o,`${name}${say?`<i>${esc(say)}</i>`:''}`,X,Y,{cls:'name',y2:20,near:1});
    if(who)tag(o,who,X-48,Y+2,{cls:'who',k:1,near:1});if(say)tag(o,bubble(say==='Thinking…'?'think':'new'),l,Y,{cls:'say',k:1,y2:-62,near:1});if(n)tag(o,String(n),X+36,Y,{cls:'left',k:1,y2:-92,near:1})}
   else if(hit(i)&&!(hub&&me&&dock))tag(o,esc(NM(i)),hub?X-92:X,hub?Y+196:Y,{cls:'name',y2:20,near:1,...hub&&{z:0}})}
  for(const n of o.on){const e=w.ways[n],v=sits(e,o);if(!v||late.has(n))continue;const[X,Y]=e.pts[STOP],q=QUESTS[v.k]||QUESTS[0],K=o.K(Y),z=high(X,Y);th.push(['pad0',X,Y,K,{z}]);if(blocks(v))th.push(['ring',X,Y,1,{z:z+2}]);if(q[0])th.push([q[0],X,Y-42*K,K*.8]);else tag(o,x.piece('n','b',1),X,Y-42*K,{cls:'who big',k:1,near:1});
   tag(o,v.m?bubble('again'):'',X,Y-42*K,{cls:'say',k:1,y2:-58,near:1,t:q[1]+(v.m?', to solve again':''),go:()=>me?toward(e):port()})}
  for(const[X,Y,t]of w.names)tag(o,esc(t),X,Y,{cls:'lore',near:1});
  if(me){const[mx,my]=stand();enter('');
   if(meet){const v=sits(meet.e),l=line(meet.e,here);if(v)enter(v.m?'Try again':'Solve');
    for(const d of blocks(v)?[-1]:[-1,1]){let i=STOP+d;while(i>1&&i<23&&Math.hypot(l[i][0]-mx,l[i][1]-my)<76)i+=d;tag(o,ARROW,...l[i],{cls:'go'+(d<0?' seen':''),to:l[i+d],near:1,t:d<0?'Back':`Road to the ${wind(l)}`,go:()=>walk(d<0?[]:on(meet.e,here))})}}
   else if(dock){tag(o,ARROW,mx,my-150,{cls:'go',to:[mx,my-QUAY],near:1,t:'Back to the harbour',go:()=>pier(false)});
    // where ships go from here, one below the other. Each arrow points to its island
    lanes().filter(l=>l.a===o.n||l.b===o.n).forEach((l,i)=>{const{name}=LANDS[l.a===o.n?l.b:l.a],p=l.a===o.n?l.pts.at(-1):l.pts[0],X=mx-90,Y=my+100+i*76,a=Math.atan2(p[1]-l.pts[l.a===o.n?0:60][1],p[0]-l.pts[l.a===o.n?0:60][0]);tag(o,`${ARROW}<b>${name}</b>`,X,Y,{cls:'go sail',z:0,to:[X+99*Math.cos(a),Y+99*Math.sin(a)],near:1,t:`Set sail to ${name}`,go:()=>sail(l)})})}
   else{const put=[],what=door(here)?'Go through':here==='champ'||node(here)?'':MIXED[here]||TRICKS[here]||here==='daily'||here==='fix'?'Solve':here==='see'?'Look':'Play'; // put: what an arrow must not cover: the other arrows
    enter(what);
    for(const a of exits(here)){if(late.has(w.ways.indexOf(a.e)))continue;let i=1;while(i<20&&(Math.hypot(a.l[i][0]-mx,a.l[i][1]-my)<76||put.some(([x,y])=>Math.hypot(a.l[i][0]-x,a.l[i][1]-y)<74)))i++;put.push(a.l[i]);const[X,Y]=a.l[i],to=a.l[i+1];
     const v=a.e.pts[12],z=v&&sits(a.e)&&Math.abs(X-v[0])<50&&Math.abs(Y-v[1])<70; // a puzzle stands right there: the arrow leads to it
     const e=tag(o,ARROW+(a.mv?`<b>${esc(a.mv)}</b>`:''),X,Y,{cls:'go'+(a.seen?' seen':''),to,left:X<mx,near:1,t:a.t,go:()=>z?toward(a.e):walk(on(a.e,here))}).e;if(X<mx)e.classList.add('left')}
    if(here===o.hub&&ships())tag(o,ARROW,mx,my+QUAY-20,{cls:'go',to:[mx,my+QUAY+60],near:1,t:'To the landing stage',go:()=>pier(true)});}}
  // roads that have just appeared grow one step after the other, and each step stays while the next one grows
  if(now.length)o.later=setTimeout(()=>draw(o,true),PACE);
  E.show(o.g,[...o.on].map(n=>late.has(n)?late.get(n)&&n+late.get(n):n+(o.half.get(n)||'')).filter(Boolean),th,now.map(q=>[q.n+q.h,q.back]),PACE);lands();if(me&&!next)hero();E.stir()}
 const q0=v=>QUESTS[v.k]||QUESTS[0];
 // the mist lifts around every place and road you know, on the continents you have been to, and over the water in front of their harbours
 const fog=()=>E.reveal(L.filter(o=>o.spots&&(o===c||o.spots.some(been))).flatMap(o=>[...o.spots.map(i=>[G(i,o),330]),...[...o.on].filter(n=>!o.steps.slice(1).some(l=>l.some(q=>q.n===n))).flatMap(n=>o.w.ways[n].pts.filter((_,i)=>i%4===0&&(!o.half.has(n)||(o.half.get(n)==='a'?i<=STOP:i>=STOP))).map(p=>[p,240])),[[G(o.hub,o)[0],G(o.hub,o)[1]+330],800]].map(([[a,b],r])=>[a+o.at[0],b+o.at[1],r])));
 // zoomed out: the lands you have been to, each name in the middle of the places you know there
 let far=[];const lands=()=>{for(const t of far)t.e.remove();far=[];const f={at:[0,0],g:{high:()=>30},tags:far};for(const o of L)if(o.w)for(const r of new Set(Object.values(o.w.in))){const l=Object.keys(o.w.in).filter(i=>o.w.in[i]===r),b=l.filter(been),mid=k=>b.reduce((s,i)=>s+G(i,o)[k],0)/b.length+o.at[k];if(b.length)tag(f,esc(REGIONS[r].name)+(l.length>1?`<i>${b.length} of ${l.length}</i>`:''),mid(0),mid(1),{cls:'name land',wide:1})}};
 const drawAll=()=>{for(const o of L)if(o.w&&o!==c)draw(o);draw()};
 // your piece. pos: where it is in the world, hop: how far it is in the air
 let pos=[0,0,0],hop=0;const me=$('mme'),hero=()=>{me.innerHTML=x.hero(true);me.setAttribute('aria-label',dock?'The landing stage':here?said(here)+(node(here)||here==='champ'?'':door(here)?'. Go through':'. Play it'):'You')},rest=()=>{const[a,b]=stand();pos=[a+c.at[0],b+c.at[1],c.g.high(...dock?G(here):[a,b])+2]};
 // every frame: everything over the picture goes to its spot. Of two names that would lie on top of each other the one nearer to you stays
 const css=(e,X,Y,k)=>e.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`+(k===1?'':` scale(${k.toFixed(3)})`),W=()=>view.clientWidth,H=()=>view.clientHeight;
 let ticks=0;const frame=t=>{if(!c)return;const Z=E.eye.Z,close=Z>=WIDE,names=[],w=W(),h=H();if(++ticks%10===1){seen();$('mmore').disabled=Z>=E.most-.01;$('mless').disabled=Z<=E.least()*1.02;const n=$('mnorth');n.hidden=Math.abs(E.turn())<2;n.firstElementChild.style.transform=`rotate(${E.turn()}deg)`}
  for(const o of[...L,{tags:far}])for(const q of o.tags){if(!(q.near?close:!close)||!E.clearAt(q.x,q.y)){q.e.style.visibility='hidden';continue}const[X,Y0]=E.on(q.x,q.y,q.z),k=q.k?Z*1.34:q.near?Math.min(1.15,.72+Z*.43):1,Y=Y0+q.y2*(q.wide?1:Z*1.34),out=X<-120||X>w+120||Y<-60||Y>h+100;q.e.style.visibility=out?'hidden':'';if(out)continue;
   if(q.cls.startsWith('name'))names.push([q,X,Y,k]);else css(q.e,X,Y,k);if(q.to){const[a,b]=E.on(q.to[0],q.to[1],q.z);q.e.firstElementChild.style.transform=`rotate(${(Math.atan2(b-Y0,a-X)*180/Math.PI).toFixed(0)}deg)`}}
  const put=[];for(const n of names.sort((a,b)=>b[2]-a[2])){const[q,X,Y,k]=n,l=q.len??=Math.min(13,q.e.textContent.length)*(q.wide?5.6:4.3);if(put.some(p=>Math.abs(p[1]-X)<p[0].len+l&&Math.abs(p[2]-Y)<(q.wide?34:26)))q.e.style.visibility='hidden';else{put.push(n);css(q.e,X,Y,k)}}
  const[X,Y]=E.on(...pos),up=hop||(calm?0:Math.abs(Math.sin(t/520))*4),k=Math.max(.62,Z*1.34);E.foot(pos[0]+4,pos[1]+9,pos[2]+6);css(me,X,Y-up*Z*1.34,k);
  // you and the opponents are models in the picture itself
  const crowd=[],man=(id,e,x,y,z,k)=>{const o=men.get(e.firstElementChild?.dataset.man);if(o)crowd.push([id,o,x,y,z+8,k])};if(me.style.opacity!=='0')man(me,me,pos[0],pos[1],pos[2]+up*2,k/Z);if(close)for(const o of L)for(const q of o.tags)if(q.cls==='who')man(q,q.e,q.x,q.y,q.z,1.34);E.crowd(crowd)};
 // where your piece stands: at a place, at a puzzle on a road or on the landing stage
 const line=(e,i)=>e.a===i?e.pts:back(e.pts),stand=()=>meet?line(meet.e,here)[STOP]:dock?[G(here)[0],G(here)[1]+QUAY]:G(here);
 const look=(now,Z)=>{const[X,Y]=stand();E.fly(c.at[0]+X,c.at[1]+Y-50,Z??Math.max(E.eye.Z,WIDE),now||calm)},along=()=>E.follow(pos[0],pos[1]-50);
 $('mmore').onclick=()=>E.step(1);$('mless').onclick=()=>E.step(-1);$('mnorth').onclick=()=>E.north();

 /* walking */
 const run=(T,f)=>Promise.race([wait(T+500),new Promise(ok=>{const t0=performance.now(),go=t=>{const q=Math.max(0,Math.min(1,(t-t0)/T));f(q,t);E.stir();q<1&&!$('openings').hidden?requestAnimationFrame(go):ok()};requestAnimationFrame(go)})]); // a hidden page draws no frames: then it ends by itself
 const ride=async(e,i,u0=0,u1=1)=>{if(calm||E.none)return;const[ox,oy]=c.at;
  const f=c.g.ways[c.w.ways.indexOf(e)].l,l=e.a===i?f:back(f),n=l.length-1,d=n*9*Math.abs(u1-u0),N=Math.max(2,Math.round(d/42));
  await run(320+d*2.2,q=>{const j=(u0+(u1-u0)*q)*n,k=Math.min(n-1,j|0),u=j-k,m=v=>l[k][v]+(l[k+1][v]-l[k][v])*u;pos=[m(0)+ox,m(1)+oy,m(2)+2];hop=q<1?Math.abs(Math.sin(q*N*Math.PI))*16+.01:0;along()})};
 // a puzzle on the way is a place: you walk onto it, and past it only when it doesn't block any more. From there an empty way leads back to the stop you came from. want: the road whose puzzle you are going to
 const walk=async(l,want)=>{if(busy||!l.length&&!meet)return;const m=meet?.e,half=!!m&&l[0]===m;if(half&&blocks(sits(m)))return x.toast('Solve this puzzle, and the road goes on.');if(dock)await pier(false);busy=true;look();meet=null;view.classList.add('walk');let hi='';try{if(m&&!half)await ride(m,here,STOP/24,0);for(const[n,e]of l.entries()){const j=other(e,here),was=been(j),v=sits(e),from=half&&!n;if(v&&!from&&(e===want||blocks(v))){await ride(e,here,0,STOP/24);meet={e};break}await ride(e,here,from?STOP/24:0);if($('openings').hidden)break;if(!was&&lvl(j)){const r=c.w.in[j];hi=Object.keys(c.w.in).some(i=>c.w.in[i]===r&&been(i))?'':`Welcome to ${REGIONS[r].name}!`;delete S().s[key(j)]}at(j);links(c);rest()}}finally{busy=false;view.classList.remove('walk')}rest();draw();x.save();calm?look():along();if(hi)x.toast(hi)};
 // along the pier, out to the landing stage or back to the harbour
 const pier=async out=>{if(busy||dock===out)return;busy=true;meet=null;dock=out;view.classList.add('walk');try{const[a,b]=G(c.hub),z=c.g.high(a,b)+2;look();if(!calm&&!E.none)await run(800,q=>{pos=[a+c.at[0],b+c.at[1]+QUAY*(out?q:1-q),z];hop=q<1?Math.abs(Math.sin(q*4*Math.PI))*16+.01:0;along()})}finally{busy=false;view.classList.remove('walk')}rest();draw();along()};
 // where the roads lead that are there
 const reach=o=>{const l=new Set([o.hub,...Object.keys(all.doors).filter(i=>i in o.w.at&&been(i))]);for(const i of l)for(const e of o.w.ways)if((e.a===i||e.b===i)&&open(e,o)){const j=other(e,i);if(o.shown.has(j)||been(j))l.add(j)}return l};
 const solve=()=>{const v=sits(meet.e),id=v&&x.quest(v.i,q0(v)[1],q0(v)[2],!v.m);if(id){v.i=id;x.save()}};
 const play=()=>meet?solve():door(here)?through():here==='champ'?pier(true):stall(here)||GAMES[here]?x.spots.go(here):TRICKS[here]?x.trick(here):lvl(here)&&climb(+here);
 me.onclick=()=>busy||(dock||meet&&!sits(meet.e)?look():play());
 // fast travel: every place you can get to, in all the lands you have been to. First the puzzles and games of a land, then its levels
 const places=async()=>{if(busy||!c)return;busy=true;const mine=o=>o===c||Object.keys(all.lands[o.n].in).some(k=>S().b[k]);
  try{for(const o of L.filter(mine)){const nu=!o.w;await load(o);if(nu){links(o);draw(o)}}}catch{return x.toast('The map didn\'t load. Reopen the game to try again.')}finally{busy=false}
  $('trl').innerHTML=[c,...L.filter(o=>o!==c&&mine(o))].map(o=>{const l=[...reach(o)].filter(i=>!node(i)&&!door(i)),of=i=>o.w.in[i]??LAST;
   return[...new Set([...(o===c&&(lvl(here)||stall(here))?[of(here)]:[]),...l.map(of)])].map(r=>`<h3>${esc(REGIONS[r].name)}</h3><div class="trg">${l.filter(i=>of(i)===r).sort((a,b)=>!!x.spots.sign(b)-!!x.spots.sign(a)||stall(b)-stall(a)||(stall(a)?a>b?1:-1:hit(b)-hit(a))).map(i=>{const say=x.spots.sign(i),n=stall(i)||GAMES[i]?(stall(i)||hit(i)?spotName(i):'A game')+(say?', '+say:''):TRICKS[i]?hit(i)?THEMES[TRICKS[i].t][0]+': '+NM(i):LEVELS[TRICKS[i].lv]+' puzzles':hit(i)?NM(i):'New level',k=what(i);return`<button data-o="${o.n}" data-i="${i}"${o===c&&i===here?' aria-current="true"':''}><svg viewBox="-64 -112 128 134" aria-hidden="true">${SPOT[k]?art(k,SPOT[k]):`<g transform="scale(${PLACES[i]?.[0]==='volcano'?.55:.8})">${art(PLACES[i][0],DR[PLACES[i][0]])}</g>`}</svg>${esc(n)}</button>`}).join('')}</div>`).join('')}).join('');
  $('trv').showModal();$('trv').scrollTop=0};
 $('mtrav').onclick=places;$('trv').onclick=e=>{const b=e.target.closest('button');if(!b&&e.target!==$('trv'))return;$('trv').close();if(!b?.dataset.i||busy)return;const o=L[b.dataset.o],i=b.dataset.i,from=c;if(o===c&&i===here&&!meet&&!dock)return E.none?play():look();
  meet=null;c=o;const was=!lvl(i)||been(i);if(!lvl(i)&&o!==from)at(o.hub);at(i);links(o);rest();if(from!==o)draw(from);draw();x.save();look(true,NEAR);if(E.none)x.toast('You are there. Choose it once more to play.')};
 // to a puzzle you tapped
 const toward=e=>{if(meet?.e===e)return solve();const[a,b]=[e.a,e.b].map(i=>way(i)).sort((a,b)=>(a?.length??99)-(b?.length??99));const l=a||b;if(!l)return x.toast('You can see it, but no road leads there yet.');const k=l.indexOf(e);walk(k<0?[...l,e]:l.slice(0,k+1),e)};
 // over the sea to another harbour: the view goes with the ship
 const sail=async l=>{if(busy)return;busy=true;view.classList.add('walk');try{const o=L[l.a===c.n?l.b:l.a],p=l.a===c.n?l.pts:back(l.pts),was=!!S().b[key(o.hub)];await load(o);links(o);draw(o);
  if(!calm&&!E.none){me.style.opacity=0;const T=Math.min(6500,1500+p.reduce((s,q,i)=>i?s+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0)*.8),Z=Math.max(E.eye.Z,WIDE);
   await run(T,(q,t)=>{const e=q*q*(3-2*q)*60,i=Math.min(59,Math.floor(e)),u=e-i,X=p[i][0]+(p[i+1][0]-p[i][0])*u,Y=p[i][1]+(p[i+1][1]-p[i][1])*u,a=Math.atan2(p[i][1]-p[i+1][1],p[i+1][0]-p[i][0]);E.ship(X,Y,a,t);E.fly(X,Y,Z,true)})}
  if($('openings').hidden)return;const from=c;c=o;at(o.hub);dock=true;rest();draw(from);draw();x.save();look();x.toast(was?`Back at ${LANDS[o.n].name}`:`Land in sight! ${LANDS[o.n].name}`)}catch{x.toast('The map didn\'t load. Reopen the game to try again.')}finally{busy=false;E.ship();me.style.opacity='';view.classList.remove('walk')}};
 // through a tunnel or a magic gate, maybe to another continent. You come out at its other end, and the place beside that is open from then on
 const through=async()=>{if(busy)return;busy=true;view.classList.add('walk');try{const{to}=all.doors[here],{n,r}=all.doors[to],o=L[n],from=c,first=!been(to);await load(o);me.style.opacity=0;if(!calm)await wait(420);if($('openings').hidden)return;
  S().b[here]=S().b[to]=1;links(from);if(o!==from)links(o);c=o;last=o.w.ways[o.home[to]].a;S().at=key(last);at(to);rest();if(o!==from)draw(from);draw();x.save();look(true);x.toast(first?`A secret way! You come out in ${REGIONS[r].name}.`:`Back in ${REGIONS[r].name}`)}catch{x.toast('The map didn\'t load. Reopen the game to try again.')}finally{busy=false;me.style.opacity='';view.classList.remove('walk')}};
 // the shortest way over what you know, or over any road when there is none
 const way=(to,any)=>{const from={[here]:null},q=[here];for(const i of q){if(i===to){const l=[];for(let j=to;from[j];j=other(from[j],j))l.unshift(from[j]);return l}for(const e of of(i))if(any||open(e)){const j=other(e,i);if(!(j in from)&&(any||c.shown.has(j)||been(j))){from[j]=e;q.push(j)}}}};
 // a tap on the land: the place whose building is there or nearly there. Far away it brings you closer
 function tap(X,Y){if(busy||!c)return;if(E.eye.Z<WIDE){const[a,b]=E.at(X,Y);return E.fly(a,b,NEAR)}let best=null,d=26;for(const o of L)if(o.w&&o.spots)for(const[i,[x,y]]of o.spots.flatMap(i=>[G(i,o),o.w.vents[i]].flatMap(p=>p?[[i,p]]:[]))){const k=E.eye.Z*o.K(y),[a,q]=E.on(x+o.at[0],y+o.at[1],o.g.high(x,y)),s=Math.max(0,Math.abs(a-X)-44*k)+Math.max(0,Y-q-22*k,q-115*k-Y);if(s<d){d=s;best=[o,i]}}
  {const[x,y]=G(c.hub),k=E.eye.Z*1.34,[a,q]=E.on(x+c.at[0],y+c.at[1]+QUAY,c.g.high(x,y));if(!best&&ships()&&Math.abs(a-X)<56*k&&Math.abs(q-15*k-Y)<40*k)return moor()}
  if(!best)return;const[o,i]=best;if(o!==c)return port();if(i===here&&meet)return walk([]);if(i===here)return dock?pier(false):play();go(i)}
 // to any place you tap, or as far as the roads go: then you stand at the level that opens the way (blocker())
 const go=async to=>{let l=way(to)||been(to)&&way(to,1);if(l)return walk(l);let from=to;while(!lvl(from))from=c.w.ways[c.home[from]].a;const i=blocker(c.trails,from,i=>!free(i)&&!!way(i));if(i===undefined)return x.toast('You can see it, but no road leads there yet.');if(i!==here)await walk(way(i));if(here===i&&!meet)x.toast('Finish this level, and the road goes on.')};
 // a place on another continent: to the landing stage
 const moor=async()=>{if(here!==c.hub||meet){const l=way(c.hub);if(l)await walk(l);if(here!==c.hub||meet)return}if(!ships())return x.toast('Finish this level, and ships sail from here.');await pier(true)},port=async()=>{await moor();if(dock)x.toast('Set sail from here to get there.')};
 // what became of the puzzle you stand at. won: solved cleanly, it is gone. solved: with help, the road is free and it stays. missed: it stays, and blocks up to TRIES times
 const quest=how=>{const v=meet&&sits(meet.e);if(!v)return'';if(how==='missed'){v.m=1;v.n=(v.n||0)+1;return v.n===TRIES?'Three good tries. The road is free.':'It waits for you on the road.'}if(how!=='won'){v.o=1;return'The road is free. The puzzle stays until you solve it without help.'}
  delete S().r[c.n+':'+c.w.ways.indexOf(meet.e)];if(QUESTS[v.k]?.[0]!=='chest')return'The road is free.';const l=Object.keys(c.w.in).filter(i=>!known(i));if(!l.length)return'The chest is open.';const i=l[Math.random()*l.length|0];S().s[key(i)]=1;return`In the chest is a map. It shows a place far away in ${REGIONS[c.w.in[i]].name}.`};
 // does finishing this level open a road?
 const leads=k=>{if(!c)return false;const i=Object.keys(c.w.in).find(i=>key(i)===k),fin=j=>j===i||free(j);return c.trails.some(t=>(t.tree||t.or)&&[t.a,...t.x||[]].includes(i)&&ready(t,fin)&&!c.shown.has(t.b))||c.w.ways.some(e=>e.s&&e.a===i&&!c.shown.has(e.b))};
 // when a game on the map changes while you look at it. A walk draws everything itself
 const redraw=()=>{if(c&&!busy)drawAll()};
 // the place you are at and its land
 let land=4;const spotted=()=>{if(c)land=door(here)?all.doors[here].r:stall(here)?LAST:c.w.in[here]??land;return{id:door(here||'-')?'land':here||'land',r:land}};
 return{page,quest,leads,redraw,where:spotted}}
