// Stores the whole game on the phone. Raise the version once per release (CLAUDE.md says how).
const V='castle-climb-9.1',FILES=['./','index.html','app.js','chess.js','elo.js','openings.js','book.js','fish.js','explain.js','analysis.js','versus.js','human.js','human-book.js','human-fast.js','human-style.js','bots.js','mystyle.js','friends.js','life.js','graph.js','gear.js','tree.js','taken.js','thumb.js','diary.js','castle.js','climb.js','pieces.js','pieces-data.js','save.js','stockfish-19-lite-single.js','fredoka.woff2','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
// Big files that rarely change, with the start of their SHA-256: phones download them again only when that changes. tools/test.mjs checks them.
const DATA={'puzzles.json':'e577165b','book-data.js':'cf0ee3eb','stockfish-19-lite-single.wasm':'ee4f115b'},KEYS=Object.entries(DATA).map(([f,h])=>f+'?'+h),got=f=>new Request(f,{cache:'reload'});
self.addEventListener('install',e=>e.waitUntil(Promise.all([caches.open(V).then(c=>c.addAll(FILES.map(got))),caches.open('castle-data').then(c=>Promise.all(KEYS.map(async k=>await c.match(k)||c.add(got(k)))))]).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(Promise.all([caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('castle-climb-')&&x!==V).map(x=>caches.delete(x)))),
 caches.open('castle-data').then(async c=>{for(const r of await c.keys())if(!KEYS.some(k=>r.url.endsWith('/'+k)))await c.delete(r)})]).then(()=>self.clients.claim())));
self.addEventListener('message',e=>e.ports[0]?.postMessage(V)); // the page asks which version it is
self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
