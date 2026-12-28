// The captured pieces next to every board, and who is ahead in points.
const V={p:1,n:3,b:3,r:5,q:9},SET={p:8,n:2,b:2,r:2,q:1},KIND=Object.keys(V),NAME={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen'},other=c=>c==='w'?'b':'w';
// got: what White (w) and Black (b) have captured, lead: White's points minus Black's.
// It is what is missing from a full set, so it also works for a puzzle, where the moves before are unknown. A promoted pawn is not a captured one:
// promotions among the known moves are counted (_history belongs to chess.js, which is part of the app), an extra piece shows the others.
export function taken(ch){const n={w:{p:0,n:0,b:0,r:0,q:0},b:{p:0,n:0,b:0,r:0,q:0}},got={};for(const r of ch.board())for(const q of r)if(q&&q.type!=='k')n[q.color][q.type]++;
 const lead=KIND.reduce((a,k)=>a+(n.w[k]-n.b[k])*V[k],0);
 for(const c of'wb'){const m={};for(const k of KIND)m[k]=SET[k]-n[c][k];for(const{move:v}of ch._history||[])if(v.promotion&&v.color===c){m[v.promotion]++;m.p--}
  for(const k of KIND)if(k!=='p'&&m[k]<0){m.p+=m[k];m[k]=0}m.p=Math.max(0,m.p);got[other(c)]=m}
 return{got,lead}}
// a light edge, so that dark pieces stand out. Drawn, because iPhones leave out a shadow here
const edge=s=>s.replace(/<g [^>]*>([^]*)<\/g><\/svg>$/,(all,inner)=>`<g class="eg">${inner}</g>${all}`);
// one player's captures: a number for the pawns, the other pieces drawn. behind: also show how far this player is behind
export function takenRow({got,lead},c,piece,behind){const m=got[c],d=c==='w'?lead:-lead,o=other(c),l=KIND.filter(k=>m[k]);if(!l.length&&!(d>0||behind&&d))return'';
 const say=[l.length?'Captured: '+l.map(k=>m[k]+' '+NAME[k]+(m[k]>1?'s':'')).join(', '):'',d>0?`${d} ahead`:behind&&d?`${-d} behind`:''].filter(Boolean).join(', ');
 return`<span class="tk" role="img" aria-label="${say}">${l.map(k=>`<span>${`<i>${edge(piece(k,o))}</i>`.repeat(k==='p'?1:m[k])}${k==='p'&&m.p>1?`<b>×${m.p}</b>`:''}</span>`).join('')}${d>0?`<em>+${d}</em>`:behind&&d?`<em class="no">−${-d}</em>`:''}</span>`}
