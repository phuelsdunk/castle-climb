// what the app says today after a mistake, as a film of one scene: for the first measurement. The same questions to Stockfish as weigh() in openings.js
import {Chess} from '../../chess.js';import {explain,skipped,answered,play} from '../../explain.js';import {film as puzzle} from './film.mjs';
export async function before(E,o){const{fen,u,past}=o,c=new Chess(fen);play(c,u);const end=c.isGameOver(),one=async(f,nodes=300000)=>f&&!new Chess(f).isGameOver()?(await E.ask(f,{nodes}))[0]:null,a=await one(fen),z=end?null:await one(c.fen()),how={past,bad:true,seed:past.length,good:await E.ask(fen,{n:4,nodes:150000}),threat:await one(skipped(Chess,fen),80000)};
 let e=explain(Chess,fen,u,a,z,how);if(z&&e.thin)e=explain(Chess,fen,u,a,z,{...how,next:await one(answered(Chess,c.fen(),z),80000)});
 return[{m:u,t:'Good try, but there\'s better',d:`${e.text||''}${e.better?' '+e.better:''}`.trim(),a:z?[[z.pv[0].slice(0,2),z.pv[0].slice(2,4),'r']]:[]}]}
