// The castles' pieces. The known moves of a castle are cut into chunks, one for each piece of its drawing.
// A side of a piece is done when you have a good answer to whatever the opponent plays: every known reply of theirs, and one known move of yours, all the way down the tree.
// S.ln holds the climbs that went all the way: 'w' or 'b' for your side, then the moves. S.pb: how far each piece is, for the drawings.
import * as B from './book.js';
import {chance} from './fish.js';
import {RARE,parts} from './castle.js';
import {COST,STEP,fam} from './climb.js';
export const T=B.kids(0).reduce((a,e)=>a+e.n,0),mover=id=>B.depth[id]%2?'b':'w';
// a book move that costs a pawn or more is still a mistake
export const trap=(id,e)=>{const s=mover(id)==='w'?1:-1;return chance(s*B.evalOf(id))-chance(s*B.evalOf(e.to))>=COST};
const memo=(m,k,f)=>{if(!m.has(k))m.set(k,f());return m.get(k)},KIDS=RARE.map(()=>new Map()),CUT=new Map();
export const kids=(k,id)=>id<0?[]:memo(KIDS[k],id,()=>B.kids(id).filter(e=>e.n>=T/RARE[k]));
// the moves that count in a position: all of the opponent's, your own without the mistakes
export const open=(k,id,me)=>mover(id)===me?kids(k,id).filter(e=>!trap(id,e)):kids(k,id);

/* ---------- cutting a castle into pieces ---------- */
function cut(k){const size=new Map(),sz=id=>memo(size,id,()=>{const seen=new Set(),q=[id];let n=0;while(q.length){const i=q.pop();if(seen.has(i))continue;seen.add(i);const l=kids(k,i);if(!l.length)n++;for(const e of l)q.push(e.to)}return n});
 const P=parts(k).length,seen=new Set();
 // where the openings begin, in the order of the tree
 const find=(id,name)=>{if(seen.has(id))return[];seen.add(id);const n=B.nameOf(id)||name,l=kids(k,id);return n&&!STEP.has(n)||!l.length?[{id,name:n}]:l.flatMap(e=>find(e.to,n))};
 let L=find(0,'');const most=3*sz(0)/P;
 for(;;){const i=L.reduce((a,x,j)=>sz(x.id)>(a<0?0:sz(L[a].id))&&kids(k,x.id).length?j:a,-1);if(i<0||L.length>=P&&sz(L[i].id)<=most)break; // the big ones fall into their variants
  const x=L[i],own=new Set(L.map(y=>y.id)),l=kids(k,x.id).filter(e=>!own.has(e.to)).map(e=>({id:e.to,name:B.nameOf(e.to)||x.name}));L.splice(i,1,...l)}
 // neighbours share a piece, so that all pieces are about the same size. best[p][j]: the first j openings in p pieces
 const N=L.length,sum=[0];for(const x of L)sum.push(sum.at(-1)+sz(x.id));
 const apart=j=>fam(L[j].name)===fam(L[j-1].name)?0:1,best=[[0]],from=[[]];
 for(let p=1;p<=P;p++){best[p]=[];from[p]=[];for(let j=p;j<=N;j++)for(let i=p-1;i<j;i++){if(best[p-1][i]===undefined)continue;let c=best[p-1][i]+(sum[j]-sum[i])**2;for(let a=i+1;a<j;a++)if(apart(a))c+=(sum[N]/P)**2*.15;if(best[p][j]===undefined||c<best[p][j]){best[p][j]=c;from[p][j]=i}}}
 const o=[];for(let p=P,j=N;p;p--){const i=from[p][j];o.unshift(L.slice(i,j));j=i}
 const games=id=>{const p=B.pathTo(id);let i=0,n=T;for(const m of p){const e=B.kids(i).find(e=>e.m===m);n=e.n;i=e.to}return n};
 return o.map(l=>({at:l,n:l.reduce((a,x)=>a+games(x.id),0)})).sort((a,b)=>b.n-a.n)} // the best known first
export const cuts=k=>memo(CUT,k,()=>cut(k));

/* ---------- what is covered ---------- */
const walk=s=>{let id=0;for(let i=0;i<s.length&&id>=0;i+=4){const e=B.kids(id).find(e=>e.m===s.slice(i,i+4));id=e?e.to:-1}return id},WALK=new Map();
const ends=(S,me)=>new Set(Object.keys(S.ln).filter(l=>l[0]===me).map(l=>memo(WALK,l.slice(1),()=>walk(l.slice(1)))));
// everything about one castle and one side: is a position covered, and the ends of the lines below it, along the moves you chose
export function side(S,k,me){const E=ends(S,me),M=new Map();
 const see=id=>{if(M.has(id))return M.get(id);M.set(id,{ok:false,done:0,all:1});const l=open(k,id,me);let r;
  if(!l.length)r={ok:E.has(id),done:+E.has(id),all:1};
  else if(mover(id)===me){let b=null;for(const e of l){const s=see(e.to);if(!b||s.ok>b.s.ok||s.ok===b.s.ok&&s.done>b.s.done)b={s,e}}r={...b.s,way:b.e}}
  else{r={ok:true,done:0,all:0};for(const e of l){const s=see(e.to);r.ok&&=s.ok;r.done+=s.done;r.all+=s.all}}
  M.set(id,r);return r};
 const tips=(id,seen=new Set(),via=[],o=[])=>{if(seen.has(id))return o;seen.add(id);const r=see(id),l=open(k,id,me);
  if(!l.length)o.push({id,ok:r.ok,via});else if(r.way)tips(r.way.to,seen,via,o);else for(const e of l)tips(e.to,seen,l.length>1?[...via,[id,e.m]]:via,o);return o};
 return{see,tips}}
// one piece: {w, b: {done, all, ok, left}, f: how much of it stands}
export function piece(p,V){const o={};for(const me of['w','b']){const seen=new Set(),t=p.at.flatMap(x=>V[me].tips(x.id,seen).map(t=>({...t,at:x}))),ok=p.at.every(x=>V[me].see(x.id).ok),done=t.filter(t=>t.ok).length;o[me]={done:ok?t.length:done,all:t.length,ok,left:ok?[]:t.filter(t=>!t.ok)}}
 const s=x=>x.ok?1:Math.min(.95,x.done/x.all);o.f=o.w.ok&&o.b.ok?1:(s(o.w)+s(o.b))/2;return o}
// the pieces of a castle in the order you worked on them, from the ground up, then the rest
export function castleOf(S,k){const V={w:side(S,k,'w'),b:side(S,k,'b')},l=cuts(k).map((p,i)=>({...p,i,...piece(p,V)})),when=new Map();
 const lines=Object.keys(S.ln);for(const p of l)if(p.f){const has=new Set();const go=id=>{if(has.has(id))return;has.add(id);kids(k,id).forEach(e=>go(e.to))};p.at.forEach(x=>go(x.id));when.set(p,lines.findIndex(s=>has.has(memo(WALK,s.slice(1),()=>walk(s.slice(1))))))}
 l.sort((a,b)=>(when.get(a)??1e9)-(when.get(b)??1e9)||a.i-b.i);return{V,l}}
// the replies that lead to something you haven't covered
export function wanted(k,id,me,V,inside){const at=new Set(cuts(k).flatMap(p=>p.at.map(x=>x.id))),M=new Map(),l=kids(k,id);
 const far=i=>{if(M.has(i))return M.get(i);M.set(i,false);const r=at.has(i)&&!V[me].see(i).ok||open(k,i,me).some(e=>far(e.to));M.set(i,r);return r};
 const near=inside||at.has(id)?l.filter(e=>!V[me].see(e.to).ok):[];return near.length?near:l.filter(e=>far(e.to))}
export const isStart=(k,id)=>cuts(k).some(p=>p.at.some(x=>x.id===id));
// climbs from before the pieces: only their opening and castle are known. Each one becomes a line of that opening, first as White, then as Black
export function adoptClimbs(S){for(const[key,c]of Object.entries(S.cc)){const k=+key[0],f=key.slice(2);let me='w';
  for(let n=0;n<c;n++){let hit=null;for(const m of[me,me==='w'?'b':'w']){const v=side(S,k,m);for(const deep of[0,1]){for(const p of cuts(k)){for(const x of p.at){if(!deep&&fam(x.name)!==f)continue;const t=v.tips(x.id).find(t=>!t.ok&&(!deep||B.pathTo(t.id).some((_,i,a)=>fam(B.nameOf(walk(a.slice(0,i+1).join(''))))===f)));if(t){hit=[m,t.id];break}}if(hit)break}if(hit)break}if(hit)break}
   if(!hit)break;S.ln[hit[0]+B.pathTo(hit[1]).join('')]=1;me=hit[0]==='w'?'b':'w'}}}
