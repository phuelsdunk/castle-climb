// Stockfish in a worker of its own. One search at a time; null where it cannot run, or as long as it is still loading after 25 seconds.
// A result: {cp, mate, pv, best, depth}, seen by the side to move. mate: moves to mate, minus when the side to move gets mated, 0 for none.
let w,ready,line=Promise.resolve(),hear=()=>{};
export const start=()=>ready??=new Promise(ok=>{try{w=new Worker('stockfish-19-lite-single.js');w.onerror=()=>ok(false);setTimeout(()=>ok(false),25000);
 w.onmessage=e=>{const t=String(e.data);if(t.startsWith('uciok')){ok(true);ready=Promise.resolve(true)}hear(t)};w.postMessage('uci')}catch{ok(false)}});
const read=l=>{const m=/ score (cp|mate) (-?\d+)/.exec(l);if(!m||/(upper|lower)bound/.test(l))return null;const v=/ pv (.+)/.exec(l),k=/ multipv (\d+)/.exec(l),d=/ depth (\d+)/.exec(l);return{cp:m[1]==='cp'?+m[2]:m[2]>0?3000:-3000,mate:m[1]==='mate'?+m[2]:0,pv:v?v[1].trim().split(' '):[],k:k?+k[1]:1,depth:d?+d[1]:0}};
const go=(fen,cmd,ms,set=[],unset=[],tap)=>new Promise(ok=>{let all={},full={},top=0;const end=v=>{clearTimeout(t);hear=()=>{};for(const o of unset)w.postMessage('setoption name '+o);ok(v)};let t=setTimeout(()=>{w.postMessage('stop');t=setTimeout(()=>end(null),5000)},ms+15000); // wait for its last word, or it would count for the next search
 hear=l=>{const r=read(l);if(r){tap?.(r);if(r.k===1)all={};all[r.k]=r;const c=Object.keys(all).length;if(c>=top){top=c;full={...all}}}if(l.startsWith('bestmove')){const b=l.split(' ')[1];end({best:/^[a-h]/.test(b)?b:null,all:Object.values(full)})}};
 for(const o of set)w.postMessage('setoption name '+o);w.postMessage('position fen '+fen);w.postMessage(cmd)});
const queue=f=>line=line.then(async()=>await start()?f():null).catch(()=>null);
const one=r=>r&&{cp:0,mate:0,pv:[],depth:0,...r.all[0],best:r.best};
export const ask=(fen,ms,only,deep=16)=>queue(async()=>one(await go(fen,`go depth ${deep} movetime ${ms}`+(only?' searchmoves '+only:''),ms)));
// like ask, but a slow device gets more time until the search is deep enough to trust
export const sure=(fen,ms,only,deep=18,least=14)=>queue(async()=>{const r=one(await go(fen,`go depth ${deep} movetime ${ms}`+(only?' searchmoves '+only:''),ms));if(!r||r.depth>=least||r.mate||r.pv.length<2)return r;return one(await go(fen,`go depth ${least} movetime 7000`+(only?' searchmoves '+only:''),7000))||r});
// the best few moves, or the given ones, each with its own rating: [{u, cp, mate, pv, depth}], best first
export const many=(fen,n,ms,only)=>queue(async()=>{const r=await go(fen,`go depth 16 movetime ${ms}`+(only?' searchmoves '+only.join(' '):''),ms,['MultiPV value '+n],['MultiPV value 1']);return r&&r.all.filter(x=>x.pv[0]).sort((a,b)=>a.k-b.k).map(x=>({...x,u:x.pv[0]}))});
// every legal move with its score at each depth, {e2e4: [after depth 1, 2, ...]}: what it looks like at a glance and what is behind it. The memory is cleared, so a glance stays a glance
export const depths=(fen,ms=1500)=>queue(async()=>{const s={};w.postMessage('ucinewgame');const r=await go(fen,`go depth 8 movetime ${ms}`,ms,['MultiPV value 256'],['MultiPV value 1'],r=>{if(r.pv[0]&&r.depth)(s[r.pv[0]]||=[])[r.depth-1]=r.mate>0?30000-r.mate:r.cp===-3000||r.mate<0?-30000-r.mate:r.cp});return r&&s});
// cut the running search short, when nobody waits for it any more
export const halt=()=>w?.postMessage('stop');
// the chance to win, 0 to 100, from an evaluation (the formula of Lichess)
export const chance=cp=>100/(1+Math.exp(-.00368208*cp));
