import {Chess} from './chess.js';
import {graph} from './graph.js';
import {draw as pen} from './art/draw.js';
import {BACK,PLACE,START,update,settling,rest,jump} from './elo.js';
import {openings} from './openings.js';
import {castles} from './climb.js';
import {puzzles as getPuzzles,level} from './puzzles.js';
import * as stored from './history.js';
import {FRESH,adopt,merge,toFix,repair} from './save.js';
import {versus,foe} from './versus.js';
import {board} from './board.js';
import {LEVEL} from './music.js';
import {music} from './engine.js';
import {sounds,touch,BOARDS} from './sound.js';
import {goal} from './gear.js';
import {RATINGS} from './life.js';
import {picture,gearPicture,anybody,gearOf,clothes,editor,FREE,CLOTHES} from './people.js';
import {diary,dayOf} from './diary.js';
import {mystyle} from './mystyle.js';
import * as fish from './fish.js';
import {TRICKS,THEMES,MIXED,GAP,ISLE,hosts} from './land-data.js';
import {TRIES} from './map.js';
import {analysis,treeOf} from './analysis.js';
import {NARROW,fit,rating,solved as praise,missed as oops,rushed,welcome} from './feedback.js';
import {other,cap,spoken,facts,words,hints,play as put1} from './explain.js';
const $=i=>document.getElementById(i), KEY='castle-climb-v1';
const today=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return dayOf(d)};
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
 const [f,s]=c==='w'?['#fffaf0','#3b2a1b']:['#5a4636','#1f140c'], hi=c==='w'?'':'<path d="M13 38.500h19" stroke="#9a8168" stroke-width="1.500"/>';
 let e=t==='n'?`<circle cx="17.800" cy="14" r="1.500" fill="${c==='w'?s:'#f2e0bf'}" stroke="none"/>`:'';
 // fun: a face. It smiles, or thinks ('think'): the eyes look up, one brow is raised and the mouth is slanted. The knight shows it with its eye
 if(fun){const [a,b,y]=face[t],hm=fun==='think';e=t==='n'?`<circle cx="18" cy="14.500" r="2.600" fill="#fff" stroke="none"/><circle cx="${hm?18.300:17.500}" cy="${hm?13.300:14.700}" r="1.400" fill="#210a18" stroke="none"/><path d="M10.500 22.500q2 1 3.500-.5" fill="none"/>${hm?'<path d="M15.400 10.300q2.600-1.900 5.200-.3" fill="none" stroke-width="1.400"/>':''}`
  :`<g stroke="none" fill="#210a18"><circle cx="${hm?a+.6:a}" cy="${hm?y-.4:y}" r="1.300"/><circle cx="${hm?b+.6:b}" cy="${hm?y-.4:y}" r="1.300"/></g><path d="${hm?`M${(a+b)/2-1.200} ${y+3.300}l3-.7M${b-1} ${y-3}q1.600-1 3.200-.3`:`M${(a+b)/2-1.800} ${y+2.300}q1.800 2.200 3.600 0`}" fill="none" stroke="#210a18" stroke-width="1.100"/>`}
 return `<svg viewBox="0 0 45 45" aria-hidden="true"><g fill="${f}" stroke="${s}" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round">${SH[t]}<rect x="9.500" y="35.500" width="26" height="6" rx="3"/>${hi}${e}</g></svg>`}

/* ---------- facts ---------- */
const TH={mateIn1:['Mate in 1','One move ends the game.'],mateIn2:['Mate in 2','Force checkmate in two moves.'],mateIn3:['Mate in 3','Force checkmate in three moves.'],fork:['Fork','One piece attacks two targets at once.'],pin:['Pin','A piece can\'t move without losing what\'s behind.'],skewer:['Skewer','Attack a big piece; when it moves, take what\'s behind.'],discoveredAttack:['Discovered attack','Move one piece to unleash another behind it.'],sacrifice:['Sacrifice','Give up material to get more back.'],deflection:['Deflection','Drag a defender away from its job.'],hangingPiece:['Hanging piece','Something is undefended. Take it.'],trappedPiece:['Trapped piece','Catch a piece that has no safe square.'],backRankMate:['Back rank mate','The king is boxed in behind its own pawns.'],smotheredMate:['Smothered mate','A knight mates a king surrounded by its own pieces.'],promotion:['Promotion','Get a pawn to the far end.'],endgame:['Endgame','Few pieces left, every move counts.'],quietMove:['Quiet move','No check, no capture, but deadly.']};
// the name and the sentence for a puzzle: the theme of its puzzle place, once that is finished (before, the theme is a secret everywhere), or else its first theme that has one
const themeOf=p=>p.s?S.mp.k[p.s]?.d&&THEMES[TRICKS[p.s].t]:TH[p.t.find(t=>TH[t]&&t!=='endgame')||p.t.find(t=>TH[t])];
const RANK=[[0,'p','Pawn'],[900,'n','Knight'],[1200,'b','Bishop'],[1500,'r','Rook'],[1800,'q','Queen'],[2100,'k','King']]; // your piece, by your best puzzle rating
const rankOf=x=>RANK.filter(r=>r[0]<=x).pop(),rank=()=>rankOf(S.peak); // peak begins once the first puzzles have found the level

/* ---------- saved state ---------- */
let S=FRESH();
{let raw=null;try{raw=localStorage.getItem(KEY);S=adopt(JSON.parse(raw))}catch{try{if(raw?.length>(localStorage.getItem(KEY+'-broken')?.length||0))localStorage.setItem(KEY+'-broken',raw)}catch{}}} // a save that can't be read is put aside, not lost
let full=false; // the last save failed: said once, until one works again. No update meanwhile: a reload would lose what isn't saved
const save=()=>{S.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S));full=false}catch{if(!full)toast('Your progress can\'t be saved. Your phone may be full.');full=true}};
// the app can be open twice: take over what the other copy saved. A game that went on there is closed here
const pull=()=>{let o;try{o=adopt(JSON.parse(localStorage.getItem(KEY)))}catch{return}if(o.at<=S.at)return;S=merge(S,o);
 if(G?.vs&&!G.done&&S.games.find(g=>g.id===G.oid)?.mv.join()!==G.mv.join())show('openings');else fresh();settle()};
addEventListener('storage',e=>{if(e.key===KEY)pull()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull();else stored.keep(S).catch(()=>{})});stored.keep(S).catch(()=>{}); // what the save will drop one day goes to the diary's own storage
const streak=()=>S.day>=today(-1)?S.days:0;

/* ---------- puzzles ---------- */
let P=[],BY={},ALL=[]; // P: free for the roads and Rush, without those of the puzzle places. The puzzles of a day join them when that day is over. BY has the boards of dropped months too
const fetched=async()=>{ALL=await getPuzzles(l=>stored.keepBoards(l.filter(p=>S.seen[p.id])));for(const p of[...await stored.boards().catch(()=>[]),...ALL])BY[p.id]=p;const d=today();P=ALL.filter(p=>!p.s&&(!p.d||p.d<d))};
const missed=()=>toFix(S,today(),today(BACK)).filter(i=>BY[i]); // a mistake from another phone can be in a puzzle that hasn't arrived here yet: it stays in the save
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
// the music (engine.js): on the map the land you are in, at a board the band. The engine asks for every bar what is going on and does every change. S.mu: 0 off, 1 quiet, 2 loud
// a puzzle plays its theme, or the main opening of the land if it has none of the twelve
const HOMES=['e2e4 e7e5','e2e4 c7c5','e2e4 e7e6','e2e4 c7c6','e2e4','d2d4','d2d4 g8f6 c2c4 g7g6','d2d4 d7d5 c2c4','c2c4'],land=()=>CB.where().r%9; // the special island sounds like the first land
const themeTune=p=>(p.s?THEMES[TRICKS[p.s].t]:p.t.map(t=>THEMES.find(T=>T[2].split(' ').includes(t))).find(Boolean))?.[0]||(p.t.some(t=>/^mate/.test(t))?'Quick checkmate':HOMES[land()]);
const STILL={tune:'',still:true};let names,heard=STILL,unheard=true; // unheard: nothing was heard at a board since the map
const what=()=>{const g=G;if(!g)return unheard?STILL:heard; // the board is only just being set up: what was there goes on
 unheard=false;
 const m=g.mu??={seed:Math.random()*2**32>>>0};
 if(g.p?.mv){m.tune??=themeTune(g.p);m.diff??=g.p.r-(S.r||900);return heard={...m,left:R?Math.max(0,R.end-Date.now())/1000:undefined}}
 if(g.an&&!g.an.book)return{...heard,left:undefined}; // a puzzle in the explorer
 names??=import('./pieces.js').then(m=>names=m,()=>names={});if(!names.opening)return heard=STILL;const f=g.ch.fen();
 if(m.fen!==f){const l=g.ch.history({verbose:true}).map(m=>m.from+m.to),o=names.opening(l);Object.assign(m,{fen:f,tune:o.key,still:!l.length,stage:g.ch.board().flat().filter(p=>p&&!'pk'.includes(p.type)).length<5?2:+o.left})}
 return heard={...m,left:VS.left(g)}};
const mus=music(()=>S.mu,what),tune=()=>{if(view!=='play')unheard=true;mus.play(view==='play'?undefined:land())};
const notes=()=>{for(const i of['mmus','pmus']){const b=$(i);b.dataset.l=S.mu;b.setAttribute('aria-label',`Music: ${LEVEL[S.mu].toLowerCase()}`)}};
const snd=sounds(()=>({on:S.snd,board:BOARDS[S.sb]?S.sb:'soft'}));
for(const k of['good','up','fall']){const f=snd[k];snd[k]=()=>{if(S.snd)mus.hush();f()}} // the music steps back for these

/* ---------- toasts, pop-ups ---------- */
let tq=[],tb=0;
// now: in place of the one that shows, for a button that is tapped again and again
function toast(m,now){if(now&&tb){$('toast').textContent=m;return}if(m)tq.push(m);if(tb||!tq.length)return;tb=1;$('toast').textContent=tq.shift();$('toast').hidden=false;later(2300,()=>{$('toast').hidden=true;tb=0;toast()})}
function confetti(){for(let i=0;i<28;i++){const e=document.createElement('i');e.className='cf';e.style.cssText=`left:${Math.random()*100}vw;background:${pick(['#a8503a','#cf9d35','#6f8450','#54708a'])};animation-delay:${Math.random()*.4}s`;document.body.append(e);later(2300,()=>e.remove())}}
function pop(art,h,t,btn,f){$('pop').innerHTML=`<div class="m">${art}</div><h2>${h}</h2><p>${t}</p><button class="big">${btn}</button>`;$('pop').hidden=false;const b=$('pop').querySelector('button');b.focus({focusVisible:false});b.onclick=()=>{$('pop').hidden=true;f&&f()}}
function gain(x){S.xp+=x}

/* ---------- views ---------- */
let view='openings',tab='openings',G=null,R=null; // tab: the page a puzzle or game was started from, where Back leads
const fresh=()=>({openings:()=>CB.page(),badges:me,diary:()=>DI.list()})[view]?.();
let look=()=>{}; // looks for a new version, set at the end of this file
function show(v){const from=view;view=v;if(v!=='play'){tab=v;look()}for(const i of['openings','badges','diary','play'])$(i).hidden=i!==v;
 if(v!=='play'){G=null;if(R){clearInterval(R.iv);R=null}}scrollTo(0,0);({openings:()=>CB.page(),badges:me,diary:()=>DI.list(from)})[v]?.();if(v!=='play'){VS.badge();VS.study();MY.study()}tune()}
const sketch=(line,box)=>`<svg viewBox="${box}" aria-hidden="true">${pen('me',line,'colour')}</svg>`; // a drawing in the style of the map, from the words of art/draw.js
$('mart').innerHTML=sketch('^l,300 mountain@-60,214*.8 mountain@352,212*.9 mill@20*.75 tree@78*.7 castle@150*.95 tree@214*.55/fir house@256*.7 timber@312*.7 tree@372*.7','-90 74 480 168');
// you, the same on the map and in a game. S.me: the free things, drawn by chance the first time, and the clothes you wear. full: from head to foot, mood: 'think' for the thinking face
const mine=mood=>{S.me??=anybody();S.me.wear=clothes(S.pg,S.me.wear);return{...S.me,gear:gearOf(S.n<PLACE?-1:RANK.indexOf(rank()),RATINGS.map(k=>S.gp[k])),think:mood==='think'}},hero=(mood,full)=>picture(mine(mood),full);
// on Me: your picture, where the clothes come from, and everything you can change
function mirror(){const art=hero(1,1),[o,k]=CLOTHES[S.me.wear],n=10-S.pg.length;$('you').innerHTML=`<div>${art}</div><h3>${k}</h3><p class="soft">${n>0?`After ${n} more game${n>1?'s':''} your favourite opening gives you new clothes.`:o?`Your clothes come from your favourite opening: ${o}.`:'Your clothes come from your favourite opening, once it has a name.'} Your ratings give you the gear.</p>`;
 const m=mine();$('rts').innerHTML=ratings().map(o=>`<div>${gearPicture(m,o.i)}<span><b>${o.n}</b><small>${o.t}</small></span><em>${o.r||'–'}</em></div>`).join('');$('ed').innerHTML=`<div>${art}</div><div class="ed">${editor(S.me)}</div><button class="pill" data-any>Surprise me</button>`}
$('ed').onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.k)S.me[d.k]=(S.me[d.k]+ +d.d+FREE[d.k])%FREE[d.k];else Object.assign(S.me,anybody());save();mirror();$('ed').querySelector(d.k?`[data-k=${d.k}][data-d="${d.d}"]`:'[data-any]').focus({focusVisible:false})};
// on Me: the games that aren't finished, and the diary
function rows(){$('rows').innerHTML=VS.cards()+row('diary',sketch('^0 book@150,222*1.1','100 138 100 100'),'Diary',DI.today(),'›')}
const row=(g,i,b,s,e)=>`<button class="row" data-g="${g}">${i}<span><b>${b}</b><span class="soft">${s}</span></span><em>${e}</em></button>`;
// what happens at the places for games and on Champions' Isle (GAMES and ISLE in land-data.js). left: how much waits there, who: the opponent who stands there, sign: what the game waits for that is going on there
const spots={left:k=>!P.length?0:k==='daily'?3-daily().done.length:k==='fix'?VS.waiting()+S.om.length+missed().length:0,who:i=>hosts(i)?VS.sits(i):'',sign:i=>VS.sign(i),
 go(k){if(hosts(k))return VS.meet(k);if(k==='see')return OP.see();if(!P.length)return toast('The puzzles are still loading. One moment.');if(k==='rush')return rush();if(k==='daily')return next(k);if(MIXED[k])return next('mixed',k);
  // the repair shop: moments from your games first, then openings, then puzzles
  VS.waiting()?VS.fixes():S.om.length?OP.fix():missed().length?next('review'):toast('Nothing to repair. Well done!')}};
// all five ratings: puzzles, and one for each group of games
const ratings=()=>{const k=rank(),nx=RANK.find(r=>r[0]>k[0]);return[{n:'Puzzles',r:S.n?S.r:0,i:'banner',t:S.n<PLACE?'Still finding your level':nx?`${k[2]} banner. ${nx[2]} at ${nx[0]}`:'King banner, the highest'},
 ...[['bullet','Bullet'],['blitz','Blitz'],['rapid','Rapid'],['no','Daily and No clock']].map(([g,n],i)=>({n,r:!S.gp[g]?0:g==='no'?S.gr:S.gs[g]?.r||0,i:['sword','shield','cape','armour'][i],t:goal(g,S.gp[g])}))]};
// your rating over time, first for the speed you played last
function past(){const now=Date.now(),l=Object.entries(S.rh).filter(([,p])=>p.length),of=k=>k==='no'?S.gr:S.gs[k]?.r;$('rgh').hidden=!l.length;if(l.length)graph($('rgr'),{lines:Object.fromEntries(l.map(([k,p])=>[k,[...p,[now,of(k)||p.at(-1)[1]]]])),k:l.reduce((a,b)=>b[1].at(-1)[0]>a[1].at(-1)[0]?b:a)[0]},now)}
function me(){rows();mirror();$('mst').textContent=streak()?`${streak()}-day streak`:'';MY.show();past();
 const now=S.snd?BOARDS[S.sb]?S.sb:'soft':'';for(const b of $('snd').children)b.setAttribute('aria-pressed',b.dataset.b===now)}

/* ---------- board ---------- */
const BD=board({$,piece:(...a)=>piece(...a),hand:snd.hand}),{sync,clr,mark,last,select,draw}=BD;
// a new game on the board. look: what the board shows around it and who gets the moves (board.js). G.on: may the player move? The board follows it
const begin=(ch,side,o,look)=>{if(view!=='play')show('play');let on=false;const g=G=Object.defineProperty({ch,side,...o},'on',{get:()=>on,set:v=>{on=v;if(g===G)BD.lock(!v)}});
 for(const[c,v]of[['ex',G.an],['vs',G.vs],['fin',0]])$('play').classList.toggle(c,!!v);$('cb').hidden=true;BD.open({ch,side,...look});return g};

/* ---------- playing ---------- */
const NAMES={daily:"Today's three",review:'Fix puzzle mistakes',rush:'Rush'};
function say(a,b='',mood=1){$('s1').textContent=a;$('s2').textContent=b;hero('think');$('sm').innerHTML=hero(mood)} // the thinking face is painted ahead, so that it is there at once
function acts(...l){$('act').innerHTML='';for(const[t,f,big,sub]of l){const b=document.createElement('button');b.className=big?'big':'pill';b.textContent=t;if(sub){const s=document.createElement('small');s.textContent=sub;b.append(s)}b.onclick=f;$('act').append(b)}}
// everybody begins at 900, and the first puzzles find the level without a word about it (elo.js)
const begun=()=>{if(!S.r){S.r=900;S.rd=START}};
function next(mode,T){let p;begun();
 if(mode==='daily'){const d=daily(),i=d.ids.find(i=>!d.done.includes(i));if(!i){show(tab);toast('All three done. Come back tomorrow.');return}p=BY[i]}
 else if(mode==='review'){const l=missed();if(!l.length){show(tab);toast('No mistakes left to fix');return}const o=l.filter(i=>i!==G?.p?.id);p=BY[pick(o.length?o:l)]}
 else if(mode==='trick')return trick(T);
 else if(mode==='mixed')p=near(S.r+GAP[MIXED[T][1]]+jump(S)); // any theme, on Champions' Isle
 else p=near(600+R.score*55,x=>!R.used.has(x.id));
 load(p,mode);if(mode==='mixed'){G.T=T;$('pt').textContent=ISLE[T]}}
function load(p,mode){const ch=new Chess(p.fen),g=begin(ch,other(ch.turn()),{p,mode,i:0,miss:false,help:0},{onMove:attempt});
 $('pt').textContent=NAMES[mode];$('pr').textContent=mode==='rush'?'':`Rated ${p.r}`;$('hud').hidden=mode!=='rush';
 say(G.side==='w'?'White to move':'Black to move','Watch their last move, then find the best reply.');
 mode==='rush'?acts():(base(),fish.start());
 later(mode==='rush'?280:600,()=>{if(g===G){step();G.on=true}})}
const base=()=>acts(...(G.wrong?[['Why not?',why]]:[]),...(G.hs>2?[]:[[['Hint','More help','Show the move'][G.hs||0],hint,0,G.hs===1&&!G.help&&!G.miss&&rated()?'counts as a miss':'']]),['Show answer',reveal]);
function step(){G.hs=0;const u=G.p.mv[G.i++],m=put1(G.ch,u);G.lm=m;sync(m);last(m);snd.move(m,{f:touch()})}
function attempt(u){const f=u.slice(0,2),t=u.slice(2,4),g=G,m=put1(G.ch,u);sync(m);G.on=false;snd.move(m);
 if(u===G.p.mv[G.i]||G.ch.isCheckmate()){last(m);mark('good',t);G.i++;
  if(G.i>=G.p.mv.length||G.ch.isCheckmate())return solved();
  say('Yes!','Keep going.');G.wrong=null;G.hs=0;base();later(420,()=>{if(g===G){step();G.on=true}});return}
 snd.bad();clr('hint');mark('bad',t);if(!(G.tries||=[]).some(t=>t.u===u&&t.i===G.i))G.tries.push({i:G.i,u});G.no=(G.no||0)+1;const again=G.miss,run=S.run,ago=again?-1:wrongAgo();fail();
 if(G.mode==='rush'){later(650,()=>{if(g===G&&R)R.lives?next('rush'):endRush()});return}
 say(...oops({move:cap(spoken(m)),right:G.i>>1,again,above:above(),run,ago,wrong:G.tries.filter(t=>t.i===G.i).length,easier:G.mode==='trick'&&!again,tail:moved()}),'think');
 const fen=G.ch.fen();G.wrong={u,r:G.ch.isGameOver()?Promise.resolve(null):fish.sure(fen,1500)};base();
 later(550,()=>{if(g!==G)return;G.ch.undo();clr('bad');sync({from:t,to:f});G.on=true})}
// a puzzle that came back to the repair shop after you had solved it there
const cameBack=()=>G.mode==='review'&&G.p.id in S.due;
// how many days ago you got the puzzle from the repair shop wrong, or -1. Before jot(), which notes the new time
const wrongAgo=()=>G.mode==='review'&&!cameBack()?Math.round((Date.parse(today())-Date.parse(dayOf(new Date(S.pp.find(o=>o.i===G.p.id)?.t||0))))/864e5):-1;
// G.old and G.best: the rating and the best one before the puzzle, for what it says afterwards
const moved=()=>G.d?rating(S.r,G.old,G.best):'',above=()=>G.p.r-(G.old||S.r);
function rate(win){const was=rank(),old=G.old=S.r,t=today();if(S.last&&S.last<t)S.rd=rest(S.rd,Math.round((Date.parse(t)-Date.parse(S.last))/864e5));S.last=t;
 const u=update(S.r,settling(S.n,S.rd),G.p.r,win,win?S.hot:S.cold);S.r=u.r;S.rd=u.rd;S.n++;G.best=S.peak;S.cold=win?0:S.cold+1;S.hot=win?S.hot+1:0;if(S.n>=PLACE)S.peak=Math.max(S.peak,S.r);const k=rank();if(k[0]>was[0]){snd.up();confetti();pop(hero(1,1),`The ${k[2].toLowerCase()} is on your banner!`,S.n===PLACE?`The first ${PLACE} puzzles have found your level: ${S.r}.`:`Your puzzle rating reached ${k[0]} for the first time. It is ${S.r} now.`,'Keep climbing')}return S.r-old}
const rated=()=>G.mode==='daily'||G.mode==='mixed'||G.mode==='trick'&&G.first||G.mode==='rush'&&S.n<PLACE-1; // Rush only helps to find the level. A puzzle without a clock has the last word
// note the puzzle for the diary, with the wrong tries
function jot(){const i=G.p.id,w=(G.tries||[]).map(t=>[t.i,t.u]),old=S.pp.find(o=>o.i===i);S.pp=[...S.pp.filter(o=>o!==old),{i,t:Date.now(),...((w.length||old?.w)&&{w:w.length?w:old.w})}].slice(-1500);}
// Show answer without a try of your own is a miss, but no try that opens the road
function fail(){jot();if(G.miss){save();return}G.miss=true;if(G.mode==='trick'){const k=S.mp.k[G.T]??={n:0};k.m=(k.m||0)+1}if(G.mode==='trick'&&G.secret&&G.tries){const t=S.mp.t;t[G.T]=(t[G.T]||0)+1;if(t[G.T]===TRIES&&CB.leads(G.T))toast('Three good tries. A road appeared on the map.')}S.run=0;S.seen[G.p.id]=1;delete S.due[G.p.id];if(!S.miss.includes(G.p.id))S.miss.push(G.p.id);
 if(!G.help&&rated())G.d=rate(false);if(G.mode==='rush'){R.lives--;hud()}save()}
// flying west can put the date back a day: that is no new day. A day further ahead was a wrong clock
function tick(){const y=today();if(S.day<y||S.day>today(1)){S.days=S.day===today(-1)?S.days+1:1;S.day=y;S.bestDay=Math.max(S.bestDay,S.days);if(S.days>1)toast(`${S.days}-day streak!`)}}
function solved(){G.over=true;const clean=!G.miss&&!G.help,p=G.p,ago=clean?wrongAgo():-1,back=clean&&cameBack();S.seen[p.id]=1;S.ok++;jot();
 tick();
 if(clean){S.run++;S.bestRun=Math.max(S.bestRun,S.run);for(const t of p.t)S.th[t]=(S.th[t]||0)+1}
 if(G.mode==='review')repair(S,p.id,clean,today(BACK));
 snd.good();
 if(clean&&rated())G.d=rate(true);
 if(G.mode==='rush'){R.score++;R.top=Math.max(R.top||0,p.r);hud();save();const g=G;later(320,()=>{if(g===G&&R)next('rush')});return}
 let x=clean?10+Math.round(p.r/200)+Math.min(10,S.run>2?S.run:0):3,place='';
 if(G.mode==='daily'){const D=S.daily;if(!D.done.includes(p.id))D.done.push(p.id);if(D.done.length===3){x+=30;confetti();place='That was the last of today\'s three.'}}
 gain(x);save();
 let title='';if(G.mode==='trick'){[title,place]=found(clean);save()}
 const[a,b]=praise({clean,wrong:G.no||0,help:G.help,mate:G.ch.isCheckmate(),theme:title?null:themeOf(p),above:above(),run:S.run,key:!clean||p.mv.length>2?cap(spoken(G.ch.history({verbose:true})[G.tries?.at(-1)?.i??1])):'',ago,back,kept:G.mode==='review',place,tail:moved()});say(title||a,b);
 const{mode,T}=G;G.won?finish(G,()=>show('openings')):finish(G,()=>next(mode,T));$('act').lastChild.focus({preventScroll:true})}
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
 if(!f){g.on=true;base();say('No answer here','Stockfish can\'t run in this view.','think');return}
 const go=m=>{n++;sync(m);last(m);snd.move(m,{f:touch()})};go(put1(g.ch,w.u));mark('bad',w.u.slice(2,4));
 const l=(f.line||[]).slice(0,f.show+1);let i=0;const nx=()=>{if(g!==G)return;if(i<l.length){const m=l[i++];go(g.ch.move({from:m.from,to:m.to,promotion:m.promotion}));if(m.color!==f.me)draw([[m.from+m.to,'#b0412a']]);later(i<l.length?900:200,nx)}else{say('Here\'s why',words(f,g.p.id.charCodeAt(0)+g.p.id.charCodeAt(1)+g.i),'think');acts(['Got it',back,1])}};later(600,nx)}
function reveal(){if(!G.on)return;const[u]=now().sol,key=cap(spoken(new Chess(G.ch.fen()).move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})));const g=G,{mode,T}=G;G.on=false;select(null);fail();say(`${key} was the move`);acts();
 if(mode==='daily'&&!S.daily.done.includes(G.p.id))S.daily.done.push(G.p.id);save();
 const go=()=>{if(g!==G)return;if(G.i<G.p.mv.length){step();later(850,go)}else{const t=themeOf(G.p);say(`${key} was the move`,fit(NARROW,[t&&`${t[0]}: ${t[1]}`,'The repair shop keeps this puzzle for you.']));finish(g,()=>next(mode,T))}};go()}
// a puzzle as a tree: the solution, and what you tried on the way
const marked=g=>treeOf([{path:g.p.mv,tag:i=>i%2?[2,'ok','The solution']:[1,'ok','In the puzzle']},...(g.tries||[]).map(t=>({path:[...g.p.mv.slice(0,t.i),t.u],tag:i=>i===t.i?[0,'lost','You tried this']:0}))]);
const finish=(g,nx)=>acts(['Explore',()=>AN.open({fen:g.p.fen,main:g.p.mv,at:1,me:g.side,back:'puzzle',tree:marked(g),tries:g.tries||[],next:[g.won?'Map':'Next puzzle',nx]})],[g.won?'Map':'Next',nx,1]);

/* ---------- rush ---------- */
function rush(){R={score:0,lives:3,used:new Set(),end:Date.now()+180000};show('play');R.iv=setInterval(()=>{hud();if(R&&Date.now()>R.end)endRush()},250);next('rush');hud()}
function hud(){if(!R)return;const l=Math.max(0,R.end-Date.now()),s=Math.ceil(l/1000);$('hs').textContent=`${R.score} solved`;$('hm').textContent=`${R.lives} ${R.lives===1?'life':'lives'}`;$('ht').style.width=l/1800+'%';$('pr').textContent=`${s/60|0}:${String(s%60).padStart(2,'0')}`;if(G)R.used.add(G.p.id)}
function endRush(){if(!R)return;clearInterval(R.iv);const n=R.score,best=n>S.rush,[title,text]=rushed({n,best:S.rush,top:R.top,r:S.r,safe:S.n>=PLACE-1});if(G)G.on=false;R=null;if(best)S.rush=n;const x=n*5;gain(x);save();show(tab);
 pop(hero(1,1),title,text,'Done');if(best){confetti();snd.up()}}

/* ---------- opening mistakes: openings.js plays them on this board ---------- */
const AN=analysis({$,G:()=>G,say,acts,begin,sync,last,select,clr,draw,snd,slot:BD.slot,flip:BD.flip});
/* a puzzle place of the map (TRICKS): puzzles with one theme. An easy place asks for less than your rating, a hard one for more (GAP), and every miss makes it EASE easier until the next clean solve. Its name shows from the start, but what the theme is stays a secret until NEED are solved without help.
 On another day the same again gives the gold flag, now well mixed. S.mp.k: n: solved in this round, m: misses it still makes up for, d: the day it was finished, g: gold */
const NEED=3,EASE=100,spotOf=T=>S.mp.k[T]||{n:0};
function trick(T){if(!ALL.some(p=>p.s===T))return void toast('The puzzles are still loading. One moment.');begun();
 const k=spotOf(T),{r,lv}=TRICKS[T],again=k.d&&!k.g&&k.d<today(),mix=Object.keys(TRICKS).filter(i=>i!==T&&TRICKS[i].r===r&&TRICKS[i].lv===lv),s=Math.random()<(again?.5:.2)?pick(mix):T,goal=S.r+GAP[lv]+jump(S)-EASE*(k.m||0),far=p=>Math.abs(p.r-goal)+(p.s[1]===T[1]?0:100); // a few others are always among them, so that you have to look
 const free=l=>l.filter(p=>!S.seen[p.id]),all=ALL.filter(p=>TRICKS[p.s]?.t===TRICKS[s].t), // the theme from all lands, sooner from this one
  l=free(all).length?free(all):all.filter(p=>p.id!==G?.p?.id),p=pick(l.sort((a,b)=>far(a)-far(b)).slice(0,8)),first=!S.seen[p.id];
 load(p,'trick');Object.assign(G,{T,first,secret:!k.d,again});$('pt').innerHTML=`<span>${TRICKS[T].name}</span>`;base();if(!k.d||again)say($('s1').textContent,`${Math.min(k.n,NEED-1)} of ${NEED} solved${again?' for the gold flag. Other tricks are mixed in.':'.'}`)}
// what a solved puzzle does for its place: [title, text]
function found(clean){const T=G.T,k=S.mp.k[T]??={n:0},{t}=TRICKS[T],[th,what]=THEMES[t];if(clean)k.m=Math.max(0,(k.m||0)-1);
 if(k.d&&!G.again)return['',k.g?'':'The gold flag can be won from tomorrow on.'];if(!clean)return['',`Still ${k.n} of ${NEED}: only puzzles without help count.`];
 if(++k.n<NEED)return['',`${k.n} of ${NEED} solved.`];
 const road=CB.leads(T);k.n=0;G.won=true;confetti();if(k.d){k.g=1;return['Gold flag!','Solved on another day too.']}
 k.d=today();G.secret=false;return[`The secret: ${th.toLowerCase()}!`,TRICKS[G.p.s].t===t?what:`This puzzle had another theme.${road?' A new road appears.':''}`]}
const OP=openings({analyse:o=>AN.open(o),$,S:()=>S,G:()=>G,save,say,acts,sync,last,mark,clr,snd,gain,tick,show,toast,draw,begin});
const CB=castles({$,tune:()=>tune(),S:()=>S,G:()=>G,begin,sync,last,mark,clr,draw,snd,say,acts,show,save,gain,tick,confetti,pop,toast,trick,spots,hero,mine,analyse:o=>AN.open(o)});
const VS=versus({fix:OP.games,$,S:()=>S,G:()=>G,begin,sync,last,slot:BD.slot,snd,say,acts,save,gain,tick,confetti,analyse:o=>AN.open(o),piece,toast,rank:e=>RANK.indexOf(rankOf(e)),hero,show,rows,map:()=>CB.redraw(),leads:i=>CB.leads(i),gear:t=>later(1500,()=>{snd.up();confetti();pop(hero(1,1),'New gear!',t,'Put it on')}),view:()=>view,stop:()=>$('play').classList.add('fin')});
const MY=mystyle({$,S:()=>S,view:()=>view,save,level:k=>VS.level(k),weights:k=>VS.weights(k)});
const DI=diary({$,past:()=>stored.keep(S).then(stored.all),again:o=>VS.again(o),page:o=>VS.page(o),rank:e=>RANK.indexOf(rankOf(e)),S:()=>S,view:()=>view,piece,puzzles:()=>BY,theme:p=>themeOf(p)?.[0]||'Puzzle',analyse:o=>AN.open(o),puzzle:(p,tries)=>AN.open({fen:p.fen,main:p.mv,at:1,me:other(p.fen.split(' ')[1]),back:'puzzle',tree:marked({p,tries}),tries})});

const settle=()=>CB.sync().then(ok=>ok&&fresh()); // the castle of an older save

/* ---------- wiring ---------- */
$('back').onclick=()=>{if(R)endRush();else show(tab)};
$('rows').onclick=e=>{if(e.target.closest('[data-g=diary]'))show('diary')};
$('dback').onclick=$('tome').onclick=()=>show('badges');$('mback').onclick=()=>show('openings');
const msg=t=>$('setmsg').textContent=t;
// Off and the boards, each with a pawn on felt, wood or stone. A tap plays a move and a capture
$('snd').innerHTML=Object.entries({'':'Off',...BOARDS}).map(([k,n])=>`<button data-b="${k}"><i class="${k}">${k?piece('p','w'):'<svg viewBox="0 0 45 45" aria-hidden="true"><path d="M8 17h7l10-8v27l-10-8H8z" fill="#664a30"/><path d="M31 17l9 11M40 17l-9 11" stroke="#664a30" stroke-width="3.5" stroke-linecap="round"/></svg>'}</i>${n}</button>`).join('');
$('mmus').onclick=$('pmus').onclick=()=>{S.mu=(S.mu+1)%3;notes();mus.sync();toast(`Music: ${LEVEL[S.mu].toLowerCase()}`,true);save()};notes();
$('snd').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.b;S.snd=!!k;if(k)S.sb=k;save();me();snd.move({piece:'n'});clearTimeout(taste);taste=setTimeout(()=>snd.move({piece:'r',captured:'p'}),450)};let taste;
$('copy').onclick=()=>{const c=btoa(unescape(encodeURIComponent(JSON.stringify(S))));navigator.clipboard?.writeText(c).then(()=>msg('Copied. Paste it into the other copy.'),()=>{$('code').value=c;$('code').select();msg('Select the code above and copy it.')})};
// the code joins what is here, so an old one can't undo anything. Its castle is brought up to date first, and both diaries are stored, because the save has no room for all of it
$('restore').onclick=async()=>{try{const o=JSON.parse(decodeURIComponent(escape(atob($('code').value.trim()))));if(typeof o.xp!=='number'||!o.seen)throw 0;const c={...adopt(o),era:S.era};await CB.sync(c);if(c.lv<7)return msg('The opening book didn\'t load. Reopen the game to try again.');const l=await stored.keep(S).then(()=>stored.keep(c)).then(stored.all).catch(()=>({pg:[]}));S=merge(S,c,l.pg.map(g=>g.id));save();me();$('code').value='';msg('Progress restored. What you had here is kept too.')}catch{msg('That code doesn\'t look right. Copy it again in full.')}};
let sure=0;$('reset').onclick=()=>{if(!sure){sure=1;$('reset').textContent='Tap again to erase everything';later(4000,()=>{sure=0;$('reset').textContent='Erase all progress'});return}const era=S.era+1;S=FRESH();S.era=era;save();stored.wipe().catch(()=>{});show('openings')};
{let t='';try{t=sessionStorage.getItem('tab')||t;sessionStorage.removeItem('tab')}catch{}
 // the very first time, before anything is saved: progress stays with the icon
 if(!S.mp.at&&!S.n&&!$('tip').hidden)pop(hero(1,1),'Welcome!','Add this game to your Home Screen before you start, because your progress stays with the icon. iPhone: tap Share, then Add to Home Screen. Android: open the browser menu, then Install.','Let\'s go');
 show(['badges','diary'].includes(t)?t:'openings')}settle(); // after an update: the page you were on
// back after a break: only a game without any clock is still as it was left
if(S.day&&S.day<today(-2)){const on=t=>dayOf(new Date(t))===S.day,g=S.pg.at(-1),o=S.games.findLast(o=>o.sp==='no'),name=o=>foe(o)?.name||'Stockfish';toast(welcome({open:o&&name(o),game:g&&[name(g),g.s],solved:S.pp.filter(o=>on(o.t)&&!S.miss.includes(o.i)).length,places:Object.values(S.gc).filter(([w,b])=>w+b).length+Object.keys(S.mp.w).length+Object.values(S.mp.k).filter(k=>k.d).length}))}
let waits=0;const fill=()=>fetched().then(()=>{const n=ALL.length-S.pc;if(S.pc&&n>0)toast(`${n.toLocaleString('en')} new puzzles added`);$('pcount').textContent=`${ALL.length.toLocaleString('en')} puzzles on this device. New ones arrive about once a month when you open the game online.`;S.pc=Math.max(S.pc,ALL.length);save();fresh();dispatchEvent(new Event('puzzles'))},()=>{if(!waits)toast('The puzzles load by themselves as soon as you\'re online.');waits=1;later(1e4,fill)});fill(); // no puzzles yet: it keeps trying

/* ---------- updates: the app looks for a new version when it opens, when you come back to it and when you go to another page (at most once a minute), and changes over by itself, but never during a puzzle or game ---------- */
if('serviceWorker'in navigator){const sw=navigator.serviceWorker,had=sw.controller;let iv=0,at=Date.now();
 sw.ready.then(r=>{const c=new MessageChannel();c.port1.onmessage=e=>$('ver').textContent='Version '+String(e.data).split('-').pop();(had||r.active).postMessage(0,[c.port2]);
  const ask=()=>{if(!document.hidden){at=Date.now();r.update().catch(()=>{})}};look=()=>{if(Date.now()-at>6e4)ask()};document.addEventListener('visibilitychange',ask);addEventListener('online',ask)});
 const turn=()=>{if(!full&&view!=='play'&&$('pop').hidden&&!$('code').value&&!document.querySelector('dialog[open]')){clearInterval(iv);try{sessionStorage.setItem('tab',tab)}catch{}location.reload()}};
 if(had)sw.addEventListener('controllerchange',()=>{if(!iv){iv=setInterval(turn,1500);turn()}})}
