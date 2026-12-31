// How you play, on the Me page: your habits read from your own finished games (S.pg), like those of the bots. While you are on a main page,
// Stockfish looks at each of your moves after the opening and learn() compares it with what players of your rating choose.
// S.my: n games so far, t: when the last of them ended, e: your ratings added up, G and H: what your moves say (human-style.js)
import {Chess} from './chess.js';
import * as fish from './fish.js';
import {play} from './explain.js';
import {features,chances} from './human.js';
import {blank,learn,read} from './human-style.js';
import {HABIT,CLEAR,title,themed,meaning,bars,say} from './bots.js';
import {SPEEDS} from './versus.js';
const MIN=10,BOOK=20,SHORT=30; // games before anything is shown, half moves that count as the opening, and a game shorter than this says too little
export function mystyle(x){const{$}=x;let busy=false,dead=false,cur=null; // cur: the game it is in the middle of
 const todo=()=>{const S=x.S(),t=S.my?.t||0;return S.pg.filter(g=>g.t>t&&g.mv.split(' ').length>=SHORT).sort((a,b)=>a.t-b.t)},idle=()=>x.view()!=='play'&&!document.hidden;
 // one game. false: you went on to play something, and it goes on from there next time
 async function one(g){const k=SPEEDS[g.sp]?.k||'no',W=await x.weights(k),mv=g.mv.split(' '),c=new Chess();if(cur?.id!==g.id)cur={id:g.id,i:0,e:x.level(k),...blank()};
  for(let i=0;i<mv.length;i++){if(i>=BOOK&&i>=cur.i&&c.turn()===g.side&&c.moves().length>1){if(!idle())return false;const s=await fish.depths(c.fen());if(!s&&!await fish.start()){dead=true;return false}
    const l=s?features(c,s,mv[i-1],mv[i-2]):[],j=l.findIndex(o=>o.u===mv[i]);if(j>=0)learn(cur,l,chances(l,cur.e,W).map(o=>o.p),j);cur.i=i+1}
   try{play(c,mv[i])}catch{break}}return true}
 async function study(){if(busy||dead)return;busy=true;
  try{for(let l;(l=todo()).length&&(x.S().my?.n||0)+l.length>=MIN&&idle();){const g=l[0];if(!await one(g))break;
   const S=x.S(),m=S.my;if(todo()[0]?.id!==g.id)continue; // erased or joined with another copy meanwhile
   const add=(a,b)=>b.map((v,i)=>Math.round(((a?.[i]||0)+v)*1000)/1000);S.my={n:(m?.n||0)+1,t:g.t,e:(m?.e||0)+cur.e,G:add(m?.G,cur.G),H:add(m?.H,cur.H),a:m?.a};S.my.a=habits()?.t.a;x.save();if(x.view()==='badges')show()}}
  finally{busy=false;if(dead&&x.view()==='badges')show()}}
 document.addEventListener('visibilitychange',()=>{if(idle())study()});
 // your usual first move, with how often. Too few games say nothing
 function usual(l,i){const n={};for(const g of l){const u=g.mv.split(' ')[i];if(u)n[u]=(n[u]||0)+1}const[u,k]=Object.entries(n).sort((a,b)=>b[1]-a[1])[0]||[];return k&&l.length>2?[`in ${k} of ${l.length} games`,say(u)]:null}
 // your habits and title, once there are enough games. S.my.a: the strongest one so far
 function habits(){const m=x.S().my;if(!(m?.n>=MIN))return null;const f=read(m,m.e/m.n),z=Object.fromEntries(Object.keys(HABIT).filter(k=>k!=='pace').map(k=>[k,f(k)])),t=title(z,undefined,m.a);return{z,t,flat:!(z[t.a]>CLEAR)}}
 // for dress(): the item in your colours
 const own=()=>{const h=habits();return h&&!h.flat?Object.assign((s,t,metal)=>themed(s,h.t.a,t,metal),{habit:HABIT[h.t.a]}):null};
 function show(){const S=x.S(),m=S.my,left=todo().length,n=m?.n||0,all=n+left,soft=t=>`<p class="soft">${t}</p>`;let h;
  if(all<MIN)h=`<div class="cd"><b>Finish ${MIN-all} more game${MIN-all===1?'':'s'}</b> and you'll see here what you do more or less than others: castling, giving check, using your knights and more.<div class="bar"><i style="width:${all/MIN*100}%"></i></div><small>${all} of ${MIN} games. Games under ${SHORT/2} moves don't count.</small></div>`;
  else if(n<MIN)h=`<div class="cd">${dead?"Stockfish can't run in this view, so your games can't be looked at here.":`<b>Looking at your games</b><div class="bar"><i style="width:${n/MIN*100}%"></i></div><small>This takes a few minutes the first time. You can use the app meanwhile.</small>`}</div>`;
  else{const{z,t,flat}=habits(),w=usual(S.pg.filter(g=>g.side==='w'),0),b=usual(S.pg.filter(g=>g.side==='b'&&g.mv.startsWith('e2e4 ')),1);
   h=`<p class="cd">${flat?'So far you play much like others of your rating.':`You play like a${/^[AEIOU]/.test(t.text)?'n':''} <b>${t.text}</b>.<br>${meaning(z,t)}`}</p>${bars(z)}${soft(`From ${n} of your games${left&&!dead?`, ${left} more to look at`:''}, compared with players of your rating.${n<40?' The more you play, the surer it gets.':''}`)}`
    +(w||b?`<h3 class="rh">Your favourite first moves</h3><div class="cd">${w?`<p><small>As White, ${w[0]}</small>${w[1]}</p>`:''}${b?`<p><small>As Black against the king's pawn, ${b[0]}</small>${b[1]}</p>`:''}</div>`:'')}
  $('hyp').innerHTML='<h3 class="rh">How you play</h3>'+h}
 return{study,show,own}}
