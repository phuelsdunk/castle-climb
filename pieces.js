// What a castle asks for, and its pieces. A piece is one opening (pieces-data.js): it starts on the board of its name.
// It is built after MIN good climbs as White and MIN as Black. A climb goes on from its board to the end of the book, through the pieces that branch off as well, and counts for the piece it started from.
// Your own moves are free: any sound move counts. A good move from outside the book is fine too: the climb goes on until you have made MIN good moves.
// S.gc: the good climbs in a piece, {key: [as White, as Black]}.
// S.ln holds the climbs that went all the way: 'w' or 'b' for your side, then the book moves from the first move of the game, then * if you ended it with a good move of your own that isn't in the book. The value is when you last finished it (1 in older saves).
// S.pl: which piece stands on which block of a castle, {castle: {block: key}}. S.up: the pieces that are built, {castle: [key]}. The key of a piece is its moves.
import * as B from './book.js';
import {chance} from './fish.js';
import {open} from './castle.js';
import {COST,STEP,fam} from './climb.js';
import {LIST} from './pieces-data.js';
export const MIN=3;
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
// your moves and the opponent's in a position of a climb
export const mine=(p,d,id)=>stays(p,d,yours(id)),theirs=(p,d,id)=>stays(p,d,kids(id));

/* ---------- what is done ---------- */
export const cutLine=l=>l.slice(1).match(/.{4}/g)||[];
const WALK=new Map(),way=l=>memo(WALK,l.slice(1),()=>{const o=[0];for(const m of cutLine(l)){const to=step(o.at(-1),m);if(to<0)return[];o.push(to)}return o}); // the positions of a line
// does a finished line go on from the piece's board?
const through=(p,l)=>{const w=way(l),n=p.path.length;return w.length>n+1&&w[n]===p.id&&(!p.rest||[1,2].every(i=>w[n+i]===undefined||home(w[n+i])===p.id))};
// how often you have been in each position on one side, to meet something else next time
export function been(S,me){const o=new Map();for(const l of Object.keys(S.ln))if(l[0]===me)for(const i of new Set(way(l)))o.set(i,(o.get(i)||0)+1);return o}
// the opponent's move: mostly what is usual, now and then something rare, and sooner what you haven't met. all: theirs()
export function pick(all,seen){const T=all.reduce((a,e)=>a+e.n,0),w=all.map(e=>((T?e.n/T:1)**.75+.002)/(1+2*(seen.get(e.to)||0)));let r=Math.random()*w.reduce((a,b)=>a+b,0),i=0;while(i<all.length-1&&(r-=w[i])>0)i++;return all[i]}
// the variations of a piece: name => the positions that have it. The pieces that branch off belong to it too, except in those that collect the rest
let NAMES=null;
export function names(p){if(!NAMES){NAMES=new Map();const rest=new Set(LIST.flatMap((_,k)=>pieces(k)).filter(q=>q.rest).map(q=>q.id)),roots=new Set(LIST.flatMap((_,k)=>pieces(k).map(q=>q.id)));for(let i=0;i<B.N;i++){const n=B.nameOf(i);if(!n||STEP.has(n))continue;const h=home(i);for(let j=i;;j=B.parent(j)){if(roots.has(j)&&(j===h||!rest.has(j))){const m=memo(NAMES,j,()=>new Map());memo(m,n,()=>[]).push(i)}if(!j)break}}}return NAMES.get(p.id)||new Map()}
// a whole castle. l: its pieces with got of all: how many climbs are done, me: the side that is next, found of names: its variations, built: does it stand. done of all: the climbs of the castle
export function castleOf(S,k){const up=S.up[k]||[],l=pieces(k).map(p=>{const[w,b]=S.gc[p.key]||[0,0],built=up.includes(p.key),all=2*MIN,n=[...names(p).keys()];return{...p,all,got:built?all:Math.min(w,MIN)+Math.min(b,MIN),me:b<w?'b':'w',built,names:n.length,found:n.filter(x=>S.vd[x]).length}});
 return{l,at:place(S,k),all:l.reduce((a,p)=>a+p.all,0),done:l.reduce((a,p)=>a+p.got,0)}}
// which piece is on which block. A castle that was finished before the pieces had places gets them in the order of the list
export function place(S,k){const at={...S.pl[k]};if(k<S.own){const on=new Set(Object.values(at)),rest=pieces(k).filter(p=>!on.has(p.key));for(let i=0;rest.length&&i<LIST[k].length;i++)at[i]??=rest.shift().key}return at}
// pieces on a block that have all their climbs now stand. Gives back the new ones
export function raise(S,k){const up=S.up[k]??=[],on=new Set(Object.values(S.pl[k]||{})),o=castleOf(S,k).l.filter(p=>on.has(p.key)&&!p.built&&p.got===p.all);up.push(...o.map(p=>p.key));return o}
export const whole=(S,k)=>(S.up[k]||[]).length>=LIST[k].length;
// a line you lost in a piece on one side, to try it again
export const lost=(S,p,me)=>S.lo.filter(o=>o.m.length>=p.path.length&&p.path.every((u,i)=>o.m[i].slice(0,4)===u)&&(!me||o.w===me));
// your finished lines in a piece
export const linesOf=(S,p)=>Object.keys(S.ln).filter(l=>through(p,l)).sort((a,b)=>S.ln[b]-S.ln[a]).map(l=>({path:cutLine(l),me:l[0]}));
// the moves that lead to the variations of a piece. next: position => {move: position after it}, on: the positions with a name
export function atlas(p){const next=new Map(),on=new Set();for(const l of names(p).values())for(const i of l){on.add(i);let id=0;for(const m of B.pathTo(i)){const to=step(id,m);if(!next.has(id))next.set(id,{});next.get(id)[m]=to;id=to}}return{next,on}}

/* ---------- older saves ---------- */
// Before S.lv 6 a piece asked for answers to the usual replies: the lines you finished count as climbs wherever they fit, and what is built stays built.
// Before S.lv 5 the pieces were bundles of openings without a place. Finished castles stay finished. In the castle being built, the pieces that have climbs get a block, the finished ones first, from the ground up
export function settle(S){if(S.lv<4)adoptClimbs(S);if(S.lv>5)return;const k=S.own;
 for(const p of LIST.flatMap((_,k)=>pieces(k))){const n=[0,0];for(const l of linesOf(S,p))n[+(l.me==='b')]++;if(n[0]+n[1])S.gc[p.key]=n.map(x=>Math.min(x,MIN))}
 if(S.lv<5&&k<8){const pl=S.pl[k]={},up=S.up[k]=[];
  for(const p of castleOf(S,k).l.filter(p=>p.got).sort((a,b)=>b.got-a.got)){const b=open(k,Object.keys(pl).filter(i=>up.includes(pl[i])).map(Number)).find(i=>!(i in pl));if(b===undefined)break;pl[b]=p.key;if(p.got===p.all)up.push(p.key)}}
 S.lv=6;if(k<8)raise(S,k)}
// Before S.lv 1 only the opening and castle of a climb are known: each one becomes a line of that opening, first as White, then as Black.
// Before S.lv 3 a line that stopped on your turn didn't say that you ended it with a good move of your own
const OLD=[100,200,400,800,1500,3000,5000,10000];
export function adoptClimbs(S){if(!S.lv)for(const[key,c]of Object.entries(S.cc)){const f=key.slice(2),lim=T/OLD[+key[0]];
  const all=me=>{const seen=new Set(),o=[],go=(id,path,in_)=>{if(seen.has(id))return;seen.add(id);in_||=fam(B.nameOf(id))===f;const l=(mover(id)===me?yours(id):kids(id)).filter(e=>e.n>=lim);if(!l.length){if(in_)o.push(path)}else for(const e of l)go(e.to,[...path,e.m],in_)};go(0,[],false);return o},left={w:all('w'),b:all('b')};
  let me='w';for(let n=0;n<c;n++){const p=left[me].find(p=>!S.ln[me+p.join('')]);if(p)S.ln[me+p.join('')]=1;me=me==='w'?'b':'w'}}
 const ln={};for(const l of Object.keys(S.ln)){const w=way(l);ln[l.endsWith('*')||!w.length||mover(w.at(-1))!==l[0]?l:l+'*']=1}S.ln=ln;S.lv=4}
