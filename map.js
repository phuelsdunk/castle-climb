// The opening map: three islands with nine lands, and Champions' Isle for what isn't a level (ISLE in land-data.js). You walk your piece from one to the next. The land comes from land/ (made by docs/opening-map and tools/map), names and texts from land-data.js. world.js draws all of it in 3D; this file knows the rules, says what stands where, and lays names, buttons and your piece over the picture.
// Every continent is loaded when it comes near the screen.
// Every place is a level: an opening, a puzzle place (TRICKS in land-data.js, played in app.js) or a place for games (GAMES, versus.js). Passing it is the only way on, as in Mario. One good climb finishes an opening, one win a place for games, and the roads to its next levels appear (order()), also the side road to a tunnel or magic gate: a stop of its own that brings you to another place, also one you haven't reached yet.
// S.mp: at: the key of the place you are at, b: places you have been to, also the tunnels and gates you have used, s: places you have seen from far away (in chests, gone since 12.24), c: the colour of the first try, t: tries that didn't work, k: the puzzle places, v: the version of the roads. A place with a good climb counts as visited, so older saves open what they have.
// Every place has one name (PLACES and ISLE in land-data.js), the same on the map, in the list and while you play it. It shows as soon as a road leads there.
// North is up, until somebody finds the compass rose on the water by the King's Harbour: five taps, and two fingers turn and tilt the map, and the compass above + and - brings north back. Five more taps lock it again. Nothing of it is saved: every start of the app is locked again (the player's wish).
// Roads and crossings aren't saved: they follow from the levels that are finished.
import {LANDS,REGIONS,PLACES,ISLE,MIXED,GAMES,spotName,TRICKS,THEMES,LEVELS} from './land-data.js';
import {json as unpack} from './pack.js';
import {draw as sketch} from './art/draw.js';
import {esc} from './explain.js';
import {painter,moving} from './people.js';
const calm=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches,wait=t=>new Promise(r=>setTimeout(r,t));
const got={},json=f=>got[f]??=unpack(f).catch(e=>{delete got[f];throw e});
const node=i=>i[0]==='J',stall=i=>i in ISLE,door=i=>'tg'.includes(i[0]),lvl=i=>!node(i)&&!stall(i)&&!door(i),other=(e,i)=>e.a===i?e.b:e.a,back=l=>[...l].reverse(),NM=i=>PLACES[i][1];
const same=l=>{let n=0;while(l.length&&l[0][n]!==undefined&&l.every(w=>w[n]===l[0][n]))n++;return n};
const wind=l=>['east','south-east','south','south-west','west','north-west','north','north-east'][(Math.round(Math.atan2(l[24][1]-l[0][1],l[24][0]-l[0][0])/Math.PI*4)+8)%8];
// the last level on the way to a place that you can get to (can) and haven't finished. It is finished before anything behind it appears
export const blocker=(trails,to,can)=>{const l=new Set([to]);for(const i of l){if(can(i))return i;for(const t of trails)if(t.b===i&&(t.tree||t.or))for(const j of[t.a,...t.x||[]])l.add(j)}};
export const OPEN=10; // how many places you pass before ships sail to the special island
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
/* the steps in which new roads grow, always away from the level you have just finished (from). grow: see links().
 Each road is {n, back: it grows from its end b} */
export function growth(ways,{on,grow},from){const left=new Set(grow),steps=[],P=new Set([from]),ends=n=>[ways[n].a,ways[n].b],add=n=>ends(n).forEach(i=>P.add(i)); // P: where the roads have got to, nearest first
 while(left.size){let now=[...left].filter(n=>ends(n).some(i=>P.has(i)));
  if(!now.length){const s=P.size;for(const i of P)for(const n of on)if(!left.has(n)&&ends(n).includes(i))add(n);if(P.size>s)continue;now=[...left]} // on along the roads that were there before
  const l=[...P],far=i=>P.has(i)?l.indexOf(i):1e9;steps.push(now.map(n=>({n,back:far(ways[n].b)<far(ways[n].a)})));for(const n of now){add(n);left.delete(n)}}
 return steps}
// free: is its level passed? Then these roads are there. Whoever came through a tunnel or gate and passes b gets the road back to a: many places there have no other
const ready=(t,free)=>t.tree?free(t.b)||free(t.a)&&(!t.x||t.x.some(free)):free(t.a)&&(t.or||free(t.b));
/* the roads that are there: on, the places they show: shown, and how far you get from the harbour and the tunnels and gates you have used: reach.
 Being at a place opens nothing, only passing it does. A place from an older save that no road reaches any more keeps its way back to the harbour */
export function roads({w:{at,ways},trails,home,hub},free,been){const on=new Set(),shown=new Set([hub]),add=i=>{on.add(i);shown.add(ways[i].a).add(ways[i].b)},
  walk=()=>{const l=new Set([hub,...Object.keys(at).filter(i=>door(i)&&been(i))]);for(const i of l)for(const n of on){const e=ways[n];if(e.a===i||e.b===i)l.add(other(e,i))}return l};
 for(const t of trails)if(ready(t,free))t.w.forEach(add);
 ways.forEach((e,i)=>{if(e.f||e.s&&(free(e.a)||been(e.b)))add(i)}); // the road to a tunnel or gate appears when the opening beside it is finished, or when you come out of it
 let reach=walk();for(const i in at)if(been(i)&&!reach.has(i)){for(let j=i;j in home;j=ways[home[j]].a)add(home[j]);reach=walk()}
 return{on,shown,reach}}
/* the way from one stop to another with the fewest tunnels and gates, and among those the fewest stops. next(i): the roads from i as [stop, road], gate(i): where the tunnel or gate at i comes out, if you have used it.
 Returns the roads in parts: between two parts you go through a tunnel or gate */
export function route(from,to,next,gate){const prev=new Map([[from,null]]);
 for(let q=[from];q.length;q=q.flatMap(i=>{const j=gate(i);if(j===undefined||prev.has(j))return[];prev.set(j,[i]);return[j]})){
  for(const i of q)for(const[j,e]of next(i))if(!prev.has(j)){prev.set(j,[i,e]);q.push(j)}
  if(prev.has(to)){const l=[[]];for(let p;p=prev.get(to);to=p[0])p[1]?l[0].unshift(p[1]):l.unshift([]);return l}}}
// the land of the place nearest to x, y. spots: [x, y, land]
export const nearest=(x,y,spots)=>spots.reduce((m,s)=>{const d=Math.hypot(s[0]-x,s[1]-y);return d<m[0]?[d,s[2]]:m},[1/0])[1];
const PACE=700; // how long one step of new roads grows, in ms
// how long a walk over d of the land takes, in ms: a road about a second, and no way more than 2.5
export const trip=d=>Math.min(2500,300+d*1.6);
const NEAR=.645,WIDE=.42,QUAY=176; // sizes on the screen as in world.js. QUAY: how far the landing stage is from its harbour
// the drawings of the places, for the list and for the end of a game: each is made once and kept as a picture. line: its words in art/places.json, mode: 'colour' or 'sketch'
const kept={},art=(i,line,mode)=>kept[i+mode]??=URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="270" viewBox="0 0 300 270">${sketch(i,line,mode)}</svg>`],{type:'image/svg+xml'}));
export const drawPlace=(img,i,mode='colour')=>json('places').then(L=>{img.src=art(i,L[i][3],mode)}).catch(()=>{});
const drawn=globalThis.IntersectionObserver&&new IntersectionObserver(l=>{for(const{isIntersecting:on,target:e}of l)if(on){drawn.unobserve(e);drawPlace(e,e.dataset.i)}},{rootMargin:'300px'});
// x: what app.js lends. pieces(): all pieces in the order of LIST with their state, climb(i)
export function map(x,{pieces,climb}){const{$}=x,view=$('mview'),S=()=>x.S().mp;
 let E=null,all=null,c=null,ps=[],here='',last='',busy=false,dock=false; // E: the 3D world, c: the continent you are on, dock: you stand on the landing stage of its harbour, where the ships leave
 const L=LANDS.map((l,n)=>({n,at:l.at,hub:String(l.hub),on:null,grow:[],steps:[],tags:[]})),FAR=L[3],LAST=REGIONS.length-1; // the special island and its land
 let isle,dots=-1;const lanes=()=>ships()?all.lanes.filter(l=>isle||l.b!==3):[]; // isle: is it open? Until then nothing shows that it is there. dots: how many lanes are drawn
 // the sea is a road too: no pier, ship or lane before the first harbour is passed. Whoever may sail to the special island has long been at sea
 const boat=o=>'ship'+o.n; // every harbour has a ship in its own colours, and that is the one you sail with
 const ships=()=>isle||LANDS.slice(0,3).some(l=>free(l.hub));
 const G=(i,o=c)=>o.w.at[i],of=i=>c.w.ways.filter(e=>e.a===i||e.b===i),key=i=>ps[i].key;
 // hit: finished once, both: with both colours, free: its roads are there. Until 15.10 three tries opened them too (t, not counted any more): those stay open. on: the roads that are there, grow: those that have just appeared
 const been=i=>lvl(i)?!!(S().b[key(i)]||ps[i].got||x.S().ev[i]):!!S().b[i],hit=i=>lvl(i)&&(ps[i].got>0||ps[i].built),both=i=>lvl(i)&&(ps[i].built||ps[i].by.every(n=>n>0)),passed=i=>hit(i)||S().t[key(i)]>=3,free=passed;
 // whoever played before version 12 finds the special island open
 const older=()=>{const m=S(),a=x.S();if(m.v===4)return;if(a.n||a.xp||ps.some(p=>p.got))m.b.champ=1;m.v=4};
 const links=o=>{const was=o.on;Object.assign(o,roads(o,free,been));o.grow=was?[...o.on].filter(i=>!was.has(i)):[]};
 const known=(i,o=c)=>been(i)||o.shown.has(i)||lvl(i)&&!!S().s[key(i)],open=(e,o=c)=>o.on.has(o.w.ways.indexOf(e));
 // plan: only what stands where, enough for the list of places. load: with the land
 const plan=async o=>{if(!o.w){const w=await json('land-'+o.n);Object.assign(o,order(w),{w})}},load=o=>o.p??=plan(o).then(()=>E.land(o.n,o.w)).then(g=>{o.g=g}).catch(e=>{o.p=null;throw e});
 const plans=async l=>{for(const o of l){await plan(o);if(!o.on)links(o)}};
 // a continent is loaded when it comes near the screen
 const seen=()=>{for(const o of L)if(!o.p&&(o!==FAR||isle)&&!(o.off>Date.now())){const s=all.lands[o.n],r=Math.hypot(view.clientWidth,view.clientHeight)/2/E.eye.Z+300;if(E.eye.x>o.at[0]-r&&E.eye.x<o.at[0]+s.w+r&&E.eye.y>o.at[1]-r&&E.eye.y<o.at[1]+s.h+r)load(o).then(()=>{links(o);draw(o)},()=>o.off=Date.now()+5000)}};
 const at=i=>{here=i;dock=false;const m=S();m.p=lvl(i)?'':c.n+':'+i;if(lvl(i)){last=i;m.at=key(i);m.b[key(i)]=1}x.tune()};
 const where=k=>all.lands.findIndex(a=>k in a.in);

 /* the page. The place in the save decides where you are; at the start that is the place with the most good climbs, or else the first harbour */
 const page=()=>arrive().catch(e=>{console.error(e);x.toast('The map didn\'t load. Reopen the game to try again.')});
 let made=null;const make=async()=>{const l=await json('land-all');
  try{E=(await import('./world.js')).world(view,$('mcv'),{tap,frame,live:()=>!$('openings').hidden,free:()=>!$('mcomp').hidden});view.classList.add('on');globalThis.MAP=E;painter(E.gl)} // MAP: for tools/map/shot.cjs
  // without 3D graphics the list of places still works: choosing the place where you are starts it
  catch(e){console.error(e);E=new Proxy({none:true,eye:{x:0,y:0,Z:NEAR},land:async()=>({high:()=>0})},{get:(t,k)=>t[k]??(()=>{})});x.toast('This browser can\'t draw the map. The list of places at the top still works.')}
  all=l};
 const begin=()=>made??=make().catch(e=>{made=null;throw e}); // needs nothing from the book, so it starts while that is still being unpacked
 async function arrive(){if(busy)return;ps=pieces();for(const i in TRICKS){const k=S().k[i],by=[+!!k?.d,+!!k?.g];ps[i]={key:i,by,got:by[0]+by[1],built:!!k?.g}}for(const i in GAMES)ps[i]={key:i,by:[0,0],got:+!!S().w[i]};ps.champ={key:'champ',by:[0,0],got:1}
  await begin();if($('openings').hidden||busy)return;
  let i=ps[S().at]?.key===S().at?S().at:ps.findIndex(p=>p.key===S().at);if(i<0){i=ps.reduce((b,p,i)=>p.got>(ps[b]?.got||0)?i:b,-1);if(i<0)i=LANDS[0].hub;last=''}
  const o=L[where(ps[i].key)];await load(o);if($('openings').hidden)return;older();c=o;const was=isle;isle=!!S().b.champ||Object.keys(ps).filter(i=>i!=='champ'&&passed(i)).length>=OPEN;{const l=lanes();if(l.length!==dots){dots=l.length;E.lanes(l.map(l=>l.pts))}}if(isle&&was===false)x.toast(`Ships now sail to ${LANDS[3].name}!`);const spot=S().p?.split(':');if(last!==String(i)){if(door(spot?.[1]||'-'))here=last=String(i);else at(String(i))}for(const o of L)if(o.w)links(o);if(!lvl(here)&&!c.reach.has(here))at(last);if(spot?.[0]===String(c.n)&&c.reach.has(spot[1]))at(spot[1]);x.save();$('tome').innerHTML=x.hero();rest();E.run();look(true,NEAR);x.tune();drawAll()}

 /* which moves lead where. The arrows name a move only when it is certain and leads one way */
 // a crossing with fewer than three roads so far is only a bend: no sign, and you walk on to the next stop
 const bend=(i,o=c)=>node(i)&&o.w.ways.filter(e=>(e.a===i||e.b===i)&&open(e,o)).length<3;
 const on=(e,i)=>{const l=[e];for(let j=other(e,i);bend(j);j=other(e,j)){const n=of(j).find(q=>q!==e&&open(q));if(!n)break;l.push(e=n)}return l};
 // is there a level you haven't finished down that road?
 const fresher=(j,i)=>{const seen=new Set([i,j]);for(const k of seen){if(k===i)continue;if(lvl(k)){if(!hit(k))return true;continue}for(const e of of(k))if(open(e))seen.add(other(e,k))}return false};
 const exits=i=>{const on=c.w.links.filter(l=>l.a===last&&known(String(l.b))&&(!lvl(i)||free(i))&&l.r.includes(i)&&l.r.at(-1)!==i),k=on.length>1?same(on.map(l=>l.w)):0;return of(i).filter(e=>open(e)).map(e=>{const j=other(e,i),l=e.a===i?e.pts:back(e.pts),m=on.filter(l=>l.r[l.r.indexOf(i)+1]===j).map(l=>l.w),n=m.length?same(m):0,
  mv=n?m[0].slice(Math.min(k,n-1),n).at(-1):'';return{e,j,l,mv,t:mv||`Road to the ${wind(l)}`,seen:!fresher(j,i)}}).map((o,i,l)=>o.mv&&l.some(q=>q!==o&&q.mv===o.mv)?{...o,mv:'',t:`Road to the ${wind(o.l)}`}:o)};

 /* what stands on the land: models for world.js, and letters and buttons that lie over the picture (tags) */
 const said=i=>node(i)?'A crossing':door(i)?`${i[0]==='t'?'A tunnel':'A magic gate'}${been(i)?` to ${REGIONS[all.doors[all.doors[i].to].r].name}`:', nobody knows where to'}`:stall(i)?spotName(i):NM(i)+(TRICKS[i]?', '+(hit(i)?THEMES[TRICKS[i].t][0]:LEVELS[TRICKS[i].lv].toLowerCase()+' puzzles'):hit(i)?'':', not finished yet');
 // a tag stays at x, y, z of its continent. y2: how far it lies below that spot on the screen, k: does it grow with the map? to: a spot it points at, wide: it stays when the map is far away
 const tag=(o,html,x,y,q={})=>{const e=document.createElement(q.go?'button':'div');e.className='tag '+(q.cls||'');e.innerHTML=html;if(q.go){e.setAttribute('aria-label',q.t);e.onclick=()=>busy||q.go()}$('mtags').append(e);const t={e,x:x+o.at[0],y:y+o.at[1],z:o.g.high(x,y),y2:0,...q};if(q.to)t.to=[q.to[0]+o.at[0],q.to[1]+o.at[1]];o.tags.push(t);return t};
 const ARROW='<svg viewBox="-20 -20 40 40"><path d="M-9 0H8M1-7l7 7-7 7" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 const HINT={new:'<path d="M-3.500-14h7l-1.200 13h-4.600zM-3 2h6v5.500h-6z" fill="#8b3323"/>',think:'<path d="M-10-4h.1M0-4h.1M10-4h.1" stroke="#664a30" stroke-width="7" stroke-linecap="round"/>'};
 const bubble=k=>`<svg viewBox="-22 -22 44 48"><path d="M-19-19h38v30H4l-6 10-4-10h-13z" fill="#f7f1e1" stroke="#3b2a1b" stroke-width="2"/>${HINT[k]}</svg>`;
 // the button at the bottom, the same at every place: what a tap on it does, so does a tap on the place
 const enter=t=>{$('mdo').innerHTML=t?`<button>${t}</button>`:''};
 $('mdo').onclick=e=>{if(e.target.closest('button')&&!busy)play()};
 // next: the roads of the last step have grown, now comes the next step. Any other reason to draw shows everything at once
 function draw(o=c,next){if(next)o.steps.shift();else{o.steps=calm||E.none?[]:growth(o.w.ways,o,o===c?last:o.hub);o.grow=[]}
  // late: the roads that aren't there yet. A place shows up when its road has reached it
  const w=o.w,me=o===c,now=o.steps[0]||[],late=new Set(o.steps.flat().map(q=>q.n)),near=new Set([...o.on].filter(n=>!late.has(n)).flatMap(n=>[w.ways[n].a,w.ways[n].b])),soon=new Set([...late.keys()].flatMap(n=>[w.ways[n].a,w.ways[n].b]).filter(i=>!near.has(i)&&i!==o.hub&&!been(i)&&!(lvl(i)&&S().s[key(i)]))),ids=Object.keys(w.at).filter(i=>!node(i)&&known(i,o)&&!soon.has(i)),th=[],high=o.g.high;clearTimeout(o.later);for(const t of o.tags)t.e.remove();o.tags=[];o.spots=ids;fog();
  for(const i of ids){const named=o.shown.has(i)||been(i),[X,Y]=G(i,o),z=high(X,Y),hub=i===o.hub;if(door(i)){th.push(['pad2',X,Y,1,{z}],[i[0]==='t'?'cave':'magic',X,Y-34]);continue}
   th.push(['@'+i],[stall(i)?'pad2':'floor'+(both(i)?4:hit(i)?3:Math.min(2,S().k[i]?.n||0)),X,Y,1,{z}]);
   if(hub&&ships())th.push([boat(o),X-92,Y+196,1,{z:0}],['dock',X,Y,1,{z:z-4}]);
   if(stall(i)||GAMES[i]){const n=x.spots.left(i),who=x.spots.who(i),say=x.spots.sign(i),l=X-44,name=esc(spotName(i));if(name&&named||say)tag(o,`${named?name:''}${say?`<i>${esc(say)}</i>`:''}`,X,Y,{cls:'name',y2:20,near:1});
    if(who)tag(o,who,X-48,Y+6,{cls:'who',k:1,near:1});if(say)tag(o,bubble(say==='Thinking…'?'think':'new'),l,Y,{cls:'say',k:1,y2:-62,near:1});if(n)tag(o,String(n),X+36,Y,{cls:'left',k:1,y2:-92,near:1})}
   else if(named&&!(hub&&me&&dock)){const sea=hub&&ships();tag(o,esc(NM(i))+(ps[i].op&&ps[i].op!==NM(i)&&hit(i)?`<small>${esc(ps[i].op)}</small>`:''),sea?X-92:X,sea?Y+196:Y,{cls:'name',y2:20,near:1,...sea&&{z:0}})}}
  for(const[X,Y,t]of w.names)tag(o,esc(t),X,Y,{cls:'lore',near:1});
  if(me){const[mx,my]=stand();enter('');
   if(dock){tag(o,ARROW,mx,my-150,{cls:'go',to:[mx,my-QUAY],near:1,by:1,t:'Back to the harbour',go:()=>pier(false)});
    // where ships go from here, one below the other. Each arrow points to its island
    lanes().filter(l=>l.a===o.n||l.b===o.n).forEach((l,i)=>{const{name}=LANDS[l.a===o.n?l.b:l.a],p=l.a===o.n?l.pts.at(-1):l.pts[0],X=mx-90,Y=my+100+i*76,a=Math.atan2(p[1]-l.pts[l.a===o.n?0:60][1],p[0]-l.pts[l.a===o.n?0:60][0]);tag(o,`${ARROW}<b>${name}</b>`,X,Y,{cls:'go sail',z:0,row:[-90,100+i*76],to:[X+99*Math.cos(a),Y+99*Math.sin(a)],near:1,t:`Set sail to ${name}`,go:()=>sail(l)})})}
   else{const put=[],what=door(here)?'Go through':here==='champ'||node(here)?'':MIXED[here]||TRICKS[here]||here==='daily'||here==='fix'?'Solve':here==='see'?'Look':'Play'; // put: what an arrow must not cover: the other arrows, you yourself, and the name below you, which reaches so far to each side (wide)
    enter(what);const wide=lvl(here)||stall(here)&&here!=='champ'?Math.min(13,(spotName(here)||NM(here)).length)*6.7+28:0;
    for(const a of exits(here)){if(late.has(w.ways.indexOf(a.e)))continue;let i=1;const far=Math.min(26,a.l.length-2);while(i<far&&(Math.abs(a.l[i][0]-mx)<70&&a.l[i][1]<my&&a.l[i][1]>my-165||Math.hypot(a.l[i][0]-mx,a.l[i][1]-my)<92||put.some(([x,y])=>Math.hypot(a.l[i][0]-x,a.l[i][1]-y)<74)||Math.abs(a.l[i][0]-mx)<wide&&Math.abs(a.l[i][1]-my-66)<62))i++;put.push(a.l[i]);const[X,Y]=a.l[i],to=a.l[i+1];
     const e=tag(o,ARROW+(a.mv?`<b>${esc(a.mv)}</b>`:''),X,Y,{cls:'go'+(a.seen?' seen':''),to,left:X<mx,near:1,by:1,say:a.mv?.length,t:a.t,go:()=>walk(on(a.e,here))}).e;if(X<mx)e.classList.add('left')}
    if(here===o.hub&&ships())tag(o,ARROW,mx,my+QUAY-20,{cls:'go',to:[mx,my+QUAY+60],near:1,by:1,t:'To the landing stage',go:()=>pier(true)});}}
  // roads that have just appeared grow one step after the other, and each step stays while the next one grows
  if(now.length)o.later=setTimeout(()=>draw(o,true),PACE);
  E.show(o.g,[...o.on].filter(n=>!late.has(n)),th,now.map(q=>[q.n,q.back]),PACE);lands();if(me&&!next)hero();E.stir()}
 // the mist lifts around every place and road you know, on the continents you have been to, and over the water in front of their harbours
 const found=()=>L.filter(o=>o.spots&&(o===c||o.spots.some(been))),fog=()=>E.reveal(found().flatMap(o=>[...o.spots.map(i=>[[G(i,o)[0],G(i,o)[1]-60],520]),...[...o.on].filter(n=>!o.steps.slice(1).some(l=>l.some(q=>q.n===n))).flatMap(n=>o.w.ways[n].pts.filter((_,i)=>i%4===0).map(p=>[p,330])),[[G(o.hub,o)[0],G(o.hub,o)[1]+330],800]].map(([[a,b],r])=>[a+o.at[0],b+o.at[1],r])));
 // zoomed out: the lands you have been to, each name in the middle of the places you know there
 let far=[];const lands=()=>{for(const t of far)t.e.remove();far=[];const f={at:[0,0],g:{high:()=>30},tags:far};for(const o of L)if(o.w)for(const r of new Set(Object.values(o.w.in))){const l=Object.keys(o.w.in).filter(i=>o.w.in[i]===r),b=l.filter(been),mid=k=>b.reduce((s,i)=>s+G(i,o)[k],0)/b.length+o.at[k];if(b.length)tag(f,esc(REGIONS[r].name)+(l.length>1?`<i>${b.length} of ${l.length}</i>`:''),mid(0),mid(1),{cls:'name land',wide:1})}};
 const drawAll=()=>{for(const o of L)if(o.g&&o!==c)draw(o);draw()};
 // you. pos: where you are in the world, gait: how far your two steps are, 0 to 1, null while you stand, road: which way the road goes, yaw: where you look, 0 is at the player
 let pos=[0,0,0],gait=null,road=0,yaw=0,who,turned=0,shown;const me=$('mme'),film=document.createElement('canvas'),hero=()=>{me.innerHTML=x.hero(1,1);me.append(film);who=x.mine();me.setAttribute('aria-label',dock?'The landing stage':here?said(here)+(node(here)||here==='champ'?'':door(here)?'. Go through':'. Play it'):'You')},rest=()=>{const[a,b]=stand();pos=[a+c.at[0],b+c.at[1],c.g.high(...dock?G(here):[a,b])+2]};
 // every frame: everything over the picture goes to its spot. Of two names that would lie on top of each other the one nearer to you stays
 const css=(e,X,Y,k)=>e.style.transform=`translate(${X.toFixed(3)}px,${Y.toFixed(3)}px)`+(k===1?'':` scale(${k.toFixed(3)})`),W=()=>view.clientWidth,H=()=>view.clientHeight;
 // You stand in the scene (you() in world.js) and have the size of the land. Only from further away than FAROFF you are a flat picture on top of it, so that you still find yourself: that one never gets smaller. It starts as steep as the scene, and until UPRIGHT it stands up to face you, as in the lists (upright(): 0 to 1). Arrows are there until the map is too far away for them (AWAY)
 // an arrow stands right beside you at every size, the way its road goes: as near as it can without covering you, your banner, the name below you or another arrow with its move. All in dots of the screen from your feet; blocks: what it must not cover, as boxes
 const meets=(a,b,r=0)=>a[0]<b[2]+r&&a[2]>b[0]-r&&a[1]<b[3]+r&&a[3]>b[1]-r;
 const beside=(x,y,k,say,left,blocks)=>{const d=Math.hypot(x,y)||1;for(let t=20*k;;t+=2){const a=x/d*t,b=y/d*t,l=(21+say*8.5+20)*k,now=[[a-16*k,b-16*k,a+16*k,b+16*k],...say?[[left?a-l:a,b-14*k,left?a:a+l,b+14*k]]:[]];if(t>300||!now.some(n=>blocks.some(q=>meets(n,q,6)))){blocks.push(...now);return[a,b]}}};
 // you, your banner and the name below you
 const taken=Z=>{const k=Math.max(SMALL,Z*1.5),n=Z>=WIDE&&c.tags.find(q=>q.cls==='name'&&Math.hypot(q.x-pos[0],q.y-pos[1])<2),l=n?Math.min(13,n.e.textContent.length)*4.6:0;return[[-20*k,-58*k,20*k,4*k],[0,-70*k,28*k,-43*k],...n?[[-l,27*Z-8,l,27*Z+(n.e.children.length?40:22)]]:[]]};
 const FAROFF=.29,UPRIGHT=.17,SMALL=FAROFF*1.5,AWAY=.13,upright=()=>Math.min(1,Math.max(0,(FAROFF-E.eye.Z)/(FAROFF-UPRIGHT)));let ticks=0;const frame=t=>{if(!c)return;const Z=E.eye.Z,close=Z>=WIDE,names=[],w=W(),h=H(),[mx,my]=E.on(...pos),blocks=taken(Z);if(++ticks%10===1){seen();x.tune();$('mmore').disabled=Z>=E.most-.01;$('mless').disabled=Z<=E.least()*1.02;}
  for(const o of[...L,{tags:far}])for(const q of o.tags){if(!(q.go?Z>=AWAY:q.near?close:!close)||!E.clearAt(q.x,q.y)){q.e.style.visibility='hidden';continue}const[X1,Y1]=E.on(q.x,q.y,q.z),/* row: where it stands below you in a list, however the map is turned (.616 and .788: the usual tilt) */[X0,Y0]=q.row?[mx+q.row[0]*Z,my+(q.row[1]*.616+pos[2]*.788)*Z]:[X1,Y1],s=q.go?Math.min(.8,Math.max(SMALL/1.5,Z))/Z:1,k=q.k?Z*1.5:q.near?Math.min(1.15,.72+Z*.43):1,[a,b]=q.by?beside(X0-mx,Y0-my,k,q.say||0,q.left,blocks):[(X0-mx)*s,(Y0-my)*s],X=mx+a,Y=my+b+q.y2*(q.wide?1:Z*1.34),out=X<-120||X>w+120||Y<-60||Y>h+100;q.e.style.visibility=out?'hidden':'';if(out)continue;
   if(q.cls.startsWith('name'))names.push([q,X,Y,k]);else css(q.e,X,Y,k);if(q.to){const[a,b]=E.on(q.to[0],q.to[1],q.z);q.e.firstElementChild.style.transform=`rotate(${(Math.atan2(b-Y1,a-X1)*180/Math.PI).toFixed(0)}deg)`}}
  compass(Z);const put=[];for(const n of names.sort((a,b)=>b[2]-a[2])){const[q,X,Y,k]=n,l=q.len??=Math.min(13,q.e.textContent.length)*(q.wide?6.6:4.3);if(put.some(p=>Math.abs(p[1]-X)<p[0].len+l&&Math.abs(p[2]-Y)<(q.wide?46:26)))q.e.style.visibility='hidden';else{put.push(n);css(q.e,X,Y,k)}}
  turn(t);const up=gait!==null||yaw||calm?0:Math.abs(Math.sin(t/520))*4*upright(),k=Math.max(SMALL,Z*1.5);/* never enlarged by a transform: iPhones would stretch a small picture. And always on whole dots */const dot=v=>Math.round(v*devicePixelRatio)/devicePixelRatio;me.style.setProperty('--k',k.toFixed(3));me.style.setProperty('--far',upright().toFixed(2));css(me,dot(mx-27*k),dot(my-up*Z*1.34-85*k),1);};
 // on the road you look where it goes, and as soon as you are there you turn back to the player
 const turn=t=>{const d=Math.min(.1,(t-turned)/1000),to=gait===null?0:road;turned=t;yaw=to-((((to-yaw)%360+540)%360)-180)*Math.exp(-d*14);const still=gait===null&&Math.abs(yaw)<8;if(still)yaw=0;else E.stir();
  if(E.you(E.eye.Z>=FAROFF&&me.style.opacity!=='0'?who:null,...pos,yaw,gait))return me.className='in';if(still&&upright()===1)return me.className='';
  const p=moving(who,gait,yaw,E.tilt-E.lean,upright());if(!p)return;if(p!==shown){film.width=p.width;film.height=p.height;film.getContext('2d').drawImage(p,0,0);shown=p}me.className='going'};
 // q: how far along a road that takes T ms, x, y: the way it goes. Two steps take about a third of a second, and every road ends with both feet together
 const step=(q,T,x,y)=>{gait=q*Math.max(1,Math.round(T/170))/2%1;road=Math.atan2(-x,y)*180/Math.PI+E.turn};
 /* the compass rose lies flat on the water, so it turns and tilts with the land. It is a flat drawing in the page, painted large and only ever made smaller */
 const ROSE=[-100,430],rose=$('mrose'),comp=$('mcomp'),spin=(e,d,ms)=>calm||e.animate([{transform:'rotate(0)'},{transform:`rotate(${d}deg)`}],{duration:ms,easing:'ease-in-out'});let taps=0,tapped=0;
 const compass=Z=>{const[x,y]=LANDS[0].at,p=L[0].w?.at[L[0].hub];comp.firstElementChild.style.transform=`rotate(${E.turn.toFixed(1)}deg)`;if(!p||Z<AWAY)return rose.style.visibility='hidden';
  const at=[p[0]+x+ROSE[0],p[1]+y+ROSE[1]],[X,Y]=E.on(...at,0),k=Z/1.6,a=E.turn*Math.PI/180,s=Math.sin(E.tilt*Math.PI/180),c=Math.cos(a)*k,d=Math.sin(a)*k;rose.style.visibility=E.clearAt(...at)?'visible':'hidden';rose.style.transform=`matrix(${[c,d*s,-d,c*s,X,Y].map(v=>v.toFixed(5))}) translate(-50%,-50%)`};
 rose.onclick=()=>{const t=performance.now();taps=t-tapped<2000?taps+1:1;tapped=t;if(taps<5)return spin(rose.firstElementChild,360,500);taps=0;comp.hidden=!comp.hidden;spin(rose.firstElementChild,1080,1600);if(comp.hidden){E.level();return x.toast('The map is locked again.')}x.toast('You found the compass! Twist two fingers to turn the map, slide both up or down to tilt it. Tap the compass to go back.')};
 // two fingers turn and tilt the map (world.js). A tap on the compass brings north back up, and the arrow keys do what the fingers do
 comp.onclick=()=>E.level();
 comp.onkeydown=e=>{const d={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];if(!d)return;e.preventDefault();E.north(E.turn+d[0],E.tilt+d[1])};
 // where your piece stands: at a place or on the landing stage
 const stand=()=>dock?[G(here)[0],G(here)[1]+QUAY]:G(here);
 const look=(now,Z)=>{const[X,Y]=stand();E.fly(c.at[0]+X,c.at[1]+Y-50,Z??Math.max(E.eye.Z,WIDE),now||calm)},along=v=>E.follow(pos[0],pos[1]-50,v);
 $('mmore').onclick=()=>E.step(1);$('mless').onclick=()=>E.step(-1);

 /* walking */
 const run=(T,f)=>Promise.race([wait(T+500),new Promise(ok=>{const t0=performance.now(),go=t=>{const q=Math.max(0,Math.min(1,(t-t0)/T));f(q,t);E.stir();q<1&&!$('openings').hidden?requestAnimationFrame(go):ok()};requestAnimationFrame(go)})]); // a hidden page draws no frames: then it ends by itself
 const ride=async(e,i,v)=>{if(calm||E.none)return;const[ox,oy]=c.at;
  const f=c.g.ways[c.w.ways.indexOf(e)].l,l=e.a===i?f:back(f),n=l.length-1,T=n*9/v;
  await run(T,q=>{const j=q*n,k=Math.min(n-1,j|0),u=j-k,m=v=>l[k][v]+(l[k+1][v]-l[k][v])*u,a=l[Math.max(0,k-1)],b=l[Math.min(n,k+3)];pos=[m(0)+ox,m(1)+oy,m(2)+2];step(q,T,b[0]-a[0],b[1]-a[1]);along(v)})};
 const size=e=>(c.g.ways[c.w.ways.indexOf(e)].l.length-1)*9;
 const walk=async l=>{if(busy||!l.length)return;if(dock)await pier(false);busy=true;look(calm,E.eye.Z);view.classList.add('walk');let hi='';try{const d=E.none?1:l.reduce((s,e)=>s+size(e),0),v=d/trip(d);for(const e of l){const j=other(e,here),was=been(j);await ride(e,here,v);if($('openings').hidden)break;if(!was&&lvl(j)){const r=c.w.in[j];hi=Object.keys(c.w.in).some(i=>c.w.in[i]===r&&been(i))?'':`Welcome to ${REGIONS[r].name}!`;delete S().s[key(j)]}at(j);links(c);rest()}}finally{busy=false;gait=null;view.classList.remove('walk')}rest();draw();x.save();calm?look(true,E.eye.Z):along();if(hi)x.toast(hi)};
 // along the pier, out to the landing stage or back to the harbour
 const pier=async out=>{if(busy||dock===out)return;busy=true;dock=out;view.classList.add('walk');try{const[a,b]=G(c.hub),z=c.g.high(a,b)+2;look(calm,E.eye.Z);if(!calm&&!E.none)await run(trip(QUAY),q=>{pos=[a+c.at[0],b+c.at[1]+QUAY*(out?q:1-q),z];step(q,trip(QUAY),0,out?1:-1);along()})}finally{busy=false;gait=null;view.classList.remove('walk')}rest();draw();along()};
 const play=()=>door(here)?through():here==='champ'?pier(true):stall(here)||GAMES[here]?x.spots.go(here):TRICKS[here]?x.trick(here):lvl(here)&&climb(+here);
 me.onclick=()=>busy||(dock?look():play());
 // fast travel: every place you can get to, in all the lands you have been to. First the puzzles and games of a land, then its levels
 const places=async()=>{if(busy||!c)return;busy=true;const mine=o=>o===c||Object.keys(all.lands[o.n].in).some(k=>S().b[k]);
  try{await plans(L.filter(mine))}catch{return x.toast('The map didn\'t load. Reopen the game to try again.')}finally{busy=false}
  $('trl').innerHTML=[c,...L.filter(o=>o!==c&&mine(o))].map(o=>{const l=[...o.reach].filter(i=>!node(i)&&!door(i)),of=i=>o.w.in[i]??LAST;
   return[...new Set([...(o===c&&(lvl(here)||stall(here))?[of(here)]:[]),...l.map(of)])].map(r=>`<h3>${esc(REGIONS[r].name)}</h3><div class="trg">${l.filter(i=>of(i)===r).sort((a,b)=>!!x.spots.sign(b)-!!x.spots.sign(a)||stall(b)-stall(a)||(stall(a)?a>b?1:-1:hit(b)-hit(a))).map(i=>{const say=x.spots.sign(i),n=(stall(i)?spotName(i):NM(i))+(say?', '+say:'');return`<button data-o="${o.n}" data-i="${i}"${o===c&&i===here?' aria-current="true"':''}><img data-i="${i}" alt="" width="100" height="90">${esc(n)}</button>`}).join('')}</div>`).join('')}).join('');
  $('trv').showModal();$('trv').scrollTop=0;for(const e of $('trl').querySelectorAll('img'))drawn?.observe(e)};
 $('mtrav').onclick=places;$('trv').onclick=async e=>{const b=e.target.closest('button');if(!b&&e.target!==$('trv'))return;$('trv').close();if(!b?.dataset.i||busy)return;const o=L[b.dataset.o],i=b.dataset.i,from=c;if(o===c&&i===here&&!dock)return E.none?play():look();
  busy=true;try{await load(o)}catch{return x.toast('The map didn\'t load. Reopen the game to try again.')}finally{busy=false}if($('openings').hidden)return;c=o;if(!lvl(i)&&o!==from)at(o.hub);at(i);links(o);rest();if(from!==o)draw(from);draw();x.save();look(true,NEAR);if(E.none)x.toast('You are there. Choose it once more to play.')};
 // over the sea to another harbour: the view goes with the ship
 const sail=async l=>{if(busy)return;busy=true;view.classList.add('walk');try{const o=L[l.a===c.n?l.b:l.a],p=l.a===c.n?l.pts:back(l.pts),was=!!S().b[key(o.hub)];await load(o);links(o);draw(o);
  if(!calm&&!E.none){me.style.opacity=0;const T=Math.min(6500,1500+p.reduce((s,q,i)=>i?s+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0)*.8),Z=Math.max(E.eye.Z,WIDE);
   await run(T,(q,t)=>{const e=q*q*(3-2*q)*60,i=Math.min(59,Math.floor(e)),u=e-i,X=p[i][0]+(p[i+1][0]-p[i][0])*u,Y=p[i][1]+(p[i+1][1]-p[i][1])*u,a=Math.atan2(p[i][1]-p[i+1][1],p[i+1][0]-p[i][0]);E.ship(X,Y,a,t,boat(c));E.fly(X,Y,Z,true)})}
  if($('openings').hidden)return;const from=c;c=o;at(o.hub);dock=true;rest();draw(from);draw();x.save();look();x.toast(was?`Back at ${LANDS[o.n].name}`:`Land in sight! ${LANDS[o.n].name}`)}catch{x.toast('The map didn\'t load. Reopen the game to try again.')}finally{busy=false;E.ship();me.style.opacity='';view.classList.remove('walk')}};
 // through a tunnel or a magic gate, maybe to another continent. You come out at its other end, and the place beside that is open from then on
 const through=async()=>{if(busy)return;busy=true;view.classList.add('walk');try{const{to}=all.doors[here],{n,r}=all.doors[to],o=L[n],from=c,first=!been(to);await load(o);me.style.opacity=0;if(!calm)await wait(420);if($('openings').hidden)return;
  S().b[here]=S().b[to]=1;links(from);if(o!==from)links(o);c=o;last=o.w.ways[o.home[to]].a;S().at=key(last);at(to);rest();if(o!==from)draw(from);draw();x.save();look(true);x.toast(first?`A secret way! You come out in ${REGIONS[r].name}.`:`Back in ${REGIONS[r].name}`)}catch{x.toast('The map didn\'t load. Reopen the game to try again.')}finally{busy=false;me.style.opacity='';view.classList.remove('walk')}};
 // the way over the roads that are there and through the tunnels and gates you have used, maybe over another island (route()). A stop is its continent and its name
 const way=to=>route(c.n+':'+here,c.n+':'+to,k=>{const[n,i]=k.split(':'),o=L[n];return o.w.ways.flatMap(e=>(e.a===i||e.b===i)&&open(e,o)?[[n+':'+other(e,i),e]]:[])},k=>{const i=k.split(':')[1],t=door(i)&&been(i)&&all.doors[i].to,n=t&&all.doors[t].n;return t&&L[n].on?n+':'+t:undefined});
 const travel=async parts=>{for(const[k,l]of parts.entries()){if(k){const was=here;if(!door(was))return;await through();if(here===was)return}await walk(l)}};
 // a tap on the land: the place whose building is there or nearly there. Far away it brings you closer
 // turned, a building no longer stands above its stop on the screen: then its own spot counts too
 const built=(i,o)=>{const q=o.g.places.get(i);return q&&[q.x-o.at[0],q.y-o.at[1]]};
 function tap(X,Y){if(busy||!c)return;if(E.eye.Z<WIDE){const[a,b]=E.at(X,Y);return E.fly(a,b,NEAR)}let best=null,d=26;for(const o of L)if(o.g&&o.spots)for(const[i,[x,y]]of o.spots.flatMap(i=>[G(i,o),o.w.vents[i],E.turn&&built(i,o)].flatMap(p=>p?[[i,p]]:[]))){const k=E.eye.Z,[a,q]=E.on(x+o.at[0],y+o.at[1],o.g.high(x,y)),s=Math.max(0,Math.abs(a-X)-44*k)+Math.max(0,Y-q-22*k,q-115*k-Y);if(s<d){d=s;best=[o,i]}}
  {const[x,y]=G(c.hub),k=E.eye.Z*1.34,[a,q]=E.on(x+c.at[0],y+c.at[1]+QUAY,c.g.high(x,y));if(!best&&ships()&&Math.abs(a-X)<56*k&&Math.abs(q-15*k-Y)<40*k)return moor()}
  if(!best)return;const[o,i]=best;if(o!==c)return port();if(i===here)return dock?pier(false):play();go(i)}
 // to any place you tap, or as far as the roads go: then you stand at the level that opens the way (blocker())
 const go=async to=>{if(!way(to)){busy=true;try{await plans(L.slice(0,3))}catch{return x.toast('The map didn\'t load. Reopen the game to try again.')}finally{busy=false}}const l=way(to);if(l)return travel(l);let from=to;while(!lvl(from))from=c.w.ways[c.home[from]].a;const i=blocker(c.trails,from,i=>!free(i)&&!!way(i));if(i===undefined)return x.toast(c.reach.has(to)?'No road leads there from here. The pin takes you there.':'You can see it, but no road leads there yet.');if(i!==here)await travel(way(i));if(here===i)x.toast('Finish this level, and the road goes on.')};
 // a place on another continent: to the landing stage
 const moor=async()=>{if(here!==c.hub){await go(c.hub);if(here!==c.hub)return}if(!ships())return x.toast('Finish this level, and ships sail from here.');await pier(true)},port=async()=>{await moor();if(dock)x.toast('Set sail from here to get there.')};
 // does finishing this level open a road?
 const leads=k=>{if(!c)return false;const i=Object.keys(c.w.in).find(i=>key(i)===k),fin=j=>j===i||free(j);return c.trails.some(t=>(t.tree||t.or)&&[t.a,t.b,...t.x||[]].includes(i)&&ready(t,fin)&&!(c.shown.has(t.a)&&c.shown.has(t.b)))||c.w.ways.some(e=>e.s&&e.a===i&&!c.shown.has(e.b))};
 // when a game on the map changes while you look at it. A walk draws everything itself
 const redraw=()=>{if(c&&!busy)drawAll()};
 // the place you are at and its land
 const region=(i,o)=>door(i)?all.doors[i].r:stall(i)?LAST:o.w.in[i];let land=4;const spotted=()=>{if(c)land=region(here,c)??land;return{id:door(here||'-')?'land':here||'land',r:land}};
 // the land you look at, for the music: of the nearest place that is there. From so far away that many lands are on the screen it is the one you are in. 50: where look() puts you below the middle
 const sight=()=>{const{r}=spotted();return!c||E.none||E.eye.Z<AWAY?r:nearest(E.eye.x,E.eye.y+50,found().flatMap(o=>o.spots.map(i=>[G(i,o)[0]+o.at[0],G(i,o)[1]+o.at[1],region(i,o)??r])))??r};
 return{page,begin,leads,redraw,where:spotted,sight}}
