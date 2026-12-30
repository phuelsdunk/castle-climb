// The board with everything that belongs to it: the pieces and arrows, the captured pieces, the players and what stands in the clock's place. Every screen with a full board uses it and adds its own things around it.
// Sizes, spacing and what was captured are no settings: they are the same everywhere (index.html, taken.js). The small boards in lists are in thumb.js.
import {taken,takenRow} from './taken.js';
import {NAME,COLOR,other} from './explain.js';
import {force} from './sound.js';
const FL='abcdefgh';
export function board(x){const{$,piece,hand}=x;let st=null,flip=false,sel=null,pcs={},cells={},drag=null,locked=true,got={},ck={};
 // ch: the position, side: who sits at the bottom, onMove: gets the player's move, like e2e4 or e7e8q
 // players: {them, you}, each {face, name, onTap}. slot: 'clock' or 'turn' (whose move it is), filled by slot(). taken: 'joined' puts both players' captures on one line below the board
 function open(o){st={...o};locked=true;setup()}
 function setup(){flip=st.side==='b';sel=drag=null;rows();build();sync()}
 function rows(){const P=st.players,J=st.taken==='joined',T='<span class="tw"></span>',C=st.slot?`<span class="ck${st.slot==='turn'?' w" role="status"':'" role="img"'}></span>`:'';got={};ck={};
  for(const[w,pl,ts]of[['them','ca','ta'],['you','cz','tz']]){const p=P?.[w],t=p?.onTap?'button':'div';
   $(pl).innerHTML=p?`<${t} class="bt"><span class="a">${p.face}</span><b class="nm" style="--n:${p.name.length}"><span class="nt">${p.name}</span>${T}</b></${t}>${C}`:'';if(p?.onTap)$(pl).firstChild.onclick=p.onTap;
   $(ts).innerHTML=p?'':J?w==='you'?T+T:'':T+C;const e=$(p?pl:ts);ck[w]=e.querySelector('.ck');got[w]=e.querySelector('.tw')}
  if(J)got.them=$('tz').lastChild}
 const xy=s=>{const x=FL.indexOf(s[0]),y=8-s[1];return flip?[7-x,7-y]:[x,y]};
 const put=(e,s)=>{const[x,y]=xy(s);e.style.transform=`translate(${x*100}%,${y*100}%)`};
 function build(){const c=$('sq');c.innerHTML='';cells={};for(let y=0;y<8;y++)for(let x=0;x<8;x++){const X=flip?7-x:x,Y=flip?7-y:y,s=FL[X]+(8-Y),b=document.createElement('button');b.dataset.s=s;if((X+Y)%2)b.className='d';if(y===7)b.innerHTML+=`<small>${s[0]}</small>`;if(x===0)b.innerHTML+=`<small class="r">${s[1]}</small>`;c.append(b);cells[s]=b}$('pcs').innerHTML='';pcs={};draw([])}
 // mv: the move that led here, so that its piece slides. ch: another position than the one it was opened with
 function sync(mv,ch){if(ch)st.ch=ch;$('promo').hidden=true; // move one element, then reconcile the rest with the position
  if(mv&&pcs[mv.from]){pcs[mv.to]?.remove();pcs[mv.to]=pcs[mv.from];delete pcs[mv.from]}
  const now={};for(const row of st.ch.board())for(const q of row)if(q)now[q.square]=q.color+q.type;
  for(const s in pcs)if(!now[s]){pcs[s].remove();delete pcs[s]}
  for(const s in now){let e=pcs[s];if(!e){e=pcs[s]=document.createElement('div');$('pcs').append(e)}if(e.dataset.k!==now[s]){e.dataset.k=now[s];e.innerHTML=piece(now[s][1],now[s][0])}put(e,s)}
  for(const s in cells)cells[s].setAttribute('aria-label',s+(now[s]?` ${now[s][0]==='w'?'white':'black'} ${NAME[now[s][1]]}`:' empty'));
  const t=taken(st.ch);for(const[w,c]of[['you',st.side],['them',other(st.side)]])got[w].innerHTML=takenRow(t,c,piece)||(st.players?`<small>${COLOR[c]}</small>`:'')}
 const clr=(...k)=>{for(const s in cells)cells[s].classList.remove(...k)};
 const mark=(k,...ss)=>ss.forEach(s=>cells[s]?.classList.add(k));
 function last(m){draw([]);clr('last','chk','hint','good','bad');mark('last',m.from,m.to);if(st.ch.inCheck()){const t=st.ch.turn();for(const s in pcs)if(pcs[s].dataset.k===t+'k')mark('chk',s)}}
 function select(s){clr('sel','to','cap');sel=s;if(!s)return;mark('sel',s);for(const m of st.ch.moves({square:s,verbose:true}))mark('to',m.to),m.captured&&mark('cap',m.to)}
 const mine=s=>st.ch.get(s)?.color===st.ch.turn();
 function tap(s){if(locked)return;if(sel&&s!==sel&&!mine(s)){const f=sel;select(null);attempt(f,s)}else if(mine(s))select(s===sel?null:s);else select(null)}
 function attempt(f,t){const l=st.ch.moves({square:f,verbose:true}).filter(m=>m.to===t);if(!l.length)return;if(!l[0].promotion)return st.onMove(f+t);
  const box=$('promo');box.innerHTML='';for(const k of'qnrb'){const b=document.createElement('button');b.innerHTML=piece(k,st.ch.turn());b.setAttribute('aria-label','Promote to '+NAME[k]);b.onclick=()=>{box.hidden=true;if(!locked)st.onMove(f+t+k)};box.append(b)}box.hidden=false}
 const at=e=>{const b=$('board').getBoundingClientRect(),x=(e.clientX-b.left)/b.width*8|0,y=(e.clientY-b.top)/b.height*8|0;if(e.clientX<b.left||e.clientY<b.top||x>7||y>7)return null;return flip?FL[7-x]+(y+1):FL[x]+(8-y)};
 $('sq').addEventListener('pointerdown',e=>{if(locked||drag)return;const s=at(e);if(!s)return;e.preventDefault();
  if(mine(s)){drag={s,was:sel===s,id:e.pointerId,x:e.clientX,y:e.clientY};select(s);drag.h=[];try{$('sq').setPointerCapture(e.pointerId)}catch{}}else tap(s)});
 $('sq').addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.mv&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;drag.mv=1;const el=pcs[drag.s],b=$('board').getBoundingClientRect(),w=b.width/8;drag.h.push([e.timeStamp,e.clientX/w,e.clientY/w]);if(!el)return;el.classList.add('drag');el.style.transform=`translate(${e.clientX-b.left-w/2}px,${e.clientY-b.top-w*(e.pointerType==='touch'?.9:.5)}px) scale(${e.pointerType==='touch'?1.35:1.1})`});
 const drop=e=>{const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;const el=pcs[d.s];if(el){el.classList.remove('drag');put(el,d.s)}if(locked)return;
  if(!d.mv){if(d.was)select(null);return}const t=e.type==='pointerup'?at(e):null;if(t&&t!==d.s){select(null);hand?.(force(d.h,e.timeStamp));attempt(d.s,t)}};
 $('sq').addEventListener('pointerup',drop);$('sq').addEventListener('pointercancel',drop);
 $('sq').addEventListener('click',e=>{if(e.detail===0){const b=e.target.closest('button');b&&tap(b.dataset.s)}});
 function draw(l){ // arrows: [['e2e4','#ffce4a'],...], with a third colour for the edge in the explorer, where an arrow looks like its card
  $('arr').innerHTML=l.map(([u,c,o])=>{const[a,b]=xy(u.slice(0,2)),[p,q]=xy(u.slice(2,4)),d=Math.hypot(p-a,q-b),e=(p-a)/d,f=(q-b)/d,P=(l,s)=>`${(a+.5+e*l-f*s).toFixed(3)} ${(b+.5+f*l+e*s).toFixed(3)}`,h=d-.42;
   const D=`M${P(.25,.09)}L${P(h,.09)}L${P(h,.24)}L${P(d-.06,0)}L${P(h,-.24)}L${P(h,-.09)}L${P(.25,-.09)}z`,path=(c,s,w)=>`<path fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" opacity=".94" d="${D}"/>`;
   return o?tip(a+.5,b+.5,d,Math.atan2(q-b,p-a)*180/Math.PI,c,o):path(c,'#3a2430',.04)}).join('')}
 // the explorer's arrow: a rounded arrow in the colour of the card (c), a coloured front edge (o) and a hairline around it. It stops early, so that the back of the head never lies on the line between two squares
 function tip(x,y,d,turn,c,o){const t=d-(d<1.2?.19:.27),b=t-.33,k='#210a18',bar=(c,g)=>`<rect x="${.25-g}" y="${-.085-g}" width="${b-.19+g}" height="${.17+2*g}" rx="${.05+g}" fill="${c}"/>`,tri=(x,h,t,c,w)=>`<path d="M${x} ${h}L${t} 0L${x} ${-h}z" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
   return`<g transform="translate(${x} ${y}) rotate(${turn})">${bar(k,.013)}${tri(b,.24,t,k,.126)}${tri(b,.24,t,o,.1)}${bar(c,0)}${tri(b-.015,.149,t-.102,c,.07)}</g>`}
 const shake=()=>{$('board').classList.add('shake');setTimeout(()=>$('board').classList.remove('shake'),380)};
 // the texts in the clock's place; an empty one is hidden. active: 'them' or 'you', low: little time left
 function slot({them='',you='',active,low}={}){for(const[w,v]of[['them',them],['you',you]]){const e=ck[w];if(!e)continue;if(e.textContent!==v){e.textContent=v;e.setAttribute('aria-label',st.slot==='clock'?`${COLOR[w==='you'?st.side:other(st.side)]} has ${v} left`:/move/.test(v)?v:`Your move, ${v} left`)}
  e.classList.toggle('on',active===w);e.classList.toggle('lo',active===w&&!!low)}}
 return{open,sync,clr,mark,last,select,draw,shake,slot,lock:v=>{locked=v},flip(){st.side=other(st.side);setup()}}}
