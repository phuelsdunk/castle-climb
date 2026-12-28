// Reads the opening book. TREE holds 6 letters per position, in reading order: from, to, depth, games x 2, evaluation.
// LINKS are the transpositions, TAGS say which position has which name. Position 0 is the start.
import {FAMS,NAMES,TAGS,LINKS,TREE} from './book-data.js';
const V=new Uint8Array(128);[...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'].forEach((c,i)=>V[c.charCodeAt(0)]=i);
const v=(s,i)=>V[s.charCodeAt(i)],v3=(s,i)=>v(s,i)*4096+v(s,i+1)*64+v(s,i+2),games=(s,i)=>{const x=v(s,i)*64+v(s,i+1);return(x&255)*2**(x>>8)};
const sq=n=>'abcdefgh'[n&7]+((n>>3)+1),uci=(s,i)=>sq(v(s,i))+sq(v(s,i+1));
export const N=TREE.length/6+1,depth=new Uint8Array(N);
const end=new Uint32Array(N).fill(N),up=new Int32Array(N).fill(-1);
{const st=[0];for(let i=1;i<N;i++){const d=v(TREE,i*6-4);depth[i]=d;up[i]=st[d-1];for(let k=st.length-1;k>=d;k--)end[st[k]]=i;st.length=d;st[d]=i}} // end: the first position after this branch
const out=new Map(),into=new Map(),add=(m,k,x)=>m.has(k)?m.get(k).push(x):m.set(k,[x]);
for(let i=0;i<LINKS.length;i+=10){const a=v3(LINKS,i),to=v3(LINKS,i+5);add(out,a,{m:uci(LINKS,i+3),to,n:games(LINKS,i+8),link:true});add(into,to,a)}
const move=i=>uci(TREE,i*6-6);
// the book moves in a position, the most played first. m: 'e2e4', to: the position after it, n: in how many games
export function kids(i){if(i<0)return[];if(i<0)return[];const l=[...(out.get(i)||[])];for(let c=i+1;c<end[i];c=end[c])l.push({m:move(c),to:c,n:games(TREE,c*6-3)});return l.sort((a,b)=>b.n-a.n)}
export const evalOf=i=>{if(!i)return 30;const x=v(TREE,i*6-1)-31,a=Math.abs(x);return Math.sign(x)*(a<=15?a*10:150+(a-15)*30)}; // for White, in hundredths of a pawn
export const names=['',...NAMES.map(s=>{const[f,r]=s.split('~');return FAMS[+f]+(r?': '+r:'')})];
const tag=new Map(),at=names.map(()=>0);
for(let i=0;i<TAGS.length;i+=5){const id=v3(TAGS,i),n=v(TAGS,i+3)*64+v(TAGS,i+4);tag.set(id,n);if(!at[n]||depth[id]<depth[at[n]])at[n]=id}
export const nameOf=i=>names[tag.get(i)||0];
export const parent=i=>up[i];
export const pathTo=id=>{const p=[];for(;id>0;id=up[id])p.unshift(move(id));return p};
const within=(n,t)=>n===t||n.startsWith(t+':')||n.startsWith(t+',');
const hits=t=>{const ok=names.map(n=>n!==''&&within(n,t));return[...tag].filter(([,n])=>ok[n]).map(([id])=>id)};
export const rootOf=t=>hits(t).reduce((a,b)=>!a||depth[b]<depth[a]?b:a,0);
// The way to an opening. doors: where it begins. way: what leads to a door with no move wasted, in any order of moves.
export function route(t){if(!t)return null;const h=hits(t),all=new Set(h),first=depth[rootOf(t)],doors=new Set();
 for(const i of h){if(depth[i]>first+2)continue;let p=up[i];while(p>=0&&!all.has(p))p=up[p];if(p<0)doors.add(i)}
 const way=new Set(doors),todo=[...doors];while(todo.length){const i=todo.pop();for(const p of[up[i],...(into.get(i)||[])])if(p>=0&&depth[p]===depth[i]-1&&!way.has(p)){way.add(p);todo.push(p)}}
 return{doors,way}}
// the opening families with their number of names, by first moves
export const families=(()=>{const f={};names.forEach((n,i)=>{if(!n)return;const k=n.split(': ')[0],o=f[k]??={name:k,id:at[i],n:0};o.n++;if(depth[at[i]]<depth[o.id])o.id=at[i]});return f})();
export const search=q=>{const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').toLowerCase(),w=plain(q).split(/\s+/).filter(Boolean);return w.length?names.filter(n=>n&&w.every(x=>plain(n).includes(x))).sort((a,b)=>a.length-b.length):[]};
