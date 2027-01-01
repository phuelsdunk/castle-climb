// makes the films of a list of cases: node make.mjs cases.jsonl out.json [before]. before: what the app shows today
import fs from 'fs';import {Chess} from '../../chess.js';import {engine,each} from './sf.mjs';import {before} from './before.mjs';import {film as puzzle,engine as old} from './film.mjs';
import {missed} from './missed.mjs';
const [,,src,out,was]=process.argv,l=fs.readFileSync(src,'utf8').trim().split('\n').map(JSON.parse),put=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const M=was?null:await import('./mistake.mjs'),O=new Map(),ms=[];
const lines=async(E,fen)=>{const g=new Chess(fen);if(g.isGameOver())return[];return(await E.ask(fen,{n:3,nodes:500000})).map(r=>{const h=new Chess(fen);return{cp:r.cp,mate:r.mate,line:r.pv.slice(0,9).map(u=>put(h,u).san).join(' ')}})};
const facts=new Map();await each(l,async(o,E,i)=>{const g=new Chess(o.fen);if(o.mv)put(g,o.mv[0]);const f=g.fen(),u=o.u||o.try;o.sf={'before the move':await lines(E,f)};if(u){put(g,u);o.sf['after the move, the other side']=await lines(E,g.fen())}},true);
await each(l,async(o,E)=>{if(!O.has(E))O.set(E,old());const Q=O.get(E);E.nodes=0;const t=Date.now();try{
 if(!o.mv)o.s=was?await before(E,o):await M.mistake(E,o);
 else if(was)o.s=[...(o.try?await before(E,{fen:(()=>{const g=new Chess(o.fen);put(g,o.mv[0]);return g.fen()})(),u:o.try,past:[]}):[]).map(s=>({...s,t:'Why not?'})),...(await puzzle(Q,o)).map((s,i)=>!i&&o.try?{...s,back:1}:s)];
 else o.s=await missed(E,Q,o);o.nodes=E.nodes;ms.push(Date.now()-t)}catch(e){console.log('ERR',o.id,e.stack.slice(0,400))}});
O.forEach(e=>e.quit());const ok=l.filter(o=>o.s);fs.writeFileSync(out,'[\n'+ok.map(o=>JSON.stringify(o)).join(',\n')+'\n]');ms.sort((a,b)=>a-b);console.log(ok.length,'films, half are ready in',ms[ms.length>>1],'ms');
