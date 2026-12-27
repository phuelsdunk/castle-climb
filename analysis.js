// The explorer: one board for puzzles, openings and games. Step back and forward, try any move for either side, see Stockfish's rating
// and get every move explained. Below the board it lists moves to try, each with its reason. From the starting position these include the book moves with their names.
import {Chess} from './chess.js';
import * as fish from './fish.js';
import {play,explain,spoken} from './explain.js';
const cap=s=>s[0].toUpperCase()+s.slice(1),GOLD='#ffce4a',START=new Chess().fen(),esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const score=(cp,mate)=>mate?`Mate in ${Math.abs(mate)}`:(cp>0?'+':cp<0?'−':'')+(Math.abs(cp)/100).toFixed(1);
export function analysis(x){ // x: what app.js lends
 const{$}=x;let A=null,B=null;const live=a=>a===A&&x.G()?.an===a;
 // o: {fen, main: moves, at: where to start, me: 'w' or 'b', tries: [{i,u}], next: [label, action], home, seen: positions already searched, [[fen, result]]}
 function open(o){const fen=o.fen||START,g=new Chess(fen),main=[];for(const u of o.main){try{play(g,u);main.push(u)}catch{try{play(g,u+'q');main.push(u+'q')}catch{break}}}
  const a=A={...o,fen,tries:o.tries||[],main,line:main.slice(),i:0,seen:new Map((o.seen||[]).map(([f,r])=>[f,Promise.resolve(r)])),side:o.me,book:fen===START,tips:new Map()};fish.start();board();go(Math.min(o.at??0,main.length));
  if(a.book&&!B)import('./book.js').then(b=>{B=b;if(live(a))rows()},()=>{})}
 function board(){const a=A;x.begin(new Chess(a.fen),a.side,{an:a,home:a.home});$('pt').textContent='Explorer';$('hud').hidden=false;$('hs').textContent='White';$('hm').textContent='Black';$('ht').style.width='50%';$('pr').textContent='';
  x.acts(['‹',()=>go(a.i-1)],['›',()=>go(a.i+1)],['Best move',best],...(a.next?[[a.next[0],a.next[1],1]]:[]));const b=$('act').children;b[0].setAttribute('aria-label','Back one move');b[1].setAttribute('aria-label','Forward one move')}
 function go(i){const a=A,g=x.G();if(!live(a)||i<0||i>a.line.length)return;const one=i===a.i+1;a.i=i;
  const ch=new Chess(a.fen);let m=null,before=a.fen;for(const u of a.line.slice(0,i)){before=ch.fen();m=play(ch,u)}
  g.ch=ch;g.side=ch.turn();g.on=!ch.isGameOver();x.select(null);x.sync(one?m:null);if(m){x.last(m);if(one)x.snd.move()}else{x.clr('last','chk','hint','good','bad');x.draw([])}
  const b=$('act').children;b[0].disabled=!i;b[1].disabled=i===a.line.length;b[2].disabled=!g.on;rows();think(a,m,before)}
 const same=a=>a.line.join()===a.main.join();
 // where this line is in the opening book: id is -1 once it has left it, name is the last name it had
 function place(a){if(!a.book||!B)return null;let id=0,name='';for(const u of a.line.slice(0,a.i)){const e=id<0?null:B.kids(id).find(e=>e.m===u);id=e?e.to:-1;if(id>=0)name=B.nameOf(id)||name}return{id,name}}
 function rows(){const a=A,ch=new Chess(a.fen);let n=+a.fen.split(' ')[5],w=ch.turn()==='w';
  const chips=a.line.map((u,i)=>{const no=w?n+'. ':i?'':n+'… ',s=play(ch,u).san;if(!w)n++;w=!w;return`<button class="chip" data-i="${i+1}"${i+1===a.i?' aria-current="step"':''}>${no}${s}</button>`}).join('');
  const tried=a.tries.map((t,k)=>{const c=new Chess(a.fen);a.main.slice(0,t.i).forEach(u=>play(c,u));return`<button class="chip try" data-t="${k}">${play(c,t.u).san}</button>`}).join('');
  const p=place(a),now=x.G().ch,fen=now.fen(),tip=a.tips.get(fen)||{},l=p&&p.id>=0?B.kids(p.id):[],sum=l.reduce((s,e)=>s+e.n,0)||1,white=now.turn()==='w'?1:-1,top=tip.all?.[0];
  // one move to try. t: its search result, or for a book move the rating kept in the book until the search is done
  const line=(u,t,name,side,mark)=>{const c=new Chess(fen),m=play(c,u),e=explain(Chess,fen,u,best2(tip,t),after(t),{mine:m.color===a.me,past:a.line.slice(0,a.i),seed:u.charCodeAt(0)+u.charCodeAt(3)}),bad=!/^(Best|Good|Checkmate)/.test(e.verdict);
   return`<button class="omv" data-b="${u}"><b>${m.san}</b><span>${esc(name||cap(spoken(m)))}${mark?' <i>Stockfish\'s pick</i>':''}</span><span class="soft">${side}</span><span class="soft why">${bad?`<u>${e.verdict}.</u> `:''}${esc(e.text||(tip.all?'A playable move.':'Looking…'))}</span></button>`};
  const bk=l.slice(0,6).map(e=>{const cp=white*B.evalOf(e.to),t=tip.book?.find(t=>t.u.startsWith(e.m))||{cp,mate:0,pv:[e.m]};return line(e.m,t,B.nameOf(e.to),`${e.n/sum<.01?'rare':Math.round(100*e.n/sum)+'%'}, ${score(white*t.cp,t.mate)}`,top?.u===e.m)}).join('');
  const lone=!bk&&tip.all?.length>1&&fish.chance(top.cp)-fish.chance(tip.all[1].cp)>=8;
  const inBook=new Set(l.slice(0,6).map(e=>e.m)),sf=(tip.all||[]).filter((t,i)=>!inBook.has(t.u)&&(!i||fish.chance(top.cp)-fish.chance(t.cp)<8)).map(t=>line(t.u,t,'',score(white*t.cp,t.mate))).join('');
  const book=now.isGameOver()?'':(p?`<h3>${esc(p.name||'Opening book')}</h3>${bk||'<p class="soft">This position isn\'t in the opening book.</p>'}${p.name&&x.climb?'<div class="chips"><button class="chip" data-x="climb">Climb this opening</button></div>':''}`:'')+(sf?`<h3>${bk?'Stockfish also suggests':'Stockfish suggests'}</h3>${sf}${lone?'<p class="soft">Every other move is clearly worse.</p>':''}`:tip.all||tip.none?'':'<p class="soft">Stockfish is looking for good moves…</p>');
  $('orows').innerHTML=`<div class="chips"><button class="chip" data-i="0"${a.i?'':' aria-current="step"'}>Start</button>${chips}</div>${tried?`<div class="chips"><span class="soft">You tried</span>${tried}</div>`:''}<div class="chips">${same(a)||!a.main.length?'':'<button class="chip" data-x="main">Back to the game</button>'}<button class="chip" data-x="flip">Turn the board</button></div>${book}`}
 // a result for a move, turned into the position after it, as the other side sees it
 const after=t=>({cp:-t.cp,mate:t.mate>0?1-t.mate:-t.mate,pv:t.pv.slice(1)}),best2=(tip,t)=>{const l=[...(tip.all||[]),...(tip.book||[])];return l.length?l.reduce((a,b)=>b.cp>a.cp?b:a):{cp:t.cp,mate:0,pv:[]}};
 const over=fen=>{const c=new Chess(fen);return c.isGameOver()?{cp:c.isCheckmate()?-3000:0,mate:0,pv:[],over:true,won:c.isCheckmate()}:null};
 const look=(a,fen)=>{if(!a.seen.has(fen)){const o=over(fen);a.seen.set(fen,o?Promise.resolve(o):fish.sure(fen,900))}return a.seen.get(fen)};
 async function think(a,m,before){const t=a.t=(a.t||0)+1,ok=()=>live(a)&&a.t===t,fen=x.G().ch.fen(),i=a.i;if(a.deep){a.deep=false;fish.halt()}
  x.say(m?cap(spoken(m)):'Where it starts',m?'Looking…':'Tap a move below, or move any piece.');
  await new Promise(r=>setTimeout(r,150));if(!ok())return; // no search for positions that are only passed by
  const r0=m&&await look(a,before);if(!ok())return;const r=await look(a,fen);if(!ok())return;
  if(!r||m&&!r0){a.seen.delete(fen);a.seen.delete(before);a.tips.set(fen,{none:true});rows();if(m)x.say(cap(spoken(m)),'Stockfish can\'t run in this view, so there\'s no explanation.');return}
  tell(a,m,before,i,r0,r);
  if(r.over)return;
  // the moves to try from here: Stockfish's best three, and the book moves
  if(!a.tips.has(fen)){a.deep=true;const all=await fish.many(fen,3,900);if(!ok())return;const p=place(a),l=p&&p.id>=0?B.kids(p.id).slice(0,6).map(e=>e.m):[],book=l.length?await fish.many(fen,l.length,900,l):null;if(!ok())return;a.deep=false;a.tips.set(fen,all?{all,book}:{none:true});rows()}
  // then look longer, and say it again if the longer look knows better
  if(r.over||r.depth>=22)return;a.deep=true;const d=await fish.ask(fen,4000,undefined,24);if(ok())a.deep=false;if(!d||d.depth<=(r.depth||0))return;a.seen.set(fen,Promise.resolve(d));if(ok())tell(a,m,before,i,r0,d)}
 function tell(a,m,before,i,r0,r){const turn=x.G().side,cp=turn==='w'?r.cp:-r.cp;$('ht').style.width=fish.chance(cp)+'%';$('pr').textContent=r.won?'':r.over?'Draw':score(cp,r.mate);$('pr').title=r.depth?`Stockfish, ${r.depth} moves deep`:'';
  x.draw(r.pv[0]?[[r.pv[0],GOLD]]:[]);if(!m)return;
  const e=explain(Chess,before,a.line[i-1],r0,r.over?null:r,{mine:m.color===a.me,past:a.line.slice(0,i-1),seed:i+a.fen.length}),good=/^(Best|Good|Checkmate)/.test(e.verdict);
  x.say(`${cap(spoken(m))}: ${e.verdict.toLowerCase()}`,[e.text,e.better].filter(Boolean).join(' '),good||m.color!==a.me?1:'sad')}
 function move(u){const a=A;if(a.line[a.i]!==u)a.line=[...a.line.slice(0,a.i),u];go(a.i+1)}
 async function best(){const a=A,i=a.i,r=await look(a,x.G().ch.fen());if(live(a)&&a.i===i&&r?.pv[0])move(r.pv[0])}
 $('orows').addEventListener('click',e=>{const b=e.target.closest('.chip,.omv'),a=A;if(!b||!live(a))return;const d=b.dataset;
  if(d.i)go(+d.i);else if(d.b){scrollTo(0,0);move(d.b)}else if(d.t){const t=a.tries[d.t];a.line=[...a.main.slice(0,t.i),t.u];go(t.i+1)}
  else if(d.x==='climb')x.climb(place(a).name);else if(d.x==='main'){a.line=a.main.slice();go(Math.min(a.i,a.line.length))}else{const i=a.i;a.side=a.side==='w'?'b':'w';board();a.i=i;go(i)}});
 addEventListener('keydown',e=>{if(!live(A)||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft')go(A.i-1);else if(e.key==='ArrowRight')go(A.i+1);else return;e.preventDefault()});
 return{open,move}}
