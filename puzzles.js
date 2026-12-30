// The puzzles aren't part of the app: it gets them from the website the first time and keeps them for offline play.
// puzzles/index.json names every file with the start of its SHA-256 and today's rating of each puzzle in it. Once a week the app looks at it
// in the background and gets the files that are new; those are there the next time the app opens. tools/update_puzzles.py makes them.
const AT='https://phuelsdunk.github.io/castle-climb/',INDEX=AT+'puzzles/index.json',WEEK=6048e5,OWN=/^http/.test(import.meta.url)?new URL('.',import.meta.url).href:AT; // where the app itself comes from: a preview of another version has its own puzzles there
const LAND='puzzles/land-0.json';
export const level=r=>Math.min(9,Math.max(0,Math.floor(r/200)-3)); // for Today's three: under 800, steps of 200, 2400 and up
// a month has 3 puzzles for each of the 10 levels for every day, in that order: d is the day, l the level
// the file of a land has equally many for each of its 12 puzzle places: s is the place (TRICKS in land-data.js)
const rows=(f,t,r)=>{const m=/(\d{4}-\d\d)\.json/.exec(f)?.[1],n=/land-(\d)/.exec(f)?.[1];return JSON.parse(t).map(([id,fen,mv,old,th],i,a)=>({id,fen,mv:mv.split(' '),r:r?.[i]??old,t:th?th.split(' '):[],...(m&&{d:`${m}-${String((i/30|0)+1).padStart(2,'0')}`,l:(i%30)/3|0}),...(n&&{s:'T'+n+(i*12/a.length|0).toString(36)})}))};
const get=async u=>{let r;for(const at of new Set([OWN,AT]))if((r=await fetch(u.replace(AT,at),{cache:'no-cache'}).catch(e=>{if(at===AT)throw e}))?.ok&&/json|octet|text\/plain/.test(r.headers.get('content-type')||'json'))return r.arrayBuffer();throw Error('No puzzles: '+r?.status)},text=b=>new TextDecoder().decode(b);
// keep: gets the puzzles of a month that is dropped, and puts those aside that you have done
export async function puzzles(keep){
 let box,at,ix;try{box=await caches.open('castle-data');at=await box.match(INDEX);ix=await at?.json()}catch{}
 const file=async(f,mark)=>{const u=AT+f+'?'+mark,had=await box?.match(u);if(had)return had.text();
  const b=await get(u),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(v=>v.toString(16).padStart(2,'0')).join('');if(!h.startsWith(mark))throw Error('Another version of '+f); // the website is just changing over
  try{await box.put(u,new Response(b))}catch{}return text(b)}; // no room to keep it: play on with these
 const all=(ix,lost)=>Promise.all(Object.entries(ix).map(([f,[mark,r]])=>file(f,mark).then(t=>rows(f,t,r)).catch(lost))).then(l=>l.flat());
 const fetched=async()=>{const t=text(await get(INDEX)),l=await all(JSON.parse(t),e=>{throw e});try{await box.put(INDEX,new Response(t,{headers:{at:Date.now()}}))}catch{}return l}; // the index comes last: what it names is there
 if(!ix){const old=await box?.match(AT+'puzzles.json',{ignoreSearch:true}).catch(()=>{});if(!old)return fetched();fetched().catch(()=>{});return rows('',await old.text())} // up to 9.4 there was one file
 if(!ix[LAND])try{return await fetched()}catch{} // from before 10.0: the puzzle places need theirs
 const l=await all(ix,()=>[]);if(!l.length)throw Error('No puzzles');
 for(const{url}of await box.keys()){const[f,mark]=url.slice(AT.length).split('?');if(!/^puzzles(\.json|\/2|\/land)/.test(f)||ix[f]?.[0]===mark)continue;
  try{if(!ix[f]&&f!=='puzzles.json'){const p=rows(f,await(await box.match(url)).text());try{await keep(p)}catch(e){l.push(...p);throw e}}await box.delete(url)}catch{}} // they couldn't be put aside: the month stays
 if(!(Math.abs(Date.now()-at.headers.get('at'))<WEEK))fetched().catch(()=>{});
 return l}
