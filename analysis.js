// The explorer: one board for puzzles, openings and games. Step back and forward, try any move for either side, see Stockfish's rating
// and get every move explained. Below the board is a row of next moves to compare: the book moves with their names when the game began at the start,
// then whatever else Stockfish finds good. Tapping one selects it, tapping it again plays it; tapping its line plays the line out.
import {Chess} from './chess.js';
import * as fish from './fish.js';
import {library} from './pack.js';
import {esc,cap,other,play,explain,spoken,skipped,answered} from './explain.js';
const GOOD=/^(Best|Good|Checkmate)/,MISS=/^(Blunder|Mistake|Missed)/,GOLD='#e8be62',CARD='#f7f1e1',START=new Chess().fen();
const score=(cp,mate)=>(cp<0?'−':cp>0&&!mate?'+':'')+(mate?`M${Math.abs(mate)}`:(Math.abs(cp)/100).toFixed(1)); // seen by White, a mate too: −M2 is Black's
// A tree of marked moves for the explorer. lines: [{path: moves, tag: i => [rank, colour, text, words] for move i}]. Where lines share a move, the highest rank wins.
// colour: the edge of the card and of the arrow, which is filled like the card, a name from TONE or any colour. '' is no edge, and no arrow unless it is selected. text: stands on the card, '' for none. words: what a screen reader says when there is no text.
// Whoever opens the explorer decides what they mean. Colour alone for what is seen often, a text for what needs explaining.
// The explorer always shows the marked moves of a position, the highest rank first; rank 0 comes after the other good moves.
// note on a move (a castle piece has it) is a function that gives a sentence for the selected move.
export const treeOf=lines=>{const root={m:{}};for(const{path,tag}of lines){let n=root;path.forEach((u,i)=>{n=n.m[u]||={m:{}};const t=tag(i);if(t&&(!n.tag||t[0]>n.tag[0]))n.tag=t})}return root};
// a finished game as a tree: every move that was played
export const playedTree=(main,me)=>treeOf([{path:main,tag:i=>[1,'',(i%2?'b':'w')===me?'You played':'They played']}]);
const TONE={open:'#c98a3c',ok:'#6f8f45',lost:'#b0412a',new:'#4f7ea6'},tone=t=>t&&(TONE[t[1]]||t[1]);
// ---- the player's own mistakes in a finished game, for the explorer and for Fix game mistakes (versus.js)
const own=(a,i)=>i>0&&i<=a.main.length&&(a.fen.split(' ')[1]==='w')===(i%2>0)===(a.me==='w');
const over=c=>c.isGameOver()?{cp:c.isCheckmate()?-3000:0,mate:0,pv:[],over:true,won:c.isCheckmate()}:null; // c: with its moves, or a position that came three times is missed
const look=(a,fen)=>{if(!a.seen.has(fen)){const o=over(new Chess(fen));a.seen.set(fen,o?Promise.resolve(o):fish.sure(fen,900))}return a.seen.get(fen)};
let kept={}; // the quick looks at the last game, so that going from the end of a game to the explorer or back doesn't start again
// a quick look at the whole game, from where it was opened. What looks wrong gets the same look as on screen, so both always agree
// a: {fen, main, me, at, seen, miss}. a.miss is filled in, and found(i, what it cost) is called for every move. true: finished, false: ok() stopped it, null: Stockfish can't run
export async function hunt(a,ok,found){const ch=new Chess(a.fen),fens=[ch.fen()],end=i=>over(i<a.main.length?new Chess(fens[i]):ch),s=Math.min(a.at??0,a.main.length),l=[],key=a.fen+a.main;for(const u of a.main){play(ch,u);fens.push(ch.fen())}
 if(kept.key!==key)kept={key,quick:new Map()};const{quick}=kept;
 const see=async i=>{if(!quick.has(i)){let r=end(i);for(let n=0;!r&&n<3&&ok();n++){const q=await fish.ask(fens[i],350,undefined,14);if(!q)return null;if(q.depth>=9||q.mate||n>1)r=q}if(r)quick.set(i,r)}return quick.get(i)}; // a look that was cut short is done again
 const judge=(i,p,q)=>explain(Chess,fens[i-1],a.main[i-1],p,q.over?null:q,{past:a.main.slice(0,i-1)}).verdict;
 for(let i=s+1;i<fens.length;i++)l.push(i);for(let i=s;i>0;i--)l.push(i);
 for(const i of l){if(!own(a,i)||a.miss.has(i))continue;if(!ok())return false;let p=await see(i-1),q=p&&await see(i);if(!ok())return false;if(!q)return null;
  let v=judge(i,p,q);if(!GOOD.test(v)){const p2=await look(a,fens[i-1]),q2=p2&&(end(i)||await look(a,fens[i]));if(!ok())return false;if(q2){p=p2;q=q2;v=judge(i,p,q)}}
  if(!a.miss.has(i))a.miss.set(i,MISS.test(v));found(i,fish.chance(p.cp)-fish.chance(-q.cp))}
 return true}
export function analysis(x){ // x: what app.js lends
 const{$}=x;let A=null,B=null;const live=a=>a===A&&x.G()?.an===a;
 // o: {fen, main: moves, at: where to start, me: 'w' or 'b', tree: marked moves (treeOf), next: [label, action], back: what the main line is called, seen: positions already searched, [[fen, result]], hunt: look for the player's mistakes, to jump to, tries: or the wrong moves tried in a puzzle, [{i: after how many moves, u}], times: for every position of the game [White's clock, Black's clock, how long the move took]}
 function open(o){const fen=o.fen||START,g=new Chess(fen),main=[];for(const u of o.main){try{play(g,u);main.push(u)}catch{try{play(g,u+'q');main.push(u+'q')}catch{break}}}
  const a=A={...o,fen,main,line:main.slice(),i:0,thr:new Map(),good:new Map(),nxt:new Map(),seen:new Map((o.seen||[]).map(([f,r])=>[f,Promise.resolve(r)])),side:o.me,book:fen===START,tips:new Map(),miss:new Map()};fish.start();if(a.tries)a.tries=[...a.tries].sort((p,q)=>p.i-q.i).map(t=>[...main.slice(0,t.i),t.u]);$('xh').classList.toggle('hunt',!!(a.hunt||a.tries));board();go(Math.min(o.at??0,main.length));if(a.hunt)a.busy=hunt(a,()=>live(a),()=>spots(a)).then(r=>{if(r===null){a.hunt=false;$('xh').classList.remove('hunt')}});
  if(a.book&&!B)library().then(l=>{B=l.book;if(live(a))rows()},()=>{})}
 function board(){const a=A;x.begin(new Chess(a.fen),a.side,{an:a},{onMove:move,...(a.times?{slot:'clock'}:{taken:'joined'})}); // two clocks need a line for each player
  $('pt').textContent='Explorer';$('hud').hidden=false;$('ht').style.width='50%';$('pr').textContent='';$('xl').innerHTML='';$('xw').innerHTML='';
  $('xn').hidden=!a.next;if(a.next)$('xn').textContent=a.next[0]}
 function go(i,film){const a=A,g=x.G();if(!live(a)||i<0||i>a.line.length)return;if(!film)a.film=0;const one=i===a.i+1;a.i=i;
  if(i===a.line.length&&a.line.every((u,k)=>u===a.main[k]))a.line=a.main.slice(); // back on the game after trying something else: the rest of it can be played again
  const ch=new Chess(a.fen);let m=null,before=a.fen;a.fens=[];for(const u of a.line.slice(0,i)){before=ch.fen();m=play(ch,u);a.fens.push(ch.fen())}
  g.ch=ch;g.side=ch.turn();g.on=!ch.isGameOver();x.select(null);x.sync(one?m:null,ch);times(a);if(m){x.last(m);if(one)x.snd.move(m)}else{x.clr('last','chk','hint','good','bad');x.draw([])}
  $('xb').disabled=!i;$('xf').disabled=i===a.line.length;spots(a);a.pick=null;a.quiet=!!film;rows();think(a,m,before)}
 // the clocks next to the captured pieces, as long as the line is the game
 function times(a){const t=a.line.slice(0,a.i).join()===a.main.slice(0,a.i).join()&&a.times?.[a.i],i=a.side==='w'?0:1;a.took=t?t[2]:'';x.slot(t?{you:t[i],them:t[1-i],active:x.G().side===a.side?'you':'them'}:{})}
 const same=a=>a.line.join()===a.main.join();
 // ---- jumping between the player's own mistakes. a.miss: for each of their moves (counted from 1) whether it was one, once that is known
 // the next mistake in one direction, or 0. Nothing is skipped: it waits for moves that are not checked yet. After trying other moves it counts from where the game was left
 function spot(a,d){let c=0;while(c<a.i&&a.line[c]===a.main[c])c++;for(let i=d<0&&c<a.i?c:c+d;i>0&&i<=a.main.length;i+=d)if(own(a,i)){if(!a.miss.has(i))return 0;if(a.miss.get(i))return i}return 0}
 // in a puzzle: the next line that ends in a wrong try
 function wrong(a,d){const l=a.line.slice(0,a.i),k=a.tries.findIndex(t=>t.every((u,i)=>l[i]===u));if(k>=0)return a.tries[k+d];let c=0;while(c<l.length&&l[c]===a.main[c])c++;return d>0?a.tries.find(t=>t.length>c):a.tries.findLast(t=>t.length<=c)}
 function spots(a){if(a.hunt||a.tries)for(const[id,d]of[['xpm',-1],['xnm',1]])$(id).disabled=!(a.tries?wrong(a,d):spot(a,d))}
 function jump(a,d){if(a.tries){const t=wrong(a,d);if(t){a.line=t.slice();go(t.length)}return}const i=spot(a,d);if(!i)return;a.line=a.main.slice();go(i)}
 // where this line is in the opening book: id is -1 outside it, until a board comes up that it knows. name is the last name it had
 function place(a){if(!a.book||!B)return null;let id=0,name='';a.line.slice(0,a.i).forEach((u,i)=>{const e=B.kids(id).find(e=>e.m===u.slice(0,4));id=e?e.to:B.find(a.fens[i]);if(id>=0)name=B.nameOf(id)||name});return{id,name}}
 // the marked moves here, while the line is in the tree. The book writes a promotion without its piece
 const child=(n,u)=>n.m[u]||n.m[u.slice(0,4)],marks=a=>{let n=a.tree;for(const u of a.line.slice(0,a.i))n=n&&child(n,u);return n||{m:{}}};
 const full=(g,u)=>u.length<5&&g.moves({square:u.slice(0,2),verbose:true}).some(m=>m.to===u.slice(2,4)&&m.promotion)?u+'q':u;
 const booked=(p,n)=>p&&p.id>=0?B.kids(p.id).filter((e,i)=>i<6||n.m[e.m]).map(e=>({...e,m:full(x.G().ch,e.m)})):[];
 // what a name adds to the name the position already has
 const brief=(n,now)=>{const f=now.split(': ')[0];if(now&&(n.startsWith(now+': ')||n.startsWith(now+', ')))n=n.slice(now.length+2);else if(n.startsWith(f+': '))n=n.slice(f.length+2);return n.replace(/(.) (Defense|Opening|Game)$/,'$1')};
 // the moves to choose from: book moves, other good moves, and what you tried here in the puzzle. {u, t: its search result, name, n: share of games, tag}
 function choices(a){const p=place(a),now=x.G().ch,fen=now.fen(),tip=a.tips.get(fen)||{},s=now.turn()==='w'?1:-1,l=p&&p.id>=0?B.kids(p.id):[],sum=l.reduce((q,e)=>q+e.n,0)||1,top=tip.all?.[0],o=[];
  const mk=marks(a);for(const e of booked(p,mk)){const t=tip.book?.find(t=>t.u===e.m);o.push({u:e.m,t:t||{cp:s*B.evalOf(e.to),mate:0,pv:[e.m]},name:B.nameOf(e.to),n:e.n/sum})}
  for(const t of tip.all||[])if(!o.some(c=>c.u===t.u)&&(t===top||fish.chance(top.cp)-fish.chance(t.cp)<8))o.push({u:t.u,t});
  // marked moves never wait for Stockfish: until it has rated them they are shown without a rating (wait)
  const good=o.length;for(const k in mk.m)if(!o.some(c=>c.u===k||c.u.slice(0,4)===k)){const u=full(now,k),t=tip.tree?.[u];o.push({u,t:t||{cp:0,mate:0,pv:[u]},wait:!t})}
  for(const c of o){const n=child(mk,c.u);c.tag=n?.tag;c.note=n?.note}o.sort((a,b)=>(b.tag?.[0]||0)-(a.tag?.[0]||0));
  return{o,p,fen,tip,top,s,now,only:!l.length&&good===1&&tip.all?.length>1,legal:tip.all?.length===1&&now.moves().length===1}}
 const sans=(fen,pv)=>{const c=new Chess(fen),l=[];for(const u of pv){try{l.push(play(c,u).san)}catch{break}}return l},more=(l,n)=>l.slice(0,n).join(' ')+(l.length>n?' …':'');
 function rows(){const a=A,c=choices(a),{o,p,fen,tip,s,now}=c,at=p?.name||'';{const f=at.split(': ')[0],v=at.slice(f.length+2);$('pt').innerHTML=v?`${esc(f)}<small>${esc(v)}</small>`:esc(at||'Explorer')}
  const row=$('xl'),left=row.dataset.fen===fen?row.scrollLeft:0;row.dataset.fen=fen;
  if(now.isGameOver()||!o.length){row.innerHTML=`<span class="soft">${now.isCheckmate()?'Checkmate. The game is over.':now.isGameOver()?'A draw. The game is over.':tip.none?'No moves to show here. You can still move any piece.':'Looking for good moves…'}</span>`;$('xw').innerHTML=back(a);x.draw([]);return}
  const k=Math.max(0,o.findIndex(q=>q.u===a.pick)),sel=o[k];
  row.innerHTML=o.map((q,i)=>{const l=sans(fen,q.t.pv),same=!q.name||q.name===at,text=q.tag?.[2],e=tone(q.tag),sub=same?q.name&&!i&&!q.tag?'Main line':more(l.slice(1),4):brief(q.name,at);
   return`<button class="mv" data-u="${q.u}" aria-pressed="${i===k}"${e?` style="--e:${e}"`:''}><b>${sans(fen,[q.u])[0]}</b> <span>${q.wait?'':score(s*q.t.cp,q.t.mate)}</span>${sub?`<small${text?' class="nm"':''}>${esc(q.tag?sub.replace(/ Variation$/,''):sub)}</small>`:''}${text?`<small class="tx">${esc(text)}</small>`:q.tag?.[3]?`<span class="sr">${q.tag[3]}</span>`:''}</button>`}).join('')+(c.only&&o.length===1?'<span class="soft">The only good move</span>':c.legal?'<span class="soft">The only legal move</span>':'');row.scrollLeft=left;
  const g=new Chess(fen),m=play(g,sel.u),e=sel.wait?{verdict:'Good',text:tip.none?'The fortune teller can\'t be reached here, so there\'s no explanation.':'Looking…'}:explain(Chess,fen,sel.u,best2(tip,sel.t),after(sel.t),{mine:m.color===a.me,past:a.line.slice(0,a.i),seed:sel.u.charCodeAt(0)+sel.u.charCodeAt(3)}),bad=!GOOD.test(e.verdict),l=sans(fen,sel.t.pv);
  $('xw').innerHTML=`<div><b>${m.san}${sel.name?', '+esc(sel.name===at?at.split(': ').pop():brief(sel.name,at)):''}</b>${c.top?.u===sel.u?' <em>best</em>':bad?` <u>${e.verdict.toLowerCase()}</u>`:''}${sel.n?` <i>${sel.n<.01?'under 1':Math.round(100*sel.n)}% play it</i>`:''}${sel.note?`<p class="${sel.tag[1]} nt">${esc(sel.note())}</p>`:''}<p>${esc(e.text||(tip.all?'A playable move.':'Looking…'))}</p></div>${l.length>1?`<button id="xs">${sel.t.mate>0?'Forced line':'Best line'}: <q>${more(l,6)}</q></button>`:''}${back(a)}`;
  x.draw([...o.filter((q,i)=>q!==sel&&tone(q.tag)&&(i<7||q.tag[1]!=='new')).map(q=>[q.u,CARD,tone(q.tag)]),[sel.u,GOLD,tone(sel.tag)||GOLD]])}
 const back=a=>same(a)||!a.main.length?'':`<button id="xm">Back to the ${a.back||'game'}</button>`;
 // a result for a move, turned into the position after it, as the other side sees it
 const after=t=>({cp:-t.cp,mate:t.mate>0?1-t.mate:-t.mate,pv:t.pv.slice(1)}),best2=(tip,t)=>{const l=[...(tip.all||[]),...(tip.book||[])];return l.length?l.reduce((a,b)=>b.cp>a.cp?b:a):{cp:t.cp,mate:0,pv:[]}};
 async function think(a,m,before){const t=a.t=(a.t||0)+1,ok=()=>live(a)&&a.t===t,fen=x.G().ch.fen(),i=a.i;if(a.deep){a.deep=false;fish.halt()}
  note(m?cap(spoken(m)):'Where it starts','',m?a.quiet?'':'Looking…':'Pick a move below, or move any piece.');if(a.quiet)return;
  await new Promise(r=>setTimeout(r,150));if(!ok())return; // no search for positions that are only passed by
  const r0=m&&await look(a,before);if(!ok())return;const r=over(x.G().ch)||await look(a,fen);if(!ok())return;
  if(!r||m&&!r0){a.seen.delete(fen);a.seen.delete(before);a.tips.set(fen,{none:true});rows();if(m)note(cap(spoken(m)),'','The fortune teller can\'t be reached here, so there\'s no explanation.');return}
  // after your own mistake, or with nothing to say yet: a short look at the other good moves and at what the other side was threatening. Only then, so other moves don't wait
  const e=tell(a,m,before,i,r0,r),bad=e&&m.color===a.me&&!GOOD.test(e.verdict);
  if(bad&&!a.good.has(before)){const l=await fish.many(before,4,250);if(!ok())return;a.good.set(before,l);if(a.thr.has(before))tell(a,m,before,i,r0,r)}
  if((bad||e?.thin)&&!a.thr.has(before)){const s=skipped(Chess,before),t=s&&await fish.ask(s,250,undefined,12);if(!ok())return;a.thr.set(before,t);if(t||bad)tell(a,m,before,i,r0,r)}
  if(m&&!r.over&&!a.nxt.has(fen)&&tell(a,m,before,i,r0,r)?.plan){const s=answered(Chess,fen,r),t=s&&await fish.ask(s,250,undefined,12);if(!ok())return;a.nxt.set(fen,t&&{...t,to:r.pv[0]});if(t)tell(a,m,before,i,r0,r)}
  if(r.over)return;
  // the moves to try from here: Stockfish's best three, and the book moves
  if(!a.tips.get(fen)?.all||choices(a).o.some(c=>c.wait)){a.deep=true; // also when the position came up by other moves before, where nothing was marked
   const all=await fish.many(fen,5,1100);if(!ok())return;const p=place(a),mk=marks(a),l=booked(p,mk).map(e=>e.m),book=l.length?await fish.many(fen,l.length,900,l):null;if(!ok())return;const more=Object.keys(mk.m).map(u=>full(x.G().ch,u)).filter(u=>!l.includes(u)&&!all?.some(t=>t.u===u)),tree={};if(all&&more.length){const z=await fish.many(fen,more.length,700,more);if(!ok())return;for(const t of z||[])tree[t.u]=t}
   a.deep=false;a.tips.set(fen,all?{all,book,tree}:{none:true});rows()}
  // then look longer, and say it again if the longer look knows better. The search for mistakes goes first
  if(r.over||r.depth>=22)return;await a.busy;if(!ok())return;a.deep=true;const d=await fish.ask(fen,4000,undefined,24);if(ok())a.deep=false;if(!d||d.depth<=(r.depth||0))return;a.seen.set(fen,Promise.resolve(d));if(ok())tell(a,m,before,i,r0,d)}
 function note(b,v,t){$('xt').innerHTML=`<b${b.length>19?' class="lg"':''}>${esc(b)}</b>${v||A.took?` <u class="${GOOD.test(v)?'ok':''}">${v.toLowerCase()}${A.took?`<i>${v?' · ':''}${A.took}</i>`:''}</u>`:''}`;$('xe').textContent=t}
 function tell(a,m,before,i,r0,r){const cp=x.G().side==='w'?r.cp:-r.cp;$('ht').style.width=fish.chance(cp)+'%';$('hud').setAttribute('aria-label',r.over?'The game is over':`Rating ${score(cp,r.mate)}, plus is good for White`);if(!m)return;
  const e=explain(Chess,before,a.line[i-1],r0,r.over?null:r,{mine:m.color===a.me,past:a.line.slice(0,i-1),seed:i+a.fen.length,threat:a.thr.get(before),good:a.good.get(before),next:a.nxt.get(x.G().ch.fen())?.to===r.pv[0]?a.nxt.get(x.G().ch.fen()):null});note(cap(spoken(m)),e.verdict,[e.text,e.better].filter(Boolean).join(' '));
  if(a.hunt&&own(a,i)&&a.line.slice(0,i).join()===a.main.slice(0,i).join()){a.miss.set(i,MISS.test(e.verdict));spots(a)}
  return e} // what the screen says counts
 function move(u){const a=A;if(a.line[a.i]!==u)a.line=[...a.line.slice(0,a.i),u];go(a.i+1)}
 // play a line out on the board, one move at a time, until something else is tapped
 async function film(u,pv){const a=A,t=a.film=Math.random(),ln=sans(x.G().ch.fen(),pv).length,end=a.i+Math.min(6,ln);a.line=[...a.line.slice(0,a.i),...pv.slice(0,Math.min(6,ln))];
  while(live(a)&&a.film===t&&a.i<end){go(a.i+1,a.i+1<end);if(a.i<end){a.film=t;await new Promise(r=>setTimeout(r,900))}}}
 const on=(id,f)=>$(id).addEventListener('click',e=>{if(live(A))f(e,A)});
 on('xb',(e,a)=>go(a.i-1));on('xf',(e,a)=>go(a.i+1));on('xpm',(e,a)=>jump(a,-1));on('xnm',(e,a)=>jump(a,1));on('xn',(e,a)=>a.next[1]());
 on('xflip',(e,a)=>{a.side=other(a.side);const p=a.pick;x.flip();go(a.i);a.pick=p;rows()});
 on('xl',(e,a)=>{const b=e.target.closest('.mv');if(!b)return;if(b.getAttribute('aria-pressed')==='true')return move(b.dataset.u);a.pick=b.dataset.u;rows()});
 on('xw',(e,a)=>{const b=e.target.closest('button');if(!b)return;if(b.id==='xm'){let i=0;while(i<a.i&&a.line[i]===a.main[i])i++;a.line=a.main.slice();return go(i)}const o=choices(a).o,q=o.find(q=>q.u===a.pick)||o[0];film(q.u,q.t.pv)});
 addEventListener('keydown',e=>{if(!live(A)||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft')go(A.i-1);else if(e.key==='ArrowRight')go(A.i+1);else return;e.preventDefault()});
 return{open}}
