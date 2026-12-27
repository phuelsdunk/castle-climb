// The castle: play any opening. A castle holds the book moves of one rarity; each good move is a point, and points build the castle.
// A climb ends when the castle's moves run out and you find a good move yourself, when you leave them, or when you make a mistake.
import {Chess} from './chess.js';
import * as fish from './fish.js';
import {explain,spoken,play as put} from './explain.js';
import {weigh} from './openings.js';
import {MAT,RARE,parts,inside,where,picture} from './castle.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),cap=s=>s[0].toUpperCase()+s.slice(1),fam=n=>n.split(': ')[0],short=n=>n.includes(': ')?n.split(': ')[1].split(', ').pop():n,num=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const STEP=new Set(["King's Pawn Game","Queen's Pawn Game","King's Knight Opening",'Indian Defense',"King's Knight Opening: Normal Variation",'Indian Defense: Normal Variation']); // names that are only on the way to an opening
const COST=8.5; // points of winning chance, about a pawn in an even game
export const climbs=(S,f)=>Object.keys(S.cc).reduce((a,k)=>a+(k.slice(2)===f?S.cc[k]:0),0); // good climbs in an opening, in all castles

export const found=(S,k)=>Object.keys(S.cc).filter(c=>+c[0]===k).map(c=>[c.slice(2),S.cc[c]]); // the openings found in a castle, in that order

export function castles(x){const{$}=x;let B=null,T=0,look=null,at=-1,grew=null;const book=async()=>{if(!B){B=await import('./book.js');T=B.kids(0).reduce((a,e)=>a+e.n,0)}return B},live=g=>g===x.G();
 const level=(g,k=g.k)=>B.kids(g.id).filter(e=>e.n>=T/RARE[k]);
 // a book move that costs a pawn or more is still a mistake
 const trap=(g,e)=>{const s=g.ch.turn()==='w'?1:-1;return fish.chance(s*B.evalOf(g.id))-fish.chance(s*B.evalOf(e.to))>=COST};

 /* the castle's page */
 function page(){const S=x.S(),w=where(S.cp),top=w.next<0?7:w.k;if(look===null||look>top)look=top;const k=look,whole=k<=w.own,l=found(S,k),m=MAT[k],all=Object.keys(S.vd);
  $('ch').textContent=`${m.k} castle`;$('cprev').disabled=k<1;$('cnext').disabled=k>=top;const P=parts(k);let up=-1;if(grew&&grew.k===k){up=at=l.findIndex(c=>c[0]===grew.n)%P.length}grew=null;$('cpic').innerHTML=inside(k,l.map(c=>c[1]),whole,at,up);
  $('cpt').textContent=whole?'This castle stands.':`${w.got} of ${w.need} points`;$('cbar').hidden=whole;$('cbi').style.cssText=`width:${100*w.f}%;background:${m.a}`;
  $('crare').textContent=`Moves seen in at least 1 of ${RARE[k].toLocaleString('en')} games. Tap a chunk of the castle to see its opening.`;
  // the bubble for the open chunk. More openings than chunks: they share
  const here=l.map((o,i)=>[...o,i]).filter(o=>o[2]%P.length===at),few=here.length>1?2:4;$('cl').hidden=at<0;
  $('cl').innerHTML=here.length?here.slice(0,3).map(([n,c])=>{const v=[...new Set(all.filter(z=>fam(z)===n&&z!==n).map(short))].reverse(),b=Math.min(3,c);return`<b>${esc(n)}</b><span class="pips" role="img" aria-label="${b} of 3 climbs">${[0,1,2].map(i=>`<i${i<b?` style="background:${m.a};border-color:${m.l}"`:''}></i>`).join('')}</span>${v.length?`<small>${v.slice(0,few).map(esc).join(', ')}${v.length>few?` and ${v.length-few} more`:''}</small>`:''}`}).join(''):whole?'<b>Built with points</b>':'<b>Not found yet</b><small>Play an opening to discover it</small>';point();
  $('cfix').hidden=!S.om.length;$('cfixn').textContent=S.om.length}
 // put the bubble above its chunk, or below where there is no room, with its tip on the chunk
 function point(){if(at<0)return;const t=$('cl'),o=$('cbox').getBoundingClientRect(),p=$('cpic').querySelector(`[data-p="${at}"]`).getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight,x=p.left+p.width/2-o.left,left=Math.max(10,Math.min(o.width-w-10,x-w/2)),above=p.top-o.top-h-13;
  t.className=above>=4?'':'low';t.style.left=left+'px';t.style.top=(above>=4?above:p.bottom-o.top+13)+'px';t.style.setProperty('--tip',Math.max(14,Math.min(w-14,x-left))+'px')}
 addEventListener('resize',()=>{if(at>=0&&!$('openings').hidden)point()});
 const turnTo=d=>{look+=d;at=-1;page()};$('cprev').onclick=()=>turnTo(-1);$('cnext').onclick=()=>turnTo(1);
 const tap=e=>{const p=e.target.closest('[data-p]')?.dataset.p;if(p===undefined)return;at=at===+p?-1:+p;page();$('cpic').querySelector(`[data-p="${p}"]`).focus({preventScroll:true})};
 $('cpic').onclick=tap;$('cpic').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap(e)}};
 const any=()=>start(Math.random()<.5?'w':'b');$('cplay').onclick=any;

 /* a climb. script: the moves of the last try, which the other side repeats as long as you do */
 async function start(me,script=[]){try{await book()}catch{return x.toast('The opening book didn\'t load. Reopen the game to try again.')}
  fish.start();const w=where(x.S().cp),g=x.begin(new Chess(),me,{cl:true,k:w.k,me,script,id:0,mv:[],good:0,name:'',part:'',fresh:[],home:'openings'});look=null;at=-1;
  $('pt').textContent='Climb';$('pr').textContent=me==='w'?'White':'Black';$('hud').hidden=true;banner(`${MAT[g.k].k} castle`,'Play any opening');turn(g)}
 function banner(a,b,c=''){$('cb').hidden=false;$('cb').className=c;$('cb').innerHTML=`<small>${esc(a)}</small><b>${esc(b)}</b>`}
 function push(g,u,inside){const e=B.kids(g.id).find(e=>e.m===u.slice(0,4)),m=put(g.ch,u);g.mv.push(u);g.id=e?e.to:-1;const n=B.nameOf(g.id);
  if(n&&n!==g.name){g.name=n;if(inside){if(!g.part||!STEP.has(n))g.part=fam(n);const S=x.S();if(!STEP.has(n)&&!S.vd[n]&&!g.fresh.includes(n)){g.fresh.push(n);banner(n.includes(': ')?`Discovered in the ${fam(n)}`:'Discovered',short(n),'new');return m}}
   banner(n.includes(': ')?fam(n):'Opening',short(n))}
  return m}
 const show=m=>{x.sync(m);x.last(m)};
 async function turn(g){if(g.ch.isGameOver())return end(g,true);const l=level(g);
  if(g.ch.turn()===g.me){g.on=true;g.last=!l.length;const o=g.lm;x.say(o?`They played ${spoken(o)}`:`You start as White`,g.last?'The known moves end here. Finish with a good move of your own.':o?'What do you play?':'Play what you like. Your opponent answers with usual moves.');x.acts();return}
  g.on=false;if(!l.length)return end(g,true,g.mine);x.acts();g.mv.length?x.say('They\'re thinking…',''):x.say('They start as White','Watch their first move.');await wait(g.mv.length?650:900);if(!live(g))return;
  let u=g.script[g.mv.length];if(!u||!g.mv.every((m,i)=>m===g.script[i])||!l.some(e=>e.m===u)){const S=x.S(),v=l.map(e=>{const n=B.nameOf(e.to);return e.n**.7*(n&&!S.vd[n]?1.6:1)});let r=Math.random()*v.reduce((a,b)=>a+b,0),i=0;while(i<l.length-1&&(r-=v[i])>0)i++;u=l[i].m}
  g.lm=push(g,u,true);show(g.lm);x.snd.move();turn(g)}
 async function move(u){const g=x.G();if(!g.on)return;g.on=false;const fen=g.ch.fen(),l=level(g),e=l.find(e=>e.m===u.slice(0,4)),b=B.kids(g.id).find(e=>e.m===u.slice(0,4)),bad=b&&trap(g,b);
  if(e&&!bad){g.good++;show(g.mine=push(g,u,true));x.snd.move();x.mark('good',u.slice(2,4));return turn(g)}
  // outside the castle: Stockfish has the word
  const m=push(g,u,false);show(m);x.snd.move();x.acts();x.say(`${cap(spoken(m))}…`,'Checking it with Stockfish.');
  const kid=bad&&B.kids(g.id)[0]?.m,v=await weigh(fen,u,g.mv.slice(0,-1),bad?0:COST,kid);if(!live(g))return;
  if(!v.blind&&(bad||v.cost>=COST)||v.blind&&bad)return lose(g,m,v);
  g.good++;const k=b?RARE.findIndex(r=>b.n>=T/r):-1;end(g,!l.length,m,l.length?k<0?'It\'s too rare for any castle, so the climb ends here.':`It's a rarer move: you'll meet it in the ${MAT[k].k.toLowerCase()} castle. The climb ends here.`:'')}
 // points for the good moves, 5 more for something new, and a climb for the opening when it went all the way
 function pay(g,done){const S=x.S(),a=where(S.cp),pts=g.good+(g.good&&g.fresh.length?5:0);for(const n of g.fresh)S.vd[n]=1;S.cp+=pts;const key=`${g.k}|${g.part}`;let built=false;
  if(g.part&&(done||!STEP.has(g.part))&&(g.good||S.cc[key]!==undefined)){const c=S.cc[key]||0;S.cc[key]=c+(done?1:0);if(done){grew={k:g.k,n:g.part};look=g.k}built=done&&c===2}x.tick();const b=where(S.cp);return{pts,built,up:b.own>a.own?b.own:-1}}
 const game=(g,next)=>['Explore',()=>x.analyse({fen:new Chess().fen(),main:g.mv,at:g.mv.length,me:g.me,next,home:'openings'})];
 function after(g,r,again){x.acts(game(g,again),['Castle',()=>x.show('openings')],[...again,1]);x.gain(4+g.good+(g.fresh.length?4:0));
  if(r.up>=0){x.confetti();x.snd.up();x.pop(picture(r.up),`${MAT[r.up].k} castle built!`,r.up<7?`It stands whole on your home screen. Next comes ${MAT[r.up+1].k.toLowerCase()}, with rarer moves.`:'All eight castles stand. You made it to the very top.','Keep climbing')}
  else if(r.built)x.toast(`${g.part}: this chunk is built`);x.badges();x.save()}
 function end(g,done,m,note=''){g.on=false;const S=x.S(),r=pay(g,done);if(done)S.ow++;x.snd.good();if(m)x.mark('good',m.to);const n=g.fresh.length;
  banner(g.name?short(g.name):'Climb done',r.pts?`+${num(r.pts,'point')}`:'No points',r.pts?'new':'');const why=`${num(g.good,'good move')}${n?`, and 5 extra for ${n===1?'a discovery':'discoveries'}`:''}.`;
  x.say(m?`${cap(spoken(m))}. Good move!`:'You made it to the end!',[done&&m?'You made it to the end of the known moves.':'',note,why].filter(Boolean).join(' '));after(g,r,['Play again',any])}
 function lose(g,m,v){g.on=false;const S=x.S(),r=pay(g,false),mv=g.mv.slice(0,-1);S.ol++;if(!S.om.some(o=>o.m.join()===mv.join()))S.om=[...S.om,{t:'',w:g.me,m:mv}].slice(-60);x.snd.bad();x.shake();x.mark('bad',m.to);if(v.reply)x.draw([[v.reply,'#ff5b3e']]);
  banner('Climb over',r.pts?`+${num(r.pts,'point')}`:'No points','no');x.say(`${cap(spoken(m))} is a mistake`,`${v.text||'It costs about a pawn or more.'}${v.better?` Better was ${v.better}.`:''}`,'sad');after(g,r,['Try again',()=>start(g.me,mv)])}
 return{page,start,move}}
