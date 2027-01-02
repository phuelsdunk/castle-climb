// Tests without packages: node tools/test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync,execFile} from 'node:child_process';
const root=new URL('../',import.meta.url),read=f=>fs.readFileSync(new URL(f,root));
// nothing on the map hides a floor: looked at beside everything else, because it takes a while
const floors=new Promise(ok=>execFile(process.execPath,[new URL('docs/places-look/clear.mjs',root).pathname],(e,_,err)=>ok(e&&(err||e.message))));

// app.js needs a browser, so only its syntax is checked: one name used twice stops the whole app. Through stdin, because --check lets that pass in a .js file
{const c=spawnSync(process.execPath,['--input-type=module','--check'],{input:read('app.js')});assert.equal(c.status,0,String(c.stderr))}

// every id the code asks for exists, or a page stops when it gets there
// every packed file that the map and the world ask for is there (the pictures in the list of places were missing until 15.26)
for(const f of['map.js','world.js'])for(const[,n]of String(read(f)).matchAll(/\b(?:json|unpack)\((?!f\))(.+?)[,)]/g)){const m=/^'([\w-]+)'(\+\w+(\.n)?)?$/.exec(n);assert.ok(m&&fs.existsSync(new URL('data/'+m[1]+(m[2]?0:''),root)),`${f} asks for ${n}`)}
{const js=fs.readdirSync(root).filter(f=>/\.js$/.test(f)&&!/^(stockfish|book-data|human-book)/.test(f)).map(f=>String(read(f))).join('\n'),all=read('index.html')+js;
 for(const[,id]of js.matchAll(/\$\('([\w-]+)'\)/g))assert.ok(all.includes(`id="${id}"`),`nothing has the id ${id}`)}

// a function that app.js calls is also there: the syntax check doesn't see one that was taken out while something still used it
{const web=new Set('addEventListener dispatchEvent setTimeout setInterval clearTimeout clearInterval scrollTo fetch btoa atob if for while switch catch function async return super import translate scale rotate url calc'.split(' ')),s=String(read('app.js')).replace(/\/\/ .*|'(?:\\.|[^'\\\n])*'/g,'');
 for(const[,n]of s.matchAll(/(?<![.\w$\s'-])([a-z]\w*)\(/g))if(!web.has(n)&&!(n in globalThis))assert.ok(new RegExp(`(?<![.\\w$])${n}(?!\\w|\\()|function\\*? ${n}\\(`).test(s),`app.js calls ${n}(), which isn't there`);
 for(const[line,f]of String(read('app.js')).matchAll(/^const \w+=(\w+)\(\{.*$/gm)){const file=fs.readdirSync(root).find(n=>/\.js$/.test(n)&&String(read(n)).includes(`export function ${f}(x)`)); // what a page uses of x, app.js lends it
  for(const[,n]of String(read(file)).matchAll(/(?<![.\w$])x\.(\w+)\(/g))assert.ok(new RegExp(`[{,]${n}[:,}]`).test(line),`${file} uses x.${n}(), which app.js doesn't lend`)}}

// a fake engine: the first search hangs until "stop" and answers a little later. Its answer must not count for the second one
const later=setTimeout;let n=0;
globalThis.setTimeout=(f,ms)=>later(f,ms>=15000&&ms<25000?30:ms);
globalThis.Worker=class{postMessage(c){const say=(t,ms)=>later(()=>this.onmessage({data:t}),ms);
 if(c==='uci')say('uciok',1);if(c==='stop')say('bestmove a2a3',10);if(c.startsWith('go')&&n++){say('info depth 14 multipv 1 score cp 250 pv d2d4',20);say('bestmove d2d4',25)}}};
const fish=await import('../fish.js'),[one,two]=await Promise.all([fish.ask('A',600),fish.ask('B',600)]);
assert.equal(one.best,'a2a3');assert.equal(two.best,'d2d4');assert.equal(two.cp,250);
// it comes late: until then there is no answer, but it isn't given up for good
{let slow;const W=globalThis.Worker;globalThis.setTimeout=(f,ms)=>later(f,ms===25000?5:ms);globalThis.Worker=class{constructor(){slow=this}postMessage(){}};
 const f=await import('../fish.js?late');assert.equal(await f.start(),false);slow.onmessage({data:'uciok'});assert.equal(await f.start(),true);globalThis.Worker=W}
globalThis.setTimeout=later;

// saves
const {FRESH,adopt,merge,toFix,repair}=await import('../save.js');
const old={r:1500,rd:80,peak:1500,n:50,xp:900,ok:40,lv:6,cv:1,own:2,seen:{a:1},at:1};
assert.deepEqual(adopt(null),FRESH());
assert.equal(adopt(old).xp,900);
assert.equal(adopt({...old,gs:null,games:[null],pg:[null]}).xp,900); // a damaged part doesn't take the rest with it
assert.equal(adopt({...old,game:{mv:['e2e4'],side:'w',elo:1200}}).games.length,1); // from when there was only one game
const evil='<img src=x onerror=alert(1)>';
const e=adopt({...old,games:[{id:2,sp:'no',mv:[],side:'w',elo:evil},{id:evil,sp:'no',mv:[],side:'w',elo:1}],gs:{blitz:{r:evil,n:1}},pg:[{id:1,elo:1,sp:'no',mv:'',d:evil}],game:{mv:[],side:'w',elo:evil}});
assert.ok(!JSON.stringify(e).includes('<img'));
const now=adopt({...old,at:5,seen:{a:1,b:1},ok:41}),was=adopt({...old,at:2,ok:1,peak:900,r:900,n:11,seen:{c:1}});
for(const m of[merge(now,was),merge(was,now)]){assert.equal(m.ok,41);assert.equal(m.peak,1500);assert.equal(m.r,1500);assert.deepEqual(Object.keys(m.seen).sort(),['a','b','c'])}
{const S=adopt({...old,miss:['a','b'],due:undefined}),is=(d,l)=>assert.deepEqual(toFix(S,d,d.slice(0,8)+String(+d.slice(8)+3).padStart(2,'0')).sort(),l); // missed puzzles come back once, a few days after they were solved
 repair(S,'a',true,'2027-01-04');is('2027-01-01',['b']);is('2027-01-03',['b']);is('2027-01-04',['a','b']);is('2027-01-09',['a','b']);is('2026-12-20',['a','b']);assert.deepEqual(adopt(JSON.parse(JSON.stringify(S))).due,S.due);
 const one={...structuredClone(S),seen:{a:1,b:1},at:9},two=adopt({...old,miss:['a','b'],seen:{a:1,b:1}});for(const m of[merge(one,two),merge(two,one)]){assert.deepEqual(m.miss,['b']);assert.deepEqual(m.due,S.due)}assert.deepEqual(merge(one,FRESH()).due,S.due);assert.deepEqual(merge({...one,at:1},{...FRESH(),r:900,at:9}).due,S.due);
 const q=structuredClone(S);repair(q,'a',false);assert.deepEqual([q.miss,q.due],[['b','a'],{}]);repair(S,'a',true,'2027-01-07');assert.deepEqual([S.miss,S.due,S.fixed],[['b'],{},2])}
assert.equal(merge(now,{...FRESH(),era:1,at:6}).ok,0); // erased on purpose stays erased
{const g=(id,...mv)=>({id,sp:'no',mv,side:'w',elo:1000}),l=(...m)=>({w:'w',m}),d=(...done)=>({d:'2026-12-29',ids:['x','y','z'],done}); // a progress code brings what isn't finished, whichever copy is newer
 const here=adopt({...old,at:9,games:[g(1,'e2e4'),g(2)],pg:[{...g(3),mv:''}],om:[l('e2e4')],lo:[l('e2e4')],ln:{wd2d4d7d5c2c4:1},daily:d('x')}),code=adopt({...old,at:5,games:[g(1,'e2e4','e7e5'),g(3),g(4),g(5)],om:[l('e2e4'),l('c2c4'),l('d2d4','d7d5')],lo:[l('c2c4'),l('d2d4','d7d5')],daily:d('y')});
 for(const m of[merge(here,code,[5]),merge(code,here,[5])]){assert.deepEqual(m.games.map(g=>[g.id,g.mv.length]).sort(),[[1,2],[2,0],[4,0]]);assert.deepEqual(m.om.map(l=>l.m[0]).sort(),['c2c4','e2e4']);assert.equal(m.lo.length,2);assert.deepEqual(m.daily.done,['x','y'])}
 assert.equal(merge(here,{...code,daily:{...d('x','y'),d:'2026-12-28'}},[]).daily.d,'2026-12-29');assert.equal(merge(FRESH(),FRESH(),[]).daily,null);
 assert.deepEqual(merge(here,code).games.map(g=>g.id),[1,2])} // a second open copy: what the newer one finished stays finished

assert.equal(adopt({...old,om:[null,{w:'w'},{w:'w',m:['e2e4']}]}).om.length,1); // damaged opening mistakes are left out, the good one stays

// an older castle: finished lines become climbs, and castles that stood keep standing
const {settle}=await import('../pieces.js');
const s=adopt({...old,lv:5,ln:{'we2e4c7c5g1f3d7d6':1},pl:{},gc:{}});settle(s);
assert.equal(s.lv,7);assert.equal(s.own,2);assert.deepEqual(s.gc.e2e4c7c5,[1,0]);assert.equal(Object.keys(s.ln).length,1);

// the pieces: the most played of each group first, and a save from when the player chose the blocks keeps what it had
const {pieces,castleOf}=await import('../pieces.js'),B=await import('../book.js');
const games=p=>{let id=0,n=Infinity;for(const u of p.path){const e=B.kids(id).find(e=>e.m===u);n=e.n;id=e.to}return n};
for(let k=0;k<8;k++){const l=pieces(k);l.forEach((p,i)=>i&&assert.ok(games(l[i-1])>=games(p),`${p.name} in castle ${k}`))}
const [a,b,c]=pieces(0).map(p=>p.key),t=adopt({...old,own:0,lv:6,pl:{0:{4:a,0:b}},up:{0:[a]},gc:{[a]:[3,3],[b]:[1,0],[c]:[3,3]}});
settle(t);assert.deepEqual(t.up[0],[a]);assert.deepEqual(castleOf(t,0).l.slice(0,3).map(p=>[p.built,p.got]),[[true,6],[false,1],[false,6]]);assert.deepEqual(t.pl,{0:{4:a,0:b}});

const {step}=await import('../pieces.js'),ids=s=>s.split(' ').reduce((a,m)=>[...a,step(a.at(-1),m)],[0]);
// White's climbs in one copy and Black's in the other: together it has both
const both=merge(adopt({...old,own:0,lv:7,gc:{[a]:[3,0]}}),adopt({...old,own:0,lv:7,at:2,gc:{[a]:[0,3]}}));assert.deepEqual(both.gc[a],[3,3]);
const odd=adopt({...old,gc:{[a]:5,[b]:[1,0]},up:{0:null,1:[]}});assert.deepEqual([odd.gc,odd.up],[{[b]:[1,0]},{1:[]}]); // damaged climbs are left out

// sw.js: every file of the app is stored, and the marks of the big ones are right
const {SOURCES}=await import('./pack.mjs'),sw=read('sw.js').toString(),FILES=JSON.parse(/FILES=(\[.*?\])/.exec(sw)[1].replaceAll("'",'"')),DATA=JSON.parse(/DATA=(\{.*?\})/.exec(sw)[1].replaceAll("'",'"'));
const app=fs.readdirSync(root).filter(f=>/\.(js|json|html|wasm|woff2|flac|png|webmanifest)$/.test(f)&&!['sw.js','puzzles.json'].includes(f)).concat(['land','band','art','data'].flatMap(d=>fs.readdirSync(new URL(d,root)).map(f=>d+'/'+f))).filter(f=>!SOURCES.includes(f)); // the originals of what is packed are no part of the app
assert.deepEqual([...FILES.filter(f=>f!=='./'),...Object.keys(DATA)].sort(),app.sort(),'FILES and DATA in sw.js');
for(const f in DATA)assert.equal(DATA[f],createHash('sha256').update(read(f)).digest('hex').slice(0,8),`the mark of ${f} in sw.js`);
// a big file that is still the old one is not kept, and then nothing is installed
for(const old of[false,true]){const on={},kept=[];new Function('self','caches','fetch','Request',sw)({addEventListener:(n,f)=>on[n]=f,skipWaiting(){}},{open:async()=>({addAll:async()=>{},match:async()=>{},put:async k=>{kept.push(k)}})},async f=>new Response(old&&f.startsWith('sounds.flac')?'old':read(f.split('?')[0])),function(f){return new String(f)});
 let done;on.install({waitUntil:p=>done=p});if(old)await assert.rejects(done,/sounds\.flac/);else await done;assert.equal(kept.some(k=>k.startsWith('sounds.flac')),!old)}
// weak book moves: known ones are fine, rare ones without a name go to Stockfish
const {shaky,trap}=await import('../pieces.js'),book=s=>{const l=ids(s);return[l.at(-2),B.kids(l.at(-2)).find(e=>e.to===l.at(-1))]};
for(const s of['f2f4','e2e4 c7c5 d2d4 c5d4 c2c3'])assert.ok(!shaky(...book(s))&&!trap(...book(s)),s);
assert.ok(shaky(...book('e2e4 e7e6 d1f3')));assert.ok(!shaky(...book('e2e4 e7e6 d2d3 d7d5 g1f3')));
// back in the book: a known board is found however it came up, with castling, en passant and a promotion on the way. The same pieces with other rights or the other side to move are not it
{const {Chess}=await import('../chess.js'),fen=s=>{const c=new Chess();for(const u of s.split(' '))c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:'q'});return c.fen()},id=s=>ids(s).at(-1);
 assert.equal(id('e2e4 c7c5 c2c3 a7a6 g1f3'),-1);assert.equal(B.find(fen('e2e4 c7c5 c2c3 a7a6 g1f3')),id('e2e4 c7c5 g1f3 a7a6 c2c3'));assert.equal(B.find(fen('e2e4 c7c5 g1f3 b8c6 f3g1 c6b8')),id('e2e4 c7c5'));
 assert.equal(B.find(fen('e2e4 e7e5 g1f3 b8c6 h1g1 a8b8 g1h1 b8a8')),-1);assert.equal(B.find(fen('e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6').replace(' w ',' b ')),-1);assert.equal(B.find(fen('a2a4 h7h5 a4a5 h5h4 a5a6 h4h3')),-1);
 const all=[...Array(B.N).keys()],kind=f=>all.filter(i=>f(B.pathTo(i).at(-1)||'')).slice(0,20);for(const i of[0,...kind(m=>/^(e1g1|e8c8|e1c1|e8g8)$/.test(m)),...kind(m=>/^.7.8$|^.2.1$/.test(m)),...kind(m=>/^.5.6$/.test(m)&&m[0]!==m[2]),...all.filter(i=>i%2203===7)])assert.equal(B.find(i?fen(B.pathTo(i).join(' ')):new Chess().fen()),i)}
// when is an opening finished? King safe, three pieces out, nothing being taken
const {settled}=await import('../pieces.js'),{Chess}=await import('../chess.js'),after=s=>{const c=new Chess();let m;for(const u of s.split(' '))m=c.move({from:u.slice(0,2),to:u.slice(2,4)});return[c,m]};
// the opening map: every piece has one place, on the land that was made for it. Every stop can be reached by road, none has more than four ways on, and the moves on the arrows lead there
{const D=await import('../land-data.js'),{place}=await import('../art/things3.js'),{draw}=await import('../art/draw.js'),ART=JSON.parse(read('art/places.json')),{order,growth,blocker,roads,route}=await import('../map.js'),land=n=>JSON.parse(read(`land/${n}.json`)),ps=Array.from({length:8},(_,k)=>pieces(k)).flat(),all=land('all'),seen=[];assert.equal(all.lands.length,D.LANDS.length);assert.equal(all.lanes.length,6);{const w=land(3),[X,Y]=D.LANDS[3].at;for(const l of all.lanes.slice(0,3))for(const[x,y]of l.pts)assert.ok(Math.hypot(Math.max(X-x,0,x-X-w.w),Math.max(Y-y,0,y-Y-w.h))>2000,'no ship passes the special island before it opens')}for(const l of all.lanes)for(const[p,n]of[[l.pts[0],l.a],[l.pts.at(-1),l.b]]){const w=all.lands[n];assert.ok(Math.hypot(p[0]-D.LANDS[n].at[0]-w.hub[0],p[1]-D.LANDS[n].at[1]-w.hub[1])<300)}
 // a harbour is a town on land: its ship lies in the sea, in colours the map knows
 for(const[r,g]of D.LANDS.entries()){assert.doesNotMatch(ART[g.hub][3],/\^a|ship@|pier@/,g.name);assert.ok(read('world.js').includes(`ship${r}:[`),`ship${r}`)}
 for(const[r,g]of D.LANDS.entries()){const w=land(r),ids=Object.keys(w.at),hub=String(g.hub),to=new Set([hub]),n={};assert.equal(w.seed,g.seed,g.name+': run node docs/opening-map/terrain.mjs');
  for(const[i,key]of Object.entries(w.key)){assert.equal(+i>=0?ps[i].key:i,key);const own=D.TRICKS[i]||D.GAMES[i];assert.ok(D.PLACES[i]&&(ART[i]||'tg'.includes(i[0])),`place ${i}`);if(own)assert.equal(w.in[i],own.r);else if(r<3)seen.push(+i)}assert.deepEqual(all.lands[r].in,Object.fromEntries(Object.entries(w.key).map(([i,k])=>[k,w.in[i]])));for(const q of new Set(Object.values(w.in)))assert.ok(D.REGIONS[q].on===r&&w.in[D.REGIONS[q].hub]===q);if(r===3){assert.deepEqual(ids.filter(i=>i[0]!=='J').sort(),['champ',...Object.keys(D.ISLE)].sort());assert.ok(w.ways.every(e=>e.f)&&Object.keys(D.ISLE).every(i=>ART[i]));continue}
  for(const e of w.ways){assert.ok(w.at[e.a]&&w.at[e.b]);n[e.a]=(n[e.a]||0)+1;n[e.b]=(n[e.b]||0)+1}for(const i of to)for(const e of w.ways)if(e.a===i||e.b===i)to.add(e.a===i?e.b:e.a);
  assert.equal(to.size,ids.length,g.name);assert.ok(Math.max(...Object.values(n))<5,g.name);
  for(const l of w.links){for(let i=1;i<l.r.length;i++)assert.ok(w.ways.some(e=>[e.a,e.b].includes(l.r[i])&&[e.a,e.b].includes(l.r[i-1])));assert.ok(l.w.length);assert.deepEqual(ps[l.b].path.slice(0,ps[l.a].path.length),ps[l.a].path)}
  // all places for games stand on the roads, none of the special ones
  assert.deepEqual(ids.filter(i=>'SG'.includes(i[0])).sort(),Object.keys(D.GAMES).filter(i=>D.REGIONS[D.GAMES[i].r].on===r).sort());for(const e of w.ways)if(e.s)assert.equal(n[e.b],1,e.b);
  assert.deepEqual(ids.filter(i=>i[0]==='T').sort(),Object.keys(D.TRICKS).filter(i=>D.REGIONS[D.TRICKS[i].r].on===r).sort());
  // finishing what is open opens everything in the end, and there is a way back from every stop to the harbour
  const{trails:T,home}=order(w),grows=skip=>{const on=new Set([hub]);for(let k=0;k<on.size;){k=on.size;for(const t of T)if((t.tree||t.or)&&on.has(t.a)&&!skip(t.b)&&(!t.x||t.x.some(i=>on.has(i)))&&(t.p||[]).every(i=>on.has(i)))on.add(t.b)}return on};
  assert.equal(grows(()=>false).size,Object.keys(w.key).length,g.name);
  // no sneaking past: you walk anywhere the roads go, through tunnels too, and pass about half of the places. Whatever you get to was opened by a place you passed, or lies beside a tunnel you came out of
  for(let k=0;k<3;k++){const o={w,hub,...order(w)},won=new Set(),been=new Set([hub]),fair=new Set([hub]),lvl=i=>i in w.key;
   for(;;){const q=roads(o,i=>won.has(i),i=>been.has(i));for(const t of T)if((t.tree||t.or)&&won.has(t.a)&&(!t.x||t.x.some(i=>won.has(i))))fair.add(t.b);else if(t.tree&&won.has(t.b))fair.add(t.a);
    for(const i of[...q.reach,...q.shown])assert.ok(!lvl(i)||fair.has(i),`${g.name}: ${i} is open too soon`);for(const i of been)assert.ok(q.reach.has(i),`${i} is cut off`);
    // from anywhere you got to, a tap on the harbour finds the way, through used tunnels if it must
    {const r=[...q.reach],s=r[Math.random()*r.length|0];assert.ok(route(s,hub,i=>w.ways.flatMap((e,n)=>q.on.has(n)&&(e.a===i||e.b===i)?[[e.a===i?e.b:e.a,e]]:[]),i=>been.has(i)&&all.doors[i]?.to in w.at?all.doors[i].to:undefined),`${g.name}: no way back from ${s}`)}
    const l=[...q.reach].filter(i=>i[0]!=='J'&&!been.has(i)||lvl(i)&&!won.has(i));if(!l.length)break;const i=l[Math.random()*l.length|0];been.add(i);if(lvl(i)){if(Math.random()<.5)won.add(i)}else{const{to}=all.doors[i];if(to in w.at){been.add(to);fair.add(w.ways[home[to]].a)}}}}
  // whoever comes out of a tunnel or gate and passes the place beside it gets a road to another level, also where the road ends
  for(const e of w.ways)if(e.s){const q=roads({w,hub,...order(w)},i=>i===e.a,i=>i===e.b);assert.ok(T.some(t=>[t.a,t.b].includes(e.a)&&t.w.every(n=>q.on.has(n))),`${e.a} is a dead end`)}
  // a place from an older save that no road reaches keeps its way to the harbour
  for(const i in w.key)assert.ok(roads({w,hub,...order(w)},()=>false,j=>j===i).reach.has(i),i);
  // roads to two new places don't run side by side: they are one road and fork later
  {const go=(p,d)=>{let l=0,i=1;for(;i<24&&l<d;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return p[i-1]},side=[];w.ways.forEach((e,i)=>w.ways.slice(0,i).forEach(q=>{if(e.a===q.a&&!e.s&&!q.s&&[90,130,170].every(d=>{const u=go(e.pts,d),v=go(q.pts,d);return Math.hypot(u[0]-v[0],u[1]-v[1])<60}))side.push(e.a+'>'+e.b+' '+q.b)}));assert.deepEqual(side,[],g.name)}
  // every place blocks, as in Mario: what has only one way in opens behind the place before it, never sooner, and that goes for openings, puzzle places and games
  for(const has of[i=>+i>=0,i=>i in D.TRICKS,i=>i in D.GAMES]){const t=T.find(t=>t.tree&&!t.x&&t.a!==hub&&has(t.a)&&!T.some(q=>q!==t&&(q.tree||q.or)&&q.b===t.b));assert.ok(t,g.name);assert.ok(!grows(i=>i===t.a).has(t.b));assert.equal(blocker(T,t.b,i=>i===t.a),t.a)}
  for(const t of T)if(t.tree)assert.ok(t.w.slice(1).every(k=>w.ways[k].a[0]==='J'),'nothing but crossings on a road');
  for(const i of ids){let j=i,k=0;while(j!==hub&&k++<99)j=w.ways[home[j]].a;assert.equal(j,hub,i)}
  // where you begin there is more than one way on, a game among them, and no puzzle place that isn't easy
  {const l=T.filter(t=>t.tree&&t.a===hub&&!t.x).map(t=>t.b);assert.ok(l.length>2&&l.some(i=>D.GAMES[i])&&l.every(i=>!(D.TRICKS[i]?.lv>0)),g.name)}
  {const t=T.find(t=>t.tree&&t.a===hub&&T.some(q=>q.tree&&q.a===t.b&&!q.x)),deep=T.find(q=>q.tree&&q.a===t.b&&!q.x).b;assert.equal(blocker(T,deep,i=>i===t.b),t.b);assert.equal(blocker(T,deep,()=>false),undefined)}
  for(const i of ids.filter(i=>'tg'.includes(i[0]))){const d=all.doors[i];assert.ok(d.n===r&&D.REGIONS[d.r].on===r&&all.doors[d.to].to===i&&w.ways.some(e=>e.s&&e.b===i&&+e.a>=0),i);if(i[0]==='t')assert.equal(all.doors[d.to].n,r)}
 }
 // a road before a tunnel, a tunnel only when used, and the roads come in parts
 {const R={a:['b','t1'],b:['a'],t1:['a'],t2:['z'],z:['t2']},go=(to,used)=>route('a',to,i=>R[i].map(j=>[j,i+j]),i=>used?{t1:'t2',t2:'t1'}[i]:undefined);assert.deepEqual(go('b',true),[['ab']]);assert.deepEqual(go('z',true),[['at1'],['t2z']]);assert.equal(go('z',false),undefined);assert.deepEqual(go('a',true),[[]])}
 {const n=[...Object.values(D.PLACES).map(p=>p[1]),...Object.values(D.ISLE),...D.REGIONS.flatMap(r=>[r.name,...r.lore])];for(const p of JSON.parse(read('docs/opening-map/network.json')).places)assert.ok(!p.land||D.REGIONS.some(r=>r.name===p.land),p.land);assert.equal(new Set(n).size,n.length,'every place, land and countryside has a name of its own')}
 assert.deepEqual(seen.sort((a,b)=>a-b),ps.map((_,i)=>i));
 // every place has a drawing of its own and a model without a broken corner, and both stand on the same line
 {const l=Object.entries(ART);assert.equal(l.length,374);assert.equal(new Set(l.map(e=>e[1][3])).size,374);for(const[k,[s,w,d,line]]of l){assert.ok(s>0&&s<=.68&&w>0&&d>0,k);for(const m of['colour','sketch'])assert.doesNotMatch(draw(k,line,m),/NaN|undefined|null/,k);const p=place(k,line).p;assert.ok(p.length>300&&!p.some(v=>!Number.isFinite(v)),k)}}
 {const n={},f=[...new Set(Object.values(D.TRICKS).map(t=>t.name))];assert.equal(f.length,108);for(const t of Object.values(D.TRICKS))n[t.t+'-'+t.lv]=(n[t.t+'-'+t.lv]||0)+1;assert.deepEqual(new Set(Object.values(n)),new Set([3]));assert.equal(Object.keys(n).length,36)} // every theme in every land, each difficulty of it in three
 const m=(at,b,o)=>adopt({...old,at:o,mp:{at,b,k:at==='x'?{T4b:{n:3},T43:{n:1,m:"x"},T40:{n:0,d:'2026-01-01'},no:{n:1},T41:{n:'<b>'}}:{T4b:{n:4},T40:{n:4},T42:{n:1}},s:{},c:{[at]:'w'},t:{[at]:2},n:{[at]:1},r:{[(at==='x'?'0:1':'0:2')]:{t:1,k:1},bad:{t:1},'0:8':{t:1,k:0},'0:9':{t:'<b>',k:1}},d:at,p:at==='x'?'0:S41':'0:<b>',w:at==='x'?{S43:1,S49:2}:{S43:3,S41:'<b>'}}}),j=merge(m('x',{x:1},9),m('y',{y:1},3));assert.deepEqual(j.mp,{at:'x',b:{x:1,y:1},s:{},c:{x:'w',y:'w'},t:{x:2,y:2},n:{x:1,y:1},p:'0:S41',v:0,w:{S43:3},k:{T4b:{n:4},T40:{n:0,d:'2026-01-01'},T42:{n:1}}});assert.equal(m('y',{},1).mp.p,'');
 // new roads grow away from the level just finished, step by step, also when it is their end b or behind old roads
 {const w=[['h','a'],['a','n'],['n','b'],['c','n'],['b','d']].map(([a,b])=>({a,b})),g=(grow,from)=>growth(w,{on:new Set([0,1,2,3,4]),grow},from).map(l=>l.map(q=>q.n+(q.back?'<':'>')).join(' '));
  assert.deepEqual(g([1,2,3],'a'),['1>','2> 3<']);assert.deepEqual(g([1,2],'b'),['2<','1<']);assert.deepEqual(g([2,3],'a'),['2> 3<']);assert.deepEqual(g([4],'b'),['4>']);assert.deepEqual(g([3],'x'),['3>'])}
assert.deepEqual(adopt(old).mp,FRESH().mp);assert.deepEqual(adopt({...old,mp:{at:3,b:[1]}}).mp,FRESH().mp);for(const v of[3,4])assert.equal(adopt({...old,mp:{v}}).mp.v,v);{const ev={id:5,e:4,sp:'b3',l:1200,me:1200,g:[1]};assert.deepEqual(Object.keys(adopt({...old,ev:{S45:ev,cup:ev,fix:ev,G1a:{...ev,e:12}}}).ev),['S45','cup'])}}
// the sounds: every recording lies inside the file, every kind of move has its sound, heavy pieces are deeper, and the hand counts
{const {notes,force,touch,BOARDS}=await import('../sound.js'),end=read('sounds.flac').readUInt32BE(22)/22050 /* how many samples the file says it has */,mv=(fen,u)=>new Chess(fen).move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}),
  one=(p,o)=>notes({piece:p},o)[0],check=l=>{for(const n of l){assert.ok(n.l.length&&n.l.every(([a,b])=>a>=0&&b>0&&a+b<=end));assert.ok([n.t,n.v,n.r,n.cut,n.s].every(v=>v>=0)&&n.v>0&&n.v<1.5&&n.s<=1)}return l};
 for(const board in BOARDS)for(const left of[0,5,60,180,600,Infinity,undefined])for(const f of[-1,0,1])for(const piece of'pnbrqk')for(const captured of[undefined,...'pnbrq'])check(notes({piece,captured,san:'x+'},{f,left,board}));
 const len=left=>one('n',{left}).s;assert.ok(len(0)===.5&&len(20)===.5&&len(180)>.7&&len(180)<.8&&len(400)>len(180)&&len(600)===1&&len(3600)===1&&len()===1);assert.equal(notes({piece:'n'},{left:Infinity}).length,2); // it follows the clock
 const gap=(fen,u)=>{const l=check(notes(mv(fen,u)));assert.equal(l.length,2,u);return l[1].t},c='r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';assert.ok(gap(c,'e1c1')>gap(c,'e1g1'));
 assert.ok(gap('k7/8/8/3pP3/8/8/8/K7 w - d6 0 1','e5d6')>.1);gap('8/P7/8/8/8/8/k7/7K w - - 0 1','a7a8n');gap('7k/8/8/8/8/8/8/R6K w - - 0 1','a1a8'); // en passant, a new piece, check
 assert.ok(one('p').r>one('r').r&&one('r').r>one('k').r);assert.ok(one('n',{f:1}).v>one('n',{f:-1}).v);assert.ok(notes({piece:'q',captured:'p'})[0].r>notes({piece:'p',captured:'q'})[0].r);
 const go=v=>force(Array.from({length:10},(_,i)=>[i*16,i*.016*v,0]),150);assert.ok(go(1)===-1&&Math.abs(go(6))<.05&&go(40)===1&&force([],0)<0);for(let i=0;i<50;i++)assert.ok(Math.abs(touch(3,99))<=1)}
// the board, in a page made of empty elements: taps and drags become moves, a locked board gives none, a pawn at the end asks first, and both rows show the right captures
{const el=()=>{const c=new Set(),on={},q={};return{on,c,style:{},dataset:{},kids:[],children:[],append(e){this.kids.push(e)},remove(){},setAttribute(k,v){this[k]=v},setPointerCapture(){},
   classList:{add:(...l)=>l.forEach(k=>c.add(k)),remove:(...l)=>l.forEach(k=>c.delete(k)),toggle:(k,v)=>v?c.add(k):c.delete(k)},addEventListener:(k,f)=>on[k]=f,getBoundingClientRect:()=>({left:0,top:0,width:80,height:80}),
   querySelector:s=>q[s]??=el(),get firstChild(){return q.first??=el()},get lastChild(){return q.last??=el()}}},ids={},$=i=>ids[i]??=el();
 globalThis.document={createElement:el};const {board}=await import('../board.js'),b=board({$,piece:()=>'<svg></svg>'}),moves=[],sq=$('sq'),onMove=u=>moves.push(u);
 const at=(s,flip)=>{const x='abcdefgh'.indexOf(s[0]),y=8-s[1];return{clientX:(flip?7-x:x)*10+5,clientY:(flip?7-y:y)*10+5,pointerId:1,type:'pointerup',preventDefault(){}}};
 const drag=(f,t,flip)=>{sq.on.pointerdown(at(f,flip));sq.on.pointermove(at(t,flip));sq.on.pointerup(at(t,flip))},tap=s=>{sq.on.pointerdown(at(s));sq.on.pointerup(at(s))};
 const c=new Chess();b.open({ch:c,side:'w',onMove});drag('e2','e4');assert.deepEqual(moves,[]);b.lock(false);drag('e2','e5');drag('e7','e5');assert.deepEqual(moves,[]);drag('e2','e4');tap('d2');tap('d4');assert.deepEqual(moves,['e2e4','d2d4']);
 b.flip();drag('g1','f3',true);assert.equal(moves.pop(),'g1f3');
 b.open({ch:new Chess('7k/P7/8/8/8/8/8/K7 w - - 0 1'),side:'w',onMove});b.lock(false);$('promo').kids=[];drag('a7','a8');assert.equal($('promo').hidden,false);assert.equal(moves.length,2);$('promo').kids[1].onclick();assert.equal(moves.pop(),'a7a8n');
 const [d]=after('e2e4 d7d5 e4d5');b.open({ch:d,side:'b',onMove,slot:'clock'});assert.match($('tz').querySelector('.tw').innerHTML,/^$/);assert.match($('ta').querySelector('.tw').innerHTML,/Captured: 1 pawn, 1 ahead/);
 b.slot({them:'1:00',you:'0:09',active:'you',low:true});const k=$('tz').querySelector('.ck');assert.equal(k['aria-label'],'Black has 0:09 left');assert.ok(k.c.has('on')&&k.c.has('lo'));delete globalThis.document}
const calm='e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 e1g1 g8f6 b1c3',is=(s,me)=>{const[c,m]=after(s);return settled(c,me,m)};
assert.ok(is(calm,'w'));assert.ok(!is(calm,'b'));assert.ok(is(calm+' e8g8','b'));assert.ok(!is(calm.slice(0,-5),'w'));assert.ok(!is(calm+' c5f2','w'));
// the book only grows: finished lines depend on what is there. A move that is rare in its position is in it too
assert.ok(B.N>=224443&&B.N<64**3);assert.ok(ids('e2e4 e7e6 d2d3 d7d5 g1f3').at(-1)>0);
// why a move was worse: pawns spoilt a few moves later, and what a trade cost. Lines from Stockfish
const {explain}=await import('../explain.js'),why=(fen,u,good,bad,was,now)=>explain(Chess,fen,u,{cp:was,mate:0,pv:good.split(' ')},{cp:now,mate:0,pv:bad.split(' ')}).text;
assert.equal(why('r2qkb1r/ppp2ppp/2n1bn2/3pp3/2P5/3P1NP1/PP2PPBP/RNBQ1RK1 b kq - 0 6','e5e4','d5c4 d1a4 f8d6 d3c4 e8g8 b1c3 h7h6 f1d1 d8e8 c3d5 f6d7 c1e3','f3g5 d5c4 g5e6 f7e6 d3c4 f8c5 b1c3 d8d1 f1d1 e4e3 c1e3 c5e3',16,120),'Soon their knight takes your bishop on e6. You take back and get two weak pawns on the e-file.');
assert.equal(why('rnbqkb1r/ppp2ppp/5n2/3p2B1/3P4/2N5/PP2PPPP/R2QKBNR b KQkq - 1 5','h7h6','f8e7 e2e3 e8g8 f1d3 f8e8 g1e2 c7c6 e1g1 b8d7 h2h3 d7f8 f1e1 f6h5','g5f6 g7f6 e2e3 h6h5 g1e2 h5h4 e2f4 c7c6 f1d3 f8d6 e1g1 h8h6 f4h5',-30,112),'Their bishop takes your knight on f6, and you take back. Now you have two weak pawns on the f-file.');
// lost time, a piece not taken back, and the best answer when there is no reason
assert.equal(why('r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3','h8g8','f6e4 e1g1 e4f6 f3e5 d7d5 c4b5','d2d3 g8h8 e1g1 f8e7 f1e1 d7d6',10,90),'Your rook soon goes back to h8, so you lose time.');
assert.equal(why('r3kbnr/pp2pp1p/1qB3p1/3pP3/3P2b1/5N2/PP3PPP/RNBQK2R b KQkq - 0 8','g4d7','b7c6 b1d2 b6b5 d2b3 e7e6 c1d2 f8h6 a2a4','c6d5 f8h6 b1c3 a8c8 d5b3 c8c3 b2c3 h6c1 a1c1',-53,711),"You don't take their bishop on c6, so you stay behind in pieces.");
assert.equal(why('r1bq1rk1/pp1nbppp/2p1pn2/3p4/2PP1B2/2N1PN2/PP2BPPP/R2Q1RK1 b - - 6 8','g7g6','f6h5 a1c1 h5f4 e3f4 d5c4 e2c4 d8c7 g2g3 d7f6 f1e1','c4c5 f6h5 f4h6 h5g7 e3e4 d5e4 c3e4 f8e8 e2c4 d7f6',-28,113),'They have a good answer: pawn to c5, then bishop to h6.');
// taken first, chased, a pawn short, the pair in the centre, a pawn to attack
assert.equal(why('rnbqkbnr/ppp1pppp/8/3p4/4P3/3B4/PPPP1PPP/RNBQK1NR b KQkq - 1 2','g7g5','d5e4 d3e4 e7e5 d1f3 c7c6 g1e2 g8f6 b1c3 f8e7 d2d3 b8a6 e1g1','e4d5 d8d5 b1c3 d5d6 d3c4 c8e6 c3b5 d6d7 c4e6 d7e6 d1e2 e6e2 e1e2',22,62),"Their pawn takes your pawn on d5. You could have taken first, on e4.");
assert.equal(why('r1bq1rk1/pppp1pp1/2n2n1p/2b1p3/2B1P1P1/2NP1N1P/PPP2P2/R1BQK2R b KQ - 0 7','g8h7','b7b5 c4b3 a7a5 g4g5 a5a4 g5f6 d8f6 b3d5 c6d4 d5a8 d4f3 e1e2','g4g5 f6h5 g5h6 g7g6 f3g5 h7h8 h1g1 d8f6 c1e3 c5b4 d1f3 f6f3 g5f3',-31,193),"It was time to chase their bishop away from c4.");
assert.equal(why('rnbqkb1r/ppppp3/5npp/5p2/3P1B1P/2N1P3/PPP2PP1/R2QKBNR b KQkq - 1 5','f6e4','d7d6 d1f3 f8g7 f3g3 e8f7 e1c1 e7e6 g1h3 b8c6 f2f3 a7a6 g3e1','c3e4 f5e4 d1g4 h8g8 g4g3 d7d6 f1c4 e7e6 f2f3 d8e7 f3e4 b8c6 g1f3',-87,230),"Their knight takes your knight on e4, and you take back. In the end you're a pawn short.");
assert.equal(why('r1bqkb1r/pp2np1p/2n1p1p1/2pp4/4P3/3P1NP1/PPP1QPBP/RNB2RK1 b kq - 1 7','d5d4','f8g7 c2c3 e8g8 e4e5 h7h6 h2h4 f7f6 e5f6 f8f6 b1a3 f6f7 c1f4','e4e5 f8g7 f1e1 e8g8 h2h4 h7h6 b1d2 b7b6 d2e4 e7d5 a2a3 c8b7 h4h5',6,86),"You give up your strong pair of pawns in the centre.");
assert.equal(why('rnbq1rk1/ppp1bppp/4pn2/3p4/2PP4/5NP1/PPQ1PPBP/RNB1K2R b KQ - 4 6','g8h8','c7c5 d4c5 d8a5 b1c3 d5c4 e1g1 a5c5 c3e4 f6e4 c2e4 b8c6 c1e3','e1g1 a7a5 f1d1 b8c6 a2a3 f6e4 b1c3 e4c3 b2c3 a5a4 c4d5 e6d5 c3c4',-5,75),"It was time to attack their pawn on d4.");
assert.equal(explain(Chess,'rnbq1rk1/pp2bppp/4pn2/2pP4/3P4/5NP1/PP2PPBP/RNBQ1RK1 b - - 0 7','d8e8',{cp:-29,mate:0,pv:'e6d5 d4c5 e7c5 b1c3 b8c6 c3a4 c5e7 c1e3 c8g4 f3d4 d8d7 d4c6'.split(' ')},{cp:276,mate:0,pv:'d5e6 f7e6 c1g5 b8c6 b1c3 c5d4 f3d4 c8d7 d4c6 d7c6 d1b3 e7c5 g2c6'.split(' ')},{past:'c2c4 e7e6 g1f3 d7d5 g2g3 g8f6 f1g2 f8e7 e1g1 e8g8 d2d4 c7c5 c4d5'.split(' ')}).text,"They just took your pawn on d5, and you didn't take back.");
// your own mistake with the other good moves known: a pawn that is gone for good, one you could have won, and what all good moves had in common
const also=(fen,u,good,bad,was,now,more)=>explain(Chess,fen,u,{cp:was,mate:0,pv:good.split(' ')},{cp:now,mate:0,pv:bad.split(' ')},{bad:true,good:more.map(([u,cp])=>({u,cp}))}).text;
assert.equal(also('rnbqkb1r/ppp2ppp/3p1n2/4p3/2B1PP2/2N5/PPPP2PP/R1BQK1NR b KQkq - 1 4','c8d7','f6e4 g1f3 e4c3 d2c3 e5f4 c1f4 f8e7 d1d2','g1f3 b8c6 f3g5 d7g4 c4f7 e8d7 g5f3 d8e7 f7b3 e5f4 d2d4 f6e4',26,73,[['f6e4',52],['b8c6',-22],['c7c6',-29],['f8e7',-35]]),"A few moves later, their bishop takes your pawn on f7, and you don't get it back.");
assert.equal(also('rnbqkb1r/pp3ppp/4pn2/2pP4/3P4/2N2N2/PP2PPPP/R1BQKB1R b KQkq - 0 5','d8c7','c5d4 d1d4 e6d5 c1g5 f8e7 e2e3 b8c6 d4a4 e8g8 f1e2 h7h6 g5h4','d5e6 f7e6 e2e3 f8e7 f1e2 e8g8 e1g1 c8d7 d4c5 c7c5 d1b3 b8c6',-7,270,[['c5d4',-23],['f6d5',-26],['e6d5',-37],['f8e7',-133]]),"You could have won their pawn on d5 with your pawn.");
assert.equal(also('r1b1k2r/1pqnbpp1/p2ppB1p/8/3NPPP1/2N5/PPP1Q2P/2KR1B1R b kq - 0 11','d7f6','e7f6 h2h4 b7b5 h1h3 c8b7 g4g5 f6d4 d1d4 e8c8','h2h4 c8d7 h1h3 e8c8 g4g5 h6g5 f4g5 f6h5',-8,86,[['e7f6',-12],['d7f6',-69],['g7f6',-109],['e7f8',-533]]),"Their pawn goes to h4. It was time to guard that square.");
assert.equal(also('r1bqk2r/ppp2ppp/2n2n2/2bpP3/2Bp4/2P2N2/PP3PPP/RNBQK2R w KQkq d6 0 7','b2b4','c4b5 f6e4 c3d4 c5b6 b1c3 e8g8 e1g1 c8g4 c3e2 g4f3 g2f3 e4g5','f6e4 c4b5 c5b6 f3d4 e8g8 b5c6 b7c6 e1g1 a7a5 a2a4 a5b4 c3b4',-8,113,[['c4e2',8],['c4b5',5],['c4b3',-26],['c4d3',-48]]),"Your bishop on c4 is under attack, and it was time to move it.");
// never blamed: a doubled pawn that the better move brings too, a side pawn that lets the bishop out
assert.doesNotMatch(why('r1bqk2r/ppp1b1p1/2n1p3/3p1p1p/2PPN3/4PNP1/PP3PBP/R1BQ1RK1 b kq - 0 9','f5e4','d5e4 f3e1 h5h4 f2f3 e4f3 e1f3 h4g3 b2b4 g3h2 g1h1 e7f6 d1b3','f3d2 h5h4 f2f3 e4f3 d1f3 e7f6 g3g4 h4h3 g2h3 d8d6 g4g5 f6g5',49,58),/two of your pawns/);
assert.doesNotMatch(why('rnbqk2r/pp2bppp/4p3/3n4/3N4/5N2/PPP2PPP/R1BQKB1R w KQkq - 2 8','b2b3','f1e2 a7a6 e1g1 d8c7 f1e1 e8g8 e2d3 c8d7 f3e5 e7f6 d4f3 b8c6','e8g8 f1c4 e7f6 c1b2 d5b6 c4e2 e6e5 d4b5 b8c6 c2c4 c8f5 c4c5',22,39),/doesn't help your pieces/);
// the person you play: one seed is always the same person, others differ, usual openings stay usual over many people, and nothing breaks at the lowest and highest ratings
const {person}=await import('../human-style.js'),{FEATS,chances}=await import('../human.js'),usual={e2e4:600,d2d4:300,g1f3:100},x=FEATS.map((_,i)=>i%3/2);
for(const r of[400,1400,2900]){const p=person(7,r),t=p.taste(usual,0);assert.deepEqual(t,person(7,r).taste(usual,0));assert.notEqual(p.lean(x),person(8,r).lean(x));
 const l=Array.from({length:4000},(_,i)=>person(i,r)),m=l.reduce((a,q)=>a+q.taste(usual,0).e2e4,0)/4000;assert.ok(Math.abs(m-600)<25,`e4 ${m}`);assert.ok(l.every(q=>q.pace>.4&&q.pace<2.5&&Number.isFinite(q.lean(x))&&Math.abs(q.elo-r)<80))}
{const D=await import('../land-data.js'),B=await import('../book.js');for(const[i,{likes}]of Object.entries(D.GAMES)){assert.ok(Math.abs(likes.reduce((s,l)=>s+l[1],0)-1)<.03,i);for(const[k]of likes){let id=0;for(const m of k.match(/[a-h]\d[a-h]\d/g)||[]){id=B.kids(id).find(e=>e.m===m)?.to;assert.ok(id,i+' '+k)}}}
 // who lives in Sicily answers the king's pawn with it, and plays like anybody else against another first move
 const c={c7c5:200,e7e5:500,e7e6:300},l=Array.from({length:300},(_,i)=>person(i,1400,[['e2e4c7c5',1]]));assert.ok(l.every(p=>p.taste(c,1,['e2e4']).c7c5>=900));for(const[i,p]of l.entries())assert.deepEqual(p.taste(c,1,['d2d4']),person(i,1400).taste(c,1));
 const two=l.map((_,i)=>person(i,1400,[['e2e4c7c5',.25],['e2e4e7e5',.75]]).taste(c,1,['e2e4'])).filter(o=>o.e7e5>=900).length/300;assert.ok(Math.abs(two-.75)<.12,`${two}`)}
assert.deepEqual(person(7,1400).taste({},0),{});assert.ok(chances([{u:'a',x},{u:'b',x:x.map(v=>-v)}],1400,FEATS.map(()=>[.1,0,0]),1e9,person(7,1400)).every(o=>o.p>=0&&o.p<=1));
// reading somebody's habits from their moves finds those of a known person again, few moves keep them close to average, and none say nothing
{const {learn,read,blank,dice}=await import('../human-style.js'),W=FEATS.map(()=>[0,0,0]),K=['castle','capture','check','fled','forward','knight','bishop','rook','queen_move','pawn'],cor=(a,b)=>{const m=l=>l.reduce((s,v)=>s+v,0)/l.length,A=m(a),B=m(b),c=(x,X,y,Y)=>x.reduce((s,v,i)=>s+(v-X)*(y[i]-Y),0);return c(a,A,b,B)/Math.sqrt(c(a,A,a,A)*c(b,B,b,B))},T=[],few=[],many=[];
 for(let who=1;who<7;who++){const p=person(who,1200),r=dice(who,'test'),q=blank();for(let n=1;n<=1500;n++){const l=Array.from({length:12},()=>({u:'',x:FEATS.map(()=>r()<.2?1:0)})),c=chances(l,1200,W).map(o=>o.p),w=l.map((o,i)=>c[i]*Math.exp(p.lean(o.x)));let g=r()*w.reduce((a,v)=>a+v,0),j=0;while(j<11&&(g-=w[j])>0)j++;learn(q,l,c,j);if(n===60)few.push(...K.map(read(q,1200)))}
  many.push(...K.map(read(q,1200)));T.push(...K.map(k=>p.habit(k)))}
 const size=l=>l.reduce((s,v)=>s+v*v,0);assert.ok(cor(many,T)>.8,`habits read back: ${cor(many,T)}`);assert.ok(size(few)<size(many));assert.ok(K.map(read(blank(),1200)).every(v=>v===0));
 const my={n:12,t:5,e:14400,...blank()};assert.deepEqual(adopt({...FRESH(),my}).my,my);assert.equal(adopt({...FRESH(),my:{...my,H:[1]}}).my,null);assert.equal(adopt({r:1}).my,null);assert.equal(merge({...FRESH(),my},{...FRESH(),at:9}).my.n,12)}
// your title: the strongest habit stays until another is clearly ahead
{const {title}=await import('../bots.js');
 assert.equal(title({fled:1,pawn:1.2},undefined,'fled').a,'fled');assert.equal(title({fled:1,pawn:1.4},undefined,'fled').a,'pawn');assert.equal(title({fled:.1,pawn:.35},undefined,'fled').a,'pawn');assert.equal(title({fled:1,pawn:1.2}).a,'pawn')}
// friends: the answers are as often yes as they should be and stay the same, a friend always plays, keeps the name while the rating moves, and is never lost when two copies join
{const {friend,score,plays,likes,befriend,leave,played,excuse,shy}=await import('../friends.js'),{bot}=await import('../bots.js'),pg=(who,s,id=1)=>({id,who,elo:1200,sp:'b3',mv:'e2e4',s,t:id,d:0}),share=(f,n=4000)=>Array.from({length:n},(_,i)=>f(i*7919)).filter(Boolean).length/n;
 const near=(v,w)=>assert.ok(Math.abs(v-w)<.03,`${v} instead of ${w}`),S={...FRESH(),pg:[pg(7,1),pg(7,.5,2),pg(7,0,3),pg(8,0,4)]};
 near(share(w=>plays(FRESH(),w,'a')),.75);near(share(w=>likes({pg:[pg(w,1)]},w)),.5);near(share(w=>likes({pg:[1,2,3].map(i=>pg(w,1,i))},w)),.8);assert.equal(plays(S,7,'a'),plays(S,7,'a'));assert.ok(excuse(S,7,'a')&&shy(S,7));
 assert.deepEqual(score(S,7),[1,1,1]);befriend(S,pg(7,1));assert.ok(friend(S,7)&&!friend(S,8));assert.equal(share(d=>plays(S,7,d),99),1);
 played(S,7,1,9,'blitz',10);played(S,8,1,9,'blitz',10);assert.deepEqual(S.fr[7].g.at(-1),[9,'blitz',-10]);assert.equal(S.fr[7].g.length,4);{const o={...FRESH(),pg:[pg(5,1)],fr:{5:{by:[1200,1,1,'blitz'],r:[1,0,0],t:1}}};played(o,5,1,9,'blitz',3);assert.equal(o.fr[5].g.length,2)}assert.deepEqual(score(S,7),[2,1,1]);assert.equal(S.fr[8],undefined);
 for(let w=0;w<300;w++)assert.equal(bot(w,1900,false,[1200,1]).full,bot(w,1200,true).full);
 const old=structuredClone(S);S.at=9;S.fr[7].t++;leave(S,7);S.fr[7].t=old.fr[7].t+5;assert.equal(friend(S,7),null);assert.equal(merge(old,S).fr[7].off,1);assert.equal(merge(S,old).fr[7].off,1);befriend(S,pg(7,1));assert.equal(S.fr[7].g.length,4);assert.deepEqual(S.fr[7].r,[2,1,1]);
 assert.ok(merge({...FRESH(),fr:S.fr},{...FRESH(),at:9,fr:{8:{e:900,by:[900,0],r:[0,0,1],t:1}}}).fr[7]);assert.deepEqual(Object.keys(adopt({...S,fr:{...S.fr,x:{e:1},9:{e:'a',by:[1,1],r:[0,0,0],t:1},10:null}}).fr),['7']);assert.deepEqual(adopt({r:1}).fr,{})}
// their lives: the rating you see when you meet, the same past every day, yours against them moves it, and nothing breaks at the ends
{const {life,born,young,drift,RATINGS}=await import('../life.js'),{lives,befriend}=await import('../friends.js'),day=864e5,t0=Date.UTC(2026,5,1,12),by=[1200,1,t0,'blitz'],a=life(7,by,[],t0),b=life(7,by,[],t0+90*day),avg=l=>l.reduce((s,v)=>s+v,0)/l.length;
 for(const k of RATINGS){assert.deepEqual(b.line[k].slice(0,a.line[k].length),a.line[k]);assert.equal(life(9,[1300,0,t0,k],[],t0).now[k],1300)}
 const w=life(7,by,[[t0+5*day,'blitz',-20]],t0+90*day);assert.deepEqual(w.line.blitz.slice(0,a.line.blitz.length+4),b.line.blitz.slice(0,a.line.blitz.length+4));assert.equal(life(7,by,[[t0+90*day,'blitz',-20]],t0+90*day).now.blitz,b.now.blitz-20);assert.equal(b.age-a.age<=1,true);
 for(const e of[400,1400,2900])for(let i=0;i<150;i++){const l=life(i*7919,[e,i%2,t0,RATINGS[i%4]],[],t0+400*day);for(const k of RATINGS)assert.ok([...l.line[k].map(p=>p[1]),l.can[k]].every(v=>v>=400&&v<=2900));assert.ok(l.start>=5&&l.age>=7&&l.age<=82&&l.start<=l.age)}
 for(const e of[600,1000,1400,1800,2200]){const m=avg(Array.from({length:6000},(_,i)=>{const b=born(i*7919,e);return young(e,b.age,b.years)}));assert.ok(Math.abs(m-[26,26,21,13.5,8][(e-600)/400])<2.5,`age and years add ${m} at ${e}`)}
 const luck=Array.from({length:3000},(_,i)=>{const l=life(i*7919,by,[],t0);return l.can.blitz-1200});assert.ok(Math.abs(avg(luck))<4&&avg(luck.map(v=>v*v))**.5<75,'as strong as the rating on average');assert.ok(drift(900)>drift(1600));
 assert.ok(life(7,[1200,1,-1e300,'blitz']).line.blitz.length<400); // a broken save can't make it run for ever
 // a friend of version 8 gets a meeting from the diary, and the games there count
 const g={id:t0,t:t0,who:7,elo:1200,sp:'b3',mv:'e2e4',s:1,d:12,side:'w'},f=adopt({...FRESH(),gs:{blitz:{r:1100,n:9}},pg:[g],rh:undefined,fr:{7:{e:1188,by:[1200,1],r:[1,0,0],t:t0},8:{e:900,by:[900,0],r:[0,0,1],t:t0}}});
 assert.deepEqual([f.fr[7].by,f.fr[8].by],[by,[900,0,t0,'no']]);assert.deepEqual(f.rh,{blitz:[[t0-1,1088],[t0,1100]]});assert.equal(lives(f,{who:7},t0).now.blitz,1188);assert.deepEqual(adopt(f),f);
 const two=merge({...f,rh:{blitz:[[1,900]]}},{...f,at:9});assert.deepEqual(two.rh.blitz.map(p=>p[0]),[1,t0-1,t0]);
 const n=adopt({...FRESH(),pg:[g]});befriend(n,g);assert.deepEqual(n.fr[7].by,by);assert.deepEqual(n.fr[7].g,[[t0,'blitz',-12]])}
// the graph: it starts with the rating you came in with, holds every point, and long lines get shorter
{const {cut,rungs}=await import('../graph.js'),l=Array.from({length:400},(_,i)=>[i*10,1000+i]);assert.deepEqual(cut(l.slice(0,5),15,99),[[15,1001],[20,1002],[30,1003],[40,1004]]);assert.deepEqual(cut(l.slice(0,3),50,99),[[50,1002]]);assert.deepEqual(cut([],0,9),[]);
 const c=cut(l,0,3990);assert.ok(c.length<70&&c.at(-1)[1]===1399);for(const v of[[400],[1190,1215],[400,2900],[1199,1201]]){const y=rungs(v);assert.ok(y[0]<=Math.min(...v)&&y[2]>=Math.max(...v)&&y[2]>y[0])}}
// the bots: always the same name and look for one number, and strong players get all titles too
const {bot,look,about,HABIT,NAMES,say}=await import('../bots.js'),plain={S:()=>({fr:{},pg:[]}),rank:e=>Math.min(5,e/500|0)};
assert.equal(new Set(Object.values(NAMES).join(' ').split(' ')).size,50);assert.equal(say('e2e4'),"The king's pawn, two squares");assert.equal(say('g8f6'),"The king's knight, towards the middle");
for(const r of[400,1400,2900]){const l=Array.from({length:6000},(_,i)=>bot(i*7919,r,true)),n=new Set(l.map(b=>b.full.split(' the ')[1]));assert.ok(n.size>100,`${n.size} titles at ${r}`);
 for(const h in HABIT){const s=Math.sqrt(l.reduce((a,b)=>a+b.z[h]**2,0)/6000);assert.ok(Math.abs(s-1)<.06,`${h} ${s}`)}
 assert.ok(!Array.from({length:500},(_,i)=>bot(i,r,false)).some(b=>/Swift|Messenger/.test(b.full)));for(const b of l.slice(0,400))assert.ok(!/undefined|NaN|VAR/.test(look(b,plain)+about(b,plain)))}
// these names are in saved games: they must stay
assert.deepEqual([[7,1400,true],[123456789,2100,false],[4e9,700,true]].map(a=>bot(...a).full),['Khosrow the Wary Gardener','Burzoy the Bold Merchant','Matilda the Fierce Merchant']);assert.equal(say('b8d7'),"The queen's knight, in front of the queen");
// their favourite openings: from real counts, always the same, and nothing without counts
{const {favourites,family}=await import('../bots.js'),B=await import('../book.js'),{habits,table}=await import('../human.js'),T=table((await import('../human-book.js')).HABITS),fav=(w,r)=>favourites(bot(w,r,false),c=>habits(T,c,r),B);
 assert.deepEqual(["Queen's Pawn Game: London System, with e6",'Indian Defense: Accelerated London System','Indian Defense: Normal Variation','Four Knights Game: Italian Variation, Noa Gambit','French Defense'].map(family),[['London System',''],['London System',''],['Indian Defense','Normal'],['Four Knights Game','Italian'],['French Defense','']]);
 const l=[[1,700],[2,1400],[3,2400]].map(a=>[a,fav(...a)]);for(const o of l){const[a]=o,h=o[1]=await o[1];assert.equal(await fav(...a),h);assert.ok(!/undefined|NaN|<span><\/span>/.test(h));const n=h.split('<p><small>').slice(1).map(s=>s.split('class="fv"').length-1);assert.equal(n.length,4);assert.ok(n[0]===1&&n.every(k=>k>0&&k<4))}
 assert.equal(new Set(l.map(o=>o[1])).size,3);assert.equal(await favourites(bot(7,1400,false),()=>({}),B),'')}
// the game that needs you first: your clock with the least time, their clocks, then daily games by the time left, without a clock, and last where they think
{const {urgency}=await import('../versus.js'),H=36e5,now=1e12,d=(id,left,mv=[],side='w')=>({id,sp:'d1',mv,side,at:now-24*H+left*H}),b=(id,me,mine)=>({id,sp:'b5',mv:[],side:'w',c:{me,mine}}),no=(id,mv=[])=>({id,sp:'no',mv,side:'w'});
 const l=[d(1,1,['e2e4']),no(2),d(3,4),d(4,-1),b(5,9e4,false),b(6,3e5,true),b(7,2e5,true),d(8,1,['e2e4'],'b')];
 assert.deepEqual(l.sort((a,b)=>urgency(a,a.c,now)-urgency(b,b.c,now)).map(o=>o.id),[7,6,5,4,8,3,2,1]);
 const pl=p=>adopt({...FRESH(),games:[{...no(1),elo:900,pl:p}]}).games[0].pl;assert.equal(pl('S43'),'S43');assert.equal(pl('S49'),undefined);assert.equal(pl('<b>'),undefined)}
// the events at the places for games: each once in every land, easy in three, medium in three and hard in three, and a flag takes about the same luck in all of them (your chance in a game comes from the ratings)
{const D=await import('../land-data.js'),{EVENTS,stand,guest,sideOf,draw}=await import('../events.js'),{dice}=await import('../human-style.js'),l=Object.entries(D.GAMES);assert.equal(l.length,108);assert.equal(new Set([...l.map(g=>g[1]),...Object.values(D.TRICKS)].map(g=>g.name)).size,216);assert.deepEqual(D.REGIONS.map((_,r)=>l.filter(g=>g[1].r===r).length),[16,23,7,7,5,10,14,11,15,0]);
 for(let i=0;i<300;i++){const e=draw();assert.ok(e>0&&e<11&&Number.isInteger(e))}
 const u=dice(7),games=e=>EVENTS[e].rounds||[1,3,99,0,0,0,3,3,1,5,2,1][e];
 for(let e=0;e<12;e++){const want=.45;let won=0;const N=600;for(let t=0;t<N;t++){const ev={id:u()*2**32>>>0,e,sp:'b3',me:1200,l:1200+EVENTS[e].d,g:[]},met=[];let q;while(!(q=stand(ev)).over){assert.ok(q.next.length&&ev.g.length<60);const[n,i]=q.next[0],o=guest(ev,i),p=1/(1+10**((o.elo-1200)/400)),x=u();assert.ok(o.elo>=400&&o.who>=0&&'wb'.includes(sideOf(ev,n)));if(EVENTS[e].field){assert.ok(!met.includes(i));met.push(i);assert.equal(q.rows.length,EVENTS[e].field)}ev.g[n]=x<p-.05?1:x<p+.05?.5:0}
   assert.ok(ev.g.length<=games(e));assert.ok(q.say||[0,11].includes(e)||e===8);assert.doesNotMatch(q.say,/undefined|NaN|\.5/);won+=q.won}assert.ok(Math.abs(won/N-want)<.09,`${EVENTS[e].n}: ${won/N}`)}
 const at=(e,g,id=0)=>stand({id,e,sp:'b3',me:1200,l:1200,g},'Mira');assert.equal(at(1,[1,1]).won,true);assert.equal(at(7,[0,0]).say,'0 of 3 points. You needed 2.');assert.equal(at(7,[0]).say,'2 more points to go.');assert.equal(at(1,[1,0,.5]).over,true);assert.equal(at(1,[1,0,.5]).won,false);assert.deepEqual(at(2,[1,.5]).next,[[2,2]]);assert.equal(at(6,[.5]).over,true);assert.equal(at(6,[1,.5,.5]).won,true);assert.equal(at(8,[.5],1).won,true);assert.equal(at(8,[.5],0).won,false);assert.deepEqual(at(7,[,1]).next.map(n=>n[0]),[0,2]);assert.equal(at(7,[,1,1]).over,false);
 // a save with an event that is going on, and one that is damaged
 const v={id:5,e:0,sp:'b3',l:1000,me:1100,g:[]},a=adopt({...old,ev:{S43:v,S44:{...v,sp:'x'},S99:v,S53:{...v,g:[7]}},games:[{id:1,sp:'no',mv:[],side:'w',elo:900,pl:'S43',ev:5,n:0},{id:2,sp:'no',mv:[],side:'w',elo:900,pl:'S41',ev:'<b>',n:0}]});assert.deepEqual(a.ev,{S43:v});{const m=FRESH().mp,q={...m,at:'e2e4',b:{e2e4:1,tunnel1:1},w:{S43:1,G4b:2,S99:1},p:'0:tunnel1',v:2},b=adopt({...old,mp:{...q,r:{'0:7':{t:1,k:1}},d:'x'}}).mp;assert.deepEqual(b,{...q,w:{S43:1,G4b:2}});assert.equal(adopt({...old,mp:{...q,v:undefined}}).mp.v,0);assert.equal(merge({...FRESH(),mp:q},FRESH()).mp.v,2)}assert.deepEqual(a.games.map(g=>[g.pl,g.ev]),[['S43',5],['S41',undefined]])}
// everything that can stand on the 3D map has a model, and none has a broken corner
{const{THINGS,SEA,THEME}=await import('../art/themes.js'),{T,part}=await import('../art/things3.js'),{REGIONS}=await import('../land-data.js');for(const[n]of[...Object.values(THINGS),...Object.values(SEA)]){assert.ok(T[n],n);assert.ok(part(n).p.every(Number.isFinite),n)}for(const r of REGIONS)assert.ok(THEME.some(t=>t.name===r.name),r.name)}
// every file in data/ holds exactly what its original does (node tools/pack.mjs makes them again)
{const {bytes,lzma,relief,unpack}=await import('../pack.js'),{PLAIN,rows}=await import('./pack.mjs'),same=(f,b,o)=>assert.ok(Buffer.from(b.buffer??b).equals(Buffer.from(o.buffer.slice(o.byteOffset,o.byteOffset+o.byteLength))),`data/${f} is old: node tools/pack.mjs`);
 for(const f in PLAIN)same(f,lzma(await bytes(f)),await PLAIN[f]());
 const[T,L]=rows(await import('../book-data.js')),[t,l]=await unpack('book');same('book',t,T);same('book',l,L);
 const one=q=>{const w=JSON.parse(read(`land/${q}.json`));return[w.w/16,w.w*w.h/256]};for(const q of[0,1,2,3])same('relief-'+q,relief(...one(q),await bytes('relief-'+q)),read(`land/${q}.relief`));
 // half a file or another one stops with an error and never hangs, or the app would freeze
 const half=b=>b.subarray(0,b.length>>1),R=await bytes('relief-3'),J=await bytes('land-3'),{book}=await import('../pack.js'),K=(await bytes('book')).subarray(6);for(const f of[()=>relief(...one(3),half(R)),()=>lzma(half(J)),()=>book(T.length/6,L.length/5,half(K)),()=>lzma(new Uint8Array(0)),()=>relief(...one(3),new Uint8Array(0))])assert.throws(f)}
// the 3D land: every place stands dry and level, no river climbs, roads are never steep, and no mountain or volcano stands on a road
for(const q of[0,1,2,3]){const w=JSON.parse(read(`land/${q}.json`)),b=Uint8Array.from(read(`land/${q}.relief`)).buffer,nx=w.w/16,N=nx*w.h/16;
 const e=(a,b)=>r[b*nx+a]/64,r=new Uint16Array(b,0,N),inside=new Int8Array(b,2*N),h=([x,y])=>{x/=16;y/=16;const a=x|0,b=y|0,u=x-a,v=y-b;return(e(a,b)*(1-u)+e(a+1,b)*u)*(1-v)+(e(a,b+1)*(1-u)+e(a+1,b+1)*u)*v};
 for(const i in w.at){const[x,y]=w.at[i];assert.ok(inside[(y>>4)*nx+(x>>4)]>0,i+' stands in the water');if(+i>=0)for(const[a,b]of[[24,0],[-24,0],[0,24],[0,-24]])assert.ok(Math.abs(h([x+a,y+b])-h([x,y]))<14,i+' stands on a slope')}
 for(const v of w.rivers)assert.ok(v.p.every((p,i)=>!i||h(p)<=h(v.p[i-1])+12),'a river climbs');
 for(const{a,b,pts}of w.ways){assert.ok(pts.every((p,i)=>!i||Math.abs(h(p)-h(pts[i-1]))<Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1])*1.6+4),`the road ${a} to ${b} is too steep`);for(const v of Object.values(w.vents))assert.ok(pts.every(p=>Math.hypot(p[0]-v[0],p[1]-v[1])>v[2]),'a volcano on a road')}
 const D=await import('../land-data.js');for(const i in D.PLACES)if(['volcano','hill'].includes(D.PLACES[i][0])&&w.at[i])assert.ok(w.vents[i],i+' has no volcano');}
// the music of the lands: always the same tale, from a real tune whose bars are all there, without a gap or a note that is too long, and every instrument is in range
{const {compose,NOTES}=await import('../music.js'),all=new Set();
 for(let r=0;r<9;r++){const tale=n=>compose(r,n),k=JSON.stringify(tale(0));assert.equal(k,JSON.stringify(tale(0)));all.add(k);assert.notEqual(k,JSON.stringify(tale(3)));
  for(const t of[0,1,2].map(tale)){const s=t.len*t.beat,end=Math.max(...t.notes.map(o=>o.t+o.d))*t.beat;assert.ok(s>90&&s<320&&s>end+20,r+' '+s);let on=0;
   for(const o of t.notes){assert.ok(o.t>=0&&o.p>=30&&o.p<=90&&o.v>0&&o.v<=1,r+' '+JSON.stringify(o));assert.ok(o.t*t.beat<on+3,'a long gap in '+r);on=Math.max(on,(o.t+o.d)*t.beat)}
   // it rises to a height after the middle and ends softly
   const parts=Array.from({length:10},()=>[0,0]),stop=t.notes.at(-1).t+1;for(const o of t.notes)if(o.tune){const q=parts[o.t/stop*10|0];q[0]+=o.v*o.d;q[1]+=o.d}const loud=parts.map(q=>q[0]/q[1]),top=loud.indexOf(Math.max(...loud));assert.ok(top>=5&&loud[9]<loud[top]*.75,r+' '+loud)}}
 assert.equal(all.size,9);
 // the recordings: 64 kbit a second, so the size says how long a file is, and every note lies inside
 for(const i in NOTES){const l=NOTES[i],end=read(`band/${i}.mp3`).length/8000;l.forEach(([p,at,d],k)=>assert.ok(d>.3&&at>.1&&(!k||l[k-1][0]<p&&l[k-1][1]+l[k-1][2]<at),i+p));assert.ok(l.at(-1)[1]+l.at(-1)[2]<end+.05,i)}
 const plays=new Set([0,1,2,3,4,5,6,7,8].flatMap(r=>[0,1,2].flatMap(n=>compose(r,n).notes.map(o=>o.i))));plays.delete('oud');assert.ok([...plays].every(i=>NOTES[i]));
 assert.equal(adopt({...FRESH(),mu:undefined,snd:false}).mu,0);assert.equal(adopt({...FRESH(),mu:7}).mu,1);assert.equal(adopt({...FRESH(),mu:2}).mu,2)}
// on the map the same rules as at the board: from land to land, into a game and back the drone never stops, the old tune comes home, and the old instrument begins the new tune. With a clock of our own instead of a loudspeaker
{const {compose}=await import('../music.js'),{music}=await import('../engine.js'),keep={};let clock=0,tick,plays=[],vol;const par=()=>({setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(v){vol=v},cancelScheduledValues(){},value:0}),node=()=>({gain:par(),playbackRate:par(),connect:q=>q,disconnect(){}}),
 source=()=>{const n=node(),o={};n.start=t=>{o.t=t;o.i=n.buffer.name;plays.push(o)};n.stop=t=>{o.end=t};return n},buf=name=>({name,sampleRate:100,getChannelData:()=>new Float32Array(400).fill(1)});
 const fake={document:{hidden:false,addEventListener(){}},addEventListener(){},AudioContext:class{sampleRate=100;state='running';get currentTime(){return clock}createGain=node;createConvolver=node;createBufferSource=source;createBuffer=()=>buf();decodeAudioData(b,y){y(buf(b))}resume(){}suspend(){}},fetch:async u=>({arrayBuffer:async()=>u.match(/(\w+)\.mp3/)[1]}),setInterval:f=>(tick=f,1),clearInterval(){},setTimeout(){}};fake.window=fake;for(const k in fake){keep[k]=Object.getOwnPropertyDescriptor(globalThis,k);Object.defineProperty(globalThis,k,{value:fake[k],configurable:true,writable:true})}
 try{const loaded=()=>new Promise(r=>setImmediate(r)),run=s=>{for(const e=clock+s;clock<e;clock+=.2)tick()},game={tune:'e2e4 c7c5'};
  // the longest time without the drone between two moments
  const hole=(a,b)=>{let end=a,h=0;for(const o of plays.filter(o=>o.i==='drone'&&o.end>a&&o.t<b).sort((x,y)=>x.t-y.t)){h=Math.max(h,o.t-end);end=Math.max(end,o.end)}return Math.max(h,b-end)};
  for(let a=0;a<9;a++){const b=(a+1)%9,m=music(()=>1,()=>game);plays=[];m.play(a);m.sync();await loaded();run(6);const T=compose(a,0),t0=plays.reduce((x,o)=>Math.min(x,o.t),1/0);
   m.play(b);await loaded();run(2);m.play(a);run(1);m.play(b);await loaded();const from=clock;run(45);assert.ok(hole(t0+1,from+40)<.05,`land ${a} to ${b}: the drone never stops`);
   m.play();await loaded();const g=clock;run(25);assert.ok(hole(g-5,g+20)<.05,`land ${b} into a game: the drone never stops`);
   m.play(b);await loaded();const h=clock;run(25);assert.ok(hole(h-5,h+20)<.05,`from a game to land ${b}: the drone never stops`);
   // turning back at once changes nothing: the tune of the land goes on, note by note
   const n=music(()=>1,()=>game);plays=[];n.play(a);n.sync();await loaded();run(2);n.play(b);await loaded();run(1);n.play(a);run(20);const z=plays.reduce((x,o)=>Math.min(x,o.t),1/0),want=T.notes.filter(o=>o.t*T.beat<20);assert.ok(want.every(o=>plays.some(q=>Math.abs(q.t-z-(o.t-T.notes[0].t)*T.beat)<.05)),`land ${a}: turned back`)}
  // whoever brushes past another land hears no change, whoever keeps looking does
  for(const[look,same]of[[4,true],[9,false]]){const l=[0,1].map(()=>[]);for(const i of[0,1]){clock=0;const m=music(()=>1,()=>game);plays=l[i];m.play(4);m.sync();await loaded();run(60);if(i)m.play(1);await loaded();run(look);m.play(4);await loaded();run(12)}
   const of=l=>JSON.stringify(l.map(o=>[o.i,o.t.toFixed(2)]));assert.equal(of(l[0])===of(l[1]),same,`looked for ${look} seconds`)}
  // at a board the music is softer than on the map, and it comes back
  for(const l of[1,2]){const m=music(()=>l,()=>game);m.play(0);m.sync();const map=vol;m.play();const board=vol;m.play(0);assert.ok(board>0&&board<map&&vol===map,'softer at a board')}}
 finally{for(const k in keep)keep[k]?Object.defineProperty(globalThis,k,keep[k]):delete globalThis[k]}}
// the melodies at the board: one for every opening and every theme, whole bars, no two alike, relatives share their beginning and strangers don't, and nothing long rubs against the drone
{const {TUNES}=await import('../tunes.js'),{tuneOf,bar,board,speed,urgent}=await import('../band.js'),{conductor}=await import('../engine.js'),band=what=>conductor(()=>board(what())),{THEMES}=await import('../land-data.js'),{LIST}=await import('../pieces-data.js'),{opening}=await import('../pieces.js'),keys=Object.keys(TUNES),seen=new Map(),heads=new Map();
 assert.deepEqual([...keys].sort(),[...LIST.flat().map(p=>p[1]||''),...THEMES.map(t=>t[0])].sort());
 for(const k of keys){const T=tuneOf(k),F=tuneOf(T.family),s=JSON.stringify(T.bars),h=JSON.stringify([T.a,T.b]);assert.equal(T.bars.length,16,k);T.bars.forEach((b,i)=>{assert.equal(b.reduce((a,q)=>a+q[1],0),T.beats,`${k}, bar ${i+1}`);for(const[d,l]of b)assert.ok(Number.isInteger(d)&&!(T.mode==='dark'&&(d+7)%7===5&&l>1),`${k}, bar ${i+1}`)});
  assert.ok(!seen.has(s),`${k} is ${seen.get(s)}`);seen.set(s,k);assert.equal(heads.get(h)??T.family,T.family,k);heads.set(h,T.family);assert.deepEqual([T.a,T.b,T.close],[F.a,F.b,F.close]);
  for(const o of[{},{stage:1},{stage:2},{heat:.1},{stage:1,heat:.6},{stage:1,heat:1},{stage:2,heat:.9},{diff:0},{diff:300},{diff:-300}])for(let i=0;i<64;i++){const b=bar(i,{tune:k,seed:7,...o});for(const q of b.notes)assert.ok(q.t>=0&&q.t<b.sec&&q.d>0&&q.v>0&&q.v<1&&q.p>=36&&q.p<=96,k+JSON.stringify(q));}}
 assert.deepEqual([speed(),speed(1)],[1,1.12]);
 // how urgent: nothing at the start, all of it when the time is up, always more in between, and as measured: [start, extra, left, urgent]
 for(const[b,i]of[[20,1],[30,0],[60,0],[180,2],[600,0],[900,10],[3600,0]]){let was=-1;for(let l=b;l>=0;l-=b/200){const u=urgent(l,b,i);assert.ok(u>=was&&u<=1);was=u}assert.deepEqual([urgent(b,b,i),urgent(b+9,b,i),urgent(0,b,i),urgent(-1,b,i)],[0,0,1,1])}
 for(const[b,i,l,u]of[[60,0,7,.49],[180,0,16,.5],[180,2,7,.5],[600,0,41,.5],[1800,0,600,.08]])assert.ok(Math.abs(urgent(l,b,i)-u)<.02,[b,i,l,urgent(l,b,i)]+'');
 assert.notDeepEqual(bar(20,{tune:'',stage:1,seed:1}),bar(20,{tune:'',stage:1,seed:2}));
 // a change is handed over: another opening waits for the end of the verse, where the old tune comes home by itself, the new strings play a bar, then the old instrument begins the new tune. A relative goes on at the same place, but not in the middle bars
 {let now={tune:'',still:true};const next=band(()=>now),A={tune:'e2e4 c7c5'},ms=n=>Array.from({length:n},()=>next().m),mel=b=>new Set(b.notes.filter(n=>n.tune).map(n=>n.i));assert.ok(next().notes.every(q=>q.i==='drone'));
  now=A;assert.deepEqual(ms(2),[0,1]);now={tune:'e2e4 c7c5 b1c3'};assert.deepEqual(ms(7),[2,3,4,5,6,7,8]);now=A;assert.deepEqual(ms(4),[9,10,11,12]);
  now={tune:'e2e4 e7e6'};assert.deepEqual(ms(3),[13,14,15]);const strings=next(),one=next();assert.deepEqual([strings.m,one.m],[-1,0]);assert.ok(strings.notes.some(n=>n.i==='harp')&&!mel(strings).size);assert.deepEqual([...mel(one)].sort(),['harp','oud']);next();assert.deepEqual([...mel(next())],['harp']);
  now={...now,stage:1};assert.deepEqual(ms(1),[3]);const soft=next(),drum=b=>Math.max(...b.notes.filter(n=>n.i==='drum').map(n=>n.v));next();next();next();assert.ok(drum(soft)<drum(next())/2);
  now={tune:'d2d4',heat:.9};const run=ms(5);assert.ok(run.includes(0)&&!run.includes(-1),'no pause when it is urgent: '+run)}
 // a new game begins at the next bar. Back to a relative while the old tune comes home: it goes on with a new line, not inside one
 {let now={tune:'e2e4 c7c5'};const next=band(()=>now);for(let i=0;i<6;i++)next();now={tune:'',still:true};assert.equal(next().m,15);now={tune:'e2e4 c7c5',stage:1};assert.equal(next().m,8)}
 // puzzles in a row, however quick: every tune gets its verse, the same theme goes on, and a harder puzzle waits for the end of the verse too
 for(const len of[2,5,9]){let i=0,run=0;const T=THEMES.map(t=>t[0]),next=band(()=>({tune:T[(i/len|0)%12],diff:[0,300,-300][(i/len|0)%3]}));for(;i<400;i++){const b=next();if(b.m>=0&&b.m!==15)run++;else if(b.m<0){assert.ok(run>=7,len+': '+run);run=0}}}
 {let now={tune:'Fork',diff:0};const next=band(()=>now),low=b=>b.notes.filter(n=>n.i==='drum').length===1;for(let i=0;i<3;i++)next();now={tune:'Fork',diff:300};for(let i=3;i<8;i++){const b=next();assert.ok(b.m===i&&!low(b))}const b=next();assert.ok(b.m===8&&low(b))}
 // fades: out of silence the tune grows. The more urgent, the bigger the band, one after the other, while the tune stays as loud as ever; with more time they leave again
 {let now={tune:'',still:true};const next=band(()=>now),v=()=>{const l=next().notes.filter(n=>n.tune).map(n=>n.v);return l.length?Math.max(...l):0},T={tune:'e2e4 c7c5'};next();now=T;const g=[v(),v(),v(),v(),v()];assert.ok(g[0]<g[4]*.6&&g[1]<g[3]);
  const own=b=>b.notes.filter(n=>n.tune).map(n=>[n.p,n.v,n.i]),who=heat=>[...new Set(bar(4,{...T,heat}).notes.filter(n=>!n.tune).map(n=>n.i))].filter(i=>['lute','harp','horn'].includes(i)).join();
  assert.deepEqual([0,.2,.4,.7,.9].map(who),['','lute','lute,harp','lute,harp','lute,harp,horn']);for(const k of[0,5,20])assert.deepEqual(own(bar(k,{...T,heat:1})),own(bar(k,T)));assert.ok(bar(4,{tune:'e2e4 e7e6',heat:1}).notes.some(n=>n.i==='psaltery'));
  const low=b=>Math.max(0,...b.notes.filter(n=>n.i==='lute').map(n=>n.v));for(let i=0;i<5;i++)next();now={...T,heat:1};const l=Array.from({length:6},()=>low(next()));assert.ok(l[0]>0&&l[0]<l[5]*.3&&l[1]>l[0]&&l[5]===l[4],l+'');
  now={...T,heat:.5};const u=Array.from({length:6},next).map(low);assert.ok(u[0]>l[5]*.8&&u[3]<u[1]&&u[5]>0);now=T;assert.equal(Array.from({length:3},next).map(low)[2],0)}
 // whatever happens and whenever: never a gap, never a jump in speed, and after a while always the right tune
 {let seed=5,now={tune:''};const rnd=n=>(seed=Math.imul(seed^seed>>>15,0x2c1b3c6d)+0x9e3779b9|0,(seed>>>0)%n),next=band(()=>now);let at=0,hums=0;
  for(let i=0;i<4000;i++){if(i%40<20&&!rnd(3))now={tune:keys[rnd(keys.length)],stage:rnd(3),seed:3,still:!rnd(9),...rnd(4)?{}:{heat:rnd(101)/100}};const b=next();assert.ok(b.sec>.7&&b.sec<4,JSON.stringify([now,b.sec]));for(const n of b.notes)if(n.i==='drone'){assert.ok(!hums||at+n.t<=hums+1e-6);hums=at+n.t+n.d-n.a}at+=b.sec;assert.ok(hums>=at-1e-6,'the drone stops');for(const n of b.notes)assert.ok(n.t>=0&&n.t<b.sec&&n.d>0&&n.v>0&&n.v<1);
   if(i%40>36&&!now.still)assert.equal(b.notes.find(n=>n.tune).p%12,bar(b.m,{tune:now.tune}).notes.find(n=>n.tune).p%12)}}
 // the opening is found by its board, whatever the order of the moves
 const at=s=>opening(s.split(' '));for(const[,s]of LIST.flat())if(s)assert.deepEqual(at(s),{key:s,left:false});assert.equal(at('g1f3 c7c5 e2e4 d7d6').key,'e2e4 c7c5 g1f3 d7d6');assert.deepEqual(at('e2e4 e7e6 d2d4 d7d5 e4e5 a7a5 a2a3 a5a4 h2h4 h7h5 a1a2'),{key:'e2e4 e7e6 d2d4 d7d5 e4e5',left:true})}
// the puzzle files: the index knows each one, every day has its 30, and no puzzle is there twice
const sha=t=>createHash('sha256').update(t).digest('hex').slice(0,8);
{const ix=JSON.parse(read('puzzles/index.json')),ids=[];assert.deepEqual(Object.keys(ix).sort(),['puzzles.json',...fs.readdirSync(new URL('puzzles/',root)).filter(f=>f!=='index.json').map(f=>'puzzles/'+f)].sort());
 for(const f in ix){const l=JSON.parse(read(f)),m=/(\d+)-(\d+)\.json/.exec(f);assert.equal(ix[f][0],sha(read(f)),f);assert.equal(ix[f][1].length,l.length);assert.ok(ix[f][1].every(Number.isFinite));if(m)assert.equal(l.length,30*new Date(m[1],m[2],0).getDate(),f);ids.push(...l.map(p=>p[0]));if(/land/.test(f)){const n=f.match(/\d/)[0],{TRICKS,THEMES,BAND}=await import('../land-data.js');assert.equal(l.length%12,0);l.forEach((p,i)=>{const t=TRICKS['T'+n+(i*12/l.length|0).toString(36)],tags=THEMES[t.t][2].split(' ');assert.ok(p[4].split(' ').some(x=>tags.includes(x)),p[0]);assert.equal(p[3]<BAND[0]?0:p[3]<=BAND[1]?1:2,t.lv,p[0])})}}
 assert.equal(new Set(ids).size,ids.length)}
// getting them: kept ones work offline, also the single file of 9.4, new files are there the next time, a dropped month is put aside first, and a broken download changes nothing
{const {puzzles,level}=await import('../puzzles.js'),AT='https://phuelsdunk.github.io/castle-climb/',bare=u=>u.split('?')[0],tick=()=>new Promise(f=>later(f,40)),none=()=>{throw Error('nothing to put aside')};let box=new Map(),site=null,asked=[];
 assert.deepEqual([0,799,800,2399,2400,2900].map(level),[0,0,1,8,9,9]);
 globalThis.caches={open:async()=>({match:async(u,o)=>[...box].find(([k])=>(o?bare(k):k)===u)?.[1].clone(),put:async(u,r)=>{box.set(u,r)},keys:async()=>[...box.keys()].map(url=>({url})),delete:async u=>box.delete(u)})};
 globalThis.fetch=async u=>{asked.push(u.slice(AT.length));if(!site)throw Error('offline');const t=site[bare(u).slice(AT.length)];return new Response(t,{status:t?200:404})};
 const row=(id,r=1000)=>[id,'fen','e2e4 e7e5',r,'fork'],month=(c,n=60)=>JSON.stringify(Array.from({length:n},(_,i)=>row(c+i))),web=(files,r=1500)=>({...(files={[C]:'[]',...files}),'puzzles/index.json':JSON.stringify(Object.fromEntries(Object.entries(files).map(([f,t])=>[f,[sha(t),JSON.parse(t).map(()=>r)]])))}),age=(old=1)=>{const o=box.get(AT+'puzzles/index.json');box.set(AT+'puzzles/index.json',new Response(o.body,{headers:{at:old}}))},ids=l=>l.map(p=>p.id);
 const base=JSON.stringify([row('x')]),A='puzzles/2027-01.json',B='puzzles/2027-02.json',C='puzzles/land-0.json',one=web({'puzzles.json':base,[A]:month('a')});
 await assert.rejects(puzzles(none));site=one;let l=await puzzles(none);assert.equal(l.length,61);assert.deepEqual([l[0].r,l[0].d,l[0].t],[1500,undefined,['fork']]);assert.deepEqual([l[1],l[30],l[31]].map(p=>[p.d,p.l]),[['2027-01-01',0],['2027-01-01',9],['2027-01-02',0]]);
 site=null;asked=[];assert.equal((await puzzles(none)).length,61);assert.equal(asked.length,0);
 // a week later: the next month, new ratings, and only what is new is fetched
 site=web({'puzzles.json':base,[B]:month('b')},1600);age();asked=[];assert.ok(ids(await puzzles(none)).includes('a0'));await tick();assert.deepEqual(asked.map(bare),['puzzles/index.json',B]);
 l=await puzzles(async()=>{throw Error('no storage')});assert.ok(ids(l).includes('a0')&&ids(l).includes('b0'));assert.equal(l[0].r,1600); // can't be put aside: it stays
 let kept=[];l=await puzzles(async p=>{kept=p});assert.equal(kept.length,60);assert.ok(!ids(l).includes('a0'));assert.equal(box.size,4);
 // the site is changing over: the index names a file that isn't there yet
 const had=[...box.keys()];site={...web({'puzzles.json':base,[B]:month('c')}),[B]:month('b')};age(9e12);asked=[];assert.equal((await puzzles(none)).length,61);await tick();assert.deepEqual([...box.keys()],had);assert.ok(asked.length); // also after the phone's clock was years ahead
 site={'puzzles/index.json':'<html>'};assert.equal((await puzzles(none)).length,61);await tick();assert.equal((await puzzles(none)).length,61);
 // from before the puzzle places: with a connection their puzzles are there at once, and each knows its place
 {box=new Map();site=one;await puzzles(none);const o={...JSON.parse(one['puzzles/index.json'])};delete o[C];box.set(AT+'puzzles/index.json',new Response(JSON.stringify(o),{headers:{at:Date.now()}}));site=null;assert.equal((await puzzles(none)).length,61);
  site=web({'puzzles.json':base,[A]:month('a'),[C]:JSON.stringify(Array.from({length:24},(_,i)=>row('t'+i)))});l=(await puzzles(none)).filter(p=>p.s);assert.deepEqual([l.length,l[0].s,l[1].s,l[23].s],[24,'T00','T00','T0b'])}
 // from 9.4 and 9.0, with and without a connection
 for(const k of['puzzles.json','puzzles.json?old']){site=null;box=new Map([[AT+k,new Response(base)]]);assert.deepEqual(ids(await puzzles(none)),['x']);await tick();site=one;assert.equal((await puzzles(none)).length,1);await tick();assert.equal((await puzzles(none)).length,61);assert.equal(box.size,4)}}
// the clocks in the explorer
{const {heatOf:h}=await import('../versus.js'),c=(me,op)=>({me:me*1e3,op:op*1e3});assert.equal(h({sp:'b1',side:'w'},c(60,60)),0);assert.equal(h({sp:'b1',side:'w'},c(5,50)),h({sp:'b1',side:'b'},c(50,5)));assert.equal(h({sp:'b5',side:'b',od:.6},c(180,300)),0);assert.ok(h({sp:'b5',side:'w',od:.6},c(180,180))>0);}
{const {times}=await import('../versus.js'),g={sp:'b3',side:'w',mv:'e2e4 e7e5 g1f3',tm:[1800,1700,1195,1690]};
 assert.deepEqual(times(g),[['3:00','3:00',''],['3:00','3:00','2 s'],['3:00','2:50','12 s'],['2:00','2:49','1:03']]);assert.equal(times({...g,side:'b'})[1][2],'');
 for(const o of[{sp:'no'},{tm:undefined},{tm:[1800]},{tm:[1,2,3,'<b>']}])assert.equal(times({...g,...o}),undefined);
 assert.ok(!('tm'in adopt({...FRESH(),games:[{id:1,sp:'b3',mv:[],side:'w',elo:1,c:[1,1],tm:7}]}).games[0]))}
// the explorer: after trying another move, playing the game's own move brings back the rest of the game, and stepping back from a tried move keeps that move
{const el=()=>({on:{},style:{},dataset:{},classList:{toggle(){},remove(){}},addEventListener(k,f){this.on[k]=f},setAttribute(k,v){this[k]=v}}),ids={},$=i=>ids[i]??=el(),no=()=>{},had=globalThis.addEventListener;let G,move;globalThis.addEventListener=no;
 const {analysis,playedTree}=await import('../analysis.js'),main=['e2e4','e7e5','g1f3','b8c6'],tap=i=>$(i).on.click({}),fw=()=>!$('xf').disabled;
 const X=analysis({$,G:()=>G,begin:(ch,side,g,look)=>{G={ch,side,...g};move=look.onMove},select:no,sync:no,last:no,clr:no,draw:no,slot:no,flip:no,snd:{move:no}});X.open({main,me:'w',tree:playedTree(main,'w')});
 move('d2d4');assert.ok(!fw());tap('xb');assert.ok(fw());tap('xf');assert.match(G.ch.fen(),/3P4/);tap('xb');move('e2e4');assert.ok(fw());for(let i=0;i<3;i++)tap('xf');assert.equal(G.ch.history().join(' '),'e4 e5 Nf3 Nc6');assert.ok(!fw());
 // a pawn that promotes in the book, which writes it without its piece
 X.open({main:'d2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 d5c4 e2e4 b7b5 f1e2 e7e6 a2a4 b5b4 e4e5 b4c3 e5f6 c3b2 f6g7'.split(' '),at:19,me:'w'});await new Promise(f=>later(f,50));assert.match($('xl').innerHTML,/bxa1=Q/);assert.doesNotMatch($('xl').innerHTML,/undefined/);
 // a card that was picked stays picked when the board turns
 X.open({main,at:1,me:'w'});await new Promise(f=>later(f,50));$('xl').on.click({target:{closest:()=>({dataset:{u:'c7c5'},getAttribute:()=>'false'})}});tap('xflip');assert.match($('xl').innerHTML,/data-u="c7c5" aria-pressed="true"/);
 // the same position for the third time ends the game, whatever Stockfish thinks of it
 {const l='g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8'.split(' ');X.open({main:l,at:8,me:'w'});await new Promise(f=>later(f,500));assert.equal($('hud')['aria-label'],'The game is over')}
 G=null;globalThis.addEventListener=had}
// the diary's own storage: the newest note counts, but wrong tries are never lost
{const {join}=await import('../history.js');assert.deepEqual(join([{i:'a',t:1,w:[[1,'e2e4']]},{i:'b',t:9}],[{i:'a',t:2},{i:'b',t:3},{i:'c',t:4}],'i'),[{i:'a',t:2,w:[[1,'e2e4']]},{i:'b',t:9},{i:'c',t:4}])}
// what the game says when something is over: only what is true, one point is "1 point", and it stays short
{const F=await import('../feedback.js'),{ending,story,LINE}=F,play=u=>{const c=new Chess();for(const m of u.split(' '))c.move({from:m.slice(0,2),to:m.slice(2,4)});return c.history({verbose:true})},even={low:0,high:0,sure:[true,true],end:0,led:0,trailed:0,back:false,since:0,close:true};
 // the counts of a game: a queen lost on move 3 and never won back, seen from both sides. A trade on one move is none
 const q=play('e2e4 e7e5 d1h5 b8c6 h5e5 c6e5 g1f3 e5f3 g2f3 a7a6 a2a3 a6a5');assert.deepEqual([story(q,'w',0).since,story(q,'w',0).low,story(q,'w',0).end],[3,-8,-8]);assert.deepEqual([story(q,'b',1).since,story(q,'b',1).high,story(q,'b',1).led],[3,8,4]);
 // coming back means being even for two moves on end after the worst of it, not a knight taken back in the middle of a trade. The list: who is a knight ahead after each move
 const knights=l=>l.flatMap((v,i)=>[{captured:v===(l[i-1]||0)?'':'n',color:v<(l[i-1]||0)?'b':'w'},{color:'b'}]),back=l=>story(knights(l),'w',0).back;assert.equal(back([0,-1,0,0,-1,-1,-1]),false);assert.equal(back([0,-1,-1,0,-1,-1]),false);assert.equal(back([0,-1,-1,0,0,-1]),true);
 assert.deepEqual(story(play('e2e4 d7d5 e4d5 d8d5'),'w',.5),{...even});assert.deepEqual(story([],'w',0),even);
 const e=o=>ending({s:0,why:'Checkmate',name:'Hakam',above:0,n:60,now:1200,old:1210,best:1300,last:[0],t:even,...o})[1],win=o=>e({s:1,now:1212,old:1200,n:80,t:{...even,since:14,end:5},...o});
 assert.match(e({best:1201,old:1190}),/^Only 1 point from your best rating\./);assert.doesNotMatch(e({best:1210}),/from your best/); // not when it only repeats the points just lost
 assert.match(win({best:1211}),/New best rating: 1212 \(\+12\)!$/);for(const best of[1212,1300,undefined])assert.match(win({best}),/Rating 1212 \(\+12\)\.$/);assert.doesNotMatch(win({best:undefined}),/New best/); // a first rating is no new best
 assert.match(win({t:{...even,low:-5}}),/You were 5 points behind and still won/);assert.match(win({n:33}),/Checkmate in only 17 moves/);assert.match(win({met:[1,0]}),/Last time Hakam won, this time you/);assert.doesNotMatch(win({met:[0,1]}),/Last time/);assert.match(win({}),/Close until move 14, then you led to the end/);assert.match(win({t:{...even,since:14,end:5,close:false}}),/You led from move 14 to the end/);
 assert.match(e({s:.5,why:'Stalemate',t:{...even,end:11,high:11,close:false}}),/^Stalemate: no move left\. You were 11 points ahead\./);
 // a draw: who was ahead for most of it decides what is told
 const d=(l)=>e({s:.5,why:'The same position came three times',t:{...even,close:false,...l}});assert.match(d({led:40,high:2,end:1}),/You led most/);assert.match(d({trailed:31,low:-4,high:7,end:-2}),/You saved it from 4 points behind\./);assert.doesNotMatch(d({trailed:31,low:-2,high:7}),/came back/);assert.match(d({low:-2,high:2,led:9}),/keep a lead/);assert.match(d({low:-4,high:1,end:1}),/came back from 4/);
 assert.match(e({t:{...even,led:9,high:4,since:20,end:-6}}),/ahead for 9 moves before Hakam turned it/);
 assert.equal(e({short:true,why:'You gave up',n:4}),'Rating 1200 (-10).');assert.match(e({why:'You ran out of time'}),/^You ran out of time\./);assert.equal(ending({s:0,why:'Checkmate',name:'Hakam',above:0,n:60,now:1200,last:[0],t:even})[0],'Hakam wins');
 for(const s of[0,.5,1])for(const since of[0,5,40])for(const say of['','You are 3rd after round 1.'])for(const why of['Checkmate','They ran out of time','The same position came three times'])assert.ok(e({s,why,say,best:s?1100:1300,now:1212,old:1200,t:{...even,since,end:since?s?9:-9:0,low:-12,led:20,high:4}}).length<=LINE);
 // puzzles: what was hard is said, a secret stays one, and a repaired mistake says so
 const ok=o=>F.solved({clean:true,wrong:0,above:0,run:1,ago:-1,tail:'Rating 1200 (+8).',...o});
 assert.deepEqual(ok({theme:['Fork','Two at once.']}),['Fork!','Two at once. Rating 1200 (+8).']);assert.match(ok({clean:false,wrong:2,key:'Rook to d8'})[1],/^Rook to d8 was the right move/);assert.match(ok({key:'Rook to d8'})[1],/began with rook to d8/);assert.doesNotMatch(ok({run:5})[1],/row/);assert.match(ok({above:120})[1],/rated 120 points above you/);assert.deepEqual(ok({ago:1,tail:''}),['Mistake fixed!','Yesterday you got it wrong. It comes back in 3 days.']);assert.deepEqual(ok({back:true,tail:''}),['Fixed for good!','You still knew it days later. It leaves the repair shop now.']);assert.equal(ok({run:4})[0],'4 in a row!');
 assert.equal(ok({clean:false,wrong:1})[0],'Found at the second try!');assert.equal(ok({clean:false,wrong:1,help:1})[0],'Solved with hints');assert.match(ok({clean:false,wrong:1,kept:true,tail:''})[1],/stays in the repair shop/);
 const no=o=>F.missed({move:'Queen to h5',right:0,above:0,run:0,tail:'Rating 1190 (-10).',...o});assert.match(no({right:1})[1],/^Your first move was right/);assert.match(no({right:1})[1],/1190/);assert.doesNotMatch(no({again:true})[1],/1190/);assert.match(no({again:true,wrong:2})[1],/^You have ruled out 2 moves/);assert.match(no({ago:0})[1],/earlier today it got you too/);
 // Rush, climbs and coming back
 const R=o=>F.rushed({n:10,best:10,top:1200,r:1300,...o})[1];assert.match(R({}),/Exactly as many/);assert.match(R({n:12}),/New best! 2 more/);assert.match(R({n:9}),/Only 1 less/);assert.doesNotMatch(R({n:1,best:4}),/Only/);assert.match(R({best:0}),/first result/);assert.doesNotMatch(R({n:0,best:0}),/best/);
 const C=o=>F.climbed({first:true,tries:0,lost:0,times:1,me:'White',fresh:[],good:1,...o});assert.equal(C({})[0],'At the first try!');assert.equal(C({tries:2})[0],'You made it, on try 3!');assert.notEqual(C({lost:1})[0],'At the first try!');assert.match(C({})[1],/1 good move\./);
 assert.equal(F.slipped({good:3,n:9,before:7}),'Further than last time!');assert.equal(F.slipped({good:3,n:7,before:9}),'3 good moves!');assert.equal(F.slipped({good:0,move:'Pawn to e5',n:3}),"Pawn to e5 isn't it");
 assert.equal(F.welcome({game:['Mira',1],solved:3}),'Welcome back! In your last game you beat Mira.');assert.doesNotMatch(F.welcome({game:['Mira',0],solved:0}),/Mira|lost/);assert.match(F.welcome({solved:1}),/1 puzzle\./)}
// Fix game mistakes: only the player's own moves are looked at, a search that is stopped says so, and the three biggest stay in the order of the game. The fake engine finds every move bad
{const {hunt}=await import('../analysis.js'),{worst}=await import('../versus.js'),{Chess}=await import('../chess.js'),look=(me,ok=()=>true)=>{const a={fen:new Chess().fen(),main:['e2e4','e7e5','g1f3','b8c6','f1c4'],me,seen:new Map(),miss:new Map()};return hunt(a,ok,()=>{}).then(r=>[r,[...a.miss.keys()]])};
 assert.deepEqual(await look('b',()=>false),[false,[]]);assert.deepEqual(await look('w'),[true,[1,3,5]]);assert.deepEqual(await look('b'),[true,[2,4]]);
 assert.deepEqual(worst([[12,4],[40,30],[11,8],[25,10]]),[4,10,30]);assert.deepEqual(worst([]),[]);
 // in the save: what one copy fixed stays fixed, what only one has looked through is kept, older games are left alone, and damage goes
 const g=(id,fx)=>({id,t:id,sp:'no',mv:'e2e4 e7e5 g1f3',side:'w',elo:1000,...(fx!==undefined&&{fx})}),s=(at,...pg)=>adopt({...old,at,pg}),p=s(1,g(1,[0,2]),g(2,null),g(3),g(4,[0,'<b>',9]),g(5,'x')),q=s(2,g(1,[2]),g(2,[0]),g(3),g(6,null)),fx=m=>m.pg.map(g=>g.fx);
 assert.deepEqual(fx(p),[[0,2],null,undefined,[0],undefined]);for(const m of[merge(p,q),merge(q,p)])assert.deepEqual(fx(m),[[2],[0],undefined,[0],undefined,null])}
// on the board: a sound move takes the mistake off the list of its game, and after the last one come the buttons that were handed over
{const ids={},$=i=>ids[i]??={},no=()=>{},S={...FRESH(),pg:[{id:1,mv:'e2e4 e7e5 g1f3 b8c6',side:'w',fx:[0,2]}]};let G,move,acts;const {openings}=await import('../openings.js'),l=[0,2].map(i=>({o:S.pg[0],i,who:'Mira'}));
 const x=new Proxy({$,S:()=>S,G:()=>G,begin:(ch,side,o,look)=>{move=look.onMove;return G={ch,side,...o}},acts:(...a)=>{acts=a},snd:{good:no,bad:no,move:no}},{get:(o,k)=>o[k]??no}),end=[['Rematch',no,1]];
 await openings(x).games(l,end,end[0]);for(const[u,left,title]of[['d2d4',[2],'1 of 2'],['b1c3',[],'2 of 2']]){assert.equal(ids.pr.textContent,title);move(u);for(let n=0;n<100&&S.pg[0].fx.length>left.length;n++)await new Promise(f=>later(f,20));assert.deepEqual(S.pg[0].fx,left);if(left.length){assert.equal(acts[0][0],'Next');await acts[0][1]()}}
 assert.equal(acts[0],end[0])}

// people: every costume, with and without gear at every step, is a model without holes in its numbers
{const{person,piece,WEAR}=await import('../art/people3.js');for(const wear in WEAR)for(let i=-1;i<6;i++){const g=Math.min(i,3),b=person({wear,w:i&1,skin:(i+1)%5,hair:(i+1)%5,style:(i+1)%6,beard:(i+1)%3,extra:(i+1)%3,tint:(i+1)%6,think:i>2,gear:{banner:i,sword:g,shield:g,cape:g,armour:g}});assert.ok(b.p.length>5e4&&[b.p,b.n,b.c].every(l=>l.every(Number.isFinite)),`${wear}, gear ${i}`)}
 const{gearPicture}=await import('../people.js');for(const[k,top]of[['banner',5],['sword',3],['shield',3],['cape',3],['armour',3]])for(let i=-1;i<=top;i++){const o={wear:'vienna',tint:2,gear:{[k]:i}},b=piece(o,k);assert.ok(b.p.length>100&&[b.p,b.n,b.c].every(l=>l.every(Number.isFinite)),`${k} ${i}`);assert.ok(!/undefined|NaN/.test(gearPicture(o,k)))}}

// walking on the map: a road takes about a second, and no way, however long, more than 2.5
// the music of the map: the land of the nearest place, and none without places
{const{nearest}=await import('../map.js'),l=[[0,0,3],[100,0,5]];assert.equal(nearest(40,9,l),3);assert.equal(nearest(60,9,l),5);assert.equal(nearest(0,0,[]),undefined)}
{const{trip}=await import('../map.js');for(let n=0;n<4;n++)for(const{pts}of JSON.parse(read(`land/${n}.json`)).ways){const T=trip(pts.reduce((s,p,i)=>i?s+Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]):0,0));assert.ok(T>400&&T<1700,`a road takes ${T|0} ms`)}assert.equal(trip(1e5),2500)}

// the first puzzles find the level by themselves: from 900, half of all players of any strength end within 320 points after ten, whether they play easy, medium or hard places
{const {update,settling,jump,chance,START,PLACE}=await import('../elo.js'),{GAP}=await import('../land-data.js');let x=1;const rnd=()=>(x=x*16807%2147483647)/2147483647;
 for(const gap of GAP)for(const real of[500,900,1400,1900,2200]){const off=[];for(let k=0;k<300;k++){const s={r:900,rd:START,n:0,cold:0,hot:0,run:0};while(s.n<PLACE){const p=s.r+gap+jump(s),w=rnd()<chance(real,p),u=update(s.r,settling(s.n,s.rd),p,w,w?s.hot:s.cold);s.r=u.r;s.rd=u.rd;s.n++;s.cold=w?0:s.cold+1;s.hot=w?s.hot+1:0}off.push(Math.abs(s.r-real))}off.sort((a,b)=>a-b);assert.ok(off[150]<320,`${real}, ${gap}: ${off[150]}`)}}
// people: every opening with clothes finds them, yours change only when another opening is clearly ahead, and your look is never lost
{const{CLOTHES,costume,clothes,anybody,gearOf,picture,editor}=await import('../people.js'),{WEAR}=await import('../art/people3.js'),{LIST}=await import('../pieces-data.js');assert.deepEqual(Object.keys(CLOTHES).sort(),Object.keys(WEAR).sort());
 for(const[n,k]of[['Sicilian Defense: French Variation','sicilian'],["King's Indian Attack",'english'],["King's Indian Defense",'indian'],["Queen's Gambit Declined",'queen'],["Queen's Pawn Game: London System",'london'],['Four Knights Game (Spanish)','spanish'],["Queen's Pawn Game",undefined],['',undefined]])assert.equal(costume(n),k,n);
 const all=LIST.flat().map(l=>l[0]),none=all.filter(n=>!costume(n));assert.ok(none.length<20,none.join());for(const k in CLOTHES)assert.ok(k==='plain'||all.some(n=>costume(n)===k),k);
 const g=(n,k)=>Array(k).fill({n});assert.equal(clothes(g('French Defense',9)),'plain');assert.equal(clothes(g('French Defense',10)),'french');assert.equal(clothes([...g('French Defense',6),...g('Dutch Defense',7)],'french'),'french');assert.equal(clothes([...g('French Defense',6),...g('Dutch Defense',8)],'french'),'dutch');assert.equal(clothes(g("Queen's Pawn Game",12)),'plain');
 assert.deepEqual(gearOf(2,[0,900,1400,1900]),{banner:2,sword:-1,shield:0,cape:2,armour:3});
 const me={...anybody(),wear:'dutch'};assert.deepEqual(adopt({...FRESH(),me}).me,me);assert.equal(adopt({...FRESH(),me:{...me,hair:'<b>'}}).me,null);assert.equal(adopt({...FRESH(),me:{...me,wear:'x'}}).me.wear,'plain');assert.deepEqual(merge({...FRESH(),me,at:1},{...FRESH(),at:9}).me,me);
 for(let i=0;i<200;i++){const o=anybody();assert.ok(!/undefined|NaN/.test(picture({...o,gear:{}},i%2)+editor(o)))}}
// the boards and their pieces: every sound has its board, every piece is there, and every picture a piece asks for is in the page too
{const{BOARD,sheet,piece}=await import('../art/sets.js'),{BOARDS}=await import('../sound.js'),page=read('index.html').toString();assert.deepEqual(Object.keys(BOARD),Object.keys(BOARDS));
 for(const k in BOARD){const s=sheet(k),ids=[...s.matchAll(/id="(\w+)"/g)].map(m=>m[1]);assert(!/NaN|undefined/.test(s+Object.values(BOARD[k])),k);assert.equal(new Set(ids).size,ids.length,k+': a name twice');
  for(const c of'wb')for(const t of'pnbrqk')for(const[,id]of(s+piece(t,c,true)).matchAll(/(?:href="|url\()#(\w+)/g))assert(ids.includes(id),`${k}: ${id} is missing`);
  // every square has a cut of its own colour
  for(const[n,d]of[['lt',0],['dk',1]]){const at=[...decodeURIComponent(BOARD[k][n]).matchAll(/<svg x="(\d+)" y="(\d+)"/g)].map(m=>[m[1]/100,m[2]/100]);assert.equal(new Set(at.map(String)).size,32,`${k} ${n}: 32 squares`);assert(at.every(([x,y])=>x<8&&y<8&&(x+y)%2===d),`${k} ${n}: the wrong squares`)}
  for(const n in BOARD[k])assert(!page.includes(`--${n}:`),`--${n} is a name of the page, and the board would change it`)}}
assert.equal(await floors,null);
console.log('All good');process.exit();
