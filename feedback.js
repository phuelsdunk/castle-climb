// What the game says when something is over: a game, a puzzle, a climb, Rush, a break. No page here, only facts in and texts out, so tools/test.mjs can check them.
// Every sentence is a fact about this one moment, and rarely true of the opposite one (docs/game-design.md, "The game's messages"). No praise that isn't earned, no call to play on.
import {BACK} from './elo.js';
export const num=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const signed=d=>(d>=0?'+':'')+d;
export const LINE=78,NARROW=64; // characters that make two lines on a small phone: after a game, and in the bigger letters after a puzzle
// the parts that fit, the most important first. last: always there, at the end
export const fit=(room,parts,last='')=>{let n=last.length;return[...parts.filter(p=>p&&(n+p.length+1<=room||n===last.length)&&(n+=p.length+1)),last].filter(Boolean).join(' ')};
// best: the best rating before. A first rating can't be a new best
export const rating=(now,old,best)=>best&&now>best?`New best rating: ${now} (${signed(now-old)})!`:`Rating ${now} (${signed(now-old)}).`;

/* who was ahead during a game, in the points that stand next to the board, counted after every full move: every claim has to hold against that plain list. l: the moves of chess.js, me: your colour
 low, high: the furthest you were behind and ahead for two moves on end, sure: it was never more, not even in the middle of a trade, end: how it stood last, led, trailed: how many moves you were ahead and behind, back: LEAD behind and even again after that, both for two moves on end, since: from this move to the end the winner was ahead (0: wasn't clearly ahead at the end), close: nobody was clearly ahead before that */
const WORTH={p:1,n:3,b:3,r:5,q:9},LEAD=3;
export function story(l,me,s){let sum=0;const v=l.map(m=>sum+=((WORTH[m.captured]||0)+(m.promotion?WORTH[m.promotion]-1:0))*(m.color===me?1:-1)).filter((_,i)=>i%2||i===l.length-1),w=s===1?1:-1,end=v.at(-1)||0,
 two=v.slice(1).map((n,i)=>Math.max(n,v[i])),low=Math.min(0,...two),high=Math.max(0,...v.slice(1).map((n,i)=>Math.min(n,v[i]))),since=end*w>=2?v.findLastIndex(n=>n*w<=0)+2:0,deep=two.indexOf(low)+1;
 return{low,high,sure:[low===Math.min(0,...v),high===Math.max(0,...v)],end,led:v.filter(n=>n>0).length,trailed:v.filter(n=>n<0).length,back:low<=-LEAD&&v.slice(deep).some((n,i,l)=>n>=0&&l[i+1]>=0),since,close:v.slice(0,since?since-1:v.length).every(n=>Math.abs(n)<3)}}

/* everything there is to say about a finished game, the rarest and best first. s: 1, .5 or 0 for you, above: how much higher they are rated, m: moves, now, old and best: your rating after and before it, and the best before, last: your results in the last games, this one too, met: your results against them before, t: story(), left: seconds on your clock, first: what kind of game it was, if it was your first,
 tight: something else is said too, so there is less room */
export function gameFacts({s,mate,name,above,m,now,old,best,last,met=[],t,left=Infinity,first,tight}){
 const won=last.filter(v=>v===1).length,row=last.length-1-last.findLastIndex(v=>v!==1),pts=v=>num(Math.abs(v),'point'),far=(v,sure)=>sure?pts(v)+' behind':Math.abs(v)>4?'far behind':'behind',down=far(t.low,t.sure[0]),up=above>=70&&`${name} is rated ${num(above,'point')} higher.`,close=t.since>9&&t.close&&!tight;
 return(s===1?[t.low<=-LEAD&&`You were ${down} and still won.`,mate&&m<=20&&`Checkmate in only ${m} moves.`,up,met.at(-1)===0&&`Last time ${name} won, this time you.`,first&&`Your first ${first} game, and you won it.`,left<=10&&`You had ${num(Math.max(1,Math.round(left)),'second')} left.`,row>2&&`That's ${row} wins in a row.`,
   t.since?close?`Close until move ${t.since}, then you led to the end.`:`You led from move ${t.since} to the end.`:mate?'Checkmate without being far ahead in pieces.':'It was close, and your clock decided it.']
  :s?[t.end<=-LEAD?`You saved it from ${pts(t.end)} behind.`:t.low<=-LEAD&&(t.end<0?t.sure[0]?`You saved it from ${down}.`:`You were ${down} and saved it.`:`You came back from ${down}.`),up,t.end>=LEAD?`You were ${pts(t.end)} ahead.`:t.led>m/2?'You led most of the game.':t.trailed>m/2?`${name} led most of the game.`:t.close&&'Nobody was ever far ahead.',
    t.high>=LEAD&&t.end<LEAD&&t.trailed<=m/2&&`${name} came back from ${far(t.high,t.sure[1])}.`,Math.abs(t.end)<LEAD&&t.low<=-2&&t.high>=2&&'Neither of you could keep a lead.',`It ended ${t.end?'almost ':''}even in pieces.`]
  :[t.back&&`You were ${down} and came back to even.`,t.led>4&&t.high>1&&t.since&&`You were ahead for ${t.led} moves before ${name} turned it.`,close&&`Close until move ${t.since}, then ${name} led to the end.`,up,best-old>=8&&best-now<=30&&`Only ${num(best-now,'point')} from your best rating.`,last.length>4&&won>2&&`You won ${won} of your last ${last.length} games.`,
   t.since&&m-t.since>14&&`You held out for ${m-t.since} moves with fewer pieces.`,t.since?`${name} led from move ${t.since} to the end.`:`${t.end>1?`You were ${pts(t.end)} ahead`:t.end?'The pieces were almost even':'The pieces were even'}${tight?'':` when ${mate?'the checkmate came':'it ended'}`}.`]).filter(Boolean)}

/* the end of a game: [title, text]. The winner is named, so that a loss is about their good game.
 n: moves of both sides, say: what the game did for a tournament, or for a place on the map in parts, the most important first, short: too few moves to say anything */
export function ending({s,why,name,n,now,old=now,best,say,short,...o}){const mate=why==='Checkmate',
  how=mate||why==='You gave up'?'':why==='Stalemate'?'Stalemate: no move left.':why.replace('The same position came three','Same position 3')+'.',facts=short?[]:gameFacts({s,mate,name,m:Math.ceil(n/2),now,old,best,tight:how||say,...o}).slice(0,2); // two at most: more would be a report
 return[s===1?'You win!':s?'A draw':name+' wins',fit(LINE,[].concat(say||[],how,facts),rating(now,old,best))]}

const since=d=>d>1?`${d} days ago`:d?'Yesterday':'Earlier today';
/* a solved puzzle: [title, text]. clean: without a wrong try or a hint, wrong: wrong tries, help: hints that gave something away, mate: it ended in checkmate, theme: [name, sentence] or nothing while it is a secret, above: how much harder it was than your rating, run: solved in a row, key: the move that was hard to find, in words, or the first of several, ago: days since you got it wrong, back: it came back after it was solved once, kept: it is still in the repair shop,
 place: what it did for its place, tail: the rating, if it changed */
export function solved({clean,wrong,help,mate,theme,above,run,key,ago,back,kept,place='',tail=''}){
 const hard=above>=80&&`It was rated ${above} points above you.`,what=theme&&(clean&&!(ago>=0||back)?theme[1]:`${theme[0]}: ${theme[1]}`);
 if(!clean)return[help?'Solved with hints':wrong>1?'You kept looking and found it!':'Found at the second try!',fit(NARROW,[place,what||key&&`${key} was the right move.`,kept&&'It stays in the repair shop until you solve it without help.',hard],tail)];
 const fixed=ago>=0,row=run>2&&`${run} in a row`;
 const title=back?'Fixed for good!':fixed?'Mistake fixed!':theme?theme[0]+'!':above>=80?'That was a hard one!':mate?'Checkmate!':row?row+'!':'Solved at the first try!';return[title,
  fit(NARROW,[place,fixed&&`${since(ago)} you got it wrong.`,fixed&&`It comes back in ${BACK} days.`,back&&'You still knew it days later. It leaves the repair shop now.',hard,what,row&&title!==row+'!'&&row+'.',key&&`It began with ${key[0].toLowerCase()+key.slice(1)}.`],tail)]}
// a wrong try. move: in words, right: how many moves were right before it, again: not the first wrong try, run: solved in a row before it, ago: days since you got the same puzzle wrong, wrong: how many different moves were wrong so far, easier: its place makes up for it, tail: the rating
export const missed=({move,right,again,above,run,easier,ago,wrong,tail})=>[`${move} isn't it`,fit(NARROW,[right>0&&(right>1?`The first ${right} moves were right.`:'Your first move was right.'),again&&wrong>1&&`You have ruled out ${wrong} moves now.`,ago>=0&&!again&&`A stubborn one: ${since(ago).toLowerCase()} it got you too.`,above>=50&&!again&&`This one is rated ${above} points above you.`,run>2&&`You had ${run} right in a row before this.`,easier&&'The next one here will be easier.','More tries cost nothing.','Why not? shows what goes wrong.'],again?'':tail)];

// Rush is over: [title, text]. n: solved, best: the best before, top: the rating of the hardest one solved, r: your rating, safe: Rush didn't change it
export function rushed({n,best,top,r,safe}){
 if(!n)return['Rush is over',best?`None this time. Your best of ${best} still stands.`:`None this time.${safe?' Your puzzle rating stays as it is.':''}`];
 return[`${n} solved`,!best?'Your first result in Rush.':n>best?`New best! ${n-best} more than before.`:n===best?'Exactly as many as your best.':best-n<4&&n>2*(best-n)?`Only ${best-n} less than your best. The hardest one was rated ${top}.`:`The hardest one was rated ${top}${top-r>=50?`, ${top-r} points above you`:''}. Your best is ${best}.`]}

// a climb that went all the way: [title, text]. first, gold: what it won, tries: climbs lost here before the first good one, lost: lines lost here (older saves know only those), past: it went past a mistake you made here, times: good climbs with this colour, road, fresh: names of variations you met for the first time, side: the colour that is left for the golden floor, note: why it ends here
export function climbed({first,gold,tries,lost,past,times,me,road,fresh,side,good,note}){
 return[past?'You got past your old mistake!':first?tries?`You made it, on try ${tries+1}!`:lost?'You made it to the end!':'At the first try!':gold?'Now you know both sides!':`Climb ${times} here as ${me}!`,
  fit(NARROW,[road&&'A new road appears on the map.',side&&`One good climb as ${side} is left for the golden floor.`,fresh.length&&`New to you: ${fresh.slice(0,2).join(' and ')}.`,`${num(good,'good move')}.`,note])]}
// a climb that ended with a mistake. before: how far you got here last time, in moves of both sides
export const slipped=({good,move,n,before})=>good&&before&&n>before?`Further than last time!`:good>2?`${good} good moves!`:good?`${num(good,'good move')}, then a slip`:`${move} isn't it`;

// back after a break of some days: one thing from before it. game: [name, result] of the last game, solved: puzzles that day, open: who you still play without a clock, places: how many are finished on the map
export const welcome=({game,solved,open,places})=>`Welcome back! ${open?`Your game with ${open} is as you left it.`:game?.[1]===1?`In your last game you beat ${game[0]}.`:solved?`Last time you solved ${num(solved,'puzzle')}.`:game?.[1]===.5?`Your last game was a draw with ${game[0]}.`:places>2?`You have finished ${places} places so far.`:'Everything is as you left it.'}`;
