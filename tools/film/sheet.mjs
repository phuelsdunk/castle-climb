// prints films for a grader, with the board and what Stockfish says: node sheet.mjs films.json [from] [how many]. Scenes: {m: move played, g: move only imagined, back: 1 = first back to before the mistake, t: title, d: text, a: arrows, r: rings}
import fs from 'fs';import {Chess} from '../../chess.js';import {spoken} from '../../explain.js';import {seconds} from './time.mjs';
const turn=f=>{const p=f.split(' ');p[1]=p[1]==='w'?'b':'w';p[3]='-';return p.join(' ')};const [,,file,a=0,n=1e9]=process.argv,put=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}),V={p:1,n:3,b:3,r:5,q:9};
const san=(fen,l)=>{const g=new Chess(fen);return l.map(u=>put(g,u).san).join(' ')},C=c=>c==='w'?'White':'Black',ev=r=>r.mate?(r.mate>0?`mates in ${r.mate}`:`gets mated in ${-r.mate}`):(r.cp/100).toFixed(1);
JSON.parse(fs.readFileSync(file)).slice(+a,+a+ +n).forEach((o,i)=>{const start=o.fen,g=new Chess(start),pz=!!o.mv;if(pz)put(g,o.mv[0]);const base=g.fen(),me=g.turn();
 console.log(`\n=== #${+a+i+1}  ${{solved:'PUZZLE, solved',missed:'PUZZLE, missed at first',opening:'MISTAKE in an opening',game:'MISTAKE in a game'}[o.kind]}, player ${pz?'of 1200, puzzle '+o.r:o.r} plays ${C(me)}`);
 console.log(g.ascii().split('\n').slice(1,9).concat('     a  b  c  d  e  f  g  h').join('\n'));console.log('FEN '+base);
 if(pz)console.log(`their last move: ${san(start,o.mv.slice(0,1))} (from ${start})\nsolution: ${san(base,o.mv.slice(1))}${o.try?`\nthe player first tried: ${san(base,[o.try])}`:''}`);
 else console.log(`${o.past.length?`their last move: ${o.past.at(-1).slice(0,2)}-${o.past.at(-1).slice(2,4)}\n`:''}the player played: ${san(base,[o.u])} (${spoken(put(new Chess(base),o.u))}), which cost ${Math.round(o.cost)} points of winning chance`);
 for(const[k,l]of Object.entries(o.sf||{}))for(const r of l)console.log(`  [Stockfish ${k}: ${ev(r)}: ${r.line}]`);
 console.log(`film, ${seconds(o.s).toFixed(0)} seconds:`);let h=new Chess(pz?start:base);if(pz&&o.s[0]?.m!==o.mv[0])h=new Chess(base);const at0=base;
 o.s.forEach((s,k)=>{if(s.back)h=new Chess(at0);let what='-';const f=u=>{const q=new Chess(h.fen()),m=put(q,u);return`${m.san} (${C(m.color)} ${spoken(m)})`};
  if(s.m){what=f(s.m);put(h,s.m)}else if(s.g){const l=[].concat(s.g),q=new Chess(h.fen());what='~'+l.map(u=>{if(s.pass)q.load(turn(q.fen()));const m=put(q,u);return`${m.san} (${C(m.color)} ${spoken(m)})`}).join(', ')}
  const sum=s.end&&(s.won||s.lost)?` [pieces won: ${[...(s.won||'')].map(k=>({p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen'})[k]).join(', ')||'none'}; given: ${[...(s.lost||'')].map(k=>({p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen'})[k]).join(', ')||'none'}]`:'';
  console.log(`  ${k+1}. ${s.back?'<< ':''}${what} | ${s.t} | ${s.d||''}${s.more?' '+s.more:''}${sum}${s.a?.length?'  →'+s.a.map(x=>x[0]+x[1]).join(' →'):''}${s.r?.length?'  ○'+s.r.map(x=>x[0]).join(' ○'):''}`)})});
