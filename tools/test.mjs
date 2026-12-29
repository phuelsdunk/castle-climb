// Tests without packages: node tools/test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url),read=f=>fs.readFileSync(new URL(f,root));

// a fake engine: the first search hangs until "stop" and answers a little later. Its answer must not count for the second one
const later=setTimeout;let n=0;
globalThis.setTimeout=(f,ms)=>later(f,ms>=15000&&ms<25000?30:ms);
globalThis.Worker=class{postMessage(c){const say=(t,ms)=>later(()=>this.onmessage({data:t}),ms);
 if(c==='uci')say('uciok',1);if(c==='stop')say('bestmove a2a3',10);if(c.startsWith('go')&&n++){say('info depth 14 multipv 1 score cp 250 pv d2d4',20);say('bestmove d2d4',25)}}};
const fish=await import('../fish.js'),[one,two]=await Promise.all([fish.ask('A',600),fish.ask('B',600)]);
assert.equal(one.best,'a2a3');assert.equal(two.best,'d2d4');assert.equal(two.cp,250);
globalThis.setTimeout=later;

// saves
const {FRESH,adopt,merge}=await import('../save.js');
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
assert.equal(merge(now,{...FRESH(),era:1,at:6}).ok,0); // erased on purpose stays erased

assert.equal(adopt({...old,om:[null,{w:'w'},{w:'w',m:['e2e4']}]}).om.length,1); // damaged opening mistakes are left out, the good one stays

// an older castle: finished lines become climbs, and castles that stood keep standing
const {settle}=await import('../pieces.js');
const s=adopt({...old,lv:5,ln:{'we2e4c7c5g1f3d7d6':1},pl:{},gc:{}});settle(s);
assert.equal(s.lv,7);assert.equal(s.own,2);assert.deepEqual(s.gc.e2e4c7c5,[1,0]);assert.equal(Object.keys(s.ln).length,1);

// the castles: a block for every piece, the most played at the bottom, and a save from when the player chose the blocks keeps what it had
const {parts,where}=await import('../castle.js'),{pieces,castleOf,raise}=await import('../pieces.js'),B=await import('../book.js');
const games=p=>{let id=0,n=Infinity;for(const u of p.path){const e=B.kids(id).find(e=>e.m===u);n=e.n;id=e.to}return n};
for(let k=0;k<8;k++){const l=pieces(k);assert.equal(l.length,parts(k).length);l.forEach((p,i)=>i&&assert.ok(games(l[i-1])>=games(p),`${p.name} in castle ${k}`))}
const [a,b,c]=pieces(0).map(p=>p.key),t=adopt({...old,own:0,lv:6,pl:{0:{4:a,0:b}},up:{0:[a]},gc:{[a]:[3,3],[b]:[1,0],[c]:[3,3]}});
settle(t);raise(t,0);assert.deepEqual(where(0,t.up[0],t.gc).built,[0,2]);assert.deepEqual(where(0,t.up[0],t.gc).half,[1]);assert.equal(castleOf(t,0).done,13);assert.deepEqual(t.pl,{0:{4:a,0:b}});

// Just play: a game counts for the last block it came through, and one that collects the rest only as long as no other block takes over
const {gaps,needs,ways,reached,step}=await import('../pieces.js'),ids=s=>s.split(' ').reduce((a,m)=>[...a,step(a.at(-1),m)],[0]),name=(k,s)=>reached(pieces(k),ids(s))?.name;
assert.equal(name(0,'e2e4 c7c5 g1f3 d7d6 d2d4'),'Sicilian with d6');assert.equal(name(0,'e2e4 e7e5'),undefined);assert.equal(name(1,'d2d4 g8f6'),'Other d4 Nf6 games');assert.equal(name(1,'d2d4 g8f6 c2c4 g7g6'),undefined);
assert.deepEqual(gaps(FRESH(),0),[39,39]);assert.deepEqual(gaps(t,0),[32,33]);assert.ok(!needs(t,0,'w').some(p=>p.key===a));assert.ok(ways(pieces(0)).has(ids('e2e4 e7e5 g1f3').at(-1)));

// White's climbs in one copy and Black's in the other: together the piece stands
const both=merge(adopt({...old,own:0,lv:7,gc:{[a]:[3,0]}}),adopt({...old,own:0,lv:7,at:2,gc:{[a]:[0,3]}}));raise(both,0);assert.deepEqual(both.up[0],[a]);
const odd=adopt({...old,gc:{[a]:5,[b]:[1,0]},up:{0:null,1:[]}});assert.deepEqual([odd.gc,odd.up],[{[b]:[1,0]},{1:[]}]); // damaged climbs are left out

// sw.js: every file of the app is stored, and the marks of the big ones are right
const sw=read('sw.js').toString(),FILES=JSON.parse(/FILES=(\[.*?\])/.exec(sw)[1].replaceAll("'",'"')),DATA=JSON.parse(/DATA=(\{.*?\})/.exec(sw)[1].replaceAll("'",'"'));
const app=fs.readdirSync(root).filter(f=>/\.(js|json|html|wasm|woff2|png|webmanifest)$/.test(f)&&f!=='sw.js');
assert.deepEqual([...FILES.filter(f=>f!=='./'),...Object.keys(DATA)].sort(),app.sort(),'FILES and DATA in sw.js');
for(const f in DATA)assert.equal(DATA[f],createHash('sha256').update(read(f)).digest('hex').slice(0,8),`the mark of ${f} in sw.js`);
// the book only grows: finished lines depend on what is there. A move that is rare in its position is in it too
assert.ok(B.N>=224443&&B.N<64**3);assert.ok(ids('e2e4 e7e6 d2d3 d7d5 g1f3').at(-1)>0);
console.log('All good');process.exit();
