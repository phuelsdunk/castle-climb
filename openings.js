// Opening towers. Each opening is a tower of 3 floors: play 6, 10, then 15 good moves in a row to build them.
// Book moves are good. Any other move is judged by Stockfish: a real mistake ends the climb and is kept for "Fix opening mistakes".
import {Chess} from './chess.js';
import * as fish from './fish.js';
let B=null;const book=async()=>B??=await import('./book.js');
const FLOOR=[6,10,15],XP=[15,25,40],LIMIT=5.5; // LIMIT: points of winning chance a move may cost, about 0.6 pawns in an equal position
const TOP=['Italian Game','Ruy Lopez','Sicilian Defense','French Defense','Caro-Kann Defense',"Queen's Gambit Declined",'London System','Slav Defense',"King's Indian Defense",'Nimzo-Indian Defense','Scotch Game','Vienna Game','Scandinavian Defense',"Queen's Gambit Accepted",'Semi-Slav Defense','Grünfeld Defense','English Opening','Catalan Opening','Dutch Defense','Pirc Defense',"King's Gambit Accepted",'Four Knights Game',"Petrov's Defense",'Alekhine Defense','Réti Opening'];
const esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),wait=ms=>new Promise(r=>setTimeout(r,ms)),pick=a=>a[Math.random()*a.length|0];
const pawns=cp=>Math.abs(cp)>=2500?'mate for '+(cp>0?'White':'Black'):(cp>0?'+':cp<0?'−':'')+(Math.abs(cp)/100).toFixed(1);
// a tower as a picture: n floors built, the rest as a pale outline
export const tower=n=>{const f=i=>{const y=38-i*12,on=i<n;return`<g ${on?'':'opacity=".28"'}><rect x="14" y="${y}" width="24" height="12" fill="${on?'#ff8a62':'#c4e4e4'}"/><path d="M14 ${y}h24" stroke="#5a1a24" stroke-width="${on?2:1}"/>${on?`<rect x="23.500" y="${y+3}" width="5" height="7" rx="2.500" fill="#ffd97a"/>`:''}</g>`};
 return`<svg viewBox="0 0 52 52" aria-hidden="true">${[0,1,2].map(f).join('')}${n>2?'<path d="M11 14V6h5v3h5V6h10v3h5V6h5v8z" fill="#ffce4a"/><path d="M26 6V0l9 3-9 3z" fill="#ff5b3e"/>':''}<rect x="8" y="50" width="36" height="2" rx="1" fill="#ffce4a"/></svg>`};

export function openings(x){ // x: what app.js lends: $, S(), G(), save, say, acts, begin, sync, last, mark, clr, snd, gain, tick, badges, confetti, pop, piece, face, show, view, toast
 const{$}=x,won=t=>x.S().op[t]||0;
 // a few lines have a famous name and are still bad: they count as book only on the way to an opening that you chose
 const weak=(g,e)=>{const s=g.ch.turn()==='w'?1:-1;return fish.chance(s*B.evalOf(g.id))-fish.chance(s*B.evalOf(e.to))>=10};
 const next=g=>B.kids(g.id).filter(e=>g.ex||(g.there?!weak(g,e):g.route.way.has(e.to)));
 const good=g=>g.mv.filter((_,i)=>(i%2?'b':'w')===g.me).length;
 const san=(g,u)=>{const m=g.ch.move({from:u.slice(0,2),to:u.slice(2,4),promotion:'q'});g.ch.undo();return m.san};
 const goalOf=(t,f)=>Math.max(FLOOR[f],t?Math.ceil(B.depth[B.rootOf(t)]/2)+3*(f+1):0);
 const sideOf=t=>!t||B.depth[B.rootOf(t)]%2?'w':'b'; // you play the side that makes the opening
 const live=g=>g===x.G();

 /* the list of towers */
 let q='',all=false;
 const row=t=>{const n=won(t),d=t?B.pathTo(B.rootOf(t)):[],c=new Chess(),l=d.map((u,i)=>(i%2?'':i/2+1+'. ')+c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:'q'}).san).join(' ');
  return`<button class="row" data-o="${esc(t)}">${tower(n)}<span><b>${esc(t||'Free climb')}</b><span class="soft">${t?`${sideOf(t)==='w'?'White':'Black'}: ${l}`:'Any opening you like'}</span></span><em>${n}/3</em></button>`};
 function rows(){const S=x.S();if(q){const h=B.search(q);$('towers').innerHTML=h.slice(0,40).map(row).join('')+(h.length?h.length>40?`<p class="soft">${h.length-40} more. Add a word to narrow it down.</p>`:'':'<p class="soft">No opening has that name.</p>');return}
  const top=TOP.filter(t=>B.families[t]),mine=Object.keys(S.op).filter(t=>t&&!top.includes(t)&&B.names.includes(t)),rest=Object.keys(B.families).filter(t=>!top.includes(t)&&!mine.includes(t)).sort((a,b)=>B.families[b].n-B.families[a].n);
  $('towers').innerHTML=(S.om.length?`<button class="row" data-fix="1">${x.fixIcon}<span><b>Fix opening mistakes</b><span class="soft">Find a good move to clear them</span></span><em>${S.om.length}</em></button>`:'')+row('')+[...mine,...top].map(row).join('')+(all?rest.map(row).join(''):`<button class="pill" id="more" style="width:100%;margin:14px 0">Show ${rest.length} more openings</button>`)}
 async function list(){const S=x.S(),n=Object.values(S.op).reduce((a,b)=>a+b,0);$('osum').textContent=n?`${n} ${n===1?'floor':'floors'} built. Build floors with 6, 10 and 15 good moves in a row.`:'Play 6, 10, then 15 good moves in a row to build a tower\'s three floors.';
  if(!B)$('towers').innerHTML='<p class="soft">Opening the book…</p>';try{await book();rows();fish.start()}catch{$('towers').innerHTML='<p class="soft">The opening book didn\'t load. Reopen the game to try again.</p>'}}

 /* a game */
 function setup(o,me){const g=x.begin(new Chess(),me,o);Object.assign(g,{me,id:0,mv:[],name:'',there:!g.route,note:''});return g}
 function push(g,u){const e=B.kids(g.id).find(e=>e.m===u),m=g.ch.move({from:u.slice(0,2),to:u.slice(2,4),promotion:'q'});g.mv.push(u);g.id=e?e.to:-1;g.name=B.nameOf(g.id)||g.name;if(g.route?.doors.has(g.id))g.there=true;if(g.ex)g.side=g.ch.turn();return m}
 function replay(g,l){for(const u of l)g.lastM=push(g,u);x.sync();if(g.lastM)x.last(g.lastM)}
 function play(t,me=sideOf(t)){const f=Math.min(2,won(t)),g=setup({op:true,t,f,route:B.route(t),goal:goalOf(t,f)},me);
  $('pt').textContent=t||'Free climb';$('hud').hidden=false;$('hs').textContent=`Floor ${f+1}`;hud(g);
  tell(g);turn(g)}
 const hud=g=>{const n=Math.min(good(g),g.goal);$('ht').style.width=100*n/g.goal+'%';$('hm').textContent=`${n} of ${g.goal}`;$('pr').textContent=''};
 const menu=g=>x.acts(['Look inside',()=>explore(g.mv,g.t)],['Play '+(g.me==='w'?'Black':'White'),()=>play(g.t,g.me==='w'?'b':'w')],['Restart',()=>play(g.t,g.me)]);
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
 async function judge(g,u){if(B.kids(g.id).some(e=>e.m===u&&!weak(g,e)))return null;const fen=g.ch.fen(),a=await fish.ask(fen,700),b=a&&await fish.ask(fen,700,u);if(!b)return{cost:0,cp:0,best:null};
  const top=Math.max(a.cp,b.cp),cost=fish.chance(top)-fish.chance(b.cp);return cost>=LIMIT?{cost,cp:top-b.cp,best:a.best?.slice(0,4)}:null}
 async function move(f,t){const g=x.G(),u=f+t;if(!g.on)return;
  if(g.ex){const m=push(g,u);x.sync(m);x.last(m);x.snd.move();g.read=null;return inside(g)}
  g.on=false;const e=next(g).find(e=>e.m===u),other=!e&&!g.there&&B.kids(g.id).find(e=>e.m===u&&!weak(g,e)),name=san(g,u);g.note='';
  if(g.fix)return fixed(g,u,name);
  if(other){const n=B.nameOf(other.to);g.on=true;g.note=`${name} is a book move${n?` (${n})`:''}, but it doesn't lead to the ${g.t}. Try another.`;x.sync();return tell(g,'Different opening')}
  if(!e){x.mark('sel',f,t);x.say('Hmm, '+name+'…','That isn\'t in the book. Checking it with Stockfish.');x.acts()}
  const bad=e?null:await judge(g,u);if(!live(g))return;x.clr('sel');
  if(bad)return lose(g,u,name,bad);
  if(!e&&!g.there){g.on=true;g.note=`${name} is sound, but it doesn't lead to the ${g.t}. Try another.`;return tell(g,'Different opening')}
  const m=push(g,u);x.sync(m);x.last(m);x.mark('good',t);x.snd.move();if(!e)g.note=`${name} isn't in the main book, but Stockfish likes it.`;turn(g)}
 function win(g){g.on=false;const S=x.S(),first=won(g.t)<=g.f,n=first?g.f+1:won(g.t),xp=first?XP[g.f]:8;if(first)S.op[g.t]=n;S.ow++;x.tick();x.snd.good();hud(g);
  x.say(first?`Floor ${g.f+1} built!`:'You win!',`+${xp} XP. ${g.name||'Out of book'}, ${good(g)} good moves.`);
  x.acts(['Look inside',()=>explore(g.mv,g.t)],[n>2?'Play again':'Next floor',()=>play(g.t,g.me),1]);x.gain(xp);if(n>2&&first){x.confetti();if($('pop').hidden)x.pop(tower(3),'Tower complete!',esc(g.t||'Free climb')+' is yours, all three floors.','Keep climbing');else x.toast('Tower complete!')}x.badges();x.save()}
 function lose(g,u,name,bad){const S=x.S(),l=next(g).slice(0,4);S.ol++;if(!S.om.some(o=>o.m.join()===g.mv.join()))S.om=[...S.om,{t:g.t,w:g.me,m:g.mv.slice()}].slice(-60);x.save();
  x.snd.bad();x.shake();x.draw([...(l.length?l.map(e=>e.m):bad.best?[bad.best]:[]).map(m=>[m,'#ffce4a']),[u,'#ff5b3e']]);x.mark('bad',u.slice(0,2),u.slice(2));
  const what=bad.cost>=15?'a blunder':bad.cost>=10?'a mistake':bad.cost?'an inaccuracy':'not in the book',how=bad.cp>=2000?'It loses by force. ':bad.cp?`It costs about ${(bad.cp/100).toFixed(1)} pawns. `:'',better=l.length?'Book: '+l.map(e=>san(g,e.m)).join(', ')+'.':bad.best?'Better: '+san(g,bad.best)+'.':'';
  x.say(`${name} is ${what}. You lose.`,how+better,'sad');x.acts(['Look inside',()=>explore(g.mv,g.t)],['Try again',()=>play(g.t,g.me),1])}

 /* mistakes to fix: find a good move in a position that was lost before */
 function fix(){const S=x.S(),o=pick(S.om);if(!o){x.show('openings');x.toast('No opening mistakes left');return}
  const g=setup({op:true,fix:o,ex:false,t:o.t,route:null},o.w);replay(g,o.m);g.on=true;$('hud').hidden=true;$('pt').textContent='Fix opening mistakes';$('pr').textContent=`${S.om.length} left`;
  x.say('You slipped here. What\'s better?',g.name);x.acts(['Show answer',()=>{answer(g);x.acts(['Next',fix,1])}],['Look inside',()=>explore(g.mv,g.t)])}
 async function answer(g){g.on=false;const l=next(g).slice(0,4);if(l.length){x.draw(l.map(e=>[e.m,'#ffce4a']));x.say('Any of these','Book: '+l.map(e=>san(g,e.m)).join(', ')+'. This one stays on your list.');return}
  const a=await fish.ask(g.ch.fen(),700);if(!live(g))return;if(a?.best){x.draw([[a.best,'#ffce4a']]);x.say(san(g,a.best.slice(0,4)),'Stockfish\'s pick. This one stays on your list.')}else x.say('No answer here','Stockfish can\'t run in this view.')}
 async function fixed(g,u,name){const S=x.S();x.mark('sel',u.slice(0,2),u.slice(2));x.say('Hmm, '+name+'…','Checking it.');const bad=await judge(g,u);if(!live(g))return;x.clr('sel');
  if(bad){x.snd.bad();x.shake();x.say(`${name} isn't it`,bad.cp?`It costs about ${(bad.cp/100).toFixed(1)} pawns. Try another.`:'That isn\'t in the book. Try another.','sad');g.on=true;return}
  const m=push(g,u);x.sync(m);x.last(m);x.mark('good',u.slice(2));S.om=S.om.filter(o=>o!==g.fix);S.of++;x.tick();x.snd.good();$('pr').textContent=`${S.om.length} left`;x.say('That\'s the one!',`+5 XP. ${name} is ${g.id<0?'sound':'a book move'}.`);x.acts(['Next',fix,1]);x.gain(5);x.badges();x.save()}

 /* look inside the book */
 function explore(mv,t=''){const g=setup({op:true,ex:true,t,route:null},x.flipped()?'b':'w');g.on=true;$('hud').hidden=true;$('pt').textContent='Look inside';$('pr').textContent='';replay(g,mv);inside(g)}
 function inside(g){const l=B.kids(g.id),all=l.reduce((a,e)=>a+e.n,0)||1,r=g.read;g.side=g.ch.turn();g.on=true;
  const mvs=(()=>{const h=g.ch.history();return h.map((s,i)=>(i%2?'':i/2+1+'. ')+s).join(' ')})();
  x.say(g.name||'The starting position',(g.id<0?'Outside the book. '+(r?`Stockfish: ${pawns(r.cp)}${r.best?', best is '+san(g,r.best):''}`:g.ch.isGameOver()?'The game is over.':'Stockfish is looking…'):`Stockfish: ${pawns(B.evalOf(g.id))}`));
  x.draw(l.length?l.slice(0,4).map(e=>[e.m,'#ffce4a']):r?.best?[[r.best,'#ffce4a']]:[]);
  $('orows').innerHTML=(mvs?`<p class="soft">${mvs}</p>`:'')+l.map(e=>`<button class="omv" data-m="${e.m}"><b>${san(g,e.m)}</b><span>${esc(B.nameOf(e.to)||'Continue')}</span><span class="soft">${e.n?(e.n/all<.01?'<1':Math.round(100*e.n/all))+'%':'rare'}, ${pawns(B.evalOf(e.to))}</span></button>`).join('')+(g.id>=0&&!l.length?'<p class="soft">The book ends here. You can still move the pieces and Stockfish will comment.</p>':'');
  const go=u=>explore(u,g.t),t=g.name&&B.names.includes(g.name)?g.name:g.t;x.acts(['Back',()=>g.mv.length?go(g.mv.slice(0,-1)):x.show('openings')],['Turn',()=>{x.turn();go(g.mv)}],['Climb this',()=>play(t),1]);
  if(g.id<0&&!r&&!g.ch.isGameOver()){const w=g.ch.turn()==='w';fish.ask(g.ch.fen(),900).then(a=>{if(!live(g)||g.read||g.id>=0)return;if(a){g.read={cp:w?a.cp:-a.cp,best:a.best?.slice(0,4)};inside(g)}else x.say(g.name||'Outside the book','Stockfish can\'t run in this view.')})}}

 $('towers').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='more'){all=true;rows()}else if(b.dataset.fix)fix();else play(b.dataset.o)};
 $('oq').oninput=()=>{q=$('oq').value.trim();if(B)rows()};
 $('orows').onclick=e=>{const b=e.target.closest('[data-m]');if(b){scrollTo(0,0);move(b.dataset.m.slice(0,2),b.dataset.m.slice(2))}};
 return{list,move,floors:()=>Object.values(x.S().op).reduce((a,b)=>a+b,0)}}
