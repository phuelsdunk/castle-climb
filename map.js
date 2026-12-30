// The opening map: three continents with nine lands, every place is a piece (pieces.js), and you walk your piece from one to the next. The land comes from land/*.json (made by tools/map), the drawings from land.js, names and texts from land-data.js.
// One world that scrolls: every continent is drawn once, when it comes near the screen, below one small picture of the fog, and what changes (places, names, arrows, your piece) stands on top.
// Every place is a level: an opening or a puzzle place (TRICKS in land-data.js, played in app.js). One good climb finishes it, and the roads to its next levels appear (order()); one with the other colour as well opens its tunnel or magic gate.
// S.mp: at: the key of the place you are at, b: places you have been to, s: places a chest showed you from far away, c: the colour of the first try, t: tries that didn't work, k: the puzzle places, r: the puzzles on the roads, d: the day the last one came by itself. A place with a good climb counts as visited, so older saves open what they have.
// Nothing here tells you which opening a place is: you find out by playing it. Its name stands on the map after your first good climb there (or without the fog).
// Roads and crossings aren't saved: they follow from the levels that are finished.
import {LANDS,REGIONS,PLACES,QUESTS,SPOTS,TRICKS,THEMES,LEVELS,WORLD} from './land-data.js';
import {DR,ground,RIM,near,cave,magic,post,won,chest,SPOT,ASSETS} from './land.js';
import {esc} from './explain.js';
const calm=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches,wait=t=>new Promise(r=>setTimeout(r,t));
const json=async f=>{const r=await fetch('land/'+f+'.json');if(!r.ok)throw Error(f);return r.json()};
const node=i=>i[0]==='J',stall=i=>i[0]==='S',lvl=i=>!node(i)&&!stall(i),other=(e,i)=>e.a===i?e.b:e.a,back=l=>[...l].reverse(),NM=i=>PLACES[i][1];
const two=(t,n)=>t.split(' ').reduce((a,w)=>{const l=a.at(-1);l&&(l+' '+w).length<=n?a[a.length-1]=l+' '+w:a.push(w);return a},[]);
const same=l=>{let n=0;while(l.length&&l[0][n]!==undefined&&l.every(w=>w[n]===l[0][n]))n++;return n};
const wind=l=>['east','south-east','south','south-west','west','north-west','north','north-east'][(Math.round(Math.atan2(l[24][1]-l[0][1],l[24][0]-l[0][0])/Math.PI*4)+8)%8];
/* Puzzles wait on the roads. r: 'continent:road' to {t: since when, k: which of QUESTS, i: its puzzle once you have looked, p: you sneaked past, m: you missed it}.
 One comes with most new roads and one every day, for BACK days at most when you were away. After BORED days it gets bored and leaves. One you missed stays until it is solved cleanly, here or in a repair shop */
export const BORED=7,BACK=3,MOST=6,DAY=864e5;
export const tidy=(r,miss,now)=>{for(const k in r)if(r[k].m?!miss.includes(r[k].i):now-r[k].t>BORED*DAY)delete r[k];return MOST-Object.values(r).filter(v=>!v.m).length};
// the last level on the way to a place that you can get to. It is finished before anything behind it appears
export const blocker=(trails,to,can)=>{const l=new Set([to]);for(const i of l){if(can(i))return i;for(const t of trails)if(t.b===i&&(t.tree||t.or))l.add(t.a)}};
export const TRIES=3; // after that many the road appears without a win, so that nobody is stuck
/* which level opens which. Without an order the crossings would lead past the levels to half a continent. It grows from the harbour: every place belongs to one that is near by road, sooner to the opening it comes from, about three to each, and hardly any to rest, the places that collect odd moves.
 Returns the trails: the roads w from a to b, tree: finishing a opens b. or: so does this one: a puzzle place next to an opening, or an opening next to a puzzle place, so that there is often a choice. The others join two levels that are both finished, so that you can walk in circles */
export function order(w,hub,rest=[]){const nb={},near={},far={},n={},trails=[],kin=new Set(w.links.map(l=>l.a+'>'+l.b)),puz=i=>i in TRICKS;
 w.ways.forEach((e,i)=>{if(e.k!=='r')return;const d=e.pts.reduce((s,p,i)=>i?s+Math.hypot(p[0]-e.pts[i-1][0],p[1]-e.pts[i-1][1]):0,0);(nb[e.a]??=[]).push([e.b,i,d]);(nb[e.b]??=[]).push([e.a,i,d])});
 // near: the next places by road, far: the next openings, also past a puzzle place
 const next=(s,past)=>{const d={[s]:0},p={[s]:[]},q=[s],o={};while(q.length){q.sort((a,b)=>d[a]-d[b]);const i=q.shift();if(i!==s&&i in w.in){o[i]={d:d[i],w:p[i]};if(!past||!puz(i))continue}for(const[j,k,l]of nb[i])if(!(d[j]<=d[i]+l)){d[j]=d[i]+l;p[j]=[...p[i],k];if(!q.includes(j))q.push(j)}}return o};
 for(const s in w.in){near[s]=next(s);if(!puz(s))far[s]=next(s,true)}
 // the openings are a way of their own through the whole land, so a puzzle place is never the only way on
 const from={[hub]:hub};for(;;){let best=null;for(const a in from)for(const[b,o]of[...Object.entries(near[a]).filter(e=>puz(e[0])),...Object.entries(far[a]||{}).filter(e=>!puz(e[0]))])if(!(b in from)){const k=n[a+puz(b)]||0,c=o.d*(kin.has(a+'>'+b)?.4:1)+k*60+(k>(puz(b)?1:2)?1500:0)+(rest.includes(a)&&a!==hub?1500:0);if(!best||c<best[0])best=[c,a,b,o.w]}if(!best)break;const[,a,b,r]=best;from[b]=a;n[a+puz(b)]=(n[a+puz(b)]||0)+1;trails.push({a,b,w:r,tree:true})}
 const own=new Set(trails.map(t=>[t.a,t.b].sort()+':'+t.w.slice().sort())),under=(a,b)=>{for(let i=a;;i=from[i]){if(i===b)return true;if(i===hub)return false}};
 for(const a in near)for(const b in near[a])if(a<b&&!own.has([a,b]+':'+near[a][b].w.slice().sort()))trails.push({a,b,w:near[a][b].w});
 // and a puzzle place opens the way to an opening next to it, or the other way round
 for(const b in from){const p=from[b];if(b===hub||p===hub)continue;const a=Object.keys(near[b]).filter(a=>a!==hub&&puz(a)!==puz(p)&&!under(a,b)).sort((x,y)=>near[b][x].d-near[b][y].d)[0];if(a)trails.push({a,b,w:near[b][a].w,or:true})}
 return trails}
const NEAR=.645,STEPS=[.14,.3,NEAR,1],WIDE=.42,FAR=.17,SOFT=10,STOP=8; // the size on the screen: normal, from where on small things and buttons are left out, and place names too. SOFT: how much smaller the picture of the fog is. STOP: where on a road (0 to 24) you stand in front of its puzzle, which is at 12
// a drawing is made once and kept as a picture: the browser moves one thing instead of forty.
const kept={},pic=t=>URL.createObjectURL(new Blob([t],{type:'image/svg+xml'}));
// how much room a drawing takes
const box=t=>{const e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.innerHTML=`<g>${t}</g>`;document.body.append(e);const b=e.firstChild.getBBox();e.remove();return{x:b.x,y:b.y,w:b.width,h:b.height}};
// the same as dots instead of a drawing, as soon as it is ready: Safari would paint the drawing again every time. Without it the drawing stays
const dots=async(k,u)=>{try{const i=new Image();i.src=u;await i.decode();const e=document.createElement('canvas');e.width=i.width;e.height=i.height;e.getContext('2d').drawImage(i,0,0);const b=await new Promise(r=>e.toBlob(r));if(!b)return;const n=URL.createObjectURL(b);kept[k]=kept[k].replace(u,n);for(const g of document.querySelectorAll(`[data-a="${k}"]`))g.setAttribute('href',n)}catch{}};
// cut to size, and only the place itself catches a tap
const art=(k,f)=>{if(!kept[k]){const b=box(f()),v=[Math.floor(b.x)-5,Math.floor(b.y)-5,Math.ceil(b.w)+10,Math.ceil(b.h)+10],u=pic(`<svg xmlns="http://www.w3.org/2000/svg" width="${v[2]*2}" height="${v[3]*2}" viewBox="${v.join(' ')}">${f()}</svg>`);kept[k]=`<image data-a="${k}" href="${u}" x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" pointer-events="none"/>`;dots(k,u)}return kept[k]};
// x: what app.js lends. pieces(): all pieces in the order of LIST with their state, climb(i)
export function map(x,{pieces,climb}){const{$}=x,view=$('mview'),stage=$('mstage'),world=$('mworld'),mist=$('mist'),ink=mist.getContext('2d',{willReadFrequently:true}),S=()=>x.S().mp;
 let all=null,c=null,ps=[],here='',last='',fog=true,busy=false,fresh=[],trip=null,meet=null,Z=NEAR; // c: the continent you are on, trip: the ship lane you are sailing, meet: the puzzle you stand at (e: its road, rest: the way after it), Z: the size now
 const L=LANDS.map((l,n)=>({n,at:l.at,hub:String(l.hub),ground:$('mg'+n),live:$('ml'+n),on:null,grow:[]}));
 const G=i=>c.w.at[i],of=i=>c.w.ways.filter(e=>e.a===i||e.b===i),key=i=>ps[i].key;
 // hit: finished once, both: with both colours, free: its roads are there. The harbours are where you begin, so theirs always are. on: the roads that are there, grow: those that have just appeared
 const been=i=>lvl(i)&&!!(S().b[key(i)]||ps[i].got),hit=i=>lvl(i)&&(ps[i].got>0||ps[i].built),both=i=>lvl(i)&&(ps[i].built||ps[i].by.every(n=>n>0)),free=i=>hit(i)||LANDS.some(l=>l.hub===+i)||S().t[key(i)]>=TRIES;
 const links=o=>{const was=o.on;o.on=new Set();o.shown=new Set();for(const t of o.trails){if(t.or?free(t.a):t.tree?free(t.a)||been(t.b):free(t.a)&&free(t.b)){for(const i of t.w)o.on.add(i);if((t.tree||t.or)&&free(t.a))o.shown.add(t.b)}}
  for(const i of o.on)for(const j of[o.w.ways[i].a,o.w.ways[i].b])o.shown.add(j);
  // a side road to a place for puzzles or games is there as soon as you can get to where it begins, finished or not: it leads nowhere else
  o.w.ways.forEach((e,i)=>{if(e.s&&(o.shown.has(e.a)||lvl(e.a)&&free(e.a))){o.on.add(i);o.shown.add(e.b)}});o.grow=was?[...o.on].filter(i=>!was.has(i)):[];for(const e of o.ground.querySelectorAll('[data-w]')){const v=!fog||o.on.has(+e.dataset.w)?'':'hidden';if(e.style.visibility!==v)e.style.visibility=v}};
 const known=(i,o=c)=>!fog||been(i)||o.shown.has(i)||lvl(i)&&!!S().s[key(i)],open=(e,o=c)=>(e.k==='r'?o.on.has(o.w.ways.indexOf(e)):both(e.a)||both(e.b)),gate=(i,e)=>e.a===i?e.pa:e.pb;
 // everything in the world has its place and size in parts of it, so it is drawn as big as it is seen. Never shrink the world with a transform: Safari paints each layer at its full size first
 const part=(x,y,w,h)=>`left:${x/WORLD[0]*100}%;top:${y/WORLD[1]*100}%;width:${w/WORLD[0]*100}%;height:${h/WORLD[1]*100}%`;
 const load=o=>o.p??=json(o.n).then(w=>{o.w=w;o.K=near(w);for(const e of[o.ground,o.live]){e.setAttribute('viewBox',`0 0 ${w.w} ${w.h}`);e.style.cssText=part(o.at[0],o.at[1],w.w,w.h)}o.ground.innerHTML=ground(o.n,w,LANDS[o.n],REGIONS).roads;o.ground.insertAdjacentHTML('beforebegin',`<img src="land/${o.n}.webp" alt="" style="${part(o.at[0]-RIM,o.at[1]-RIM,w.w+2*RIM,w.h+2*RIM)}"><div></div>`);o.ground.insertAdjacentHTML('afterend','<div></div>');o.layers=[o.ground.previousSibling,o.ground.nextSibling];tiles(o);o.trails=order(w,o.hub,ps.flatMap((p,i)=>p.rest?[String(i)]:[]))},e=>{o.p=null;throw e});
 /* the land is made of pictures (tools/map/tiles.cjs): a small one of the whole continent, which is all there is to see from far away, and sharp squares below and above the roads, only near the screen.
  All the squares of a continent are one file. Without it the small picture stays */
 const tiles=async o=>{try{const[ix,d]=await Promise.all([json('tiles'),fetch(`land/${o.n}.tiles`).then(r=>r.ok?r.blob():Promise.reject())]);o.side=ix.side;o.tiles=ix.lands[o.n].map(([k,x,y,at,n])=>({k,x:x*ix.side-RIM,y:y*ix.side-RIM,get:()=>URL.createObjectURL(d.slice(at,at+n,'image/webp'))}));clip(1)}catch{}};
 // only what is near the screen is there for the browser: everything else on the land would cost time with every step of a scroll
 let cut=null;const clip=(again,whole)=>{const x=view.scrollLeft,y=view.scrollTop,w=view.clientWidth,h=view.clientHeight,m=whole||Z<WIDE?1e9:Math.max(w,h)*.6,far=Math.max(w,h)*.15;if(!again&&cut&&cut[2]===Z&&Math.abs(cut[0]-x)<far&&Math.abs(cut[1]-y)<far)return;cut=[x,y,Z];
  for(const o of L)if(o.tiles){const X=(x-stage.offsetLeft)/Z-o.at[0],Y=(y-stage.offsetTop)/Z-o.at[1],q=Math.max(w,h)*.4/Z;for(const t of o.tiles){const v=Z>=WIDE&&t.x+o.side>X-q&&t.x<X+w/Z+q&&t.y+o.side>Y-q&&t.y<Y+h/Z+q;if(v&&!t.e){t.e=new Image();t.e.decoding='async';t.e.alt='';t.e.src=t.get();t.e.style.cssText=part(o.at[0]+t.x,o.at[1]+t.y,o.side+.8,o.side+.8);o.layers[t.k].append(t.e)}else if(!v&&t.e){t.e.remove();URL.revokeObjectURL(t.e.src);t.e=null}}}
  for(const o of L)if(o.spots){const X=(x-stage.offsetLeft)/Z-o.at[0],Y=(y-stage.offsetTop)/Z-o.at[1],q=m/Z;for(const[e,a,b]of o.spots){const v=a>X-q&&a<X+w/Z+q&&b>Y-q&&b<Y+h/Z+q||e.contains(document.activeElement)?'':'none';if(e.style.display!==v)e.style.display=v}}};
 // a continent is drawn when it comes near the screen
 const seen=()=>{if($('openings').hidden)return;for(const o of L)if(!o.p){const s=all.lands[o.n],l=o.at[0]*Z+stage.offsetLeft-view.scrollLeft,t=o.at[1]*Z+stage.offsetTop-view.scrollTop;if(l<view.clientWidth+200&&t<view.clientHeight+200&&l+s.w*Z>-200&&t+s.h*Z>-200)load(o).then(()=>{links(o);draw(o)},()=>{})}};
 view.addEventListener('scroll',()=>{seen();clip()},{passive:true});mist.width=WORLD[0]/SOFT;mist.height=WORLD[1]/SOFT;
 const at=i=>{here=i;eye=null;const m=S();m.p=lvl(i)?'':c.n+':'+i;if(lvl(i)){last=i;m.at=key(i);m.b[key(i)]=1}x.tune()};
 const where=k=>all.lands.findIndex(a=>k in a.in);

 /* the page. The place in the save decides where you are; at the start that is the place with the most good climbs, or else the first harbour */
 const page=()=>arrive().catch(()=>x.toast('The map didn\'t load. Reopen the game to try again.'));
 async function arrive(){if(busy)return;ps=pieces();for(const i in TRICKS){const k=S().k[i],by=[+!!k?.d,+!!k?.g];ps[i]={key:i,by,got:by[0]+by[1],built:!!k?.g}}
  if(!all){all=await json('all');$('msea').setAttribute('viewBox',`0 0 ${WORLD}`);$('mnames').setAttribute('viewBox',`0 0 ${WORLD}`);$('msea').innerHTML=all.lanes.map(l=>`<polyline points="${l.pts.join(' ')}" fill="none" stroke="#c9f3ee" stroke-width="9" stroke-dasharray="1 30" stroke-linecap="round"/>`).join('')}
  let i=S().at in TRICKS?S().at:ps.findIndex(p=>p.key===S().at);if(i<0){i=ps.reduce((b,p,i)=>p.got>(ps[b]?.got||0)?i:b,-1);if(i<0)i=LANDS[0].hub;last=''}
  const o=L[where(ps[i].key)];await load(o);if($('openings').hidden)return;c=o;const spot=S().p?.split(':');if(last!==String(i)){meet=null;at(String(i))}for(const o of L)if(o.w)links(o);if(!lvl(here)&&!reach(c).has(here))at(last);if(spot?.[0]===String(c.n)&&reach(c).has(spot[1]))at(spot[1]);strew();if(meet&&!meet.pass&&!sits(meet.e))meet=null;tools();size(NEAR);drawAll();look('auto');seen();if(meet?.pass)past()}
 const sits=(e,o=c)=>S().r[o.n+':'+o.w.ways.indexOf(e)];
 // new puzzles on the roads, first of all on one that has just appeared
 const strew=()=>{const m=S(),now=Date.now(),day=new Date().toLocaleDateString('sv'),gone=m.d?Math.round((Date.parse(day)-Date.parse(m.d))/DAY):1;let room=tidy(m.r,x.S().miss,now);
  const drop=l=>{l=l.filter(n=>{const e=c.w.ways[n];return!e.s&&!sits(e)&&e!==meet?.e&&Math.hypot(e.pts[0][0]-e.pts[24][0],e.pts[0][1]-e.pts[24][1])>150});if(room<1||!l.length)return;room--;m.r[c.n+':'+l[Math.random()*l.length|0]]={t:now,k:Math.random()*QUESTS.length|0}};
  if(c.grow.length&&Math.random()<.7)drop(c.grow);if(gone>0||gone<-1){m.d=day;for(let n=Math.max(1,Math.min(BACK,gone));n--;)drop([...c.on])}x.save()};
 const tools=()=>{view.classList.toggle('bare',!fog);$('mfog').setAttribute('aria-pressed',!fog);const b=$('tome');b.innerHTML=x.hero();
  // a portrait: only the piece counts, not what it wears. It is always equally tall and in the middle, and the ring cuts off gear that sticks out
  const{x:l,y:t,w,h}=box(x.bare()),d=h/.76;b.firstChild.setAttribute('viewBox',`${l+w/2-d/2} ${t+h/2-d/2} ${d} ${d}`)};

 /* zooming: with two fingers, the wheel or the button. Zoomed out you look around, and a tap brings you closer again */
 const size=z=>{Z=Math.max(least(),Math.min(STEPS.at(-1),z));stage.style.width=WORLD[0]*Z+'px';stage.style.height=WORLD[1]*Z+'px';$('mtop').style.transform=`scale(${Z})`;view.classList.toggle('wide',Z<WIDE);view.classList.toggle('far',Z<FAR);$('mmore').disabled=Z>=STEPS.at(-1);$('mless').disabled=Z<=least()*1.01};
 // p: the spot of the world that stays at x, y of the screen
 const spotAt=(x,y)=>[(view.scrollLeft+x-stage.offsetLeft)/Z,(view.scrollTop+y-stage.offsetTop)/Z];
 const zoom=(z,x=view.clientWidth/2,y=view.clientHeight/2,p=spotAt(x,y),glide=!calm)=>{stage.style.transform='';size(z);view.scrollTo(p[0]*Z+stage.offsetLeft-x,p[1]*Z+stage.offsetTop-y);seen();
  if(glide)view.animate([{opacity:.3},{opacity:1}],{duration:260,easing:'ease-out'});clip()};
 const mine=()=>[c.at[0]+G(here)[0],c.at[1]+G(here)[1]];
 // + and -: one step of STEPS each, and the whole world as the last one. eye: the spot you looked at before you went further away, so that + leads back there. Whoever moves the map looks somewhere else
 let eye=null;const least=()=>Math.min(view.clientWidth/WORLD[0],view.clientHeight/WORLD[1]),step=(up,p)=>{if(!c||busy||grip)return;const z=up?STEPS.find(z=>z>Z*1.05):STEPS.findLast(z=>z<Z/1.05&&z>least()*1.05)??0;if(z===undefined||!up&&Z<=least()*1.01)return;eye=p||eye||(Z<=least()*1.01?mine():spotAt(view.clientWidth/2,view.clientHeight/2));zoom(z,undefined,undefined,eye)};
 $('mmore').onclick=()=>step(true);$('mless').onclick=()=>step(false);for(const t of['touchmove','wheel'])view.addEventListener(t,()=>{if(Z>least()*1.01)eye=null},{passive:true});
 let grip=null;const pair=e=>{const[a,b]=e.touches,q=view.getBoundingClientRect();return[Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),(a.clientX+b.clientX)/2-q.left,(a.clientY+b.clientY)/2-q.top]};
 view.addEventListener('touchstart',e=>{if(e.touches.length===2&&c&&!busy){const[d,X,Y]=pair(e);grip={d,X,Y,k:1,p:spotAt(X,Y)}}},{passive:true});
 // where the world will lie once you let go: never past its edges or the last step, so that nothing jumps back
 const rest=(a,size,room)=>size<=room?(room-size)/2:Math.max(room-size,Math.min(0,a));
 const stretch=(k,X,Y)=>{const o=grip;k=Math.max(least()/Z,Math.min(STEPS.at(-1)/Z,k));o.at??=[stage.offsetLeft-view.scrollLeft,stage.offsetTop-view.scrollTop];o.k=k;o.x=X;o.y=Y;if(k<.6&&!o.all){o.all=1;clip(1,1)}stage.style.transform=`translate(${rest(X-o.p[0]*Z*k,WORLD[0]*Z*k,view.clientWidth)-o.at[0]}px,${rest(Y-o.p[1]*Z*k,WORLD[1]*Z*k,view.clientHeight)-o.at[1]}px) scale(${k})`},release=()=>{const o=grip;grip=null;if(o?.x!==undefined){zoom(Z*o.k,o.x,o.y,o.p,false);eye=o.p}};
 view.addEventListener('touchmove',e=>{if(!grip||e.touches.length<2)return;if(e.cancelable)e.preventDefault();const[d,X,Y]=pair(e);stretch(d/grip.d,X,Y)},{passive:false});
 const lift=e=>{if(e.touches.length<2)release()};view.addEventListener('touchend',lift);view.addEventListener('touchcancel',lift);
 // Safari on a computer: two fingers on the trackpad. On a phone it sends these as well, after the touches
 let pad=false;const spotOf=e=>{const q=view.getBoundingClientRect();return[e.clientX-q.left,e.clientY-q.top]};
 for(const[t,f]of[['gesturestart',e=>{if(grip||!c||busy)return;pad=true;const[X,Y]=spotOf(e);grip={X,Y,p:spotAt(X,Y)}}],['gesturechange',e=>pad&&stretch(e.scale,...spotOf(e))],['gestureend',()=>{if(pad){pad=false;release()}}]])view.addEventListener(t,e=>{e.preventDefault();f(e)},{passive:false});
 view.addEventListener('wheel',e=>{if(!e.ctrlKey||!c||busy)return;e.preventDefault();const q=view.getBoundingClientRect();zoom(Z*Math.exp(-e.deltaY*.01),e.clientX-q.left,e.clientY-q.top,undefined,false)},{passive:false});

 /* which moves lead where. The arrows name a move only when it is certain and leads one way */
 // a crossing with fewer than three roads so far is only a bend: no sign, and you walk on to the next stop
 const bend=(i,o=c)=>node(i)&&o.w.ways.filter(e=>(e.a===i||e.b===i)&&open(e,o)).length<3;
 const on=(e,i)=>{const l=[e];for(let j=other(e,i);bend(j);j=other(e,j)){const n=of(j).find(q=>q!==e&&open(q));if(!n)break;l.push(e=n)}return l};
 // is there a level you haven't finished down that road?
 const fresher=(j,i)=>{const seen=new Set([i,j]);for(const k of seen){if(k===i)continue;if(lvl(k)){if(!hit(k))return true;continue}for(const e of of(k))if(open(e))seen.add(other(e,k))}return false};
 const exits=i=>{const on=c.w.links.filter(l=>l.a===last&&known(String(l.b))&&(!lvl(i)||free(i))&&l.r.includes(i)&&l.r.at(-1)!==i),k=on.length>1?same(on.map(l=>l.w)):0;return of(i).filter(e=>open(e)).map(e=>{const j=other(e,i),l=e.k!=='r'?null:e.a===i?e.pts:back(e.pts),m=on.filter(l=>l.r[l.r.indexOf(i)+1]===j).map(l=>l.w),n=m.length?same(m):0,
  mv=e.k==='r'&&n?m[0].slice(Math.min(k,n-1),n).at(-1):'';return{e,j,l,mv,t:e.k==='t'?'Through the tunnel':e.k==='m'?'Through the magic gate':mv||`Road to the ${wind(l)}`,seen:!fresher(j,i)}}).map((o,i,l)=>o.mv&&l.some(q=>q!==o&&q.mv===o.mv)?{...o,mv:'',t:`Road to the ${wind(o.l)}`}:o)};
 // your piece lies on its own above the map: it hops all the time, and the map isn't painted again for that
 const spot=(X,Y)=>`translate(${(X-30+c.at[0]).toFixed(1)}px,${(Y-55+c.at[1]).toFixed(1)}px) scale(1.34)`;
 const disc=(i,o)=>{const[x,y]=o.w.at[i],q=(node(i)?9:15)*o.K(y),f=stall(i)?['#c4a6f0','#5f3f8f','#e6d8ff']:lvl(i)&&ps[i].built?['#ffce4a','#c98a12','#ffe58f']:hit(i)?['#ff7a5c','#b5382a','#ffa58c']:['#f1ebc4','#8f8a5c','#fff'];return`<ellipse cx="${x}" cy="${y+7}" rx="${q+3}" ry="${(q+3)*.56}" fill="#0b3f3c" opacity=".35"/><ellipse cx="${x}" cy="${y+5}" rx="${q}" ry="${q*.56}" fill="${f[1]}"/><ellipse cx="${x}" cy="${y}" rx="${q}" ry="${q*.56}" fill="${f[0]}"/><ellipse cx="${x-q*.1}" cy="${y-q*.08}" rx="${q*.62}" ry="${q*.3}" fill="${f[2]}" opacity=".75"/>`};
 const tap=(a,b,t)=>`<g class="tap" ${a} role="button" tabindex="0" aria-label="${esc(t)}"${b}>`;
 // the fog: one picture for the whole world with holes where you have been
 const holes=()=>L.flatMap(o=>{if(!o.w)return[];const li=[],add=(x,y,r,f)=>li.push([(x+o.at[0])/SOFT,(y+o.at[1])/SOFT,r*1.25/SOFT,f]),born=new Set(o.grow.flatMap(n=>[o.w.ways[n].a,o.w.ways[n].b])),nu=i=>o===c&&fresh.includes(i)||born.has(i)&&!been(i);
  for(const i in o.w.at)if(known(i,o)){const[x,y]=o.w.at[i];add(x,y-(node(i)?0:30),node(i)?105:big(i)?190:155,nu(i));if(i===o.hub)add(x-120,y+130,170);}
  for(const n of o.on)o.w.ways[n].pts.forEach((p,i)=>i%5===0&&add(...p,92,o.grow.includes(n)))
  return li}).concat(all.lanes.flatMap(l=>{const h=[l.a,l.b].map(n=>!!(S().b[key(LANDS[n].hub)]||ps[LANDS[n].hub].got)),on=(p,f)=>[p[0]/SOFT,p[1]/SOFT,150/SOFT,f];return l===trip||h[0]&&h[1]?l.pts.filter((_,i)=>i%2===0).map(p=>on(p,l===trip)):[...h[0]?l.pts.slice(0,9):[],...h[1]?l.pts.slice(-9):[]].map(p=>on(p))}));
 let turn=0,sky='';const base=document.createElement('canvas'),under=base.getContext('2d',{willReadFrequently:true});base.width=mist.width;base.height=mist.height;
 const punch=(to,l,k=1)=>{to.globalCompositeOperation='destination-out';for(const[x,y,r]of l){const q=r*k;if(q<.1)continue;const g=to.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,'#000');g.addColorStop(.55,'#000');g.addColorStop(.8,'#0008');g.addColorStop(1,'#0000');to.fillStyle=g;to.fillRect(x-q,y-q,2*q,2*q)}to.globalCompositeOperation='source-over'};
 const cloud=()=>{const h=fog?holes():[],nu=calm?[]:h.filter(l=>l[3]),now=fog+JSON.stringify(h);if(now===sky)return;sky=now;const me=++turn;ink.clearRect(0,0,mist.width,mist.height);if(!fog)return;under.clearRect(0,0,mist.width,mist.height);under.fillStyle='#062f37f2';under.fillRect(0,0,mist.width,mist.height);punch(under,nu.length?h.filter(l=>!l[3]):h);
  // what has just been found: the fog lifts there
  const paint=k=>{ink.clearRect(0,0,mist.width,mist.height);ink.drawImage(base,0,0);punch(ink,nu,k)};if(!nu.length)return paint(1);const t0=performance.now(),f=t=>{if(me!==turn)return;const q=Math.max(0,Math.min(1,(t-t0)/800));paint(1-(1-q)**3);if(q<1)requestAnimationFrame(f)};paint(0);requestAnimationFrame(f);setTimeout(()=>me===turn&&paint(1),1000)};
 // a level to finish glows, and an arrow points at the one you are at
 const ring=(x,y)=>`<g fill="none" stroke="#ffce4a"><ellipse cx="${x}" cy="${y+2}" rx="31" ry="18" stroke-width="6"/><ellipse cx="${x}" cy="${y+2}" rx="43" ry="25" stroke-width="4" opacity=".5"/></g>`,mark=(x,y)=>{const m=$('mnod');m.hidden=false;m.style.transform=`translate(${x+c.at[0]-20}px,${y+c.at[1]-16}px)`;m.innerHTML='<svg viewBox="-20 -16 40 32"><path d="M-15-13H15L0 11z" fill="#ffce4a" stroke="#7c2417" stroke-width="4" stroke-linejoin="round"/></svg>'}; // the arrow above the place where you are: an element of its own, because nothing in the drawings may move, or Safari paints all of them again for every frame
 // a name is known after a good climb
 const told=i=>!fog||hit(i);
 const big=i=>PLACES[i]?.[0]==='volcano';
 function draw(o=c,more){const w=o.w,W=w.w,me=o===c,hub=o.hub,K=o.K,G=i=>w.at[i],ids=Object.keys(w.at),P=ids.filter(lvl),J=ids.filter(node),th=[];if(me)$('mnod').hidden=true; // th: what stands on the land, from the back to the front: [how far down, drawing, how far right]. Without the last it is never clipped
  for(const i of P)if(known(i,o)){const[X,y0]=G(i),sea=i===hub,bx=X+(sea?-130:0),y=y0+(sea?176:-22*K(y0)),k=K(y)*(big(i)?1:.88);th.push([y,`${tap(`data-n="${i}"`,'',(told(i)?NM(i)+(TRICKS[i]?`, ${THEMES[TRICKS[i].t][0]}`:''):TRICKS[i]?LEVELS[TRICKS[i].lv]+' puzzles':'A level you haven\'t finished yet')+(me&&i===here?'. Play it':''))}<rect x="${bx-58}" y="${y-95*k}" width="116" height="${95*k+58}" fill="transparent"/>${sea?`<rect x="${X-42}" y="${y0-72}" width="84" height="104" fill="transparent"/>`:''}<g transform="translate(${bx} ${y}) scale(${k})">${art(PLACES[i][0],DR[PLACES[i][0]])}</g></g>`,X],[y0-1,disc(i,o),X]);if(hit(i))th.push([y0+8,won(X+30,y0+7,both(i)),X]);else{th.push([y0-.5,ring(X,y0),X]);if(me&&i===here&&!meet)mark(X,i===hub?y0-72:y-(big(i)?165:140)*k)}}
  const posts=[]; // crossings close together share a signpost
  for(const i of J)if(known(i,o)){if(bend(i,o)){const[x,y]=G(i);th.push([y-1,`<ellipse cx="${x}" cy="${y}" rx="${5.5*K(y)}" ry="${4.8*K(y)}" fill="#e9dfae"/>`,x])}else{th.push([G(i)[1],disc(i,o),G(i)[0]]);if(!posts.some(p=>Math.hypot(p[0]-G(i)[0],p[1]-G(i)[1])<110)){posts.push(G(i));th.push([G(i)[1]-5,post(...G(i)),G(i)[0]])}}}
  // a road that has just appeared grows out of the level that opened it
  if(o.grow.length&&!calm){const at=new Set(P.filter(i=>free(i)&&!o.grow.every(n=>w.ways[n].a!==i&&w.ways[n].b!==i)));let l=[...o.grow],k=0;while(l.length){const e=l.map(n=>w.ways[n]),now=e.filter(e=>at.has(e.a)||at.has(e.b)),go=now.length?now:e;for(const e of go){const i=at.has(e.a)?e.a:e.b;th.push([-1,`<polyline class="grow" style="animation-delay:${k*.45}s" pathLength="1" points="${(i===e.a?e.pts:back(e.pts)).join(' ')}"/>`]);at.add(e.a).add(e.b)}l=l.filter(n=>!go.includes(w.ways[n]));k++}
   const g=o.grow,els=[...o.ground.querySelectorAll('[data-w]')].filter(e=>g.includes(+e.dataset.w));for(const e of els)e.style.visibility='hidden';setTimeout(()=>{for(const e of els)e.style.visibility='';for(const e of o.live.querySelectorAll('.grow'))e.remove()},k*450+500)}
  for(const e of w.ways)if(e.k!=='r'&&(!fog||open(e,o)))for(const i of[e.a,e.b])if(known(i,o)){const g=gate(i,e);th.push([g[1]+4,`<g transform="translate(${g[0]} ${g[1]})">${art(e.k,()=>(e.k==='t'?cave:magic)(0,0))}</g>`,g[0]])}
  if(fog)for(const n of o.on){const e=w.ways[n],v=sits(e,o);if(!v)continue;const[X,Y]=e.pts[12],q=QUESTS[v.k]||QUESTS[0],k=K(Y),s=v.m?'<path d="M8-7a10 10 0 101 9M9-14v8H1" fill="none" stroke="#136a76" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>':Date.now()-v.t>(BORED-2)*DAY?'<path d="M-9-8H0L-9 4H0M4-14h6l-6 8h6" fill="none" stroke="#6b7f86" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>':'<path d="M-3.500-14h7l-1.200 13h-4.600zM-3 2h6v5.500h-6z" fill="#ff5b3e"/>';
   th.push([Y+7,`${tap(`data-z="${n}"`,` transform="translate(${X} ${Y+4})"`,q[1]+(v.m?', to solve again':''))}<rect x="-38" y="-100" width="76" height="114" fill="transparent"/><g transform="scale(${k*(q[0]?.8:1)})">${q[0]==='chest'?chest():q[0]?ASSETS[q[0]].svg():`<ellipse cx="3" cy="1" rx="20" ry="6" fill="#0b3f3c" opacity=".4"/><g transform="translate(-29 -53)">${x.piece('n','b',1).replace('<svg','<svg width="58" height="58"')}</g>`}</g><g transform="translate(0 -78)"><path d="M-19-19h38v30H4l-6 10-4-10h-13z" fill="#fff3dc"/>${s}</g></g>`,X])}
  // the places for puzzles and games. The number: how much waits there. An opponent stands in front of theirs
  for(const i of ids)if(stall(i)&&known(i,o)){const[X,Y]=G(i),y=Y-20*K(Y),k=K(Y)*.88,[what,name]=SPOTS[i[2]],n=x.spots.left(what),who=x.spots.who(what,i),say=x.spots.sign(i);
   th.push([Y-1,disc(i,o),X],[y,`${tap(`data-n="${i}"`,'',name+(n?`, ${n} waiting`:'')+(say?`, a game is going on: ${say}`:'')+(me&&i===here?'. Start':''))}<rect x="${X-54}" y="${y-95*k}" width="108" height="${95*k+52}" fill="transparent"/><g transform="translate(${X} ${y}) scale(${k})">${art('S'+i[2],SPOT[i[2]])}${who?`<g transform="translate(${i[2]==='5'?24:-26} -58)">${who.replace('<svg','<svg width="52" height="52" overflow="visible"')}</g>`:''}${n?`<circle cx="36" cy="-80" r="18" fill="#ff5b3e" stroke="#fff3dc" stroke-width="4"/><text x="36" y="-72" font-size="23" fill="#fff">${n}</text>`:''}${say?`<g transform="translate(${i[2]==='5'?56:-58} -100)"><path d="M-21-21h42v34H6L0 24-6 13h-15z" fill="#fff3dc"/>${say==='Thinking…'?'<path d="M-10-4h.1M0-4h.1M10-4h.1" stroke="#6b7f86" stroke-width="7" stroke-linecap="round"/>':'<path d="M-4-16h8l-1.400 14h-5.200zM-3.500 2h7v6.500h-7z" fill="#ff5b3e"/>'}</g>`:''}</g></g>`,X]);
   if(me&&i===here&&!meet)mark(X,y-122*k)}
  const[mx,my]=me?stand():[0,0];if(me){const m=$('mme');m.innerHTML=`<div class="mz"><i></i><div class="hop">${x.hero()}</div></div>`;m.style.cssText=`transform:${spot(mx,my)}`}th.sort((a,b)=>a[0]-b[0]);
  const names=[];for(const i of P)if(known(i,o)&&told(i)){const x0=G(i)[0]+(i===hub?-130:0),y=G(i)[1]+(i===hub?206:42);
   names.push([y,`<text class="pname" y="${y}">${two(NM(i),13).map((t,j)=>`<tspan x="${Math.min(W-t.length*7,Math.max(t.length*7,x0))}" ${j?'dy="1em"':''}>${t}</tspan>`).join('')}</text>`,x0])}
  for(const i of ids)if(stall(i)&&known(i,o))names.push([G(i)[1]+40,`<text class="pname sn" x="${G(i)[0]}" y="${G(i)[1]+40}">${SPOTS[i[2]][1]}${x.spots.sign(i)?`<tspan x="${G(i)[0]}" dy="1.1em" fill="#ffce4a">${x.spots.sign(i)}</tspan>`:''}</text>`,G(i)[0]]);
  const arrows=!me||meet?'':exits(here).map(o=>{let x,y,a;if(!o.l){[x,y]=gate(here,o.e);y-=58;a=90}else{let i=1;while(i<16&&Math.hypot(o.l[i][0]-mx,o.l[i][1]-my)<76)i++;[x,y]=o.l[i];a=Math.atan2(o.l[i+1][1]-o.l[i-1][1],o.l[i+1][0]-o.l[i-1][0])*180/Math.PI}
   const v=o.e.pts?.[12],z=v&&fog&&sits(o.e)&&Math.abs(x-v[0])<50&&y>v[1]-110&&y<v[1]+30; // a puzzle stands right there: the arrow leads to it
   const t=o.mv,sx=x<mx?-1:1,n=t.length*10.5+22;return`${tap(`data-${z?'z':'e'}="${w.ways.indexOf(o.e)}" data-to="${o.j}"`,` transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"`,o.t)}<circle r="37" fill="transparent"/>${t?`<g transform="translate(${sx*(n/2+12)} 0)"><rect x="${-n/2-8}" y="-17" width="${n+16}" height="34" rx="10" fill="#083f48"/><text x="${sx*6}" y="7" font-size="20" fill="#fff">${t}</text></g>`:''}<circle r="20" cy="3" fill="#083f48" opacity=".5"/><circle r="20" fill="${o.seen?'#c4e4e4':'#fff'}"/><path d="M-9 0H8M1-7l7 7-7 7" fill="none" stroke="${o.seen?'#136a76':'#e0422a'}" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${a.toFixed(0)})"/></g>`}).join('');
  // from a harbour the lanes lead out to sea
  const sails=!me||meet||here!==hub?'':all.lanes.map((l,i)=>{if(l.a!==o.n&&l.b!==o.n)return'';const p=l.a===o.n?l.pts:back(l.pts),q=p.slice(0,12).find(q=>Math.hypot(q[0]-p[0][0],q[1]-p[0][1])>150&&all.lanes.every(m=>m===l||m.pts.every(t=>Math.hypot(q[0]-t[0],q[1]-t[1])>80)))||p[5+i*3],n=p[p.indexOf(q)+1],a=Math.atan2(n[1]-q[1],n[0]-q[0])*180/Math.PI;return`${tap(`data-s="${i}"`,` transform="translate(${q[0]-o.at[0]} ${q[1]-o.at[1]})"`,'Set sail')}<circle r="37" fill="transparent"/><circle r="20" cy="3" fill="#083f48" opacity=".5"/><circle r="20" fill="#fff"/><path d="M-9 0H8M1-7l7 7-7 7" fill="none" stroke="#136a76" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${a.toFixed(0)})"/></g>`}).join('');
  const l=[...th,...names],far=l.filter(t=>t[2]!==undefined),html=l.map(t=>t[2]===undefined?t[1]:`<g class="spot" style="display:none">${t[1]}</g>`).join('')+`<g class="near">${arrows+sails+(me&&meet?offer(o):'')}</g>`;if(html!==o.html||me){o.live.innerHTML=o.html=html;o.spots=[...o.live.querySelectorAll('.spot')].map((e,i)=>[e,far[i][2],far[i][0]])}if(!more){lands();cloud();clip(1)}o.grow=[]}
 // zoomed out: the lands you have been to
 const lands=()=>{const got=new Set(Object.values(ps).filter(p=>p.got).map(p=>p.key));$('mnames').innerHTML=all.lands.flatMap((w,n)=>w.mid.map(([r,X,Y])=>{const l=Object.keys(w.in).filter(k=>w.in[k]===r),k=l.filter(k=>S().b[k]||got.has(k)).length;return k||!fog?`<text x="${LANDS[n].at[0]+X}" y="${LANDS[n].at[1]+Y}">${esc(REGIONS[r].name)}<tspan class="n" x="${LANDS[n].at[0]+X}" dy="1.1em">${k} of ${l.length}</tspan></text>`:''})).join('')};
 const drawAll=()=>{for(const o of L)if(o.w&&o!==c)draw(o,1);draw()};
 // where your piece stands: at a place, or in front of a puzzle
 const line=(e,i)=>e.a===i?e.pts:back(e.pts),stand=()=>meet?line(meet.e,here)[STOP]:G(here);
 const look=(b=calm?'auto':'smooth',[X,Y]=stand())=>view.scrollTo({left:(c.at[0]+X)*Z-view.clientWidth/2,top:(c.at[1]+Y)*Z-view.clientHeight*.55,behavior:b});
 // solve it, or go past it. That costs nothing: only who has looked at the puzzle can miss it
 const chip=(X,Y,k,t,w,f,g,h)=>`${tap(`data-do="${k}"`,` transform="translate(${X} ${Y})"`,t)}<rect x="${-w/2-4}" y="-34" width="${w+8}" height="68" fill="transparent"/><rect x="${-w/2}" y="-19" width="${w}" height="44" rx="22" fill="${g}"/><rect x="${-w/2}" y="-23" width="${w}" height="44" rx="22" fill="${f}"/><text y="7" font-size="24" fill="${h}">${t}</text></g>`,RED=['#ff5b3e','#7c2417','#2a0a06'],BLUE=['#136a76','#062f37','#fff'];
 const offer=()=>{const v=sits(meet.e),[X,Y]=meet.e.pts[12];return v?chip(X-78,Y+58,'solve',v.m?'Try again':'Solve',128,...RED)+chip(X+72,Y+58,'past',v.m?'Walk on':'Sneak past',150,...BLUE):''};

 /* walking */
 const ride=async(e,i,u0=0,u1=1)=>{const m=$('mme');if(calm)return;if(e.k!=='r'){const g=gate(i,e);m.style.transform=spot(g[0],g[1]+8);await wait(250);m.style.transition='opacity .35s';m.style.opacity=0;return wait(420)}
  const l=line(e,i),d=Math.hypot(l[0][0]-l[24][0],l[0][1]-l[24][1])*(u1-u0),T=320+d*2.2,n=Math.max(2,Math.round(d/42)),t0=performance.now();
  // a hidden page draws no frames: then the walk ends by itself
  await Promise.race([wait(T+400),new Promise(ok=>{const f=t=>{const q=Math.max(0,Math.min(1,(t-t0)/T)),j=(u0+(u1-u0)*q)*24,a=l[Math.floor(j)],b=l[Math.min(24,Math.floor(j)+1)],u=j%1;m.style.transform=spot(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-Math.abs(Math.sin(q*n*Math.PI))*16);q<1?requestAnimationFrame(f):ok()};requestAnimationFrame(f)})])};
 // a puzzle on the way stops you once. want: the road whose puzzle you are going to, half: you go on from a puzzle
 const walk=async(l,want,half)=>{if(busy||!l.length)return;busy=true;meet=null;let hi='';try{for(const[n,e]of l.entries()){const j=other(e,here),was=been(j),v=fog&&sits(e),from=half&&!n;if(v&&!from&&(e===want||!v.m&&!v.p)){look(undefined,e.pts[12]);await ride(e,here,0,STOP/24);meet={e,rest:l.slice(n+1)};break}look(undefined,G(j));await ride(e,here,from?STOP/24:0);if($('openings').hidden)break;fresh=was?[]:[j];if(!was&&lvl(j)){const r=c.w.in[j];hi=Object.keys(c.w.in).some(i=>c.w.in[i]===r&&been(i))?of(j).some(e=>e.k!=='r'&&!open(e))?'You feel a draught here…':'':`Welcome to ${REGIONS[r].name}!`;delete S().s[key(j)]}at(j);links(c);draw();fresh=[]}}finally{busy=false}if(meet)draw();x.save();look();if(hi)x.toast(hi)};
 const past=()=>{const{e,rest}=meet;walk([e,...rest],null,true)};
 // where the roads lead that are there
 const reach=o=>{const l=new Set([o.hub]);for(const i of l)for(const e of o.w.ways)if((e.a===i||e.b===i)&&open(e,o))l.add(other(e,i));return l};
 // fast travel: every place you can get to, in all the lands you have been to. First the puzzles and games of a land, then its levels
 const places=async()=>{if(busy||!c)return;busy=true;const mine=o=>o===c||Object.keys(all.lands[o.n].in).some(k=>S().b[k]);
  try{for(const o of L.filter(mine)){const nu=!o.w;await load(o);if(nu){links(o);draw(o)}}}catch{return x.toast('The map didn\'t load. Reopen the game to try again.')}finally{busy=false}
  $('trl').innerHTML=[c,...L.filter(o=>o!==c&&mine(o))].map(o=>{const l=[...reach(o)].filter(i=>!node(i)),of=i=>stall(i)?+i[1]:o.w.in[i];
   return[...new Set([...(o===c&&!node(here)?[of(here)]:[]),...l.map(of)])].map(r=>`<h3>${esc(REGIONS[r].name)}</h3><div class="trg">${l.filter(i=>of(i)===r).sort((a,b)=>!!x.spots.sign(b)-!!x.spots.sign(a)||stall(b)-stall(a)||(stall(a)?a[2]-b[2]:hit(b)-hit(a))).map(i=>{const n=stall(i)?SPOTS[i[2]][1]+(x.spots.sign(i)?', '+x.spots.sign(i):''):TRICKS[i]?hit(i)?THEMES[TRICKS[i].t][0]+': '+NM(i):LEVELS[TRICKS[i].lv]+' puzzles':hit(i)?NM(i):'New level';return`<button data-o="${o.n}" data-i="${i}"${o===c&&i===here?' aria-current="true"':''}><svg viewBox="-64 -112 128 134" aria-hidden="true">${stall(i)?art('S'+i[2],SPOT[i[2]]):`<g transform="scale(${big(i)?.55:.8})">${art(PLACES[i][0],DR[PLACES[i][0]])}</g>`}</svg>${esc(n)}</button>`}).join('')}</div>`).join('')}).join('');
  $('trv').showModal();$('trv').scrollTop=0};
 $('mtrav').onclick=places;$('trv').onclick=e=>{const b=e.target.closest('button');if(!b&&e.target!==$('trv'))return;$('trv').close();if(!b?.dataset.i||busy)return;const o=L[b.dataset.o],i=b.dataset.i,from=c;if(o===c&&i===here&&!meet)return look();
  meet=null;c=o;const was=!lvl(i)||been(i);at(i);if(!lvl(i)&&o!==from)last=o.hub;fresh=was?[]:[i];links(o);if(from!==o)draw(from,1);draw();fresh=[];x.save();if(Z<WIDE)size(NEAR);look('auto');seen()};
 // to a puzzle you tapped
 const toward=e=>{if(meet?.e===e)return;const[a,b]=[e.a,e.b].map(i=>way(i)).sort((a,b)=>(a?.length??99)-(b?.length??99));const l=a||b;if(!l)return x.toast('You can see it, but no road leads there yet.');const k=l.indexOf(e);walk(k<0?[...l,e]:l.slice(0,k+1),e)};
 // over the sea to another harbour: the view goes with the ship
 const sail=async l=>{if(busy)return;busy=true;try{const o=L[l.a===c.n?l.b:l.a],p=l.a===c.n?l.pts:back(l.pts),was=!!S().b[key(o.hub)];await load(o);links(o);draw(o);trip=l;fresh=[];draw();trip=null;const m=$('mme');
  if(!calm){const T=Math.min(6500,1500+p.reduce((s,q,i)=>i?s+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0)*.8),t0=performance.now();m.innerHTML=`<svg width="1" height="1">${DR.ship()}</svg>`;
   await Promise.race([wait(T+500),new Promise(ok=>{const f=t=>{const q=Math.max(0,Math.min(1,(t-t0)/T)),e=q*q*(3-2*q)*60,i=Math.min(59,Math.floor(e)),u=e-i,X=p[i][0]+(p[i+1][0]-p[i][0])*u,Y=p[i][1]+(p[i+1][1]-p[i][1])*u;m.style.transform=`translate(${X}px,${Y+Math.sin(t/300)*4}px) scale(1.1)`;view.scrollTo(X*Z-view.clientWidth/2,Y*Z-view.clientHeight*.55);q<1&&!$('openings').hidden?requestAnimationFrame(f):ok()};requestAnimationFrame(f)})])}
  if($('openings').hidden)return;const from=c;c=o;at(o.hub);fresh=was?[]:[o.hub];draw(from);draw();fresh=[];x.save();look();x.toast(was?`Back at ${LANDS[o.n].name}`:`Land in sight! ${LANDS[o.n].name}`)}catch{x.toast('The map didn\'t load. Reopen the game to try again.')}finally{busy=false}};
 // the shortest way over what you know, or over any road when there is none
 const way=(to,any)=>{const from={[here]:null},q=[here];for(const i of q){if(i===to){const l=[];for(let j=to;from[j];j=other(from[j],j))l.unshift(from[j]);return l}for(const e of of(i))if(any?e.k==='r':open(e)){const j=other(e,i);if(!(j in from)&&(any||open(e))){from[j]=e;q.push(j)}}}};
 view.onclick=ev=>{if(Z<WIDE){const q=view.getBoundingClientRect();return step(true,spotAt(ev.clientX-q.left,ev.clientY-q.top))}const g=ev.target.closest('.tap');if(!g||busy)return;const d=g.dataset;if(d.s)return sail(all.lanes[d.s]);if(d.e)return walk(on(c.w.ways[d.e],here));
  if(d.do==='past'){const v=sits(meet.e);if(!v.m)v.p=1;return past()}if(d.do){const v=sits(meet.e),q=QUESTS[v.k]||QUESTS[0],id=x.quest(v.i,q[1],q[2],!v.m);if(id){v.i=id;x.save()}return}
  if(d.z)return c.on?.has(+d.z)&&g.closest('#ml'+c.n)?toward(c.w.ways[d.z]):port();
  if(d.n===here&&!meet)return stall(here)?x.spots.go(SPOTS[here[2]][0],here):TRICKS[here]?x.trick(here):climb(+here);
  if(!c.w.at[d.n])return port();go(d.n)};
 // to any place you tap, or as far as the roads go: then you stand at the level that opens the way (blocker())
 const go=async to=>{let l=way(to)||been(to)&&way(to,1);if(l)return walk(l);const from=stall(to)?c.trails.find(t=>t.tree&&t.w.some(n=>of(to).some(e=>e===c.w.ways[n]||e.s&&(c.w.ways[n].a===e.a||c.w.ways[n].b===e.a))))?.a??of(to)[0].a:to,i=blocker(c.trails,from,i=>!!way(i));if(i===undefined)return x.toast('You can see it, but no road leads there yet.');if(i!==here)await walk(way(i));if(here===i&&!meet)x.toast('Finish this level, and the road goes on.')};
 // a place on another continent: to the harbour
 const port=async()=>{if(here!==c.hub){const l=way(c.hub);if(l)await walk(l);if(here!==c.hub)return}x.toast('Set sail from here to get there.')};
 view.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.tap')){e.preventDefault();view.onclick(e)}};
 $('mfog').onclick=()=>{if(busy)return;fog=!fog;for(const o of L)if(o.w){links(o);o.grow=[];draw(o)}tools()};
 // what became of the puzzle you stand at. won: solved cleanly, it is gone and you walk on. solved: with a mistake, you walk on and it stays. missed: it stays. fled: you go back
 const quest=how=>{const v=meet&&sits(meet.e);if(!v)return'';if(how==='fled'){meet=null;return''}if(how==='missed'){v.m=1;return''}meet.pass=true;if(how!=='won')return'It stays on the road until you solve it without help.';
  delete S().r[c.n+':'+c.w.ways.indexOf(meet.e)];if(QUESTS[v.k]?.[0]!=='chest')return'The road is free.';const l=Object.keys(c.w.in).filter(i=>!known(i));if(!l.length)return'The chest is open.';const i=l[Math.random()*l.length|0];S().s[key(i)]=1;return`In the chest is a map. It shows a place far away in ${REGIONS[c.w.in[i]].name}.`};
 // does finishing this level open a road?
 const leads=k=>!!c&&k!==key(c.hub)&&c.trails.some(t=>(t.tree||t.or)&&key(t.a)===k&&!c.shown.has(t.b)&&!been(t.b));
 // when a game on the map changes while you look at it. A walk draws everything itself
 const redraw=()=>{if(c&&!busy&&!grip)drawAll()};
 // the place you are at and its land
 let land=4;const spotted=()=>{if(c)land=stall(here)?+here[1]:c.w.in[here]??land;return{id:here||'land',r:land}};
 return{page,quest,leads,redraw,where:spotted}}
