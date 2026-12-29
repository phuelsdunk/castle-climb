// How likely a player of some rating is to choose each move. The weights were fitted on rated Lichess games (tools/human says how).
// A move is described by what Stockfish thinks of it, at a glance and after a longer look, and by how easy it is for a person to see.
const VAL={p:1,n:3,b:3.2,r:5,q:9,k:0},win=cp=>1/(1+Math.exp(-.00368208*Math.max(-2000,Math.min(2000,cp)))),pawns=cp=>Math.max(-15,Math.min(15,cp/100)),sq=s=>[s.charCodeAt(0)-97,+s[1]-1],mid=([a,b])=>3.5-Math.max(Math.abs(a-3.5),Math.abs(b-3.5));
export const FEATS='loss1 loss3 loss5 loss8 pawns1 pawns8 best1 best8 mate1 mated capture victim recapture trade_up check castle queen under knight bishop rook queen_move king pawn king_end pawn_end forward back far centre fled hang_to pawn_hits undefended_to same_piece undo attacks_up near'.split(' ');
// ch: the position (chess.js), scores: {e2e4: [score after 1 ply of depth, 2, ...]}, last and mine: the opponent's last move and the player's own before it, as e2e4
export function features(ch,scores,last='',mine=''){
 const me=ch.turn(),op=me==='w'?'b':'w',up=me==='w'?1:-1,l=ch.moves({verbose:true}).map(m=>({m,u:m.from+m.to+(m.promotion||'')})).filter(o=>scores[o.u]?.length);
 const D=Math.max(0,...l.map(o=>o.s=scores[o.u]).map(s=>s.length)),at=(s,d)=>{for(let i=Math.min(d,s.length)-1;i>=0;i--)if(s[i]!=null)return s[i];for(const x of s)if(x!=null)return x;return 0};
 const ds=[1,3,5,D],top=ds.map(d=>Math.max(...l.map(o=>at(o.s,d))));let men=0;for(const r of ch.board())for(const p of r)if(p&&p.type!=='p'&&p.type!=='k')men+=VAL[p.type];const end=1-Math.min(1,men/40);
 return l.map(({m,u,s})=>{const v=ds.map(d=>at(s,d)),a=sq(m.from),b=sq(m.to),dy=(b[1]-a[1])*up,my=VAL[m.piece],vic=m.captured?VAL[m.captured]:0,P=m.piece,F=x=>x?1:0;
  const hit=ch.attackers(m.to,op),own=ch.attackers(m.to,me).filter(s=>s!==m.from).length,foes=ch.attackers(m.from,op),guard=ch.attackers(m.from,me).length,low=hit.length?Math.min(...hit.map(s=>VAL[ch.get(s).type]||20)):99,lowF=foes.length?Math.min(...foes.map(s=>VAL[ch.get(s).type]||20)):99;
  const threat=foes.length&&P!=='k'?(guard?Math.max(0,my-lowF):my):0,risk=hit.length&&P!=='k'?(own?Math.max(0,my-low):my):0;
  return{u,x:[...v.map((c,i)=>win(top[i])-win(c)),Math.log1p(pawns(top[0])-pawns(v[0])),Math.log1p(pawns(top[3])-pawns(v[3])),F(v[0]===top[0]),F(v[3]===top[3]),F(v[3]>=29999),F(v[3]<-29000&&top[3]>-29000),
   F(vic),vic/9,F(vic&&last.slice(2,4)===m.to),Math.max(0,vic-my)/9,F(/[+#]/.test(m.san)),F(/^O/.test(m.san)),F(m.promotion==='q'),F(m.promotion&&m.promotion!=='q'),
   F(P==='n'),F(P==='b'),F(P==='r'),F(P==='q'),F(P==='k'),F(P==='p')*(a[1]===(me==='w'?1:6)?1:0),F(P==='k')*end,F(P==='p')*end,Math.max(0,dy)/7,Math.max(0,-dy)/7,Math.max(Math.abs(a[0]-b[0]),Math.abs(dy))/7,(mid(b)-mid(a))/3,
   threat/9,Math.max(0,risk-vic)/9,F(low===1&&P!=='p'),F(hit.length&&!own),F(mine.slice(2,4)===m.from),F(mine.slice(2,4)===m.from&&mine.slice(0,2)===m.to),F(foes.length)*my/9,last?(7-Math.max(Math.abs(b[0]-sq(last.slice(2,4))[0]),Math.abs(b[1]-sq(last.slice(2,4))[1])))/7:0]}})}
export const basis=elo=>{const z=(Math.max(400,Math.min(2600,elo))-1400)/600;return[1,z,z*z]};
// the chance of each move, from the weights: one row per feature, for the three terms of basis()
// Fast games have a fourth term, for how little time is left on the clock, in seconds
const LOW=90;
export const low=sec=>Math.max(0,1-Math.log1p(sec)/Math.log1p(LOW));
// who: someone with a style of their own (human-style.js)
export function chances(l,elo,W,sec=1e9,who){if(who)elo=who.elo;const b=[...basis(elo),low(sec)],w=W.map(r=>r.reduce((a,v,i)=>a+v*b[i],0)),s=l.map(o=>o.x.reduce((a,x,i)=>a+x*w[i],who?who.lean(o.x):0)),t=Math.max(...s),e=s.map(x=>Math.exp(x-t)),z=e.reduce((a,x)=>a+x,0);return l.map((o,i)=>({u:o.u,p:e[i]/z}))}
// How long people think, in seconds, or null: they run out of time. T: from tools/human/think.py, for the part of the clock that is left, then for the part of the game
// T holds three groups of ratings, around 900, 1500 and 2100; in between, sometimes one and sometimes the other.
// hope: their chance to win. Whoever stands badly runs out of time more often: in real games the stronger player also wins on time
export const hopeOf=s=>{const v=Object.values(s).map(l=>l.at(-1));return v.length?win(Math.max(...v)):.5};
export function think(T,left,start,ply,by=1,hope=.5,elo=1500){const n=(l,v)=>{const i=l.findIndex(y=>v<y);return i<0?l.length:i};if(!T)return Math.min(left*.1,1+Math.random()*3);
 const e=Math.max(0,Math.min(2,(elo-900)/600)),l=T[Math.floor(e+Math.random()*.9999)][n([.03,.08,.17,.33,.6,.85],left/start)][n([12,24,44,80],ply)],f=l.filter(t=>t<9999),t=f[Math.random()*f.length|0];return Math.random()<(1-f.length/l.length)*2*(1-hope)||!f.length?null:Math.min(left*.8,Math.max(.15,(t+Math.random()-.5)*by))}
// ---- the opening: what players of this rating really played in a position, from human-book.js
const AB='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',num=c=>{const n=AB.indexOf(c);return n<32?n:32*1.33**(n-32)},cell=c=>{const n=AB.indexOf(c);return'abcdefgh'[n&7]+((n>>3)+1)};
const nameKey=ch=>{let x=2166136261;for(const c of ch.fen().split(' ').slice(0,4).join(' '))x=Math.imul(x^c.charCodeAt(0),16777619)>>>0;return[0,1,2,3,4].map(i=>AB[x>>>6*i&63]).join('')};
export const table=s=>new Map(s.split(' ').map(e=>[e.slice(0,5),e.slice(5)]));
// {e2e4: how many games}, those of nearby ratings count a little too
export function habits(T,ch,elo){const s=T.get(nameKey(ch)),o={};if(s)for(let i=0;i<s.length;i+=13){let n=0;for(let k=0;k<11;k++)n+=num(s[i+2+k])*Math.exp(-(((400+200*k-Math.max(400,Math.min(2400,elo)))/170)**2)/2);o[cell(s[i])+cell(s[i+1])]=n}return o}
// Real games and the fitted chances, mixed: the more games there are, the more they count. MIX games weigh as much as the fitted chances
const MIX=8;
export function mix(l,h,k=MIX){const n=Object.values(h).reduce((a,b)=>a+b,0);return l.map(o=>({u:o.u,p:(k*o.p+(h[o.u]||0))/(k+n)}))}
