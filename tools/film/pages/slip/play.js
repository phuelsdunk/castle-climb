import {Chess} from './chess.js';
import {taken,takenRow} from './taken.js';
const $=i=>document.getElementById(i),ART=JSON.parse($('art').textContent),piece=(k,c)=>ART[c+k],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const COL={y:'#ffce4a',r:'#ff5b3e',g:'#9be08c',w:'#ffffff'},I='#3a2430',NAME={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
let P=[],z,no,me,ch,els={},sel=null,at=0,mode='',run=0,paused=false;
const wait=ms=>new Promise(r=>setTimeout(r,ms)),go=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const xy=s=>{const x='abcdefgh'.indexOf(s[0]),y=8-s[1];return me==='b'?[7-x,7-y]:[x,y]},put=(e,s)=>{const[x,y]=xy(s);e.style.transform=`translate(${x*100}%, ${y*100}%)`};
const say=(t,d='',h)=>{$('s1').textContent=t;if(h)$('s2').innerHTML=h;else $('s2').textContent=d};
function buttons(l){$('act').innerHTML='';for(const[t,f,big]of l){const b=document.createElement('button');b.className=big?'big':'pill';b.textContent=t;b.onclick=f;$('act').append(b)}}
function trays(){const t=taken(ch),o=me==='w'?'b':'w';[o,me].forEach((c,i)=>{const e=document.querySelectorAll('.ts .tw')[i],h=takenRow(t,c,piece);if(e.innerHTML!==h)e.innerHTML=h})}
function squares(f,t){for(const b of $('sq').children)b.className=(b.dataset.d?'d':'')+(b.dataset.s===f||b.dataset.s===t?' last':'')}
function board(){const s=$('sq');s.innerHTML='';for(let y=0;y<8;y++)for(let x=0;x<8;x++){const X=me==='b'?7-x:x,Y=me==='b'?7-y:y,q='abcdefgh'[X]+(8-Y),b=document.createElement('button');b.dataset.s=q;if((X+Y)%2)b.dataset.d=1;if(y===7)b.innerHTML+=`<small>${q[0]}</small>`;if(x===0)b.innerHTML+=`<small class="r">${q[1]}</small>`;s.append(b)}}
function label(){for(const b of $('sq').children){const q=ch.get(b.dataset.s);b.setAttribute('aria-label',b.dataset.s+' '+(q?(q.color==='w'?'white ':'black ')+NAME[q.type]:'empty'))}}
// sets up the position after the first n moves, without an animation
function set(n){ch=new Chess(z.fen);let m;for(const u of z.mv.slice(0,n))m=go(ch,u);$('pcs').innerHTML='';els={};for(const r of ch.board())for(const q of r)if(q){const e=document.createElement('div');e.innerHTML=piece(q.type,q.color);put(e,q.square);$('pcs').append(e);els[q.square]=e}
 squares(m?.from,m?.to);trays();label();clean()}
function clean(){$('arr').innerHTML=$('fx').innerHTML='';$('dim').className='';document.querySelectorAll('.fly,.ghost').forEach(e=>e.remove());document.querySelectorAll('#pcs>div').forEach(e=>e.style.opacity='')}
function fly(e,row){const b=e.getBoundingClientRect(),t=document.querySelectorAll('.ts')[row].getBoundingClientRect(),f=document.createElement('div');f.className='fly';f.innerHTML=e.innerHTML;f.style.cssText=`left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px`;document.body.append(f);e.remove();
 const x=t.left+110-b.left,y=t.top+t.height/2-b.top-b.height/2;f.animate([{transform:'none'},{transform:`translate(${x*.4}px,${y*.35}px) scale(1.5)`,offset:.45},{transform:`translate(${x}px,${y}px) scale(.5)`}],{duration:calm?1:800,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>f.remove();const u=run;setTimeout(()=>u===run&&trays(),calm?0:750)}
// plays a move with everything that belongs to it
function move(u){const m=go(ch,u),e=els[m.from],q=m.isEnPassant?.()||m.flags?.includes('e')?m.to[0]+m.from[1]:m.to,c=m.captured&&els[q];delete els[m.from];if(c){delete els[q];setTimeout(()=>fly(c,m.color===me?1:0),calm?0:300)}
 els[m.to]=e;e.style.zIndex=2;put(e,m.to);setTimeout(()=>{e.style.zIndex='';if(m.promotion)e.innerHTML=piece(m.promotion,m.color)},450);
 if(m.san.startsWith('O-O')){const r=m.from[1],[f,t]=m.san.startsWith('O-O-O')?['a'+r,'d'+r]:['h'+r,'f'+r];els[t]=els[f];delete els[f];put(els[t],t)}
 squares(m.from,m.to);label();if(!c)trays();return m}
/* drawings */
const add=(id,h)=>$(id).insertAdjacentHTML('beforeend',h);
function arrow([f,t,k],id='arr',dash){const c=COL[k],[a,b]=xy(f),[p,q]=xy(t),d=Math.hypot(p-a,q-b),e=(p-a)/d,g=(q-b)/d,x=a+.5+e*.3,y=b+.5+g*.3,X=p+.5-e*.42,Z=q+.5-g*.42,l=Math.hypot(X-x,Z-y),w=Math.atan2(g,e)*180/Math.PI;
 add(id,dash?`<path class="in" d="M${x} ${y}L${X} ${Z}" stroke="#fff" stroke-width=".09" stroke-dasharray=".16 .14" stroke-linecap="round"/>`:
 `<g class="grow" style="--l:${l}"><path d="M${x} ${y}L${X} ${Z}" stroke="${I}" stroke-width=".25" stroke-linecap="round"/><path d="M${x} ${y}L${X} ${Z}" stroke="${c}" stroke-width=".17" stroke-linecap="round"/></g><path class="late" transform="translate(${X} ${Z}) rotate(${w})" d="M-.1 -.22L.2 0L-.1 .22z" fill="${c}" stroke="${I}" stroke-width=".04" stroke-linejoin="round"/>`)}
function ring([s,k]){const[x,y]=xy(s),c=COL[k];add('arr',`<g class="pulse" style="transform-origin:${x+.5}px ${y+.5}px"><circle cx="${x+.5}" cy="${y+.5}" r=".445" fill="${c}55" stroke="${I}" stroke-width=".13"/><circle cx="${x+.5}" cy="${y+.5}" r=".445" fill="none" stroke="${c}" stroke-width=".08"/></g>`)}
function tick(s){const[x,y]=xy(s),X=Math.min(x+.84,7.72),Z=Math.max(y+.16,.28);add('fx',`<g class="pop" style="transform-origin:${X}px ${Z}px"><circle cx="${X}" cy="${Z}" r=".24" fill="#9be08c" stroke="${I}" stroke-width=".05"/><path transform="translate(${X} ${Z})" d="M-.1 .01L-.03 .09L.11 -.08" fill="none" stroke="${I}" stroke-width=".07" stroke-linecap="round" stroke-linejoin="round"/></g>`)}
function cross(s){const[x,y]=xy(s),l=`M${x+.33} ${y+.33}L${x+.67} ${y+.67}M${x+.67} ${y+.33}L${x+.33} ${y+.67}`;add('fx',`<g class="in"><path d="${l}" stroke="${I}" stroke-width=".17" stroke-linecap="round"/><path d="${l}" stroke="#ff5b3e" stroke-width=".1" stroke-linecap="round"/></g>`)}
function frame(s){const[x,y]=xy(s);add('arr',`<rect class="in" x="${x+.06}" y="${y+.06}" width=".88" height=".88" rx=".16" fill="none" stroke="${I}" stroke-width=".07"/>`)}
const marks=s=>{s.a?.forEach(a=>arrow(a));s.r?.forEach(ring);s.b?.forEach(([q])=>tick(q));s.x?.forEach(cross);s.o?.forEach(frame)};
/* the film */
async function hold(ms,r){let t=performance.now();while(ms>0){await new Promise(requestAnimationFrame);const n=performance.now();if(!paused)ms-=n-t;t=n;if(r!==run)throw'stop'}}
const read=s=>1000+(s.t.length+(s.d||'').length)*42;
const bar=n=>$('film').firstChild.style.width=n*100+'%';
async function film(){const r=++run,S=z.s;mode='film';paused=false;sel=null;set(1);bar(0);
 const pause=()=>{paused=!paused;document.body.classList.toggle('held',paused);$('act').firstChild.textContent=paused?'Play':'Pause'};document.body.classList.remove('held');buttons([['Pause',pause],['Try again',retry,1]]);
 try{for(const[i,s]of S.entries()){
  if(s.end){clean();bar(1);const p=(l,c)=>[...l].map(k=>`<i class="pc">${piece(k,c)}</i>`).join(''),o=me==='w'?'b':'w';let W=[...s.won],Z=[...s.lost];W=W.filter(k=>{const i=Z.indexOf(k);if(i<0)return true;Z.splice(i,1)}); // equal pieces were only swapped
   say(s.t,s.d,s.won?W.length?`<span class="sum">You won ${p(W,o)}${Z.length?'for '+p(Z,me):''}</span>${s.more||''}`:s.more||(Z.length?'':'An even swap.'):s.more||'');break}
  if(s.g){clean();$('dim').className='on';const f=s.g.slice(0,2),t=s.g.slice(2,4),e=els[f],g=e.cloneNode(true),c=els[t];g.className='ghost';e.style.opacity=.25;$('pcs').append(g);say(s.t);await hold(1100,r);arrow([f,t,'w'],'fx',1);if(c)c.style.opacity=.15;put(g,t);await hold(700,r);say(s.t,s.d);marks(s);await hold(read(s)+300,r);clean();await hold(400,r)}
  else if(s.back){clean();$('pcs').style.opacity=0;await hold(300,r);set(s.back);$('pcs').style.opacity='';say(s.t,s.d);await hold(500,r);marks(s);await hold(read(s)+400,r)}
  else if(s.m){clean();const own=!s.them;if(own){arrow([s.m.slice(0,2),s.m.slice(2,4),'y']);await hold(650,r);clean()}move(s.m);say(s.t,s.d);await hold(550,r);marks(s);await hold(read(s),r)}
  else{say(s.t,s.d);marks(s);await hold(s.d?read(s):700,r)}
  bar((i+1)/S.length)}
 mode='end';buttons([['Watch again',film],['Try again',retry,1]])}catch(e){if(e!=='stop')throw e}}
/* the end of a climb or a game, as it looks today, with one new button */
function start(n){++run;document.body.classList.remove('held');no=n;z=P[n];me=new Chess(z.fen).turn()==='w'?'b':'w';mode='end';sel=null;board();set(1);bar(0);move(z.slip);clean();$('pt').textContent=z.name==='Game'?'Your game':'A secret opening';$('pr').textContent='';
 for(const b of document.querySelectorAll('#which button'))b.setAttribute('aria-pressed',b.textContent===z.name);
 const r=run;setTimeout(()=>{if(r===run)for(const u of z.ar)arrow([u.slice(0,2),u.slice(2),'r'])},calm?0:600);say(z.t,z.d);buttons([['Try again',retry],['See what happened',film,1]])}
function retry(){++run;document.body.classList.remove('held');mode='solve';bar(0);set(1);say('Your turn','What do you play this time?');buttons([['See what happened',film]])}
function pick(s){sel=s;const l=s?ch.moves({square:s,verbose:true}):[];for(const b of $('sq').children){b.classList.remove('sel','to','cap');if(b.dataset.s===s)b.classList.add('sel');const m=l.find(m=>m.to===b.dataset.s);if(m){b.classList.add('to');if(m.captured)b.classList.add('cap')}}}
async function tryMove(f,t){const l=ch.moves({square:f,verbose:true}).filter(m=>m.to===t);if(!l.length)return pick(null);const r=run,u=f+t;pick(null);mode='';
 if(!z.ok.includes(u)){const e=els[f],c=els[t];put(e,t);if(c)c.style.opacity=.2;say(u===z.slip?'That\'s the same move':'Not this one',u===z.slip?'Look at what their knight can do next.':'There is something better.');await wait(1100);if(r!==run)return;put(e,f);if(c)c.style.opacity='';mode='solve';return}
 move(u);say('Good move!',z.name==='Game'?'The fork can\'t win your rook any more.':'Now the surprise check doesn\'t win your queen.');buttons([['See what happened',film],['Done',()=>start(no),1]])}
let drag=null;const where=e=>{const b=$('board').getBoundingClientRect(),x=(e.clientX-b.left)/b.width*8|0,y=(e.clientY-b.top)/b.height*8|0;return e.clientX<b.left||e.clientY<b.top||x>7||y>7?null:$('sq').children[y*8+x].dataset.s};
const mine=s=>ch.get(s)?.color===me;
function tap(s){if(mode!=='solve'||!s)return;if(mine(s))pick(s===sel?null:s);else if(sel)tryMove(sel,s)}
$('sq').addEventListener('pointerdown',e=>{if(mode!=='solve')return;const s=where(e);if(!s)return;e.preventDefault();if(mine(s)){drag={s,was:sel===s,x:e.clientX,y:e.clientY,id:e.pointerId};pick(s);$('sq').setPointerCapture(e.pointerId)}else tap(s)});
$('sq').addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;drag.on=1;const b=$('board').getBoundingClientRect(),w=b.width/8,p=els[drag.s];p.classList.add('drag');p.style.transform=`translate(${e.clientX-b.left-w/2}px,${e.clientY-b.top-w*(e.pointerType==='touch'?.9:.5)}px) scale(${e.pointerType==='touch'?1.35:1.1})`});
const drop=e=>{const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;const p=els[d.s];p.classList.remove('drag');put(p,d.s);if(mode!=='solve')return;if(!d.on){if(d.was)pick(null);return}const t=e.type==='pointerup'&&where(e);if(t&&t!==d.s)tryMove(d.s,t)};
$('sq').addEventListener('pointerup',drop);$('sq').addEventListener('pointercancel',drop);$('sq').addEventListener('click',e=>{if(e.detail===0)tap(e.target.closest('button')?.dataset.s)});
$('back').onclick=()=>start(no);
try{P=await(await fetch('slips.json')).json();P.forEach((p,i)=>{const b=document.createElement('button');b.textContent=p.name;b.onclick=()=>start(i);$('which').append(b)});start(location.hash==='#game'?1:0)}catch(e){say('The examples didn\'t load','Please open the page again.');console.error(e)}
