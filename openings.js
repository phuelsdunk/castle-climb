// Opening towers. Each opening is a tower of 3 floors: play 6, 10, then 15 good moves in a row to build them.
// Book moves are good. Any other move is judged by Stockfish: a real mistake ends the climb and is kept for "Fix opening mistakes".
import {Chess} from './chess.js';
import * as fish from './fish.js';
import {explain,spoken,play as put} from './explain.js';
import {tower,MAT} from './castle.js';
let B=null;const book=async()=>B??=await import('./book.js');
const FLOOR=[6,10,15],XP=[15,25,40],LIMIT=5.5; // LIMIT: points of winning chance a move may cost, about 0.6 pawns in an equal position
const TOP=['Italian Game','Ruy Lopez','Sicilian Defense','French Defense','Caro-Kann Defense',"Queen's Gambit Declined",'London System','Slav Defense',"King's Indian Defense",'Nimzo-Indian Defense','Scotch Game','Vienna Game','Scandinavian Defense',"Queen's Gambit Accepted",'Semi-Slav Defense','Grünfeld Defense','English Opening','Catalan Opening','Dutch Defense','Pirc Defense',"King's Gambit Accepted",'Four Knights Game',"Petrov's Defense",'Alekhine Defense','Réti Opening'];
const esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),wait=ms=>new Promise(r=>setTimeout(r,ms)),pick=a=>a[Math.random()*a.length|0];
const pawns=cp=>Math.abs(cp)>=2500?'mate for '+(cp>0?'White':'Black'):(cp>0?'+':cp<0?'−':'')+(Math.abs(cp)/100).toFixed(1);

// what a move costs, by Stockfish: {cost, cp, text, best, better, reply}, or {blind} where it can't run. at: from this cost on it is a mistake. reply: the answer to explain it with
export async function weigh(fen,u,past,at,reply){let a=await fish.sure(fen,900),b=a&&await fish.sure(fen,900,u);if(!b)return{blind:true,cost:0,text:''};
 const price=()=>fish.chance(Math.max(a.cp,b.cp))-fish.chance(b.cp);if(Math.abs(price()-at)<3){a=await fish.sure(fen,2500,undefined,22,16)||a;b=await fish.sure(fen,2500,u,22,16)||b} // a close call gets a longer look
 const cost=price(),o={cost,cp:Math.max(a.cp,b.cp)-b.cp,best:a.best,text:'',better:''};try{const c=new Chess(fen);put(c,u);const end=c.isGameOver(),z=end?null:await fish.sure(c.fen(),1000,reply)||await fish.sure(c.fen(),1000),e=explain(Chess,fen,u,a,z,{past,bad:cost>=at,seed:past.length});o.text=e.text;o.reply=z?.pv[0]?.slice(0,4);
  if(a.best&&a.best!==u)o.better=spoken(put(new Chess(fen),a.best))}catch{}return o}

export function openings(x){ // x: what app.js lends: $, S(), G(), save, say, acts, begin, sync, last, mark, clr, snd, gain, tick, badges, confetti, pop, piece, face, show, view, toast
 const{$}=x,won=t=>x.S().op[t]||0;
 // a few lines have a famous name and are still bad: they count as book only on the way to an opening that you chose
 const weak=(g,e)=>{const s=g.ch.turn()==='w'?1:-1;return fish.chance(s*B.evalOf(g.id))-fish.chance(s*B.evalOf(e.to))>=10};
 const next=g=>B.kids(g.id).filter(e=>g.ex||(g.there?!weak(g,e):g.route.way.has(e.to)));
 const good=g=>g.mv.filter((_,i)=>(i%2?'b':'w')===g.me).length;
 const san=(g,u)=>{const m=g.ch.move({from:u.slice(0,2),to:u.slice(2,4),promotion:'q'});g.ch.undo();return m.san};
 const goalOf=(t,f)=>Math.max(FLOOR[f],t?Math.ceil(B.depth[B.rootOf(t)]/2)+3*(f+1):0);
 const sideOf=t=>B.families[t]&&/Defen[sc]e/.test(t)?'b':!t||B.depth[B.rootOf(t)]%2?'w':'b'; // you play the side that makes the opening
 const live=g=>g===x.G();

 /* the towers. A family's size, its number of named lines, sets the material and the height. The first 3 floors are climbs with 6, 10 and 15 good moves;
    each floor above needs another of its variations. The free climb is diamond: above its 3 climbs it needs other openings */
 let q='',V=null;const EXTRA=[0,1,2,3,4,5,7,9],open=new Set(),shown=new Set([6]);
 const tier=t=>!t?7:B.families[t]?[3,6,12,25,50,100].filter(k=>B.families[t].n>=k).length:B.names.filter(n=>n===t||n.startsWith(t+',')).length>=8?1:0;
 const vars=t=>{if(!V){V={};for(const n of B.names){const[f,r]=n.split(': ');if(r){const v=f+': '+r.split(',')[0];(V[f]??=[]).includes(v)||V[f].push(v)}}}return V[t]||[]};
 const total=t=>3+(!t?9:B.families[t]?Math.min(EXTRA[tier(t)],vars(t).length):0);
 const built=t=>Math.min(3,won(t))+(!t?Math.min(9,Object.keys(B.families).filter(won).length):B.families[t]?Math.min(total(t)-3,vars(t).filter(won).length):0);
 const row=(t,sub)=>{const n=built(t),N=total(t),v=t&&!sub?vars(t):[],d=t?B.pathTo(B.rootOf(t)):[],c=new Chess(),l=d.map((u,i)=>(i%2?'':i/2+1+'. ')+c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:'q'}).san).join(' ');
  return`<button class="row${sub?' sub':''}" data-o="${esc(t)}">${tower(n,N,tier(t))}<span><b>${esc(sub?t.split(': ')[1]:t||'Free climb')}</b><span class="soft">${t?`${sideOf(t)==='w'?'White':'Black'}: ${l}`:'Any opening you like. The tallest tower of all.'}</span></span><em>${n}/${N}</em></button>`+(v.length?`<button class="grp" data-v="${esc(t)}" aria-expanded="${open.has(t)}">${open.has(t)?'Hide':'Show'} ${v.length} ${v.length===1?'variation':'variations'}</button>${open.has(t)?v.slice().sort((a,b)=>won(b)-won(a)||a.localeCompare(b)).map(y=>row(y,1)).join(''):''}`:'')};
 const ABOUT=['Small openings with a few lines.','A handful of lines.','A bit more to learn.','A good amount to learn.','Big openings.','Very big openings.','The giants, with a hundred lines and more.'];
 function rows(){const S=x.S();if(q){const h=B.search(q);$('towers').innerHTML=h.slice(0,40).map(t=>row(t)).join('')+(h.length?h.length>40?`<p class="soft">${h.length-40} more. Add a word to narrow it down.</p>`:'':'<p class="soft">No opening has that name.</p>');return}
  const by=[[],[],[],[],[],[],[]],top=t=>{const i=TOP.indexOf(t);return i<0?99:i};for(const t in B.families)by[tier(t)].push(t);by.forEach(l=>l.sort((a,b)=>built(b)-built(a)||top(a)-top(b)||B.families[b].n-B.families[a].n));
  $('towers').innerHTML=(S.om.length?`<button class="row" data-fix="1">${x.fixIcon}<span><b>Fix opening mistakes</b><span class="soft">Find a good move to clear them</span></span><em>${S.om.length}</em></button>`:'')+row('')+[6,5,4,3,2,1,0].map(k=>{const on=shown.has(k),l=by[k],mine=l.filter(built);return`<button class="mat" data-m="${k}" aria-expanded="${on}"><i style="background:linear-gradient(90deg,${MAT[k].a} 60%,${MAT[k].b} 60%)"></i><span><b>${MAT[k].k} towers</b><span class="soft">${ABOUT[k]} ${l.length} openings${mine.length?`, ${mine.length} started`:''}.</span></span><em>${on?'−':'+'}</em></button>${(on?l:mine).map(t=>row(t)).join('')}`}).join('')}
 async function list(){const S=x.S(),n=Object.values(S.op).reduce((a,b)=>a+b,0);$('osum').textContent=(n?`${n} ${n===1?'floor':'floors'} climbed. `:'')+'Bigger openings are finer, taller towers. Climb the first three floors, then add more with their variations.';
  if(!B)$('towers').innerHTML='<p class="soft">Opening the book…</p>';try{await book();rows();fish.start()}catch{$('towers').innerHTML='<p class="soft">The opening book didn\'t load. Reopen the game to try again.</p>'}}

 /* a game */
 function setup(o,me){const g=x.begin(new Chess(),me,o);Object.assign(g,{me,id:0,mv:[],name:'',there:!g.route,note:''});return g}
 function push(g,u){const e=B.kids(g.id).find(e=>e.m===u),m=g.ch.move({from:u.slice(0,2),to:u.slice(2,4),promotion:'q'});g.mv.push(u);g.id=e?e.to:-1;g.name=B.nameOf(g.id)||g.name;if(g.route?.doors.has(g.id))g.there=true;if(g.ex)g.side=g.ch.turn();return m}
 function replay(g,l){for(const u of l)g.lastM=push(g,u);x.sync();if(g.lastM)x.last(g.lastM)}
 function play(t,me=sideOf(t)){const f=Math.min(2,won(t)),g=setup({op:true,t,f,route:B.route(t),goal:goalOf(t,f)},me);
  $('pt').textContent=t||'Free climb';$('hud').hidden=false;$('hs').textContent=`Floor ${f+1}`;hud(g);
  tell(g);turn(g)}
 const hud=g=>{const n=Math.min(good(g),g.goal);$('ht').style.width=100*n/g.goal+'%';$('hm').textContent=`${n} of ${g.goal}`;$('pr').textContent=''};
 const menu=g=>x.acts(['Explore',()=>explore(g.mv,g.t)],['Play '+(g.me==='w'?'Black':'White'),()=>play(g.t,g.me==='w'?'b':'w')],['Restart',()=>play(g.t,g.me)]);
 function tell(g,s){x.say(s||(g.ch.turn()===g.me?`Your move as ${g.me==='w'?'White':'Black'}`:'They\'re thinking…'),g.note||g.name||(g.t?`Head for the ${g.t}.`:'Start with any good move.'));menu(g)}
 async function turn(g){ // after each move: won, or the other side's move
  hud(g);if(g.there&&good(g)>=g.goal||g.ch.isGameOver()&&g.ch.turn()!==g.me)return win(g);
  if(g.ch.turn()===g.me){g.on=true;tell(g);return}
  g.on=false;tell(g);await wait(450);if(!live(g))return;let can=next(g),u;const main=!g.there&&B.pathTo(B.rootOf(g.t)); // to a chosen opening by its usual moves
  if(main&&main[g.mv.length]&&g.mv.every((m,i)=>m===main[i]))u=main[g.mv.length];
  else if(can.length){const w=can.map(e=>(e.n+.3)**.75);let r=Math.random()*w.reduce((a,b)=>a+b,0),i=0;while(i<can.length-1&&(r-=w[i])>0)i++;u=can[i].m}
  else{const a=await fish.ask(g.ch.fen(),500);if(!live(g))return;if(!a?.best)return win(g);u=a.best.slice(0,4)}
  const m=push(g,u);x.sync(m);x.last(m);x.snd.move();if(g.ch.isGameOver())return win(g);g.on=true;tell(g)}
 // is the move sound? null: yes. Otherwise what it costs and what was better
 async function judge(g,u){if(B.kids(g.id).some(e=>e.m===u&&!weak(g,e)))return null;const fen=g.ch.fen();let a=await fish.sure(fen,900),b=a&&await fish.sure(fen,900,u);g.blind=!b;if(!b)return null; // no engine, no verdict
  const price=()=>fish.chance(Math.max(a.cp,b.cp))-fish.chance(b.cp);if(price()>=LIMIT-1.5&&price()<LIMIT+6){a=await fish.sure(fen,2500,undefined,22,16)||a;b=await fish.sure(fen,2500,u,22,16)||b} // a close call gets a longer look
  const top=Math.max(a.cp,b.cp),cost=price();if(cost<LIMIT)return null;
  let text='',word='',seen=[];try{const v=g.ch.moves({square:u.slice(0,2),verbose:true}).some(m=>m.to===u.slice(2)&&m.promotion)?u+'q':u,c=new Chess(fen);put(c,v);const after=c.isGameOver()?null:await fish.sure(c.fen(),1000);if(after||c.isGameOver()){const e=explain(Chess,fen,v,a,after,{past:g.mv,bad:true,seed:g.mv.length});text=e.text;word={Blunder:'a blunder',Mistake:'a mistake'}[e.verdict]||'not good enough';seen=after?[[fen,a],[c.fen(),after]]:[[fen,a]]}}catch{}
  return{cost,cp:top-b.cp,best:a.best?.slice(0,4),text,word,seen}}
 async function move(f,t){const g=x.G(),u=f+t;if(!g.on)return;
  g.on=false;const e=next(g).find(e=>e.m===u),other=!e&&!g.there&&B.kids(g.id).find(e=>e.m===u&&!weak(g,e)),name=san(g,u);g.note='';
  if(g.fix)return fixed(g,u,name);
  if(other){const n=B.nameOf(other.to);g.on=true;g.note=`${name} is a book move${n?` (${n})`:''}, but it doesn't lead to the ${g.t}. Try another.`;x.sync();return tell(g,'Different opening')}
  if(!e){x.mark('sel',f,t);x.say('Hmm, '+name+'…','That isn\'t in the book. Checking it with Stockfish.');x.acts()}
  const bad=e?null:await judge(g,u);if(!live(g))return;x.clr('sel');
  if(bad)return lose(g,u,name,bad);
  if(!e&&!g.there){g.on=true;g.note=`${name} is sound, but it doesn't lead to the ${g.t}. Try another.`;return tell(g,'Different opening')}
  const m=push(g,u);x.sync(m);x.last(m);x.mark('good',t);x.snd.move();if(!e)g.note=g.blind?`${name} isn't in the book, and Stockfish can't check it here.`:`${name} isn't in the main book, but Stockfish likes it.`;turn(g)}
 function win(g){g.on=false;const S=x.S(),first=won(g.t)<=g.f,n=first?g.f+1:won(g.t),xp=first?XP[g.f]:8;if(first){S.op[g.t]=n;const f=g.t.split(': ')[0];if(n===1&&f!==g.t&&B.families[f])x.toast(`The ${f} tower grew`)}S.ow++;x.tick();x.snd.good();hud(g);
  x.say(first?`Floor ${g.f+1} built!`:'You win!',`+${xp} XP. ${g.name||'Out of book'}, ${good(g)} good moves.`);
  x.acts(study(g,g.mv,[n>2?'Play again':'Next floor',()=>play(g.t,g.me)]),[n>2?'Play again':'Next floor',()=>play(g.t,g.me),1]);x.gain(xp);if(n>2&&first){x.confetti();if($('pop').hidden)x.pop(tower(built(g.t),total(g.t),tier(g.t)),built(g.t)>=total(g.t)?'Tower complete!':'Three floors climbed!',built(g.t)>=total(g.t)?esc(g.t||'Free climb')+' is yours, every floor of it.':g.t?'To build higher, climb its variations: '+(total(g.t)-built(g.t))+' to go.':'To build higher, climb other openings.','Keep climbing');else x.toast(built(g.t)>=total(g.t)?'Tower complete!':'Three floors climbed!')}x.badges();x.save()}
 // the analysis board with this game on it
 const study=(g,main,next,seen)=>['Explore',()=>x.analyse({fen:new Chess().fen(),main,at:main.length,me:g.me,next,seen,home:'openings'})];
 function lose(g,u,name,bad){const S=x.S(),l=next(g).slice(0,4);S.ol++;if(!S.om.some(o=>o.m.join()===g.mv.join()))S.om=[...S.om,{t:g.t,w:g.me,m:g.mv.slice()}].slice(-60);x.save();
  x.snd.bad();x.shake();x.draw([...(l.length?l.map(e=>e.m):bad.best?[bad.best]:[]).map(m=>[m,'#ffce4a']),[u,'#ff5b3e']]);x.mark('bad',u.slice(0,2),u.slice(2));
  const what=bad.word?bad.word:bad.cost>=15?'a blunder':bad.cost>=10?'a mistake':bad.cost?'an inaccuracy':'not in the book',how=bad.text?bad.text+' ':bad.cp>=2000?'It loses by force. ':bad.cp?`It costs about ${(bad.cp/100).toFixed(1)} pawns. `:'',better=l.length?'Book: '+l.map(e=>san(g,e.m)).join(', ')+'.':bad.best?'Better: '+san(g,bad.best)+'.':'';
  x.say(`${name} is ${what}. You lose.`,how+better,'sad');x.acts(study(g,[...g.mv,u],['Try again',()=>play(g.t,g.me)],bad.seen),['Try again',()=>play(g.t,g.me),1])}

 /* mistakes to fix: find a good move in a position that was lost before */
 async function fix(){try{await book()}catch{return x.toast('The opening book didn\'t load. Reopen the game to try again.')}fish.start();const S=x.S(),o=pick(S.om);if(!o){x.show('openings');x.toast('No opening mistakes left');return}
  const g=setup({op:true,fix:o,ex:false,t:o.t,route:null},o.w);replay(g,o.m);g.on=true;$('hud').hidden=true;$('pt').textContent='Fix opening mistakes';$('pr').textContent=`${S.om.length} left`;
  x.say('You slipped here. What\'s better?',g.name);x.acts(['Show answer',()=>{answer(g);x.acts(['Next',fix,1])}],['Explore',()=>explore(g.mv,g.t)])}
 async function answer(g){g.on=false;const l=next(g).slice(0,4);if(l.length){x.draw(l.map(e=>[e.m,'#ffce4a']));x.say('Any of these','Book: '+l.map(e=>san(g,e.m)).join(', ')+'. This one stays on your list.');return}
  const a=await fish.ask(g.ch.fen(),700);if(!live(g))return;if(a?.best){x.draw([[a.best,'#ffce4a']]);x.say(san(g,a.best.slice(0,4)),'Stockfish\'s pick. This one stays on your list.')}else x.say('No answer here','Stockfish can\'t run in this view.')}
 async function fixed(g,u,name){const S=x.S();x.mark('sel',u.slice(0,2),u.slice(2));x.say('Hmm, '+name+'…','Checking it.');const bad=await judge(g,u);if(!live(g))return;x.clr('sel');
  if(bad){x.snd.bad();x.shake();x.say(`${name} isn't it`,bad.text?bad.text+' Try another.':bad.cp?`It costs about ${(bad.cp/100).toFixed(1)} pawns. Try another.`:'That isn\'t in the book. Try another.','sad');g.on=true;return}
  const m=push(g,u);x.sync(m);x.last(m);x.mark('good',u.slice(2));S.om=S.om.filter(o=>o.m.join()!==g.fix.m.join());S.of++;x.tick();x.snd.good();$('pr').textContent=`${S.om.length} left`;x.say('That\'s the one!',`+5 XP. ${name} is ${g.id<0?'sound':'a book move'}.`);x.acts(['Next',fix,1]);x.gain(5);x.badges();x.save()}

 /* the explorer, from a position in an opening */
 const explore=(mv,t='')=>x.analyse({main:mv.slice(),at:mv.length,me:x.flipped()?'b':'w',next:['Climb',()=>play(t)],home:'openings'});
 $('oex').onclick=async()=>{await book();x.analyse({main:[],at:0,me:'w',home:'openings'})};
 // climb an opening by any name it has: the nearest tower with that name
 async function climb(n){await book();play(B.families[n]||!n.includes(': ')?n:n.split(',')[0])}

 $('towers').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,flip=(s,k)=>{s.has(k)?s.delete(k):s.add(k);rows()};if(d.v)flip(open,d.v);else if(d.m)flip(shown,+d.m);else if(b.dataset.fix)fix();else play(b.dataset.o)};
 $('oq').oninput=()=>{q=$('oq').value.trim();if(B)rows()};
 return{list,move,climb,fix,floors:()=>Object.values(x.S().op).reduce((a,b)=>a+b,0)}}
