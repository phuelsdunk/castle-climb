// The castle: play any opening. A castle holds the book moves of one rarity, cut into pieces (pieces.js); a climb to the end of the known moves covers a line and builds its piece.
// A climb ends when the castle's moves run out and you find a good move yourself, when you leave them, or when you make a mistake.
import {Chess} from './chess.js';
import * as fish from './fish.js';
import {explain,spoken,play as put} from './explain.js';
import {weigh} from './openings.js';
import {MAT,RARE,inside,where,picture} from './castle.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),cap=s=>s[0].toUpperCase()+s.slice(1),short=n=>n.includes(': ')?n.split(': ')[1].split(', ').pop():n,num=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
export const fam=n=>n.split(': ')[0];
export const STEP=new Set(["King's Pawn Game","Queen's Pawn Game","King's Knight Opening",'Indian Defense',"King's Knight Opening: Normal Variation",'Indian Defense: Normal Variation']); // names that are only on the way to an opening
export const COST=8.5; // points of winning chance, about a pawn in an even game
export const climbs=(S,f)=>Object.keys(S.cc).reduce((a,k)=>a+(k.slice(2)===f?S.cc[k]:0),0); // good climbs in an opening, in all castles

const WHO={w:'White',b:'Black'},list=l=>[...new Set(l)],title=p=>{const l=list(p.at.map(x=>x.name));return l.slice(0,2).join(', ')+(l.length>2?` and ${l.length-2} more`:'')};
export function castles(x){const{$}=x;let B=null,M=null,look=null,at=-1,grew=null;const live=g=>g===x.G();
 const book=async()=>{if(!M){const m=await import('./pieces.js');B=await import('./book.js');M=m}settle()};
 // brings a save up to date: climbs from before the pieces, and the drawing of the castle being built
 function settle(){const S=x.S();if(S.lv&&(S.own>7||S.pb[S.own]))return;if(!S.lv){M.adoptClimbs(S);S.lv=1}tally(S);x.save()}
 function tally(S){let up=-1;while(S.own<8){const F=S.pb[S.own]=M.castleOf(S,S.own).l.map(p=>p.f);if(F.some(f=>f<1))break;up=S.own++}return up}
 async function sync(){const S=x.S();if(!Object.keys(S.cc).length&&!Object.keys(S.ln).length){S.lv=1;return}if(S.lv&&(S.own>7||S.pb[S.own]))return;try{await book();return true}catch{}}

 /* the castle's page */
 function page(){const S=x.S(),w=where(S.own),top=w.k;if(look===null||look>top)look=top;const k=look,whole=k<S.own,m=MAT[k];
  if(!M)book().then(()=>{if(!$('openings').hidden)page()},()=>{});
  const l=M?M.castleOf(S,k).l:[],F=M?l.map(p=>p.f):S.pb[k]||[],n=F.filter(f=>f>=1).length,f=where(k,F).f;
  $('ch').textContent=`${m.k} castle`;$('cprev').disabled=k<1;$('cnext').disabled=k>=top;let up=-1;if(grew&&grew.k===k&&M)up=at=l.findIndex(p=>p.i===grew.i);if(M)grew=null;$('cpic').innerHTML=inside(k,F,whole,at,up);
  $('cpt').textContent=whole?'This castle stands.':`${n} of ${$('cpic').querySelectorAll('.part').length} pieces built`;$('cbar').hidden=whole;$('cbi').style.cssText=`width:${100*f}%;background:${m.a}`;
  $('crare').textContent=`Moves seen in at least 1 of ${RARE[k].toLocaleString('en')} games. A piece is built when you have a good answer to every reply in it, as White and as Black. Tap one to see what's missing.`;
  const p=l[at];$('cl').hidden=!p;if(p)$('cl').innerHTML=bubble(p,whole,m,Object.keys(S.vd));point();
  $('cfix').hidden=!S.om.length;$('cfixn').textContent=S.om.length}
 function bubble(p,whole,m,all){
  if(whole||p.f>=1){const fs=list(p.at.map(o=>fam(o.name))),v=list(all.filter(z=>z.includes(': ')&&fs.includes(fam(z))).map(short)).reverse();return`<b>${esc(title(p))}</b><small>Built${v.length?`. You found ${v.slice(0,4).map(esc).join(', ')}${v.length>4?` and ${v.length-4} more`:''}`:''}</small>`}
  const n=me=>num(p[me].all,'climb');if(!p.f)return`<b>Not found yet</b><small>Starts with ${esc(said(0,B.pathTo(p.at[0].id).slice(0,4)))}</small><small>${n('w')} as White, ${n('b')} as Black</small>`;
  const row=me=>`<span class="sd">${WHO[me]}<span><i style="width:${100*p[me].done/p[me].all}%;background:${m.b}"></i></span>${p[me].done} of ${p[me].all}</span>`,
   miss=me=>{const l=p[me].left;return l.length?`<small><strong>Missing as ${WHO[me]}:</strong> ${l.slice(0,2).map(t=>esc(what(p,t))).join('; ')}${l.length>2?`; ${l.length-2} more`:''}</small>`:''};
  return`<b>${esc(title(p))}</b>${row('w')}${row('b')}${miss('w')}${miss('b')}`}
 // moves in words, from a position of the book
 function said(id,mv){const c=new Chess();for(const u of B.pathTo(id))put(c,u);return mv.map(u=>spoken(put(c,u))).join(', ')}
 // a line that is missing: its opening where the piece has several, then the last replies that lead there
 const what=(p,t)=>[p.at.length>1||!t.via.length?short(t.at.name):'',t.via.slice(-2).map(([id,u])=>said(id,[u])).join(', then ')].filter(Boolean).join(': ');
 // put the bubble above its chunk, or below where there is no room, with its tip on the chunk
 function point(){if(at<0)return;const t=$('cl'),o=$('cbox').getBoundingClientRect(),p=$('cpic').querySelector(`[data-p="${at}"]`).getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight,x=p.left+p.width/2-o.left,left=Math.max(10,Math.min(o.width-w-10,x-w/2)),above=p.top-o.top-h-13;
  t.className=above>=4?'':'low';t.style.left=left+'px';t.style.top=(above>=4?above:p.bottom-o.top+13)+'px';t.style.setProperty('--tip',Math.max(14,Math.min(w-14,x-left))+'px')}
 addEventListener('resize',()=>{if(at>=0&&!$('openings').hidden)point()});
 const turnTo=d=>{look+=d;at=-1;page()};$('cprev').onclick=()=>turnTo(-1);$('cnext').onclick=()=>turnTo(1);
 const tap=e=>{const p=e.target.closest('[data-p]')?.dataset.p;if(p===undefined)return;at=at===+p?-1:+p;page();$('cpic').querySelector(`[data-p="${p}"]`).focus({preventScroll:true})};
 $('cpic').onclick=tap;$('cpic').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap(e)}};
 const any=()=>start();$('cplay').onclick=any;

 /* a climb. script: the moves of the last try, which the other side repeats as long as you do */
 async function start(me,script=[]){try{await book()}catch{return x.toast('The opening book didn\'t load. Reopen the game to try again.')}
  fish.start();const S=x.S(),k=where(S.own).k,C=M.castleOf(S,k);
  if(!me){const n=s=>C.l.reduce((a,p)=>a+p[s].all-p[s].done,0),w=n('w'),b=n('b');me=Math.random()*(w+b||1)<(w+b?w:.5)?'w':'b'} // the side with more to do comes up more
  const g=x.begin(new Chess(),me,{cl:true,k,C,me,script,id:0,mv:[],kn:0,inn:false,good:0,name:'',part:'',fresh:[]});look=null;at=-1;
  $('pt').textContent='Climb';$('pr').textContent=me==='w'?'White':'Black';$('hud').hidden=true;banner(`${MAT[g.k].k} castle`,'Play any opening');turn(g)}
 function banner(a,b,c=''){$('cb').hidden=false;$('cb').className=c;$('cb').innerHTML=`<small>${esc(a)}</small><b>${esc(b)}</b>`}
 function push(g,u,inside){const e=B.kids(g.id).find(e=>e.m===u.slice(0,4)),m=put(g.ch,u);g.mv.push(u);g.id=e?e.to:-1;if(inside){g.kn=g.mv.length;g.inn||=M.isStart(g.k,g.id)}const n=B.nameOf(g.id);
  if(n&&n!==g.name){g.name=n;if(inside){if(!g.part||!STEP.has(n))g.part=fam(n);const S=x.S();if(!STEP.has(n)&&!S.vd[n]&&!g.fresh.includes(n)){g.fresh.push(n);banner(n.includes(': ')?`Discovered in the ${fam(n)}`:'Discovered',short(n),'new');return m}}
   banner(n.includes(': ')?fam(n):'Opening',short(n))}
  return m}
 const show=m=>{x.sync(m);x.last(m)};
 async function turn(g){if(g.ch.isGameOver())return end(g,true);const l=M.open(g.k,g.id,g.me);
  if(g.ch.turn()===g.me){g.on=true;g.last=!l.length;const o=g.lm;x.say(o?`They played ${spoken(o)}`:`You start as White`,g.last?'The known moves end here. Finish with a good move of your own.':o?'What do you play?':'Play what you like. Your opponent answers with usual moves.');x.acts();return}
  g.on=false;if(!l.length)return end(g,true,g.mine);x.acts();g.mv.length?x.say('They\'re thinking…',''):x.say('They start as White','Watch their first move.');await wait(g.mv.length?650:900);if(!live(g))return;
  let u=g.script[g.mv.length];if(!u||!g.mv.every((m,i)=>m===g.script[i])||!l.some(e=>e.m===u)){const S=x.S(),to=M.wanted(g.k,g.id,g.me,g.C.V,g.inn),o=to.length?to:l,v=o.map(e=>{const n=B.nameOf(e.to);return e.n**.7*(n&&!S.vd[n]?1.6:1)});let r=Math.random()*v.reduce((a,b)=>a+b,0),i=0;while(i<o.length-1&&(r-=v[i])>0)i++;u=o[i].m} // towards what is missing
  g.lm=push(g,u,true);show(g.lm);x.snd.move();turn(g)}
 async function move(u){const g=x.G();if(!g.on)return;g.on=false;const fen=g.ch.fen(),l=M.open(g.k,g.id,g.me),e=l.find(e=>e.m===u.slice(0,4)),b=B.kids(g.id).find(e=>e.m===u.slice(0,4)),bad=b&&M.trap(g.id,b);
  if(e&&!bad){g.good++;show(g.mine=push(g,u,true));x.snd.move();x.mark('good',u.slice(2,4));return turn(g)}
  // outside the castle: Stockfish has the word
  const m=push(g,u,false);show(m);x.snd.move();x.acts();x.say(`${cap(spoken(m))}…`,'Checking it with Stockfish.');
  const kid=bad&&B.kids(g.id)[0]?.m,v=await weigh(fen,u,g.mv.slice(0,-1),bad?0:COST,kid);if(!live(g))return;
  if(!v.blind&&(bad||v.cost>=COST)||v.blind&&bad)return lose(g,m,v);
  g.good++;const k=b?RARE.findIndex(r=>b.n>=M.T/r):-1;end(g,!l.length,m,l.length?k<0?'It\'s too rare for any castle, so the climb ends here.':`It's a rarer move: you'll meet it in the ${MAT[k].k.toLowerCase()} castle. The climb ends here.`:'')}
 // a climb that went all the way covers its line. p: the piece it helped, built: is that piece whole now, up: a castle that is finished
 function pay(g,done){const S=x.S();for(const n of g.fresh)S.vd[n]=1;x.tick();if(!done)return{up:-1};
  if(g.part){const key=`${g.k}|${g.part}`;S.cc[key]=(S.cc[key]||0)+1}
  const old=new Map(g.C.l.map(p=>[p.i,p])),n=g.mv.slice(0,g.kn),ids=new Set();let id=0;for(const u of n){id=B.kids(id).find(e=>e.m===u.slice(0,4)).to;ids.add(id)}
  if(!g.C.V[g.me].see(id).ok)S.ln[g.me+n.map(u=>u.slice(0,4)).join('')]=1;
  const l=M.castleOf(S,g.k).l,o=q=>old.get(q.i)[g.me],got=l.filter(q=>q[g.me].done>o(q).done||q[g.me].ok&&!o(q).ok),p=got.find(q=>q.at.some(a=>ids.has(a.id)))||got[0];
  if(p){grew={k:g.k,i:p.i};look=g.k}return{p,built:p?.f>=1,up:tally(S)}}
 const game=(g,next)=>['Explore',()=>x.analyse({fen:new Chess().fen(),main:g.mv,at:g.mv.length,me:g.me,next})];
 function after(g,r,again){x.acts(game(g,again),['Castle',()=>x.show('openings')],[...again,1]);x.gain(4+g.good+(g.fresh.length?4:0));
  if(r.up>=0){x.confetti();x.snd.up();x.pop(picture(r.up),`${MAT[r.up].k} castle built!`,r.up<7?`It stands whole on your home screen. Next comes ${MAT[r.up+1].k.toLowerCase()}, with rarer moves.`:'All eight castles stand. You made it to the very top.','Keep climbing')}
  else if(r.built)x.toast('A piece of your castle is built');x.badges();x.save()}
 function end(g,done,m,note=''){g.on=false;const S=x.S(),r=pay(g,done);if(done)S.ow++;x.snd.good();if(m)x.mark('good',m.to);const n=g.fresh.length;
  const p=r.p,s=p?.[g.me];p?banner(`${title(p)}, as ${WHO[g.me]}`,r.built?'Piece built!':s.ok?`${WHO[g.me]} side done`:`${s.done} of ${s.all}`,'new'):banner(g.name?short(g.name):'Climb done',done?'You had covered this line':'Not a known line');const why=`${num(g.good,'good move')}${n?` and ${num(n,'discovery').replace('discoverys','discoveries')}`:''}.`;
  x.say(m?`${cap(spoken(m))}. Good move!`:'You made it to the end!',[done&&m?'You made it to the end of the known moves.':'',note,why].filter(Boolean).join(' '));after(g,r,['Play again',any])}
 function lose(g,m,v){g.on=false;const S=x.S(),r=pay(g,false),mv=g.mv.slice(0,-1);S.ol++;if(!S.om.some(o=>o.m.join()===mv.join()))S.om=[...S.om,{t:'',w:g.me,m:mv}].slice(-60);x.snd.bad();x.shake();x.mark('bad',m.to);if(v.reply)x.draw([[v.reply,'#ff5b3e']]);
  banner('Climb over','Try this line again','no');x.say(`${cap(spoken(m))} is a mistake`,`${v.text||'It costs about a pawn or more.'}${v.better?` Better was ${v.better}.`:''}`,'sad');after(g,r,['Try again',()=>start(g.me,mv)])}
 return{page,start,move,sync}}
