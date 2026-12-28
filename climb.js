// The castle: tap a free block, choose an opening and build it there. A piece asks for a good answer to what opponents usually play after its name (pieces.js).
// A climb shows the moves to the piece's board, then you play on. It ends after MOVES good moves of yours, when the book has no more replies, when you leave the book with a good move, or when you make a mistake.
import {Chess} from './chess.js';
import * as fish from './fish.js';
import {explain,spoken,play as put} from './explain.js';
import {weigh,LIMIT} from './openings.js';
import {playedTree} from './analysis.js';
import {thumb} from './thumb.js';
import {MAT,inside,where,open as free,picture} from './castle.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),cap=s=>s[0].toUpperCase()+s.slice(1),short=n=>n.includes(': ')?n.split(': ')[1].split(', ').pop():n,num=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
export const fam=n=>n.split(': ')[0];
export const STEP=new Set(["King's Pawn Game","Queen's Pawn Game","King's Knight Opening",'Indian Defense',"King's Knight Opening: Normal Variation",'Indian Defense: Normal Variation']); // names that are only on the way to an opening
export const COST=8.5; // points of winning chance, about a pawn in an even game: from here a book move is a mistake. Your own moves have to be better (LIMIT)
export const climbs=(S,f)=>Object.keys(S.cc).reduce((a,k)=>a+(k.slice(2)===f?S.cc[k]:0),0); // good climbs in an opening, in all castles

const GLASS='<svg viewBox="10 10 32 32" aria-hidden="true"><circle cx="23" cy="23" r="10" fill="none" stroke="currentColor" stroke-width="4"/><path d="M31 31l8 8" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>';
const WHO={w:'White',b:'Black'};
export function castles(x){const{$}=x;let B=null,M=null,look=null,at=-1,grew=null;const live=g=>g===x.G(),sheet=$('sheet');
 const book=async()=>{if(!M){const m=await import('./pieces.js');B=await import('./book.js');M=m}if(x.S().lv<5){M.settle(x.S());tally(x.S());x.save()}};
 // up: a castle that is finished
 function tally(S){let up=-1;while(S.own<8&&M.whole(S,S.own))up=S.own++;return up}
 async function sync(){const S=x.S();if(S.lv>4)return;if(!Object.keys(S.cc).length&&!Object.keys(S.ln).length){S.lv=5;return}try{await book();return true}catch{}}

 /* the castle's page */
 function page(){const S=x.S(),top=where(S.own).k;if(look===null||look>top)look=top;const k=look,whole=k<S.own,m=MAT[k],w=where(k,S.pl[k],S.up[k]);
  if(!M)book().then(()=>{if(!$('openings').hidden)page()},()=>x.toast('The opening book didn\'t load. Reopen the game to try again.'));
  const c=M&&M.castleOf(S,k),names=!c?[]:M.pieces(k).map((_,b)=>{const p=c.l.find(p=>p.key===c.at[b]);return p?`${p.name}, ${whole||p.built?'built':'started'}`:free(k,w.built).includes(b)?'Free block. Choose an opening':'Build what is below it first'});
  $('ch').textContent=`${m.k} castle`;$('cprev').disabled=k<1;$('cnext').disabled=k>=top;$('cpic').innerHTML=inside(k,w.built,w.half,whole,at,grew?.k===k?grew.b:[],names);if(c)grew=null;
  $('cpt').textContent=whole?'This castle stands.':c?`${c.done} of ${c.all} replies answered`:'';$('cbar').hidden=whole;$('cbi').style.cssText=`width:${c?100*c.done/c.all:0}%;background:${m.a}`;
  $('crare').textContent=whole?'Tap a block to climb its opening again or to explore it.':'Tap a block with a plus and choose the opening you want to build there. It is built when you have a good answer to the usual replies, as White and as Black.';
  $('cfix').hidden=!S.om.length;$('cfixn').textContent=S.om.length}

 /* the panel under the castle: the openings to choose from, or one block */
 const show_=html=>{sheet.innerHTML=html;page();const b=$('cbox').getBoundingClientRect().bottom+4;sheet.style.setProperty('--room',Math.max(innerHeight*.5,innerHeight-b)+'px');if(!sheet.open)sheet.showModal();sheet.scrollTop=0;sheet.focus({preventScroll:true})};
 const shut=()=>{if(sheet.open)sheet.close()};sheet.onclose=()=>{at=-1;if(!$('openings').hidden)page()};
 const small=(p,me='w')=>{const c=new Chess();let m=null;for(const u of p.path)m=put(c,u);return thumb(c,m,me==='b',x.piece)};
 const way=p=>{const c=new Chess();return p.path.map(u=>put(c,u).san).join(' ')||'From the first move'};
 const X='<button class="x" data-do="shut" aria-label="Close">✕</button>';
 function list(k){const S=x.S(),c=M.castleOf(S,k),on=new Set(Object.values(c.at)),l=c.l.filter(p=>!on.has(p.key));
  show_(`<div class="hd"><h3>What do you want to build here?</h3>${X}</div><button class="big sun" data-do="any">Surprise me</button>`+l.map(p=>`<button class="pick" data-key="${p.key}">${small(p)}<span><b>${esc(p.name)}</b><small>${way(p)}</small><small>${p.got?`${p.got} of ${p.all} answered`:num(p.all,'climb')}</small></span></button>`).join(''))}
 const pieceAt=(k,b)=>{const c=M.castleOf(x.S(),k);return c.l.find(p=>p.key===c.at[b])};
 function card(k,b,sure){const p=pieceAt(k,b),done=p.built||k<x.S().own,n=M.next(x.S(),p),got=done?p.all:p.got,head=(h,t)=>`<div class="hd">${small(p,n.me)}<div><h3>${h}</h3>${t}</div>${X}</div>`;
  if(sure)return show_(head('Tear down this block?',`<p>${p.got?`${p.got>1?`Your ${p.got} answers are`:'Your answer is'} kept for when you build it again.`:'The block is free again after that.'}</p>`)+'<button class="big" data-do="tear">Tear down</button><button class="big quiet" data-do="keep">Keep it</button>');
  show_(head(esc(p.name),`<div class="pr" aria-hidden="true">${p.t.map((_,i)=>`<i${i<got?' class="y"':''}></i>`).join('')}</div><p>${done?'Built':`${got} of ${p.all} answered`}</p><p>${done?'Climb again to practise':`Next: as ${WHO[n.me]}`}</p>`)
   +`<button class="big" data-do="climb">${done?'Climb again':'Climb'}</button><div class="duo"><button class="big quiet" data-do="ex">${GLASS}Explore</button>${done?'':'<button class="big quiet" data-do="sure">Tear down</button>'}</div>`)}
 // put an opening on a block and start with it
 function build(k,b,key){const S=x.S();(S.pl[k]??={})[b]=key;const r=M.raise(S,k);at=-1;if(r.length)return stood(S,k,r);x.save();climb(k,key)}
 // everything in it was answered before: it stands at once
 function stood(S,k,r){grew={k,b:blocks(S,k,r)};const up=tally(S);if(sheet.open)shut();else page();x.snd.up();if(up>=0)party(up);else x.toast(`${r[0].name} is built. You had answered it all.`);x.badges();x.save()}
 const blocks=(S,k,l)=>Object.keys(S.pl[k]||{}).filter(b=>l.some(p=>p.key===S.pl[k][b])).map(Number);
 sheet.onclick=e=>{if(e.target===sheet){const q=sheet.getBoundingClientRect();if(e.clientY<q.top||e.clientX<q.left||e.clientX>q.right)shut();return}
  const t=e.target.closest('button');if(!t)return;const k=look,b=at,S=x.S(),d=t.dataset.do;if(t.dataset.key)return build(k,b,t.dataset.key);
  if(d==='shut')shut();else if(d==='any'){const c=M.castleOf(S,k),on=new Set(Object.values(c.at)),l=c.l.filter(p=>!on.has(p.key)),o=l.filter(p=>p.left.length),z=o.length?o:l;build(k,b,z[Math.random()*z.length|0].key)}
  else if(d==='sure')card(k,b,true);else if(d==='keep')card(k,b);else if(d==='tear'){delete S.pl[k][b];x.save();shut()}
  else if(d==='climb')climb(k,pieceAt(k,b).key);else if(d==='ex'){const p=pieceAt(k,b);shut();explore(k,p)}};
 const turnTo=d=>{look+=d;at=-1;page()};$('cprev').onclick=()=>turnTo(-1);$('cnext').onclick=()=>turnTo(1);
 const tap=e=>{const b=e.target.closest('[data-p]')?.dataset.p,S=x.S();if(!M||b===undefined)return;const w=where(look,S.pl[look],S.up[look]),i=+b;
  if(look<S.own||w.built.includes(i)||w.half.includes(i)){at=i;card(look,i)}else if(free(look,w.built).includes(i)){at=i;list(look)}else x.toast('Build what is below it first')};
 $('cpic').onclick=tap;$('cpic').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap(e)}};

 // a piece in the explorer: every variation that can come up in it, and what you did with it. It starts on the piece's board
 function explore(k,q){const S=x.S(),p=M.castleOf(S,k).l.find(p=>p.key===q.key),l=[...p.t.map(t=>p.built?{...t,ok:true}:t),...M.linesOf(S,p)],f=p.left.length?M.next(S,p):l[0];
  x.analyse({main:f.path,at:p.path.length,me:f.me,back:'opening',tree:chart(S,p,l),next:[p.left.length?'Climb':'Climb again',()=>climb(k,p.key)]})}
 // the tree for it. A position has one node, however you get there. tag: the status, note: a sentence with your side and how many variations are behind the move
 function chart(S,p,l){const lost=S.lo.filter(o=>o.m.length>=p.path.length&&p.path.every((u,i)=>o.m[i].slice(0,4)===u)),{next,on}=M.atlas(p),N=new Map(),L=new Map(),got=new Set(),node=id=>N.get(id)||N.set(id,{m:{},did:{}}).get(id),name=id=>on.has(id)&&!STEP.has(B.nameOf(id))?B.nameOf(id):'';
  const fresh=(id,to)=>name(to)&&name(to)!==B.nameOf(id)||leads(to),leads=id=>{if(!L.has(id)){L.set(id,false);L.set(id,Object.values(next.get(id)||{}).some(to=>fresh(id,to)))}return L.get(id)};
  for(const[id,m]of next)for(const u in m)if(fresh(id,m[u]))(node(id).m[u]=node(m[u])).tag=[.5,'new','','Not played yet'];
  const walk=(path,f)=>{let id=0;path.forEach((u,i)=>{const to=B.kids(id).find(e=>e.m===u)?.to;if(!to)return id=-1;f(node(id).m[u]=node(to),i,to);id=to})},put=(n,t,me)=>{if(!n.tag||t[0]>n.tag[0])n.tag=t;(n.did[t[2]||t[3]]??=new Set()).add(WHO[me])};
  for(const t of l)walk(t.path,(n,i,id)=>{const mine=(i%2?'b':'w')===t.me;if(t.ok)got.add(name(id));put(n,t.ok?mine?[3,'ok','','Played']:[4,'ok','','Answered']:mine?[5,'open','On the way']:[6,'open','To answer'],t.me)});
  for(const o of lost)if(o.m.length)walk(o.m,(n,i)=>{if(i===o.m.length-1||n.tag?.[1]!=='ok')put(n,[7,'lost','Lost here'],o.w)});
  const SAY={'Lost here':'You made a mistake after this as','To answer':'Still to answer as','On the way':'Leads to a line you still miss as',Played:'Played as',Answered:'Answered as'};
  for(const[id,n]of N)n.note=()=>{const all=new Set(),seen=new Set([n]),go=(id)=>{if(name(id))all.add(name(id));for(const u in N.get(id)?.m){const e=B.kids(id).find(e=>e.m===u),c=N.get(e?.to);if(c&&!seen.has(c)){seen.add(c);go(e.to)}}};go(id);
   const w=n.tag?.[2]||n.tag?.[3],say=w in SAY?[w,...w==='Played'&&n.did.Answered?['Answered']:w==='Answered'&&n.did.Played?['Played']:[]].map((w,i)=>`${i?SAY[w].toLowerCase():SAY[w]} ${[...n.did[w]].join(' and ')}`).join(', '):'Not played yet';
   return`${say}.${all.size>1?` ${[...all].filter(z=>S.vd[z]||got.has(z)).length} of ${all.size} variations found.`:''}`};
  return node(0)}

 /* a climb. script: the moves of the last try, which the other side repeats as long as you do. Without it the climb goes for what is missing */
 async function climb(k,key,again){shut();try{await book()}catch{return x.toast('The opening book didn\'t load. Reopen the game to try again.')}
  fish.start();const S=x.S(),p=M.castleOf(S,k).l.find(p=>p.key===key),t=again||M.next(S,p),me=t.me,V=M.side(S,me);
  const g=x.begin(new Chess(),me,{cl:true,k,p,me,V,script:t.path,id:0,mv:[],kn:0,n:0,good:0,name:'',part:'',fresh:[]});look=null;at=-1;
  $('pt').textContent='Climb';$('pr').textContent=WHO[me];$('hud').hidden=true;banner(`${MAT[k].k} castle`,p.name);x.acts();
  // first the way to the piece's board
  if(p.path.length)x.say(p.name,'Watch how it starts.');for(const u of p.path){await wait(g.mv.length?420:700);if(!live(g))return;const m=put(g.ch,u);g.mv.push(u);g.id=B.kids(g.id).find(e=>e.m===u).to;g.lm=m;g.name=B.nameOf(g.id)||g.name;show(m);x.snd.move()}
  g.kn=g.mv.length;g.part=fam(g.name||p.name);const n=B.nameOf(g.id);if(n&&!STEP.has(n)&&!S.vd[n]){g.fresh.push(n);banner('New opening',p.name,'new')}
  if(p.path.length)await wait(500);if(live(g))turn(g)}
 function banner(a,b,c=''){$('cb').hidden=false;$('cb').className=c;$('cb').innerHTML=`<small>${esc(a)}</small><b>${esc(b)}</b>`}
 function push(g,u,inside){const e=B.kids(g.id).find(e=>e.m===u.slice(0,4)),m=put(g.ch,u);g.mv.push(u);g.id=e?e.to:-1;if(inside)g.kn=g.mv.length;const n=B.nameOf(g.id);
  if(n&&n!==g.name){g.name=n;if(inside){if(!g.part||!STEP.has(n))g.part=fam(n);const S=x.S();if(!STEP.has(n)&&!S.vd[n]&&!g.fresh.includes(n)){g.fresh.push(n);banner(n.includes(': ')?`Discovered in the ${fam(n)}`:'Discovered',short(n),'new');return m}}
   banner(n.includes(': ')?fam(n):'Opening',short(n))}
  return m}
 const show=m=>{x.sync(m);x.last(m)};
 // d: how many moves have been played since the piece's board
 const since=g=>g.mv.length-g.p.path.length;
 function turn(g){if(g.ch.isGameOver())return end(g,true);if(g.ch.turn()!==g.me)return reply(g);
  g.on=true;g.last=!M.yours(g.id).length;const o=g.lm,mine=!since(g)&&o&&o.color===g.me;
  x.say(o&&!mine?`They played ${spoken(o)}`:'Your turn',g.last?'The known moves end here. Finish with a good move of your own.':g.p.rest&&since(g)<2?`Your move ${g.n+1} of ${M.MOVES}. Play something that has no block of its own.`:`Your move ${g.n+1} of ${M.MOVES}. What do you play?`);x.acts()}
 // the other side: the script, else what leads to a missing line, else any usual reply
 async function reply(g){g.on=false;const l=M.replies(g.p,since(g),g.id);if(!l.length)return end(g,true,g.mine);x.acts();x.say('They\'re thinking…','');await wait(650);if(!live(g))return;
  const same=t=>g.mv.every((m,i)=>m.slice(0,4)===t[i]?.slice(0,4)),n=g.mv.length,all=B.kids(g.id);let u=same(g.script)&&all.find(e=>e.m===g.script[n]?.slice(0,4))?.m;
  if(!u){const to=new Set(M.lines(g.p,g.V).filter(t=>!t.ok&&same(t.path)).map(t=>t.path[n])),a=l.filter(e=>to.has(e.m)),b=l.filter(e=>M.grow(g.p,g.V,e.to,M.MOVES-g.n,1,[...g.mv,e.m]).some(t=>!t.ok)),o=a.length?a:b.length?b:l;let r=Math.random()*o.reduce((s,e)=>s+e.p,0),i=0;while(i<o.length-1&&(r-=o[i].p)>0)i++;u=o[i].m}
  g.lm=push(g,u,true);show(g.lm);x.snd.move();turn(g)}
 async function move(u){const g=x.G();if(!g.on)return;g.on=false;const fen=g.ch.fen(),b=B.kids(g.id).find(e=>e.m===u.slice(0,4)),bad=b&&M.trap(g.id,b);
  if(b&&!bad){const out=M.leaves(g.p,since(g),b);g.good++;g.n++;show(g.mine=push(g,u,!out));x.snd.move();x.mark('good',u.slice(2,4));return out?end(g,false,g.mine,'That is another opening, with a block of its own. Here you need something rarer.'):g.n<M.MOVES?turn(g):end(g,true,g.mine)} // any sound book move will do, however rare
  // outside the book: Stockfish has the word
  const m=push(g,u,false);show(m);x.snd.move();x.acts();x.say(`${cap(spoken(m))}…`,'Checking it with Stockfish.');
  const kid=bad&&B.kids(g.id)[0]?.m,v=await weigh(fen,u,g.mv.slice(0,-1),bad?0:LIMIT,kid);if(!live(g))return;
  if(!v.blind&&(bad||v.cost>=LIMIT)||v.blind&&bad)return lose(g,m,v);
  g.good++;g.own=true;const met=g.kn>g.p.path.length;end(g,met,m,g.last?'You made it to the end of the known moves.':met?'It isn\'t in the book, so your climb ends here. It counts.':'It isn\'t in the book, so there are no known replies to meet. Try a known move first.')}
 // a climb that went all the way answers its line. p: its piece now, news: was a reply answered, other: a line you never played before, built: the pieces that stand now, up: a castle that is finished
 function pay(g,done){const S=x.S();for(const n of g.fresh)S.vd[n]=1;x.tick();look=g.k;if(!done)return{up:-1,built:[]};S.lo=S.lo.filter(o=>o.w!==g.me||!o.m.every((u,i)=>u===g.mv[i])); // went past the mistake and to the end
  if(g.part){const key=`${g.k}|${g.part}`;S.cc[key]=(S.cc[key]||0)+1}
  const line=g.me+g.mv.slice(0,g.kn).map(u=>u.slice(0,4)).join('')+(g.own?'*':''),other=!S.ln[line];S.ln[line]=Date.now();
  const built=g.k<S.own?[]:M.raise(S,g.k),p=M.castleOf(S,g.k).l.find(p=>p.key===g.p.key);grew={k:g.k,b:blocks(S,g.k,[p,...built])};return{p,news:p.got>g.p.got,other,built,up:tally(S)}}
 const game=(g,next)=>['Explore',()=>x.analyse({fen:new Chess().fen(),main:g.mv,at:g.mv.length-1,me:g.me,hunt:true,next,tree:playedTree(g.mv,g.me)})];
 function after(g,r,again){x.acts(game(g,again),['Castle',()=>x.show('openings')],[...again,1]);x.gain(4+g.good+(g.fresh.length?4:0));
  if(r.up>=0)party(r.up);else if(r.built.length){x.confetti();for(const p of r.built)x.toast(`${p.name} is built`)}x.badges();x.save()}
 function party(up){x.confetti();x.snd.up();x.pop(picture(up),`${MAT[up].k} castle built!`,up<7?`It stands whole on your home screen. Next comes ${MAT[up+1].k.toLowerCase()}, with new openings.`:'All eight castles stand. You made it to the very top.','Keep climbing')}
 function end(g,done,m,note=''){g.on=false;const S=x.S(),r=pay(g,done);if(done)S.ow++;x.snd.good();if(m)x.mark('good',m.to);const n=g.fresh.length;
  const p=r.p,stands=p&&(p.built||g.k<S.own),now=r.built.some(q=>q.key===g.p.key);
  p?banner(`${p.name}, as ${WHO[g.me]}`,now?'Piece built!':r.news?'Reply answered!':stands?'Climbed again':r.other?'Another good way':'You had answered this one',now||r.news?'new':''):banner(g.p.name,'Not counted');
  x.say(m?`${cap(spoken(m))}. Good move!`:'You made it to the end!',[note,p&&!stands&&!r.news&&r.other?'You had answered this with another move. Staying with one move finishes the piece sooner.':'',p&&!stands?`${p.got} of ${p.all} answered.`:'',`${num(g.good,'good move')}${n?` and ${num(n,'discovery').replace('discoverys','discoveries')}`:''}.`].filter(Boolean).join(' '));
  after(g,r,[p?stands?'Climb again':'Next reply':'Try again',()=>climb(g.k,g.p.key)])}
 function lose(g,m,v){g.on=false;const S=x.S(),r=pay(g,false),mv=g.mv.slice(0,-1);S.ol++;S.lo=[...S.lo.filter(o=>o.w!==g.me||!o.m.every((u,i)=>u===mv[i])),{w:g.me,m:mv}].slice(-60);if(!S.om.some(o=>o.m.join()===mv.join()))S.om=[...S.om,{t:'',w:g.me,m:mv}].slice(-60);x.snd.bad();x.shake();x.mark('bad',m.to);if(v.reply)x.draw([[v.reply,'#ff5b3e']]);
  banner('Climb over','Try this line again','no');x.say(`${cap(spoken(m))} ${v.cost<COST&&!v.blind?'isn\'t good enough':'is a mistake'}`,`${v.text||'It costs more than half a pawn.'}${v.better?` Better was ${v.better}.`:''}`,'sad');after(g,r,['Try again',()=>climb(g.k,g.p.key,{me:g.me,path:mv})])}
 return{page,move,sync}}
