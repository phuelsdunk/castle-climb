// Reads the opening book. TREE holds 6 numbers per position, in reading order: from, to, depth, games x 2, evaluation.
// LINKS are the transpositions, TAGS say which position has which name. Position 0 is the start.
import {FAMS,NAMES,TAGS,SIZE,PACK} from './book-data.js';
import {inflate,rows} from './pack.js';
const [n,m]=SIZE,all=inflate(Uint8Array.from(atob(PACK),c=>c.charCodeAt(0)),n*6+m*10),TREE=rows(all,n,6,1),LINKS=rows(all.subarray(n*6),m,10,4);
const V='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',tags=Uint8Array.from(TAGS,c=>V.indexOf(c));
const v=(s,i)=>s[i],v3=(s,i)=>v(s,i)*4096+v(s,i+1)*64+v(s,i+2),games=(s,i)=>{const x=v(s,i)*64+v(s,i+1);return(x&255)*2**(x>>8)};
const sq=n=>'abcdefgh'[n&7]+((n>>3)+1),uci=(s,i)=>sq(v(s,i))+sq(v(s,i+1));
export const N=TREE.length/6+1,depth=new Uint8Array(N);
const end=new Uint32Array(N).fill(N),up=new Int32Array(N).fill(-1);
{const st=[0];for(let i=1;i<N;i++){const d=v(TREE,i*6-4);depth[i]=d;up[i]=st[d-1];for(let k=st.length-1;k>=d;k--)end[st[k]]=i;st.length=d;st[d]=i}} // end: the first position after this branch
const out=new Map(),add=(m,k,x)=>m.has(k)?m.get(k).push(x):m.set(k,[x]);
for(let i=0;i<LINKS.length;i+=10){const a=v3(LINKS,i),to=v3(LINKS,i+5);add(out,a,{m:uci(LINKS,i+3),to,n:games(LINKS,i+8),link:true})}
const move=i=>uci(TREE,i*6-6);
// the book moves in a position, the most played first. m: 'e2e4', to: the position after it, n: in how many games
export function kids(i){if(i<0)return[];const l=[...(out.get(i)||[])];for(let c=i+1;c<end[i];c=end[c])l.push({m:move(c),to:c,n:games(TREE,c*6-3)});return l.sort((a,b)=>b.n-a.n)}
export const rating=i=>i?v(TREE,i*6-1):0; // as it is stored, for tools/book/grow.py
export const evalOf=i=>{if(!i)return 30;const x=rating(i)-31,a=Math.abs(x);return Math.sign(x)*(a<=15?a*10:150+(a-15)*30)}; // for White, in hundredths of a pawn
export const names=['',...NAMES.map(s=>{const[f,r]=s.split('~');return FAMS[+f]+(r?': '+r:'')})];
const tag=new Map();
for(let i=0;i<tags.length;i+=5)tag.set(v3(tags,i),v(tags,i+3)*64+v(tags,i+4));
export const nameOf=i=>names[tag.get(i)||0];
export const parent=i=>up[i];
export const pathTo=id=>{const p=[];for(;id>0;id=up[id])p.unshift(move(id));return p};
const within=(n,t)=>n===t||n.startsWith(t+':')||n.startsWith(t+',');
const hits=t=>{const ok=names.map(n=>n!==''&&within(n,t));return[...tag].filter(([,n])=>ok[n]).map(([id])=>id)};
export const rootOf=t=>hits(t).reduce((a,b)=>!a||depth[b]<depth[a]?b:a,0);
