// What a castle asks for, and its pieces.
// A castle holds the situations you meet in at least 1 of so many games (RARE) when you play your own moves. Only the opponent's choices make a position rarer, never yours.
// It is finished when you have a good answer to everything the opponent can play there, as White and as Black. One good move in a position is enough, and what you never let happen isn't asked.
// S.ln holds the climbs that went all the way: 'w' or 'b' for your side, then the book moves, then * if you ended it with a good move of your own that isn't in the book. The value is when you last finished or repeated it (1 in older saves).
// The pieces are the openings, cut by hand into chunks of about the same size. S.bt: the pieces built in each castle, in that order.
import * as B from './book.js';
import {chance} from './fish.js';
import {RARE} from './castle.js';
import {COST,fam} from './climb.js';
export const T=B.kids(0).reduce((a,e)=>a+e.n,0),mover=id=>B.depth[id]%2?'b':'w';
// a book move that costs a pawn or more is still a mistake
export const trap=(id,e)=>{const s=mover(id)==='w'?1:-1;return chance(s*B.evalOf(id))-chance(s*B.evalOf(e.to))>=COST};
const memo=(m,k,f)=>{if(!m.has(k))m.set(k,f());return m.get(k)},KIDS=new Map();
const kids=id=>id<0?[]:memo(KIDS,id,()=>{const l=B.kids(id),all=l.reduce((a,e)=>a+e.n,0);return l.map(e=>({...e,p:all?e.n/all:1/l.length}))}); // p: the share of the games. Some named lines have no games: there every reply is as likely
// your moves in a position: the whole book without the mistakes
export const yours=id=>kids(id).filter(e=>!trap(id,e));
// the opponent's replies in a castle. p: how often you get to this position. Each reply has its own p
export const replies=(id,p)=>kids(id).map(e=>({...e,p:p*e.p})),theirs=(k,id,p)=>replies(id,p).filter(e=>e.p*RARE[k]>=1);

/* ---------- the pieces ---------- */
// the smallest groups, by first moves
function group(p){const s=p.join(' '),h=x=>s.startsWith(x),c=x=>p.includes(x),r=p[3];
 if(h('e2e4 c7c5')){if(p[2]==='b1c3')return'sicNc3';if(p[2]==='c2c3')return'sicc3';if(p[2]&&p[2]!=='g1f3')return'sicrare';
  if(r==='d7d6')return p[4]==='f1b5'?'sicd6Bb5':c('a7a6')&&c('f3d4')?'najdorf':'sicd6';if(r==='b8c6')return p[4]==='f1b5'?'sicNc6Bb5':'sicNc6';return r==='e7e6'?'sice6':'sictop'}
 if(h('e2e4 e7e5')){const q='e2e4 e7e5 g1f3 b8c6';if(h(q+' f1b5'))return'ruy';if(h(q+' f1c4'))return'italian';return h(q+' d2d4')?'scotch':'opengames'}
 if(h('e2e4 c7c6'))return'caro';if(h('e2e4 e7e6'))return'french';if(h('e2e4 d7d6'))return'pirc';if(h('e2e4 d7d5'))return'scandi';if(h('e2e4'))return'e4rare';
 if(h('d2d4 g8f6 c2c4')){if(r==='g7g6')return'kid';if(r==='e7e6')return p[4]==='g2g3'?'catalan':p[4]==='g1f3'?(p[5]==='b7b6'||p[5]==='f8b4'?'queensindian':'e6Nf3'):'nimzo';return r?'benoni':'nimzo'}
 if(h('d2d4 g8f6 g1f3'))return r==='g7g6'?'Nf3g6':'Nf3quiet';if(h('d2d4 d7d5 c2c4'))return'qg';if(h('d2d4 d7d5'))return'd5quiet';if(h('d2d4'))return'london';
 if(h('c2c4'))return'english';if(h('g1f3 g8f6'))return'retiNf6';return'reti'}
// what is one piece, for wood and brick, stone and iron, bronze and silver, gold and diamond
const PIECES=[
 [['Sicilian with Nc6 or e6','sicNc6 sicNc6Bb5 sice6 sictop sicrare'],['Sicilian with d6, Closed Sicilian','sicd6 sicd6Bb5 najdorf sicNc3 sicc3'],['Ruy Lopez','ruy'],['Italian and Scotch','italian scotch'],['Petrov and open games','opengames'],['French','french'],['Caro-Kann','caro'],['Pirc and Scandinavian','pirc scandi e4rare'],
  ["Queen's Gambit",'qg'],['Nimzo and friends','nimzo catalan e6Nf3 queensindian benoni'],["King's Indian",'kid Nf3g6'],['London and quiet d4','london Nf3quiet d5quiet'],['English and Réti','english reti retiNf6']],
 [['Sicilian with d6','sicd6 sicd6Bb5 najdorf'],['Sicilian with Nc6','sicNc6 sicNc6Bb5'],['Sicilian, other lines','sice6 sicNc3 sicc3 sictop sicrare'],['Ruy Lopez','ruy'],['Italian Game','italian'],['Scotch and open games','scotch opengames'],['French','french'],['Caro-Kann','caro'],['Pirc and Scandinavian','pirc scandi e4rare'],
  ["Queen's Gambit and d4 d5",'qg d5quiet'],['Nimzo and Benoni','nimzo catalan benoni'],["Queen's Indian",'queensindian e6Nf3'],["King's Indian",'kid'],['London and quiet d4','london Nf3quiet Nf3g6'],['English','english'],['Réti and rare starts','reti retiNf6']],
 [['Najdorf and Sicilian with d6','sicd6 najdorf'],['Sicilian with Bb5','sicd6Bb5 sicNc6Bb5'],['Sicilian with Nc6','sicNc6'],['Sicilian with e6','sice6 sicrare'],['Closed and Alapin Sicilian','sicNc3 sicc3 sictop'],['Ruy Lopez','ruy'],['Italian Game','italian'],['Scotch and open games','scotch opengames'],['French','french'],['Caro-Kann','caro'],['Pirc and Scandinavian','pirc scandi e4rare'],
  ["Queen's Gambit and d4 d5",'qg d5quiet'],['Nimzo-Indian','nimzo'],["Queen's Indian",'queensindian e6Nf3'],["King's Indian and Grünfeld",'kid'],['Benoni and Catalan','benoni catalan'],['Quiet d4 with Nf3','Nf3quiet Nf3g6'],['London and rare d4','london'],['English','english'],['Réti and rare starts','reti retiNf6']],
 [['Najdorf Sicilian','najdorf'],['Sicilian with d6','sicd6'],['Sicilian with Bb5','sicd6Bb5 sicNc6Bb5'],['Sicilian with Nc6','sicNc6'],['Sicilian with e6','sice6 sicrare'],['Closed and Alapin Sicilian','sicNc3 sicc3 sictop'],['Ruy Lopez','ruy'],['Italian Game','italian'],['Scotch and open games','scotch opengames'],['French','french'],['Caro-Kann','caro'],['Pirc','pirc'],['Scandinavian and Modern','scandi e4rare'],
  ["Queen's Gambit and d4 d5",'qg d5quiet'],['Nimzo-Indian','nimzo'],["Queen's Indian and Bogo-Indian",'queensindian'],["Queen's Indian setups with d5",'e6Nf3'],["King's Indian and Grünfeld",'kid'],['Benoni and Catalan','benoni catalan'],['Quiet d4 with Nf3','Nf3quiet Nf3g6'],['London and rare d4','london'],['English','english'],['Réti with Nf6','retiNf6'],['Réti and rare starts','reti']]].map(t=>t.map(([name,g])=>({name,g:g.split(' ')})));
export const names=k=>PIECES[k>>1].map(p=>p.name);
export const pieceOf=(k,path)=>{const g=group(path);return PIECES[k>>1].findIndex(p=>p.g.includes(g))};

/* ---------- what is answered ---------- */
export const cutLine=l=>l.slice(1).match(/.{4}/g)||[];
const WALK=new Map(),NONE=[],way=l=>memo(WALK,l.slice(1),()=>{const o=[0];for(const m of cutLine(l)){const e=kids(o.at(-1)).find(e=>e.m===m);if(!e)return NONE;o.push(e.to)}return o}); // the positions of a line
const mine=(S,me)=>Object.keys(S.ln).filter(l=>l[0]===me);
// one side of a castle. see: how far a position is, along the moves you chose. tips: every line the opponent can lead you to, from the start
export function side(S,k,me){const been=new Set(),own=new Set(),M=new Map();for(const l of mine(S,me)){const w=way(l);for(const i of w)been.add(i);if(l.endsWith('*')&&w.length)own.add(w.at(-1))}
 // the moves to look at: your own as far as you have played them, else the usual one
 const next=(id,p)=>{if(mover(id)!==me)return theirs(k,id,p);if(own.has(id))return[];const l=yours(id),o=l.filter(e=>been.has(e.to));return(o.length?o:l.slice(0,1)).map(e=>({...e,p}))};
 const end=id=>mover(id)===me?own.has(id):been.has(id);
 const see=(id,p)=>{const key=id+' '+p;if(M.has(key))return M.get(key);M.set(key,{ok:false,done:0,all:1});const l=next(id,p);let r;
  if(!l.length)r={ok:end(id),done:+end(id),all:1};
  else if(mover(id)===me){let b=null;for(const e of l){const s=see(e.to,p);if(!b||s.ok>b.s.ok||s.ok===b.s.ok&&s.done>b.s.done)b={s,e}}r={...b.s,way:b.e}}
  else{r={ok:true,done:0,all:0};for(const e of l){const s=see(e.to,e.p);r.ok&&=s.ok;r.done+=s.done;r.all+=s.all}}
  M.set(key,r);return r};
 const tips=[],seen=new Set(),leaf=new Set(),go=(id,p,path)=>{const key=id+' '+p;if(seen.has(key))return;seen.add(key);const l=next(id,p),r=see(id,p);
  if(!l.length){if(!leaf.has(id)){leaf.add(id);tips.push({id,ok:r.ok,path,me})}}else if(r.way)go(r.way.to,p,[...path,r.way.m]);else for(const e of l)go(e.to,e.p,[...path,e.m])};go(0,1,[]);
 return{see,tips,ok:see(0,1).ok}}
// a whole castle. l: its pieces, first the built ones in the order you built them. half: how many come next that you have started. left: the lines still missing in a piece. done of all: the replies answered
export function castleOf(S,k){const V={w:side(S,k,'w'),b:side(S,k,'b')},t=[...V.w.tips,...V.b.tips],l=names(k).map((name,i)=>({name,i,need:0,left:[],got:0,ok:false}));
 for(const x of t){const p=l[pieceOf(k,x.path)];p.need++;x.ok?p.got++:p.left.push(x)}
 for(const p of l)p.ok=p.need>0&&!p.left.length;
 // openings you play although you don't need them: built when everything in them is answered too
 for(const me of['w','b']){const on=new Set(V[me].tips.map(x=>x.id));for(const s of mine(S,me)){const w=way(s),path=cutLine(s);if(path.length<2||!w.length||w.some(i=>on.has(i)))continue;
  const i=pieceOf(k,path),p=l[i];p.got++;if(p.need)continue;let n=path.length;while(n>2&&pieceOf(k,path.slice(0,n-1))===i)n--;
  let q=1;for(let j=0;j<n;j++)if(mover(w[j])!==me)q*=kids(w[j]).find(e=>e.m===path[j]).p;if(V[me].see(w[n],q).ok)p.ok=true}}
 const old=S.bt[k]||[],built=[...old,...l.filter(p=>p.ok&&!old.includes(p.i)).map(p=>p.i)]; // a piece that stands keeps standing
 const at=p=>{const i=built.indexOf(p.i);return i<0?100+(p.got?0:50)+p.i:i};for(const p of l)p.ok=built.includes(p.i);l.sort((a,b)=>at(a)-at(b));
 return{V,l,built,half:l.filter(p=>!p.ok&&p.got).length,all:t.length,done:t.filter(x=>x.ok).length,ok:V.w.ok&&V.b.ok}}
// the replies that lead to something you haven't answered
export const wanted=(k,id,p,V)=>theirs(k,id,p).filter(e=>!V.see(e.to,e.p).ok);
// started pieces first, the one with the least left in front, so that the castle grows from the ground up
const begun=(C,me)=>C.l.filter(p=>!p.ok&&p.got&&p.left.some(t=>!me||t.me===me)).sort((a,b)=>a.left.length-b.left.length);
export const steer=(k,id,p,C,me)=>{const o=wanted(k,id,p,C.V[me]);for(const b of begun(C,me)){const on=new Set(b.left.filter(t=>t.me===me).flatMap(t=>way(me+t.path.join('')))),f=o.filter(e=>on.has(e.to));if(f.length)return f}return o};
// what is left to do as White and as Black: in the piece to finish first, or in the whole castle when nothing is started
export const todo=C=>{const b=begun(C)[0],l=b?b.left:[...C.V.w.tips,...C.V.b.tips].filter(t=>!t.ok);return s=>l.filter(t=>t.me===s).length};
// everything known about a piece: the lines it asks for, and those you finished. {path, me, ok, key: where it is in S.ln}
export const linesOf=(S,k,C,p)=>[...[...C.V.w.tips,...C.V.b.tips].filter(t=>pieceOf(k,t.path)===p.i),...Object.keys(S.ln).map(l=>({path:cutLine(l),me:l[0],ok:true,key:l})).filter(t=>way(t.me+t.path.join('')).length&&pieceOf(k,t.path)===p.i)];
// every move that can come up in a piece of a castle, whichever moves you choose. next: position => {move: position after it}, on: the positions in the piece itself
export function atlas(k,i){const next=new Map(),on=new Set(),late=PIECES[k>>1][i].g.includes('najdorf');
 for(const me of['w','b']){const best=new Map([[0,1]]);let now=new Map([[0,{p:1,path:[]}]]);
  while(now.size){const then=new Map();for(const[id,{p,path}]of now)for(const e of mover(id)===me?yours(id).map(e=>({...e,p})):theirs(k,id,p)){const q=[...path,e.m],here=pieceOf(k,q)===i;
    if(q.length>5&&!here&&!(late&&group(q)==='sicd6'))continue; // from here on it stays in another piece
    if(!next.has(id))next.set(id,{});next.get(id)[e.m]=e.to;if(here)on.add(e.to);if(e.p>(best.get(e.to)||0)){best.set(e.to,e.p);then.set(e.to,{p:e.p,path:q})}}
   now=then}}
 return{next,on}}
// brings an older save up to date. Before S.lv 1 only the opening and castle of a climb are known: each one becomes a line of that opening, first as White, then as Black.
// Before S.lv 3 a line that stopped on your turn didn't say that you ended it with a good move of your own
const OLD=[100,200,400,800,1500,3000,5000,10000];
export function adoptClimbs(S){if(!S.lv)for(const[key,c]of Object.entries(S.cc)){const f=key.slice(2),lim=T/OLD[+key[0]];
  const all=me=>{const seen=new Set(),o=[],go=(id,path,in_)=>{if(seen.has(id))return;seen.add(id);in_||=fam(B.nameOf(id))===f;const l=(mover(id)===me?yours(id):kids(id)).filter(e=>e.n>=lim);if(!l.length){if(in_)o.push(path)}else for(const e of l)go(e.to,[...path,e.m],in_)};go(0,[],false);return o},left={w:all('w'),b:all('b')};
  let me='w';for(let n=0;n<c;n++){const p=left[me].find(p=>!S.ln[me+p.join('')]);if(p)S.ln[me+p.join('')]=1;me=me==='w'?'b':'w'}}
 const ln={};for(const l of Object.keys(S.ln)){const w=way(l);ln[l.endsWith('*')||!w.length||mover(w.at(-1))!==l[0]?l:l+'*']=1}S.ln=ln;S.lv=4}
