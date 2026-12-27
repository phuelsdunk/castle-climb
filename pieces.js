// What a castle asks for, and its pieces.
// A castle holds the book moves of one rarity. It is finished when you have a good answer to everything the opponent can play, as White and as Black. Your own moves are up to you:
// one good move in a position is enough, and what you never let happen isn't asked. S.ln holds the climbs that went all the way: 'w' or 'b' for your side, then the moves.
// The pieces are the openings, cut by hand into chunks of about the same size. S.bt: the pieces built in each castle, in that order.
import * as B from './book.js';
import {chance} from './fish.js';
import {RARE} from './castle.js';
import {COST,fam} from './climb.js';
export const T=B.kids(0).reduce((a,e)=>a+e.n,0),mover=id=>B.depth[id]%2?'b':'w';
// a book move that costs a pawn or more is still a mistake
export const trap=(id,e)=>{const s=mover(id)==='w'?1:-1;return chance(s*B.evalOf(id))-chance(s*B.evalOf(e.to))>=COST};
const memo=(m,k,f)=>{if(!m.has(k))m.set(k,f());return m.get(k)},KIDS=RARE.map(()=>new Map());
export const kids=(k,id)=>id<0?[]:memo(KIDS[k],id,()=>B.kids(id).filter(e=>e.n>=T/RARE[k]));
// the moves that count in a position: all of the opponent's, your own without the mistakes
export const open=(k,id,me)=>mover(id)===me?kids(k,id).filter(e=>!trap(id,e)):kids(k,id);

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
const WALK=new Map(),walk=l=>memo(WALK,l.slice(1),()=>{let id=0;for(const m of cutLine(l)){const e=B.kids(id).find(e=>e.m===m);if(!e)return-1;id=e.to}return id});
const mine=(S,me)=>Object.keys(S.ln).filter(l=>l[0]===me);
// one side of a castle. see: how far a position is, along the moves you chose. tips: every line the opponent can lead you to, from the start
export function side(S,k,me){const E=new Set(mine(S,me).map(walk)),M=new Map();
 const see=id=>{if(M.has(id))return M.get(id);M.set(id,{ok:false,done:0,all:1});const l=open(k,id,me);let r;
  if(!l.length)r={ok:E.has(id),done:+E.has(id),all:1};
  else if(mover(id)===me){let b=null;for(const e of l){const s=see(e.to);if(!b||s.ok>b.s.ok||s.ok===b.s.ok&&s.done>b.s.done)b={s,e}}r={...b.s,way:b.e}}
  else{r={ok:true,done:0,all:0};for(const e of l){const s=see(e.to);r.ok&&=s.ok;r.done+=s.done;r.all+=s.all}}
  M.set(id,r);return r};
 const tips=[],seen=new Set(),go=(id,path)=>{if(seen.has(id))return;seen.add(id);const l=open(k,id,me),r=see(id);
  if(!l.length)tips.push({id,ok:r.ok,path,me});else if(r.way)go(r.way.to,[...path,r.way.m]);else for(const e of l)go(e.to,[...path,e.m])};go(0,[]);
 return{see,tips,ok:see(0).ok}}
// a whole castle. l: its pieces, first the built ones in the order you built them. left: the lines still missing in a piece. done of all: the replies answered
export function castleOf(S,k){const V={w:side(S,k,'w'),b:side(S,k,'b')},t=[...V.w.tips,...V.b.tips],l=names(k).map((name,i)=>({name,i,need:0,left:[],got:0,ok:false}));
 for(const x of t){const p=l[pieceOf(k,x.path)];p.need++;x.ok?p.got++:p.left.push(x)}
 for(const p of l)p.ok=p.need>0&&!p.left.length;
 // openings you play although you don't need them: built when everything in them is answered too
 for(const me of['w','b']){const on=new Set(V[me].tips.map(x=>x.id));for(const s of mine(S,me)){const id=walk(s),path=cutLine(s);if(id<0||on.has(id)||open(k,id,me).length)continue;
  const i=pieceOf(k,path),p=l[i];p.got++;if(p.need)continue;let n=path.length;while(n>1&&pieceOf(k,path.slice(0,n-1))===i&&n>2)n--;if(V[me].see(walk(me+path.slice(0,n).join(''))).ok)p.ok=true}}
 const old=S.bt[k]||[],built=[...old,...l.filter(p=>p.ok&&!old.includes(p.i)).map(p=>p.i)]; // a piece that stands keeps standing
 const at=p=>{const i=built.indexOf(p.i);return i<0?100+(p.got?0:50)+p.i:i};for(const p of l)p.ok=built.includes(p.i);l.sort((a,b)=>at(a)-at(b));
 return{V,l,built,all:t.length,done:t.filter(x=>x.ok).length,ok:V.w.ok&&V.b.ok}}
// the replies that lead to something you haven't answered
export const wanted=(k,id,V)=>kids(k,id).filter(e=>!V.see(e.to).ok);
// climbs from before all this: only their opening and castle are known. Each one becomes a line of that opening, first as White, then as Black
export function adoptClimbs(S){for(const[key,c]of Object.entries(S.cc)){const k=+key[0],f=key.slice(2);
  const all=me=>{const seen=new Set(),o=[],go=(id,path,in_)=>{if(seen.has(id))return;seen.add(id);in_||=fam(B.nameOf(id))===f;const l=open(k,id,me);if(!l.length){if(in_)o.push(path)}else for(const e of l)go(e.to,[...path,e.m],in_)};go(0,[],false);return o},left={w:all('w'),b:all('b')};
  let me='w';for(let n=0;n<c;n++){const V=side(S,k,me),on=new Set(V.tips.filter(x=>!x.ok).map(x=>x.path.join(''))),l=left[me].filter(p=>!S.ln[me+p.join('')]),p=l.find(p=>on.has(p.join('')))||l[0];if(p)S.ln[me+p.join('')]=1;me=me==='w'?'b':'w'}}}
