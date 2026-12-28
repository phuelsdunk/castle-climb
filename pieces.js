// What a castle asks for, and its pieces. A piece is one opening (pieces-data.js): it starts on the board of its name.
// It asks for a good answer to what opponents usually play from there, as White and as Black: MOVES good moves of yours, against every reply seen in at least SHARE of the games, and at most MOST lines for each side, the most usual ones.
// Your own moves are free: any sound move counts, and the replies to it are asked instead.
// S.ln holds the climbs that went all the way: 'w' or 'b' for your side, then the book moves from the first move of the game, then * if you ended it with a good move of your own that isn't in the book. The value is when you last finished it (1 in older saves).
// S.pl: which piece stands on which block of a castle, {castle: {block: key}}. S.up: the pieces that are built, {castle: [key]}. The key of a piece is its moves.
import * as B from './book.js';
import {chance} from './fish.js';
import {open} from './castle.js';
import {COST,fam} from './climb.js';
import {LIST} from './pieces-data.js';
export const MOVES=3,SHARE=.1,MOST=4;
const T=B.kids(0).reduce((a,e)=>a+e.n,0);
export const mover=id=>B.depth[id]%2?'b':'w';
// a book move that costs a pawn or more is still a mistake
export const trap=(id,e)=>{const s=mover(id)==='w'?1:-1;return chance(s*B.evalOf(id))-chance(s*B.evalOf(e.to))>=COST};
const memo=(m,k,f)=>{if(!m.has(k))m.set(k,f());return m.get(k)},KIDS=new Map(),kids=id=>id<0?[]:memo(KIDS,id,()=>B.kids(id));
// your moves in a position: the whole book without the mistakes
export const yours=id=>kids(id).filter(e=>!trap(id,e));

/* ---------- the pieces ---------- */
const REST=new Set(['','e2e4','e2e4 e7e5','d2d4','d2d4 g8f6']); // they hold what no other piece holds, so their first move from each side has to stay in the piece
const step=(id,m)=>kids(id).find(e=>e.m===m)?.to??-1,CUT=new Map();
// key, name, path: the moves to its board, id: its board, rest: does it collect the rest
export const pieces=k=>memo(CUT,k,()=>LIST[k].map(([name,s])=>{const path=s?s.split(' '):[];return{key:path.join('')||'-',name,path,id:path.reduce(step,0),rest:REST.has(s)}}));
let ROOTS=null;
// the board of the piece that a position belongs to
export const home=id=>{ROOTS??=new Set(LIST.flatMap((_,k)=>pieces(k).map(p=>p.id)));while(!ROOTS.has(id))id=B.parent(id);return id};
const stays=(p,d,l)=>p.rest&&d<2?l.filter(e=>home(e.to)===p.id):l; // d: how many moves after the piece's board
export const leaves=(p,d,e)=>!stays(p,d,[e]).length;
// the opponent's replies that count. p: the share of the games
export const replies=(p,d,id)=>{const l=stays(p,d,kids(id)),all=l.reduce((a,e)=>a+e.n,0),s=l.map(e=>({...e,p:all?e.n/all:1/Math.min(l.length,MOST)})),o=all?s.filter(e=>e.p>=SHARE):s.slice(0,MOST);return o.length?o:s.slice(0,MOST)};

/* ---------- what is answered ---------- */
export const cutLine=l=>l.slice(1).match(/.{4}/g)||[];
const WALK=new Map(),way=l=>memo(WALK,l.slice(1),()=>{const o=[0];for(const m of cutLine(l)){const to=step(o.at(-1),m);if(to<0)return[];o.push(to)}return o}); // the positions of a line
// one side of the player. been: the positions of the finished lines, own: where a good move from outside the book was the answer
export function side(S,me){const been=new Set(),own=new Set();for(const l of Object.keys(S.ln))if(l[0]===me){const w=way(l);for(const i of w)been.add(i);if(l.endsWith('*')&&w.length)own.add(w.at(-1))}return{me,been,own}}
const count=t=>t.filter(x=>x.ok).length;
// the lines to answer from a position on, along the moves you chose, else the usual ones. left: how many moves of yours are still to come. {me, path, ok, p: how usual it is}
export function grow(p,V,id=p.id,left=MOVES,q=1,path=p.path){const d=path.length-p.path.length,me=V.me,tip=ok=>[{me,path,ok,p:q}];
 if(!left)return tip(V.been.has(id));
 if(mover(id)===me){if(d&&V.own.has(id))return tip(true);const l=stays(p,d,yours(id)),o=l.filter(e=>V.been.has(e.to));if(!l.length)return tip(false);
  let best=null;for(const e of o.length?o:l.slice(0,1)){const t=grow(p,V,e.to,left-1,q,[...path,e.m]),n=count(t),r=[n===t.length?1:0,n];if(!best||r[0]>best.r[0]||r[0]===best.r[0]&&r[1]>best.r[1])best={t,r}}return best.t}
 const l=replies(p,d,id);return l.length?l.flatMap(e=>grow(p,V,e.to,left,q*e.p,[...path,e.m])):tip(V.been.has(id))}
export const lines=(p,V)=>grow(p,V).sort((a,b)=>b.p-a.p).slice(0,MOST);
// a whole castle. l: its pieces with t: their lines, got of all: how many are answered, left: the missing ones, built: does it stand. done of all: the same for the castle
export function castleOf(S,k){const V=[side(S,'w'),side(S,'b')],up=S.up[k]||[],l=pieces(k).map(p=>{const t=V.flatMap(v=>lines(p,v)),built=up.includes(p.key),left=built?[]:t.filter(x=>!x.ok);return{...p,t,left,all:t.length,got:t.length-left.length,built}});
 return{l,at:place(S,k),all:l.reduce((a,p)=>a+p.all,0),done:l.reduce((a,p)=>a+p.got,0)}}
// which piece is on which block. A castle that was finished before the pieces had places gets them in the order of the list
export function place(S,k){const at={...S.pl[k]};if(k<S.own){const on=new Set(Object.values(at)),rest=pieces(k).filter(p=>!on.has(p.key));for(let i=0;rest.length&&i<LIST[k].length;i++)at[i]??=rest.shift().key}return at}
// pieces on a block that have everything answered now stand. Gives back the new ones
export function raise(S,k){const up=S.up[k]??=[],on=new Set(Object.values(S.pl[k]||{})),o=castleOf(S,k).l.filter(p=>on.has(p.key)&&!p.built&&!p.left.length);up.push(...o.map(p=>p.key));return o}
export const whole=(S,k)=>(S.up[k]||[]).length>=LIST[k].length;
// what to climb next in a piece: a missing line on the side with more to do, else the line you haven't played for the longest
export function next(S,p){if(p.left.length){const w=p.left.filter(t=>t.me==='w'),b=p.left.filter(t=>t.me==='b');return(b.length>w.length?b:w)[0]}
 const all=Object.entries(S.ln),when=t=>Math.max(0,...all.filter(([l])=>l.startsWith(t.me+t.path.join(''))).map(e=>e[1]));return p.t.map(t=>[when(t),t]).sort((a,b)=>a[0]-b[0])[0][1]}
// your finished lines that go through a piece
export const linesOf=(S,p)=>Object.keys(S.ln).filter(l=>way(l).includes(p.id)&&l.slice(1).startsWith(p.path.join(''))).map(l=>({path:cutLine(l),me:l[0],ok:true}));
// every move that can come up in a piece, whichever moves you choose. next: position => {move: position after it}, on: the positions in the piece
export function atlas(p){const next=new Map(),on=new Set([p.id]),seen=new Set(),put=(id,m,to)=>{if(!next.has(id))next.set(id,{});next.get(id)[m]=to};let id=0;for(const m of p.path){const to=step(id,m);put(id,m,to);id=to}
 const go=(id,left,d,me)=>{const key=me+id+' '+left;if(!left||seen.has(key))return;seen.add(key);const own=mover(id)===me;for(const e of own?stays(p,d,yours(id)):replies(p,d,id)){put(id,e.m,e.to);on.add(e.to);go(e.to,own?left-1:left,d+1,me)}};
 go(p.id,MOVES,0,'w');go(p.id,MOVES,0,'b');return{next,on}}

/* ---------- older saves ---------- */
// Before S.lv 5 the pieces were bundles of openings without a place. Finished castles stay finished. In the castle being built, the lines answer the new pieces wherever they fit: these get a block, the finished ones first, from the ground up
export function settle(S){if(S.lv<4)adoptClimbs(S);if(S.lv>4)return;S.lv=5;const k=S.own;if(k>7)return;const l=castleOf(S,k).l.filter(p=>p.got).sort((a,b)=>!b.left.length-!a.left.length||b.got/b.all-a.got/a.all),pl=S.pl[k]={},up=S.up[k]=[];
 for(const p of l){const b=open(k,Object.keys(pl).filter(i=>up.includes(pl[i])).map(Number)).find(i=>!(i in pl));if(b===undefined)break;pl[b]=p.key;if(!p.left.length)up.push(p.key)}}
// Before S.lv 1 only the opening and castle of a climb are known: each one becomes a line of that opening, first as White, then as Black.
// Before S.lv 3 a line that stopped on your turn didn't say that you ended it with a good move of your own
const OLD=[100,200,400,800,1500,3000,5000,10000];
export function adoptClimbs(S){if(!S.lv)for(const[key,c]of Object.entries(S.cc)){const f=key.slice(2),lim=T/OLD[+key[0]];
  const all=me=>{const seen=new Set(),o=[],go=(id,path,in_)=>{if(seen.has(id))return;seen.add(id);in_||=fam(B.nameOf(id))===f;const l=(mover(id)===me?yours(id):kids(id)).filter(e=>e.n>=lim);if(!l.length){if(in_)o.push(path)}else for(const e of l)go(e.to,[...path,e.m],in_)};go(0,[],false);return o},left={w:all('w'),b:all('b')};
  let me='w';for(let n=0;n<c;n++){const p=left[me].find(p=>!S.ln[me+p.join('')]);if(p)S.ln[me+p.join('')]=1;me=me==='w'?'b':'w'}}
 const ln={};for(const l of Object.keys(S.ln)){const w=way(l);ln[l.endsWith('*')||!w.length||mover(w.at(-1))!==l[0]?l:l+'*']=1}S.ln=ln;S.lv=4}
