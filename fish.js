// Stockfish in a worker of its own. ask() gives {cp,best}: cp for the side to move, best as 'e2e4'. null where it cannot run.
let w,ready,line=Promise.resolve(),hear=()=>{};
export const start=()=>ready??=new Promise(ok=>{try{w=new Worker('stockfish-19-lite-single.js');w.onerror=()=>ok(false);setTimeout(()=>ok(false),25000);
 w.onmessage=e=>{const t=String(e.data);if(t.startsWith('uciok'))ok(true);hear(t)};w.postMessage('uci')}catch{ok(false)}});
const run=(fen,ms,only)=>new Promise(ok=>{let cp=0;const t=setTimeout(()=>{hear=()=>{};ok(null)},ms+15000);
 hear=l=>{const m=/ score (cp|mate) (-?\d+)/.exec(l);if(m)cp=m[1]==='cp'?+m[2]:m[2]>0?3000:-3000;
  if(l.startsWith('bestmove')){clearTimeout(t);hear=()=>{};const b=l.split(' ')[1];ok({cp,best:/^[a-h]/.test(b)?b:null})}};
 w.postMessage('position fen '+fen);w.postMessage(`go depth 16 movetime ${ms}`+(only?' searchmoves '+only:''))});
export const ask=(fen,ms,only)=>line=line.then(async()=>await start()?run(fen,ms,only):null);
// the chance to win, 0 to 100, from an evaluation (the formula of Lichess)
export const chance=cp=>100/(1+Math.exp(-.00368208*cp));
