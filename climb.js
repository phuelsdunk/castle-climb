// The castle: play any opening. A castle asks for a good answer to what opponents play, up to one rarity (pieces.js). A climb to the end of the known replies answers a line.
// A climb ends when the castle has no more replies, when you leave the book with a good move, or when you make a mistake.
import {Chess} from './chess.js';
import * as fish from './fish.js';
import {explain,spoken,play as put} from './explain.js';
import {weigh,LIMIT} from './openings.js';
import {playedTree} from './analysis.js';
import {thumb} from './thumb.js';
import {MAT,RARE,inside,where,picture} from './castle.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),cap=s=>s[0].toUpperCase()+s.slice(1),short=n=>n.includes(': ')?n.split(': ')[1].split(', ').pop():n,num=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
export const fam=n=>n.split(': ')[0];
export const STEP=new Set(["King's Pawn Game","Queen's Pawn Game","King's Knight Opening",'Indian Defense',"King's Knight Opening: Normal Variation",'Indian Defense: Normal Variation']); // names that are only on the way to an opening
export const COST=8.5; // points of winning chance, about a pawn in an even game: from here a book move is a mistake. Your own moves have to be better (LIMIT)
export const climbs=(S,f)=>Object.keys(S.cc).reduce((a,k)=>a+(k.slice(2)===f?S.cc[k]:0),0); // good climbs in an opening, in all castles

const GLASS='<svg viewBox="10 10 32 32" aria-hidden="true"><circle cx="23" cy="23" r="10" fill="none" stroke="#ffce4a" stroke-width="4"/><path d="M31 31l8 8" stroke="#ffce4a" stroke-width="5" stroke-linecap="round"/></svg>';
const WHO={w:'White',b:'Black'};
export function castles(x){const{$}=x;let B=null,M=null,look=null,at=-1,grew=null,todo=null;const live=g=>g===x.G();
 const book=async()=>{if(!M){const m=await import('./pieces.js');B=await import('./book.js');M=m}settle()};
 // brings a save up to date: climbs from before the pieces, and the drawing of the castle being built
 function settle(){const S=x.S();if(S.lv>3&&(S.own>7||S.bt[S.own]))return;M.adoptClimbs(S);tally(S);x.save()}
  // up: a castle that is finished
 function tally(S){let up=-1;while(S.own<8){const c=M.castleOf(S,S.own);S.bt[S.own]=c.built;S.hf=c.half;if(!c.ok)break;up=S.own++}return up}
 async function sync(){const S=x.S();if(!Object.keys(S.cc).length&&!Object.keys(S.ln).length){S.lv=4;return}if(S.lv>3&&(S.own>7||S.bt[S.own]))return;try{await book();return true}catch{}}

 /* the castle's page */
 function page(){const S=x.S(),w=where(S.own),top=w.k;if(look===null||look>top)look=top;const k=look,whole=k<S.own,m=MAT[k];
  if(!M)book().then(()=>{if(!$('openings').hidden)page()},()=>{});
  const c=M&&M.castleOf(S,k),l=c?c.l:[],n=c?c.built.length:(S.bt[k]||[]).length,h=c?c.half:k===S.own?S.hf:0;
  $('ch').textContent=`${m.k} castle`;$('cprev').disabled=k<1;$('cnext').disabled=k>=top;let up=-1;if(grew&&grew.k===k&&c)up=at=l.findIndex(p=>p.i===grew.i);if(c)grew=null;$('cpic').innerHTML=inside(k,n,h,whole,at,up,c&&!whole?l.map(p=>unknown(S,k,p)):null);
  $('cpt').textContent=whole?'This castle stands.':c?`${c.done} of ${c.all} replies answered`:'';$('cbar').hidden=whole;$('cbi').style.cssText=`width:${c?100*c.done/c.all:0}%;background:${m.a}`;
  $('crare').textContent=`What you meet in at least 1 of ${RARE[k]} games. ${whole?'Tap a piece to see its opening.':'The castle is finished when you have a good answer to everything your opponent can play, as White and as Black. Your own moves are up to you.'}`;
  const p=l[at];$('cl').hidden=!p;todo=p?plan(S,k,c,p):null;$('cl').classList.toggle('go',!!todo);if(p)$('cl').innerHTML=todo?popup(p,todo):`<b>${esc(p.name)}</b><small>Your moves never needed it</small>`;point();
  $('cfix').hidden=!S.om.length;$('cfixn').textContent=S.om.length}
 // the last climb you lost in a piece. One that ended on the first move belongs to no piece yet
 const lost=(S,k,p)=>S.lo.findLast(o=>o.m.length>1&&M.pieceOf(k,o.m)===p.i);
 // the lost climb to offer first: only one on the way to a reply that is still missing, or any when nothing is. Else an old loss would hide what is missing
 const retry=(S,k,p)=>p.left.length?S.lo.findLast(o=>o.m.length>1&&M.pieceOf(k,o.m)===p.i&&p.left.some(t=>t.me===o.w&&o.m.every((u,i)=>u.slice(0,4)===t.path[i]))):lost(S,k,p);
 // nothing in it was ever played: a question mark, which has no popup
 const unknown=(S,k,p)=>!p.ok&&!p.got&&!lost(S,k,p);
 // what Climb plays in a piece: the line you lost (retry), else one that is still missing, else the one you haven't repeated for the longest. at: how far the small board goes, all: its lines, for the explorer
 function plan(S,k,c,p){const all=M.linesOf(S,k,c,p),o=retry(S,k,p),r=p.ok&&all.length?{all,k,p}:{};if(o)return{...r,me:o.w,path:o.m,at:o.m.length,say:`What's better for ${WHO[o.w]}?`};
  const my=me=>all.filter(t=>t.key&&t.me===me).map(t=>t.path),from=t=>{let n=t.path.length;while(n>2&&M.pieceOf(k,t.path.slice(0,n-1))===p.i)n--;return n},turn=(t,n)=>Math.min(t.path.length,n%2===(t.me==='w'?0:1)?n:n+1);
  if(!p.ok&&p.left.length){const t=p.left[0];let n=0;for(const l of my(t.me)){let i=0;while(i<t.path.length&&l[i]===t.path[i])i++;n=Math.max(n,i)}return{me:t.me,path:t.path,at:turn(t,Math.max(n+1,from(t))),say:`Still to answer as ${WHO[t.me]}`}}
  const t=all.filter(t=>t.key).sort((a,b)=>S.ln[a.key]-S.ln[b.key])[0]||all[0];if(!t)return null;
  return{...r,me:t.me,path:p.ok?t.path:t.path.slice(0,from(t)),key:p.ok&&t.key,at:turn(t,from(t)),say:p.ok?`Built. Play it again as ${WHO[t.me]}`:'Not everything in it is answered yet'}}
 function popup(p,t){const c=new Chess();let m=null;for(const u of t.path.slice(0,t.at))m=put(c,u);
  return`<div>${thumb(c,m,t.me==='b',x.piece)}<span><b>${esc(p.name)}</b><small>${t.say}</small><span class="cgo">${t.all?`<button data-ex aria-label="Explore">${GLASS}</button>`:''}<button data-go>Climb</button></span></span></div>`}
 // a piece in the explorer: every variation that can come up in it, and what you did with it. l: its lines. It starts where the opening does, or earlier if your lines part before that
 function explore(k,p,l){const S=x.S(),f=l.find(t=>!t.ok)||l[0];let n=0;while(n<f.path.length-1&&l.every(t=>t.path[n]===f.path[n]))n++;let o=f.path.length;while(o>2&&M.pieceOf(k,f.path.slice(0,o-1))===p.i)o--;
  x.analyse({main:f.path,at:Math.min(n,o),me:f.me,back:'opening',tree:chart(S,k,p,l),next:f.ok?null:['Climb',()=>start(f.me,f.path)]})}
 // the tree for it. A position has one node, however you get there. tag: the status, note: a sentence with your side and how many variations are behind the move
 function chart(S,k,p,l){const{next,on}=M.atlas(k,p.i),N=new Map(),L=new Map(),got=new Set(),node=id=>N.get(id)||N.set(id,{m:{},did:{}}).get(id),name=id=>on.has(id)&&!STEP.has(B.nameOf(id))?B.nameOf(id):'';
  const fresh=(id,to)=>name(to)&&name(to)!==B.nameOf(id)||leads(to),leads=id=>{if(!L.has(id)){L.set(id,false);L.set(id,Object.values(next.get(id)||{}).some(to=>fresh(id,to)))}return L.get(id)};
  for(const[id,m]of next)for(const u in m)if(fresh(id,m[u]))(node(id).m[u]=node(m[u])).tag=[.5,'new','','Not played yet'];
  const walk=(path,f)=>{let id=0;path.forEach((u,i)=>{const to=B.kids(id).find(e=>e.m===u)?.to;if(!to)return id=-1;f(node(id).m[u]=node(to),i,to);id=to})},put=(n,t,me)=>{if(!n.tag||t[0]>n.tag[0])n.tag=t;(n.did[t[2]||t[3]]??=new Set()).add(WHO[me])};
  for(const t of l)walk(t.path,(n,i,id)=>{const mine=(i%2?'b':'w')===t.me;if(t.ok)got.add(name(id));put(n,t.ok?mine?[3,'ok','','Played']:[4,'ok','','Answered']:mine?[5,'open','On the way']:[6,'open','To answer'],t.me)});
  for(const o of S.lo)if(o.m.length>1&&M.pieceOf(k,o.m)===p.i)walk(o.m,(n,i)=>{if(i===o.m.length-1||n.tag?.[1]!=='ok')put(n,[7,'lost','Lost here'],o.w)});
  const SAY={'Lost here':'You made a mistake after this as','To answer':'Still to answer as','On the way':'Leads to a line you still miss as',Played:'Played as',Answered:'Answered as'};
  for(const[id,n]of N)n.note=()=>{const all=new Set(),seen=new Set([n]),go=(id)=>{if(name(id))all.add(name(id));for(const u in N.get(id)?.m){const e=B.kids(id).find(e=>e.m===u),c=N.get(e?.to);if(c&&!seen.has(c)){seen.add(c);go(e.to)}}};go(id);
   const w=n.tag?.[2]||n.tag?.[3],say=w in SAY?[w,...w==='Played'&&n.did.Answered?['Answered']:w==='Answered'&&n.did.Played?['Played']:[]].map((w,i)=>`${i?SAY[w].toLowerCase():SAY[w]} ${[...n.did[w]].join(' and ')}`).join(', '):'Not played yet';
   return`${say}.${all.size>1?` ${[...all].filter(z=>S.vd[z]||got.has(z)).length} of ${all.size} variations found.`:''}`};
  return node(0)}
 // put the bubble above its chunk, or below where there is no room, with its tip on the chunk
 function point(){if(at<0)return;const t=$('cl'),o=$('cbox').getBoundingClientRect(),p=$('cpic').querySelector(`[data-p="${at}"]`).getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight,x=p.left+p.width/2-o.left,left=Math.max(10,Math.min(o.width-w-10,x-w/2)),above=p.top-o.top-h-13;
  t.classList.toggle('low',above<4);t.style.left=left+'px';t.style.top=(above>=4?above:p.bottom-o.top+13)+'px';t.style.setProperty('--tip',Math.max(14,Math.min(w-14,x-left))+'px')}
 addEventListener('resize',()=>{if(at>=0&&!$('openings').hidden)point()});
 const turnTo=d=>{look+=d;at=-1;page()};$('cprev').onclick=()=>turnTo(-1);$('cnext').onclick=()=>turnTo(1);
 const tap=e=>{const p=e.target.closest('[data-p]')?.dataset.p,S=x.S(),q=M&&p!==undefined&&M.castleOf(S,look).l[p];if(!q||look>=S.own&&unknown(S,look,q)){at=-1;return page()}at=at===+p?-1:+p;page();$('cpic').querySelector(`[data-p="${p}"]`).focus({preventScroll:true})};
 $('cpic').onclick=tap;$('cpic').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap(e)}};
 $('cl').onclick=e=>{const t=todo;if(!t)return;if(e.target.closest('[data-ex]'))return explore(t.k,t.p,t.all);if(e.target.closest('[data-go]'))climb(t,{k:look,i:M.castleOf(x.S(),look).l[at].i})};const any=()=>start();
 // climbs what a plan says. from: the piece it was started from, and Play again stays in it until it is built
 const climb=(t,from)=>{if(t.key){x.S().ln[t.key]=Date.now();x.save()}start(t.me,t.path,from)};
 const more=(g,r)=>()=>{const f=g.from,S=x.S();if(!f||r.built&&r.p.i===f.i)return any();const c=M.castleOf(S,f.k),t=plan(S,f.k,c,c.l.find(p=>p.i===f.i));t?climb(t,f):any()};$('cplay').onclick=any;

 /* a climb. script: the moves of the last try, which the other side repeats as long as you do */
 async function start(me,script=[],from=null){try{await book()}catch{return x.toast('The opening book didn\'t load. Reopen the game to try again.')}
  fish.start();const S=x.S(),k=where(S.own).k,C=M.castleOf(S,k);
  if(!me){const n=M.todo(C),w=n('w'),b=n('b');me=Math.random()*(w+b||1)<(w+b?w:.5)?'w':'b'} // the side with more to do comes up more
  const g=x.begin(new Chess(),me,{cl:true,k,C,me,script,from,id:0,p:1,mv:[],kn:0,good:0,name:'',part:'',fresh:[]});look=null;at=-1;
  $('pt').textContent='Climb';$('pr').textContent=me==='w'?'White':'Black';$('hud').hidden=true;banner(`${MAT[g.k].k} castle`,script.length>1?M.names(k)[M.pieceOf(k,script)]:'Play any opening');turn(g)}
 function banner(a,b,c=''){$('cb').hidden=false;$('cb').className=c;$('cb').innerHTML=`<small>${esc(a)}</small><b>${esc(b)}</b>`}
 function push(g,u,inside){const e=B.kids(g.id).find(e=>e.m===u.slice(0,4)),m=put(g.ch,u);g.mv.push(u);g.id=e?e.to:-1;if(inside)g.kn=g.mv.length;const n=B.nameOf(g.id);
  if(n&&n!==g.name){g.name=n;if(inside){if(!g.part||!STEP.has(n))g.part=fam(n);const S=x.S();if(!STEP.has(n)&&!S.vd[n]&&!g.fresh.includes(n)){g.fresh.push(n);banner(n.includes(': ')?`Discovered in the ${fam(n)}`:'Discovered',short(n),'new');return m}}
   banner(n.includes(': ')?fam(n):'Opening',short(n))}
  return m}
 const show=m=>{x.sync(m);x.last(m)};
 async function turn(g){if(g.ch.isGameOver())return end(g,true);const l=g.ch.turn()===g.me?M.yours(g.id):M.theirs(g.k,g.id,g.p);
  if(g.ch.turn()===g.me){g.on=true;g.last=!l.length;const o=g.lm;x.say(o?`They played ${spoken(o)}`:`You start as White`,g.last?'The known moves end here. Finish with a good move of your own.':o?'What do you play?':g.script.length?'Your opponent plays towards the line on the small board.':'Play what you like. Your opponent answers with usual moves.');x.acts();return}
  g.on=false;const sc=g.mv.every((m,i)=>m===g.script[i])&&M.replies(g.id,g.p).find(e=>e.m===g.script[g.mv.length]);if(!l.length&&!sc)return g.kn>(g.me==='w'?1:0)?end(g,true,g.mine):end(g,false,g.mine,'The book knows no replies to it. Try a known first move.');x.acts();g.mv.length?x.say('They\'re thinking…',''):x.say('They start as White','Watch their first move.');await wait(g.mv.length?650:900);if(!live(g))return;
  let u=sc?.m;if(!u){const S=x.S(),to=M.steer(g.k,g.id,g.p,g.C,g.me),o=to.length?to:l,v=o.map(e=>{const n=B.nameOf(e.to);return e.n**.7*(n&&!S.vd[n]?1.6:1)});let r=Math.random()*v.reduce((a,b)=>a+b,0),i=0;while(i<o.length-1&&(r-=v[i])>0)i++;u=o[i].m} // towards what is missing
  g.p=(sc||l.find(e=>e.m===u)).p;g.lm=push(g,u,true);show(g.lm);x.snd.move();turn(g)}
 async function move(u){const g=x.G();if(!g.on)return;g.on=false;const fen=g.ch.fen(),b=B.kids(g.id).find(e=>e.m===u.slice(0,4)),bad=b&&M.trap(g.id,b);
  if(b&&!bad){g.good++;show(g.mine=push(g,u,true));x.snd.move();x.mark('good',u.slice(2,4));return turn(g)} // any sound book move will do, however rare
  // outside the book: Stockfish has the word
  const m=push(g,u,false);show(m);x.snd.move();x.acts();x.say(`${cap(spoken(m))}…`,'Checking it with Stockfish.');
  const kid=bad&&B.kids(g.id)[0]?.m,v=await weigh(fen,u,g.mv.slice(0,-1),bad?0:LIMIT,kid);if(!live(g))return;
  if(!v.blind&&(bad||v.cost>=LIMIT)||v.blind&&bad)return lose(g,m,v);
  g.good++;g.own=true;const met=g.kn>(g.me==='w'?1:0);end(g,met,m,g.last?'':met?'It isn\'t in the book, so the climb ends here.':'It isn\'t in the book, so there are no known replies to meet. Try a known first move.')}
 // a climb that went all the way answers its line. p: its piece, news: was the line new, built: does the piece stand now, up: a castle that is finished
 function pay(g,done){const S=x.S();for(const n of g.fresh)S.vd[n]=1;x.tick();if(!done)return{up:-1};S.lo=S.lo.filter(o=>o.w!==g.me||!o.m.every((u,i)=>u===g.mv[i])); // went past the mistake and to the end
  if(g.part){const key=`${g.k}|${g.part}`;S.cc[key]=(S.cc[key]||0)+1}
  const mv=g.mv.slice(0,g.kn).map(u=>u.slice(0,4));let id=0;for(const u of mv)id=B.kids(id).find(e=>e.m===u).to;
  const news=!g.C.V[g.me].see(id,g.p).ok;if(news)S.ln[g.me+mv.join('')+(g.own?'*':'')]=Date.now();const c=M.castleOf(S,g.k),p=c.l.find(p=>p.i===M.pieceOf(g.k,mv)),built=p.ok&&!g.C.built.includes(p.i);S.bt[g.k]=c.built;
  grew={k:g.k,i:p.i};look=g.k;return{p,news,built,up:tally(S)}}
 const game=(g,next)=>['Explore',()=>x.analyse({fen:new Chess().fen(),main:g.mv,at:g.mv.length-1,me:g.me,hunt:true,next,tree:playedTree(g.mv,g.me)})];
 function after(g,r,again){x.acts(game(g,again),['Castle',()=>x.show('openings')],[...again,1]);x.gain(4+g.good+(g.fresh.length?4:0));
  if(r.up>=0){x.confetti();x.snd.up();x.pop(picture(r.up),`${MAT[r.up].k} castle built!`,r.up<7?`It stands whole on your home screen. Next comes ${MAT[r.up+1].k.toLowerCase()}, with rarer replies.`:'All eight castles stand. You made it to the very top.','Keep climbing')}
  else if(r.built)x.toast('A piece of your castle is built');x.badges();x.save()}
 function end(g,done,m,note=''){g.on=false;const S=x.S(),r=pay(g,done);if(done)S.ow++;x.snd.good();if(m)x.mark('good',m.to);const n=g.fresh.length;
  r.p?banner(`${r.p.name}, as ${WHO[g.me]}`,r.built?'Piece built!':r.news?'Reply answered!':'You had answered this one',r.news?'new':''):banner(g.name?short(g.name):'Climb done','Not a known line');const why=`${num(g.good,'good move')}${n?` and ${num(n,'discovery').replace('discoverys','discoveries')}`:''}.`;
  x.say(m?`${cap(spoken(m))}. Good move!`:'You made it to the end!',[done&&m&&(g.last||!g.own)?'You made it to the end of the known moves.':'',note,why].filter(Boolean).join(' '));after(g,r,['Play again',more(g,r)])}
 function lose(g,m,v){g.on=false;const S=x.S(),r=pay(g,false),mv=g.mv.slice(0,-1);S.ol++;S.lo=[...S.lo.filter(o=>o.w!==g.me||!o.m.every((u,i)=>u===mv[i])),{w:g.me,m:mv}].slice(-60);if(!S.om.some(o=>o.m.join()===mv.join()))S.om=[...S.om,{t:'',w:g.me,m:mv}].slice(-60);x.snd.bad();x.shake();x.mark('bad',m.to);if(v.reply)x.draw([[v.reply,'#ff5b3e']]);
  banner('Climb over','Try this line again','no');x.say(`${cap(spoken(m))} ${v.cost<COST&&!v.blind?'isn\'t good enough':'is a mistake'}`,`${v.text||'It costs more than half a pawn.'}${v.better?` Better was ${v.better}.`:''}`,'sad');after(g,r,['Try again',()=>start(g.me,mv,g.from)])}
 return{page,start,move,sync}}
