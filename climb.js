// The climbs: every place on the map (map.js) is an opening, and a block of a castle on Home, in any order. A piece is built after MIN good climbs as White and MIN as Black (pieces.js).
// A climb shows the moves to the piece's board, then you play on to the end of the book. A mistake ends it. A good move from outside the book is fine. Where the known moves end, Stockfish plays on for the other side until your opening is finished (settled() in pieces.js), for MORE of your moves at most. A line that ends on a named variation counts as it is.
import {Chess} from './chess.js';
import * as fish from './fish.js';
import {esc,cap,COLOR,spoken,play as put} from './explain.js';
import {weigh,LIMIT,NOBOOK} from './openings.js';
import {touch} from './sound.js';
import {MAT,where,picture} from './castle.js';
import {map,TRIES} from './map.js';
export const wait=ms=>new Promise(r=>setTimeout(r,ms)),short=n=>n.includes(': ')?n.split(': ')[1].split(', ').pop():n,num=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const other=c=>c==='w'?'b':'w';
export const fam=n=>n.split(': ')[0];
export const STEP=new Set(["King's Pawn Game","Queen's Pawn Game","King's Knight Opening",'Indian Defense',"King's Knight Opening: Normal Variation",'Indian Defense: Normal Variation']); // names that are only on the way to an opening
export const COST=8.5; // points of winning chance, about a pawn in an even game: from here a book move is a mistake. Your own moves have to be better (LIMIT)
const MORE=6; // some positions never settle
const ANY={key:'',name:'Just play',path:[],id:-1}; // a game from the first move that hasn't reached a block yet
export const climbs=(S,f)=>Object.keys(S.cc).reduce((a,k)=>a+(k.slice(2)===f?S.cc[k]:0),0); // good climbs in an opening, in all castles

export function castles(x){const{$}=x;let B=null,M=null;const live=g=>g===x.G();
 const book=async(S=x.S())=>{if(!M){const m=await import('./pieces.js');B=await import('./book.js');M=m}if(S.lv<7){M.settle(S);tally(S);x.save()}};
 // up: a castle that is finished
 function tally(S){let up=-1;while(S.own<8){M.raise(S,S.own);if(!M.whole(S,S.own))break;up=S.own++}return up}
 async function sync(S=x.S()){if(S.lv>6)return;if(!Object.keys(S.cc).length&&!Object.keys(S.ln).length){S.lv=7;return}try{await book(S);return true}catch{}}

 /* the map. pieces(): all pieces in the order of LIST. built: does it stand, by: good climbs as White and Black, found of names: its variations. tally(): two copies of a save together can have all climbs of a piece */
 const pieces=()=>{const S=x.S();tally(S);return MAT.flatMap((_,k)=>M.castleOf(S,k).l.map(p=>({...p,k,built:p.built||k<S.own,by:(S.gc[p.key]||[0,0]).map(n=>Math.min(n,M.MIN))})))};
 const at=i=>pieces()[i],MP=map(x,{pieces,climb:i=>climb(at(i).k,at(i).key)});
 function page(){if(M)return MP.page();book().then(()=>{if(!$('openings').hidden)page()},()=>x.toast(NOBOOK))}

 // the tree for it, with the moves of climb g on top if there is one. A position has one node, however you get there. tag: the status, note: a sentence with your side and how many variations are behind the move
 function chart(S,p,l,g){const lost=M.lost(S,p),{next,on}=M.atlas(p),N=new Map(),L=new Map(),got=new Set(),node=id=>N.get(id)||N.set(id,{m:{},did:{}}).get(id),name=id=>on.has(id)&&!STEP.has(B.nameOf(id))?B.nameOf(id):'';
  const fresh=(id,to)=>name(to)&&name(to)!==B.nameOf(id)||leads(to),leads=id=>{if(!L.has(id)){L.set(id,false);L.set(id,Object.values(next.get(id)||{}).some(to=>fresh(id,to)))}return L.get(id)};
  for(const[id,m]of next)for(const u in m)if(fresh(id,m[u]))(node(id).m[u]=node(m[u])).tag=[.5,'new','','Not played yet'];
  const walk=(path,f)=>{let id=0;path.forEach((u,i)=>{const to=B.kids(id).find(e=>e.m===u)?.to;if(!to)return id=-1;f(node(id).m[u]=node(to),i,to);id=to})},put=(n,t,me)=>{if(!n.tag||t[0]>n.tag[0])n.tag=t;(n.did[t[2]||t[3]]??=new Set()).add(COLOR[me])};
  for(const t of l)walk(t.path,(n,i,id)=>{const mine=(i%2?'b':'w')===t.me;got.add(name(id));put(n,mine?[3,'ok','','Played']:[4,'ok','','Answered'],t.me)});
  for(const o of lost)if(o.m.length)walk(o.m,(n,i)=>{if(i===o.m.length-1||n.tag?.[1]!=='ok')put(n,[7,'lost','Lost here'],o.w)});
  const SAY={'Lost here':'You made a mistake after this as',Played:'Played as',Answered:'Answered as'};
  for(const[id,n]of N)n.note=()=>{const all=new Set(),seen=new Set([n]),go=(id)=>{if(name(id))all.add(name(id));for(const u in N.get(id)?.m){const e=B.kids(id).find(e=>e.m===u),c=N.get(e?.to);if(c&&!seen.has(c)){seen.add(c);go(e.to)}}};go(id);
   const w=n.tag?.[2]||n.tag?.[3],say=w in SAY?[w,...w==='Played'&&n.did.Answered?['Answered']:w==='Answered'&&n.did.Played?['Played']:[]].map((w,i)=>`${i?SAY[w].toLowerCase():SAY[w]} ${[...n.did[w]].join(' and ')}`).join(', '):'Not played yet';
   return`${say}.${all.size>1?` ${[...all].filter(z=>S.vd[z]||got.has(z)).length} of ${all.size} variations found.`:''}`};
  if(!g)return node(0);
  // copies, because a position can also be reached by other moves, which weren't played
  const copy=n=>({...n,m:{...n?.m}}),root=copy(node(0));let n=root;
  g.mv.forEach((u,i)=>{const k=n.m[u]?u:n.m[u.slice(0,4)]?u.slice(0,4):u,c=n.m[k],bad=g.lost&&i===g.mv.length-1,was=c?.tag?.[1];n=n.m[k]=copy(c);
   n.tag=bad?[9,'lost','Your mistake']:[8,was==='lost'?'lost':'ok',(i%2?'b':'w')===g.me?'You played':'They played'];if(bad||was==='new')delete n.note});
  return root}

 // from the first move: any opening, and the other side steers to a block that still misses climbs. The side that misses more comes up more
 const just=async again=>{try{await book()}catch{return x.toast(NOBOOK)}const S=x.S(),k=where(S.own).k,[w,b]=M.gaps(S,k);climb(k,'',again||{me:Math.random()*(w+b||2)<(w+b?w:1)?'w':'b',path:[]})};$('cplay').onclick=()=>just();
 /* a climb. key: its piece, '' for Just play. script: the moves of a line you lost, which the other side repeats as long as you do. Without a new one it is an old one every other time */
 async function climb(k,key,again){try{await book()}catch{return x.toast(NOBOOK)}
  fish.start();const S=x.S(),free=key?null:M.needs(S,k,again.me),p=free?ANY:M.castleOf(S,k).l.find(p=>p.key===key),me=again?.me||colour(p),old=M.lost(S,p,me),script=again?.path||(old.length&&Math.random()<.5?old[Math.random()*old.length|0].m:[]);
  const g=x.begin(new Chess(),me,{k,p,me,free,want:free&&M.ways(free),ids:[0],seen:M.been(S,me),script,secret:!free&&!p.got,id:0,mv:[],kn:0,good:0,name:'',part:'',fresh:[]},{onMove:move});
  $('pt').textContent=free?'Just play':'Level';$('pr').textContent=COLOR[me];$('hud').hidden=true;if(free)banner('Just play','Any opening');else title(g);x.acts();if(!free)visit(key);
  // first the way to the piece's board
  if(p.path.length)x.say(g.secret?'Watch how it starts':p.name,g.secret?'Then it is your turn.':'Watch how it starts.');for(const u of p.path){await wait(g.mv.length?420:700);if(!live(g))return;const m=put(g.ch,u);g.mv.push(u);g.id=B.kids(g.id).find(e=>e.m===u).to;g.lm=m;g.name=B.nameOf(g.id)||g.name;show(m);x.snd.move(m,{f:touch()})}
  g.kn=g.mv.length;if(!free)g.part=fam(g.name||p.name);const n=B.nameOf(g.id);if(n&&!STEP.has(n)&&!S.vd[n]){g.fresh.push(n);if(!g.secret)banner('New opening',p.name,'new')}
  if(p.path.length)await wait(500);if(live(g))turn(g)}
 // the first time the colour is drawn, and it stays until the level is finished. Then comes the other one
 const colour=p=>{const S=x.S(),[w,b]=S.gc[p.key]||[0,0];return p.built||!w===!b?w||p.built?p.me:S.mp.c[p.key]??=Math.random()<.5?'w':'b':w?'b':'w'};
 // the name of a level is a secret until it is finished
 const title=g=>g.secret?banner('Level','Which opening is this?'):banner('Level',g.p.name);
 // your piece stands where the climb is
 const visit=key=>{const m=x.S().mp;m.at=key;m.b[key]=1};
 function banner(a,b,c=''){$('cb').hidden=false;$('cb').className=c;$('cb').innerHTML=`<small>${esc(a)}</small><b>${esc(b)}</b>`}
 function push(g,u,inside){const e=B.kids(g.id).find(e=>e.m===u.slice(0,4)),m=put(g.ch,u);g.mv.push(u);g.id=e?e.to:-1;if(inside)g.kn=g.mv.length;const n=B.nameOf(g.id);
  if(n&&n!==g.name){g.name=n;if(inside){if(!g.part||!STEP.has(n))g.part=fam(n);const S=x.S();if(!STEP.has(n)&&!S.vd[n]&&!g.fresh.includes(n)){g.fresh.push(n);if(!g.secret)banner(n.includes(': ')?`Discovered in the ${fam(n)}`:'Discovered',short(n),'new');return m}}
   if(!g.secret)banner(n.includes(': ')?fam(n):'Opening',short(n))}
  return m}
 // Just play: which block does it count for now? From a new one on, the good moves are counted again, as in any climb
 function arrive(g){if(!g.free)return;g.ids.push(g.id);const p=M.reached(g.free,g.ids)||ANY;if(p!==ANY&&p!==g.p){g.good=0;g.hit=true;banner(p.got?'You came to a place on the map':'You came to a new place',p.name,'new')}g.p=p}
 const show=m=>{x.sync(m);x.last(m)};
 // how many moves have been played since the piece's board. In Just play your moves are free from the start
 const since=g=>g.free?9:g.mv.length-g.p.path.length;
 const FINISH='Finish your opening: king safe, pieces out.',done=(g,m)=>M.settled(g.ch,g.me,m),full=(g,m)=>!!B.nameOf(g.id)||done(g,m); // full: where the known moves end, does the climb end too?
 function turn(g){if(g.ch.isGameOver())return end(g,g.mine);if(g.ch.turn()!==g.me)return reply(g);
  if(g.off){if(done(g,g.lm))return end(g,null,'Your opening is finished.');g.on=true;x.say(`They played ${spoken(g.lm)}`,FINISH);return x.acts()}
  const over=!M.mine(g.p,since(g),g.id).length;g.last=over&&full(g,g.lm);if(g.last&&g.good)return end(g,null,'The known moves end here.');g.off=over&&!g.last;
  g.on=true;const o=g.lm,mine=!since(g)&&o&&o.color===g.me,hit=g.hit;g.hit=false;
  x.say(o&&!mine?`They played ${spoken(o)}`:g.free&&!o?'You start as White':'Your turn',g.last?'The known moves end here. Finish with a good move of your own.':g.off?`The known moves end here. ${FINISH}`:g.p.rest&&since(g)<2?'Play something that has no place of its own on the map.':hit?`Play on. This counts for ${g.p.name}.`:g.free&&!o?'Play any opening you like.':'What do you play?');x.acts()}
 // the other side: the script, else a book move, sooner one that you haven't met
 async function reply(g){g.on=false;if(g.off)return answer(g);let l=M.theirs(g.p,since(g),g.id);if(g.free){const to=g.p===ANY?l.filter(e=>g.want.has(e.to)):M.theirs(g.p,g.mv.length-g.p.path.length,g.id);if(to.length)l=to}if(!l.length){if(full(g,g.mine))return end(g,g.mine,'You made it to the end of the known moves.');g.off=true;x.say('The known moves end here',FINISH);return answer(g)}x.acts();x.say('They\'re thinking…','');await wait(650);if(!live(g))return;
  const n=g.mv.length,u=(g.mv.every((m,i)=>m.slice(0,4)===g.script[i]?.slice(0,4))&&l.find(e=>e.m===g.script[n]?.slice(0,4))||M.pick(l,g.seen)).m;
  g.lm=push(g,u,true);arrive(g);show(g.lm);x.snd.move(g.lm,{f:touch()});turn(g)}
 // outside the book: Stockfish answers. Where it can't run, the climb ends and counts
 async function answer(g){x.acts();const[a]=await Promise.all([fish.ask(g.ch.fen(),600),wait(900)]);if(!live(g))return;const n=g.mv.length,u=g.mv.every((m,i)=>m===g.script[i])&&g.script[n]||a?.best;if(!u)return end(g,g.mine,'It isn\'t in the book. It counts.');
  g.lm=push(g,u,false);show(g.lm);x.snd.move(g.lm,{f:touch()});turn(g)}
 // a good move that can't stay: back to the position before it
 function back(g,m,o,why){g.ch.undo();g.mv.pop();Object.assign(g,o);x.sync();if(g.lm)x.last(g.lm);else x.clr('last');if(g.free)banner('Just play',g.p.name);else title(g);x.say(`${cap(spoken(m))} is good, but…`,why);g.on=true;x.acts()}
 async function move(u){const g=x.G();if(!g.on)return;g.on=false;const fen=g.ch.fen(),b=B.kids(g.id).find(e=>e.m===u.slice(0,4)),bad=b&&M.trap(g.id,b);
  const o={id:g.id,name:g.name,part:g.part};
  if(b&&!bad){if(M.leaves(g.p,since(g),b)){const m=push(g,u,false);show(m);x.snd.move(m);await wait(700);return live(g)&&back(g,m,o,'It leads to an opening with a place of its own. Here you need something rarer. Try another move.')}
   const rare=M.shaky(g.id,b),m=push(g,u,true);show(m);x.snd.move(m);
   if(rare){x.acts();x.say(`${cap(spoken(m))}…`,'Checking it with Stockfish.');const v=await weigh(fen,u,g.mv.slice(0,-1),LIMIT);if(!live(g))return;if(!v.blind&&v.cost>=LIMIT)return lose(g,m,v)}
   g.good++;g.mine=m;arrive(g);x.mark('good',u.slice(2,4));return turn(g)} // any sound book move will do, however rare
  // outside the book: Stockfish has the word
  const m=push(g,u,false);show(m);x.snd.move(m);x.acts();x.say(`${cap(spoken(m))}…`,'Checking it with Stockfish.');
  const kid=bad&&B.kids(g.id)[0]?.m,v=await weigh(fen,u,g.mv.slice(0,-1),bad?0:LIMIT,kid);if(!live(g))return;
  if(!v.blind&&(bad||v.cost>=LIMIT)||v.blind&&bad)return lose(g,m,v);
  g.good++;g.own=true;g.mine=m;g.more=(g.more||0)+1;if(g.last||done(g,m))return end(g,m,g.last?'You made it to the end of the known moves.':'Your opening is finished.');
  if(g.more>=MORE)return end(g,m,'You played on well after the known moves.');
  x.mark('good',m.to);x.say(`${cap(spoken(m))}. Good move!`,g.off?FINISH:'It isn\'t in the book, so Stockfish plays on.');g.off=true;turn(g)}
 // a climb that went all the way counts for its piece. p: its piece now, news: did it bring the piece on, built: the pieces that stand now, up: a castle that is finished
 function pay(g,done){const S=x.S();for(const n of g.fresh)S.vd[n]=1;x.tick();if(g.p!==ANY)visit(g.p.key);if(!done)return{up:-1,built:[]};S.lo=S.lo.filter(o=>o.w!==g.me||!o.m.every((u,i)=>u===g.mv[i])); // went past the mistake and to the end
  if(g.part){const key=`${g.k}|${g.part}`;S.cc[key]=(S.cc[key]||0)+1}
  if(g.kn)S.ln[g.me+g.mv.slice(0,g.kn).map(u=>u.slice(0,4)).join('')+(g.own?'*':'')]=Date.now();if(g.p!==ANY)(S.gc[g.p.key]??=[0,0])[+(g.me==='b')]++;
  const built=g.k<S.own?[]:M.raise(S,g.k),p=M.castleOf(S,g.k).l.find(p=>p.key===g.p.key);return{p,news:p?.got>g.p.got,built,up:tally(S)}}
 const game=(g,next)=>['Explore',()=>{const S=x.S();x.analyse({main:g.mv,at:g.mv.length-1,me:g.me,hunt:true,back:'climb',next,tree:chart(S,g.p,M.linesOf(S,g.p),g)})}];
 // the last button is the big one
 function after(g,r,again,map){const l=[again,['Map',()=>x.show('openings')]];if(!map)l.reverse();x.acts(game(g,again),l[0],[...l[1],1]);x.gain(4+g.good+(g.fresh.length?4:0));
  if(r.up>=0)party(r.up);x.save()}
 function party(up){x.confetti();x.snd.up();x.pop(picture(up),`${MAT[up].k} castle built!`,up<7?`It stands whole on your home screen. Next comes ${MAT[up+1].k.toLowerCase()}, with new openings.`:'All eight castles stand. You made it to the very top.','Keep climbing')}
 // m: your move that ended it, if one did
 function end(g,m,note=''){g.on=false;const S=x.S(),r=pay(g,true),p=r.p,n=g.fresh.length;S.ow++;x.snd.good();if(m)x.mark('good',m.to);
  const [w,b]=p?S.gc[p.key]:[0,0],first=p&&!p.built&&w+b===1,gold=p&&!p.built&&(g.me==='w'?w===1&&b>0:b===1&&w>0),only=p&&!p.built&&!(w&&b);
  banner(first?p.rest?'Level finished':'You found':`${g.p.name}, as ${COLOR[g.me]}`,!p?'No new place this time':first?p.name:gold?'Gold flag!':'You did it again',first||gold?'new':'');if(first||gold)x.confetti();
  x.say(m?`${cap(spoken(m))}. Good move!`:'You made it to the end!',[p?note:note.replace(' It counts.',''),first&&MP.leads(p.key)?'A new road appears on the map.':only?`Play it as ${COLOR[other(g.me)]} for the gold flag.`:'',`${num(g.good,'good move')}${n?` and ${n} ${n>1?'discoveries':'discovery'}`:''}.`].filter(Boolean).join(' '));
  after(g,r,g.free?['Play again',()=>just()]:[only?`Play as ${COLOR[other(g.me)]}`:'Play again',()=>climb(g.k,p.key)],first||gold)}
 function lose(g,m,v){g.on=false;g.lost=true;const S=x.S(),p=!g.free&&g.secret,n=p?S.mp.t[g.p.key]=(S.mp.t[g.p.key]||0)+1:0,r=pay(g,false),mv=g.mv.slice(0,-1);S.ol++;S.lo=[...S.lo.filter(o=>o.w!==g.me||!o.m.every((u,i)=>u===mv[i])),{w:g.me,m:mv}].slice(-60);if(!S.om.some(o=>o.m.join()===mv.join()))S.om=[...S.om,{t:'',w:g.me,m:mv}].slice(-60);x.snd.bad();x.mark('bad',m.to);if(v.reply)x.draw([[v.reply,'#ff5b3e']]);
  if(n===TRIES&&MP.leads(g.p.key))banner('Three good tries','A road appeared on the map','new');else banner(`${g.secret?'A secret opening':g.p.name}, as ${COLOR[g.me]}`,'Try this line again');x.say(g.good>2?`${g.good} good moves!`:'Not quite the one',`${v.text||'It costs more than half a pawn.'}${v.better?` Better was ${v.better}.`:''}`,'think');after(g,r,['Try again',()=>(g.free?just:o=>climb(g.k,g.p.key,o))({me:g.me,path:mv})])}
 return{page,sync,quest:how=>MP.quest(how)}}
