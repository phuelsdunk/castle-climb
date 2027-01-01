// writes the film of a puzzle: scenes made from rules (explain.js) and Stockfish, nothing by hand
import {Chess} from '../../chess.js';import {spawn} from 'child_process';import fs from 'fs';
// ex.mjs is explain.js with its inner functions exported: sh ex.sh
import {story,targets,backRank,near,all,kingOf,material,VAL,between,turned,names,NAME,other,play} from './ex.mjs';
const Y='y',R='r',G='g',W='w';
export function engine(){const p=spawn('/usr/games/stockfish');let buf='',job=null;p.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i);buf=buf.slice(i+1);if(!job)continue;const m=/ score (cp|mate) (-?\d+).* pv (.+)/.exec(l);if(m&&!/bound/.test(l))job.r={[m[1]]:+m[2],pv:m[3].split(' ')};if(l.startsWith('bestmove')){const j=job;job=null;j.ok(j.r)}}});
 return{ask:(fen,only)=>new Promise((ok,no)=>{const c=new Chess(fen),o=c.turn()==='w'?'b':'w';if(c.attackers(kingOf(c,o),c.turn()).length)return no(Error('impossible position'));job={ok,r:null};p.stdin.write(`ucinewgame\nposition fen ${fen}\ngo depth 13${only?' searchmoves '+only.join(' '):''}\n`)}),quit:()=>p.kill()}}
const uci=m=>m.from+m.to+(m.promotion||'');
// follows a line until the captures and checks stop: what I have won by then, and my captures
function settle(fen,pv,me){const g=new Chess(fen),l=[];let last=0;for(const u of pv.slice(0,9)){let m;try{m=play(g,u)}catch{break}l.push({m,bal:material(g,me),check:g.inCheck()})}
 for(let i=0;i<l.length;i++){const n=l[i+1];last=i;if(!n||!(n.m.captured||n.m.promotion||l[i].check||l[i+2]?.m.captured&&n.m.color!==me&&i<2))break}return{l:l.slice(0,last+1),bal:l[last]?.bal??material(new Chess(fen),me),open:last+1>=l.length&&l.length>6}}
// two enemy pieces behind each other on a line from s
function line(g,s,opp){const p=g.get(s),D={b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};D.q=[...D.b,...D.r];const o=[];for(const[a,b]of D[p.type]||[]){const h=[];for(let i=1;h.length<2;i++){const x=s.charCodeAt(0)+a*i,y=+s[1]+b*i;if(x<97||x>104||y<1||y>8)break;const q=String.fromCharCode(x)+y,c=g.get(q);if(c)h.push({square:q,...c})}if(h.length===2&&h.every(q=>q.color===opp))o.push(h)}return o}
export async function film(E,{fen,mv}){
 const g=new Chess(fen),S=[],L=play(g,mv[0]),me=g.turn(),opp=other(me),sol=mv.slice(1),won=[],lost=[];let more='',final=null,prev=L;
 const S0=g.fen(),N=t=>NAME[t],add=(t,d='',o={})=>S.push({t,d,...o});
 // why it works now: what their last move did
 let st=story(Chess,{fen,moves:[mv[0]]},sol);if(!st||/^(already there|attacked, missed|king moved|own piece)$/.test(st.tag)){let b=null;try{const t=turned(fen,me);b=await E.ask(t)}catch{}const a=await E.ask(S0),v=e=>e.mate?Math.sign(e.mate)*9999:e.cp;if(b&&a&&(v(a)>=200&&v(b)<100||a.mate>0&&!(b.mate>0&&b.mate<=a.mate))&&!L.captured&&L.piece!=='k')st={tag:'made possible'};else if(st?.tag==='already there'&&!(b&&v(b)>=200))st=null}
 const lp=N(L.piece),f0=play(new Chess(g.fen()),sol[0]);
 if(L.to===f0.to)add(`Their ${lp} just ${L.captured?'took':'moved'} here`,'Now you can take it.',{r:[[L.to,R]]});
 else if(st?.tag==='guard left')add(`Their ${lp} left`,'It was guarding this square.',{a:[[L.to,L.from,W],[L.from,f0.to,W]].slice(1),r:[[f0.to,Y]]});
 else if(st?.tag==='line opened')add(`Their ${lp} moved away`,`That opened a line for your ${N(f0.piece)}.`,{r:[[L.from,Y]]});
 else if(st?.tag==='just arrived')add(`Their ${lp} just ${L.captured?'took here':'moved here'}`,'But it isn\'t safe.',{r:[[L.to,R]]});
 else if(st?.tag==='attacked, hits back')add(`They attack your ${N(f0.piece)}`,'But it can move and hit back.',{a:[[L.to,f0.from,R]],r:[[f0.from,R]]});
 else if(L.captured)add(`They just took your ${N(L.captured)}`,f0.to===L.to?'You can take back.':new Chess(S0).moves({verbose:true}).some(x=>x.to===L.to)?'You don\'t have to take back.':'',{r:[[L.to,R]]});
 else if(st?.tag==='made possible')add(`Their ${lp} moved here`,'That makes your idea possible.',{r:[[L.to,Y]]});
 else if(st?.tag==='already there')add(`Their ${lp} moved here`,'But that doesn\'t stop your idea.',{r:[[L.to,Y]]});
 else if(L.piece==='k'&&f0.san.match(/[+#]/))add('Their king just moved here','Now you can reach it.',{r:[[L.to,R]]});
 else add('Your idea');
 for(let i=0;i<sol.length;i+=2){
  const fen0=g.fen(),was=new Chess(fen0),base=material(g,me),m=play(g,sol[i]),p=N(m.piece),now=g.fen(),rep=sol[i+1],nxt=sol[i+2];
  const legal=g.moves({verbose:true}),rm=rep&&play(new Chess(now),rep),after=rep?new Chess(now):null;let nm=null;if(after){play(after,rep);nm=nxt&&play(new Chess(after.fen()),nxt)}
  if(m.captured)won.push(m.captured);const s={m:sol[i],t:'',d:'',a:[],r:[],b:[],x:[]},chk=g.inCheck(),kg=kingOf(g,opp),by=chk?g.attackers(kg,me):[];
  const takes=legal.filter(x=>x.to===m.to),T=targets(g,m.to,opp),ln=line(g,m.to,opp),cap=m.captured&&N(m.captured),later=sol.slice(i+2).filter((_,j)=>j%2===0);
  if(g.isCheckmate()){s.t='Checkmate!';const q=new Chess(now);q.remove(kg);const ring=near(kg),own=ring.filter(z=>g.get(z)?.color===opp);s.x=ring.filter(z=>!own.includes(z)&&q.attackers(z,me).length);s.r=[[kg,R]];s.a=by.map(z=>[z,kg,Y]);s.o=own;
   const held=by.length===1&&g.attackers(m.to,opp).find(z=>g.get(z).type!=='k');if(held)s.r.push([held,Y]);
   s.d=held&&by[0]===m.to?`Their ${N(g.get(held).type)} can't take: it's pinned to the king.`:backRank(g,m)?'Their king is stuck behind its own pieces.':own.length===ring.length?'Their own pieces shut the king in.':by.length>1?'Two pieces give check at once.':'The king has nowhere to go.';S.push(s);break}
  const fk=T.length>1&&!rep&&chk&&!takes.length&&by.includes(m.to)||T.length>1&&nm&&nm.from===m.to&&T.some(q=>q.square===nm.to);
  const sk=nm&&nm.from===m.to&&ln.find(([a,b])=>rm.from===a.square&&nm.to===b.square&&VAL[a.type]+99*(a.type==='k')>=VAL[b.type]);
  const pn=nm?ln.find(([a,b])=>b.type==='k'&&nm.to===a.square&&rm.from!==a.square):!rep&&ln.find(([a,b])=>b.type==='k'&&VAL[a.type]>VAL[m.piece]);
  const disc=chk&&!by.includes(m.to),swap=rm?.captured&&rm.to===m.to,net=(m.captured?VAL[m.captured]:0)-(swap?VAL[m.promotion||m.piece]:0);
  let ghost=null,foe=null;const stuck=g.attackers(m.to,opp).find(z=>{if(g.get(z).type==='k'||takes.some(x=>x.from===z))return false;const u=new Chess(now);u.remove(z);return u.attackers(kg,me).some(q=>!by.includes(q))}),even=rm?.captured&&m.captured&&VAL[rm.captured]>=VAL[m.captured];
  if(m.promotion){s.t=`Your pawn becomes a ${N(m.promotion)}!`;s.b=[[m.to,'ok']];if(T.length>1)s.d=`It attacks the ${names(T.map(q=>N(q.type)))}.`}
  else if(fk){s.t='Fork!';s.d=`Your ${p} attacks the ${names(T.map(q=>N(q.type)))}.`;s.a=T.map(q=>[m.to,q.square,Y]);s.r=T.map(q=>[q.square,R])}
  else if(sk){s.t='Skewer!';s.d=`When the ${N(sk[0].type)} moves, the ${N(sk[1].type)} behind it falls.`;s.a=[[m.to,sk[1].square,Y]];s.r=[[sk[0].square,R],[sk[1].square,Y]]}
  else if(pn){s.t='Pin!';s.d=`The ${N(pn[0].type)} is stuck in front of the king.`;s.a=[[m.to,pn[1].square,Y]];s.r=[[pn[0].square,R],[pn[1].square,Y]]}
  else if(disc&&!cap){const b=by[0];s.t='Surprise check!';s.d=`Your ${p} steps aside, and the ${N(g.get(b).type)} gives check.`;s.a=[[b,kg,Y]];s.r=[[kg,R]]}
  else if(swap&&net<0){s.t=cap?`Your ${p} takes a ${cap}`:`You give up your ${p}`;s.d=cap?'They can take back.':chk?'It gives check.':''}
  else if(swap&&net>=0){s.t=`You take the ${cap}`;s.d=net?'It\'s worth more than what you give.':'An even swap, so far.'}
  else if(cap){const win=!takes.length&&!even;s.t=win?`You win ${cap==="queen"?"the":"a"} ${cap}`:`You take the ${cap}`;s.d=disc?`And the ${N(g.get(by[0]).type)} behind gives check.`:stuck&&!takes.length?`The ${N(g.get(stuck).type)} can't take back: it's pinned to the king.`:takes.length?'':chk?'And it\'s check.':'Nothing can take back.';if(disc){s.a=[[by[0],kg,Y]];s.r=[[kg,R]]}else if(stuck&&!takes.length)s.r=[[stuck,Y]];if(win)s.b=[[m.to,'ok']];s.win=win?0:1}
  else if(chk){s.t='Check!';s.a=by.map(b=>[b,kg,Y]);s.r=[[kg,R]]}
  else{s.t=`Your ${p} moves`;if(was.inCheck())s.d='It gets you out of check.'}
  // what it attacks besides
  if(cap&&!fk&&!sk&&!pn&&!disc&&!(stuck&&!takes.length)&&!(swap&&net>=0)){const big=T.filter(q=>q.type!=='k').sort((a,b)=>VAL[b.type]-VAL[a.type])[0];if(big&&VAL[big.type]>=3){s.a=[[m.to,big.square,R]];s.r=[[big.square,R]];s.d=`It also attacks the ${N(big.type)}.`}}
  if(was.inCheck()&&!cap&&m.piece!=='k'){const back=g.attackers(m.to,me)[0];s.t='You block the check';s.d=back?`Your ${N(g.get(back).type)} protects the ${p}.`:''}
  // a quiet move: what it threatens, from Stockfish as if they did nothing
  if(!chk&&!cap&&!m.promotion&&!fk&&!sk&&!pn){const t=turned(now,me);let r=null;try{const q=new Chess(t);if(!q.isGameOver())r=await E.ask(t)}catch{}
   if(r?.pv){const q=new Chess(t),x=play(q,r.pv[0]),z=settle(t,r.pv,me);if(r.mate===1){s.d='You threaten checkmate.';s.a=[[x.from,x.to,R]];s.r=[[kg,R]]}else if(r.mate>1&&r.mate<5)s.d=`You threaten checkmate in ${r.mate} moves.`;else if(x.promotion){s.d='Your pawn wants to become a queen.';s.a=[[x.from,x.to,Y]]}else if(x.captured&&!(m.piece==='p'&&x.captured==='p')&&z.bal-base>=(x.captured==='p'?1:2)&&!z.open){const u=new Chess(now);u.remove(x.to);const pin=x.captured!=='p'&&u.attackers(kg,me).length;s.d=pin?`Their ${N(x.captured)} can't leave: the king is behind it.`:`You threaten to take the ${N(x.captured)}.`;if(pin)s.t='Pin!';else if(VAL[x.captured]>=3){const mv=legal.filter(c=>c.from===x.to),lose=c=>{const w=new Chess(now);play(w,uci(c));const v=w.attackers(c.to,me).filter(a=>w.moves({square:a,verbose:true}).some(z=>z.to===c.to));return!(c.captured&&VAL[c.captured]>=VAL[c.piece])&&v.some(a=>VAL[w.get(a).type]<VAL[c.piece]||!w.attackers(c.to,opp).length)};if(mv.every(lose))s.d=`Their ${N(x.captured)} has nowhere safe to go.`}s.a=[[x.from,x.to,R]];s.r=[[x.to,R]]}}
   const chkr=was.inCheck()&&was.attackers(kingOf(was,me),opp);if(chkr?.length===1&&g.attackers(chkr[0],me).includes(m.to)&&(VAL[g.get(chkr[0]).type]>VAL[m.piece]||!g.attackers(chkr[0],opp).length)){s.d=`It attacks the ${N(g.get(chkr[0]).type)} that gave check.`;s.a=[[m.to,chkr[0],R]];s.r=[[chkr[0],R]]}
   // an attack you can see says more than a checkmate many moves away
   else if(/checkmate in|protects|^$/.test(s.d)){const big=T.filter(q=>q.type!=='k'&&(VAL[q.type]>VAL[m.piece]||!g.attackers(q.square,opp).length)).sort((a,b)=>VAL[b.type]-VAL[a.type])[0];if(big&&VAL[big.type]>=5&&!takes.length){s.d=`It attacks the ${N(big.type)}.`;s.a=[[m.to,big.square,R]];s.r=[[big.square,R]]}}
   if(!s.d&&rm?.captured&&rm.to===m.to)s.t=`You give up your ${p}`;
   // what they were up to, and this move stops
   if(!was.inCheck()){try{const o=await E.ask(turned(fen0,opp)),a=await E.ask(now);if(o.mate>0&&o.mate<4&&!(a.mate>0))s.d=(`It stops their checkmate. ${s.d}`).trim();else{const w=new Chess(turned(fen0,opp)),c=w.move({from:o.pv[0].slice(0,2),to:o.pv[0].slice(2,4),promotion:o.pv[0][4]});if(c.promotion&&!a.pv[0][4])s.d=(`It stops their pawn. ${s.d}`).trim()}
     if(!s.d){const w=new Chess(now);for(const v of a.pv.slice(0,9)){const c=play(w,v);if(m.piece!=='p'&&c.color===me&&c.piece===m.piece&&c.captured){s.d=`It heads for the ${N(c.captured)}.`;s.r=[[c.to,R]];break}}}}catch{}}}
  else if(cap&&!chk&&rep){try{const t=turned(now,me),o=await E.ask(t);if(o.mate===1){const x=play(new Chess(t),o.pv[0]);s.d='And you threaten checkmate.';s.a=[[x.from,x.to,R]];s.r=[[kg,R]]}}catch{}}
  // why this move comes first: what it changes for the next one
  if(nm){const z=new Chess(after.fen());play(z,nxt);const mate=z.isCheckmate(),T2=targets(z,nm.to,opp),fork=!mate&&T2.length>1&&(T2.some(q=>q.type==='k')||sol[i+4]?.startsWith(nm.to)&&T2.some(q=>q.square===sol[i+4].slice(2,4))),guards=was.attackers(nm.to,opp),left=after.attackers(nm.to,opp),path='brq'.includes(nm.piece)?between(nm.from,nm.to):[];
   const goal=mate?'checkmate':fork?'fork':'';let why='';
   if(m.captured&&nm.piece!=='k'&&(goal||nm.captured)&&rm.to!==nm.to&&nm.to!==m.to&&guards.includes(m.to)&&(!left.length||nm.captured)){why=nm.captured&&!fork?`Their ${cap} was guarding the ${cap===N(nm.captured)?"other ":""}${N(nm.captured)}.`:fork?`Their ${cap} was guarding the square for your fork.`:`Their ${cap} was guarding the square you need next.`;s.r=[...s.r.filter(q=>q[0]!==nm.to),[nm.to,Y]]}
   else if(nm.piece==='k');else if(m.from===nm.to)why=`It makes room for your ${N(nm.piece)}.`;
   else if(path.includes(m.from)&&path.every(z=>z===m.from||!was.get(z)||z===rm.from||z===m.to))why=`It opens the line for your ${N(nm.piece)}.`;
   if(why&&!fk&&!sk&&!pn&&!/^You threaten|nowhere safe|can't leave/.test(s.d)){s.d=why;if(why.startsWith('It opens')){s.a=[[nm.from,nm.to,Y]];s.r=[[nm.to,Y]]}}
   // the same idea at once, and who would stop it
   if(goal&&nm.from!==m.to){const q=new Chess(fen0);let x=null;try{x=play(q,nxt)}catch{}
    if(x&&!q.isCheckmate()){const c=q.moves({verbose:true}).filter(y=>y.to===x.to).sort((a,b)=>VAL[a.piece]-VAL[b.piece])[0];
     if(c&&!left.includes(c.from)&&!z.moves({verbose:true}).some(y=>y.to===nm.to))S.push({g:nxt,t:fork?'Why not fork right away?':'Why not here right away?',d:`Their ${N(c.piece)} would take your ${N(x.promotion||x.piece)}.`,a:[[c.from,x.to,R]],b:[]}),foe=c}}
   // or the next capture at once: what Stockfish would answer
   if(!goal&&!foe&&nm.captured&&nm.from!==m.to&&nm.to!==rm.to){const q=new Chess(fen0);let x=null;try{x=play(q,nxt)}catch{}
    if(x?.captured===nm.captured&&!q.isGameOver()){const a=await E.ask(fen0),b=await E.ask(q.fen()),val=e=>e.mate?Math.sign(e.mate)*9999:e.cp;if(a&&b&&val(a)+val(b)>=200){const c=play(new Chess(q.fen()),b.pv[0]),f=c.captured&&VAL[c.captured]>=3;if(f||b.mate>0&&b.mate<4)S.push({g:nxt,t:'Why not take right away?',d:f?`Their ${N(c.piece)} would take your ${N(c.captured)}.`:'Then they have checkmate.',a:[[c.from,c.to,R]],b:[]})}}}
   if(!goal&&!foe&&nm.piece==='p'&&!nm.captured&&nm.from!==m.to){const q=new Chess(fen0);let x=null;try{x=play(q,nxt)}catch{}
    if(x&&!q.isGameOver()){const a=await E.ask(fen0),b=await E.ask(q.fen()),val=e=>e.mate?Math.sign(e.mate)*9999:e.cp;if(a&&b&&val(a)+val(b)>=300){const c=play(new Chess(q.fen()),b.pv[0]);S.push({g:nxt,t:'Why not here right away?',d:`Their ${N(c.piece)} ${c.captured?`would take your ${N(c.captured)}`:'would stop it'}.`,a:[[c.from,c.to,R]],b:[]})}}}
   s.next={fork,T2}}
  if(stuck&&!takes.length&&!/pinned/.test(s.d)&&!g.isCheckmate()){s.d=`Their ${N(g.get(stuck).type)} can't take: it's pinned to the king.`;s.r=[...s.r,[stuck,Y]]}
  const plan=s.next;delete s.next;
  if(!s.d||/^(They can take back|It takes a \w+ first|It gives check|An even swap, so far|And it's check)\.$/.test(s.d)){let d='';const tgt=nm?.captured&&nm.to!==rm.to&&nm.from!==m.to?new Chess(now).get(nm.to):null,held=tgt&&g.attackers(nm.to,me).includes(nm.from);
   const prey=m.captured&&all(was,me).filter(q=>q.type!=='p'&&q.type!=='k'&&q.square!==m.from&&was.attackers(q.square,opp).includes(m.to)&&(VAL[q.type]>VAL[m.captured]||!was.attackers(q.square,me).length)).sort((a,b)=>VAL[b.type]-VAL[a.type])[0];
   if(held&&VAL[nm.captured]>=3&&chk){d=`They must answer the check, and can't save the ${N(nm.captured)}.`;s.r=[...s.r,[nm.to,R]]}
   else if(held&&VAL[nm.captured]>=3){d=`And your ${N(nm.piece)} still attacks the ${N(nm.captured)}.`;s.a=[...s.a,[nm.from,nm.to,R]];s.r=[...s.r,[nm.to,R]]}
   else if(prey){d=`It was attacking your ${N(prey.type)}.`.replace('It',`Their ${cap}`);s.r=[...s.r,[prey.square,Y]]}
   else if(chk&&nm?.san.endsWith('#'))d=rm.piece==='k'&&!swap?'It drives their king into checkmate.':'It prepares checkmate next move.';
   else if(chk&&legal.length<4&&!swap)d=legal.length===1?'They have only one answer.':`They have only ${['','','two','three'][legal.length]} answers.`;
   else if(cap&&takes.length&&!swap&&VAL[m.captured]>VAL[m.piece])d=`It's worth more than your ${p}.`;
   else if(!cap&&!chk&&!was.inCheck()&&m.piece!=='p'&&was.attackers(m.from,opp).some(z=>VAL[was.get(z).type]<VAL[m.piece]||!was.attackers(m.from,me).length)&&!takes.length)d=`It was under attack, and now it's safe.`;
   else if(m.piece==='p'&&!cap&&!m.promotion&&all(g,opp).filter(q=>q.type==='p').every(q=>Math.abs(q.square.charCodeAt(0)-m.to.charCodeAt(0))>1||(me==='w'?+q.square[1]<=+m.to[1]:+q.square[1]>=+m.to[1])))d='It runs towards the last row, where it can become a queen.';
   if(d)s.d=d}
  if(cap&&prev.captured&&prev.to===m.to&&!fk&&!sk&&!pn){s.t='You take back';if(!s.d||s.d==='Nothing can take back.'||/^An even swap/.test(s.d))s.d=VAL[m.captured]>VAL[prev.captured]?`You get a ${cap} for your ${N(prev.captured)}.`:m.captured===prev.captured?`A ${cap} for a ${cap}.`:`You get a ${cap}.`;if(VAL[m.captured]<=VAL[prev.captured])s.b=[]}
  S.push(s);
  // "what if they don't take?" and "what if they do?": a thought, only when Stockfish's line ends in something one can name
  const no=swap&&net<0&&!legal.every(x=>x.to===m.to),yes=!swap&&takes.length&&(cap||chk||fk);
  if((no||yes)&&legal.length>1){const opt=yes?takes:legal.filter(x=>x.to!==m.to),r=await E.ask(now,opt.map(uci));
   if(r?.pv){const q=new Chess(now),x=play(q,r.pv[0]),z=settle(now,r.pv,me),gain=z.bal-base,o={g:uci(x),b:[]};let d='';const y=z.l[1]?.m;
    if(r.mate<0){const k=-r.mate;d=k===1?'Then it\'s checkmate next move.':k<4?`Then it's checkmate in ${k} moves.`:'';if(y)o.a=[[y.from,y.to,Y]]}
    else if(!z.open&&gain>=1&&r.cp<=-100){if(y?.captured&&VAL[y.captured]>=3&&(gain>=2)){d=`Then you take the ${N(y.captured)}.`;o.a=[[y.from,y.to,Y]];o.r=[[y.to,R]]}else if(no&&cap&&gain>=VAL[m.captured]-.5){d=`Then you just keep the ${cap}.`;o.b=[[m.to,'ok']]}}
    if(d&&yes&&s.win&&!even&&VAL[m.captured]>VAL[m.piece])s.t=`You win ${cap==="queen"?"the":"a"} ${cap}`;if(d)ghost={t:no?'What if they don\'t take?':`What if the ${N(x.piece)} takes?`,d,...o}}}
  delete s.win;if(ghost)S.push(ghost);
  // the puzzle ends here, but the gain may still be coming: two threats at once, and what Stockfish takes next
  if(!rep){const t=await E.ask(now),z=t?.pv&&settle(now,t.pv,me),x=z&&play(new Chess(now),t.pv[0]);let y=z?.l[1]?.m;const gain=z?z.bal-material(g,me):0;
   if(fk&&x&&!(y&&T.some(q=>q.square===y.to))){const q=new Chess(now);play(q,t.pv[0]);const c=q.moves({verbose:true}).filter(c=>c.from===m.to&&c.captured&&T.some(w=>w.square===c.to));if(c.length){const e=await E.ask(q.fen(),c.map(uci));if(e&&(e.mate>0||e.cp>=-(t.cp??-900)-120))y=play(q,e.pv[0]);else if(chk&&t.cp!==undefined){s.t='Check!';s.d='';s.a=by.map(b=>[b,kg,Y]);s.r=[[kg,R]]}}}
   // clearly more ahead than the pieces on the board say, and that capture is a good one
   const ahead=y?.captured&&t.cp!==undefined&&-t.cp-100*material(g,me)>=200&&(VAL[y.captured]>VAL[y.piece]||!(()=>{const q=new Chess(now);play(q,t.pv[0]);return q.attackers(y.to,opp).length})());
   let sure=true;if(x&&y&&!(t.mate<0)&&(gain>=2||ahead)){const o=new Chess(now).moves({verbose:true}).map(uci).filter(u=>u!==uci(x));if(x.to===y.to&&!x.captured)sure=false;else if(o.length){const e=await E.ask(now,o),w=e?.pv&&settle(now,e.pv,me);sure=ahead||e?.mate<0||!!w&&w.bal-material(g,me)>=2}}
   if(sure&&x&&y&&!(ghost&&ghost.g===uci(x))&&(ahead||!z.open)&&((gain>=2||ahead)&&y.captured&&VAL[y.captured]>=3||t.mate<0&&t.mate>=-3)){
    let th=[];if(!chk)try{th=new Chess(turned(now,me)).moves({verbose:true}).filter(c=>c.captured&&c.captured!=='p'&&(VAL[c.captured]>VAL[c.piece]||!g.attackers(c.to,opp).length))}catch{}
    th=[...new Map(th.sort((a,b)=>VAL[b.piece]-VAL[a.piece]).map(c=>[c.to,c])).values()];
    if(y.captured&&th.length===2&&!x.captured&&th.some(c=>c.to===y.to)){s.t='Two threats at once!';s.d=`You attack the ${names(th.map(c=>N(c.captured)))}. They can't save both.`;s.a=th.map(c=>[c.from,c.to,R]);s.r=th.map(c=>[c.to,R])}
    const they=x.captured?`Their ${N(x.piece)} takes your ${N(x.captured)}`:x.piece==='k'?'Their king moves':`Their ${N(x.piece)} moves`;
    more=t.mate<0?'Checkmate comes next.':`The ${N(y.captured)} comes next.`;
    S.push({g:uci(x),t:'What comes next?',d:t.mate<0?`${they}, and ${t.mate===-1?'you give checkmate':`it's checkmate in ${-t.mate}`}.`:`${they}, and you take the ${N(y.captured)}.`,a:[[y.from,y.to,Y]],r:y.captured?[[y.to,R]]:[],b:[]})}
   if(x?.captured){const mine=z.l[1]?.m?.captured?z.l[1].m:null,seen=S.at(-1).g===uci(x),back=mine&&(!seen||S.at(-1).a?.some(q=>q[1]===mine.to));more='';
    if(!seen){if(x.to===m.to&&/^You win/.test(s.t)){s.t=`You take the ${cap}`}if(x.to===m.to&&s.d==='Nothing can take back.')s.d='';const o={g:uci(x),t:'What comes next?',d:(x.to===m.to?`Their ${N(x.piece)} takes${back&&mine.to===x.to?', and you take back':' back'}`:`Their ${N(x.piece)} takes your ${N(x.captured)}`)+(back&&mine.to!==x.to?`, and you take the ${N(mine.captured)}`:x.to!==m.to&&back?', and you take back':'')+'.',a:back?[[mine.from,mine.to,Y]]:[],r:back?[[mine.to,R]]:[],b:[]};
     if(S.at(-1).t==='What comes next?')S.pop();S.push(o)}
    lost.push(x.captured);if(back)won.push(mine.captured)}
   final=t;break}
  // their answer
  const k=rm,r={m:rep,them:1,t:'',d:'',a:[],r:[],b:[],x:[]},only=legal.length===1;if(k.captured)lost.push(k.captured);
  r.t=swap?(net<0?`So they take your ${m.promotion?N(m.promotion):p}`:'They take back'):k.promotion?`Their pawn becomes a ${N(k.promotion)}`:k.captured?`They take your ${N(k.captured)}`:k.piece==='k'?(chk&&legal.every(x=>x.piece==='k')?'Their king must move':'Their king moves'):chk?`Their ${N(k.piece)} blocks`:`Their ${N(k.piece)} moves`;
  if(k.piece==='k'&&k.captured&&nm&&/[+#]/.test(nm.san))r.d='That pulls their king out.';
  else if(only)r.d='It\'s their only move.';
  else if(nm&&!sk&&!fk&&nm.piece!=='k'&&k.from!==nm.to&&k.to!==nm.to&&g.attackers(nm.to,opp).includes(k.from)&&!after.attackers(nm.to,opp).includes(k.to)&&(nm.captured||new Chess(after.fen()).get(nm.to)===undefined)){r.d=`Now their ${N(k.piece)} no longer guards ${nm.captured?`the ${N(nm.captured)}`:'this square'}.`;r.r=[[nm.to,Y]]}
  else if(nm&&!sk&&!fk&&'brq'.includes(nm.piece)&&between(nm.from,nm.to).includes(k.from))r.d=`That opens the line for your ${N(nm.piece)}.`;
  else if(plan?.fork&&k.captured&&plan.T2.some(q=>q.square===k.to)&&k.piece!=='p')r.d=`Now a fork can reach their ${N(k.piece)}.`;
  if(!r.d&&nm?.captured&&nm.to===k.to&&!fk&&!sk&&VAL[nm.captured]>=3){r.d=`Now you can take their ${N(nm.captured)}.`;r.r=[[k.to,R]]}
  else if(!r.d&&k.piece==='k'&&k.captured&&nm&&/[+#]/.test(nm.san))r.d='That pulls their king out.';
  if(!r.d&&foe&&!new Chess(after.fen()).attackers(nm.to,opp).includes(k.from===foe.from?k.to:foe.from))r.d=`Now their ${N(foe.piece)} can't take there.`;
  if(!r.d&&nm?.san.endsWith('#'))r.d='That lets you give checkmate.';
  if(!r.d&&swap&&after.board().flat().every(q=>!q||'kp'.includes(q.type))){const e=await E.ask(after.fen());if(e&&(e.mate>0||e.cp>=250))r.d='Only kings and pawns are left, and that wins for you.'}
  prev=k;play(g,rep);if(g.inCheck()&&!r.d)r.d='And it\'s check.';S.push(r)}
 if(L.captured&&!g.isCheckmate())lost.push(L.captured);const mate=g.isCheckmate(),sum=l=>l.reduce((a,c)=>a+VAL[c],0);if(!mate&&!more&&final&&sum(won)-sum(lost)<2)more=final.mate<0?'They can\'t stop checkmate any more.':final.cp<=-250?'You\'re clearly winning now.':Math.abs(final.cp)<=80?'You keep the game even.':final.cp<-80?'You stand better now.':'';
 const pro=sol.some((u,i)=>i%2===0&&u[4]);
 S.push({end:1,more,t:mate?'Checkmate was the idea':'That was the idea',won:mate?'':won.sort((a,b)=>VAL[b]-VAL[a]).join(''),lost:lost.sort((a,b)=>VAL[b]-VAL[a]).join(''),d:mate?(lost.includes('q')?'It was worth giving up the queen.':''):pro?'Your pawn got through.':''});
 return S}
if(process.argv[1].endsWith('film.mjs')){const D=new URL('../../puzzles/',import.meta.url).pathname,seen=new Map();for(const f of fs.readdirSync(D).filter(f=>f!=='index.json'))for(const r of JSON.parse(fs.readFileSync(D+f)))seen.set(r[0],r);
 const P=[...seen.values()].filter(r=>r[3]<1900&&r[2].split(' ').length<=8);let s=+process.argv[2]||20270101;const rnd=()=>(s=s*16807%2147483647)/2147483647,pick=new Set;while(pick.size<(+process.argv[3]||300))pick.add(P[rnd()*P.length|0]);for(const f of (process.argv[5]||'').split(',').filter(Boolean))for(const o of JSON.parse(fs.readFileSync(f)))for(const q of pick)if(q[0]===o.id)pick.delete(q);
 const l=[...pick],out=[];let n=0;await Promise.all([0,1,2,3].map(async()=>{const E=engine();while(n<l.length){const i=n++,[id,fen,mv,r,t]=l[i];try{out[i]={id,fen,mv:mv.split(' '),r,th:t,s:await film(E,{fen,mv:mv.split(' ')})}}catch(e){console.log('ERR',id,e.stack.slice(0,300))}}E.quit()}));
 fs.writeFileSync(process.argv[4]||'films.json','[\n'+out.filter(Boolean).map(o=>JSON.stringify(o)).join(',\n')+'\n]');const c={};for(const o of out.filter(Boolean))for(const x of o.s){const k=x.g?'GHOST':x.t.replace(/pawn|knight|bishop|rook|queen|king/g,'X');c[k]=(c[k]||0)+1}console.log(out.length,c)}
