// the app's own Stockfish in Node. ask(fen, {nodes, n, only}): the best n moves, [{u, cp, mate, pv, depth}], seen by the side to move, like fish.many() in the app.
// A number of nodes instead of a time, and an empty memory before each question, so that the same question always gets the same answer.
import {spawn} from 'child_process';
import {Chess} from '../../chess.js';
const APP=new URL('../../stockfish-19-lite-single.js',import.meta.url).pathname;
export function engine(native=false){const p=native?spawn('/usr/games/stockfish'):spawn('node',[APP]);let buf='',hear=()=>{};const E={nodes:0,asked:0};
 p.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){hear(buf.slice(0,i));buf=buf.slice(i+1)}});let line=Promise.resolve();
 E.ask=(fen,{nodes=100000,n=1,only}={})=>line=line.then(()=>new Promise((ok,no)=>{const c=new Chess(fen),o=c.turn()==='w'?'b':'w',k=c.findPiece({type:'k',color:o})[0];if(c.isAttacked(k,c.turn()))return no(Error('impossible position'));if(c.isGameOver())return ok([]);
  const all={};hear=l=>{const m=/ depth (\d+) .*?(?:multipv (\d+) )?score (cp|mate) (-?\d+)(.*?) nodes (\d+).* pv (.+)/.exec(l);if(m&&!/bound/.test(m[5]))all[m[2]||1]={cp:m[3]==='cp'?+m[4]:m[4]>0?3000:-3000,mate:m[3]==='mate'?+m[4]:0,pv:m[7].trim().split(' '),u:m[7].split(' ')[0],depth:+m[1]};if(m)E.last=+m[6];
   if(l.startsWith('bestmove')){hear=()=>{};E.nodes+=E.last||0;E.asked++;ok(Object.entries(all).sort((a,b)=>a[0]-b[0]).map(e=>e[1]))}};
  p.stdin.write(`setoption name MultiPV value ${n}\nucinewgame\nposition fen ${fen}\ngo nodes ${nodes}${only?' searchmoves '+only.join(' '):''}\n`)}));
 // every move with its score at each depth, like fish.depths(): what human.js needs
 E.depths=fen=>line=line.then(()=>new Promise(ok=>{const s={};hear=l=>{const m=/ depth (\d+) .*score (cp|mate) (-?\d+)(.*?) nodes .* pv (\S+)/.exec(l);if(m&&!/bound/.test(m[4]))(s[m[5]]||=[])[m[1]-1]=m[2]==='cp'?+m[3]:m[3]>0?30000-m[3]:-30000-m[3];if(l.startsWith('bestmove')){hear=()=>{};ok(s)}};p.stdin.write(`setoption name MultiPV value 256\nucinewgame\nposition fen ${fen}\ngo depth 8\n`)}));
 E.quit=()=>p.kill();return E}
export const chance=cp=>100/(1+Math.exp(-.00368208*cp));
// runs f(item, engine) on every item with four engines side by side
export async function each(l,f,native=false,par=4){let i=0;await Promise.all(Array.from({length:par},async()=>{const E=engine(native);while(i<l.length){const k=i++;await f(l[k],E,k)}E.quit()}))}
