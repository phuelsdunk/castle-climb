// Stores the whole game on the phone. Raise the version once per release (CLAUDE.md says how).
const V='castle-climb-5.4',FILES=['./','index.html','app.js','chess.js','elo.js','openings.js','book.js','book-data.js','fish.js','explain.js','analysis.js','versus.js','human.js','human-book.js','human-fast.js','gear.js','taken.js','thumb.js','diary.js','castle.js','climb.js','pieces.js','pieces-data.js','cloud.js','stockfish-19-lite-single.js','stockfish-19-lite-single.wasm','puzzles.json','fredoka.woff2','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('castle-climb-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>e.ports[0]?.postMessage(V)); // the page asks which version it is
self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
