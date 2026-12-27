// Turns Stockfish's answer to a wrong puzzle move into plain words, and a puzzle's solution into hints.
// facts() works out what happens and claims only what it can see on the board; words() picks a sentence for it.
export const NAME={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
const VAL={p:1,n:3,b:3,r:5,q:9,k:0},other=c=>c==='w'?'b':'w';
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
 for(const x of r.pv.slice(0,14)){let y;try{y=play(g,x)}catch{break}line.push(y);bal.push(material(g,me)-m0);pos.push(g.fen())}
 if(!line.length)return null;
 const a=line[0],after=new Chess(pos[0]);Object.assign(f,{line,reply:a,by:NAME[a.piece],at:a.to,hit:a.captured&&NAME[a.captured]});
 if(r.mate>0){f.n=r.mate;const end=line[2*f.n-2],e=end&&new Chess(pos[2*f.n-2]);
  if(e?.isCheckmate()){f.show=2*f.n-2;f.end=end;f.endBy=NAME[end.piece];if(backRank(e,end))return{...f,tag:f.n===1?'back rank':'back rank soon'}}
  return{...f,tag:f.n===1?'mated':'mated soon'}}
 // follow the line until the captures stop: a capture, a check, an answer to a check, or a threat that is carried out
 let i=0;while(i<8&&i+1<line.length){const n=line[i+1],nn=line[i+2];if(n.captured||n.promotion||/[+]/.test(n.san)||/[+]/.test(line[i].san)||n.color===me&&nn&&(nn.captured||nn.promotion))i++;else break}
 const settled=i+1<line.length;f.net=bal[i+1];f.settled=settled;
 const part=line.slice(0,i+1),lost=part.map((x,j)=>({x,j})).filter(({x,j})=>x.color===opp&&x.captured&&!(j&&part[j-1].captured&&part[j-1].to===x.to&&VAL[part[j-1].captured]>=VAL[x.captured])),got=part.filter(x=>x.color===me&&x.captured);
 if(settled&&f.net<=-2){
  const pr=part.findIndex(x=>x.color===opp&&x.promotion);if(pr>=0&&bal[pr]>-2){f.show=pr;f.pawnTo=part[pr].to;f.becomes=NAME[part[pr].promotion];return{...f,tag:'promotes'}}
  if(lost.length>1&&lost.every(o=>o.x.captured==='p')){f.show=lost[lost.length-1].j;f.count=lost.length;return{...f,tag:'pawns fall'}}
  if(lost.length){const big=lost.reduce((p,o)=>VAL[o.x.captured]>VAL[p.x.captured]?o:p),c=big.x;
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
 forked:f=>[`Their ${f.by} goes to ${f.at} and attacks your ${list(f.fork)} at once. You can't save everything.`,`Watch out for a fork: from ${f.at}, their ${f.by} hits your ${list(f.fork)} together.`],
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
 const what=`${p[0].toUpperCase()+p.slice(1)} ${m.captured?`takes the ${NAME[m.captured]} on`:'to'} ${m.to}${m.promotion?`, making a ${NAME[m.promotion]}`:''}${h.isCheckmate()?', checkmate':king?', check':''}.`;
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
export function story(Chess,past,sol){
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
const atHome=(g,c)=>all(g,c).filter(q=>(q.type==='n'&&'bg'.includes(q.square[0])||q.type==='b'&&'cf'.includes(q.square[0]))&&q.square[1]===(c==='w'?'1':'8')).length;
const chance=cp=>100/(1+Math.exp(-.00368208*cp));
export function explain(Chess,fen,u,before,after,{mine=true,past=[],seed=0,bad=null}={}){
 const g=new Chess(fen),m=play(g,u),name=spoken(m),cap=s=>s[0].toUpperCase()+s.slice(1);
 if(g.isCheckmate())return{verdict:'Checkmate',text:`${cap(name)} ends the game.`};
 let best=null;try{best=before?.pv?.length?play(new Chess(fen),before.pv[0]):null}catch{}
 const was=before?.cp??0,now=after?-after.cp:0,top=Math.max(was,now),cost=chance(top)-chance(now),missed=before?.mate>0&&!(after?.mate<0),same=best&&best.from===m.from&&best.to===m.to&&best.promotion===m.promotion;
 const wrong=bad??(!same&&(missed||cost>=5.5||top-now>=300&&now<1500));
 const verdict=!wrong?same?'Best move':'Good move':missed?'Missed checkmate':cost>=15?'Blunder':cost>=10?'Mistake':'Not the best';
 if(!wrong)return{verdict,text:praise(Chess,fen,m,g,after,mine,seed)};
 const f=facts(Chess,fen,u,after,{sol:before?.pv?.slice(0,1)}),better=best&&!same?mine?`Better was ${spoken(best)}.`:`They should have played ${spoken(best)}.`:'';
 if(!f)return{verdict,text:'',better};
 const text=mine?HARM.test(f.tag)?words(f,seed):missed?`There was a forced checkmate here${before.mate>1?`, in ${before.mate} moves`:''}.`:quiet(Chess,fen,f,past,cost>=10):punish(f);
 return{verdict,text,better,tag:f.tag}}
// the other side went wrong: what it gives you
function punish(f){const b=NAME[f.reply?.piece]||'',cap=f.lose||f.hit;
 switch(f.tag){
 case'stalemate':case'draw':return'That makes it a draw.';
 case'back rank':case'mated':return`Now your ${b} can go to ${f.at}, and that's checkmate.`;
 case'back rank soon':case'mated soon':return`Now you can force checkmate in ${f.n} moves, starting with your ${b} to ${f.at}.`;
 case'promotes':return`Now your pawn can reach ${f.pawnTo} and become a ${f.becomes}.`;
 case'forked':return`Now your ${b} can go to ${f.at} and attack their ${list(f.fork)} at once.`;
 case'line':return`Now you can win their ${f.lose}. It starts with your ${b} going to ${f.at}.`;
 case'pawns fall':return`Now you can win ${f.count} pawns, starting with your ${b} to ${f.at}.`;
 case'left guard':return`Their ${f.piece} was guarding the ${f.lose} on ${f.loseAt}. Now your ${b} can take it.`;}
 return f.hit?`Now your ${b} can take their ${cap} on ${f.at}.`:`Your best answer is ${b} to ${f.at}.`}
// nothing falls, yet the move costs something: the usual reasons, each checked on the board
function quiet(Chess,fen,f,past,big){const was=new Chess(fen),m=f.move,a=f.reply,me=f.me,g=new Chess(fen);play(g,m.from+m.to+(m.promotion||''));play(g,a.from+a.to+(a.promotion||''));
 const nr=+fen.split(' ')[5],r=me==='w'?['1','2','3']:['8','7','6'],rights=fen.split(' ')[2],early=nr<=12,home=atHome(g,me),castles=m.san.startsWith('O-O');
 const hits=targets(g,a.to,me).filter(q=>q.type!=='k');if(hits.length>1&&a.piece!=='k'&&!g.attackers(a.to,me).some(s=>g.get(s).type!=='k'&&VAL[g.get(s).type]<=VAL[a.piece]))return`Their ${f.by} ${a.captured?'takes':'goes to'} ${a.captured?`your ${f.hit} on ${f.at}`:f.at} and attacks your ${list([...new Set(hits.map(q=>NAME[q.type]))])} at once.${g.attackers(a.to,me).some(s=>g.get(s).type==='k')?' If your king takes it, it gets pulled out into the open.':''}`;
 if(a.captured==='p'&&f.settled&&f.net===-1)return`You lose a pawn: their ${f.by} takes it on ${f.at}.`;
 if(m.piece==='k'&&!castles&&(me==='w'?/[KQ]/:/[kq]/).test(rights)&&!was.inCheck())return'Your king has moved, so you can\'t castle any more.';
 if(m.piece!=='p'&&m.piece!=='k'&&VAL[a.piece]<VAL[m.piece]&&g.attackers(m.to,other(me)).includes(a.to))return`Their ${f.by} goes to ${f.at} and chases your ${f.piece}, so you lose time.`;
 if(big)return a.captured?`Their ${f.by} takes your ${f.hit} on ${f.at}, and your position gets much worse.`:`Their ${f.by} goes to ${f.at}, and your position gets much worse.`;
 if(early&&m.piece!=='p'&&'de'.includes(m.to[0])&&m.to[1]===r[2]){const q=g.get(m.to[0]+r[1]);if(q?.type==='p'&&q.color===me)return`Your ${f.piece} stands in front of your own ${m.to[0]}-pawn and holds up your other pieces.`}
 if(early&&'nbq'.includes(m.piece)&&home>=2&&past.some(p=>p.slice(2,4)===m.from))return`You moved the same ${f.piece} again while other pieces are still waiting at home.`;
 if(early&&m.piece==='p'&&m.from[0]==='f'&&m.from[1]===r[1]&&'eg'.includes(kingOf(g,me)[0])&&kingOf(g,me)[1]===r[0])return'Moving this pawn takes away some cover from your king.';
 if(early&&a.piece==='p'&&/[de][45]/.test(a.to)&&!a.captured)return`This lets their pawn go to ${a.to} and take space in the centre.`;
 if(early&&m.piece==='n'&&'ah'.includes(m.to[0]))return'A knight on the edge of the board reaches fewer squares.';
 if(early&&m.piece==='p'&&'abgh'.includes(m.from[0])&&home>=3)return'This pawn move doesn\'t help your pieces get out, and most of them are still at home.';
 return a.captured?`Their ${f.by} takes your ${f.hit} on ${f.at}, and your position gets a bit worse.`:`Nothing is lost right away, but after their ${f.by} goes to ${f.at} your position is a bit worse.`}
// what a good move does: up to two things that the board shows
function praise(Chess,fen,m,g,after,mine,seed){const was=new Chess(fen),me=m.color,opp=other(me),own=mine?'your':'their',their=mine?'their':'your',p=NAME[m.piece],l=[],early=+fen.split(' ')[5]<=12;
 const back=after?.pv?.[0]?.slice(2,4)===m.to;
 if(after?.mate<0)return`${g.inCheck()?'It gives check, and checkmate':'Checkmate'} ${after.mate===-1?'comes on the next move':`can't be stopped: ${-after.mate} more moves`}${back&&m.piece!=='p'?`, even though it gives up the ${p}`:''}.`;
 if(m.san.startsWith('O-O'))return`The king gets to safety, and the rook joins the game.`;
 const t=targets(g,m.to,opp).filter(q=>q.type!=='k'),two=t.length>1&&!g.inCheck(),lure=after?.pv?.[0]&&back&&g.get(after.pv[0].slice(0,2))?.type==='k'&&m.piece!=='p',safe=!g.attackers(m.to,opp).some(s=>g.get(s).type!=='k'&&VAL[g.get(s).type]<VAL[m.piece]),danger=was.attackers(m.from,opp).some(s=>VAL[was.get(s).type]<VAL[m.piece])||was.attackers(m.from,opp).length&&!was.attackers(m.from,me).length;
 if(two&&safe)l.push(`it attacks ${their} ${list([...new Set(t.map(q=>NAME[q.type]))])} at once`);if(lure&&two)l.push(`if ${their} king takes the ${p}, it gets pulled out into the open`);
 if(m.promotion)l.push(`the pawn becomes a ${NAME[m.promotion]}`);
 if(m.captured)l.push(`it takes ${their} ${NAME[m.captured]}${g.attackers(m.to,opp).length?'':', and nothing can take back'}`);
 if(g.inCheck())l.push('it gives check');
 if(g.inCheck()&&early&&!g.attackers(m.to,opp).length&&kingOf(g,opp)[1]!==(opp==='w'?'1':'8'))l.push(`${their} king is out in the open`);
 if(t.length&&safe&&!two)l.push(`it attacks ${their} ${list([...new Set(t.map(q=>NAME[q.type]))])}`);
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
   if(held)l.push(`it supports ${own} pawn on ${held+mid}`);else if(plan)l.push(`it prepares pawn to ${plan+mid}`);
   else if('ah'.includes(f))l.push(`it keeps ${their} pieces off ${(f==='a'?'b':'g')+(rank+up)}`)}
  const shut=all(was,me).filter(q=>q.type==='b'&&!near(q.square).some(s=>s[0]!==q.square[0]&&s[1]!==q.square[1]&&!was.get(s))&&near(q.square).some(s=>s===m.from&&s[0]!==q.square[0]&&s[1]!==q.square[1]));if(shut.length)l.push(`it opens a path for ${own} bishop`)}
 if(m.piece==='p'&&!m.promotion&&!early){const x=m.to[0],y=+m.to[1],free=!all(g,opp).some(q=>q.type==='p'&&Math.abs(q.square.charCodeAt(0)-x.charCodeAt(0))<2&&(me==='w'?+q.square[1]>y:+q.square[1]<y));if(free)l.push('this pawn has no enemy pawns in its way')}
 if(back&&!m.captured&&'nbrq'.includes(m.piece)&&after.pv[1]?.slice(2,4)!==m.to&&after.cp<150)l.push(`the ${p} is given up on purpose`);
 if(!l.length)return m.piece==='k'?'A useful step with the king.':['A quiet move. Nothing big changes.','A calm move: no threat yet, and nothing goes wrong.','A small, steady move.'][seed%3];
 const s=l.slice(0,2).join(', and ').replace(', and nothing can take back, and',', nothing can take back, and');return s[0].toUpperCase()+s.slice(1)+'.'}
