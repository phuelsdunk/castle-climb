// Games against an opponent of about your strength. It plays what real players of that rating play: counted games in the opening (human-book.js),
// then chances from Stockfish's scores (human.js). Among usual moves it leans a little towards openings you have not built or met yet.
// Every new game brings another person (human-style.js): o.who, a number, is all that is saved of them. Games from before that have none and play like the average.
// Each speed has its own opponent, fitted on real games of that speed (human-fast.js), and your own rating. S.games holds the unfinished games:
// any number at every speed, each at its place on the map (pl). A clock keeps running while you are away or in another game.
import {Chess} from './chess.js';
import * as fish from './fish.js';
import {play,other,COLOR} from './explain.js';
import {climbs,fam,wait} from './climb.js';
import {playedTree,hunt} from './analysis.js';
import {taken,takenRow} from './taken.js';
import {thumb} from './thumb.js';
import {metal,nameOf} from './gear.js';
import {features,chances,habits,mix,table,think,hopeOf} from './human.js';
import {bot,look,about,favourites} from './bots.js';
import {friend,last,score,plays,likes,befriend,leave,played,excuse,shy,root,games,lives} from './friends.js';
import {person} from './human-style.js';
import {life,lim} from './life.js';
import {touch} from './sound.js';
import {graph} from './graph.js';
import {GAMES,REGIONS,RIVAL,GAP,spotName} from './land-data.js';
import {TRIES} from './map.js';
import {EVENTS,TWOFOLD,half,guest,stand,sideOf,draw} from './events.js';
import {pieces} from './pieces.js';
import {LIST} from './pieces-data.js';
// k: which rating and which fit (Daily and No clock share theirs: both leave you all the time you want), s and l: the name, short and long, t: seconds for each player, inc: extra seconds per move, d: days for each move,
// as: the clock whose thinking times it uses, by: how much longer or shorter they are (only where too few real games have this clock)
const live=(k,n,l)=>Object.fromEntries(l.map(([id,s,l,t,inc=0,as,by=1])=>[id,{k,n,s,l,t,inc,as:as||t+'+'+inc,by}]));
export const SPEEDS={...live('bullet','Bullet',[['b0','30 s','30 sec',30],['b01','20 s+1','20 sec+1',20,1,'60+1',.6],['b1','1','1 min',60],['b11','1+1','1+1',60,1],['b21','2+1','2+1',120,1]]),
 ...live('blitz','Blitz',[['b30','3','3 min',180],['b3','3+2','3+2',180,2],['b5','5','5 min',300],['b52','5+2','5+2',300,2,'300+3',.75],['b55','5+5','5+5',300,5,'300+3',.9]]),
 ...live('rapid','Rapid',[['r10','10','10 min',600],['r105','10+5','10+5',600,5],['r15','15+10','15+10',900,10],['r20','20','20 min',1200,0,'1800+0',.75],['r30','30','30 min',1800],['r60','60','60 min',3600,0,'1800+0',1.5]]),
 ...Object.fromEntries([1,2,3,5,7,14].map(d=>['d'+d,{k:'no',n:'Daily',s:''+d,l:d>1?d+' days a move':'1 day a move',d}])),no:{k:'no',n:'No clock',s:'∞',l:''}};
const FIRST=['b1','b3','r10','no'],DAY=864e5,span=ms=>{const h=ms/36e5;return h>=47?Math.round(h/24)+' days':h>=1?(h=>h+(h>1?' hours':' hour'))(Math.round(h)):Math.max(1,Math.round(h*60))+' min'};
const show=ms=>{ms=Math.max(0,ms);if(ms<10000)return'0:0'+(Math.floor(ms/100)/10).toFixed(1);const s=Math.ceil(ms/1000);return`${s/60|0}:${String(s%60).padStart(2,'0')}`};
// both clocks for the explorer, for every position of a finished game: White's, Black's and how long the last move took. Nothing for games without a clock or from before they were saved
// o.tm: tenths of a second left for the player who moved, after each move, and at the end what the other one had left
export function times(o){const p=SPEEDS[o.sp],n=o.mv.split(' ').length,l=o.tm;if(!p.t||!Array.isArray(l)||l.length!==n+1||!l.every(Number.isFinite))return;
 const at=i=>i<0?p.t*10*(i<-1?1:o.od||1):l[i],took=t=>t<10?t/10+' s':t<595?Math.round(t/10)+' s':show(Math.round(t/10)*1000);
 return Array.from({length:n+1},(_,i)=>{const c=[at(i-1),at(i===n?i:i-2)].map(t=>show(t*100));if(i%2===0)c.reverse();
  return[...c,i&&!(i===1&&o.side==='b')?took(Math.max(0,at(i-3)+p.inc*10-at(i-1))):'']})} // their first move as White is free: the clocks start with it
// a new opponent is about as strong as you, at most 100 points away and mostly closer
const SHORT=10; // moves of both sides together: a game with fewer gives no XP for a loss and isn't looked through for mistakes
// what the end of a game says: [title, text]. The winner is named, so that a loss is about their good game. After a loss comes one kind thing, only if it is true
// above: how much higher they are rated, n: moves of both sides, now and best: your rating, last: your results in the last games, this one too
export function ending({s,why,name,above,n,now,best,last}){const m=Math.ceil(n/2),won=last.filter(v=>v===1).length;
 if(s===1)return['You win!',why==='Checkmate'?`Checkmate in ${m} moves.`:why+'.'];
 if(s)return['A draw',why+(why.length>40?'.':'. Neither of you gave way.')];
 const kind=n<SHORT?'':above>=50?`Brave game! ${name} is ${above} points stronger.`:best>now&&best-now<=30?`Only ${best-now} points from your best rating.`:m>=40?`You held out for ${m} moves.`:last.length>4&&won>2?`You won ${won} of your last ${last.length} games.`:'';
 return[name+' wins',!kind?why+'.':['Checkmate','You gave up'].includes(why)?kind:`${why}. ${kind}`]}
export const worst=l=>l.sort((a,b)=>b[0]-a[0]).slice(0,3).map(e=>e[1]).sort((a,b)=>a-b); // [[cost, move]]: the three biggest mistakes, in the order of the game
const near=r=>Math.round(lim(r+(Math.random()-Math.random())*100,400,2900)/10)*10;
const bare=(ch,c)=>{const l=ch.board().flat().filter(p=>p&&p.color===c&&p.type!=='k');return!l.length||l.length===1&&'nb'.includes(l[0].type)};
// who you play in a game (saved, or from the diary): nobody in games from before every opponent was somebody
export const foe=o=>o.who>=0?bot(o.who,o.elo,!!SPEEDS[o.sp].t,o.by?.[0]>0?o.by:[o.elo,!!SPEEDS[o.sp].t,0,0,o.pl]):null;
// a name on one row, as big as fits
export const nameRow=(b,x)=>`<b class="nm" style="--n:${b.full.length}"><i>${look(b,x)}</i><span class="nt">${b.full}</span></b>`;
// how soon a game needs you, the smallest first: one with a clock that runs for you, then the clocks of the others, daily games by the time left, without a clock, and last where they are thinking. c: what the clocks say (clock())
const ends=o=>o.at+SPEEDS[o.sp].d*DAY,yours=o=>(o.mv.length%2?'b':'w')===o.side;
export const urgency=(o,c,now=Date.now())=>{const p=SPEEDS[o.sp];return p.t?c.mine?c.me:1e9+c.me:!yours(o)?1e15:p.d?Math.max(1e10,1e10+ends(o)-now):1e14};
export function versus(x){let B=null,H=null,F=null,W={},iv=0,sure=0;const{$}=x,on=g=>g===x.G(),jobs={};
 const rec=id=>x.S().games.find(o=>o.id===id),timed=()=>x.S().games.filter(o=>SPEEDS[o.sp].t),at=i=>i?queue(x.S().games.filter(o=>o.pl===i)):[]; // at: the games that are going on at a place of the map, the most urgent first
 const level=(k='no')=>{const S=x.S();return S.gs[k]?.r||S.gr||Math.round(lim((S.r||900)-250,400,2600))}; // game ratings run lower than puzzle ratings. A new speed starts at your rating without a clock
 const load=async()=>{try{B??=await import('./book.js')}catch{}try{const m=await import('./human-book.js');H??=table(m.HABITS);W.no=W.rapid=m.WEIGHTS}catch{}try{F??=await import('./human-fast.js');Object.assign(W,F.WEIGHTS)}catch{}};
 document.addEventListener('visibilitychange',()=>{for(const id in jobs)jobs[id].hid=true;tick();if(!document.hidden&&x.view()==='badges')x.rows()});
 // ---- the clock. o.c: milliseconds left for White and Black at o.at, when the side to move began to think. o.at is 0 until the game starts: when the board is ready if you are White, after the first move if the opponent is
 const turnOf=o=>o.mv.length%2?'b':'w',ix=c=>c==='w'?0:1;
 // what the clocks say now (busy: the opponent is still working out its move). While you are away the opponent moves when it had planned to (o.due), and then yours runs
 function clock(o,now=Date.now()){const t=turnOf(o),busy=jobs[o.id]&&!jobs[o.id].hid&&!o.flag,c={me:o.c[ix(o.side)],op:o.c[ix(other(o.side))],mine:t===o.side};if(!o.at)return c;
  if(c.mine)c.me-=now-o.at;else if(o.due&&now>=o.due&&!busy){if(o.flag){c.op=0;return c}c.op-=o.due-o.at;c.op+=SPEEDS[o.sp].inc*1000;c.me-=now-o.due;c.mine=true}else c.op=Math.max(busy?100:0,c.op-(now-o.at));return c}
 const out=o=>{const p=SPEEDS[o.sp];if(p.d)return turnOf(o)===o.side&&Date.now()>o.at+p.d*DAY?-1:0;if(!p.t)return 0;const c=clock(o);return c.op<=0?1:c.me<=0?-1:0}; // 1: the opponent ran out of time, -1: you did
 function tick(){const g=x.G(),o=g?.tc&&!g.done&&rec(g.oid);if(o){paint(g,clock(o));if(out(o))return timeout(g)}
  if(!timed().length){clearInterval(iv);iv=0;return}
  if(was!==states())return redraw();badge();for(const e of document.querySelectorAll('#rows .c.live,#pg .c.live')){const o=rec(+e.closest('[data-id]').dataset.id);if(o&&!out(o))e.textContent=show(clock(o).me)}}
 const run=()=>{if(!iv)iv=setInterval(tick,100)};
 // whose turn it is and whether time ran out in the games with a clock: when it changes, the lists and the map are drawn again
 let was;const states=()=>timed().map(o=>`${o.id} ${out(o)} ${clock(o).mine}`).join(),redraw=()=>{was=states();badge();if(x.view()==='badges')x.rows();if(x.view()==='openings'){x.map();if($('pg').open&&$('pg').querySelector('[data-id]'))$('pg').firstChild.innerHTML=list(shown)}};
 const mine=o=>SPEEDS[o.sp].t?clock(o).mine:yours(o),queue=l=>l.map(o=>[urgency(o,SPEEDS[o.sp].t&&clock(o)),o]).sort((a,b)=>a[0]-b[0]).map(e=>e[1]);
 // what a game is waiting for, short
 const tells=o=>{const p=SPEEDS[o.sp];return out(o)?'time is up':!mine(o)?'thinking…':p.d?span(ends(o)-Date.now())+' left':'your move'};
 // the sign on the map with the game that needs you first, and during a game the button to the next one with a clock, or the next board of the same event
 function badge(){const say=(e,o,more)=>{e.hidden=!o;if(!o)return;const h=`<b>${foe(o)?.name||'Stockfish'}</b> ${SPEEDS[o.sp].t&&!out(o)&&mine(o)?show(clock(o).me):tells(o)}${more?` <i>+${more}</i>`:''}`;if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}},v=x.view(),l=x.S().games,g=x.G();
  say($('ntm'),v==='openings'&&queue(l)[0],l.length-1);beside=v==='play'&&g?.vs?queue(l.filter(o=>o.id!==g.oid&&(SPEEDS[o.sp].t||o.ev&&o.ev===g.ev)))[0]:null;say($('oth'),beside,0);$('ph').classList.toggle('also',!!beside)}
 let beside=null;$('oth').onclick=()=>beside&&open(beside);
 const paint=(g,c)=>x.slot({them:show(c.op),you:show(c.me),active:!g.done&&(c.mine?'you':'them'),low:(c.mine?c.me:c.op)<20000});
 function timeout(g){const s=out(rec(g.oid)),win=s>0?g.me0:other(g.me0);if(bare(g.ch,win))return end(g,.5,s>0?'They ran out of time, but you have too few pieces left to win':'You ran out of time, but they have too few pieces left to win');end(g,s>0?1:0,s>0?'They ran out of time':'You ran out of time')}
 // ---- new games
 function mini(o){const c=new Chess();let m=null;for(const u of o.mv)try{m=play(c,u)}catch{break}return[c,thumb(c,m,o.side==='b',x.piece)]}
 // the four speeds you pick most often, in the order of all speeds so that the buttons stay put
 // theirs: the ratings of the friend you invite
 function speeds(theirs,only=()=>1){const S=x.S(),lv=theirs||rated,all=Object.keys(SPEEDS).filter(k=>only(SPEEDS[k])),fav=all.slice().sort((a,b)=>(S.fs[b]||0)-(S.fs[a]||0)||FIRST.includes(b)-FIRST.includes(a)).slice(0,4).sort((a,b)=>all.indexOf(a)-all.indexOf(b));
  return fav.map(k=>{const s=SPEEDS[k],t=s.d?s.d+(s.d>1?' days':' day'):s.s;return`<button data-sp="${k}" aria-label="New game: ${s.n} ${s.l}, their rating about ${lv(s.k)}"><b${t.length>4?' class="sm"':''}>${t}</b><small>${s.n}</small><em>${lv(s.k)}</em></button>`}).join('')+'<button data-more aria-haspopup="dialog"><b>+</b><small>More</small><em>speeds</em></button>'}
 // the places for games on the map (GAMES in land-data.js). You choose only the speed, then somebody of about your rating comes who likes the openings of that place. One game at a time, and a win passes it (won()).
 // On Champions' Isle there are more: at RIVAL (easy, medium, hard) anybody comes, for as many games at once as you like, and your friends are at the medium one. At 'cup' there are tournaments (events.js), one at a time (pl: the place, ev: the event, n: the number of the game)
 // seats: the tournament that waits there, seat: the one whose bubble is open, there: the place for the next game
 const seats={};let seat=null,there='';
 const draft=i=>seats[i]??={i,id:Math.random()*2**32>>>0,e:draw(),g:[]};
 // the rating of the others at a speed
 const gap=i=>RIVAL[i]?GAP[RIVAL[i][1]]:0;
 const rated=k=>Math.round(lim(level(k)+(seat?EVENTS[seat.e].d:gap(there)),400,2900));
 const event=i=>x.S().ev[i],comes=(ev,i)=>ev.b?foe({who:ev.b.who,elo:lives(x.S(),ev.b).now[SPEEDS[ev.sp]?.k||'no'],sp:ev.sp||'no',by:root(x.S(),ev.b)}):(g=>bot(g.who,g.elo,!!SPEEDS[ev.sp]?.t))(guest(ev,i));
 // who comes next in a tournament
 const next=i=>{const ev=event(i)||{...draft(i),l:rated('no'),me:level()};return comes(ev,stand(ev).next[0]?.[1]||1)},sits=i=>at(i)[0]&&foe(at(i)[0])?look(foe(at(i)[0]),x,true):event(i)?look(next(i),x,true):'';
 // the bubble of a place. ev: an event that has just ended
 function hall(i,ev=event(i)){const S=x.S();mate=null;seat=null;there=i;if(!ev){load();fish.start()}
  if(!ev&&i!=='cup'){const pals=i==='random'?Object.keys(S.fr).filter(k=>friend(S,k)).sort((a,b)=>S.fr[b].t-S.fr[a].t):[];
   return bubble(`<div class="vs1"><i>${x.hero()}</i><h2 id="pgh">${RIVAL[i]?spotName(i):'A game'}${S.mp.w[i]?`<small>${spotName(i)}</small>`:''}</h2></div><p class="soft">Somebody ${['a bit weaker than','about as strong as','a bit stronger than'][RIVAL[i]?.[1]??1]} you comes to play${RIVAL[i]?', with any opening':''}.${!RIVAL[i]&&!S.mp.w[i]?' Win, and the road goes on.':''}</p><h3>How fast?</h3><div id="gsp">${speeds()}</div>${pals.length?`<h3>Or play a friend</h3><div id="fl">${pals.map(k=>{const b=pal(k);return`<button data-fr="${k}" aria-label="${b.full}, rating ${b.elo}"><i>${look(b,x)}</i><b>${b.name}</b><small>${b.elo}</small></button>`}).join('')}</div>`:''}${at(i).length?`<h3>Your games here</h3>${cards(at(i))}`:''}`)}
  const d=ev||(seat=draft(i)),E=EVENTS[d.e],b=ev&&stand(ev).over?null:next(i),t=ev&&stand(ev,b?.name);
  bubble(`<div class="vs1"><i>${b?look(b,x):x.hero()}</i><h2 id="pgh">${E.n}<small>${spotName(i)}</small></h2></div><p class="soft">${ev?ev.say||t.say||E.rule('them'):E.rule(b.name)}</p>${t?.rows?`<table class="tb">${t.rows.map(r=>`<tr${r.i?'':' class="me"'}><td>${r.i?bot(r.who,r.elo,false).name:'You'}</td><td>${r.elo}</td><td>${half(r.p)}</td></tr>`).join('')}</table>`:''}${!ev?`<h3>How fast?</h3><div id="gsp">${speeds(0,E.only)}</div><p class="go"><button class="pill" data-other>Another tournament</button></p>`:t.over?'<p class="go"><button class="big" data-again>Play again</button></p>':`<p class="go"><button class="pill" data-leave>Leave</button><button class="big" data-go>${t.step}</button></p>`}`)}
 // an event begins, and the next game of one that is going on
 function begin(d,sp){const{i,...ev}=d,k=SPEEDS[sp].k;delete seats[i];x.S().ev[i]={...ev,sp,me:level(k),l:level(k)+EVENTS[ev.e].d};round(i)}
 function round(i){const ev=event(i),p=SPEEDS[ev.sp];if(at(i)[0])return open(at(i)[0]);
  for(const[n,k]of stand(ev).next.reverse()){const{who,elo}=guest(ev,k),l=ev.e===10?opening(GAMES[i]?.r??ev.id%9):[];add(ev.sp,ev.b,0,{pl:i,ev:ev.id,n,side:sideOf(ev,n),...(!ev.b&&{who,elo}),...(l.length&&{mv:l,tm:l.map(()=>p.t*10)}),...(ev.e===8&&{od:TWOFOLD})})}
  x.save();x.snd.start();open(at(i)[0])}
 const opening=r=>{const p=LIST.flatMap((_,k)=>pieces(k))[REGIONS[r].hub].path;return p.length?[...p]:['c2c4']};
 // a game of an event is over. What it means, and the event is put away once it is decided
 function count(o,s,name){const S=x.S(),ev=event(o.pl);if(!o.ev||ev?.id!==o.ev)return null;ev.g[o.n]=s;const t=stand(ev,name);if(t.over){delete S.ev[o.pl];ev.say=t.say;if(t.won){S.mp.w[o.pl]=(S.mp.w[o.pl]||0)+1;t.say=`${t.say} The flag is yours!`.trim()}}return{...t,ev}}
 // the same for a game at a place on the road: a win passes it, and so do TRIES games without one, if they weren't given up at once. What to say about it
 function won(o,s){const S=x.S(),m=S.mp,i=o.pl;if(!GAMES[i]||o.ev||m.w[i])return'';const road=!(m.t[i]>=TRIES)&&x.leads(i);
  if(s===1){m.w[i]=1;return`Your flag flies on ${spotName(i)}.${road?' A new road appears on the map.':''}`}if(o.mv.length<SHORT)return'';m.t[i]=(m.t[i]||0)+1;return m.t[i]===TRIES&&road?'Three good tries. A road appeared on the map.':''}
 function bubble(h){const d=$('pg');d.firstChild.innerHTML=h;if(!d.open)d.showModal();point();d.focus()}
 // in the middle of the screen
 function point(){const d=$('pg'),w=d.firstChild,c=getComputedStyle(d),top=parseFloat(c.paddingTop),end=innerHeight-parseFloat(c.paddingBottom),width=Math.min(innerWidth-32,420);
  w.style.cssText=`width:${width}px;left:${(innerWidth-width)/2}px`;w.style.top=Math.max(top,(top+end-w.offsetHeight)/2)+'px';w.style.maxHeight=end-top+'px'}
 addEventListener('resize',()=>{if($('pg').open)point()});
 // your unfinished games as rows
 const place=o=>o.pl?`<br>${spotName(o.pl)}, ${REGIONS[GAMES[o.pl]?.r??REGIONS.length-1].name}`:'',list=i=>`<h2 id="pgh">${i?spotName(i):'Your games'}</h2>${cards(i?at(i):x.S().games)}`;let shown=''; // shown: the place whose games are listed, or all
 const cards=l=>queue(l).map(o=>{const p=SPEEDS[o.sp],[c,b]=mini(o),z=out(o),fin=z||c.isGameOver(),f=foe(o);
   return`<button class="g" data-id="${o.id}">${b}<span>${f?nameRow(f,x):`<b>Stockfish ${o.elo}</b>`}<span class="soft">${f?`${o.elo} · `:''}${p.t?p.n+' '+p.l:p.d?p.l:'No clock'}<i class="sd">, you play ${COLOR[o.side]}</i>${place(o)}</span>${takenRow(taken(c),o.side,x.piece,true)}<em class="${p.t?'live':''}">${z<0?'Your time ran out':z>0?'Their time ran out':fin?'Finished. See how it ended':mine(o)?'Your move'+(p.d?`, ${span(o.at+p.d*DAY-Date.now())} left`:''):'They\'re thinking…'}</em></span><span class="c${p.t?' live':''}">${p.t&&!fin?show(clock(o).me):'›'}</span></button>`}).join('');
 const groups=[['bullet','under 3 minutes'],['blitz','minutes'],['rapid','minutes'],['no','days for each move']];
 // mate: the friend the speed is for, if any
 let mate;
 function more(b){mate=b;if(b)seat=null;const l=Object.entries(SPEEDS).filter(([,p])=>!seat||!EVENTS[seat.e].only||EVENTS[seat.e].only(p));bubble(`<div class="hd"><button data-back aria-label="Back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4l-8 8 8 8"/></svg></button><h2 id="pgh">All speeds</h2></div><p class="soft">3+2 means 3 minutes, plus 2 seconds for every move.</p>`+groups.map(([k,t])=>{const m=l.filter(([,s])=>s.k===k&&(s.t||s.d));return!m.length?'':`<div class="gr"><p><b>${m[0][1].n}</b><span>${t}</span><em>${b?lives(x.S(),b).now[k]:rated(k)}</em></p><div>${m.map(([id,s])=>`<button data-sp="${id}" aria-label="${s.n} ${s.l}">${s.s}</button>`).join('')}</div></div>`}).join('')+(l.some(([k])=>k==='no')?'<div class="gr"><div><button data-sp="no">No clock</button></div></div>':''))}
 const pick=(k,b,d=0,pl)=>{const o=add(k,b,d,!pl||!RIVAL[pl]&&(at(pl).length||event(pl))?{}:{pl});x.save();x.snd.start();open(o)};
 // b: somebody you know, {who, side}, with their rating of today. Otherwise somebody new. o.st: what they can really do today, which stays hidden: form and luck set it apart from the rating
 // more: what an event decides
 function add(sp,b,d,more){const S=x.S(),p=SPEEDS[sp],o={id:Math.max(Date.now(),...S.games.map(g=>g.id+1)),sp,mv:[],side:(S.gw+S.gl+S.gd+S.games.length)%2?'b':'w',elo:near(level(p.k)+d),who:Math.random()*2**32>>>0,...(d&&{gap:d})};if(b){o.who=b.who;o.by=root(S,b);o.side=b.side||o.side;o.elo=lives(S,b).now[p.k]}
  if(p.d)o.at=Date.now();if(p.t)Object.assign(o,{c:[p.t*1000,p.t*1000*(more.od||1)],tm:[],at:0,due:0,flag:0});Object.assign(o,more);if(!p.t)delete o.tm;o.st=life(o.who,o.by||[o.elo,+!!p.t,o.id,p.k],b?games(S,b.who):[]).can[p.k];S.fs[sp]=(S.fs[sp]||0)+1;S.games.push(o);return o}
 // ---- a game on the board
 async function open(o){const p=SPEEDS[o.sp],id=o.id;delete jobs[id];
  const f=foe(o),who=f&&person(o.who,o.st||o.elo,GAMES[o.by?o.by[4]:o.pl]?.likes),g=x.begin(new Chess(),o.side,{vs:true,oid:id,ev:o.ev,sp:o.sp,tc:p.t||0,me0:o.side,elo:o.elo,st:o.st||o.elo,seed:o.who,by:o.by,who,mv:[],id:-1,name:''},{onMove:move,slot:p.t?'clock':'turn',players:{
   them:f?{face:look(f,x),name:f.full+' ›',onTap:()=>page({who:g.seed,id,elo:g.elo,sp:g.sp,side:g.me0,by:g.by},!g.done)}:{face:x.piece('b',other(o.side),1),name:'Stockfish'},you:{face:x.hero(),name:'You',onTap:()=>x.show('badges')}}});let m=null;
  $('pt').textContent=event(o.pl)?.id===o.ev&&o.ev?EVENTS[event(o.pl).e].n:p.t?`${p.n} ${p.l}`:p.n;$('pr').textContent=`Rated ${o.elo}`;$('hud').hidden=true;buttons();if(p.t)paint(g,clock(o));
  for(const u of o.mv){try{m=push(g,u)}catch{break}}x.sync();if(m)x.last(m);
  await load();if(p.t&&!o.mv.length)await fish.start();if(!on(g)||!rec(id))return;
  if(p.t&&!o.at&&!o.mv.length&&o.side==='w'){o.at=Date.now();x.save()}
  // names of the openings, for the count of openings met
  if(B){g.id=0;for(const u of g.mv){const e=B.kids(g.id).find(e=>e.m===u.slice(0,4));g.id=e?e.to:-1;if(!e)break;g.name=B.nameOf(e.to)||g.name}}
  if(timed().length)run();badge();if(out(o)&&!g.ch.isGameOver())return timeout(g);turn(g)}
 const buttons=()=>{sure=0;x.acts(['Give up',()=>{const g=x.G();if(!sure){sure=1;$('act').firstChild.textContent='Tap again to give up';setTimeout(()=>{if(sure&&on(g)&&!g.done)$('act').firstChild.textContent='Give up';sure=0},3000);return}sure=0;end(g,0,'You gave up')}])};
 function push(g,u){const e=B&&g.id>=0&&B.kids(g.id).find(e=>e.m===u.slice(0,4)),m=play(g.ch,u);g.mv.push(u);g.id=e?e.to:-1;if(e)g.name=B.nameOf(e.to)||g.name;return m}
 // how well you know what a book move leads to: floors built there, on the way there, and games met there
 function known(g,e){const S=x.S(),n=B.nameOf(e.to)||g.name,line=[...g.mv,e.m].join();let k=n?(S.op[n]||0)+(S.op[fam(n)]||0)+(S.gk[fam(n)]||0)*.4+climbs(S,fam(n))*.5:0;
  for(const t in S.op)if(t&&S.op[t]&&B.names.some(z=>z===t||z.startsWith(t+',')||z.startsWith(t+':'))&&B.pathTo(B.rootOf(t)).join().startsWith(line))k+=S.op[t]*.5;return k}
 // the counted games of a position, the same for every speed
 const counted=(ch,elo)=>H?habits(H,ch,elo):{};
 // the chance of each move, or null where Stockfish can't run and no game is known. Where many games are known they are enough
 async function odds(g,ms,left){const k=SPEEDS[g.sp].k,c0=counted(g.ch,g.st),h=g.who?g.who.taste(c0,g.mv.length,g.mv):c0,n=Object.values(h).reduce((a,b)=>a+b,0);if(n>=300)return Object.entries(h).map(([u,c])=>({u,p:c/n}));
  const w=W[k]||W.no,s=w&&await fish.depths(g.ch.fen(),ms);if(!s||!Object.keys(s).length)return n?Object.entries(h).map(([u,c])=>({u,p:c/n})):null;g.hope=hopeOf(s);return mix(chances(features(g.ch,s,g.mv.at(-1),g.mv.at(-2)),g.st,w,left,g.who),h)}
 async function choose(g,ms,left){const l=await odds(g,ms,left);if(!l?.length)return null;const k=B&&g.id>=0?B.kids(g.id):[];
  const w=l.map(o=>{const e=o.p>=.08&&k.find(e=>e.m===o.u);return o.p/(e?1+.25*Math.min(4,known(g,e)):1)});let r=Math.random()*w.reduce((a,b)=>a+b,0),i=0;while(i<l.length-1&&(r-=w[i])>0)i++;return l[i].u}
 async function turn(g){if(g.ch.isGameOver())return over(g);const o=rec(g.oid),p=SPEEDS[g.sp],mine=g.ch.turn()===g.me0;
  if(!p.t)x.slot(mine?{you:p.d?span(o.at+p.d*DAY-Date.now()):'Your move',active:'you'}:{});if(mine){g.on=true;return}
  g.on=false;const job=jobs[g.oid]={hid:false},t=Date.now();let left=0,ms=1500,plan=550;
  if(p.t){left=o.c[ix(other(o.side))]/1000;
   if(!o.at)await fish.start(); // it is White: the clocks start with its first move, with Stockfish ready
   else{if(o.due)job.hid=o.due<t;else{const s=think(F?.TIMES?.[p.as],left,p.t,g.mv.length,p.by*(g.who?.pace||1),g.hope,g.st);o.flag=s===null?1:0;o.due=o.at+Math.round(1000*(s??left));x.save()}
    plan=o.due-o.at;ms=Math.round(Math.max(40,Math.min(lim(plan,350,1500),left*500)))}}
  let u=o.flag?null:await choose(g,ms,left)||await choose(g,ms,left); // a second try, because without a move a game with a clock is over
  if(jobs[g.oid]!==job)return;
  if(p.t&&o.at&&u&&/x/.test(g.last||'')&&u.slice(2,4)===g.mv.at(-1).slice(2,4)){plan*=.45;o.due=Math.round(o.at+plan)} // people take back fast
  await wait(p.t&&o.at?Math.max(0,o.due-Date.now()):Math.max(0,plan-(Date.now()-t)));
  if(jobs[g.oid]!==job)return;delete jobs[g.oid];const r=rec(g.oid);if(!r||g.done||r.mv.length!==g.mv.length)return;
  // a slow device costs them time, but not while the app was away. It can cost them the game
  const end=p.t&&r.at?job.hid?r.due:Math.max(r.due,Date.now()):Date.now(),had=p.t&&r.at?r.c[ix(turnOf(r))]:0;if(u&&had&&end-r.at>=had){r.flag=1;r.due=r.at+had;x.save()}
  if(r.flag){if(on(g))timeout(g);else redraw();return}
  if(!u){if(p.t){x.S().games=x.S().games.filter(q=>q!==r);x.save();g.done=true}if(on(g))x.stop(),x.say('No opponent here',p.t?'Stockfish can\'t run in this view, so the clock is off. This game doesn\'t count.':'Stockfish can\'t run in this view. Your game is kept.','think');return}
  after(g,u,end)}
 function after(g,u,now){const o=rec(g.oid),p=SPEEDS[g.sp],theirs=g.ch.turn()!==g.me0,quick=p.t&&o.at?(p.t/40+p.inc)*1000/Math.max(100,now-o.at):1; // compared with an even share of the clock
  if(p.t){const i=ix(turnOf(o));if(o.at)o.c[i]=Math.max(1,o.c[i]-(now-o.at)+p.inc*1000);o.tm?.push(Math.round(o.c[i]/100));o.at=now;o.due=0;o.flag=0}
  if(p.d)o.at=now;const m=push(g,u);g.last=m.san;o.mv=g.mv.slice();x.save();
  if(!on(g)){redraw();return}if(o.ev)badge();
  x.sync(m);x.last(m);x.snd.move(m,{left:p.t?o.c[ix(m.color)]/1000+p.inc*10:Infinity,f:theirs?touch(g.who?.habit('pace'),quick):undefined});turn(g)}
 function move(u){const g=x.G();if(!g.on)return;if(out(rec(g.oid)))return timeout(g);g.on=false;after(g,u,Date.now())}
 function over(g){const c=g.ch;if(c.isCheckmate())return end(g,c.turn()===g.me0?0:1,'Checkmate');end(g,.5,c.isStalemate()?'Stalemate':c.isThreefoldRepetition()?'The same position came three times':c.isInsufficientMaterial()?'Too few pieces left to win':'Fifty quiet moves')}
 function end(g,s,why){if(g.done)return;g.on=false;g.done=true;x.stop();delete jobs[g.oid];const S=x.S(),p=SPEEDS[g.sp],old=level(p.k),n=p.k!=='no'?S.gs[p.k]?.n||0:S.gn,o=rec(g.oid);
  const luck=s-1/(1+10**((g.elo-old)/400)),now=Math.round(lim(old+(n<10?48:24)*luck,400,2900)),t=Date.now();played(S,g.seed,s,t,p.k,now-old);S.rh[p.k]=[...(S.rh[p.k]||[[t-1,old]]),[t,now]].slice(-5000);if(p.k!=='no')S.gs[p.k]={r:now,n:n+1};else{S.gr=now;S.gn++}
  const was=metal(S.gp[p.k]);S.gp[p.k]=Math.max(S.gp[p.k]||0,now);const got=metal(S.gp[p.k]);if(got>was)x.gear(`Your piece now has a ${nameOf(p.k,got)}`.replace(/a (\w+ armour)/,'$1')+`, for your ${{bullet:'Bullet',blitz:'Blitz',rapid:'Rapid',no:'Daily and No clock'}[p.k]} games.`);
  if(p.t){const c=clock(o);paint(g,c);o.tm?.push(Math.max(0,Math.round((turnOf(o)===o.side?c.me:c.op)/100)))}else x.slot();S.games=S.games.filter(q=>q!==o);
  if(g.mv.length)S.pg=[...S.pg.filter(q=>q.id!==g.oid),{id:g.oid,t,sp:g.sp,mv:g.mv.join(' '),side:g.me0,elo:g.elo,who:g.seed,by:g.by,s,d:now-old,why,n:g.name||'',...(o.pl&&{pl:o.pl}),...(o.tm&&{tm:o.tm}),...(o.od&&{od:o.od}),...(g.mv.length>=SHORT&&{fx:null})}].slice(-200); // for the diary
  s===1?S.gw++:s?S.gd++:S.gl++;
  const f=g.name&&fam(g.name);if(f)S.gk[f]=(S.gk[f]||0)+1;const xp=g.mv.length<SHORT&&!s?0:s===1?40:s?20:8;x.tick();s===1?x.snd.up():s?x.snd.good():x.snd.fall();
  const f1=foe(o),[title,text]=ending({s,why,name:f1?.name||'Stockfish',above:g.elo-old,n:g.mv.length,now,best:S.gp[p.k],last:S.pg.slice(-5).map(q=>q.s)});
  const c=count(o,s,f1?.name),flag=won(o,s);
  x.say(title,`${c?`${why}. ${c.say}`.trim():flag||text} Rating ${now} (${now>=old?'+':''}${now-old})${s&&xp?`, +${xp} XP`:''}.`);
  const main=g.mv.slice(),tm=times({...o,mv:main.join(' ')}),go=()=>pick(g.sp,null,o.gap,o.pl),hal=c&&[c.over?'Result':'Next',()=>c.over?hall(o.pl,c.ev):at(o.pl)[0]?open(at(o.pl)[0]):hall(o.pl)],next=hal||(f1?again(o):['Play again',go]),bye=hal?[['Map',()=>x.show('openings')],[...hal,1]]:[...(f1?[['New opponent',go]]:[]),[f1?'Rematch':'Play again',f1?()=>rematch(o,t=>{turned(next,o);x.say(`${f1.name} says no`,`“${t}”`);const b=$('act').lastChild;b.disabled=true;b.textContent='No rematch'}):go,1]];x.acts(['Explore',()=>x.analyse({main,at:0,me:g.me0,hunt:true,next,times:tm,tree:playedTree(main,g.me0)})],...bye);
  // once Stockfish has looked through the game. The other buttons stay: Rematch may have been turned down meanwhile
  g.found=r=>{const n=r.fx.length,b=$('act').firstChild;if(n){b.classList.add('fx');b.innerHTML=`Fix ${n} <small>mistake${n>1?'s':''}</small>`;b.onclick=()=>x.fix(steps(r),bye,next)}else if(!$('act').lastChild.disabled)$('s2').textContent+=' No big mistakes!'};
  x.gain(xp);if(s===1)x.confetti();x.save();badge();study()}
 // ---- Fix game mistakes. fx of a finished game in S.pg: null until Stockfish has looked through it, then the biggest mistakes that aren't fixed yet, as the number of moves played before each. Games from before 9.16 and very short ones have none
 const steps=o=>(o.fx||[]).map(i=>({o,i,who:foe(o)?.name||'Stockfish',times:times(o)})),waiting=()=>x.S().pg.flatMap(o=>o.fx||[]).length;
 // from a repair shop: the newest game first
 function fixes(){const done=['Done',()=>x.show('openings'),1],l=x.S().pg.slice().reverse().flatMap(steps);if(l.length)x.fix(l,[done],done)}
 // while the end of a game or a main page is open. What was cut short goes on the next time
 let busy=false,dead=false;const calm=()=>!document.hidden&&(x.view()!=='play'||!!x.G()?.vs&&x.G().done);
 async function study(){if(busy||dead)return;busy=true;try{for(let o;calm()&&(o=x.S().pg.findLast(o=>o.fx===null));){const l=[],a={fen:new Chess().fen(),main:o.mv.split(' '),me:o.side,seen:new Map(),miss:new Map()},r=await hunt(a,calm,(i,cost)=>{if(a.miss.get(i)&&cost>=10)l.push([cost,i-1])}); // a missed checkmate that still wins costs nothing: the move would count as right
   dead=r===null;if(!r)break;const q=x.S().pg.find(g=>g.id===o.id);if(!q)continue;q.fx=worst(l);x.save();const g=x.G();if(g?.oid===o.id)g.found?.(q)}}finally{busy=false}}
 document.addEventListener('visibilitychange',study);
 // ---- people you met: rematches and friends (friends.js)
 const today=()=>new Date().toDateString(),AS={bullet:'b1',blitz:'b3',rapid:'r10',no:'no'},pal=k=>{const S=x.S(),by=root(S,{who:+k});return foe({who:+k,elo:lives(S,{who:+k}).now[by[3]],by,sp:AS[by[3]]})},shut=()=>{for(const i of['frd','bot','pg'])if($(i).open)$(i).close()};
 // o: a finished game. no: gets the excuse if they don't want to
 function rematch(o,no){const S=x.S();if(!plays(S,o.who,today()))return no(excuse(S,o.who,today()));shut();pick(o.sp,{...o,side:other(o.side)},0,o.pl)}
 // the button in the explorer. After a no it is for somebody new
 const turned=(l,o)=>{l[0]='New opponent';l[1]=()=>pick(o.sp,null,o.gap,o.pl);$('xn').textContent=l[0]};
 function again(o){const l=['Rematch',()=>rematch(o,t=>{turned(l,o);x.toast(`${foe(o).name}: “${t}”`)})];return l}
 const against=who=>{const r=score(x.S(),who),w=['win','draw','loss'].map((t,i)=>r[i]&&`${r[i]} ${t}${r[i]>1?t==='loss'?'es':'s':''}`).filter(Boolean).join(', ');return w?`You against them: ${w}`:''};
 // the page about somebody. o: a game with them, live: it is still going on
 let seen,going,favs={};
 // it is the last thing on the page and comes when it is ready. The answer is kept, because the page is drawn again after a tap
 async function openings(o,b,el){const k=[o.who,b.elo].join();if(favs.k!==k){await load();if(!B||!H)return;favs={k,h:await favourites(b,c=>counted(c,b.elo),B)}}el.innerHTML=favs.h}
 function page(o,live,say=''){const S=x.S(),f=friend(S,o.who),l=lives(S,o),k=SPEEDS[o.sp].k,b=foe({...o,elo:l.now[k],by:root(S,o)}),w=against(o.who),mine={};for(const[t,k]of games(S,o.who))(mine[k]??=[]).push(t);seen=o;going=live;
  $('abt').innerHTML=about(b,x,`${w?`<p class="soft">${w}</p>`:''}<p class="tie"><button class="pill" data-do="${f?'leave':'ask'}">${f?'✓ Friends':'Ask to be friends'}</button>${live?'':`<button class="big" data-do="${f?'play':'again'}">${f?'Play':'Rematch'}</button>`}</p><p class="no" role="status">${say}</p>`,l);
  graph($('abt').querySelector('.rg'),{lines:l.line,mine,k,utc:1});openings(o,b,$('abt').querySelector('.fav'));
  if(!$('bot').open){$('bot').showModal();$('bot').focus();$('bot').scrollTop=0}}
 $('abt').onclick=e=>{const b=e.target.closest('[data-do]'),o=seen,S=x.S(),n=b&&foe(o).name,no=(t,l)=>{b.disabled=true;b.textContent=l;$('abt').querySelector('.no').textContent=t};if(!b)return;
  ({ask(){if(!likes(S,o.who))return no(`${n}: “${shy(S,o.who)}”`,'Not yet');befriend(S,o);x.save();x.snd.good();page(o,going,`${n} is your friend now. You find them at ${spotName('random')}, on ${REGIONS.at(-1).name}.`)},
   leave(){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to remove';return}leave(S,o.who);x.save();page(o,going)},
   again(){rematch(o,t=>no(`${n}: “${t}”`,'No rematch'))},play(){invite(o.who)}})[b.dataset.do]()};
 $('bot').onclose=()=>{if($('pg').open&&$('gsp')&&there)hall(there)}; // a friend more or less. Not when all speeds have opened since
 // a friend and the speeds. You take the other colour than last time
 function invite(who,keep=$('pg').open){if(!keep)there='';const S=x.S(),b=pal(who),l=last(S,who),o={who,...(l&&{side:other(l.side)})},now=lives(S,o).now;
  $('frd').innerHTML=`<div class="in"><i>${look(b,x)}</i><h2>${b.full}</h2><p class="soft">${against(who)}<br>Their rating at each speed:</p><div id="fsp">${speeds(k=>now[k])}</div><button data-about>About ${b.name} ›</button></div>`;
  $('frd').onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d){if(e.target===$('frd'))$('frd').close();return}if('about'in d){$('frd').close();page({sp:AS[root(S,o)[3]],side:'b',...l,who})}else{shut();d.sp?pick(d.sp,o,0,there):more(o)}};$('frd').showModal();$('frd').focus()}
 $('bclose').onclick=()=>$('bot').close();
 $('pg').onclick=e=>{const d=e.target.closest('button')?.dataset,m=mate,q=seat;if(!d){if(e.target===$('pg'))$('pg').close();return}
  if(d.sp){$('pg').close();q&&!m?begin(q,d.sp):pick(d.sp,m,gap(there),there)}else if('go'in d){$('pg').close();round(there)}else if('again'in d)hall(there,undefined);else if('leave'in d){if(!d.sure){e.target.dataset.sure=1;e.target.textContent='Tap again to leave';return}delete x.S().ev[there];x.save();$('pg').close();redraw()}else if(d.id){$('pg').close();open(rec(+d.id))}else if(d.fr)invite(+d.fr);else if('more'in d)more();else if('other'in d){q.e=draw(q.e);q.id=Math.random()*2**32>>>0;hall(there)}else if(m){$('pg').close();invite(m.who,true)}else hall(there)};
 $('ntm').onclick=()=>x.S().games.length>1?bubble(list(shown='')):open(x.S().games[0]);
 $('rows').addEventListener('click',e=>{const o=rec(+e.target.closest('button')?.dataset.id);if(o)open(o)});
 // what a place waits for, short
 const sign=i=>at(i)[0]?tells(at(i)[0]).replace(/^./,c=>c.toUpperCase()):event(i)?stand(event(i)).step:'';
 return{sits,meet:i=>!RIVAL[i]&&at(i).length>1?bubble(list(shown=i)):!RIVAL[i]&&at(i)[0]?open(at(i)[0]):hall(i),sign,study,fixes,waiting,cards:()=>x.S().games.length?`<h3 class="yg">Your games</h3>${cards(x.S().games)}`:'',badge:()=>{was=states();badge();if(timed().length){load();fish.start();run()}},level,again,left:g=>{const o=g.tc&&!g.done&&rec(g.oid);if(!o)return;const c=clock(o);return Math.max(0,Math.min(c.me,c.op))/1000},page:async o=>{await load();page(o)},weights:async k=>{await load();return W[k]||W.no}}}
