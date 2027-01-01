import {Chess} from './chess.js';
import {taken,takenRow} from './taken.js';
const $=i=>document.getElementById(i),ART=JSON.parse($('art').textContent),piece=(k,c)=>ART[c+k],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const COL={y:'#ffce4a',r:'#ff5b3e',g:'#9be08c',w:'#ffffff'},I='#3a2430',NAME={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
let P={},kind='opening',z,no=0,me,ch,els={},sel=null,at=0,mode='',run=0,paused=false;
const wait=ms=>new Promise(r=>setTimeout(r,ms)),go=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const xy=s=>{const x='abcdefgh'.indexOf(s[0]),y=8-s[1];return me==='b'?[7-x,7-y]:[x,y]},put=(e,s)=>{const[x,y]=xy(s);e.style.transform=`translate(${x*100}%, ${y*100}%)`};
const say=(t,d='',h)=>{$('s1').textContent=t;if(h)$('s2').innerHTML=h;else $('s2').textContent=d};
function buttons(l){$('act').innerHTML='';for(const[t,f,big]of l){const b=document.createElement('button');b.className=big?'big':'pill';b.textContent=t;b.onclick=f;$('act').append(b)}}
function trays(){const t=taken(ch),o=me==='w'?'b':'w';[o,me].forEach((c,i)=>{const e=document.querySelectorAll('.ts .tw')[i],h=takenRow(t,c,piece);if(e.innerHTML!==h)e.innerHTML=h})}
function squares(f,t){for(const b of $('sq').children)b.className=(b.dataset.d?'d':'')+(b.dataset.s===f||b.dataset.s===t?' last':'')}
function board(){const s=$('sq');s.innerHTML='';for(let y=0;y<8;y++)for(let x=0;x<8;x++){const X=me==='b'?7-x:x,Y=me==='b'?7-y:y,q='abcdefgh'[X]+(8-Y),b=document.createElement('button');b.dataset.s=q;if((X+Y)%2)b.dataset.d=1;if(y===7)b.innerHTML+=`<small>${q[0]}</small>`;if(x===0)b.innerHTML+=`<small class="r">${q[1]}</small>`;s.append(b)}}
function label(){for(const b of $('sq').children){const q=ch.get(b.dataset.s);b.setAttribute('aria-label',b.dataset.s+' '+(q?(q.color==='w'?'white ':'black ')+NAME[q.type]:'empty'))}}
// sets up the position after the first n moves, without an animation
function draw(u){$('pcs').innerHTML='';els={};for(const r of ch.board())for(const q of r)if(q){const e=document.createElement('div');e.innerHTML=piece(q.type,q.color);put(e,q.square);$('pcs').append(e);els[q.square]=e}
 squares(u?.slice(0,2),u?.slice(2,4));trays();label();clean()}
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
/* the quick film: one timeline. The board only goes forward, what could have been is an arrow, and one sentence stays all the time */
async function hold(ms,r){let t=performance.now();while(ms>0){await new Promise(requestAnimationFrame);const n=performance.now();if(!paused)ms-=n-t;t=n;if(r!==run)throw'stop'}}
// the board as it stands when step k begins
const bar=n=>$('film').firstChild.style.width=n*100+'%';
function pos(k=0){clean();ch=new Chess(z.start);let u=z.last;for(const s of z.steps.slice(0,k))for(u of s.p)go(ch,u);draw(u)}
// where the piece stood before the mistake, so that the arrow has a beginning
function stood([t,s]){const e=document.createElement('div');e.className='ghost';e.innerHTML=piece(t,me);e.style.opacity=.45;put(e,s);$('pcs').append(e)}
async function film(from=0){const r=++run;paused=false;$('marks').hidden=true;document.body.classList.remove('held');
 const pause=()=>{paused=!paused;document.body.classList.toggle('held',paused);$('act').firstChild.textContent=paused?'Play':'Pause'};buttons([['Pause',pause],['Skip',()=>done(++run)]]);pos(from);say(z.say);
 try{for(let k=from;k<z.steps.length;k++){const s=z.steps[k];bar(k/z.steps.length);await hold(k?300:900,r);clean();
  for(const u of s.p){clean();move(u);await hold(650,r)}
  await shown(s,r);await hold(1300,r)}
  done(r)}catch(e){if(e!=='stop')throw e}}
async function shown(s,r){if(s.was)stood(s.was);marks(s);for(const[i,a]of s.w.entries()){if(i&&r)await hold(600,r);arrow(a)}}
function done(r){if(r!==run)return;paused=false;document.body.classList.remove('held');const k=z.steps.length-1,s=z.steps[k];pos(k+1);say(z.say);bar(1);shown(s);buttons([['Watch again',()=>film()],['Next one',()=>show(no+1),1]]);$('marks').hidden=false;paint()}
function show(n){const l=P[kind];++run;no=(n+l.length)%l.length;z=l[no];const t=new Chess(z.start).turn();me=z.last?t==='w'?'b':'w':t;board();pos();bar(0);$('marks').hidden=true;paused=false;document.body.classList.remove('held');
 $('pt').textContent=z.g?`To grade: ${no+1} of ${l.filter(o=>o.g).length}`:`More: ${no+1} of ${l.length}`;const miss=z.kind!=='solved';
 say(miss?(z.kind==='missed'?'Not this one':z.kind==='game'?'Your biggest mistake':'The climb ended here'):'Solved!',me==='w'?'You play White.':'You play Black.');buttons([[miss?'Show me why':'Why it works',()=>film(),1],['Next one',()=>show(no+1)]])}
/* marks: only on this phone, sent by copying them */
let G={};try{G=JSON.parse(localStorage.getItem('quick-marks'))||{}}catch{}
const paint=()=>document.querySelectorAll('#marks [data-g]').forEach(b=>{b.classList.toggle('on',G[z.id]===b.dataset.g);b.setAttribute('aria-pressed',G[z.id]===b.dataset.g)});
document.querySelectorAll('#marks [data-g]').forEach(b=>b.onclick=()=>{G[z.id]=b.dataset.g;try{localStorage.setItem('quick-marks',JSON.stringify(G))}catch{}paint()});
$('copy').onclick=async()=>{const t=Object.entries(G).map(([i,g])=>i+' '+g).join('\n')||'No marks yet';try{await navigator.clipboard.writeText(t);say('Copied','Paste it in our chat.')}catch{say('Your marks',t)}};
const K={opening:'Openings',game:'Games',puzzle:'Puzzles'};
for(const k in K){const b=document.createElement('button');b.textContent=K[k];b.onclick=()=>{kind=k;[...$('kinds').children].forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});show(0)};$('kinds').append(b)}
$('back').onclick=()=>show(no);
try{for(const k in K)P[k]=[];for(const o of await(await fetch('cases.json')).json())P[K[o.kind]?o.kind:'puzzle'].push(o);$('kinds').firstChild.click()}catch(e){say('The examples didn\'t load','Please open the page again.');console.error(e)}
