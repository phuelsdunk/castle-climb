// Stockfish in a worker of its own. One search at a time; null where it cannot run.
// A result: {cp, mate, pv, best, depth}, seen by the side to move. mate: moves to mate, minus when the side to move gets mated, 0 for none.
let w,ready,line=Promise.resolve(),hear=()=>{};
export const start=()=>ready??=new Promise(ok=>{try{w=new Worker('stockfish-19-lite-single.js');w.onerror=()=>ok(false);setTimeout(()=>ok(false),25000);
 w.onmessage=e=>{const t=String(e.data);if(t.startsWith('uciok'))ok(true);hear(t)};w.postMessage('uci')}catch{ok(false)}});
const read=l=>{const m=/ score (cp|mate) (-?\d+)/.exec(l);if(!m||/(upper|lower)bound/.test(l))return null;const v=/ pv (.+)/.exec(l),k=/ multipv (\d+)/.exec(l),d=/ depth (\d+)/.exec(l);return{cp:m[1]==='cp'?+m[2]:m[2]>0?3000:-3000,mate:m[1]==='mate'?+m[2]:0,pv:v?v[1].trim().split(' '):[],k:k?+k[1]:1,depth:d?+d[1]:0}};
const go=(fen,cmd,ms,set=[],unset=[])=>new Promise(ok=>{let all={},full={},top=0;const end=v=>{clearTimeout(t);hear=()=>{};for(const o of unset)w.postMessage('setoption name '+o);ok(v)};const t=setTimeout(()=>{w.postMessage('stop');end(null)},ms+15000);
 hear=l=>{const r=read(l);if(r){if(r.k===1)all={};all[r.k]=r;const c=Object.keys(all).length;if(c>=top){top=c;full={...all}}}if(l.startsWith('bestmove')){const b=l.split(' ')[1];end({best:/^[a-h]/.test(b)?b:null,all:Object.values(full)})}};
 for(const o of set)w.postMessage('setoption name '+o);w.postMessage('position fen '+fen);w.postMessage(cmd)});
const queue=f=>line=line.then(async()=>await start()?f():null).catch(()=>null);
const one=r=>r&&{cp:0,mate:0,pv:[],depth:0,...r.all[0],best:r.best};
export const ask=(fen,ms,only,deep=16)=>queue(async()=>one(await go(fen,`go depth ${deep} movetime ${ms}`+(only?' searchmoves '+only:''),ms)));
// like ask, but a slow device gets more time until the search is deep enough to trust
export const sure=(fen,ms,only,deep=18,least=14)=>queue(async()=>{const r=one(await go(fen,`go depth ${deep} movetime ${ms}`+(only?' searchmoves '+only:''),ms));if(!r||r.depth>=least||r.mate||r.pv.length<2)return r;return one(await go(fen,`go depth ${least} movetime 7000`+(only?' searchmoves '+only:''),7000))||r});
// the best few moves, or the given ones, each with its own rating: [{u, cp, mate, pv, depth}], best first
export const many=(fen,n,ms,only)=>queue(async()=>{const r=await go(fen,`go depth 16 movetime ${ms}`+(only?' searchmoves '+only.join(' '):''),ms,['MultiPV value '+n],['MultiPV value 1']);return r&&r.all.filter(x=>x.pv[0]).sort((a,b)=>a.k-b.k).map(x=>({...x,u:x.pv[0]}))});
// cut the running search short, when nobody waits for it any more
export const halt=()=>w?.postMessage('stop');
// a move by an opponent of about this rating. Stockfish's own setting starts at 1320; below that it weighs its best moves with an error that grows as the rating falls
export const NOISE=e=>40+Math.max(0,1500-e)*.42;
const bell=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());
export const choose=(all,elo,rnd=bell)=>all.map(r=>[Math.max(-1200,Math.min(1200,r.cp))+rnd()*NOISE(elo),r.pv[0]]).sort((a,b)=>b[0]-a[0])[0]?.[1];
export const bot=(fen,elo)=>queue(async()=>{if(elo>=1320)return(await go(fen,'go movetime 250',250,['UCI_LimitStrength value true','UCI_Elo value '+Math.min(3190,Math.round(elo))],['UCI_LimitStrength value false']))?.best;
 const r=await go(fen,'go depth 6 movetime 600',600,['MultiPV value 24'],['MultiPV value 1']);return r&&(choose(r.all,elo)||r.best)});
// the chance to win, 0 to 100, from an evaluation (the formula of Lichess)
export const chance=cp=>100/(1+Math.exp(-.00368208*cp));
