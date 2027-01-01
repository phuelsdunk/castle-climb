// writes the film of a mistake (an opening or a game) from rules and Stockfish, nothing by hand. Everything here runs in the app too: E.ask is fish.many() with a number of nodes.
// Scenes: {m: a move that is played, them: 1 for theirs, g: [moves] only imagined, back: 1 for first back to before the mistake, t: title, d: text, a: arrows [from, to, colour], r: rings [square, colour]}
import {Chess} from '../../chess.js';
import {seconds} from './time.mjs';
import {explain,skipped,answered,targets,kingOf,near,all,material,between,names,next,points,safeMoves,atHome,passed,pawns,row,reach,SOFT,NAME,VAL,other,play} from './ex.mjs';
const Y='y',R='r',W='w',N=t=>NAME[t],uci=m=>m.from+m.to+(m.promotion||''),cap=s=>s[0].toUpperCase()+s.slice(1),chance=cp=>100/(1+Math.exp(-.00368208*cp)),an=n=>'a '+n;
const at=(fen,l=[])=>{const g=new Chess(fen);for(const u of l)play(g,u);return g};
// is the piece on s in danger: attacked by something cheaper, or attacked and not guarded?
const loose=(g,s)=>{const p=g.get(s);if(!p||p.type==='k')return false;const by=g.attackers(s,other(p.color)).filter(x=>g.get(x).type!=='k'||!g.attackers(s,p.color).length);return by.some(x=>VAL[g.get(x).type]<VAL[p.type]&&g.get(x).type!=='k')||by.length>0&&!g.attackers(s,p.color).length};
// plays a line up to where nothing is taken and nobody is in check. net: what it brings me, key: the last capture that matters
function run(fen,pv,me,max=12){const g=new Chess(fen),m0=material(g,me),mv=[];let end=-1;for(const u of pv.slice(0,max)){let m;try{m=play(g,u)}catch{break}mv.push({m,net:material(g,me)-m0,check:g.inCheck(),fen:g.fen()})}
 for(let i=0;i<mv.length;i++){const n=mv[i+1],k=mv[i+2];if(!n){if(mv[i].m.captured||mv[i].check)end=-1;else end=i;break}if(!n.m.captured&&!n.m.promotion&&!mv[i].check&&!n.check&&!(k&&(k.m.captured||k.m.promotion))){end=i;break}}
 const net=end<0?null:mv[end].net;let key=-1;if(net!==null)for(let i=0;i<=end;i++)if(mv[i].m.captured||mv[i].m.promotion)key=i;return{mv,end,net,key}}
// 'a knight for two pawns': what both sides took in the moves that were shown. Equal pieces cancel out
export function tally(l,me){const a=l.filter(m=>m.color!==me&&m.captured).map(m=>m.captured),b=l.filter(m=>m.color===me&&m.captured).map(m=>m.captured);for(const k of[...a]){let i=b.indexOf(k);if(i<0&&'bn'.includes(k))i=b.findIndex(x=>'bn'.includes(x));if(i>=0){a.splice(a.indexOf(k),1);b.splice(i,1)}}
 const say=l=>{const o=[...'qrbnp'].filter(k=>l.includes(k)).map(k=>{const c=l.filter(x=>x===k).length;return c>1?`${['two','three','four','five'][c-2]} ${N(k)}s`:k==='q'?'the queen':an(N(k))});return o.length<2?o.join(''):o.slice(0,-1).join(', ')+' and '+o.at(-1)};return{gave:say(a),got:say(b),n:b.reduce((s,k)=>s+VAL[k],0)-a.reduce((s,k)=>s+VAL[k],0)}}
const total=(l,me)=>{const{gave,got}=tally(l,me);return gave&&got?`You give ${gave} for ${got}.`:gave?`You lose ${gave}.`:got?`You win ${got}.`:''};

// what one of their moves does, in a title and a text that the board shows
function theirs(g0,m,g,me){const s={m:uci(m),them:1,t:'',d:'',a:[],r:[],hit:[]},p=N(m.piece),new1=all(g,me).filter(q=>loose(g,q.square)&&!loose(g0,q.square)&&g.attackers(q.square,m.color).some(x=>x===m.to||!g0.attackers(q.square,m.color).includes(x))).sort((a,b)=>VAL[b.type]-VAL[a.type]),hit=new1.filter(q=>q.type!=='p').length?new1.filter(q=>q.type!=='p'):new1,chk=g.inCheck();
 s.hit=hit;if(g.isCheckmate()){s.t='Checkmate';s.r=[[kingOf(g,me),R]];s.a=g.attackers(kingOf(g,me),m.color).map(x=>[x,kingOf(g,me),R]);return s}
 const from=q=>g.attackers(q.square,m.color).includes(m.to)?m.to:g.attackers(q.square,m.color)[0],mark=l=>{s.a=l.map(q=>[from(q),q.square,R]);s.r=l.map(q=>[q.square,R])};
 if(m.captured)s.t=`Their ${p} takes your ${N(m.captured)}`;else if(m.promotion)s.t=`Their pawn becomes a ${N(m.promotion)}`;else if(m.san.startsWith('O-O'))s.t='They castle';
 const both=chk?[...hit]:hit;
 if(chk){const k=kingOf(g,me);if(!s.t)s.t=`Their ${p} gives check`;else s.d='And it\'s check.';s.r=[[k,R]];s.a=g.attackers(k,m.color).map(x=>[x,k,R]);if(both.length){s.d=`And it attacks your ${N(both[0].type)}.`;s.a.push([from(both[0]),both[0].square,R]);s.r.push([both[0].square,R])}}
 else if(hit.length>1&&hit[1].type!=='p'){const l=hit.slice(0,2);if(!s.t)s.t=`Their ${p} attacks two pieces`;s.d=s.t.endsWith('two pieces')?`Your ${names(l.map(q=>N(q.type)))}.`:`And it attacks your ${names(l.map(q=>N(q.type)))}.`;mark(l)}
 else if(hit.length&&(hit[0].type!=='p'||!s.t)){if(!s.t)s.t=`Their ${p} attacks your ${N(hit[0].type)}`;else if(hit[0].square!==m.to)s.d=`And now your ${N(hit[0].type)} is in danger.`;mark([hit[0]])}
 if(g0.inCheck()&&!m.captured){s.t=m.piece==='k'?'Their king moves':`Their ${p} blocks the check`;s.d='';s.a=[];s.r=[]}if(!s.t)s.t=`Their ${p} moves`;return s}
// one of mine, on the way
function mine(g0,m,g,me,prev){const s={m:uci(m),t:'',d:'',a:[],r:[]},p=N(m.piece);if(m.captured)s.t=prev?.captured&&prev.to===m.to?'You take back':`You take ${m.captured==='q'?'the':'a'} ${N(m.captured)}`;else if(g0.inCheck())s.t=m.piece==='k'?'Your king has to move':`Your ${p} blocks the check`;else if(loose(g0,m.from))s.t=`Your ${p} has to move`;else s.t=g.inCheck()?'You give check':`You move your ${p}`;return s}

// what a move was about, if that is true: the first thing that explain.js can see
const nice=s=>cap(s).replace(/ on [a-h]\d$/,'')+'.';
function good(fen,m,after){const g=at(fen,[uci(m)]);return points(Chess,fen,m,g,after||{cp:0,mate:0,pv:[]},true)}
function idea(fen,m,r){const was=new Chess(fen),g=at(fen,[uci(m)]),s={m:uci(m),t:'Your move',d:'',a:[],r:[]};const l=good(fen,m,r).filter(x=>!/given up on purpose|nothing can take back|checkmate|more squares|opens a line|keeps|way out|guards [a-h]\d/.test(x)||/^it takes/.test(x));
 if(m.captured)s.d=`Your ${N(m.piece)} takes ${m.captured==='q'?'the queen':an(N(m.captured))}.`;else if(m.san.startsWith('O-O'))s.d='It brings your king to safety.';else if(l[0])s.d=nice(l[0]);if(s.d)s.t='Your idea';
 const t=targets(g,m.to,other(m.color)).filter(q=>q.type!=='k')[0];if(/^It attacks/.test(s.d)&&t)s.a=[[m.to,t.square,Y]];return s}

const TIP={plan:'Look for moves that prepare something for your next move.',mate:'First look at every check they can give.',missmate:'When their king is open, look at every check first.',into:'Before you let go of a piece, ask: who can take it there?',hang:'Before you move, look: which of your pieces is in danger?',guard:'Before a piece leaves, ask: what was it guarding?',line:'Before a piece leaves, ask: what stands behind it?',fork:'Look for squares where one of their pieces hits two of yours.',trade:'Before you take, count: what do they take back?',win:'First look: which of their pieces can you take?',attack:'Before you move, ask: can a cheaper piece chase this one away?',hit:'Look for moves that attack something. Then they have to answer you.',
 centre:'In the opening, look first at the four squares in the middle.',out:'In the opening, bring out a new piece with every move you can.',castle:'Get your king safe before you start something.',check:'Before you move, ask: what do they want to do next?',count:'Count: how often is it attacked, and how often guarded?',shield:'In the opening, leave the pawn next to your king at home.',block:'Before you move a pawn, ask: which of your pieces needs that square?',stop:'Before you move, ask: what do they want to do next?'};
// the other side's move as explain.js sees it: 'It brings their knight into the game.'
const does=(fen,m,after)=>{const g=at(fen,[uci(m)]),l=points(Chess,fen,m,g,after||{cp:0,mate:0,pv:[]},false).filter(x=>!/^it takes (your|an?) /.test(x)&&!/given up|squares from|away from|guards [a-h]\d|watches|keeps|attacks your (pawn|knight|bishop|rook|queen)s?$/.test(x));return l[0]?nice(l[0]):''};
const START=me=>me==='w'?['1','2','3']:['8','7','6'];
const out=(g,c)=>4-atHome(g,c);

// short: only what is wrong with the move, for a missed puzzle, where the solution follows
export async function mistake(E,{fen,u,past=[]},short){
 const was=new Chess(fen),me=was.turn(),opp=other(me),mid=new Chess(fen),m=play(mid,u),S=[],after=mid.fen(),nr=+fen.split(' ')[5];
 const A=(await E.ask(fen,{n:4,nodes:150000})).filter(x=>x.u!==u);
 if(mid.isGameOver()){S.push(idea(fen,m));S.push({t:'Now the game is a draw',d:mid.isStalemate()?'They can\'t move, and their king isn\'t in check.':'',r:[[kingOf(mid,opp),R]]});if(short)return S;S.push(better(fen,A[0],null,m));S.push({t:'Next time',d:'When you are far ahead, check that they still have a move.'});return S}
 const Q=await E.ask(after,{n:3,nodes:150000}),r=Q[0];
 // several moves are about as good: the one that is easiest to understand
 const ease=x=>{const b=play(new Chess(fen),x.u);return(b.captured?3:0)+(b.san.startsWith('O-O')?3:0)+('nb'.includes(b.piece)&&b.from[1]===START(me)[0]&&!'ah'.includes(b.to[0])?2:0)+(b.piece==='p'&&/[de][45]/.test(b.to)?2:0)-(b.piece==='p'&&'agh'.includes(b.to[0])?1:0)-(b.piece==='k'?1:0)};
 const near1=A[0].mate?[A[0]]:A.filter(x=>x.cp>-3000&&chance(A[0].cp)-chance(x.cp)<2&&chance(x.cp)-chance(-r.cp)>4),a=near1.sort((x,y)=>ease(y)-ease(x))[0]||A[0];
 const P=run(after,r.pv,me),B=run(fen,a.pv,me),m1=material(mid,me)-material(was,me),pnet=P.net===null?null:P.net+m1,bnet=B.net,b=play(new Chess(fen),a.u),bg=at(fen,[a.u]),f=P.mv[0].m,f1=at(P.mv[0].fen);
 // their answer after the better move, if it is still there: what would it do then?
 let same=null;try{same=at(bg.fen(),[uci(f)])}catch{}
 S.push(idea(fen,m,r));let tip='check',lost=null,plan=null;
 const swap=f.captured&&f.to===m.to&&m.captured&&VAL[f.captured]-VAL[m.captured]===0;
 if(r.mate>0){tip='mate';const n=Math.min(r.mate*2-1,5);if(r.mate<=3)line(P,n);else{line(P,1);S.at(-1).d=`It's checkmate in ${r.mate} moves, whatever you do.`}if(r.mate>1&&r.mate<=3)S[1].d=S[1].d||'You can\'t stop checkmate any more.'}
 else if(a.mate>0){tip='missmate';reply()}
 else if(P.key>=0&&P.key<=6&&pnet!==null&&(pnet<0||f.captured&&!swap&&pnet<=0)&&(bnet===null||bnet>pnet)&&P.mv.slice(0,P.key+1).some(x=>x.m.color===opp&&x.m.captured)){ // something is lost: show it to the end
  lost=P.mv.slice(0,P.key+1).map(x=>x.m).filter(x=>x.color===opp&&x.captured);line(P,P.key+1);const shown=[m,...P.mv.slice(0,P.key+1).map(x=>x.m)],first=S[1],free=!f1.moves({verbose:true}).some(y=>y.to===f.to);
  if(f.captured){const t=f.to,guard=was.attackers(t,me).includes(m.from)&&!mid.attackers(t,me).includes(m.to),open=!was.attackers(t,opp).includes(f.from)&&t!==m.to,n=mid.attackers(t,opp).length,k=mid.attackers(t,me).length;let why='';
   if(t===m.to){tip=m.captured?'trade':'into';why=free?'Nothing of yours can take back.':VAL[f.piece]<VAL[f.captured]?`A ${N(f.captured)} is worth more than a ${N(f.piece)}.`:''}
   else if(open&&between(f.from,t).includes(m.from)){tip='line';why=`Your ${N(m.piece)} was standing in the way.`;first.r.push([m.from,Y])}
   else if(guard){tip='guard';why=`Your ${N(m.piece)} was guarding it.`;first.r.push([m.from,Y])}
   else{tip='hang';why=free?'It was in danger, and nothing guards it.':n>k&&VAL[f.piece]>=VAL[f.captured]?(tip='count',`They attack it ${['','once','twice','three times'][n]||n+' times'}, you guard it ${['','once','twice'][k]||k+' times'}.`):n>k||loose(mid,t)?'It was already in danger.':''}
   if(why)first.d=/danger|check/.test(first.d)&&why.length+first.d.length<72?`${why} ${first.d}`:why}
  else{tip=first.hit.length>1?'fork':'check';if(first.hit.length===1){const q=first.hit[0];if(q.type!=='p'&&!safeMoves(f1,q.square)){first.d='It has no safe square to go to.';tip='attack'}}else if(!first.d)first.d=does(after,f)}
  const gone=(me==='w'?/[KQ]/:/[kq]/).test(fen.split(' ')[2])&&!(me==='w'?/[KQ]/:/[kq]/).test(P.mv[P.key].fen.split(' ')[2])&&!shown.some(x=>x.color===me&&x.san.startsWith('O-O')),sum=total(shown,me)||(gone?'Nobody won a piece, but your king can\'t castle any more.':'');if(sum){const e=S.at(-1);if(!e.d)e.d=sum;else S.push({t:'So in the end',d:sum})}
  // can't I just take back?
  if(f.captured&&!free&&P.mv[1]&&P.mv[1].m.to!==f.to&&!P.mv[0].check)await ghost(f1,f)}
 else if(bnet!==null&&bnet>0&&bnet>(pnet??0)&&B.key>=0&&B.key<=4&&B.mv.slice(0,B.key+1).some(x=>x.m.color===me&&x.m.captured)){tip='win';const s=reply(),w=B.mv[0].m;if(w.captured&&f.from===w.to)s.d=`The ${N(w.captured)} that you could take is gone.`}
 else await calm();
 if(short){if(tip==='win'||tip==='missmate'||tip==='hit'||tip==='plan'||S.length<3&&!S.at(-1).d)S.push({t:'That lets a chance go',d:a.mate>0?'You had a forced checkmate here. Watch!':'You had something much stronger here. Watch!'});for(const s of S)delete s.hit;return Object.assign(S,{tip})}
 // the move that was better
 S.push(better(fen,a,lost,m,f,tip));if(tip==='win'||tip==='missmate'){const n=tip==='missmate'?Math.min(2*a.mate-1,5):B.key+1;if(n>1&&tip==='win'&&B.mv[0].check)S.at(-1).d='';for(let i=1;i<n;i++)step(B,i,fen);if(tip==='win'){const sum=total(B.mv.slice(0,n).map(x=>x.m),me),e=S.at(-1);if(n>1||!e.d)e.d=sum||e.d;else if(sum)e.d=`${e.d} ${sum}`}}
 else if(tip==='hit'&&B.mv[1]&&S.at(-1).a[0]?.[1]===B.mv[1].m.from)step(B,1,fen);
 if(plan)S.push({g:[plan.u],pass:1,t:'What could come next?',d:plan.d,a:[],r:[]});
 if(TIP[tip])S.push({t:'Next time',d:TIP[tip]});
 for(const s of S)delete s.hit;return Object.assign(trim(S),{tip,best:a,answer:r});

 function step(L,i,start){const x=L.mv[i],g0=i?at(L.mv[i-1].fen):at(start),g=at(x.fen);S.push(x.m.color===me?mine(g0,x.m,g,me,i?L.mv[i-1].m:null):theirs(g0,x.m,g,me));if(g.isCheckmate())S.at(-1).t='Checkmate!'}
 function line(L,n){for(let i=0;i<Math.min(n,L.mv.length);i++)step(L,i,after)}
 function reply(){const y=P.mv[1]?.m,take=f.captured&&y?.captured&&y.to===f.to&&a.mate<=0;line(P,1);const s=S.at(-1);if(take)step(P,1,after);if(!s.d)s.d=does(after,f,Q[0].pv[1]?{cp:0,mate:0,pv:Q[0].pv.slice(1)}:null);return s}
 async function ghost(g,c){const back=g.moves({verbose:true}).filter(y=>y.to===c.to).map(uci),z=(await E.ask(g.fen(),{nodes:60000,only:back}))[0],q=run(g.fen(),z.pv,me,6),y=q.mv[1]?.m;if(z.mate<0&&z.mate>-4||y?.captured&&VAL[y.captured]>=3)S.splice(2,0,{g:[z.u],t:'What if you take back?',d:z.mate<0?'Then they give checkmate.':`Then their ${N(y.piece)} takes your ${N(y.captured)}.`,a:y?[[y.from,y.to,R]]:[],r:y?[[y.to,R]]:[]})}
 // what they want to do next, if it wins something: [the moves, a text]
 // side: who wants it. base: how the game stands for them if they don't get a free move
 async function wants(g,side,base){if(g.inCheck()||g.isGameOver())return null;const t=skipped(Chess,g.fen());if(!t)return null;const z=(await E.ask(t,{nodes:60000}))[0];if(!z)return null;const q=run(t,z.pv,side,8),x=q.mv[0].m,own=side===me,Y1=own?'their':'your',T=own?'You':'They';
  if(z.mate>0&&z.mate<3)return{u:z.u,n:99,d:z.mate===1?'That would be checkmate.':'Then checkmate comes next.'};if(q.net===null||q.net<1||q.key>2||z.cp-base<80)return null;const g1=at(q.mv[0].fen),v=c=>Y1+' '+N(c);
  if(x.captured)return{u:z.u,n:q.net,x,d:`${T} want to take ${v(x.captured)}.`};const g0=at(t),hit=all(g1,other(side)).filter(q=>q.type!=='p'&&loose(g1,q.square)&&!loose(g0,q.square)).sort((a,b)=>VAL[b.type]-VAL[a.type]);
  return hit.length>1?{u:z.u,n:q.net,x,d:`That would attack ${Y1} ${names(hit.slice(0,2).map(q=>N(q.type)))} at once.`}:hit.length&&q.mv[2]?.m.captured===hit[0].type?{u:z.u,n:q.net,x,d:`That would attack ${v(hit[0].type)}, and it can't get away.`}:null}
 // nothing falls at once: the reasons that fit this move and not the better one, the clearest first
 async function calm(){const s=reply(),h=s.hit.find(q=>q.type!=='p'),y=P.mv[1]?.m,R1=START(me),say=(t,d,k,more={})=>{S.push({t,d,...more});tip=k};
  const still=h&&same&&(()=>{const q=h.square===m.to?null:same.get(h.square);return q?.color===me&&loose(same,h.square)})();
  // 1. their answer chases a piece, and it has to go
  if(h&&y&&y.from===h.square&&!y.captured&&!f.captured&&!still){const x=mine(f1,y,at(P.mv[1].fen),me);x.t=`Your ${N(y.piece)} has to move${h.square===m.to?' again':''}`;x.d=y.to===m.from&&h.square===m.to?'It goes back where it came from: two moves for nothing.':'They gain time, and you don\'t.';S.push(x);tip='attack';return}
  // 2. their answer makes a threat
  const w=S.length>2?null:await wants(f1,opp,r.cp);if(w){let too=null;if(same)too=await wants(same,opp,r.cp);if(!too||too.u!==w.u||too.n<w.n){S.push({g:[w.u],pass:1,t:'What do they want next?',d:w.d,a:[],r:[]});tip='stop';return}}
  // 3. the better move attacks something, and it has to go
  const t=targets(bg,b.to,opp).filter(q=>q.type!=='k'&&VAL[q.type]>=3)[0],b1=B.mv[1]?.m;if(t&&(b1?.from===t.square||VAL[t.type]>VAL[b.piece])&&!targets(mid,m.to,opp).some(q=>q.square===t.square)&&!b.captured){tip='hit';return}
  const mw=await wants(bg,me,a.cp);if(mw&&!mw.x?.captured){const old=await wants(mid,me,-r.cp);if(old?.u!==mw.u){tip='plan';plan=mw;return}}
  // 4. what the move itself spoils
  const knight=m.piece==='p'&&nr<=12&&'cf'.includes(m.to[0])&&m.to[1]===R1[2]&&was.get((m.to[0]==='f'?'g':'b')+R1[0])?.type==='n',shut=m.piece==='p'&&all(mid,me).find(q=>q.type==='b'&&q.square[1]===R1[0]&&reach(was,q.square)&&!reach(mid,q.square)),rights=g=>(me==='w'?/[KQ]/:/[kq]/).test(g.fen().split(' ')[2]);
  if(knight)return say('What the pawn does here',`It takes the best square of your knight${m.to[0]==='f'?', and opens a way to your king':''}.`,'block',{r:[[m.to,R],[(m.to[0]==='f'?'g':'b')+R1[0],Y]]});
  if(rights(was)&&!rights(mid)&&!m.san.startsWith('O-O')&&rights(bg))return say('Your king can\'t castle any more','It has to stay in the middle.','castle',{r:[[kingOf(mid,me),R]]});
  if(m.piece==='p'&&nr<=12&&m.from==='f'+R1[1]&&'eg'.includes(kingOf(was,me)[0])&&!m.captured)return say('The pawn left your king','Now there is an open way to your king.','shield',{r:[[kingOf(mid,me),R]]});
  if(shut)return say('One of your pieces is shut in','Your bishop can\'t get out any more.','block',{r:[[shut.square,R]]});
  // two of their pieces against the pawn next to the king
  const weak=(me==='w'?'f2':'f7'),two=g=>g.get(weak)?.color===me&&g.attackers(weak,opp).length>1&&g.attackers(weak,me).length<2;if(two(f1)&&!(same&&two(same)))return say('Two pieces against one pawn','Both aim at the pawn that only your king guards.','count',{a:f1.attackers(weak,opp).map(x=>[x,weak,R]),r:[[weak,R]]});
  const pair=g=>{const o=c=>{const q=g.get(c+(me==='w'?'5':'4'));return q?.type==='p'&&q.color===opp};return o('d')&&(o('e')||o('c'))};const after4=l=>l.slice(0,4).some(x=>pair(at(x.fen)));if(nr<=12&&pair(f1)&&!pair(was)&&!after4(B.mv))return say('They own the middle','Two of their pawns stand side by side there.','centre',{r:['c','d','e'].map(c=>c+(me==='w'?'5':'4')).filter(x=>f1.get(x)?.type==='p'&&f1.get(x).color===opp).map(x=>[x,R])});
  // what explain.js finds, unless it speaks of things that may or may not come later
  const how={past,bad:true,seed:past.length,good:A,threat:null},e=explain(Chess,fen,u,a,r,how);if(!e.thin&&e.text.length<85&&!/you take back|later|[Ss]oon|In the end|can't castle|helps them more|isn't enough|stands well|has a good|worse\.|under pressure|didn't take back|chases|doesn't help your pieces|This lets their pawn|It was time to bring/.test(e.text)){const T=[[/centre|space/,'centre'],[/castle|king/,'castle'],[/at home|into the game|comes? out|bring out/,'out'],[/take/,'win']];return say('What is wrong with it?',e.text.replace(/ on [a-h]\d/g,''),T.find(x=>x[0].test(e.text))?.[1]||'check')}
  if(nr<=12&&out(f1,opp)-out(f1,me)>=2)return say('Count the pieces',`They have ${['no','one','two','three','four'][out(f1,opp)]} knights and bishops out, you have ${['none','only one','two','three'][out(f1,me)]}.`,'out');
  if(nr<=12&&b.piece==='p'&&/[de][45]/.test(b.to)&&!b.captured&&!(m.piece==='p'&&/[de][45]/.test(m.to)))return say('The middle was free','It was time to put a pawn there.','centre',{r:[[b.to,Y]]});
  if(nr<=12&&!m.captured&&out(mid,me)===out(was,me)&&out(bg,me)>out(was,me))return say('You didn\'t bring out a new piece',`${['','One','Two','Three','Four'][atHome(mid,me)]} of your knights and bishops ${atHome(mid,me)>1?'are':'is'} still at home.`,'out');
  tip='check'}
}
// at most 29 seconds: what matters least goes first
const LESS=[S=>S.filter(s=>!/^What if/.test(s.t)),S=>S.map((s,i)=>i?s:{...s,d:'',t:'Your move',a:[]}),S=>S.map((s,i)=>i>1&&!s.back&&S[i+1]?.m&&!S[i+1].back?{...s,d:''}:s)];
export const trim=S=>{for(const f of LESS)if(seconds(S)>29)S=f(S);return S};
// back to the position, and the better move with what it does
function better(fen,a,lost,m,f,tip){const was=new Chess(fen),me=was.turn(),opp=other(me),g=new Chess(fen),b=play(g,a.u),s={back:1,m:a.u,t:b.san.startsWith('O-O')?'Better was castling':`Better was this ${N(b.piece)} move`,d:'',a:[],r:[]};
 if(g.isCheckmate()){s.d='That\'s checkmate!';return s}if(a.mate>0){s.d=`It leads to checkmate in ${a.mate} moves.`;return s}
 const big=lost?.length&&lost.reduce((p,q)=>VAL[q.captured]>VAL[p.captured]?q:p),T=big&&(big.to===m.to?m.from:big.to),X=T&&was.get(T);
 if(X&&X.color===me){if(b.from===T&&loose(was,T)&&!loose(g,b.to))s.d=`Your ${N(X.type)} gets away.`;else if(g.get(T)?.color===me&&loose(was,T)&&!loose(g,T)&&g.attackers(T,me).includes(b.to)&&!was.attackers(T,me).includes(b.from)){s.d=`Now your ${N(b.piece)} guards your ${N(X.type)}.`;s.a=[[b.to,T,Y]]}else if(b.captured&&big.from===b.to)s.d=`It takes the piece that attacked your ${N(X.type)}.`}
 if(b.san.startsWith('O-O')){s.d='Your king gets to safety, and your rook joins the game.';return s}
 const mid=at(fen,[uci(m)]);
 if(!s.d&&X&&X.color===me&&big.to!==m.to&&was.attackers(T,me).includes(m.from)&&g.attackers(T,me).includes(m.from)&&b.from!==m.from){s.d=`Your ${N(m.piece)} keeps guarding your ${N(X.type)}.`;s.a=[[m.from,T,Y]]}
 if(!s.d&&big&&big.to===m.to&&b.from!==m.from&&!m.captured&&g.get(m.from)&&!loose(g,m.from)&&m.piece!=='p')s.d=`Your ${N(m.piece)} stays where it is safe.`;
 // the answer that hurt: can it still come?
 if(!s.d&&f&&!f.captured&&f.piece!=='k'){const x=[...g.attackers(f.to,me)].find(x=>!mid.attackers(f.to,me).includes(x)&&x===b.to&&VAL[b.piece]<=Math.max(VAL[f.piece],3));if(x&&f.piece!=='p'){s.d=`Now their ${N(f.piece)} can't come here so easily.`;s.a=[[x,f.to,Y]];s.r=[[f.to,Y]]}
  else if(tip==='attack'&&'nbrq'.includes(b.piece)&&b.to!==m.to){const t=new Chess(g.fen()),hit=t.moves({verbose:true}).some(y=>{if(y.piece!=='p'&&VAL[y.piece]>=VAL[b.piece])return false;const h=at(g.fen(),[uci(y)]);return h.attackers(b.to,opp).includes(y.to)&&!h.attackers(y.to,me).length});if(!hit)s.d='Here nothing cheaper can chase it away.'}}
 const prey=all(g,opp).find(q=>q.type==='p'&&g.attackers(q.square,me).includes(b.to)&&!g.attackers(q.square,opp).length&&b.piece!=='p'),T1=x=>x.replace(/^it takes \w+ \w+, and (nothing can)/,'$1').replace(/ on [a-h]\d$/,'');
 const l=points(Chess,fen,b,g,next(a),true).filter(x=>!/^it takes (their|an?) /.test(x)||/nothing/.test(x)),x=l.find(x=>!SOFT.test(x)||/space/.test(x))||l[0],two=[];
 if(x)two.push(T1(x));if(prey&&!/attacks/.test(x||''))two.push('it attacks their pawn');else if(l[1]&&l[1]!==x)two.push(T1(l.find(y=>y!==x&&!SOFT.test(y))||''));
 const add=two.filter(Boolean).slice(0,s.d?1:2);if(add.length){let d=add[0];if(add[1]&&/^it /.test(add[1])&&/^it /.test(d))d+=' and '+add[1].slice(3);d=cap(d)+'.';if(!s.d)s.d=d;else if(s.d.length+d.length<70&&!/^Nothing/.test(d))s.d+=' '+d;
  if(!s.a.length&&/It attacks/.test(s.d+d)){const t=targets(g,b.to,opp).filter(q=>q.type!=='k')[0]||prey;if(t)s.a=[[b.to,t.square,Y]]}}
 return s}
