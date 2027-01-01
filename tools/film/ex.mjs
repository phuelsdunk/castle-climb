// Turns Stockfish's answer to a wrong puzzle move into plain words, and a puzzle's solution into hints.
// facts() works out what happens and claims only what it can see on the board; words() picks a sentence for it.
import {chance} from '../../fish.js';
export const NAME={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'},COLOR={w:'White',b:'Black'};
export const other=c=>c==='w'?'b':'w',cap=s=>s[0].toUpperCase()+s.slice(1);
export const esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'); // text that is safe to put on the page
const VAL={p:1,n:3,b:3,r:5,q:9,k:0};
export const play=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const material=(g,c)=>g.board().flat().reduce((a,q)=>a+(q?(q.color===c?1:-1)*VAL[q.type]:0),0);
const near=s=>{const x=s.charCodeAt(0),y=+s[1],l=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const X=x+a,Y=y+b;if((a||b)&&X>96&&X<105&&Y>0&&Y<9)l.push(String.fromCharCode(X)+Y)}return l};
const all=(g,c)=>g.board().flat().filter(q=>q&&q.color===c);
const kingOf=(g,c)=>all(g,c).find(q=>q.type==='k').square;
// pieces of colour c that the piece on s attacks and that are worth it: the king, something bigger, or something undefended
function targets(g,s,c){const p=g.get(s);return all(g,c).filter(q=>g.attackers(q.square,other(c)).includes(s)&&(q.type==='k'||VAL[q.type]>VAL[p.type]||q.type!=='p'&&!g.attackers(q.square,c).length))}
// is it a back-rank mate? the king on its first rank, hit along that rank, with its own pieces in front
function backRank(g,by){const c=g.turn(),k=kingOf(g,c),r=c==='w'?'1':'8',f=c==='w'?'2':'7';if(k[1]!==r||by.to[1]!==r||!'rq'.includes(by.promotion||by.piece))return false;
 const front=near(k).filter(s=>s[1]===f);return front.every(s=>g.get(s)?.color===c)}

const mates=(Chess,fen,sol)=>{const g=new Chess(fen);try{sol.forEach(u=>play(g,u))}catch{return false}return sol.length>0&&g.isCheckmate()};

/* r: Stockfish on the position after the move u, for the side to move there: {cp, mate, pv} */
export function facts(Chess,fen,u,r,{sol=[],themes=[],first=false}={}){
 const g=new Chess(fen),was=new Chess(fen),me=g.turn(),opp=other(me),m0=material(g,me),m=play(g,u);
 const f={me,move:m,piece:NAME[m.piece],to:m.to,took:m.captured&&NAME[m.captured],check:g.inCheck(),themes:first?themes:[],mateGoal:mates(Chess,fen,sol),show:0,cp:null};
 if(g.isStalemate())return{...f,tag:'stalemate'};
 if(g.isInsufficientMaterial())return{...f,tag:'draw'};
 if(!r||!r.pv?.length)return null;
 f.cp=-r.cp;const line=[],bal=[material(g,me)-m0],pos=[];
 for(const x of r.pv.slice(0,20)){let y;try{y=play(g,x)}catch{break}line.push(y);bal.push(material(g,me)-m0);pos.push(g.fen())}
 if(!line.length)return null;
 const a=line[0],after=new Chess(pos[0]);Object.assign(f,{line,reply:a,by:NAME[a.piece],at:a.to,hit:a.captured&&NAME[a.captured]});
 if(r.mate>0){f.n=r.mate;const end=line[2*f.n-2],e=end&&new Chess(pos[2*f.n-2]);
  if(e?.isCheckmate()){f.show=2*f.n-2;f.end=end;f.endBy=NAME[end.piece];if(backRank(e,end))return{...f,tag:f.n===1?'back rank':'back rank soon'}}
  return{...f,tag:f.n===1?'mated':'mated soon'}}
 // follow the line until the captures stop: a capture, a check, an answer to a check, or a threat that is carried out
 // after eight moves only a trade that is under way is read to its end
 let i=0;while(i+1<line.length){const n=line[i+1],nn=line[i+2];if(i<8?n.captured||n.promotion||/[+]/.test(n.san)||/[+]/.test(line[i].san)||n.color===me&&nn&&(nn.captured||nn.promotion):n.captured&&line[i].captured&&n.to===line[i].to)i++;else break}
 const settled=i+1<line.length;f.net=bal[i+1];f.settled=settled;
 // a pawn that comes back a few moves later was never lost
 const gone=Math.max(...bal.slice(i+1))<0;f.pawn=settled&&gone&&f.net===-1;
 // trades on the square of their answer. swap: they take there, and you take back. again: you took there, and they take back. sum: what all the captures there bring you
 f.swap=!!(a.captured&&line[1]?.captured&&line[1].to===a.to);f.again=!!(a.captured&&m.captured&&a.to===m.to);f.sum=f.again?VAL[m.captured]:0;for(const x of line){if(!x.captured||x.to!==a.to)break;f.sum+=(x.color===me?1:-1)*VAL[x.captured]}
 const part=line.slice(0,i+1),lost=part.map((x,j)=>({x,j})).filter(({x,j})=>x.color===opp&&x.captured&&!(j&&part[j-1].captured&&part[j-1].to===x.to&&VAL[part[j-1].captured]>=VAL[x.captured]));
 if(settled&&f.net<=-2){
  const pr=part.findIndex(x=>x.color===opp&&x.promotion);if(pr>=0&&bal[pr]>-2){f.show=pr;f.pawnTo=part[pr].to;f.becomes=NAME[part[pr].promotion];return{...f,tag:'promotes'}}
  if(lost.length>1&&lost.every(o=>o.x.captured==='p')){f.show=lost[lost.length-1].j;f.count=lost.length;return{...f,tag:'pawns fall'}}
  if(lost.some(o=>o.j<9)){const big=lost.filter(o=>o.j<9).reduce((p,o)=>VAL[o.x.captured]>VAL[p.x.captured]?o:p),c=big.x;
   f.show=big.j;f.lose=NAME[c.captured];f.loseAt=c.to;f.taker=NAME[c.piece];f.same=c.from===a.to;
   const back=part[big.j+1];f.back=back&&back.color===me&&back.captured&&back.to===c.to?NAME[back.captured]:null;
   if(big.j===0){
    if(c.to===m.to)return{...f,tag:f.took&&VAL[m.captured]>0?'bad trade':f.check?'check taken':'moved into it'};
    f.guards=was.attackers(c.to,me).includes(m.from);
    const hadIt=was.attackers(c.to,opp).includes(c.from),had=was.get(c.to);
    if(!hadIt)return{...f,tag:'opened line'};
    if(f.guards&&!(hadIt&&VAL[c.piece]<VAL[c.captured])&&!new Chess(pos[0]).attackers(c.to,me).length)return{...f,tag:'left guard'};
    return{...f,tag:had?'still hanging':'line'}}
   // a fork: the replying piece hits two things and then takes one of them from there
   const t=targets(after,a.to,me);if(t.length>1&&c.from===a.to&&t.some(q=>q.square===c.to||q.type===c.captured)&&c.piece===a.piece){f.fork=t.map(q=>NAME[q.type]);return{...f,tag:'forked'}}
   return{...f,tag:'line'}}}
 if(a.promotion&&!(line[1]?.captured&&line[1].to===a.to))return{...f,tag:'promotes',pawnTo:a.to,becomes:NAME[a.promotion]};
 // nothing is lost: what did it miss?
 const s=new Chess(fen),sm=sol.map(x=>{try{return play(s,x)}catch{return null}}).filter(Boolean),prize=sm.slice(2).find((x,j)=>j%2===0&&x.captured);
 if(!settled&&f.net<=-2&&a.to===m.to&&m.captured&&VAL[m.piece]-VAL[m.captured]>=2&&line[1]?.to!==a.to)return{...f,tag:'bad trade',lose:NAME[a.captured]};
 if(r.mate<0)return{...f,tag:'slow mate',n:-r.mate};
 if(a.to===m.to&&a.captured)return{...f,tag:f.took?'even trade':line[1]?.captured&&line[1].to===a.to?'even trade':f.net>-2?'piece swapped':'quiet loss'};
 if(f.check){if(a.piece==='k')return{...f,tag:'king steps away'};return{...f,tag:a.captured?'check answered':'check blocked'}}
 if(prize&&!f.mateGoal&&VAL[prize.captured]>2&&sm[0]&&a.from===prize.to&&was.get(prize.to)?.color===opp)return{...f,tag:'gets away',prize:NAME[prize.captured]};
 if(f.mateGoal)return{...f,tag:'king gets time'};
 if(m0<=-2&&f.cp<=-150)return{...f,tag:'still behind'};
 if(f.cp<=-150)return{...f,tag:'unclear'};
 return{...f,tag:'misses more'}}

const list=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l[l.length-1];
const NUDGE={fork:'Can one piece attack two things at once?',pin:'Is one of their pieces stuck in front of something better?',skewer:'Can you attack a big piece with something else behind it?',discoveredAttack:'Can one piece step aside so that another one attacks?',sacrifice:'You may have to give something up first.',deflection:'One of their pieces has an important job. Can you drag it away?',hangingPiece:'Is one of their pieces not guarded properly?',trappedPiece:'Does one of their pieces have nowhere to run?',promotion:'How far can your pawn get?',quietMove:'The best move here is a calm one: no check, no capture.'};
const PLAIN='There is something stronger.';
const nudge=f=>{const t=f.themes.find(t=>NUDGE[t]);return f.mateGoal?'Look for a way to checkmate.':t?NUDGE[t]:PLAIN};
// how the game stands after the move, said only when it is clear
const stands=f=>f.cp>=250?'You\'re still doing well, but there was something much stronger.':Math.abs(f.cp)<=80?'The game stays about even, and you had a chance for more.':'It isn\'t enough here.';
const an=n=>'a '+n;
// names of pieces, two of a kind together: 'two rooks', 'queen and rook'
const names=l=>list([...new Set(l)].map(n=>{const k=l.filter(x=>x===n).length;return k>1?`${['','','two','three','four'][k]||'many'} ${n}s`:n}));
const T={
 stalemate:f=>['That\'s stalemate! They have no legal move and aren\'t in check, so the game is a draw.','Oh no, a draw! Their king isn\'t in check, but they can\'t move anything. That\'s stalemate.'],
 draw:f=>['Now nobody has enough pieces left to give checkmate, so it\'s a draw.'],
 'back rank':f=>[`Their ${f.by} lands on ${f.at}, and that's checkmate. Your king is stuck behind its own pieces.`,`Look at your back row: their ${f.by} goes to ${f.at}, and your king has no way out. Checkmate.`],
 'back rank soon':f=>[`This lets them force checkmate on your back row in ${f.n} moves. It starts with their ${f.by} going to ${f.at}.`],
 mated:f=>[`Their ${f.by} goes to ${f.at}, and that's checkmate.`,`Careful with your king! Their ${f.by} on ${f.at} would be checkmate.`],
 'mated soon':f=>[`Your king is in danger. Their ${f.by} goes to ${f.at}, and you can't stop checkmate.`,`They can force checkmate in ${f.n} moves, starting with their ${f.by} to ${f.at}.`],
 promotes:f=>[f.show?`You can't stop their pawn now. It reaches ${f.pawnTo} and becomes a ${f.becomes}.`:`Their pawn reaches ${f.pawnTo} and becomes a ${f.becomes}.`],
 'bad trade':f=>[f.took===f.lose?`You take a ${f.took}, but their ${f.by} takes back, and you lose more in the end.`:`You win a ${f.took}, but their ${f.by} takes your ${f.lose}. That's a bad swap.`,f.took===f.lose?`A ${f.took} each, but it doesn't stop there: you lose more after their ${f.by} takes back.`:`A ${f.lose} for a ${f.took} costs too much: their ${f.by} takes back on ${f.at}.`],
 'check taken':f=>[`It's check, but their ${f.by} just takes your ${f.piece}.`,`Nice check, but your ${f.piece} isn't safe on ${f.to}. Their ${f.by} takes it.`],
 'moved into it':f=>[`Your ${f.piece} isn't safe on ${f.to}. Their ${f.by} can take it.`,`Their ${f.by} is watching ${f.to}, so it can take your ${f.piece}.`].map(t=>t+(f.back?` You take back a ${f.back}, but you gave up more.`:'')),
 'opened line':f=>[`Moving your ${f.piece} lets their ${f.taker} take your ${f.lose} on ${f.loseAt}.`,`Now their ${f.taker} can reach your ${f.lose} on ${f.loseAt}, and takes it.`],
 'left guard':f=>[`Your ${f.piece} was guarding your ${f.lose} on ${f.loseAt}. Now their ${f.taker} can take it.`],
 'still hanging':f=>[`Their ${f.taker} takes your ${f.lose} on ${f.loseAt}. It was in danger, and this move didn't help it.`,`Don't forget your ${f.lose} on ${f.loseAt}! Their ${f.taker} was attacking it, and now takes it.`,`Your ${f.lose} on ${f.loseAt} was already under attack. Their ${f.taker} takes it.`],
 forked:f=>[`Their ${f.by} goes to ${f.at} and attacks your ${names(f.fork)} at once. You can't save everything.`,`Watch out for a fork: from ${f.at}, their ${f.by} hits your ${names(f.fork)} together.`],
 line:f=>[`It starts with their ${f.by} going to ${f.at}. A few moves later, you lose your ${f.lose} on ${f.loseAt}.`,`Their ${f.by} goes to ${f.at}, and soon ${f.same?'it':(f.taker===f.by?'another ':'their ')+f.taker} takes your ${f.lose} on ${f.loseAt}.`],
 'pawns fall':f=>[`Your pawns start to fall: their ${f.by} goes to ${f.at}, and you lose ${f.count} of them.`],
 'slow mate':f=>['This still wins, but there\'s a quicker checkmate.','You\'re still winning! But you can finish the game faster.'],
 'even trade':f=>!f.took?[`Their ${f.by} takes your ${f.piece}, and you take back. It's only a swap. ${nudge(f)}`]:[`Their ${f.by} takes back, so it's only a swap. ${nudge(f)}`,`You take a ${f.took}, they take back with the ${f.by}. ${stands(f)}`],
 'piece swapped':f=>[`Their ${f.by} takes your ${f.piece}, and you don't gain anything from it. ${nudge(f)}`],
 'quiet loss':f=>[`Their ${f.by} takes your ${f.piece} on ${f.to}.`],
 'king steps away':f=>[`It's check, but their king just steps to ${f.at}. ${nudge(f)}`,`Their king slips away to ${f.at}. A check is only good if something comes after it.`],
 'check answered':f=>[`It's check, but their ${f.by} takes your ${f.hit} on ${f.at}, and the check is gone.`],
 'check blocked':f=>[`It's check, but their ${f.by} blocks it on ${f.at}. ${nudge(f)}`],
 'gets away':f=>[`This gives their ${f.prize} time to get away. You could have won it.`,`You could have won their ${f.prize}, but now it gets away to ${f.at}.`],
 'king gets time':f=>[`This gives them time to defend: their ${f.by} goes to ${f.at}. You had a checkmate to find.`,`Too slow! Their ${f.by} goes to ${f.at}. ${nudge(f)}`],
 'still behind':f=>[`You're behind in pieces, so a normal move isn't enough here. ${nudge(f)}`,`Their ${f.by} goes to ${f.at}, and you're still behind in pieces. ${nudge(f)}`,`This doesn't win back what you've lost. ${nudge(f)}`],
 unclear:f=>[f.hit?`Their ${f.by} takes your ${f.hit} on ${f.at}, and they stand better.`:`Their best answer is ${f.by} to ${f.at}, and they stand better.`],
 'misses more':f=>[`Nothing bad happens, but you had something better.${nudge(f)===PLAIN?'':' '+nudge(f)}`,`That's a safe move. ${stands(f)}`]};
export const words=(f,seed=0)=>{const l=T[f.tag](f);return l[seed%l.length]};

/* three hints from the puzzle's own solution. basic: the idea to look for. closer: the piece, and why it. move: what to play and what comes of it */
const IDEA={pin:['a pin','one of their pieces is stuck in front of something better'],skewer:['a skewer','attack a big piece, and take what stands behind it'],discoveredAttack:['a discovered attack','one piece steps aside and another one attacks'],sacrifice:['a sacrifice','give something up first to get more back'],deflection:['a deflection','drag one of their pieces away from its job'],trappedPiece:['a trapped piece','one of theirs has nowhere to run'],hangingPiece:['a loose piece','one of theirs isn\'t guarded well enough'],quietMove:['a quiet move','no check and no capture, but it creates a big threat']};
export function hints(Chess,fen,sol,{themes=[],first=false,past=null}={}){
 const g=new Chess(fen),me=g.turn(),opp=other(me),m0=material(g,me),mv=sol.map(u=>play(g,u)),m=mv[0],end=g.isCheckmate(),h=new Chess(fen);play(h,sol[0]);
 const mine=mv.filter((_,i)=>i%2===0),big=mine.filter(x=>x.captured).reduce((p,x)=>!p||VAL[x.captured]>VAL[p.captured]?x:p,null),net=material(g,me)-m0,p=NAME[m.piece],hit=targets(h,m.to,opp),t=hit.filter(q=>q.type!=='k'),names=list([...new Set(t.map(q=>NAME[q.type]))]);
 const goal=end?'':mine.some(x=>x.promotion)?'One of your pawns can become a queen.':big&&net>=2&&net>=VAL[big.captured]-3&&VAL[big.captured]>1?`You can win ${big.captured==='q'?'their queen':an(NAME[big.captured])}.`:net>0?'You can come out ahead in pieces.':'';
 const king=h.inCheck()&&kingOf(h,opp),by=king?h.attackers(king,me):[],look=(a,b)=>`Look for ${a}: ${b}.`,th=first&&themes.find(k=>IDEA[k]);
 const idea=end&&mine.length===1?m.piece==='n'&&near(king).every(s=>g.get(s)?.color===opp)?look('a smothered mate','their king is shut in by its own pieces'):backRank(g,m)?look('a back-row checkmate','their king is stuck behind its own pieces'):look('checkmate','one move ends the game')
  :end?m.captured||h.inCheck()?look('a forced checkmate','keep their king busy so it never gets time to escape'):look('a checkmate that can\'t be stopped','it starts with a calm move')
  :hit.length>1&&mv[2]?.captured&&mv[2].from===m.to?look('a fork','one piece attacks two things at once')
  :king&&!by.includes(m.to)?look(...IDEA.discoveredAttack)
  :th?look(...IDEA[th]):mine.some(x=>x.promotion)?look('a pawn run','clear the way to the last row')
  :m.captured&&!h.attackers(m.to,opp).length?look(...IDEA.hangingPiece):m.captured?look('a good capture','what you take is worth more than what you give'):h.inCheck()?look('a strong check','see where their king has to go'):look(...IDEA.quietMove);
 const st=past&&story(Chess,past,sol),tale=st&&!/^(king moved|own piece|already there)$/.test(st.tag)?st.text+' ':'';
 const job=h.isCheckmate()?'It can give checkmate.':king&&names?`It can give check and attack the ${names} at the same time.`:king?'It has a strong check.':m.captured?`It can take a ${NAME[m.captured]}.`:names?`It can attack the ${names}.`:m.promotion?'It can reach the last row.':'It has a strong quiet move.';
 const what=`${cap(p)} ${m.captured?`takes the ${NAME[m.captured]} on`:'to'} ${m.to}${m.promotion?`, making a ${NAME[m.promotion]}`:''}${h.isCheckmate()?', checkmate':king?', check':''}.`;
 return[idea+(goal?' '+goal:''),`${tale}Use your ${p} on ${m.from}. ${job}`,what+(names&&!h.isCheckmate()?` It also attacks the ${names}.`:'')+reason(h,mv,end)]}
// why the move works, read from the solution: what they can do about it and what you get
function reason(h,mv,end){const m=mv[0],r=mv[1],n=mv[2],left=(mv.length-1)/2;if(!r)return end||!m.captured||h.attackers(m.to,h.turn()).length?'':' Nothing can take it back.';
 const forced=h.moves({verbose:true}),only=forced.length===1,king=h.inCheck()&&forced.every(x=>x.piece==='k');
 const they=only?`They have only one move: ${spoken(r)}. Then`:king?'The king has to move, and then':h.inCheck()?`They have to answer the check. After ${spoken(r)},`:`If they play ${spoken(r)},`;
 const big=mv.slice(2).filter((_,i)=>i%2===0).find(x=>x.promotion||x.captured&&VAL[x.captured]>2);
 if(end&&left===1)return` ${they} ${spoken(n)}${n.promotion?',':''} is checkmate.`;
 if(end)return` ${they} ${spoken(n)} keeps the attack going, and it ends in checkmate.`;
 if(n.promotion)return` ${they} your pawn becomes a ${NAME[n.promotion]}.`;
 if(n.captured)return` ${they} you take the ${NAME[n.captured]} on ${n.to}.`;
 return` ${they} you play ${spoken(n)}${big?big.promotion?', and your pawn gets through in the end':`, and later you take a ${NAME[big.captured]}`:''}.`}

/* the story: what earlier moves did for the move to find. past: {fen: where the puzzle began, moves: all moves since, theirs last}.
   Each line is said only if the board shows it, and only about squares that the move really uses. null: no clear link */
const between=(a,b)=>{const x=a.charCodeAt(0),y=+a[1],X=b.charCodeAt(0),Y=+b[1],dx=Math.sign(X-x),dy=Math.sign(Y-y),l=[];if(X-x&&Y-y&&Math.abs(X-x)!==Math.abs(Y-y))return l;for(let i=x+dx,j=y+dy;i!==X||j!==Y;i+=dx,j+=dy)l.push(String.fromCharCode(i)+j);return l};
const turned=(fen,c)=>{const p=fen.split(' ');p[1]=c;p[3]='-';return p.join(' ')};
function story(Chess,past,sol){
 const g=new Chess(past.fen),fens=[g.fen()],mv=past.moves.map(u=>{const m=play(g,u);fens.push(g.fen());return m}),L=mv[mv.length-1];if(!L)return null;
 const before=new Chess(fens[fens.length-2]),now=g,me=now.turn(),opp=other(me),end=new Chess(now.fen()),line=sol.map(u=>play(end,u)),m=line[0],after=new Chess(now.fen());play(after,sol[0]);
 const lp=NAME[L.piece],p=NAME[m.piece],say=(tag,text)=>({tag,text}),gain=material(end,me)-material(now,me)>0||end.isCheckmate();
 if(m.to===L.to&&gain)return say('just arrived',L.captured?`Their ${lp} just took your ${NAME[L.captured]} on ${L.to}. Is it safe there?`:`Their ${lp} just moved to ${L.to}. Is it safe there?`);
 // the piece that moved was a guard of the square where the move lands
 if(L.piece!=='k'&&before.attackers(m.to,opp).includes(L.from)&&!now.attackers(m.to,opp).includes(L.to))return say('guard left',`Their ${lp} was guarding ${m.to}, but it just moved away.`);
 const path='brq'.includes(m.piece)?between(m.from,m.to):[];
 if(path.includes(L.from))return say('line opened',`When their ${lp} left ${L.from}, it opened a line for your ${p}.`);
 // their own piece shuts their king in: take it off the final picture and it is no longer mate
 if(end.isCheckmate()&&line.length===1&&L.piece!=='k'&&near(kingOf(end,opp)).includes(L.to)&&end.get(L.to)?.color===opp){const t=new Chess(end.fen());t.remove(L.to);if(!t.isCheckmate())return say('shut in',`Their ${lp} went to ${L.to}, and now it's in their own king's way.`)}
 for(let i=mv.length-2;i>=0;i-=2){const o=mv[i],op=NAME[o.piece];if(o.color!==me)break;
  if(path.includes(o.from)&&o.to!==m.from)return say('own line',`Because you moved your ${op} from ${o.from} earlier, your ${p} has an open line now.`)}
 if(L.piece==='k')return say('king moved',L.captured?`Their king just took your ${NAME[L.captured]} and stands on ${L.to}. What can reach it there?`:`Their king just went to ${L.to}. Does that help you?`);
 // was the same move there already, with the same effect?
 let old=null;try{const t=new Chess(turned(fens[fens.length-2],me));if(!before.inCheck()){const x=play(t,sol[0]);const e=(q,s)=>targets(q,s,opp).map(z=>z.square).sort().join();if(x.captured===m.captured&&t.inCheck()===after.inCheck()&&e(t,m.to)===e(after,m.to))old=x}}catch{}
 const hit=all(now,me).filter(q=>now.attackers(q.square,opp).includes(L.to)&&!before.attackers(q.square,opp).includes(L.from)&&(VAL[q.type]>VAL[L.piece]||q.type!=='p'&&!now.attackers(q.square,me).length)&&q.type!=='k').sort((a,b)=>VAL[b.type]-VAL[a.type]);
 const own=hit.find(q=>q.square===m.from);
 if(own)return say(old?'attacked, missed':'attacked, hits back',old?`Their ${lp} is attacking your ${p}, but they missed what it can do.`:`Their ${lp} is attacking your ${p}. Can it move away and do something useful?`);
 if(L.captured)return say('took',now.moves({verbose:true}).some(x=>x.to===L.to)?`They just took your ${NAME[L.captured]}. You don't have to take back: there's something better.`:`They just took your ${NAME[L.captured]}, but you have a good answer.`);
 if(hit.length)return say('attacked, ignore',`Their ${lp} is attacking your ${NAME[hit[0].type]}, but you don't have to run. Look for something stronger.`);
 for(let i=mv.length-2;i>=0;i-=2){const o=mv[i];if(o.to===m.from)return say('own piece',`You brought your ${p} to ${o.to}. Its work isn't finished.`)}
 if(old&&(m.captured||after.inCheck()))return say('already there',`Their ${lp} went to ${L.to}, but that didn't stop your idea. The chance was already there.`);
 return null}

/* every move, good or bad: for the analysis board and the openings.
   before, after: Stockfish on the position before and after the move, each for its own side to move. mine: is it the player's move? past: the moves before it */
export const spoken=m=>m.san.startsWith('O-O')?'castling':`${NAME[m.piece]} ${m.captured?'takes':'to'} ${m.to}${m.promotion?`, making a ${NAME[m.promotion]}`:''}`;
const HARM=/^(stalemate|draw|back rank|back rank soon|mated|mated soon|promotes|bad trade|check taken|moved into it|opened line|left guard|still hanging|forked|line|pawns fall)$/;
const SHAKY=/^(line|forked|bad trade|pawns fall)$/; // read from the line: if the score hardly drops, it all comes back later
const atHome=(g,c)=>all(g,c).filter(q=>(q.type==='n'&&'bg'.includes(q.square[0])||q.type==='b'&&'cf'.includes(q.square[0]))&&q.square[1]===(c==='w'?'1':'8')).length;
export function explain(Chess,fen,u,before,after,{mine=true,past=[],seed=0,bad=null,threat=null,next:soon=null,good=null}={}){
 const g=new Chess(fen),m=play(g,u),name=spoken(m);
 if(g.isCheckmate())return{verdict:'Checkmate',text:`${cap(name)} ends the game.`};
 let best=null;try{best=before?.pv?.length?play(new Chess(fen),before.pv[0]):null}catch{}
 const was=before?.cp??0,now=after?-after.cp:0,top=Math.max(was,now),cost=chance(top)-chance(now),missed=before?.mate>0&&!(after?.mate<0),same=best&&best.from===m.from&&best.to===m.to&&best.promotion===m.promotion;
 const wrong=bad??(!same&&(missed||cost>=5.5||top-now>=300&&now<1500));
 const verdict=!wrong?same?'Best move':'Good move':missed?'Missed checkmate':cost>=15?'Blunder':cost>=10?'Mistake':'Not the best';
 if(!wrong){let text=praise(Chess,fen,m,g,after,mine,seed);const thin=FILLER.includes(text),t=thin&&threat&&danger(Chess,fen,before,threat,mine);
  if(t&&after?.pv?.[0]?.slice(0,4)!==t.u&&!stays(g,t.move))text=`It deals with ${mine?'their':'your'} threat: ${t.text}.`;
  return{verdict,text,thin}}
 const f=facts(Chess,fen,u,after,{sol:before?.pv?.slice(0,1)}),better=best&&!same?mine?`Better was ${spoken(best)}.`:`They should have played ${spoken(best)}.`:'';
 if(!f)return{verdict,text:'',better};
 const later=trade=>same||missed?'':futures(Chess,fen,before?.pv||[],[u,...(after?.pv||[])],mine,trade);
 const sound=(good||[]).filter(x=>x.u!==u&&chance(top)-chance(x.cp)<cost/3).map(x=>x.u);
 let text=mine?HARM.test(f.tag)&&!(SHAKY.test(f.tag)&&top-now<130)?words(f,seed):missed?`There was a forced checkmate here${before.mate>1?`, in ${before.mate} moves`:''}.`:rank([...new Set(quiet(Chess,fen,f,past,cost>=10,was,best,later,same?null:before?.pv,sound))].filter(Boolean),threat?(chance(-threat.cp)-chance(now))/cost:0)[0]:punish(f,Chess,g,after);
 if(!mine&&/^Your best answer is [^:]+$/.test(text)){const l=later();if(l&&text.length+l.length+better.length+1<ROOM)text+=' '+l}
 const thin=text===NONE||text===DEEP||text.startsWith(ANSWER)||PLANS.test(text),t=thin&&threat&&danger(Chess,fen,before,threat,mine);
 if(t&&f.reply.from+f.reply.to===t.u)text=`You didn't stop their threat: ${t.text}.`;
 else if(thin&&soon){const h=new Chess(g.fen()),a=play(h,after.pv[0]),n=danger(Chess,h.fen(),{cp:now},soon,mine);if(n)text=`Their best answer is ${spoken(a)}, and it threatens ${n.text}.`}
 // what the better move does, if there is room for it: the box under the arrows holds three lines
 const why=better&&!missed&&point(Chess,fen,before,best,f,mine),then=text.startsWith(ANSWER)&&steps(Chess,fen,before.pv)[2],full=why?`${better.slice(0,-1)}: ${why}.`:then&&`${better.slice(0,-1)}, then ${spoken(then)}.`;
 if(text.length+better.length>=ROOM)text=brief(text);
 return{verdict,text,better:full&&text.length+full.length<ROOM?full:better,tag:f.tag,thin,plan:text.startsWith(ANSWER)}}
const ROOM=126;
// too long for the box: tell the trade in fewer words, and leave out what is only extra
const brief=s=>s.replace(/^(Their \w+ takes) your \w+( on \w\d, and you take back\.)/,'$1$2').replace(/^You take an? \w+( on \w\d, and their \w+ takes back\.)/,'You take$1').replace(/ If your king takes it, .*/,'').replace(', and that isn\'t enough.','.').replace(/ Their \w+ can take it\./,'');
// a result for a position, turned into the one after its best move
const next=r=>({cp:-r.cp,mate:r.mate>0?1-r.mate:-r.mate,pv:r.pv.slice(1)});
// the main point of the move that was better, in a few words, or nothing
// true of many moves, so never given as the reason why one is better than another
const SOFT=/way out|out of check|more squares|opens a|it guards (your|their) pawn|takes space/;
function point(Chess,fen,before,best,f,mine){if(before.mate||best.san.startsWith('O-O'))return'';const g=new Chess(fen),a=f.reply;play(g,before.pv[0]);const mate=g.isCheckmate();if(mate)return'';
 const now=new Chess(fen);play(now,f.move.from+f.move.to+(f.move.promotion||''));
 // it would have covered the square that the answer goes to
 if(!a.captured&&a.piece!=='k'&&a.piece!=='p'&&!now.attackers(a.to,f.me).length&&g.attackers(a.to,f.me).includes(best.to)&&g.get(a.from)?.type===a.piece&&(VAL[best.piece]<=VAL[a.piece]||g.attackers(a.to,other(f.me)).length<2))return`it keeps ${mine?'their':'your'} ${NAME[a.piece]} away from ${a.to}`;
 return points(Chess,fen,best,g,next(before),mine).map(x=>x.replace(/^it takes \w+ \w+, and (nothing can)/,'$1')).find(x=>!/^it takes (their|your) \w+$/.test(x)&&!SOFT.test(x)&&!(best.from===f.move.from&&/out of danger/.test(x)))||''}
// the other side went wrong: what it gives you
function punish(f,Chess,g,after){const b=NAME[f.reply?.piece]||'',cap=f.lose||f.hit;
 switch(f.tag){
 case'stalemate':case'draw':return'That makes it a draw.';
 case'back rank':case'mated':return`Now your ${b} can go to ${f.at}, and that's checkmate.`;
 case'back rank soon':case'mated soon':return`Now you can force checkmate in ${f.n} moves, starting with your ${b} to ${f.at}.`;
 case'promotes':return`Now your pawn can reach ${f.pawnTo} and become a ${f.becomes}.`;
 case'forked':return`Now your ${b} can go to ${f.at} and attack their ${names(f.fork)} at once.`;
 case'line':return`Now you can win their ${f.lose}. It starts with your ${b} going to ${f.at}.`;
 case'pawns fall':return`Now you can win ${f.count} pawns, starting with your ${b} to ${f.at}.`;
 case'left guard':return`Their ${f.piece} was guarding the ${f.lose} on ${f.loseAt}. Now your ${b} can take it.`;}
 if(f.again)return`Your ${b} takes back on ${f.at}, and the trade is good for you.`;
 if(f.swap)return`Your ${b} can take their ${f.hit} on ${f.at}. They take back, but ${f.sum<0?'you win something':'the trade is good for you'}.`;
 if(f.hit)return`Now your ${b} can take their ${cap} on ${f.at}.`;
 const h=new Chess(g.fen()),m=play(h,after.pv[0]),why=points(Chess,g.fen(),m,h,next(after),true).find(x=>!SOFT.test(x));
 if(why)return`Your best answer is ${spoken(m)}: ${why}.`;
 return`Your best answer is ${spoken(m)}.`}
// ---- what the board shows about a square or a piece
const pawns=(g,c)=>all(g,c).filter(q=>q.type==='p'),col=s=>s.charCodeAt(0),row=(s,c)=>c==='w'?+s[1]:9-s[1]; // row: 1 is c's own first row
const openFile=(g,s)=>!g.board().flat().some(q=>q?.type==='p'&&q.square[0]===s[0]);
// no pawn of the other side can stop it / can ever attack a piece here
const passed=(g,s,c)=>!pawns(g,other(c)).some(q=>Math.abs(col(q.square)-col(s))<2&&row(q.square,c)>row(s,c));
const firm=(g,s,c)=>row(s,c)>3&&row(s,c)<7&&g.attackers(s,c).some(x=>g.get(x).type==='p')&&!pawns(g,other(c)).some(q=>Math.abs(col(q.square)-col(s))===1&&row(q.square,c)>row(s,c));
const SQ=[...'abcdefgh'].flatMap(f=>[...'12345678'].map(r=>f+r));
const reach=(g,s)=>{const p=g.get(s);return p?SQ.filter(x=>g.get(x)?.color!==p.color&&g.attackers(x,p.color).includes(s)).length:0};
// can the piece on s go anywhere, or take something, without being lost for less? g: its side is to move
const safeMoves=(g,s)=>{const c=g.turn(),v=VAL[g.get(s).type];return g.moves({square:s,verbose:true}).filter(m=>{if(m.captured&&VAL[m.captured]>=v)return true;g.move(m);const by=g.attackers(m.to,other(c)),ok=!by.length||by.every(x=>g.get(x).type!=='k'&&VAL[g.get(x).type]>=v)&&g.attackers(m.to,c).length>0;g.undo();return ok}).length};
const doubled=(g,c)=>{const l=pawns(g,c).map(q=>q.square[0]);return l.filter((x,i)=>l.indexOf(x)!==i)};
// pawns that no other pawn can guard, now or later
const lone=(g,c)=>{const l=pawns(g,c).map(q=>q.square);return l.filter(s=>!l.some(x=>Math.abs(col(x)-col(s))===1))};
// what their answer gets out of the move: reasons that people give when they comment on games, each one checked
function* reasonWhy(was,mid,g,f,best){const m=f.move,a=f.reply,me=f.me,opp=other(me),p=f.piece,by=f.by,go=`Their ${by} goes to ${a.to}`;
 if('nbrq'.includes(m.piece)&&g.get(m.to)?.color===me&&!g.inCheck()&&g.attackers(m.to,opp).length&&!safeMoves(g,m.to)&&safeMoves(was,m.from))yield`${a.captured?`Their ${by} takes on ${a.to}`:go}, and now your ${p} on ${m.to} has no safe move.`;
 if(!mid.attackers(a.to,me).length&&was.attackers(a.to,me).includes(m.from)&&a.piece!=='k')yield a.captured?`Your ${p} was guarding your ${f.hit} on ${a.to}. Now their ${by} takes it.`:`Your ${p} was guarding ${a.to}. Now their ${by} can go there.`;
 if(a.captured)return'';
 const safe=!g.attackers(a.to,me).some(s=>g.get(s).type!=='k'&&VAL[g.get(s).type]<=VAL[a.piece])&&(g.attackers(a.to,opp).length||!g.attackers(a.to,me).length);
 const hit=targets(g,a.to,me).filter(q=>q.type!=='k'&&!mid.attackers(q.square,opp).includes(a.from));
 if(g.inCheck())yield`Their ${by} gives check from ${a.to}${hit.length&&safe?` and also attacks your ${NAME[hit[0].type]}`:', and your king comes under pressure'}.`;
 if(hit.length===1&&safe)yield`${go} and attacks your ${NAME[hit[0].type]} on ${hit[0].square}.`;
 if(f.line.slice(0,8).filter(x=>x.color===opp&&/[+#]/.test(x.san)).length>1)yield`${go}, and soon your king has to face checks.`;
 if(best&&best.to===a.to&&best.from!==m.from)yield`${go}. You wanted that square for your own ${NAME[best.piece]}.`;
 if(a.piece==='p'&&passed(g,a.to,opp)&&row(a.to,opp)>4)yield`Their pawn goes to ${a.to}, and none of your pawns can stop it any more.`;
 if(a.piece==='r'&&a.from[0]!==a.to[0]&&openFile(g,a.to))yield`Their rook takes the open ${a.to[0]}-file, where no pawn is in its way.`;
 if(a.piece==='n'&&firm(g,a.to,opp))yield`${go}, and none of your pawns can chase it away.`;
 if('nbrq'.includes(m.piece)){const x=reach(was,m.from),y=reach(mid,m.to);if(y<=4&&x-y>=4)yield`Your ${p} can do less from ${m.to}: it reaches ${y} ${y===1?'square':'squares'} there, and ${x} before.`}
 if(m.piece==='p'&&m.captured&&!(best?.piece==='p'&&best.to===m.to)){const o=doubled(was,me),n=doubled(mid,me);if(n.length>o.length&&mid.attackers(m.to,opp).length===0)yield`This leaves two of your pawns on the ${m.to[0]}-file, one behind the other.`}}
// nothing on the board gives one clear reason: then say so, and how the game stands
const NONE='There\'s no single reason here. You can play this, but the other move keeps a little more.',DEEP='There\'s no simple reason here, but Stockfish likes your position much less after it.';
const PLANS=/^It was time to (chase|get two)|^You give up your strong pair|^You moved the same/; // true, but a threat matters more
// their next two moves, when nothing else can be said: a fact, not a reason
const ANSWER='They have a good answer: ',plan=l=>l[1]?`${ANSWER}${spoken(l[1])}${l[3]&&!(l[2].captured&&l[3].to===l[2].to)?`, then ${spoken(l[3])}`:''}.`:''; // taking back is no plan
const drift=(was,now,big,took,go)=>was>=250&&now>=120?`${go} You\'re still ahead, but you give some of it back.`:was<=-250?`${go} You were in trouble already, and now it gets harder.`:took?`${go} Your position gets ${big?'much':'a bit'} worse.`:big?DEEP:NONE;
// pieces that no longer match at the end of a line: 'You give a knight for two pawns'. '' when only pawns differ
function given(st,g,me){const n=(z,c,k)=>all(z,c).filter(q=>q.type===k).length,lost=c=>[...'qrbnp'].flatMap(k=>Array(Math.max(0,n(st,c,k)-n(g,c,k))).fill(k)),a=lost(me),b=lost(other(me));
 for(const k of[...a]){let i=b.indexOf(k);if(i<0&&'bn'.includes(k))i=b.findIndex(x=>'bn'.includes(x));if(i>=0){a.splice(a.indexOf(k),1);b.splice(i,1)}}
 const say=l=>list([...'qrbnp'].filter(k=>l.includes(k)).map(k=>{const c=l.filter(x=>x===k).length;return c>1?`${['two','three','four'][c-2]||c} ${NAME[k]}s`:an(NAME[k])}));
 return a.some(k=>k!=='p')&&a.length+b.length<7?`You give ${say(a)}${b.length?` for ${say(b)}`:' for nothing'}`:''}
/* two futures: the game after the better move and after the move played, as Stockfish sees them, about eight moves deep.
   The biggest difference between them is the reason, if both lines come to rest and the board shows it. mine: is it the player who went wrong?
   trade: the text already tells of a trade that you made, so say in a few words what is wrong with it */
function futures(Chess,fen,good,bad,mine,trade){const st=new Chess(fen),me=st.turn(),opp=other(me),m0=material(st,me),Y=mine?'your':'their',T=mine?'their':'your',You=mine?'You':'They';
 // calm: where the line comes to rest. end: four moves on, to see whether something lasts
 const run=l=>{const g=new Chess(fen),mv=[];let calm=null;const now=()=>({g:new Chess(g.fen()),net:material(g,me)-m0});
  for(let i=0;i<l.length&&i<(calm?calm.mv.length+4:18);i++){let x;const quiet=!g.inCheck(),was=!calm&&i>=8&&quiet&&now();try{x=play(g,l[i])}catch{break}if(was&&!x.captured)calm={...was,mv:mv.slice()};mv.push(x)}
  return calm&&{...calm,end:now()}};
 const B=run(good),P=run(bad);if(!B||!P)return'';
 // a capture that decides the balance of the line: nothing on that square makes up for it
 const key=(R,c,n)=>R.mv.find((x,j)=>{if(x.color!==c||!x.captured||R.mv[j-1]?.captured&&R.mv[j-1].to===x.to)return false;let v=0;for(let k=j;R.mv[k]?.captured&&R.mv[k].to===x.to;k++)v+=(R.mv[k].color===c?1:-1)*VAL[R.mv[k].captured];return v===n&&VAL[x.captured]===n});
 // pawns spoilt for good: the better line keeps them healthy, and the other side doesn't pay the same price
 const spoilt=()=>{const flaws=(g,c)=>doubled(g,c).length+lone(g,c).length,worse=c=>flaws(P.g,c)-flaws(B.g,c);if(worse(me)<2||worse(me)-worse(opp)<2)return'';
  const l=doubled(P.g,me).find(x=>!doubled(st,me).includes(x)&&!doubled(B.g,me).includes(x)),weak=l&&lone(P.g,me).some(s=>s[0]===l)?'weak ':'';
  if(l){const j=P.mv.findIndex((x,i)=>i&&x.color===me&&x.piece==='p'&&x.to[0]===l&&x.captured&&P.mv[i-1].to===x.to&&P.mv[i-1].captured),h=P.mv[j-1];if(h&&B.mv.at(-1)?.to===h.to&&B.mv.at(-1).color!==me)return''; // the better line ends on the same capture, before you take back
   if(trade)return j===2?`Now you have two ${weak}pawns on the ${l}-file.`:'';
   return h?`${j===2?'Now':'Soon'} ${T} ${NAME[h.piece]} takes ${Y} ${NAME[h.captured]} on ${h.to}. ${You} take back and get two ${weak}pawns on the ${l}-file.`:`A few moves later, ${You.toLowerCase()} have two ${weak}pawns on the ${l}-file.`}
  return''};
 if(trade){const both=(g,c)=>all(g,c).filter(q=>q.type==='b').length>1,edge=R=>both(R.g,opp)&&!both(R.g,me);
  // material counts only if it still holds a little later
  const b=B.end.net,p=P.end.net;
  const gave=P.net<0&&b>p&&given(st,P.g,me);if(gave)return gave+', and that isn\'t enough.';
  if(B.net>P.net&&b>p&&P.net<0&&p<0)return P.net<-1||p<-1?'In the end you lose more than you get.':'In the end you\'re a pawn short.';
  if(B.net===1&&b>0&&P.net===0&&p<=0)return m0<0?'The better move wins your pawn back.':'The better move wins a pawn.';
  return spoilt()||(both(st,me)&&P.mv.slice(0,3).some(x=>x.color===opp&&x.captured==='b')&&edge(P)&&!edge(B)?'They keep both bishops, and you don\'t.':'')}
 if(B.net>P.net){let x;const late=+fen.split(' ')[5]>12; // in the opening a chance far away is no reason
  if(P.net<0&&(x=key(P,opp,-P.net))&&(late||P.mv.indexOf(x)<6))return`${x===P.mv[1]?'Now':'A few moves later,'} ${T} ${NAME[x.piece]} takes ${Y} ${NAME[x.captured]} on ${x.to}.`;
  if(B.net>0&&(x=key(B,me,B.net))===B.mv[0]&&!(P.mv[0].captured&&P.mv[0].to===x.to))return`${You} could have won a ${NAME[x.captured]} on ${x.to}.`
  if(B.net>0&&x&&(late||x===B.mv[2]&&(x.captured!=='p'||x.from===B.mv[0].to)))return`${You} had a chance to win a ${NAME[x.captured]}: ${Y} ${NAME[x.piece]} could soon take it on ${x.to}.`}
 const free=(g,c)=>+fen.split(' ')[5]<=12?[]:pawns(g,c).filter(q=>passed(g,q.square,c)&&row(q.square,c)>4).map(q=>q.square),files=l=>l.map(s=>s[0]),had=files(free(st,opp)),own=files(free(st,me));
 const pB=free(B.g,opp),pP=free(P.g,opp).find(s=>!files(pB).includes(s[0])&&!had.includes(s[0]));if(pP)return`A few moves later, ${mine?'they have':'you have'} a pawn on ${pP} that none of ${Y} pawns can stop.`;
 const qP=files(free(P.g,me)),qB=free(B.g,me).find(s=>!qP.includes(s[0])&&!own.includes(s[0]));if(qB)return`${You} could have had a pawn on ${qB} that none of ${T} pawns can stop.`;
 const queens=g=>all(g,'w').concat(all(g,'b')).filter(q=>q.type==='q').length;
 if(queens(st)===2&&queens(B.g)===0&&queens(P.g)===2&&m0>=2)return`${You} ${mine?'are':'were'} ahead in pieces, so trading queens would have made it easier.`;
 const sp=spoilt();if(sp)return sp;
 return''}
// the moves of a line, as far as they can be played
const steps=(Chess,fen,l,n=14)=>{const g=new Chess(fen),mv=[];for(const u of(l||[]).slice(0,n))try{mv.push(play(g,u))}catch{break}return mv};
// the board after the first n of those moves
const ahead=(Chess,fen,mv,n=99)=>{const g=new Chess(fen);mv.slice(0,n).forEach(x=>play(g,x.from+x.to+(x.promotion||'')));return g};
// when the piece that moved moves again without taking anything: [the first time, the time it is back where it came from]
const moves=P=>{let s=P[0].to,again=0;for(let i=1;i<P.length;i++)if(P[i].to===s)break;else if(P[i].from===s){if(P[i].captured)break;again||=i;s=P[i].to;if(s===P[0].from)return[again,i,s]}return[again]};
const wasted=P=>{const[,i,s]=moves(P);return i?`Your ${NAME[P[0].piece]} ${i<7?'soon':'later'} goes back to ${s}, so you lose time.`:''};
// they just took something, and you leave it at that
function untaken(Chess,fen,past,m,b,P){if(!b?.captured||m.to===b.to||P.slice(1,6).some(x=>x.color===m.color&&x.to===b.to&&x.captured))return'';const g=new Chess();let l;try{for(const u of past)l=play(g,u)}catch{return''}
 return l?.captured&&l.to===b.to&&g.fen().split(' ')[0]===fen.split(' ')[0]?`They just took your ${NAME[l.captured]} on ${l.to}, and you didn't take back.`:''}
// what a trade costs in time: your queen takes back and gets chased
function traded(P,B,Chess,fen){const[m,a,b]=P,me=m.color,opp=other(me),off=l=>{const i=l.findIndex((x,i)=>i<8&&x.color===opp&&x.piece==='q'&&x.captured==='q');return i>0&&l[i+1]?.piece==='k'&&l[i+1].to===l[i].to&&!l.slice(0,i).some(x=>x.color===me&&(x.piece==='k'||x.san.startsWith('O-O')))};
 const was=new Chess(fen),rights=(me==='w'?/[KQ]/:/[kq]/).test(fen.split(' ')[2]),told=P[0].captured&&a.to===m.to?`You take on ${a.to}, and their ${NAME[a.piece]} takes back.`:`Their ${NAME[a.piece]} takes on ${a.to}, and you take back.`;
 if(rights&&off(P)&&!off(B))return`Soon the queens are traded, and your king has to take back. Then you can't castle any more.`;
 const lostRook=b?.piece==='r'&&b.captured&&b.to===a.to&&(me==='w'?/K/:/k/).test(fen.split(' ')[2])&&b.from[0]==='h'&&!P.slice(0,10).some(x=>x.color===me&&x.san==='O-O-O');if(lostRook)return`Their ${NAME[a.piece]} takes on ${a.to}. Your rook has to take back, so your king can't castle on that side any more.`;
 const c=P[3];if(b?.captured&&b.to===a.to&&c&&/[+]/.test(c.san)&&!c.captured)return`${told} Then their ${NAME[c.piece]} gives check from ${c.to}.`;
 const y=me==='w'?'2':'7',good=l=>l.slice(0,4).some((x,i)=>x.color===opp&&x.captured==='b'&&('g'+y===x.to&&was.get(x.to)?.type==='b'||i&&l[i-1].from==='g'+y&&l[i-1].to===x.to&&l[i-1].piece==='b'));
 if(was.get('g'+y)?.type==='b'&&good(P)&&!good(B))return`You give up your bishop from g${y}, and it was guarding the squares around your king.`;
 const q=b?.captured&&b.piece==='q'&&b.to===a.to&&P.slice(3,7).find(x=>x.color===b.color&&x.from===b.to);if(!q||q.captured)return'';
 return`Their ${NAME[a.piece]} takes on ${b.to}. Your queen takes back and soon has to move again, so you lose time.`}
/* plans, when nothing is attacked: what the better move was about and this one isn't. Counted like the habits */
function* aims(Chess,fen,P,B){const was=new Chess(fen),m=P[0],b=B[0],me=m.color,opp=other(me),mid=new Chess(fen),good=new Chess(fen);play(mid,m.from+m.to+(m.promotion||''));play(good,b.from+b.to+(b.promotion||''));
 const home=atHome(was,me),p=NAME[m.piece],rights=g=>(g.fen().split(' ')[2].match(me==='w'?/[KQ]/g:/[kq]/g)||[]).length,k=kingOf(mid,me);
 if('nb'.includes(m.piece)&&!m.captured&&atHome(mid,me)>home)yield`Your ${p} goes back to where it started, so you lose time.`;
 if(m.piece==='r'&&rights(mid)<rights(was)){if(m.from[0]==='h'||b.san==='O-O-O')yield`Your rook has moved, so your king can't castle on that side any more.`;if(home>1)yield`This rook move doesn't help your other pieces get out, and ${home>2?'most':'two'} of them are still at home.`}
 const hits=(g,x)=>x.piece==='p'&&!x.captured&&pawns(g,opp).find(q=>/[cdef][3-6]/.test(q.square)&&g.attackers(q.square,me).includes(x.to))?.square,at=hits(good,b);
 if(at&&!hits(mid,m)&&!m.captured)yield`It was time to attack their pawn on ${at}.`;
 if(b.san.startsWith('O-O')&&'de'.includes(k[0]))yield'It was time to castle: your king is still in the middle.';
 const behind=(g,s)=>pawns(g,me).some(q=>Math.abs(col(q.square)-col(s))===1&&row(q.square,me)<=row(s,me)),weak=m.piece==='p'&&!m.captured&&pawns(mid,me).find(q=>'cdef'.includes(q.square[0])&&row(q.square,me)>2&&!behind(mid,q.square)&&behind(was,q.square)&&!pawns(was,opp).some(o=>o.square[0]===q.square[0]));
 if(weak)yield`Now no other pawn can guard your pawn on ${weak.square}, so it stays weak.`;
 const opens=m.piece==='p'&&P.slice(1,9).some(x=>x.color===me&&x.piece==='b'&&(x.to===m.from||!was.attackers(x.to,me).includes(x.from))&&mid.attackers(x.to,me).includes(x.from));
 if(m.piece==='p'&&!opens&&'abgh'.includes(m.to[0])&&!m.captured&&home>1&&(atHome(good,me)<home||b.san.startsWith('O-O')))yield`This pawn move doesn't help your pieces get out, and ${home>2?'most of them':'two of them'} are still at home.`;
 const slow=m.piece==='p'?!'de'.includes(m.to[0]):atHome(mid,me)>=home;if(home>1&&!m.captured&&slow&&atHome(good,me)<home)yield`It was time to bring out another piece: ${home>3?'four':home>2?'three':'two'} of your knights and bishops are still at home.`;
 if(+fen.split(' ')[5]<=12&&m.piece==='p'&&'ah'.includes(m.to[0])&&!m.captured&&row(m.to,me)>3&&(b.piece!=='p'||'cdef'.includes(b.to[0])))yield'This pawn move at the edge of the board does little for your pieces or for the centre.';
 const a=P[1],w=P[3]?.color===opp&&P[3].from===a?.to&&P[3].captured==='b'?P[3]:P[5]?.from===a?.to&&P[5].captured==='b'?P[5]:null;if(w&&a.piece==='n'&&!a.captured&&!B.slice(0,8).some(x=>x.color===opp&&x.piece==='n'&&x.captured==='b'))yield`Their knight goes to ${a.to} and soon takes your bishop on ${w.to}.`;}
// two of your pawns side by side in the centre, on d4 with c4 or e4: given up, or not made. Counted: 71 times for the move played, 15 for the better move
function centre(was,P,B){const me=P[0].color,y=me==='w'?'4':'5',pair=g=>{const on=f=>{const q=g.get(f+y);return q?.type==='p'&&q.color===me};return on('d')&&(on('c')||on('e'))},
 seen=(l,n)=>{const g=new was.constructor(was.fen());return l.slice(0,n).map(x=>(play(g,x.from+x.to+(x.promotion||'')),pair(g)))};
 if(pair(was))return!seen(P,4).at(-1)&&seen(B,4).at(-1)?'You give up your strong pair of pawns in the centre.':'';
 return seen(B,6).at(-1)&&!seen(P,8).includes(true)?'It was time to get two pawns side by side in the centre.':''}
// the better move attacks a bigger piece, and it has to go
function chase(was,B){const[b,n]=B,me=b.color;if(b.captured||!n||n.piece==='k'||VAL[n.piece]<=VAL[b.piece]||was.attackers(n.from,me).some(s=>VAL[was.get(s).type]<VAL[n.piece]))return'';
 const g=new was.constructor(was.fen());play(g,b.from+b.to+(b.promotion||''));return g.attackers(n.from,me).includes(b.to)?`It was time to chase their ${NAME[n.piece]} away from ${n.from}.`:''}
// the points won and lost so far, after each move of a line
const sums=(l,me)=>{let n=0;return l.map(x=>n+=(x.color===me?1:-1)*((x.captured?VAL[x.captured]:0)+(x.promotion?VAL[x.promotion]-1:0)))};
// a pawn that falls later and never comes back, while the better move keeps it
function short(P,B){const me=P[0].color,p=sums(P,me),b=sums(B,me);
 if(p.at(-1)!==-1||b.at(-1)<0||P.at(-1).captured||B.at(-1).captured)return'';
 const i=P.findIndex((x,i)=>x.color!==me&&x.captured==='p'&&p.slice(i).every(n=>n<0));return i>1?`A few moves later, their ${NAME[P[i].piece]} takes your pawn on ${P[i].to}, and you stay a pawn short.`:i===1||P.some(x=>x.captured)?'In the end you\'re a pawn short.':''}
// a pawn that they take within a few moves and that you never win back, or one that the better move wins: both lines are read up to where nothing is taken
function falls(was,P,B){const me=P[0].color,p=sums(P,me),b=sums(B,me),rest=l=>{for(let i=l.length-2;i>3;i--)if(!l[i].captured&&!l[i+1].captured)return i;return-1},i=rest(P),j=rest(B);
 if(i<0||j<0||b[j]-p[i]<1||P[0].captured&&P[0].captured!=='p')return'';
 const k=P.findIndex((x,n)=>n<=7&&x.color!==me&&x.captured==='p'&&(x.to===P[0].to||was.get(x.to)?.color===me)&&p[n-1]===0&&p.slice(n,i+1).every(v=>v<0));
 if(p[i]===-1&&b[j]>=0&&k>0)return`${k===1?'Now':k<5?'Soon':'A few moves later,'} their ${NAME[P[k].piece]} takes your pawn on ${P[k].to}, and you don't get it back.`;
 const w=B.findIndex((x,n)=>n<=4&&x.color===me&&x.captured==='p'&&was.get(x.to)?.type==='p'&&b.slice(n,j+1).every(v=>v>0));
 return p[i]===0&&b[j]===1&&w>=0&&!P.slice(0,i).some(x=>x.color===me&&x.captured==='p'&&x.to===B[w].to)?`You could have won their pawn on ${B[w].to}${w?` with your ${NAME[B[w].piece]}`:''}.`:''}
/* habits that cost time. Each was counted on 941 mistakes without a reason: it fits the move played far more often than the better move.
   P, B: the moves after the move played and after the better one */
function* habit(Chess,fen,P,B){const was=new Chess(fen),m=P[0],me=m.color,at=(l,n)=>ahead(Chess,fen,l,n);
 const again=moves(P)[0];
 const home=atHome(was,me);if(m.piece==='q'&&!m.captured&&home>1){if(again)yield'Your queen comes out early and soon has to move again.';if(home>2)yield`Your queen comes out early, while ${home===3?'three':'four'} of your knights and bishops are still at home.`}
 const now=at(P,1),end=at(P,8),other=at(B,8),shut=all(now,me).find(q=>q.type==='b'&&q.square[1]===(me==='w'?'1':'8')&&!reach(now,q.square)&&was.get(q.square)?.type==='b'&&reach(was,q.square)&&end.get(q.square)?.type==='b'&&other.get(q.square)?.type!=='b');
 if(shut)yield`This shuts in your bishop on ${shut.square}, and it stays at home for a while.`;
 const can=g=>(me==='w'?/[KQ]/:/[kq]/).test(g.fen().split(' ')[2]),castles=l=>l.some(x=>x.color===me&&x.san.startsWith('O-O'));
 if(can(was)&&!can(at(P,99))&&!castles(P)&&castles(B)&&all(at(P,99),(me==='w'?'b':'w')).some(q=>q.type==='q'))yield'Soon you can\'t castle any more, and your king stays in the middle.';
 if(B[0].captured&&!m.captured&&P[1]?.from===B[0].to)yield`You leave their ${NAME[B[0].captured]} on ${B[0].to}, and it ${P[1].captured?`takes your ${NAME[P[1].captured]} on`:'gets away to'} ${P[1].to}.`;}
// they take the very piece that the better move would have used: to take first, or to go past
function first(P,B){const[m,a]=P,b=B[0];if(!a.captured||a.to!==b.from||m.to===a.to)return'';const n=NAME[a.captured];
 if(b.captured)return`Their ${NAME[a.piece]} takes your ${n} on ${a.to}. You could have taken first, on ${b.to}.`;
 return n==='pawn'?`Their ${NAME[a.piece]} takes your pawn on ${a.to}. It could have moved on to ${b.to} and taken space.`:''}
// do their knights, bishops and rooks soon reach far more squares than yours, and not after the better move? Counted: fits the better move four times less often
function freer(Chess,fen,P,B){const me=P[0].color,lead=l=>{const g=ahead(Chess,fen,l,8),n=c=>all(g,c).reduce((v,q)=>v+('nbr'.includes(q.type)?reach(g,q.square):0),0);return n(other(me))-n(me)};
 const p=lead(P);return p>=8&&p-lead(B)>=12}
/* what every good move does and the move played doesn't: they guard the square that the answer a goes to, attack the same thing, or save the same piece */
function shared(Chess,fen,m,a,sound){if(!sound.length)return[];const was=new Chess(fen),me=m.color,opp=other(me),on=u=>{const g=new Chess(fen);return{m:play(g,u),g}},P=on(m.from+m.to+(m.promotion||'')),G=sound.map(on),every=f=>G.every(f)&&!f(P),n=(g,s)=>g.attackers(s,me).length,out=[];
 const saved=G[0].m.from,q=was.get(saved),low=was.attackers(saved,opp).some(s=>VAL[was.get(s).type]<VAL[q.type]);
 if(low&&q.type!=='k'&&every(x=>x.m.from===saved))out.push(`Your ${NAME[q.type]} on ${saved} is under attack, and it was time to move it.`);
 const hit=G.length>1&&all(was,opp).filter(x=>x.type!=='k'&&(x.type!=='p'||/[b-g][3-6]/.test(x.square))&&every(y=>y.m.to!==x.square&&n(y.g,x.square)>n(was,x.square)))[0];
 if(hit)out.push(`It was time to attack their ${NAME[hit.type]} on ${hit.square}.`);
 if(!a.captured&&a.piece==='p'&&every(x=>n(x.g,a.to)>n(P.g,a.to)))out.push(`Their pawn goes to ${a.to}. It was time to guard that square.`);
 return out}
// reasons that are often true but beside the point: they step back for one that says more (MORE). harm: the part of the loss that the move did itself, and that doing nothing would have saved
const EMPTY=/^They have a good answer|The trade helps them more|What you get for it isn't|Your position gets|^There's no s/,WEAK=/^It was time to bring out|takes away some cover|^A knight on the edge|much more room|Now their \w+ can go there/,CHANCE=/^It was time to|^This pawn move doesn't help/,
 MORE=/^You moved the same|^This lets their pawn|and attacks your|gets away to|^Your queen comes out|stands in front of/;
const PAWN=/you don't get it back\.$|^You could have won their pawn on .*\.$/,SIDE=/and attacks your|has no safe move|weak pawns on the|better move wins/;
const rank=(l,harm)=>{const t=l[0]||'',pawn=l.find(x=>PAWN.test(x));if(pawn&&[EMPTY,WEAK,CHANCE,SIDE].some(x=>x.test(t)))return[pawn,...l];if(EMPTY.test(t))return[...l.filter(x=>!EMPTY.test(x)),...l];return WEAK.test(t)||harm>.65&&CHANCE.test(t)?[...l.filter(x=>MORE.test(x)),...l]:l};
// nothing falls, yet the move costs something: the usual reasons, each checked on the board
function* quiet(Chess,fen,f,past,big,stood=0,best=null,later=()=>'',good=null,sound=[]){const was=new Chess(fen),m=f.move,a=f.reply,me=f.me,g=new Chess(fen);play(g,m.from+m.to+(m.promotion||''));play(g,a.from+a.to+(a.promotion||''));
 const nr=+fen.split(' ')[5],r=me==='w'?['1','2','3']:['8','7','6'],rights=fen.split(' ')[2],early=nr<=12,home=atHome(g,me),castles=m.san.startsWith('O-O');
 const B=steps(Chess,fen,good),P=[m,...f.line].slice(0,14),calm=B.length&&Math.abs(stood)<250,late=ahead(Chess,fen,P,9);
 if(B[0]?.captured&&B[0].captured!=='p'&&!m.captured&&material(was,me)<=-2&&material(late,me)<=-2)yield`You don\'t take their ${NAME[B[0].captured]} on ${B[0].to}, so you stay behind in pieces.`;
 const hits=targets(g,a.to,me).filter(q=>q.type!=='k');if(hits.length>1&&a.piece!=='k'&&!g.attackers(a.to,me).some(s=>g.get(s).type!=='k'&&VAL[g.get(s).type]<=VAL[a.piece]))yield`Their ${f.by} ${a.captured?'takes':'goes to'} ${a.captured?`your ${f.hit} on ${f.at}`:f.at} and attacks your ${names(hits.map(q=>NAME[q.type]))} at once.${g.attackers(a.to,me).some(s=>g.get(s).type==='k')?' If your king takes it, it gets pulled out into the open.':''}`;
 const left=calm&&untaken(Chess,fen,past,m,B[0],P);if(left)yield left;
 const back=calm&&nr<21&&!a.captured&&!(m.piece==='k'&&(me==='w'?/[KQ]/:/[kq]/).test(rights))&&wasted(P);if(back&&stood-f.cp<180)yield back;
 if(a.captured==='p'&&f.pawn&&!(f.took&&a.to===m.to)&&!f.swap)yield`You lose a pawn: their ${f.by} takes it on ${f.at}.`;
 if(m.piece==='k'&&!castles&&!f.pawn&&(me==='w'?/[KQ]/:/[kq]/).test(rights)&&(!was.inCheck()||best&&best.piece!=='k'))yield'Your king has moved, so you can\'t castle any more.';
 if(m.piece!=='p'&&m.piece!=='k'&&VAL[a.piece]<VAL[m.piece]&&g.attackers(m.to,other(me)).includes(a.to))yield`Their ${f.by} ${a.captured?`takes your ${f.hit} on`:'goes to'} ${f.at} and chases your ${f.piece}, so you lose time.`;
 const mid=new Chess(fen);play(mid,m.from+m.to+(m.promotion||''));
 if(f.swap||f.again){const last=ahead(Chess,fen,P),end=Math.min(material(late,me),material(last,me))-material(was,me),how=f.sum>0&&(!calm||end>0)?`They give up more, but ${f.cp<0?'they stand better':'it works for them'}.`:f.sum>0&&end<0?`But soon they win it back${end===-1?', and you\'re a pawn short':', and more'}.`:f.sum===-1&&f.pawn?'In the end you\'re a pawn short.':later(true);
  if(!how&&calm){yield first(P,B);yield traded(P,B,Chess,fen);yield*aims(Chess,fen,P,B);if(!short(P,B))yield chase(was,B)}
  const settles=m.captured&&a.piece==='q'&&a.to===m.to&&/[c-f][45]/.test(a.to)&&P.length>6&&!P.slice(2,7).some(x=>x.from===a.to||x.to===a.to),go=f.again?`You take a ${f.took} on ${f.at}, and their ${f.by} takes back.`:`Their ${f.by} takes your ${f.hit} on ${f.at}, and you take back.`;
  if(how)yield`${go} ${how}`;else if(calm)for(const x of[settles&&'It stands well there, and you can\'t chase it away soon.',short(P,B)&&'In the end you\'re a pawn short.',centre(was,P,B),freer(Chess,fen,P,B)&&'Then their pieces have more room than yours.'])if(x)yield`${go} ${x}`;
  if(calm){yield*shared(Chess,fen,m,a,sound);yield falls(was,P,B)}
  return yield`${go} ${f.sum===0?'The trade helps them more than you.':'What you get for it isn\'t enough.'}`}
 const lost=a.captured==='p'&&calm&&material(late,me)<material(was,me)&&!P.slice(2,8).some(x=>x.color===me&&x.captured)&&`You lose a pawn: their ${f.by} takes it on ${f.at}.`;
 for(const x of reasonWhy(was,mid,g,f,best)){if(/no safe move/.test(x)&&lost)yield lost;if(/can go there\.$|comes under pressure\.$/.test(x)&&calm&&!a.captured)yield*aims(Chess,fen,P,B);yield x} // the last two fit good moves almost as often, so a plan goes first
 if(lost)yield lost;
 yield later();if(calm)yield first(P,B);
 const go=`Their ${f.by} ${a.captured?`takes your ${f.hit} on`:'goes to'} ${f.at}.`,harm=a.captured&&later(true);if(harm)yield`${go} ${harm}`;
 yield back;if(calm&&!a.captured){yield*habit(Chess,fen,P,B);yield*aims(Chess,fen,P,B)}
 const end=calm&&short(P,B);if(end)yield a.captured?`${go} In the end you\'re a pawn short.`:end;
 if(calm)yield falls(was,P,B);
 let fall=drift(stood,f.cp,big,a.captured,go);if(fall===DEEP||fall===NONE)fall=calm&&(centre(was,P,B)||chase(was,B))||(calm&&freer(Chess,fen,P,B)?'Soon their pieces have much more room than yours: they can go to far more squares.':plan(P))||fall;if(big)yield fall;
 if(early&&m.piece!=='p'&&'de'.includes(m.to[0])&&m.to[1]===r[2]){const q=g.get(m.to[0]+r[1]);if(q?.type==='p'&&q.color===me)yield`Your ${f.piece} stands in front of your own ${m.to[0]}-pawn and holds up your other pieces.`}
 if(early&&'nbq'.includes(m.piece)&&home>=2&&past.some(p=>p.slice(2,4)===m.from)&&B[0]?.from!==m.from&&!past.some(p=>p.slice(2,4)===B[0]?.from))yield`You moved the same ${f.piece} again while other pieces are still waiting at home.`;
 if(early&&m.piece==='p'&&m.from[0]==='f'&&m.from[1]===r[1]&&'eg'.includes(kingOf(g,me)[0])&&kingOf(g,me)[1]===r[0])yield'Moving this pawn takes away some cover from your king.';
 if(early&&a.piece==='p'&&/[de][45]/.test(a.to)&&!a.captured&&!B.slice(0,8).some(x=>x.color===a.color&&x.piece==='p'&&x.to===a.to))yield`This lets their pawn go to ${a.to} and take space in the centre.`;
 if(early&&m.piece==='n'&&'ah'.includes(m.to[0]))yield'A knight on the edge of the board reaches fewer squares.';
 if(calm)yield*shared(Chess,fen,m,a,sound);
 yield fall}
const FILLER=['A quiet move. Nothing big changes.','A calm move: no threat yet, and nothing goes wrong.','A small, steady move.','A useful step with the king.'];
/* threats: what would they do if this move were skipped? skipped() is the position to ask Stockfish about, or null.
   It is worth asking only when explain() comes back thin, so nobody waits for it otherwise */
export const skipped=(Chess,fen)=>{const g=new Chess(fen);if(g.inCheck())return null;const t=turned(fen,other(g.turn()));try{const h=new Chess(t);return h.isGameOver()?null:t}catch{return null}};
// the position after their best answer r, to ask what that answer threatens
export const answered=(Chess,fen,r)=>{const g=new Chess(fen);try{play(g,r.pv[0]);return skipped(Chess,g.fen())}catch{return null}};
// the threat in words, if it really wins something: {u, move, text}
function danger(Chess,fen,before,r,mine){const pass=skipped(Chess,fen);if(!pass||!r.pv?.length||before?.mate)return null;const g=new Chess(pass),c=g.turn(),mv=[];const m0=material(g,c),bal=[];
 for(const u of r.pv.slice(0,10)){try{mv.push(play(g,u))}catch{break}bal.push(material(g,c)-m0)}
 const m=mv[0];if(!m)return null;const o={u:m.from+m.to,move:m};
 if(r.mate>0&&r.mate<4)return{...o,text:`${spoken(m)}${r.mate===1?', checkmate':', and checkmate soon'}`};
 if(r.cp+(before?.cp||0)<100)return null; // a free move is always worth a little
 let i=0;while(i<mv.length-1&&i<6&&(mv[i+1].captured||/[+]/.test(mv[i].san)))i++;if(i>=mv.length-1)return null;
 if(m.captured&&bal[i]>0)return{...o,text:spoken(m)};
 const x=mv[2];if(!m.captured&&x?.captured&&x.from===m.to&&!mv[3]?.captured&&bal[2]>1)return{...o,text:`${spoken(m)}, to win ${mine?'your':'their'} ${NAME[x.captured]}`};
 return null}
// could they still carry it out for free after the move?
const stays=(g,t)=>g.get(t.from)?.type===t.piece&&g.moves({square:t.from,verbose:true}).some(x=>x.to===t.to&&x.captured)&&!g.attackers(t.to,other(g.turn())).length;
// what a good move does: up to two things that the board shows
function praise(Chess,fen,m,g,after,mine,seed){const p=NAME[m.piece],back=after?.pv?.[0]?.slice(2,4)===m.to;
 if(after?.mate<0)return`${g.inCheck()?'It gives check, and checkmate':'Checkmate'} ${after.mate===-1?'comes on the next move':`can't be stopped: ${-after.mate} more moves`}${back&&m.piece!=='p'?`, even though it gives up the ${p}`:''}.`;
 if(m.san.startsWith('O-O'))return`The king gets to safety, and the rook joins the game.`;
 const l=points(Chess,fen,m,g,after,mine);
 if(!l.length)return m.piece==='k'?FILLER[3]:FILLER[seed%3];
 const s=l.slice(0,2).join(', and ').replace(', and nothing can take back, and',', nothing can take back, and');return cap(s)+'.'}
// the things a move does, the most telling ones first
function points(Chess,fen,m,g,after,mine){const was=new Chess(fen),me=m.color,opp=other(me),own=mine?'your':'their',their=mine?'their':'your',p=NAME[m.piece],l=[],early=+fen.split(' ')[5]<=12;
 const back=after?.pv?.[0]?.slice(2,4)===m.to;
 if(m.san.startsWith('O-O'))return l;
 const t=targets(g,m.to,opp).filter(q=>q.type!=='k'),two=t.length>1&&!g.inCheck(),lure=after?.pv?.[0]&&back&&g.get(after.pv[0].slice(0,2))?.type==='k'&&m.piece!=='p',safe=!g.attackers(m.to,opp).some(s=>g.get(s).type!=='k'&&VAL[g.get(s).type]<VAL[m.piece]),danger=was.attackers(m.from,opp).some(s=>VAL[was.get(s).type]<VAL[m.piece])||was.attackers(m.from,opp).length&&!was.attackers(m.from,me).length;
 if(two&&safe)l.push(`it attacks ${their} ${names(t.map(q=>NAME[q.type]))} at once`);if(lure&&two)l.push(`if ${their} king takes the ${p}, it gets pulled out into the open`);
 if(m.promotion)l.push(`the pawn becomes a ${NAME[m.promotion]}`);
 if(m.captured)l.push(`it takes ${their} ${NAME[m.captured]}${g.attackers(m.to,opp).length?'':', and nothing can take back'}`);
 if(g.inCheck())l.push('it gives check');
 if(g.inCheck()&&early&&!g.attackers(m.to,opp).length&&kingOf(g,opp)[1]!==(opp==='w'?'1':'8'))l.push(`${their} king is out in the open`);
 if(t.length&&safe&&!two)l.push(`it attacks ${their} ${names(t.map(q=>NAME[q.type]))}`);
 if(was.inCheck())l.push('it gets out of check');else if(danger&&m.piece!=='p'&&m.piece!=='k'&&!m.captured)l.push(`${own} ${p} gets out of danger`);
 const saved=all(g,me).find(q=>q.square!==m.to&&q.type!=='k'&&g.attackers(q.square,opp).length&&was.attackers(q.square,opp).length&&!was.attackers(q.square,me).length&&g.attackers(q.square,me).includes(m.to));
 if(saved)l.push(`it guards ${own} ${NAME[saved.type]} on ${saved.square}`);
 if(early&&(m.piece==='n'&&'bg'.includes(m.from[0])||m.piece==='b'&&'cf'.includes(m.from[0]))&&m.from[1]===(me==='w'?'1':'8')){l.push(`it brings ${own} ${p} into the game`);
  if(m.piece==='n'){const c=['d4','e4','d5','e5'].filter(s=>g.attackers(s,me).includes(m.to));if(c.length)l.push(`it watches ${list(c)} in the centre`)}
  else{const y=me==='w'?'1':'8',k=g.get('e'+y);if(m.from[0]==='f'&&k?.type==='k'&&k.color===me&&!g.get('g'+y)&&/[KQkq]/.test(fen.split(' ')[2]))l.push('it clears the way to castle')}}
 if(m.piece==='p'&&early){if(/[de][45]/.test(m.to)&&!m.captured)l.push('it takes space in the centre');
  const f=m.to[0],up=me==='w'?1:-1,rank=+m.to[1],mid=me==='w'?4:5,next=(c,y)=>c+(me==='w'?y:9-y),key={c:'d',f:'e'}[f];
  if(!m.captured&&key&&rank===mid)l.push(`it guards ${key+(rank+up)}, so it fights for the centre`);
  else if(!m.captured&&rank===mid-up){const near1={c:['d'],d:['e','c'],e:['d'],f:['e']}[f]||[],held=near1.find(c=>{const q=g.get(c+mid);return q?.type==='p'&&q.color===me}),plan=near1.find(c=>'de'.includes(c)&&!g.get(c+mid)&&g.get(next(c,2))?.type==='p'&&g.get(next(c,2)).color===me);
   if(held){if(!l.some(x=>x.endsWith('pawn on '+held+mid)))l.push(`it supports ${own} pawn on ${held+mid}`)}else if(plan)l.push(`it prepares pawn to ${plan+mid}`);
   else if('ah'.includes(f))l.push(`it keeps ${their} pieces off ${(f==='a'?'b':'g')+(rank+up)}`)}
  const shut=all(was,me).filter(q=>q.type==='b'&&!near(q.square).some(s=>s[0]!==q.square[0]&&s[1]!==q.square[1]&&!was.get(s))&&near(q.square).some(s=>s===m.from&&s[0]!==q.square[0]&&s[1]!==q.square[1]));if(shut.length)l.push(`it opens a path for ${own} bishop`)}
 if(m.piece==='p'&&!m.promotion&&!early){const x=m.to[0],y=+m.to[1],free=!all(g,opp).some(q=>q.type==='p'&&Math.abs(q.square.charCodeAt(0)-x.charCodeAt(0))<2&&(me==='w'?+q.square[1]>y:+q.square[1]<y));if(free)l.push('this pawn has no enemy pawns in its way')}
 if(back&&!m.captured&&'nbrq'.includes(m.piece)&&after.pv[1]?.slice(2,4)!==m.to&&after.cp<150)l.push(`the ${p} is given up on purpose`);
 // quieter things, only when there is nothing louder to say
 if(l.length<2&&!g.inCheck()&&!m.captured){const c=me,y=row(m.to,c),low=[],mob=()=>reach(g,m.to)-reach(was,m.from),guarded=g.attackers(m.to,c).length>0,quiet=!g.attackers(m.to,opp).some(s=>g.get(s).type==='p');
  if(m.piece==='r'&&m.from[0]!==m.to[0]&&openFile(g,m.to))low.push(`it takes the open ${m.to[0]}-file`);
  if(m.piece==='r'&&y===7&&pawns(g,opp).some(q=>q.square[1]===m.to[1]))low.push(`it gets in among ${their} pawns`);
  if('nb'.includes(m.piece)&&firm(g,m.to,c))low.push(`no pawn can chase it away from ${m.to}`);
  const ahead=pawns(g,opp).find(q=>q.square[0]===m.to[0]&&row(q.square,c)===y+1&&passed(g,q.square,opp));if(ahead&&m.piece!=='p')low.push(`it stands in the way of ${their} pawn on ${ahead.square}`);
  if('qrbn'.includes(m.piece)&&guarded&&quiet){const q=all(g,opp).find(q=>q.type===m.piece&&g.attackers(q.square,c).includes(m.to)&&!was.attackers(q.square,c).includes(m.from)&&g.attackers(q.square,opp).length);if(q)low.push(`it offers to trade ${NAME[m.piece]}s`)}
  if(m.piece==='p'){const k=kingOf(g,c),flee=near(k).includes(m.from)&&row(k,c)===1&&!g.attackers(m.from,opp).length&&!near(k).some(s=>row(s,c)===2&&!was.get(s)&&!was.attackers(s,opp).length);if(flee)low.push(`it gives ${own} king a way out`);
   if(passed(g,m.to,c)&&early)low.push('this pawn has no enemy pawns in its way');
   const ban=SQ.find(s=>row(s,c)<=5&&!g.get(s)&&g.attackers(s,c).includes(m.to)&&!was.attackers(s,c).length&&g.attackers(s,opp).some(x=>'nb'.includes(g.get(x).type)));if(ban&&!l.some(x=>/pieces off/.test(x)))low.push(`it keeps ${their} ${NAME[g.get(g.attackers(ban,opp).find(x=>'nb'.includes(g.get(x).type))).type]} away from ${ban}`);
   else if(y===5&&!early)low.push(`it takes space ${m.to[0]<'d'?'on the queen\'s side':m.to[0]>'e'?'on the king\'s side':'in the centre'}`)}
  const wide=all(g,c).filter(q=>'brq'.includes(q.type)&&q.square!==m.to&&was.get(q.square)?.type===q.type).map(q=>[reach(g,q.square)-reach(was,q.square),q]).sort((a,b)=>b[0]-a[0])[0];if(wide?.[0]>=3)low.push(`it opens a line for ${own} ${NAME[wide[1].type]} on ${wide[1].square}`);
  if(m.piece==='k'&&[me,opp].every(z=>all(g,z).filter(q=>q.type!=='p').reduce((n,q)=>n+VAL[q.type],0)<=13)){const d=s=>Math.max(Math.abs(col(s)-100.5),Math.abs(s[1]-4.5));if(d(m.to)<d(m.from))low.push('the king comes closer to the middle, where it helps in an endgame')}
  if('nbrq'.includes(m.piece)&&mob()>=3)low.push(`${own} ${NAME[m.piece]} reaches more squares from ${m.to}`);
  l.push(...low)}
 return l}

export{story,targets,backRank,near,all,kingOf,material,VAL,between,turned,names,next,points,safeMoves,atHome,passed,pawns,row,col,reach,quiet,steps,SOFT}
