// Everything you finished, for the diary: all games and puzzles, in the big storage of the phone (IndexedDB). The save holds only the newest
// (S.pg, S.pp), so it stays small and quick; keep() copies them over from there. Without that storage the diary shows what is in the save.
// pg: games by id. pp: puzzle notes by puzzle. puzzles: the boards of puzzles you did from months that are gone (puzzles.js)
let db,done=new WeakSet();
const open=()=>db||=new Promise((ok,no)=>{const r=indexedDB.open('castle-climb',1);
 r.onupgradeneeded=()=>{for(const[n,keyPath]of[['pg','id'],['pp','i'],['puzzles','id']])r.result.createObjectStore(n,{keyPath})};
 r.onsuccess=()=>{r.result.onclose=()=>db=null;ok(r.result)};r.onerror=()=>no(r.error)}).catch(e=>{db=null;throw e});
const run=async(mode,f)=>{const d=await open();return new Promise((ok,no)=>{const t=d.transaction(['pg','pp','puzzles'],mode);let r;t.oncomplete=()=>ok(r?.result);t.onabort=()=>no(t.error);r=f(t)})};
// the newer of two notes about the same thing, with the wrong tries of the older one if it has none itself
export const newer=(a,b)=>!a?b:a.t>b.t?a:a.w&&!b.w?{...b,w:a.w}:b;
export const join=(old,now,id)=>{const m=new Map(old.map(o=>[o[id],o]));for(const o of now)m.set(o[id],newer(m.get(o[id]),o));return[...m.values()]};
export async function keep(S){const l=[...S.pg.map(o=>['pg',o.id,o]),...S.pp.map(o=>['pp',o.i,o])].filter(e=>!done.has(e[2]));if(!l.length)return;
 await run('readwrite',t=>{for(const[n,id,o]of l){const s=t.objectStore(n),r=s.get(id);r.onsuccess=()=>s.put(newer(r.result,o))}});for(const e of l)done.add(e[2])}
export const all=async()=>({pg:await run('readonly',t=>t.objectStore('pg').getAll()),pp:await run('readonly',t=>t.objectStore('pp').getAll())});
export const boards=()=>run('readonly',t=>t.objectStore('puzzles').getAll());
export const keepBoards=l=>run('readwrite',t=>{for(const{d,l:_,...p}of l)t.objectStore('puzzles').put(p)});
export const wipe=()=>run('readwrite',t=>{for(const n of['pg','pp','puzzles'])t.objectStore(n).clear()});
