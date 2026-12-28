// Games against an opponent of about your strength. It plays what real players of that rating play: counted games in the opening (human-book.js),
// then chances from Stockfish's scores (human.js). Among usual moves it leans a little towards openings you have not built or met yet.
// Each speed has its own opponent, fitted on real games of that speed (human-fast.js), and your own rating. S.games holds the unfinished games:
// any number without a clock, at most one with a clock, because a clock keeps running while you are away.
import {Chess} from './chess.js';
import * as fish from './fish.js';
import {play} from './explain.js';
import {climbs} from './climb.js';
import {playedTree} from './analysis.js';
import {features,chances,habits,mix,table,think} from './human.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),fam=n=>n.split(': ')[0],lim=(v,a,b)=>Math.min(b,Math.max(a,v));
// t: seconds for each player, inc: extra seconds per move, k: which rating and which fit
export const SPEEDS={b1:{k:'bullet',n:'Bullet',s:'1',l:'1 min',t:60,inc:0},b3:{k:'blitz',n:'Blitz',s:'3+2',l:'3+2',t:180,inc:2},b5:{k:'blitz',n:'Blitz',s:'5',l:'5 min',t:300,inc:0},r10:{k:'rapid',n:'Rapid',s:'10',l:'10 min',t:600,inc:0},no:{k:'no',n:'No clock',s:'∞',l:''}};
const show=ms=>{ms=Math.max(0,ms);if(ms<10000)return'0:0'+(Math.floor(ms/100)/10).toFixed(1);const s=Math.ceil(ms/1000);return`${s/60|0}:${String(s%60).padStart(2,'0')}`};
const other=c=>c==='w'?'b':'w',bare=(ch,c)=>{const l=ch.board().flat().filter(p=>p&&p.color===c&&p.type!=='k');return!l.length||l.length===1&&'nb'.includes(l[0].type)};
export function versus(x){let B=null,H=null,F=null,tab={},W={},iv=0,sure=0;const{$}=x,live=g=>g===x.G(),jobs={};
 const rec=id=>x.S().games.find(o=>o.id===id),timed=()=>x.S().games.find(o=>SPEEDS[o.sp].t);
 const level=(k='no')=>{const S=x.S();return S.gs[k]?.r||S.gr||Math.round(lim((S.r||900)-250,400,2600))}; // game ratings run lower than puzzle ratings. A new speed starts at your rating without a clock
 const load=async()=>{try{B??=await import('./book.js')}catch{}try{const m=await import('./human-book.js');H??=table(m.HABITS);W.no=W.rapid=m.WEIGHTS}catch{}try{F??=await import('./human-fast.js');Object.assign(W,F.WEIGHTS)}catch{}};
 document.addEventListener('visibilitychange',()=>{for(const id in jobs)jobs[id].hid=true;tick()});
 // ---- the clock. o.c: milliseconds left for White and Black at o.at, when the side to move began to think. o.at is 0 until both have made a move
 const turnOf=o=>o.mv.length%2?'b':'w',ix=c=>c==='w'?0:1;
 // what the clocks say now (busy: the opponent is still working out its move). While you are away the opponent moves when it had planned to (o.due), and then yours runs
 function clock(o,now=Date.now()){const t=turnOf(o),busy=jobs[o.id]&&!jobs[o.id].hid&&!o.flag,c={me:o.c[ix(o.side)],op:o.c[ix(other(o.side))],mine:t===o.side};if(!o.at)return c;
  if(c.mine)c.me-=now-o.at;else if(o.due&&now>=o.due&&!busy){if(o.flag){c.op=0;return c}c.op-=o.due-o.at;c.op+=SPEEDS[o.sp].inc*1000;c.me-=now-o.due;c.mine=true}else c.op=Math.max(busy?100:0,c.op-(now-o.at));return c}
 const out=o=>{const c=clock(o);return c.op<=0?1:c.me<=0?-1:0}; // 1: the opponent ran out of time, -1: you did
 function tick(){const g=x.G(),o=timed();
  if(g?.tc&&!g.done&&rec(g.oid)){paint(g,clock(rec(g.oid)));if(out(rec(g.oid)))timeout(g)}
  else if(x.view()==='games'&&o){const e=$('gl').querySelector(`[data-id="${o.id}"]`),r=out(o);if(e&&(!!r!==!!e.dataset.x))list();else if(e)e.querySelector('.c').textContent=show(clock(o).me)}
  else{clearInterval(iv);iv=0}}
 const run=()=>{if(!iv)iv=setInterval(tick,100)};
 function paint(g,c){for(const[i,v,on]of[['ca',c.op,!c.mine],['cz',c.me,c.mine]]){const e=$(i).querySelector('.ck'),t=show(v);if(e.textContent!==t)e.textContent=t;e.className='ck'+(on&&!g.done?v<20000?' on lo':' on':'')}}
 function timeout(g){const s=out(rec(g.oid)),win=s>0?g.me0:other(g.me0);if(bare(g.ch,win))return end(g,.5,s>0?'They ran out of time, but you have too few pieces left to win':'You ran out of time, but they have too few pieces left to win');end(g,s>0?1:0,s>0?'They ran out of time':'You ran out of time')}
 // ---- the page with the speeds and your games
 function mini(o){const c=new Chess();let m=null;for(const u of o.mv)try{m=play(c,u)}catch{break}const b=c.board(),f=o.side==='b';let h='';
  for(let y=0;y<8;y++)for(let X=0;X<8;X++){const r=f?7-y:y,l=f?7-X:X,q=b[r][l],n='abcdefgh'[l]+(8-r);h+=`<i class="${(r+l)%2?'d':''}${m&&(m.from===n||m.to===n)?' l':''}">${q?x.piece(q.type,q.color):''}</i>`}return[c,`<span class="mb" aria-hidden="true">${h}</span>`]}
 function list(){const S=x.S();load();fish.start();
  $('gsp').innerHTML=Object.entries(SPEEDS).map(([k,s])=>`<button data-sp="${k}" aria-label="New game: ${s.n} ${s.l}, your rating ${level(s.k)}"><b>${s.s}</b><small>${s.n}</small><em>${level(s.k)}</em></button>`).join('');
  const l=S.games.slice().sort((a,b)=>!!SPEEDS[b.sp].t-!!SPEEDS[a.sp].t||(b.id-a.id));$('gh').hidden=!l.length;
  $('gl').innerHTML=l.map(o=>{const p=SPEEDS[o.sp],[c,b]=mini(o),z=p.t?out(o):0,fin=z||c.isGameOver(),mine=p.t?clock(o).mine:turnOf(o)===o.side;
   return`<button class="g" data-id="${o.id}"${z?' data-x="1"':''}>${b}<span><b>Stockfish ${o.elo}</b><span class="soft">${p.t?p.n+' '+p.l:'No clock'}, you play ${o.side==='w'?'White':'Black'}</span><em class="${p.t?'live':''}">${z<0?'Your time ran out':z>0?'Their time ran out':fin?'Finished. See how it ended':p.t&&o.at?'Clock is running':mine?'Your move':'They\'re thinking…'}</em></span><span class="c${p.t?' live':''}">${p.t&&!fin?show(clock(o).me):'›'}</span></button>`}).join('');
  if(timed())run()}
 function pick(k){const t=SPEEDS[k].t&&timed();if(t){if(out(t)||mini(t)[0].isGameOver()){open(t);return}x.toast('Finish your game with a clock first');return}fresh(k)}
 function fresh(sp){const S=x.S(),p=SPEEDS[sp],o={id:Math.max(Date.now(),...S.games.map(g=>g.id+1)),sp,mv:[],side:(S.gw+S.gl+S.gd+S.games.length)%2?'b':'w',elo:Math.round(level(p.k)/50)*50};if(p.t)Object.assign(o,{c:[p.t*1000,p.t*1000],at:0,due:0,flag:0});S.games.push(o);x.save();open(o)}
 // ---- a game on the board
 async function open(o){const p=SPEEDS[o.sp],id=o.id;delete jobs[id];
  const g=x.begin(new Chess(),o.side,{vs:true,oid:id,sp:o.sp,tc:p.t||0,me0:o.side,elo:o.elo,mv:[],id:-1,name:''});let m=null;
  $('pt').textContent=p.t?`${p.n} ${p.l}`:'Play Stockfish';$('pr').textContent=p.t?'':`About ${g.elo}`;$('hud').hidden=true;buttons();x.say('One moment…');
  if(p.t){row('ca',x.piece('b',other(o.side),1),'Stockfish',o.elo);row('cz',x.piece(x.rank(),o.side,1),'You','');paint(g,clock(o))}
  for(const u of o.mv){try{m=push(g,u)}catch{break}}x.sync();if(m)x.last(m);
  await load();if(!live(g)||!rec(id))return;
  // names of the openings, for the count of openings met
  if(B){g.id=0;for(const u of g.mv){const e=B.kids(g.id).find(e=>e.m===u.slice(0,4));g.id=e?e.to:-1;if(!e)break;g.name=B.nameOf(e.to)||g.name}}
  if(p.t){run();if(out(o))return timeout(g)}turn(g)}
 const row=(i,a,n,s)=>$(i).innerHTML=`<div class="a">${a}</div><b>${n}<small>${s}</small></b><span class="ck"></span>`;
 const buttons=()=>{sure=0;x.acts(['Give up',()=>{const g=x.G();if(!sure){sure=1;$('act').firstChild.textContent='Tap again to give up';setTimeout(()=>{if(sure&&live(g)&&!g.done)$('act').firstChild.textContent='Give up';sure=0},3000);return}sure=0;end(g,0,'You gave up')}])};
 function push(g,u){const e=B&&g.id>=0&&B.kids(g.id).find(e=>e.m===u.slice(0,4)),m=play(g.ch,u);g.mv.push(u);g.id=e?e.to:-1;if(e)g.name=B.nameOf(e.to)||g.name;return m}
 // how well you know what a book move leads to: floors built there, on the way there, and games met there
 function known(g,e){const S=x.S(),n=B.nameOf(e.to)||g.name,line=[...g.mv,e.m].join();let k=n?(S.op[n]||0)+(S.op[fam(n)]||0)+(S.gk[fam(n)]||0)*.4+climbs(S,fam(n))*.5:0;
  for(const t in S.op)if(t&&S.op[t]&&B.names.some(z=>z===t||z.startsWith(t+',')||z.startsWith(t+':'))&&B.pathTo(B.rootOf(t)).join().startsWith(line))k+=S.op[t]*.5;return k}
 // the chance of each move, or null where Stockfish can't run and no game is known. Where many games are known they are enough
 async function odds(g,ms,left){const k=SPEEDS[g.sp].k,T=F?.HABITS?.[k]?tab[k]??=table(F.HABITS[k]):H,h=T?habits(T,g.ch,g.elo):{},n=Object.values(h).reduce((a,b)=>a+b,0);if(n>=300)return Object.entries(h).map(([u,c])=>({u,p:c/n}));
  const w=W[k]||W.no,s=w&&await fish.depths(g.ch.fen(),ms);if(!s||!Object.keys(s).length)return n?Object.entries(h).map(([u,c])=>({u,p:c/n})):null;return mix(chances(features(g.ch,s,g.mv.at(-1),g.mv.at(-2)),g.elo,w,left),h)}
 async function choose(g,ms,left){const l=await odds(g,ms,left);if(!l?.length)return null;const k=B&&g.id>=0?B.kids(g.id):[];
  const w=l.map(o=>{const e=o.p>=.08&&k.find(e=>e.m===o.u);return o.p/(e?1+.25*Math.min(4,known(g,e)):1)});let r=Math.random()*w.reduce((a,b)=>a+b,0),i=0;while(i<l.length-1&&(r-=w[i])>0)i++;return l[i].u}
 async function turn(g){if(g.ch.isGameOver())return over(g);const o=rec(g.oid),p=SPEEDS[g.sp],mine=g.ch.turn()===g.me0,yours=`Your move as ${g.me0==='w'?'White':'Black'}`;
  x.say(mine?yours:'They\'re thinking…','');if(p.t)$('cz').querySelector('small').textContent=mine?yours:'';if(mine){g.on=true;return}
  g.on=false;const job=jobs[g.oid]={hid:false},t=Date.now();let left=0,ms=1500,plan=550;
  if(p.t){left=o.c[ix(other(o.side))]/1000;
   if(!o.at)await fish.start(); // the clocks start after the first two moves, with Stockfish ready
   else{if(o.due)job.hid=o.due<t;else{const s=think(F?.TIMES?.[p.t+'+'+p.inc],left,p.t,g.mv.length);o.flag=s===null?1:0;o.due=o.at+Math.round(1000*(s??left));x.save()}
    plan=o.due-o.at;ms=lim(plan,350,1500)}}
  let u=o.flag?null:await choose(g,ms,left);
  if(jobs[g.oid]!==job)return;
  if(p.t&&o.at&&u&&/x/.test(g.last||'')&&u.slice(2,4)===g.mv.at(-1).slice(2,4)){plan*=.45;o.due=Math.round(o.at+plan)} // people take back fast
  await wait(p.t&&o.at?Math.max(0,o.due-Date.now()):Math.max(0,plan-(Date.now()-t)));
  if(jobs[g.oid]!==job)return;delete jobs[g.oid];const r=rec(g.oid);if(!r||g.done||r.mv.length!==g.mv.length)return;
  if(r.flag){if(live(g))timeout(g);else if(x.view()==='games')list();return}
  if(!u){if(p.t){x.S().games=x.S().games.filter(q=>q!==r);x.save();g.done=true;x.stop()}if(live(g))x.say('No opponent here',p.t?'Stockfish can\'t run in this view, so the clock is off. This game doesn\'t count.':'Stockfish can\'t run in this view. Your game is kept.','sad');return}
  // a slow device costs them time, but not while the app was away
  after(g,u,p.t&&r.at?job.hid?r.due:Math.max(r.due,Date.now()):Date.now())}
 function after(g,u,now){const o=rec(g.oid),p=SPEEDS[g.sp];
  if(p.t){const i=ix(turnOf(o));if(o.at)o.c[i]=Math.max(1,o.c[i]-(now-o.at)+p.inc*1000);o.at=o.mv.length?now:0;o.due=0;o.flag=0}
  const m=push(g,u);g.last=m.san;o.mv=g.mv.slice();x.save();
  if(!live(g)){if(x.view()==='games')list();return}
  x.sync(m);x.last(m);x.snd.move();turn(g)}
 function move(u){const g=x.G();if(!g.on)return;if(g.tc&&out(rec(g.oid)))return timeout(g);g.on=false;after(g,u,Date.now())}
 function over(g){const c=g.ch;if(c.isCheckmate())return end(g,c.turn()===g.me0?0:1,'Checkmate');end(g,.5,c.isStalemate()?'Stalemate':c.isThreefoldRepetition()?'The same position came three times':c.isInsufficientMaterial()?'Too few pieces left to win':'Fifty quiet moves')}
 function end(g,s,why){if(g.done)return;g.on=false;g.done=true;x.stop();delete jobs[g.oid];const S=x.S(),p=SPEEDS[g.sp],old=level(p.k),n=p.t?S.gs[p.k]?.n||0:S.gn,o=rec(g.oid);
  const now=Math.round(lim(old+(n<10?48:24)*(s-1/(1+10**((g.elo-old)/400))),400,2900));if(p.t)S.gs[p.k]={r:now,n:n+1};else{S.gr=now;S.gn++}
  if(p.t){const c=clock(o);paint(g,c);$('cz').querySelector('small').textContent=''}S.games=S.games.filter(q=>q!==o);s===1?S.gw++:s?S.gd++:S.gl++;
  const f=g.name&&fam(g.name);if(f)S.gk[f]=(S.gk[f]||0)+1;const xp=g.mv.length<10&&!s?0:s===1?40:s?20:8;x.tick();s?x.snd.good():x.snd.bad();
  x.say(s===1?'You win!':s?'A draw':'You lose',`${why}. ${p.t?p.n:'Game'} rating ${now} (${now>=old?'+':''}${now-old})${xp?`, +${xp} XP`:''}.`,s?1:'sad');
  const main=g.mv.slice(),go=()=>pick(g.sp),again=['Play again',go];x.acts(['Explore',()=>x.analyse({main,at:0,me:g.me0,next:again,tree:playedTree(main,g.me0)})],['Play again',go,1]);
  x.gain(xp);if(s===1)x.confetti();x.badges();x.save()}
 $('gsp').onclick=e=>{const k=e.target.closest('button')?.dataset.sp;if(k)pick(k)};
 $('gl').onclick=e=>{const o=rec(+e.target.closest('button')?.dataset.id);if(o)open(o)};
 return{list,move,level}}
