// draws puzzles that no graded round has used: node tries.mjs SEED HOW_MANY out.jsonl. Every second one gets a wrong first try, the kind a player of 1200 makes: drawn with human.js, and Stockfish must call it a mistake.
import fs from 'fs';import {Chess} from '../../chess.js';import {features,chances} from '../../human.js';import {WEIGHTS} from '../../human-book.js';import {each,chance} from './sf.mjs';
let s=+process.argv[2];const rnd=()=>(s=s*16807%2147483647)/2147483647,N=+process.argv[3],D=new URL('../../puzzles/',import.meta.url).pathname,R=new URL('rounds/',import.meta.url).pathname,all=new Map(),used=new Set();
for(const f of fs.readdirSync(D).filter(f=>f!=='index.json'))for(const r of JSON.parse(fs.readFileSync(D+f)))if(r[3]<1900)all.set(r[0],r);
for(const f of fs.readdirSync(R).filter(f=>/^r\d\.json$/.test(f)))for(const o of JSON.parse(fs.readFileSync(R+f)))used.add(o.id);
const P=[...all.values()].filter(r=>!used.has(r[0])),pick=new Set;while(pick.size<N)pick.add(P[rnd()*P.length|0]);const l=[...pick].map((r,i)=>({r,x:[rnd(),rnd(),rnd()],miss:i%2})),out=[];
const put=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
await each(l,async({r:[id,fen,mv,r,th],x,miss},E,i)=>{mv=mv.split(' ');const o={id,kind:miss?'missed':'solved',fen,mv,r,th};out[i]=o;if(!miss)return;const g=new Chess(fen);put(g,mv[0]);const f=g.fen(),sc=await E.depths(f);let c=chances(features(g,sc,mv[0]),1200,WEIGHTS).filter(m=>{const h=new Chess(f);put(h,m.u);return m.u!==mv[1]&&!h.isCheckmate()});
 for(const q of x){const z=c.reduce((a,m)=>a+m.p,0);let t=q*z;const m=c.find(m=>(t-=m.p)<0);if(!m)break;c=c.filter(k=>k!==m);const h=new Chess(f);put(h,m.u);const[a]=await E.ask(f,{nodes:200000}),b=h.isGameOver()?0:-(await E.ask(h.fen(),{nodes:200000}))[0].cp;if(chance(a.cp)-chance(b)>=10){o.try=m.u;o.cost=chance(a.cp)-chance(b);break}}
 if(!o.try)o.kind='solved'});
fs.writeFileSync(process.argv[4],out.map(o=>JSON.stringify(o)).join('\n')+'\n');console.log(out.length,out.filter(o=>o.try).length,'with a try')
