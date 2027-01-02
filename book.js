// The opening book, unpacked from data/ (pack.js). TREE holds 6 numbers per position, in reading order: from, to, depth, games x 2, evaluation.
// LINKS are the transpositions, 5 numbers each: from which position, from, to, to which position, games. TAGS say which position has which name. Position 0 is the start.
// Names: github.com/lichess-org/chess-openings (CC0). Moves and counts: made from the Lichess broadcast database, database.lichess.org (CC BY-SA 4.0). Changed: only common moves are kept,
// merged by position and evaluated with Stockfish. The book is shared under CC BY-SA 4.0: creativecommons.org/licenses/by-sa/4.0
import {json,unpack,early} from './pack.js';
import {Chess} from './chess.js';
const [{FAMS,NAMES,TAGS},[TREE,LINKS]]=await Promise.all([json('names'),early??unpack('book')]);
const V='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',tags=Uint8Array.from(TAGS,c=>V.indexOf(c));
const v=(s,i)=>s[i],v3=(s,i)=>v(s,i)*4096+v(s,i+1)*64+v(s,i+2),count=x=>(x&255)*2**(x>>8);
const sq=n=>'abcdefgh'[n&7]+((n>>3)+1),uci=(s,i)=>sq(v(s,i))+sq(v(s,i+1));
export const N=TREE.length/6+1,depth=new Uint8Array(N);
const end=new Uint32Array(N).fill(N),up=new Int32Array(N).fill(-1);
{const st=[0];for(let i=1;i<N;i++){const d=v(TREE,i*6-4);depth[i]=d;up[i]=st[d-1];for(let k=st.length-1;k>=d;k--)end[st[k]]=i;st.length=d;st[d]=i}} // end: the first position after this branch
const out=new Map(),add=(m,k,x)=>m.has(k)?m.get(k).push(x):m.set(k,[x]);
for(let i=0;i<LINKS.length;i+=5)add(out,LINKS[i],{m:uci(LINKS,i+1),to:LINKS[i+3],n:count(LINKS[i+4]),link:true});
const move=i=>uci(TREE,i*6-6);
// the book moves in a position, the most played first. m: 'e2e4', to: the position after it, n: in how many games
export function kids(i){if(i<0)return[];const l=[...(out.get(i)||[])];for(let c=i+1;c<end[i];c=end[c])l.push({m:move(c),to:c,n:count(TREE[c*6-3]*64+TREE[c*6-2])});return l.sort((a,b)=>b.n-a.n)}
export const evalOf=i=>{if(!i)return 30;const x=v(TREE,i*6-1)-31,a=Math.abs(x);return Math.sign(x)*(a<=15?a*10:150+(a-15)*30)}; // for White, in hundredths of a pawn
export const names=['',...NAMES.map(s=>{const[f,r]=s.split('~');return FAMS[+f]+(r?': '+r:'')})];
const tag=new Map();
for(let i=0;i<tags.length;i+=5)tag.set(v3(tags,i),v(tags,i+3)*64+v(tags,i+4));
export const nameOf=i=>names[tag.get(i)||0];
export const parent=i=>up[i];
export const pathTo=id=>{const p=[];for(;id>0;id=up[id])p.unshift(move(id));return p};
// The position with this board, however you got there, or -1. Each board of the book gets a number once (HASH), and a match is played out to be sure: castling and en passant count too
const Z=Int32Array.from({length:768},()=>Math.random()*2**32),z=(p,s)=>Z['PNBRQKpnbrqk'.indexOf(p)*64+s],FOUND=new Map();let HASH=null;
const same=fen=>fen.split(' ').slice(0,4).join(' ');
const start=fen=>{const b=Array(64).fill('');fen.split(' ')[0].split('/').forEach((r,y)=>{let x=0;for(const c of r)if(c>0)x+=+c;else b[(7-y)*8+x++]=c});return b},sum=b=>b.reduce((h,p,s)=>p?h^z(p,s):h,0);
function hashes(){HASH=new Int32Array(N);const B=[start(new Chess().fen())];HASH[0]=sum(B[0]);
 for(let i=1;i<N;i++){const d=depth[i],b=B[d]=B[d-1].slice(),f=v(TREE,i*6-6),t=v(TREE,i*6-5);let h=HASH[up[i]];const put=(s,p)=>{if(b[s])h^=z(b[s],s);if(p)h^=z(p,s);b[s]=p},p=b[f],pawn=p==='P'||p==='p';
  if(pawn&&(t-f)%8&&!b[t])put((f&56)+(t&7),''); // en passant
  put(f,'');put(t,pawn&&(t<8||t>55)?p==='P'?'Q':'q':p);
  if((p==='K'||p==='k')&&Math.abs(t-f)===2){const r=t>f?f+3:f-4,k=b[r];put(r,'');put((f+t)/2,k)} // castling
  HASH[i]=h}}
export function find(fen){const k=same(fen);if(!FOUND.has(k)){if(!HASH)hashes();const h=sum(start(fen));let i=-1;
  while((i=HASH.indexOf(h,i+1))>=0){const c=new Chess();for(const m of pathTo(i))c.move({from:m.slice(0,2),to:m.slice(2,4),promotion:'q'});if(same(c.fen())===k)break}
  FOUND.set(k,i)}return FOUND.get(k)}
const within=(n,t)=>n===t||n.startsWith(t+':')||n.startsWith(t+',');
const hits=t=>{const ok=names.map(n=>n!==''&&within(n,t));return[...tag].filter(([,n])=>ok[n]).map(([id])=>id)};
export const rootOf=t=>hits(t).reduce((a,b)=>!a||depth[b]<depth[a]?b:a,0);
