import {Chess} from './chess.js';
import {graph} from './graph.js';
import {PLACE,START,update,rest,aim} from './elo.js';
import {openings} from './openings.js';
import {where as stand,scene,road} from './castle.js';
import {tree,size,puzzleDays,DAY} from './tree.js';
import {castles} from './climb.js';
import {puzzles as getPuzzles,level} from './puzzles.js';
import * as stored from './history.js';
import {FRESH,adopt,merge} from './save.js';
import {versus} from './versus.js';
import {taken,takenRow} from './taken.js';
import {dress,worn,item,goal,metal} from './gear.js';
import {diary} from './diary.js';
import {mystyle} from './mystyle.js';
import * as fish from './fish.js';
import {analysis,treeOf} from './analysis.js';
import {facts,words,hints,play as put1} from './explain.js';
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
const face={p:[20,25,11.200],r:[19,26,24],b:[19.800,25.200,22],q:[19,26,26],k:[19,26,23],n:[0,0,0]};
function piece(t,c,fun){
 const [f,s]=c==='w'?['#fffaf0','#3a2430']:['#4a2238','#210a18'], hi=c==='w'?'':'<path d="M13 38.500h19" stroke="#8d5273" stroke-width="1.500"/>';
 let e=t==='n'?`<circle cx="17.800" cy="14" r="1.500" fill="${c==='w'?s:'#ffd9b0'}" stroke="none"/>`:'';
 if(fun){const [a,b,y]=face[t];e=t==='n'?`<circle cx="18" cy="14.500" r="2.600" fill="#fff" stroke="none"/><circle cx="17.500" cy="14.700" r="1.400" fill="#210a18" stroke="none"/><path d="M10.500 22.500q2 1 3.500-.5" fill="none"/>`:`<g stroke="none" fill="#210a18"><circle cx="${a}" cy="${y}" r="1.300"/><circle cx="${b}" cy="${y}" r="1.300"/></g><path d="M${(a+b)/2-1.800} ${y+(fun==='sad'?3.700:2.300)}q1.800 ${fun==='sad'?-1.800:2.200} 3.600 0" fill="none" stroke="#210a18" stroke-width="1.100"/>`}
 return `<svg viewBox="0 0 45 45" aria-hidden="true"><g fill="${f}" stroke="${s}" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round">${SH[t]}<rect x="9.500" y="35.500" width="26" height="6" rx="3"/>${hi}${e}</g></svg>`}

/* ---------- facts ---------- */
const TH={mateIn1:['Mate in 1','One move ends the game.'],mateIn2:['Mate in 2','Force checkmate in two moves.'],mateIn3:['Mate in 3','Force checkmate in three moves.'],fork:['Fork','One piece attacks two targets at once.'],pin:['Pin','A piece can\'t move without exposing something better behind it.'],skewer:['Skewer','Attack a big piece; when it moves, take what\'s behind.'],discoveredAttack:['Discovered attack','Move one piece to unleash another behind it.'],sacrifice:['Sacrifice','Give up material to get more back.'],deflection:['Deflection','Drag a defender away from its job.'],hangingPiece:['Hanging piece','Something is undefended. Take it.'],trappedPiece:['Trapped piece','Catch a piece that has no safe square.'],backRankMate:['Back rank mate','The king is boxed in behind its own pawns.'],smotheredMate:['Smothered mate','A knight mates a king surrounded by its own pieces.'],promotion:['Promotion','Get a pawn to the far end.'],endgame:['Endgame','Few pieces left, every move counts.'],quietMove:['Quiet move','No check, no capture, but deadly.']};
const RANK=[[0,'p','Pawn'],[900,'n','Knight'],[1200,'b','Bishop'],[1500,'r','Rook'],[1800,'q','Queen'],[2100,'k','King']]; // your piece, by your best puzzle rating
const rankOf=x=>RANK.filter(r=>r[0]<=x).pop(),rank=()=>rankOf(S.n<PLACE?S.r:S.peak);
const BADGE=[['first','p','First steps','Solve 1 puzzle',s=>s.ok>=1],['c50','n','Half century','Solve 50',s=>s.ok>=50],['c250','r','Grinder','Solve 250',s=>s.ok>=250],['c1000','k','Thousand club','Solve 1,000',s=>s.ok>=1000],['s5','b','On a roll','5 clean in a row',s=>s.bestRun>=5],['s15','q','Untouchable','15 clean in a row',s=>s.bestRun>=15],['d3','p','Regular','3-day streak',s=>s.bestDay>=3],['d7','n','Full week','7-day streak',s=>s.bestDay>=7],['d30','k','Whole month','30-day streak',s=>s.bestDay>=30],['r10','r','Quick hands','Score 10 in Rush',s=>s.rush>=10],['r20','q','Lightning','Score 20 in Rush',s=>s.rush>=20],['m1','b','Specialist','Solve 25 of one kind cleanly',s=>Object.values(s.th).some(n=>n>=25)],['e1500','r','Sharp eye','Rating 1500',s=>s.peak>=1500],['e2000','q','Tactician','Rating 2000',s=>s.peak>=2000],['fix','n','Second chance','Fix 10 mistakes',s=>s.fixed>=10],['o1','p','Builder','Build your first piece',s=>s.own>0||Object.values(s.up).some(l=>l.length)],['o3','r','Solid ground','Build one part of a castle',s=>Object.values(s.cc).some(n=>n>2)||Object.values(s.op).some(n=>n>2)],['o5','b','Repertoire','Find 5 openings',s=>new Set([...Object.keys(s.cc).map(k=>k.slice(2)),...Object.keys(s.op)]).size>=5],['o30','q','Explorer','Discover 30 variants',s=>Object.keys(s.vd).length>=30],['cw','n','Out of the woods','Finish the wood castle',s=>s.own>=1],['g1','p','First win','Win a game',s=>s.gw>=1],['g10','r','Giant slayer','Win 10 games',s=>s.gw>=10],['cs','r','Stone mason','Finish the stone castle',s=>s.own>=3],['cd','k','Diamond castle','Finish all eight castles',s=>s.own>=8],['of','n','Theory student','Fix 10 opening mistakes',s=>s.of>=10]];
const SHOWN='o5 o30 o1 cw cd c50 g1 d7'.split(' ').map(k=>BADGE.find(b=>b[0]===k)); // the trophies on the page. The others are still counted, silently, so that they can come back

/* ---------- saved state ---------- */
let S=FRESH();
{let raw=null;try{raw=localStorage.getItem(KEY);S=adopt(JSON.parse(raw))}catch{try{if(raw?.length>(localStorage.getItem(KEY+'-broken')?.length||0))localStorage.setItem(KEY+'-broken',raw)}catch{}}} // a save that can't be read is put aside, not lost
const save=()=>{S.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
// the app can be open twice: take over what the other copy saved. A game that went on there is closed here
const pull=()=>{let o;try{o=adopt(JSON.parse(localStorage.getItem(KEY)))}catch{return}if(o.at<=S.at)return;S=merge(S,o);
 if(G?.vs&&!G.done&&S.games.find(g=>g.id===G.oid)?.mv.join()!==G.mv.join())show('home');else fresh();settle()};
addEventListener('storage',e=>{if(e.key===KEY)pull()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull();else stored.keep(S).catch(()=>{})});stored.keep(S).catch(()=>{}); // what the save will drop one day goes to the diary's own storage
const streak=()=>S.day>=today(-1)?S.days:0;

/* ---------- puzzles ---------- */
let P=[],BY={},ALL=[]; // P: free for rated play and Rush. The puzzles of a day join them when that day is over. BY has the boards of dropped months too
const fetched=async()=>{ALL=await getPuzzles(l=>stored.keepBoards(l.filter(p=>S.seen[p.id])));for(const p of[...await stored.boards().catch(()=>[]),...ALL])BY[p.id]=p;const d=today();P=ALL.filter(p=>!p.d||p.d<d)};
const missed=()=>S.miss.filter(i=>BY[i]); // a mistake from another phone can be in a puzzle that hasn't arrived here yet: it stays in the save
function near(target,ok=()=>1,rnd=Math.random){
 let pool=P.filter(p=>ok(p)&&!S.seen[p.id]);if(pool.length<5)pool=P.filter(ok);
 return pool.map(p=>[Math.abs(p.r-target),p]).sort((a,b)=>a[0]-b[0]).slice(0,40).map(x=>x[1])[rnd()*Math.min(40,pool.length)|0]}
// the same three for everybody of a level, whatever they have solved before. Without the files for today: three near your rating
function daily(){
 const d=today();
 if(!S.daily||S.daily.d!==d||S.daily.ids.some(i=>!BY[i])){const l=level(S.r||900),q=ALL.filter(p=>p.d===d&&p.l===l).sort((a,b)=>a.r-b.r);if(q.length){S.daily={d,ids:q.map(p=>p.id),done:[]};save();return S.daily}
  let h=[...d].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7);const rnd=()=>{h=Math.imul(h^h>>>15,0x2c1b3c6d)+0x9e3779b9|0;return(h>>>0)/2**32},b=S.r||900,ids=[];
  for(const o of[-150,0,150])ids.push(near(b+o,p=>!ids.includes(p.id),rnd).id);S.daily={d,ids,done:[]};save()}
 return S.daily}

/* ---------- sound ---------- */
// Phones allow sound only from a real touch: the end of a tap or a click, not its start, and not a move that arrives later. So every one of them wakes it, also after a call or another app took it away
let AC;const wake=()=>{if(!S.snd)return;try{AC||=new(window.AudioContext||webkitAudioContext)();if(AC.state!=='running')return AC.resume()?.catch(()=>{})}catch{}};
for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,wake,{capture:true,passive:true});
const ring=(f,t,l,ty)=>{try{const o=AC.createOscillator(),g=AC.createGain(),a=AC.currentTime+t;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(.16,a);g.gain.exponentialRampToValueAtTime(.001,a+l);o.connect(g).connect(AC.destination);o.start(a);o.stop(a+l)}catch{}};
// a sound that had to wait too long is dropped, or they would all come at once
const tone=(f,t=0,l=.12,ty='triangle')=>{if(!S.snd)return;const w=wake(),at=Date.now();if(!AC)return;if(!w)ring(f,t,l,ty);else w.then(()=>{if(AC.state==='running'&&Date.now()-at<400)ring(f,t,l,ty)})};
const snd={move:()=>{tone(620,0,.09);tone(310,0,.12)},good:()=>[523,659,784].forEach((f,i)=>tone(f,i*.08,.16)),bad:()=>tone(150,0,.25,'sawtooth'),up:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.12,.3))};

/* ---------- toasts, pop-ups ---------- */
let tq=[],tb=0;
function toast(m){if(m)tq.push(m);if(tb||!tq.length)return;tb=1;$('toast').textContent=tq.shift();$('toast').hidden=false;later(2300,()=>{$('toast').hidden=true;tb=0;toast()})}
function confetti(){for(let i=0;i<28;i++){const e=document.createElement('i');e.className='cf';e.style.cssText=`left:${Math.random()*100}vw;background:${pick(['#ff5b3e','#ffce4a','#f3ead8','#5fa9a6'])};animation-delay:${Math.random()*.4}s`;document.body.append(e);later(2300,()=>e.remove())}}
function pop(art,h,t,btn,f){$('pop').innerHTML=`<div class="m">${art}</div><h2>${h}</h2><p>${t}</p><button class="big">${btn}</button>`;$('pop').hidden=false;const b=$('pop').querySelector('button');b.focus({focusVisible:false});b.onclick=()=>{$('pop').hidden=true;f&&f()}}
function gain(x){S.xp+=x}
function badges(){for(const b of BADGE)if(!S.bd.includes(b[0])&&b[4](S)){S.bd.push(b[0]);if(SHOWN.includes(b))toast(`Trophy won: ${b[2]}`)}}

/* ---------- views ---------- */
let view='home',tab='home',G=null,R=null; // tab: the page a puzzle or game was started from, where Back leads
const fresh=()=>({home,openings:()=>CB.page(),train,badges:trophies,diary:()=>DI.list()})[view]?.();
let look=()=>{}; // looks for a new version, set at the end of this file
function show(v){const from=view;view=v;if(v!=='play'){tab=v;look()}for(const i of['home','openings','train','badges','diary','play'])$(i).hidden=i!==v;document.querySelector('nav').hidden=v==='play'||v==='diary';
 document.querySelectorAll('nav button').forEach(b=>b.dataset.v===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 if(v!=='play'){G=null;if(R){clearInterval(R.iv);R=null}}scrollTo(0,0);({home,openings:()=>CB.page(),train,badges:trophies,diary:()=>DI.list(from)})[v]?.();if(v!=='play'){VS.badge();MY.study()}}
const ico={solve:'<rect x="4" y="4" width="44" height="44" rx="13" fill="#2b8a8a"/><path d="M14 14h12v12H14zM26 26h12v12H26z" fill="#fffaf0"/><path d="M26 14h12v12H26zM14 26h12v12H14z" fill="#ffce4a"/>',versus:'<rect x="4" y="4" width="44" height="44" rx="13" fill="#8b2b42"/><path d="M10 38h15l-2-3c-1-4-2-6-2-9h-7c0 3-1 5-2 9z" fill="#fffaf0"/><circle cx="17.500" cy="20" r="5.500" fill="#fffaf0"/><path d="M27 38h15l-2-3c-1-4-2-6-2-9h-7c0 3-1 5-2 9z" fill="#ffce4a"/><circle cx="34.500" cy="20" r="5.500" fill="#ffce4a"/>',flag:'<rect x="4" y="4" width="44" height="44" rx="13" fill="#ffce4a"/><path d="M16 12h20M16 10v5M36 10v5" stroke="#3a2500" stroke-width="3" stroke-linecap="round"/><rect x="12" y="14" width="28" height="25" rx="5" fill="#fffaf0"/><path d="M19 27l5 5 9-10" stroke="#ff5b3e" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 diary:'<rect x="4" y="4" width="44" height="44" rx="13" fill="#ffce4a"/><path d="M15 13h19a3 3 0 013 3v20a3 3 0 01-3 3H15z" fill="#fffaf0" stroke="#3a2500" stroke-width="2.600" stroke-linejoin="round"/><path d="M20 13v26" stroke="#3a2500" stroke-width="2.600"/><path d="M25 21h7M25 27h7" stroke="#ff5b3e" stroke-width="3" stroke-linecap="round"/>',
 rush:'<rect x="4" y="4" width="44" height="44" rx="13" fill="#ff5b3e"/><path d="M29 9L15 29h9l-2 14 15-21h-9z" fill="#ffe9b0"/>',fix:'<rect x="4" y="4" width="44" height="44" rx="13" fill="#5fa9a6"/><path d="M37 21a12 12 0 10 1 8" stroke="#fffaf0" stroke-width="4.500" fill="none" stroke-linecap="round"/><path d="M39 12v11H28z" fill="#fffaf0"/>'};
const svg=(k)=>`<svg viewBox="0 0 52 52" aria-hidden="true">${ico[k]}</svg>`;
// your piece with its gear, the same on Home and in a game
const hero=()=>{const t=rank()[1];return dress(piece(t,'w',1),t,S.gp,MY.own())};
function home(){const k=rank(),st=streak(),w=stand(S.own,S.up[S.own],S.gc);
 $('cas').innerHTML=scene(w,S.own>0||w.built.length+w.half.length>0);const hb=$('cas').closest('.hero').getBoundingClientRect();$('cas').ownerSVGElement.setAttribute('preserveAspectRatio',hb.width/hb.height>4/3?'xMidYMax meet':'xMidYMax slice');$('road').innerHTML=road(w);
 {const n=size(S.pd,today),t=S.r&&P.length?daily().done.length:0;$('ptree').innerHTML=tree(n,t);$('ptree').setAttribute('aria-label',`Open Puzzles. Your apple tree: puzzles on ${n} of 7 days, ${t} of today's three done`)}
 $('masc').innerHTML=hero();$('masc').setAttribute('aria-label',['Your ratings. Your piece: '+k[2],...worn(S.gp)].join(', '));$('sStreak').textContent=st?`${st}-day streak`:'Start a streak today';$('sRating').textContent=!S.r?'':S.n<PLACE?`Level check ${S.n}/${PLACE}`:`Rating ${S.r}`;rows()}
function rows(){
 $('start').hidden=!!S.r;$('rows').hidden=!S.r||!P.length;if(!S.r||!P.length)return;
 // the big button: a game that can't wait, or else first find the level, then today's three, then more puzzles
 const d=daily().done.length,[g,b,t]=S.n<PLACE?['rated','Find your level',`${S.n} of ${PLACE} puzzles done`]:d<3?['daily',"Today's three",`${d} of 3 done`]:['rated','Solve puzzles',`Today's three are done. Your rating is ${S.r}.`],[first,games]=VS.home();
 $('rows').innerHTML=(first||`<button class="big" data-g="${g}"><span>${b}<small>${t}</small></span></button>`)+games
 +(first?row(g,svg(g==='daily'?'flag':'solve'),b,t,'›'):'')+row('versus',svg('versus'),'Play a game','Fast, slow or without a clock',S.gr||'New')
 +row('diary',svg('diary'),'Diary',DI.today(),'›')}
const row=(g,i,b,s,e)=>`<button class="row" data-g="${g}">${i}<span><b>${b}</b><span class="soft">${s}</span></span><em>${e}</em></button>`;
function train(){const m=missed().length,d=S.r&&P.length?daily().done.length:0;
 $('prow').innerHTML=row('daily',svg('flag'),"Today's three",d>2?'All done. New ones tomorrow.':'Bonus 30 XP for finishing all three',d+'/3')
 +row('rated',svg('solve'),'Solve puzzles',S.n<PLACE?'Ten puzzles find your level':'Always around your level',S.n<PLACE?`${S.n}/${PLACE}`:S.r)
 +row('rush',svg('rush'),'Three-minute rush',"They get harder. Three misses and you're out.",S.rush?'Best '+S.rush:'New')
 +(m?row('review',svg('fix'),'Fix puzzle mistakes','Solve them cleanly to clear them',m):'');}
// all five ratings: puzzles, and one for each group of games
const ratings=()=>{const k=rank(),nx=RANK.find(r=>r[0]>k[0]);return[{n:'Puzzles',r:S.n<PLACE?0:S.r,i:piece(k[1],'w').replace('0 0 45 45','4 3 37 39'),t:S.n<PLACE?`Level check ${S.n} of ${PLACE}`:nx?`${k[2]}. ${nx[2]} at ${nx[0]}`:'King, the highest'},
 ...[['bullet','Bullet'],['blitz','Blitz'],['rapid','Rapid'],['no','Daily and No clock','Daily']].map(([g,n,s])=>({n,s,r:!S.gp[g]?0:g==='no'?S.gr:S.gs[g]?.r||0,i:item(g,metal(S.gp[g])),t:goal(g,S.gp[g])}))]};
// a tap on your piece on Home
function bubble(){const d=$('mine'),m=$('masc').getBoundingClientRect(),z=d.querySelector('i'),w=d.querySelector('div');$('mh').textContent='Your '+rank()[2];$('mr').innerHTML=ratings().map(o=>`<span${o.r?'':' class="no"'}>${o.i}<b>${o.r||'–'}</b><small>${o.s||o.n}</small></span>`).join('');z.innerHTML=$('masc').innerHTML;d.showModal(),d.focus();
 z.style.cssText=`left:${m.left}px;top:${m.top}px;width:${m.width}px;height:${m.height}px`;const fits=m.bottom+w.offsetHeight+18<innerHeight;w.classList.toggle('by',!fits);const r=Math.min(innerWidth-(fits?m.right:m.left-10),innerWidth-16-w.offsetWidth);w.style.right=r+'px';w.style.setProperty('--tip',innerWidth-r-m.left-m.width/2-12+'px');w.style.top=Math.max(8,Math.min(m.bottom+10,innerHeight-w.offsetHeight-12))+'px'} // no room below: beside the piece
// your rating over time, first for the speed you played last
function past(){const now=Date.now(),l=Object.entries(S.rh).filter(([,p])=>p.length),of=k=>k==='no'?S.gr:S.gs[k]?.r;$('rgh').hidden=!l.length;if(l.length)graph($('rgr'),{lines:Object.fromEntries(l.map(([k,p])=>[k,[...p,[now,of(k)||p.at(-1)[1]]]])),k:l.reduce((a,b)=>b[1].at(-1)[0]>a[1].at(-1)[0]?b:a)[0]},now)}
function trophies(){MY.show();past();$('rts').innerHTML=ratings().map(o=>`<div${o.r?'':' class="no"'}>${o.i}<span><b>${o.n}</b><small>${o.t}</small></span><em>${o.r||'–'}</em></div>`).join('');$('figs').innerHTML=[[S.ok,'solved'],[S.bestDay,'best streak'],[Object.keys(S.vd).length,'variants found'],[S.ow,'good climbs'],[`${S.gw}–${S.gd}–${S.gl}`,'win, draw, loss']].map(([a,b],i)=>`<div${i>3?' class="wd"':''}><b>${a}</b>${b}</div>`).join('')+`<p class="soft" style="grid-column:1/-1;margin-top:12px">${S.n<PLACE?`Solve ${PLACE-S.n} more rated puzzles and I'll estimate your rating.`:`Your level is likely between ${range().join(' and ')}. Best so far: ${S.peak}. The range narrows as you play.`} This is a puzzle rating on the Lichess scale, usually higher than a rating from games.</p>`;
 $('blist').innerHTML=SHOWN.map(b=>{const on=S.bd.includes(b[0]);return`<div class="${on?'':'off'}"><svg viewBox="0 0 76 76" aria-hidden="true"><path d="M22 44l-8 28 14-6 10 8 10-8 14 6-8-28z" fill="#ff5b3e"/><circle cx="38" cy="32" r="30" fill="#ffce4a"/><circle cx="38" cy="32" r="24" fill="#f3a93a"/><g transform="translate(17 10)">${piece(b[1],'w').replace('<svg','<svg width="42" height="42" style="width:42px;height:42px;opacity:1"')}</g></svg><b>${b[2]}</b><span>${b[3]}${on?'':' (locked)'}</span></div>`}).join('');
 $('snd').textContent=`Sound: ${S.snd?'on':'off'}`}

/* ---------- board ---------- */
let flip=false,sel=null,pcs={},cells={},drag=null;
const FL='abcdefgh',xy=s=>{const x=FL.indexOf(s[0]),y=8-s[1];return flip?[7-x,7-y]:[x,y]};
const put=(e,s)=>{const[x,y]=xy(s);e.style.transform=`translate(${x*100}%,${y*100}%)`};
function build(){const c=$('sq');c.innerHTML='';cells={};for(let y=0;y<8;y++)for(let x=0;x<8;x++){const X=flip?7-x:x,Y=flip?7-y:y,s=FL[X]+(8-Y),b=document.createElement('button');b.dataset.s=s;if((X+Y)%2)b.className='d';if(y===7)b.innerHTML+=`<small>${s[0]}</small>`;if(x===0)b.innerHTML+=`<small class="r">${s[1]}</small>`;c.append(b);cells[s]=b}$('pcs').innerHTML='';pcs={};draw([]);$('play').classList.toggle('ex',!!G.an);$('play').classList.toggle('tc',!!G.tc);$('play').classList.remove('fin');$('cb').hidden=true}
const NM={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
function sync(mv){ // move one element, then reconcile the rest with the position
 if(mv&&pcs[mv.from]){pcs[mv.to]?.remove();pcs[mv.to]=pcs[mv.from];delete pcs[mv.from]}
 const now={};for(const row of G.ch.board())for(const q of row)if(q)now[q.square]=q.color+q.type;
 for(const s in pcs)if(!now[s]){pcs[s].remove();delete pcs[s]}
 for(const s in now){let e=pcs[s];if(!e){e=pcs[s]=document.createElement('div');$('pcs').append(e)}if(e.dataset.k!==now[s]){e.dataset.k=now[s];e.innerHTML=piece(now[s][1],now[s][0])}put(e,s)}
 for(const s in cells)cells[s].setAttribute('aria-label',s+(now[s]?` ${now[s][0]==='w'?'white':'black'} ${NM[now[s][1]]}`:' empty'));
 const t=taken(G.ch),me=flip?'b':'w';for(const[i,c]of[['ca',flip?'w':'b'],['cz',me]]){const h=takenRow(t,c,piece);$(i==='ca'?'ta':'tz').innerHTML=G.tc?'':h;const e=G.tc&&$(i).querySelector('.tw');if(e)e.innerHTML=h}}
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
const NAMES={rated:'Puzzle',daily:"Today's three",review:'Fix puzzle mistakes',rush:'Rush'};
function say(a,b='',mood=1){$('s1').textContent=a;$('s2').textContent=b;$('sm').innerHTML=piece(rank()[1],'w',mood)}
function acts(...l){$('act').innerHTML='';for(const[t,f,big,sub]of l){const b=document.createElement('button');b.className=big?'big':'pill';b.textContent=t;if(sub){const s=document.createElement('small');s.textContent=sub;b.append(s)}b.onclick=f;$('act').append(b)}}
function next(mode){let p,kind;
 if(mode==='daily'){const d=daily(),i=d.ids.find(i=>!d.done.includes(i));if(!i){show(tab);toast('All three done. Come back tomorrow.');return}p=BY[i]}
 else if(mode==='review'){const l=missed();if(!l.length){show(tab);toast('No mistakes left to fix');return}const o=l.filter(i=>i!==G?.p?.id);p=BY[pick(o.length?o:l)]}
 else if(mode==='rush')p=near(600+R.score*55,x=>!R.used.has(x.id));
 else{const a=aim(S);p=near(a.at);kind=a.kind}
 load(p,mode,kind)}
function load(p,mode,kind){if(view!=='play')show('play');const ch=new Chess(p.fen);
 G={p,mode,ch,side:ch.turn()==='w'?'b':'w',i:0,on:false,miss:false,help:0};const g=G;flip=G.side==='b';sel=null;drag=null;$('promo').hidden=true;build();sync();
 $('pt').textContent=kind==='place'?`Level check ${S.n+1} of ${PLACE}`:kind==='stretch'?'Stretch puzzle':NAMES[mode];$('pr').textContent=mode==='rush'?'':kind==='place'?p.r:`Rated ${p.r}`;$('hud').hidden=mode!=='rush';
 say(G.side==='w'?'White to move':'Black to move',kind==='stretch'?'This one is above your level. Take your time.':'Watch their last move, then find the best reply.');
 mode==='rush'?acts():(base(),fish.start());
 later(mode==='rush'?280:600,()=>{if(g===G){step();G.on=true}})}
const base=()=>acts(...(G.wrong?[['Why not?',why]]:[]),...(G.hs>2?[]:[[['Hint','More help','Show the move'][G.hs||0],hint,0,G.hs===1&&!G.help&&!G.miss&&rated()?'counts as a miss':'']]),['Show answer',reveal]);
function step(){G.hs=0;const u=G.p.mv[G.i++],m=G.ch.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});G.lm=m;sync(m);last(m);snd.move()}
function attempt(f,t,pr){const c=G.ch.moves({square:f,verbose:true}).filter(m=>m.to===t);if(!c.length)return;if(G.op)return OP.move(f,t);
 if(c[0].promotion&&!pr){const g=G,box=$('promo');box.innerHTML='';for(const k of'qnrb'){const b=document.createElement('button');b.innerHTML=piece(k,G.side);b.setAttribute('aria-label','Promote to '+NM[k]);b.onclick=()=>{box.hidden=true;if(g===G)attempt(f,t,k)};box.append(b)}box.hidden=false;return}
 if(G.an)return AN.move(f+t+(pr||''));if(G.vs)return VS.move(f+t+(pr||''));if(G.cl)return CB.move(f+t+(pr||''));
 const m=G.ch.move({from:f,to:t,promotion:pr}),u=f+t+(pr||''),g=G;sync(m);G.on=false;
 if(u===G.p.mv[G.i]||G.ch.isCheckmate()){last(m);mark('good',t);G.i++;
  if(G.i>=G.p.mv.length||G.ch.isCheckmate())return solved();
  snd.move();say('Yes!','Keep going.');G.wrong=null;G.hs=0;base();later(420,()=>{if(g===G){step();G.on=true}});return}
 snd.bad();clr('hint');mark('bad',t);$('board').classList.add('shake');later(380,()=>$('board').classList.remove('shake'));if(!(G.tries||=[]).some(t=>t.u===u&&t.i===G.i))G.tries.push({i:G.i,u});fail();
 if(G.mode==='rush'){later(650,()=>{if(g===G&&R)R.lives?next('rush'):endRush()});return}
 say('Not that one','Take another look, or tap Why not? to see what goes wrong.','sad');
 const fen=G.ch.fen();G.wrong={u,r:G.ch.isGameOver()?Promise.resolve(null):fish.sure(fen,1500)};base();
 later(550,()=>{if(g!==G)return;G.ch.undo();clr('bad');const e=pcs[t];if(e){pcs[f]=e;delete pcs[t]}sync();G.on=true})}
function rate(win){const was=rank(),old=S.r,t=today();if(S.last&&S.last<t)S.rd=rest(S.rd,Math.round((Date.parse(t)-Date.parse(S.last))/864e5));S.last=t;
 const u=update(S.r,S.rd,G.p.r,win,win?S.hot:S.cold);S.r=u.r;S.rd=u.rd;S.n++;S.cold=win?0:S.cold+1;S.hot=win?S.hot+1:0;if(S.n>=PLACE)S.peak=Math.max(S.peak,S.r);if(S.n===PLACE)G.placed=1;const k=rank();if(S.n>PLACE&&k[0]>was[0]){snd.up();confetti();pop(piece(k[1],'w',1),`You're a ${k[2]}!`,`Your best rating is ${S.peak}. The climb goes on.`,'Keep climbing')}return S.r-old}
const range=()=>[Math.max(400,S.r-2*S.rd),S.r+2*S.rd].map(x=>Math.round(x/10)*10);
const rated=()=>G.mode==='daily'||G.mode==='rated';
// note the puzzle for the diary, with the wrong tries
function jot(){const i=G.p.id,w=(G.tries||[]).map(t=>[t.i,t.u]),old=S.pp.find(o=>o.i===i);S.pp=[...S.pp.filter(o=>o!==old),{i,t:Date.now(),...((w.length||old?.w)&&{w:w.length?w:old.w})}].slice(-1500);Object.assign(S.pd,puzzleDays(S.pp.slice(-DAY)))} // the newest come last, so these tell whether today counts
function fail(){jot();if(G.miss){save();return}G.miss=true;S.run=0;S.seen[G.p.id]=1;if(!S.miss.includes(G.p.id))S.miss.push(G.p.id);
 if(G.mode==='rush'){R.lives--;hud()}else if(!G.help&&rated())G.d=rate(false);save()}
// flying west can put the date back a day: that is no new day. A day further ahead was a wrong clock
function tick(){const y=today();if(S.day<y||S.day>today(1)){S.days=S.day===today(-1)?S.days+1:1;S.day=y;S.bestDay=Math.max(S.bestDay,S.days);if(S.days>1)toast(`${S.days}-day streak!`)}}
function solved(){const clean=!G.miss&&!G.help,p=G.p;S.seen[p.id]=1;S.ok++;jot();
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
 const{mode}=G,nx=()=>next(mode),pl=G.placed;finish(G,()=>pl?placed(nx):nx());$('act').lastChild.focus({preventScroll:true})}
const now=()=>({sol:G.p.mv.slice(G.i),themes:G.p.t,first:G.i===1});
// three hints for every move: the idea, the piece, the move. The first is free; from the second on the puzzle counts as a miss
function hint(){if(!G.on)return;const o=now(),u=o.sol[0],h=hints(Chess,G.ch.fen(),o.sol,{...o,past:{fen:G.p.fen,moves:G.p.mv.slice(0,G.i)}});select(null);clr('hint');G.hs=Math.min(3,G.hs+1);
 const free=!G.help&&!G.miss;if(G.hs>1){if(free&&rated())G.d=rate(false);G.help=1;S.run=0;save()}
 if(G.hs>1)mark('hint',u.slice(0,2));if(G.hs>2)mark('hint',u.slice(2,4));
 say(['Basic hint','A closer look','The move'][G.hs-1],h.slice(0,G.hs).join('\n'));base()}
// why not? plays the wrong move and Stockfish's answer on the board, says what happened, and puts it all back
async function why(){const g=G,w=G?.wrong;if(!g.on||!w)return;g.on=false;select(null);clr('hint','bad');acts();say('Why not?','Let me think…');const r=await w.r;if(g!==G)return;
 const f=facts(Chess,g.ch.fen(),w.u,r,now());let n=0;
 const back=()=>{if(g!==G)return;while(n--)g.ch.undo();sync();last(g.lm);g.on=true;base();say('Your turn again','Can you find something better?')};
 if(!f){g.on=true;base();say('No answer here','Stockfish can\'t run in this view.','sad');return}
 const go=m=>{n++;sync(m);last(m);snd.move()};go(put1(g.ch,w.u));mark('bad',w.u.slice(2,4));
 const l=(f.line||[]).slice(0,f.show+1);let i=0;const nx=()=>{if(g!==G)return;if(i<l.length){const m=l[i++];go(g.ch.move({from:m.from,to:m.to,promotion:m.promotion}));if(m.color!==f.me)draw([[m.from+m.to,'#ff5b3e']]);later(i<l.length?900:200,nx)}else{say('Here\'s why',words(f,g.p.id.charCodeAt(0)+g.p.id.charCodeAt(1)+g.i),'sad');acts(['Got it',back,1])}};later(600,nx)}
function reveal(){if(!G.on)return;const g=G,{mode}=G;G.on=false;select(null);fail();say('Here\'s the idea','It\'s saved under Fix puzzle mistakes so you can try again.');acts();
 if(mode==='daily'&&!S.daily.done.includes(G.p.id))S.daily.done.push(G.p.id);save();
 const go=()=>{if(g!==G)return;if(G.i<G.p.mv.length){step();later(850,go)}else{const t=G.p.t.find(t=>t!=='endgame')||G.p.t[0];if(t)say(TH[t][0],TH[t][1]);finish(g,()=>g.placed?placed(()=>next(mode)):next(mode))}};go()}
// a puzzle as a tree: the solution, and what you tried on the way
const marked=g=>treeOf([{path:g.p.mv,tag:i=>i%2?[2,'ok','The solution']:[1,'ok','In the puzzle']},...(g.tries||[]).map(t=>({path:[...g.p.mv.slice(0,t.i),t.u],tag:i=>i===t.i?[0,'lost','You tried this']:0}))]);
const finish=(g,nx)=>acts(['Explore',()=>AN.open({fen:g.p.fen,main:g.p.mv,at:1,me:g.side,back:'puzzle',tree:marked(g),tries:g.tries||[],next:['Next puzzle',nx]})],['Next',nx,1]);
function placed(f){const[a,b]=range();confetti();snd.up();pop(piece(rank()[1],'w',1),`Your rating: ${S.r}`,`Most likely between ${a} and ${b}. From here, most puzzles sit just below your level, with a harder one every fifth.`,'Bring it on',f)}

/* ---------- rush ---------- */
function rush(){R={score:0,lives:3,used:new Set(),end:Date.now()+180000};show('play');R.iv=setInterval(()=>{hud();if(R&&Date.now()>R.end)endRush()},250);next('rush');hud()}
function hud(){if(!R)return;const l=Math.max(0,R.end-Date.now()),s=Math.ceil(l/1000);$('hs').textContent=`${R.score} solved`;$('hm').textContent=`${R.lives} ${R.lives===1?'life':'lives'}`;$('ht').style.width=l/1800+'%';$('pr').textContent=`${s/60|0}:${String(s%60).padStart(2,'0')}`;if(G)R.used.add(G.p.id)}
function endRush(){if(!R)return;clearInterval(R.iv);const n=R.score,best=n>S.rush;if(G)G.on=false;R=null;if(best)S.rush=n;const x=n*5;gain(x);save();show(tab);
 pop(piece('r','w',n?1:'sad'),`${n} solved`,`${best&&n?'New best! ':`Best: ${S.rush}. `}+${x} XP`,'Done',()=>{badges();save();fresh()});if(best&&n){confetti();snd.up()}}

/* ---------- opening mistakes: openings.js plays them on this board ---------- */
function draw(l){ // arrows: [['e2e4','#ffce4a'],...], with a third colour for the edge in the explorer, where an arrow looks like its card
 $('arr').innerHTML=l.map(([u,c,o])=>{const[a,b]=xy(u.slice(0,2)),[p,q]=xy(u.slice(2,4)),d=Math.hypot(p-a,q-b),e=(p-a)/d,f=(q-b)/d,P=(l,s)=>`${(a+.5+e*l-f*s).toFixed(3)} ${(b+.5+f*l+e*s).toFixed(3)}`,h=d-.42;
  const D=`M${P(.25,.09)}L${P(h,.09)}L${P(h,.24)}L${P(d-.06,0)}L${P(h,-.24)}L${P(h,-.09)}L${P(.25,-.09)}z`,path=(c,s,w)=>`<path fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" opacity=".94" d="${D}"/>`;
  return o?tip(a+.5,b+.5,d,Math.atan2(q-b,p-a)*180/Math.PI,c,o):path(c,'#3a2430',.04)}).join('')}
// the explorer's arrow: a rounded arrow in the colour of the card (c), a coloured front edge (o) and a hairline around it. It stops early, so that the back of the head never lies on the line between two squares
function tip(x,y,d,turn,c,o){const t=d-(d<1.2?.19:.27),b=t-.33,k='#210a18',bar=(c,g)=>`<rect x="${.25-g}" y="${-.085-g}" width="${b-.19+g}" height="${.17+2*g}" rx="${.05+g}" fill="${c}"/>`,tri=(x,h,t,c,w)=>`<path d="M${x} ${h}L${t} 0L${x} ${-h}z" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
  return`<g transform="translate(${x} ${y}) rotate(${turn})">${bar(k,.013)}${tri(b,.24,t,k,.126)}${tri(b,.24,t,o,.1)}${bar(c,0)}${tri(b-.015,.149,t-.102,c,.07)}</g>`}
const begin=(ch,side,o)=>{if(view!=='play')show('play');G={ch,side,on:false,...o};flip=side==='b';sel=null;drag=null;$('promo').hidden=true;build();sync();return G};
const AN=analysis({$,G:()=>G,say,acts,begin,sync,last,select,clr,draw,snd});
const shake=()=>{$('board').classList.add('shake');later(380,()=>$('board').classList.remove('shake'))};
const OP=openings({analyse:o=>AN.open(o),$,S:()=>S,G:()=>G,save,say,acts,sync,last,mark,clr,snd,gain,tick,badges,show,toast,draw,flipped:()=>flip,shake,begin});
const CB=castles({$,S:()=>S,G:()=>G,begin,sync,last,mark,clr,draw,snd,say,acts,show,piece,save,gain,tick,badges,confetti,pop,toast,analyse:o=>AN.open(o),shake});
const VS=versus({$,S:()=>S,G:()=>G,begin,sync,last,snd,say,acts,save,gain,tick,badges,confetti,analyse:o=>AN.open(o),piece,toast,rank:e=>rankOf(e)[1],hero,show,rows,gear:t=>later(900,()=>{snd.up();confetti();pop(hero(),'New gear!',t,'Put it on')}),view:()=>view,stop:()=>$('play').classList.add('fin')});
const MY=mystyle({$,S:()=>S,view:()=>view,save,level:k=>VS.level(k),weights:k=>VS.weights(k)});
const DI=diary({$,past:()=>stored.keep(S).then(stored.all),again:o=>VS.again(o),page:o=>VS.page(o),rank:e=>rankOf(e)[1],S:()=>S,view:()=>view,piece,puzzles:()=>BY,theme:p=>TH[p.t.find(t=>t!=='endgame')||p.t[0]]?.[0]||'Puzzle',analyse:o=>AN.open(o),puzzle:(p,tries)=>AN.open({fen:p.fen,main:p.mv,at:1,me:p.fen.split(' ')[1]==='w'?'b':'w',back:'puzzle',tree:marked({p,tries}),tries})});

const settle=()=>CB.sync().then(ok=>ok&&fresh()); // the castle of an older save

/* ---------- wiring ---------- */
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>show(b.dataset.v));
$('back').onclick=()=>{if(R)endRush();else show(G?.vs&&!G.done?'home':tab)}; // an unfinished game is listed on Home
$('start').onclick=e=>{const r=+e.target.dataset?.r;if(r){if(!P.length)return toast('The puzzles are still loading. One moment.');S.r=r;S.rd=START;save();next('rated')}};
$('rows').onclick=$('prow').onclick=e=>{const g=e.target.closest('button')?.dataset.g;if(!g||!P.length)return;
 if(!S.r){show('home');toast('Pick your strength first');return}g==='rush'?rush():g==='versus'?VS.menu():g==='diary'?show('diary'):next(g)};
$('dback').onclick=()=>show('home');
$('tocas').onclick=()=>show('openings');$('ptree').onclick=()=>show('train');
$('cfix').onclick=()=>OP.fix();
const msg=t=>$('setmsg').textContent=t;
$('masc').onclick=bubble;$('mine').onclick=e=>{if(e.target.closest('#mgo')){$('mine').close();show('badges')}else if(!e.target.closest('#mine div'))$('mine').close()};
$('snd').onclick=()=>{S.snd=!S.snd;save();trophies();snd.good()};
$('copy').onclick=()=>{const c=btoa(unescape(encodeURIComponent(JSON.stringify(S))));navigator.clipboard?.writeText(c).then(()=>msg('Copied. Paste it into the other copy.'),()=>{$('code').value=c;$('code').select();msg('Select the code above and copy it.')})};
// the code joins what is here, so an old one can't undo anything. Its castle is brought up to date first
$('restore').onclick=async()=>{try{const o=JSON.parse(decodeURIComponent(escape(atob($('code').value.trim()))));if(typeof o.xp!=='number'||!o.seen)throw 0;const c={...adopt(o),era:S.era};await CB.sync(c);if(c.lv<7)return msg('The opening book didn\'t load. Reopen the game to try again.');S=merge(S,c);save();trophies();$('code').value='';msg('Progress restored. What you had here is kept too.')}catch{msg('That code doesn\'t look right. Copy it again in full.')}};
let sure=0;$('reset').onclick=()=>{if(!sure){sure=1;$('reset').textContent='Tap again to erase everything';later(4000,()=>{sure=0;$('reset').textContent='Erase all progress'});return}const era=S.era+1;S=FRESH();S.era=era;save();stored.wipe().catch(()=>{});show('home')};
{let t='home';try{t=sessionStorage.getItem('tab')||t;sessionStorage.removeItem('tab')}catch{}show(['openings','train','badges','diary'].includes(t)?t:'home')}settle(); // after an update: the page you were on
let waits=0;const fill=()=>fetched().then(()=>{const n=ALL.length-S.pc;if(S.pc&&n>0)toast(`${n.toLocaleString('en')} new puzzles added`);$('pcount').textContent=`${ALL.length.toLocaleString('en')} puzzles on this device. New ones arrive about once a month when you open the game online.`;S.pc=Math.max(S.pc,ALL.length);save();fresh();dispatchEvent(new Event('puzzles'))},()=>{$('start').hidden=true;if(!waits)toast('The puzzles load by themselves as soon as you\'re online.');waits=1;later(1e4,fill)});fill(); // no puzzles yet: it keeps trying

/* ---------- updates: the app looks for a new version when it opens, when you come back to it and when you go to another page (at most once a minute), and changes over by itself, but never during a puzzle or game ---------- */
if('serviceWorker'in navigator){const sw=navigator.serviceWorker,had=sw.controller;let iv=0,at=Date.now();
 sw.ready.then(r=>{const c=new MessageChannel();c.port1.onmessage=e=>$('ver').textContent='Version '+String(e.data).split('-').pop();(had||r.active).postMessage(0,[c.port2]);
  const ask=()=>{if(!document.hidden){at=Date.now();r.update().catch(()=>{})}};look=()=>{if(Date.now()-at>6e4)ask()};document.addEventListener('visibilitychange',ask);addEventListener('online',ask)});
 const turn=()=>{if(view!=='play'&&$('pop').hidden&&!$('code').value&&!document.querySelector('dialog[open]')){clearInterval(iv);try{sessionStorage.setItem('tab',tab)}catch{}location.reload()}};
 if(had)sw.addEventListener('controllerchange',()=>{if(!iv){iv=setInterval(turn,1500);turn()}})}
