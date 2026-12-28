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
assert.equal(s.lv,6);assert.equal(s.own,2);assert.deepEqual(s.gc.e2e4c7c5,[1,0]);assert.equal(Object.keys(s.ln).length,1);

// sw.js: every file of the app is stored, and the marks of the big ones are right
const sw=read('sw.js').toString(),FILES=JSON.parse(/FILES=(\[.*?\])/.exec(sw)[1].replaceAll("'",'"')),DATA=JSON.parse(/DATA=(\{.*?\})/.exec(sw)[1].replaceAll("'",'"'));
const app=fs.readdirSync(root).filter(f=>/\.(js|json|html|wasm|woff2|png|webmanifest)$/.test(f)&&f!=='sw.js');
assert.deepEqual([...FILES.filter(f=>f!=='./'),...Object.keys(DATA)].sort(),app.sort(),'FILES and DATA in sw.js');
for(const f in DATA)assert.equal(DATA[f],createHash('sha256').update(read(f)).digest('hex').slice(0,8),`the mark of ${f} in sw.js`);
console.log('All good');process.exit();
