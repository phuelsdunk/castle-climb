// The tournaments on Champions' Isle: what is played, who comes, and how it stands. No state and no page here: versus.js plays the games.
// ev, an event that is going on (S.ev, by place): id: a random number from which everybody in it is worked out, e: which event, sp: the speed, l: how strong the others are, me: your rating when it began, g: your results (1, .5, 0) by the number of the game
// Until version 12 every place for games had an event: one that was begun there goes on. Single game and Revenge are only for those
import {dice} from './human-style.js';
const ROUND=['quarter-final','semi-final','final'],sum=l=>l.reduce((a,b)=>a+(b||0),0);
export const half=p=>String(p).replace('0.5','½').replace('.5','½');
// n: its name, rule: what it says when you come in (who: the name of the first opponent), d: how much stronger than you the others are, so that everybody wins an event about as often, 45 in 100 (tools/test.mjs counts it), only: which speeds fit
export const EVENTS=[
 {n:'Single game',d:0,rule:w=>`One game against ${w}. Win it.`},
 {n:'Best of three',d:0,rule:w=>`Up to three games against ${w}. Who scores more?`},
 {n:'Knockout',d:-270,rule:()=>'Quarter-final, semi-final, final. Lose once and you are out. After a draw you play again.'},
 {n:'Round robin',d:-60,field:4,rounds:3,rule:()=>'Four players, and everybody plays everybody once. Come first.'},
 {n:'Swiss',d:-130,field:8,rounds:4,rule:()=>'Eight players, four rounds. You always meet somebody with about as many points as you. Come first.'},
 {n:'Arena',d:-170,field:8,rounds:5,rule:()=>'Eight players, five rounds. A win gives 2 points, a draw 1. After two wins in a row the next win counts double. Come first.'},
 {n:'King of the hill',d:-190,rule:w=>`${w} is the king. Beat them and the hill is yours, then keep it twice. A draw is good enough for whoever is king.`},
 {n:'Simul',d:-10,only:p=>p.k==='rapid'||p.k==='no',rule:()=>'Three games at the same time. Score 2 points or more.'},
 {n:'Armageddon',d:20,only:p=>p.t,rule:w=>`One game against ${w}, and it can't end level: White has more time, but a draw is a win for Black.`},
 {n:'Lightning',d:-10,only:p=>p.k==='bullet',rule:()=>'Up to five very fast games, each against somebody new. Score 3 points.'},
 {n:'Opening battle',d:-90,rule:w=>`Two games against ${w}, one with each colour. Both begin with the same opening. Score more than they do.`},
 {n:'Revenge',d:0,rule:(w,back)=>back?`${w} beat you once. Now you get another chance.`:`Nobody has beaten you yet, so ${w} will try. One game.`}];
export const TWOFOLD=.6; // Armageddon: how much of White's time Black gets
// number i of the others in an event
export const guest=(ev,i)=>{const r=dice(ev.id,'p'+i);return{who:r()*2**32>>>0,elo:Math.round(Math.max(400,Math.min(2900,ev.l+(r()-r())*100+(ev.e===2?i*40:0)))/10)*10}};
// ---- events with a table. Number 0 is you
const expect=(a,b)=>1/(1+10**((b-a)/400));
// everybody meets somebody new with about as many points
function pairs(order,met){if(!order.length)return[];const[a,...l]=order;for(const b of l){if(met.has(a+'-'+b))continue;const m=pairs(l.filter(x=>x!==b),met);if(m)return[[a,b],...m]}return null}
function table(ev){const{field,rounds}=EVENTS[ev.e],P=Array.from({length:field},(_,i)=>i?guest(ev,i):{elo:ev.me}),pts=P.map(()=>0),run=P.map(()=>0),met=new Set();let mine;
 const score=(i,s)=>{if(ev.e!==5){pts[i]+=s;return}pts[i]+=s===1?run[i]>1?4:2:s*2;run[i]=s===1?run[i]+1:0};
 for(let k=0;k<=ev.g.length;k++){if(k===rounds){mine=null;break}const l=pairs(P.map((_,i)=>i).sort((a,b)=>pts[b]-pts[a]||P[b].elo-P[a].elo||a-b),met);mine=l.find(p=>p.includes(0)).find(i=>i);if(k===ev.g.length)break;
  for(const[a,b]of l){met.add(a+'-'+b).add(b+'-'+a);const u=dice(ev.id,`g${k}-${a}-${b}`)(),e=expect(P[a].elo,P[b].elo),s=a===0?ev.g[k]:b===0?1-ev.g[k]:u<e-.05?1:u<e+.05?.5:0;score(a,s);score(b,1-s)}}
 return{mine,rows:P.map((p,i)=>({i,who:p.who,elo:p.elo,p:pts[i]})).sort((a,b)=>b.p-a.p||a.i-b.i)}}
/* how it stands. next: the games to play now: [number of the game, number of the opponent], over, won, rows: the table, if it has one, say: one sentence (w: the name of the last opponent), step: the name of the next round */
export function stand(ev,w='They'){const g=ev.g,n=g.length,p=sum(g),last=g[n-1],E=EVENTS[ev.e],end=(won,say,more)=>({over:true,won,next:[],say,...more}),on=(i,say,step='Next game',more)=>({over:false,won:false,next:[[n,i]],say,step,...more});
 if(E.field){const{mine,rows}=table(ev),me=rows.find(r=>!r.i).p,k=1+rows.filter(r=>r.p>me).length,th=k+(['st','nd','rd'][k-1]||'th');return mine===null?end(k===1,k===1?'You came first!':`You came ${th} of ${E.field}.`,{rows}):on(mine,n?`You are ${th} after round ${n}.`:'',`Round ${n+1}`,{rows})}
 switch(ev.e){
  case 1:case 10:{const all=ev.e===1?3:2,they=n-p,score=`${half(p)} to ${half(they)}`;if(p>all/2)return end(true,`You win ${score}.`);if(they>all/2||n===all||ev.e===10&&they===1)return end(false,p===they?'It ends level.':`${w} wins ${half(they)} to ${half(p)}.`);return on(1,n?p===they?'It is level so far.':`It stands ${score}.`:'')}
  case 2:{const k=g.filter(s=>s===1).length;if(k===3)return end(true,'You won the final!');if(last===0)return end(false,`You got as far as the ${ROUND[k]}.`);return on(k+1,last===.5?'A draw, so you play again.':k?`You are in the ${ROUND[k]}!`:'',last===.5?'Play again':ROUND[k][0].toUpperCase()+ROUND[k].slice(1))}
  case 6:if(n&&(g[0]<1||last===0))return end(false,n<2?`${w} is still the king.`:`${w} is the new king.`);return n===3?end(true,'You kept the hill!'):on(n+1,n?n<2?'You are the king! Now keep the hill twice.':'Still the king! Once more.':'')
  case 7:{const l=[0,1,2].filter(i=>!Number.isFinite(g[i])),b=2-p;return l.length?{over:false,won:false,next:l.map(i=>[i,i+1]),say:n?b>0?b>l.length?`${half(p)} of 3 points. You needed 2.`:`${half(b)} more point${b>1?'s':''} to go.`:'That is enough already!':'',step:'Next board'}:end(p>=2,p>=2?'You beat the simul!':`${half(p)} of 3 points. You needed 2.`)}
  case 9:return p>=3?end(true,`${n} games, and you have your 3 points!`):p+5-n<3?end(false,`${half(p)} points. You needed 3.`):on(n+1,n?`${half(p)} of 3 points so far.`:'');
  default:if(!n)return on(1,'');{const black=sideOf(ev,0)==='b',won=last===1||ev.e===8&&last===.5&&black;return end(won,ev.e===8&&last===.5?black?'A draw is a win for Black, so this one is yours!':'A draw is a win for Black.':'')}}}
export const draw=was=>{const e=1+(Math.random()*10|0);return e===was?draw(was):e}; // which event comes next, another one than before
export const sideOf=(ev,n)=>ev.side||((ev.id+n)%2?'b':'w');
