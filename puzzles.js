// The puzzles aren't part of the app: it gets them from the website the first time and keeps them for offline play.
// Once a week it looks for new ones in the background; those are there the next time the app opens.
const AT='https://phuelsdunk.github.io/castle-climb/puzzles.json',WEEK=6048e5;
export async function puzzles(){
 let box,old;try{box=await caches.open('castle-data');old=await box.match(AT,{ignoreSearch:true})}catch{} // up to 9.0 they were kept with a mark behind the name
 const get=async()=>{const r=await fetch(AT,{cache:'no-cache'});if(!r.ok)throw Error('No puzzles: '+r.status);const t=await r.text(),l=JSON.parse(t);
  try{await box.put(AT,new Response(t,{headers:{at:Date.now()}}));for(const k of await box.keys(AT,{ignoreSearch:true}))if(k.url!==AT)await box.delete(k)}catch{} // no room to keep them: play on with these
  return l};
 if(!old)return get();
 if(Date.now()-old.headers.get('at')>WEEK)get().catch(()=>{});
 return old.json()}
