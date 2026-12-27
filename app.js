import {Chess} from './chess.js';
import {PLACE,START,update,rest,aim} from './elo.js';
import {openings,tower} from './openings.js';
const $=i=>document.getElementById(i), KEY='castle-climb-v1';
const today=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.toLocaleDateString('sv')};
const later=(ms,f)=>setTimeout(f,ms), pick=a=>a[Math.random()*a.length|0];

/* ---------- pieces: drawn on a 45 x 45 box ---------- */
const SH={
 p:'<circle cx="22.5" cy="13.500" r="6.500"/><path d="M18.500 19h8c0 7 2 11 6 17h-20c4-6 6-10 6-17z"/><path d="M16.500 18.200h12" stroke-width="3.500"/>',
 r:'<path d="M11 7h6v4h3V7h5v4h3V7h6v9l-4 4v11l3 5H12l3-5V20l-4-4z"/><path d="M15.500 20h14" fill="none"/>',
 b:'<circle cx="22.500" cy="6.500" r="2.700"/><path d="M22.500 9c7.500 5 9.500 10.500 7.500 15.500-.8 2-2 3-3 4l3 7.500H15l3-7.500c-1-1-2.200-2-3-4C13 19.500 15 14 22.500 9z"/><path d="M25.500 13.500l-3.500 6M17.500 28.500h10" fill="none"/>',
 n:'<path d="M14 36c0-8 5.500-10 6-15.500-3 1.500-4.500 4.500-8 5-3 .3-5-2.500-4-5.300C9.500 16.500 13 14 14.500 10L15 4.500l5.500 3.700C29.500 9 35 16 34.500 27c0 4-.7 6-1.500 9z"/><path d="M27 13c3 4 4 8 3.500 14" fill="none"/>',
 q:'<path d="M8 14l6.500 8 2.500-13 5.500 11L28 9l2.500 13 6.500-8-3.500 18 1 4h-24l1-4z"/><circle cx="7.500" cy="12" r="2.600"/><circle cx="17" cy="7.500" r="2.600"/><circle cx="28" cy="7.500" r="2.600"/><circle cx="37.500" cy="12" r="2.600"/>',
 k:'<path d="M21 2.500h3v3.300h3.500v3H24V14h-3V8.800h-3.500v-3H21z"/><path d="M22.500 13c3 0 4.500 2 4.500 4 4-3 11.500-1.500 10.500 6-.6 4-4 6.500-5 9l.5 4h-21l.5-4c-1-2.500-4.400-5-5-9-1-7.500 6.500-9 10.500-6 0-2 1.500-4 4.500-4z"/><path d="M12.500 31.500c6-2 14-2 20 0" fill="none"/>'};
const face={p:[20,25,12.500],r:[19,26,24],b:[19.800,25.200,22],q:[19,26,26],k:[19,26,23],n:[0,0,0]};
function piece(t,c,fun){
 const [f,s]=c==='w'?['#fffaf0','#3a2430']:['#4a2238','#210a18'], hi=c==='w'?'':'<path d="M13 38.500h19" stroke="#8d5273" stroke-width="1.500"/>';
 let e=t==='n'?`<circle cx="17.800" cy="14" r="1.500" fill="${c==='w'?s:'#ffd9b0'}" stroke="none"/>`:'';
 if(fun){const [a,b,y]=face[t];e=t==='n'?`<circle cx="18" cy="14.500" r="2.600" fill="#fff" stroke="none"/><circle cx="17.500" cy="14.700" r="1.400" fill="#210a18" stroke="none"/><path d="M10.500 22.500q2 1 3.500-.5" fill="none"/>`:`<g stroke="none" fill="#210a18"><circle cx="${a}" cy="${y}" r="1.300"/><circle cx="${b}" cy="${y}" r="1.300"/></g><path d="M${(a+b)/2-1.800} ${y+(fun==='sad'?3.700:2.300)}q1.800 ${fun==='sad'?-1.800:2.200} 3.600 0" fill="none" stroke="#210a18" stroke-width="1.100"/>`}
 return `<svg viewBox="0 0 45 45" aria-hidden="true"><g fill="${f}" stroke="${s}" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round">${SH[t]}<rect x="9.500" y="35.500" width="26" height="6" rx="3"/>${hi}${e}</g></svg>`}

/* ---------- facts ---------- */
const TH={mateIn1:['Mate in 1','One move ends the game.'],mateIn2:['Mate in 2','Force checkmate in two moves.'],mateIn3:['Mate in 3','Force checkmate in three moves.'],fork:['Fork','One piece attacks two targets at once.'],pin:['Pin','A piece can\'t move without exposing something better behind it.'],skewer:['Skewer','Attack a big piece; when it moves, take what\'s behind.'],discoveredAttack:['Discovered attack','Move one piece to unleash another behind it.'],sacrifice:['Sacrifice','Give up material to get more back.'],deflection:['Deflection','Drag a defender away from its job.'],hangingPiece:['Hanging piece','Something is undefended. Take it.'],trappedPiece:['Trapped piece','Catch a piece that has no safe square.'],backRankMate:['Back rank mate','The king is boxed in behind its own pawns.'],smotheredMate:['Smothered mate','A knight mates a king surrounded by its own pieces.'],promotion:['Promotion','Get a pawn to the far end.'],endgame:['Endgame','Few pieces left, every move counts.'],quietMove:['Quiet move','No check, no capture, but deadly.']};
const RANK=[[1,'p','Pawn'],[4,'n','Knight'],[8,'b','Bishop'],[13,'r','Rook'],[20,'q','Queen'],[30,'k','King']];
const need=l=>60+l*20;
const level=x=>{let l=1;while(x>=need(l))x-=need(l++);return{l,x,n:need(l)}};
const rank=l=>RANK.filter(r=>r[0]<=l).pop();
const BADGE=[['first','p','First steps','Solve 1 puzzle',s=>s.ok>=1],['c50','n','Half century','Solve 50',s=>s.ok>=50],['c250','r','Grinder','Solve 250',s=>s.ok>=250],['c1000','k','Thousand club','Solve 1,000',s=>s.ok>=1000],['s5','b','On a roll','5 clean in a row',s=>s.bestRun>=5],['s15','q','Untouchable','15 clean in a row',s=>s.bestRun>=15],['d3','p','Regular','3-day streak',s=>s.bestDay>=3],['d7','n','Full week','7-day streak',s=>s.bestDay>=7],['d30','k','Whole month','30-day streak',s=>s.bestDay>=30],['r10','r','Quick hands','Score 10 in Rush',s=>s.rush>=10],['r20','q','Lightning','Score 20 in Rush',s=>s.rush>=20],['m1','b','Specialist','Master a theme',s=>Object.values(s.th).some(n=>n>=25)],['e1500','r','Sharp eye','Rating 1500',s=>s.peak>=1500],['e2000','q','Tactician','Rating 2000',s=>s.peak>=2000],['fix','n','Second chance','Fix 10 mistakes',s=>s.fixed>=10],['o1','p','Builder','Build an opening floor',s=>floors(s)>=1],['o3','r','Tower complete','All 3 floors of an opening',s=>Object.values(s.op).some(n=>n>2)],['o5','b','Repertoire','Floors in 5 openings',s=>Object.keys(s.op).length>=5],['o30','q','Architect','Build 30 floors',s=>floors(s)>=30],['of','n','Theory student','Fix 10 opening mistakes',s=>s.of>=10]];
const floors=s=>Object.values(s.op).reduce((a,b)=>a+b,0);

/* ---------- saved state ---------- */
const FRESH=()=>({r:0,rd:0,cold:0,hot:0,last:'',peak:0,n:0,xp:0,ok:0,run:0,bestRun:0,day:'',days:0,bestDay:0,rush:0,fixed:0,pc:0,seen:{},miss:[],th:{},bd:[],daily:null,snd:true,op:{},om:[],ow:0,ol:0,of:0});
let S=FRESH();
const adopt=o=>{const f=FRESH();for(const k in f)if(o&&typeof o[k]===typeof f[k]&&Array.isArray(o[k])===Array.isArray(f[k]))f[k]=o[k];
 if(f.daily&&!(Array.isArray(f.daily.ids)&&Array.isArray(f.daily.done)))f.daily=null;
 if(f.r&&!f.rd){f.rd=Math.max(90,220-10*f.n);if(f.n<PLACE)f.peak=0}return f};
try{S=adopt(JSON.parse(localStorage.getItem(KEY)))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const streak=()=>S.day>=today(-1)?S.days:0;

/* ---------- puzzles ---------- */
let P=[],BY={};
const loaded=fetch('puzzles.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(a=>{P=a.map(([id,fen,mv,r,t])=>({id,fen,mv:mv.split(' '),r,t:t?t.split(' '):[]}));P.forEach(p=>BY[p.id]=p)});
function near(target,ok=()=>1,rnd=Math.random){
 let pool=P.filter(p=>ok(p)&&!S.seen[p.id]);if(pool.length<5)pool=P.filter(ok);
 return pool.map(p=>[Math.abs(p.r-target),p]).sort((a,b)=>a[0]-b[0]).slice(0,40).map(x=>x[1])[rnd()*Math.min(40,pool.length)|0]}
function daily(){
 const d=today();
 if(!S.daily||S.daily.d!==d||S.daily.ids.some(i=>!BY[i])){let h=[...d].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7);const rnd=()=>{h=Math.imul(h^h>>>15,0x2c1b3c6d)+0x9e3779b9|0;return(h>>>0)/2**32},b=S.r||900,ids=[];
  for(const o of[-150,0,150])ids.push(near(b+o,p=>!ids.includes(p.id),rnd).id);S.daily={d,ids,done:[]};save()}
 return S.daily}

/* ---------- sound ---------- */
let AC;const tone=(f,t=0,l=.12,ty='triangle')=>{if(!S.snd)return;try{AC||=new(window.AudioContext||webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain(),a=AC.currentTime+t;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(.16,a);g.gain.exponentialRampToValueAtTime(.001,a+l);o.connect(g).connect(AC.destination);o.start(a);o.stop(a+l)}catch{}};
const snd={move:()=>tone(260,0,.07),good:()=>[523,659,784].forEach((f,i)=>tone(f,i*.08,.16)),bad:()=>tone(150,0,.25,'sawtooth'),up:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.12,.3))};

/* ---------- toasts, pop-ups ---------- */
let tq=[],tb=0;
function toast(m){if(m)tq.push(m);if(tb||!tq.length)return;tb=1;$('toast').textContent=tq.shift();$('toast').hidden=false;later(2300,()=>{$('toast').hidden=true;tb=0;toast()})}
function confetti(){for(let i=0;i<28;i++){const e=document.createElement('i');e.className='cf';e.style.cssText=`left:${Math.random()*100}vw;background:${pick(['#ff5b3e','#ffce4a','#f3ead8','#5fa9a6'])};animation-delay:${Math.random()*.4}s`;document.body.append(e);later(2300,()=>e.remove())}}
function pop(art,h,t,btn,f){$('pop').innerHTML=`<div class="m">${art}</div><h2>${h}</h2><p>${t}</p><button class="big">${btn}</button>`;$('pop').hidden=false;const b=$('pop').querySelector('button');b.focus();b.onclick=()=>{$('pop').hidden=true;f&&f()}}
function gain(x){const a=level(S.xp).l;S.xp+=x;const b=level(S.xp).l;
 if(b>a){const k=rank(b);if(k[1]!==rank(a)[1]){snd.up();confetti();pop(piece(k[1],'w',1),`You're a ${k[2]}!`,`Level ${b}. The climb goes on.`,'Keep climbing')}else toast(`Level ${b} reached`)}}
function badges(){for(const b of BADGE)if(!S.bd.includes(b[0])&&b[4](S)){S.bd.push(b[0]);toast(`Trophy won: ${b[2]}`)}}

/* ---------- views ---------- */
let view='home',G=null,R=null;
function show(v){view=v;for(const i of['home','openings','train','badges','play'])$(i).hidden=i!==v;document.querySelector('nav').hidden=v==='play';
 document.querySelectorAll('nav button').forEach(b=>b.dataset.v===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 if(v!=='play'){G=null;if(R){clearInterval(R.iv);R=null}}scrollTo(0,0);({home,openings:()=>OP.list(),train,badges:trophies})[v]?.()}
const ico={flag:'<rect x="4" y="4" width="44" height="44" rx="13" fill="#ffce4a"/><path d="M16 12h20M16 10v5M36 10v5" stroke="#3a2500" stroke-width="3" stroke-linecap="round"/><rect x="12" y="14" width="28" height="25" rx="5" fill="#fffaf0"/><path d="M19 27l5 5 9-10" stroke="#ff5b3e" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 rush:'<rect x="4" y="4" width="44" height="44" rx="13" fill="#ff5b3e"/><path d="M29 9L15 29h9l-2 14 15-21h-9z" fill="#ffe9b0"/>',fix:'<rect x="4" y="4" width="44" height="44" rx="13" fill="#5fa9a6"/><path d="M37 21a12 12 0 10 1 8" stroke="#fffaf0" stroke-width="4.500" fill="none" stroke-linecap="round"/><path d="M39 12v11H28z" fill="#fffaf0"/>'};
const svg=(k)=>`<svg viewBox="0 0 52 52" aria-hidden="true">${ico[k]}</svg>`;
function home(){const L=level(S.xp),k=rank(L.l),nx=RANK.find(r=>r[0]>L.l),st=streak();
 $('masc').innerHTML=piece(k[1],'w',1);$('sStreak').textContent=st?`${st}-day streak`:'Start a streak today';$('sRating').textContent=!S.r?'':S.n<PLACE?`Level check ${S.n}/${PLACE}`:`Rating ${S.r}`;
 $('rank').textContent=`${k[2]}, level ${L.l}`;$('xp').textContent=nx?`${nx[2]} at level ${nx[0]}`:'Top rank';$('xpbar').style.width=100*L.x/L.n+'%';
 $('start').hidden=!!S.r;$('go').hidden=!S.r;$('rows').hidden=!S.r||!P.length;if(!S.r||!P.length)return;
 const d=daily(),m=S.miss.length;
 $('rows').innerHTML=`<button class="row" data-g="openings">${tower(Math.min(3,floors(S)))}<span><b>Opening towers</b><span class="soft">Play the book, build the floors</span></span><em>${floors(S)||'New'}</em></button>
 <button class="row" data-g="daily">${svg('flag')}<span><b>Today's three</b><span class="soft">${d.done.length>2?'All done. New ones tomorrow.':'Bonus 30 XP for finishing all three'}</span></span><em>${d.done.length}/3</em></button>
 <button class="row" data-g="rush">${svg('rush')}<span><b>Three-minute rush</b><span class="soft">They get harder. Three misses and you're out.</span></span><em>${S.rush?'Best '+S.rush:'New'}</em></button>
 <button class="row" data-g="review">${svg('fix')}<span><b>Fix mistakes</b><span class="soft">${m?'Solve them cleanly to clear them':'Missed puzzles will wait for you here'}</span></span><em>${m}</em></button>`}
function train(){$('themes').innerHTML=Object.entries(TH).map(([k,[n,d]])=>{const c=Math.min(25,S.th[k]||0);return`<button class="row" data-t="${k}"><span><b>${n}</b><span class="soft">${d}</span></span><span><span class="soft">${c>24?'Mastered':c+' of 25'}</span><span class="bar" style="display:block"><i style="width:${c*4}%"></i></span></span></button>`}).join('')}
function trophies(){$('figs').innerHTML=[[S.ok,'solved'],[S.n<PLACE?'–':S.r,'puzzle rating'],[S.bestDay,'best streak'],[floors(S),'floors built'],[S.ow,'openings won'],[S.ol,'openings lost']].map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join('')+`<p class="soft" style="grid-column:1/-1;margin-top:12px">${S.n<PLACE?`Solve ${PLACE-S.n} more rated puzzles and I'll estimate your rating.`:`Your level is likely between ${range().join(' and ')}. Best so far: ${S.peak}. The range narrows as you play.`} This is a puzzle rating on the Lichess scale, usually higher than a rating from games.</p>`;
 $('blist').innerHTML=BADGE.map(b=>{const on=S.bd.includes(b[0]);return`<div class="${on?'':'off'}"><svg viewBox="0 0 76 76" aria-hidden="true"><path d="M22 44l-8 28 14-6 10 8 10-8 14 6-8-28z" fill="#ff5b3e"/><circle cx="38" cy="32" r="30" fill="#ffce4a"/><circle cx="38" cy="32" r="24" fill="#f3a93a"/><g transform="translate(17 10)">${piece(b[1],'w').replace('<svg','<svg width="42" height="42" style="width:42px;height:42px;opacity:1"')}</g></svg><b>${b[2]}</b><span>${b[3]}${on?'':' (locked)'}</span></div>`}).join('');
 $('snd').textContent=`Sound: ${S.snd?'on':'off'}`}

/* ---------- board ---------- */
let flip=false,sel=null,pcs={},cells={},drag=null;
const FL='abcdefgh',xy=s=>{const x=FL.indexOf(s[0]),y=8-s[1];return flip?[7-x,7-y]:[x,y]};
const put=(e,s)=>{const[x,y]=xy(s);e.style.transform=`translate(${x*100}%,${y*100}%)`};
function build(){const c=$('sq');c.innerHTML='';cells={};for(let y=0;y<8;y++)for(let x=0;x<8;x++){const X=flip?7-x:x,Y=flip?7-y:y,s=FL[X]+(8-Y),b=document.createElement('button');b.dataset.s=s;if((X+Y)%2)b.className='d';if(y===7)b.innerHTML+=`<small>${s[0]}</small>`;if(x===0)b.innerHTML+=`<small class="r">${s[1]}</small>`;c.append(b);cells[s]=b}$('pcs').innerHTML='';pcs={};draw([]);$('orows').innerHTML=''}
const NM={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
function sync(mv){ // move one element, then reconcile the rest with the position
 if(mv&&pcs[mv.from]){pcs[mv.to]?.remove();pcs[mv.to]=pcs[mv.from];delete pcs[mv.from]}
 const now={};for(const row of G.ch.board())for(const q of row)if(q)now[q.square]=q.color+q.type;
 for(const s in pcs)if(!now[s]){pcs[s].remove();delete pcs[s]}
 for(const s in now){let e=pcs[s];if(!e){e=pcs[s]=document.createElement('div');$('pcs').append(e)}if(e.dataset.k!==now[s]){e.dataset.k=now[s];e.innerHTML=piece(now[s][1],now[s][0])}put(e,s)}
 for(const s in cells)cells[s].setAttribute('aria-label',s+(now[s]?` ${now[s][0]==='w'?'white':'black'} ${NM[now[s][1]]}`:' empty'))}
const clr=(...k)=>{for(const s in cells)cells[s].classList.remove(...k)};
const mark=(k,...ss)=>ss.forEach(s=>cells[s]?.classList.add(k));
function last(m){draw([]);clr('last','chk','hint','good','bad');mark('last',m.from,m.to);if(G.ch.inCheck()){const t=G.ch.turn();for(const s in pcs)if(pcs[s].dataset.k===t+'k')mark('chk',s)}}
function select(s){clr('sel','to','cap');sel=s;if(!s)return;mark('sel',s);for(const m of G.ch.moves({square:s,verbose:true}))mark('to',m.to),m.captured&&mark('cap',m.to)}
const mine=s=>G.ch.get(s)?.color===G.side;
function tap(s){if(!G||!G.on)return;if(sel&&s!==sel&&!mine(s)){const f=sel;select(null);attempt(f,s)}else if(mine(s))select(s===sel?null:s);else select(null)}
const at=e=>{const b=$('board').getBoundingClientRect(),x=(e.clientX-b.left)/b.width*8|0,y=(e.clientY-b.top)/b.height*8|0;if(e.clientX<b.left||e.clientY<b.top||x>7||y>7)return null;return flip?FL[7-x]+(y+1):FL[x]+(8-y)};
$('sq').addEventListener('pointerdown',e=>{if(!G||!G.on||drag)return;const s=at(e);if(!s)return;e.preventDefault();
 if(mine(s)){drag={s,was:sel===s,id:e.pointerId,x:e.clientX,y:e.clientY,g:G};select(s);try{$('sq').setPointerCapture(e.pointerId)}catch{}}else tap(s)});
$('sq').addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||drag.g!==G)return;if(!drag.mv&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;drag.mv=1;const el=pcs[drag.s],b=$('board').getBoundingClientRect(),w=b.width/8;if(!el)return;el.classList.add('drag');el.style.transform=`translate(${e.clientX-b.left-w/2}px,${e.clientY-b.top-w*(e.pointerType==='touch'?.9:.5)}px) scale(${e.pointerType==='touch'?1.35:1.1})`});
const drop=e=>{const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;const el=pcs[d.s];el?.classList.remove('drag');if(d.g!==G||!G.on)return;
 if(!d.mv){if(d.was)select(null);return}put(el,d.s);const t=e.type==='pointerup'?at(e):null;if(t&&t!==d.s){select(null);attempt(d.s,t)}};
$('sq').addEventListener('pointerup',drop);$('sq').addEventListener('pointercancel',drop);
$('sq').addEventListener('click',e=>{if(e.detail===0){const b=e.target.closest('button');b&&tap(b.dataset.s)}});

/* ---------- playing ---------- */
const NAMES={rated:'Puzzle',daily:"Today's three",review:'Fix mistakes',rush:'Rush'};
function say(a,b='',mood=1){$('s1').textContent=a;$('s2').textContent=b;$('sm').innerHTML=piece(rank(level(S.xp).l)[1],'w',mood)}
function acts(...l){$('act').innerHTML='';for(const[t,f,big]of l){const b=document.createElement('button');b.className=big?'big':'pill';b.textContent=t;b.onclick=f;$('act').append(b)}}
function next(mode,theme){let p,kind;
 if(mode==='daily'){const d=daily(),i=d.ids.find(i=>!d.done.includes(i));if(!i){show('home');toast('All three done. Come back tomorrow.');return}p=BY[i]}
 else if(mode==='review'){S.miss=S.miss.filter(i=>BY[i]);if(!S.miss.length){show('home');toast('No mistakes left to fix');return}const o=S.miss.filter(i=>i!==G?.p.id);p=BY[pick(o.length?o:S.miss)]}
 else if(mode==='rush')p=near(600+R.score*55,x=>!R.used.has(x.id));
 else if(theme)p=near(S.r-100,x=>x.t.includes(theme));else{const a=aim(S);p=near(a.at);kind=a.kind}
 load(p,mode,theme,kind)}
function load(p,mode,theme,kind){if(view!=='play')show('play');const ch=new Chess(p.fen);
 G={p,mode,theme,ch,side:ch.turn()==='w'?'b':'w',i:0,on:false,miss:false,help:0};const g=G;flip=G.side==='b';sel=null;drag=null;$('promo').hidden=true;build();sync();
 $('pt').textContent=theme?TH[theme][0]:kind==='place'?`Level check ${S.n+1} of ${PLACE}`:kind==='stretch'?'Stretch puzzle':NAMES[mode];$('pr').textContent=mode==='rush'?'':kind==='place'?p.r:`Rated ${p.r}`;$('hud').hidden=mode!=='rush';
 say(G.side==='w'?'White to move':'Black to move',kind==='stretch'?'This one is above your level. Take your time.':'Watch their last move, then find the best reply.');
 mode==='rush'?acts():acts(['Hint',hint],['Show answer',reveal]);
 later(mode==='rush'?280:600,()=>{if(g===G){step();G.on=true}})}
function step(){G.hs=0;const u=G.p.mv[G.i++],m=G.ch.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});sync(m);last(m);snd.move()}
function attempt(f,t,pr){const c=G.ch.moves({square:f,verbose:true}).filter(m=>m.to===t);if(!c.length)return;if(G.op)return OP.move(f,t);
 if(c[0].promotion&&!pr){const g=G,box=$('promo');box.innerHTML='';for(const k of'qnrb'){const b=document.createElement('button');b.innerHTML=piece(k,G.side);b.setAttribute('aria-label','Promote to '+NM[k]);b.onclick=()=>{box.hidden=true;if(g===G)attempt(f,t,k)};box.append(b)}box.hidden=false;return}
 const m=G.ch.move({from:f,to:t,promotion:pr}),u=f+t+(pr||''),g=G;sync(m);G.on=false;
 if(u===G.p.mv[G.i]||G.ch.isCheckmate()){last(m);mark('good',t);G.i++;
  if(G.i>=G.p.mv.length||G.ch.isCheckmate())return solved();
  snd.move();say('Yes!','Keep going.');later(420,()=>{if(g===G){step();G.on=true}});return}
 snd.bad();clr('hint');mark('bad',t);$('board').classList.add('shake');later(380,()=>$('board').classList.remove('shake'));fail();
 if(G.mode==='rush'){later(650,()=>{if(g===G&&R)R.lives?next('rush'):endRush()});return}
 say('Not that one','Take another look. You can still solve it.','sad');
 later(550,()=>{if(g!==G)return;G.ch.undo();clr('bad');const e=pcs[t];if(e){pcs[f]=e;delete pcs[t]}sync();G.on=true})}
function rate(win){const old=S.r,t=today();if(S.last&&S.last<t)S.rd=rest(S.rd,Math.round((Date.parse(t)-Date.parse(S.last))/864e5));S.last=t;
 const u=update(S.r,S.rd,G.p.r,win,win?S.hot:S.cold);S.r=u.r;S.rd=u.rd;S.n++;S.cold=win?0:S.cold+1;S.hot=win?S.hot+1:0;if(S.n>=PLACE)S.peak=Math.max(S.peak,S.r);if(S.n===PLACE)G.placed=1;return S.r-old}
const range=()=>[Math.max(400,S.r-2*S.rd),S.r+2*S.rd].map(x=>Math.round(x/10)*10);
const rated=()=>G.mode==='daily'||G.mode==='rated'&&!G.theme;
function fail(){if(G.miss)return;G.miss=true;S.run=0;S.seen[G.p.id]=1;if(!S.miss.includes(G.p.id))S.miss.push(G.p.id);
 if(G.mode==='rush'){R.lives--;hud()}else if(!G.help&&rated())G.d=rate(false);save()}
function tick(){const y=today();if(S.day!==y){S.days=S.day===today(-1)?S.days+1:1;S.day=y;S.bestDay=Math.max(S.bestDay,S.days);if(S.days>1)toast(`${S.days}-day streak!`)}}
function solved(){const clean=!G.miss&&!G.help,p=G.p;S.seen[p.id]=1;S.ok++;
 tick();
 if(clean){S.run++;S.bestRun=Math.max(S.bestRun,S.run);for(const t of p.t)S.th[t]=(S.th[t]||0)+1;if(G.mode==='review'){S.miss=S.miss.filter(i=>i!==p.id);S.fixed++}}
 snd.good();
 if(G.mode==='rush'){R.score++;hud();save();const g=G;later(320,()=>{if(g===G&&R)next('rush')});return}
 let d=G.d;if(clean&&rated())d=rate(true);
 let x=clean?10+Math.round(p.r/200)+Math.min(10,S.run>2?S.run:0):3;
 if(G.mode==='daily'){const D=S.daily;if(!D.done.includes(p.id))D.done.push(p.id);if(D.done.length===3){x+=30;confetti()}}
 gain(x);badges();save();
 const t=p.t.find(t=>t!=='endgame')||p.t[0],bits=[`+${x} XP`];if(d)bits.push(`rating ${S.r} (${d>0?'+':''}${d})`);if(clean&&S.run>2)bits.push(`${S.run} in a row`);
 say(clean?pick(['Brilliant!','You saw it!','Clean finish!','Sharp!']):'Solved',bits.join(', ')+(t?`. ${TH[t][0]}: ${TH[t][1]}`:''));
 const{mode,theme}=G,nx=()=>next(mode,theme),pl=G.placed;acts(['Next',()=>pl?placed(nx):nx(),1]);$('act').firstChild.focus({preventScroll:true})}
function hint(){if(!G.on)return;const u=G.p.mv[G.i];select(null);clr('hint');if(!G.help&&!G.miss&&rated())G.d=rate(false);G.help=1;G.hs++;S.run=0;save();mark('hint',u.slice(0,2));if(G.hs>1)mark('hint',u.slice(2,4));
 say(G.hs>1?'Move it here':'Use this piece',G.hs>1?'':'Tap Hint again to see where it goes.'+(rated()?' With a hint, this one counts as a miss for your rating.':''))}
function reveal(){if(!G.on)return;const g=G,{mode,theme}=G;G.on=false;select(null);fail();say('Here\'s the idea','It\'s saved under Fix mistakes so you can try again.');acts();
 if(mode==='daily'&&!S.daily.done.includes(G.p.id))S.daily.done.push(G.p.id);save();
 const go=()=>{if(g!==G)return;if(G.i<G.p.mv.length){step();later(850,go)}else{const t=G.p.t.find(t=>t!=='endgame')||G.p.t[0];if(t)say(TH[t][0],TH[t][1]);acts(['Next',()=>g.placed?placed(()=>next(mode,theme)):next(mode,theme),1])}};go()}
function placed(f){const[a,b]=range();confetti();snd.up();pop(piece(rank(level(S.xp).l)[1],'w',1),`Your rating: ${S.r}`,`Most likely between ${a} and ${b}. From here, most puzzles sit just below your level, with a harder one every fifth.`,'Bring it on',f)}

/* ---------- rush ---------- */
function rush(){R={score:0,lives:3,used:new Set(),end:Date.now()+180000};show('play');R.iv=setInterval(()=>{hud();if(R&&Date.now()>R.end)endRush()},250);next('rush');hud()}
function hud(){if(!R)return;const l=Math.max(0,R.end-Date.now()),s=Math.ceil(l/1000);$('hs').textContent=`${R.score} solved`;$('hm').textContent=`${R.lives} ${R.lives===1?'life':'lives'}`;$('ht').style.width=l/1800+'%';$('pr').textContent=`${s/60|0}:${String(s%60).padStart(2,'0')}`;if(G)R.used.add(G.p.id)}
function endRush(){if(!R)return;clearInterval(R.iv);const n=R.score,best=n>S.rush;if(G)G.on=false;R=null;if(best)S.rush=n;const x=n*5;show('home');
 pop(piece('r','w',n?1:'sad'),`${n} solved`,`${best&&n?'New best! ':`Best: ${S.rush}. `}+${x} XP`,'Done',()=>{gain(x);badges();save();home()});if(best&&n){confetti();snd.up()}}

/* ---------- opening towers: openings.js plays them on this board ---------- */
function draw(l){ // arrows: [['e2e4','#ffce4a'],...]
 $('arr').innerHTML=l.map(([u,c])=>{const[a,b]=xy(u.slice(0,2)),[p,q]=xy(u.slice(2,4)),d=Math.hypot(p-a,q-b),e=(p-a)/d,f=(q-b)/d,P=(l,s)=>`${(a+.5+e*l-f*s).toFixed(3)} ${(b+.5+f*l+e*s).toFixed(3)}`,h=d-.42;
  return`<path fill="${c}" stroke="#3a2430" stroke-width=".04" stroke-linejoin="round" opacity=".94" d="M${P(.25,.09)}L${P(h,.09)}L${P(h,.24)}L${P(d-.06,0)}L${P(h,-.24)}L${P(h,-.09)}L${P(.25,-.09)}z"/>`}).join('')}
const OP=openings({$,S:()=>S,G:()=>G,save,say,acts,sync,last,mark,clr,snd,gain,tick,badges,confetti,pop,show,toast,draw,fixIcon:svg('fix'),flipped:()=>flip,turn:()=>{flip=!flip},
 shake:()=>{$('board').classList.add('shake');later(380,()=>$('board').classList.remove('shake'))},
 begin:(ch,side,o)=>{if(view!=='play')show('play');G={ch,side,on:false,...o};flip=side==='b';sel=null;drag=null;$('promo').hidden=true;build();sync();return G}});

/* ---------- wiring ---------- */
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>show(b.dataset.v));
$('back').onclick=()=>{if(R)endRush();else show(G?.op?'openings':G?.theme?'train':'home')};
$('start').onclick=e=>{const r=+e.target.dataset?.r;if(r){S.r=r;S.rd=START;save();next('rated')}};
$('go').onclick=()=>P.length&&next('rated');
$('rows').onclick=e=>{const g=e.target.closest('button')?.dataset.g;g==='rush'?rush():g==='openings'?show(g):g&&next(g)};
$('themes').onclick=e=>{const t=e.target.closest('button')?.dataset.t;if(!t||!P.length)return;if(!S.r){show('home');toast('Pick your strength first');return}next('rated',t)};
const msg=t=>$('setmsg').textContent=t;
$('snd').onclick=()=>{S.snd=!S.snd;save();trophies();snd.good()};
$('copy').onclick=()=>{const c=btoa(unescape(encodeURIComponent(JSON.stringify(S))));navigator.clipboard?.writeText(c).then(()=>msg('Copied. Paste it into the other copy.'),()=>{$('code').value=c;$('code').select();msg('Select the code above and copy it.')})};
$('restore').onclick=()=>{try{const o=JSON.parse(decodeURIComponent(escape(atob($('code').value.trim()))));if(typeof o.xp!=='number'||!o.seen)throw 0;S=adopt(o);save();trophies();$('code').value='';msg('Progress restored.')}catch{msg('That code doesn\'t look right. Copy it again in full.')}};
let sure=0;$('reset').onclick=()=>{if(!sure){sure=1;$('reset').textContent='Tap again to erase everything';later(4000,()=>{sure=0;$('reset').textContent='Erase all progress'});return}S=FRESH();save();show('home')};
show('home');
loaded.then(()=>{const n=P.length-S.pc;if(S.pc&&n>0)toast(`${n.toLocaleString('en')} new puzzles added`);$('pcount').textContent=`${P.length.toLocaleString('en')} puzzles on this device. New ones arrive about once a month when you open the game online.`;S.pc=P.length;save();if(view==='home')home()},()=>{$('go').hidden=$('start').hidden=true;toast('Puzzles didn\'t load. Reopen the game to try again.')});
