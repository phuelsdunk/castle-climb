// Keeps progress in the player's own private corner of the artifact's database, so it survives updates, other devices and cleared browsers.
// The browser's copy stays as a backup. Two copies are merged so that nothing earned is lost.
const MAX=['xp','ok','bestRun','bestDay','rush','fixed','ow','ol','of','peak','gw','gl','gd','pc','cp','cv','own','lv'];
const union=(a={},b={})=>{const o={...a};for(const k in b)o[k]=Math.max(+o[k]||0,+b[k]||0);return o};
export function merge(a,b){if(!b)return a;if(!a)return b;if((a.era||0)!==(b.era||0))return(a.era||0)>(b.era||0)?a:b; // era goes up when progress is erased on purpose
 const [n,o]=!a.r!==!b.r?a.r?[a,b]:[b,a]:(a.at||0)>=(b.at||0)?[a,b]:[b,a],m={...o,...n};for(const k of MAX)m[k]=Math.max(a[k]||0,b[k]||0);
 for(const k of['seen','th','op','gk','cc','vd','ln','fs','gp'])m[k]=union(a[k],b[k]);m.gc={...o.gc};for(const k in n.gc)m.gc[k]=n.gc[k].map((x,i)=>Math.max(x,o.gc?.[k]?.[i]||0));m.pl={...o.pl,...n.pl};m.up={...o.up};for(const k in n.up)m.up[k]=[...new Set([...n.up[k],...(o.up?.[k]||[])])];m.bd=[...new Set([...(a.bd||[]),...(b.bd||[])])];
 // the diary: every game once, and each puzzle with its latest time
 const late=(k,id,max)=>{const q=new Map();for(const e of[...(a[k]||[]),...(b[k]||[])])if(!(q.get(e[id])?.t>=e.t))q.set(e[id],e);return[...q.values()].sort((x,y)=>x.t-y.t).slice(-max)};m.pg=late('pg','id',200);m.pp=late('pp','i',1500);
 const r=(n.n||0)>=(o.n||0)?n:o;for(const k of['r','rd','n','cold','hot','last'])if(k in r)m[k]=r[k]; // the rating of whoever has solved more
 const g=(n.gn||0)>=(o.gn||0)?n:o;for(const k of['gr','gn'])if(k in g)m[k]=g[k];
 m.gs={...o.gs,...n.gs};for(const k in o.gs)if(o.gs[k].n>(n.gs?.[k]?.n||0))m.gs[k]=o.gs[k];
 const d=(n.day||'')===(o.day||'')?(n.days||0)>=(o.days||0)?n:o:(n.day||'')>(o.day||'')?n:o;m.day=d.day||'';m.days=d.days||0;
 // a mistake that the newer copy has cleared stays cleared; one that only the older copy knows is kept if the newer never saw it
 m.miss=[...new Set([...(n.miss||[]),...(o.miss||[]).filter(i=>!n.seen?.[i])])];return m}
// get: the state now. set: called with the merged state. tell: 'on', 'off' or 'error'
export function cloud({get,set,tell,adopt=o=>o}){let doc=null,busy=false,dirty=false,t;
 const slow=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),ms))]);
 async function connect(){const c=window.claude;if(!c?.use)return tell('off');
  try{const[db,user]=await Promise.all([c.use('db'),c.use('user')]),id=await user?.id();if(!db||!id)return tell('off');
   const d=db.doc(`data/users/${id}/progress`);for(let i=0;i<4;i++){const s=await slow(d.get(),15000);if(s.metadata?.fromCache&&!s.exists){await new Promise(r=>setTimeout(r,1500));continue}
    if(s.exists)set(merge(get(),adopt(JSON.parse(JSON.stringify(s.data())))));doc=d;tell('on');push();return}
   tell('error')}catch{tell('error')}}
 async function flush(){if(!doc||busy||!dirty)return;busy=true;dirty=false;
  try{const s=await slow(doc.get(),15000);if(s.exists){const m=merge(get(),adopt(JSON.parse(JSON.stringify(s.data()))));set(m)}await slow(doc.set(JSON.parse(JSON.stringify(get()))),15000);tell('on')}catch{dirty=true;tell('error');clearTimeout(t);t=setTimeout(flush,20000)}
  busy=false;if(dirty&&doc){clearTimeout(t);t=setTimeout(flush,2500)}}
 function push(){dirty=true;clearTimeout(t);t=setTimeout(flush,1500)}
 addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});
 return{connect,push}}
