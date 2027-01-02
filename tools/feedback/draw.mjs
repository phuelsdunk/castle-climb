// Draws random moments and writes down what the app says: node tools/feedback/draw.mjs <seed> <how many> <file.json> [folder of the app] [only this kind]
// The real app runs in a browser (Playwright), with a made-up save and real games (games.json). It gets one more line that lets this script reach its functions. README.md says more.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {TRICKS,THEMES,GAMES,RIVAL,MIXED,spotName,LEVELS} from '../../land-data.js';
import {EVENTS,guest,stand,sideOf} from '../../events.js';
import {SPEEDS} from '../../versus.js';
import {LIST} from '../../pieces-data.js';
import {pieces,yours} from '../../pieces.js';
import {FRESH} from '../../save.js';
import {Chess} from '../../chess.js';
import * as B from '../../book.js';
const need=createRequire(import.meta.url);let pw;try{pw=need('playwright')}catch{pw=need('/opt/node22/lib/node_modules/playwright')}
const here=fileURLToPath(new URL('.',import.meta.url)),[seed,count,file,app=path.join(here,'../..'),only]=process.argv.slice(2);
const POOL=JSON.parse(fs.readFileSync(here+'games.json')),PZ=fs.readdirSync(app+'/puzzles').filter(f=>f!=='index.json').flatMap(f=>{const j=JSON.parse(fs.readFileSync(`${app}/puzzles/${f}`));return JSON.stringify(j).match(/"id":"(\w+)"/g)||JSON.stringify(j).match(/\["(\w{5})"/g)}).map(s=>/(\w{5})"$/.exec(s)?.[1]).filter(Boolean);
// how often each kind of moment comes up
const KINDS={win:15,loss:15,draw:7,event:10,solved:13,found:6,missed:8,shown:3,place:8,climb:10,rush:6,back:4};

/* ---------- a made-up player ---------- */
const dice=s=>{let h=[...String(s)].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619),2166136261);return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/2**32}};
const DAY=864e5,day=o=>{const d=new Date(Date.now()+o*DAY);return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')};
const cut=(x,a,b)=>Math.max(a,Math.min(b,x)),COL={w:'White',b:'Black'};
const tools=r=>({r,one:a=>a[r()*a.length|0],int:(a,b)=>a+(r()*(b-a+1)|0),yes:p=>r()<p});
const POOLS={bullet:['b1','b21','b11'],blitz:['b3','b5','b30'],rapid:['r10','r105','r15'],no:['no','d1','d3']};
const allPieces=LIST.flatMap((_,k)=>pieces(k));
function player(t){const S=FRESH(),young=t.yes(.15);
 S.r=Math.round(cut(1300+(t.r()+t.r()+t.r()-1.5)*700,500,2300));S.n=young?t.int(0,14):t.int(20,600);S.rd=S.n<10?200:t.int(55,90);S.peak=S.n<10?0:S.r+(t.yes(.35)?0:t.int(3,120));S.hot=t.yes(.6)?t.int(1,5):0;S.cold=S.hot?0:t.int(0,3);S.run=S.hot;S.bestRun=S.run+t.int(0,15);
 S.ok=S.n;S.xp=S.n*14;S.day=S.last=day(t.yes(.6)?0:-1);S.days=t.int(1,12);S.bestDay=S.days+t.int(0,10);S.rush=young?0:t.int(4,26);S.lv=7;S.cv=1;S.own=0;S.pc=1e6;S.mu=0;S.snd=false;
 for(let i=0;i<Math.min(S.n,40);i++){const p=t.one(PZ);S.seen[p]=1;S.pp.push({i:p,t:Date.now()-(40-i)*DAY*t.r()/4-36e5})}S.pp.sort((a,b)=>a.t-b.t);
 S.mp.v=4;S.mp.b.champ=t.yes(.7)?1:0;if(!S.mp.b.champ)delete S.mp.b.champ;
 const left=cut(S.r-250+t.int(-120,120),450,2000);
 for(const k of['bullet','blitz','rapid','no']){const n=young?t.int(0,3):t.yes(.25)?0:t.int(4,90);if(!n)continue;const r=cut(left+t.int(-80,80),400,2100),best=r+(t.yes(.3)?0:t.int(1,t.yes(.3)?20:130));if(k==='no'){S.gr=r;S.gn=n}else S.gs[k]={r,n};S.gp[k]=best}
 return S}
const past=(S,t,sp,who,elo,s,ago)=>{const g=t.one(POOL);S.pg.push({id:Date.now()-ago|0||1,t:Date.now()-ago,sp,mv:g[1],side:t.one(['w','b']),elo,who,s,d:s===1?t.int(6,16):s?t.int(-3,3):-t.int(6,16),why:s===1?'Checkmate':s?'Stalemate':'You gave up',n:'',fx:[]})};
const kOf=sp=>SPEEDS[sp].k,rating=(S,k)=>k==='no'?S.gr||cut(S.r-250,400,2600):S.gs[k]?.r||S.gr||cut(S.r-250,400,2600);
function place(S,t,id){S.mp.at=id;S.mp.b[id]=1;const n=t.one([0,0,1,2]);if(n)S.mp.n[id]=n;return n}
const material=(mv,side)=>{const c=new Chess(),V={p:1,n:3,b:3,r:5,q:9,k:0},o=[];mv.forEach((u,i)=>{c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});if(i%2||i===mv.length-1)o.push(c.board().flat().reduce((a,p)=>a+(p?(p.color===side?1:-1)*V[p.type]:0),0))});return o};

/* ---------- the moments: each gives a save, what to do in the app, and the facts ---------- */
const spd=t=>{const k=t.one(['bullet','blitz','blitz','blitz','rapid','rapid','no']);return t.one(POOLS[k])};
// how: how a real game ended. s: what it is for the player
function game(t,s,event){const S=player(t);let sp=spd(t),ev=null;
 if(event){const e=t.int(1,10),E=EVENTS[e];if(E.only)while(!E.only(SPEEDS[sp]))sp=spd(t);const k=kOf(sp),me=rating(S,k);ev={id:t.r()*2**32>>>0,e,sp,l:me+E.d,me,g:[]};for(let i=t.int(0,3);i--;){const n=t.one([1,1,1,0,0,.5]),was=ev.g.length;ev.g.push(n);if(stand(ev,'x').over){ev.g.pop();break}}s=t.one([1,1,0,0,.5]);if(e===7)S.mp.b.champ=1}
 const k=kOf(sp),timed=!!SPEEDS[sp].t,me=rating(S,k),how=s===1?timed&&t.yes(.3)?'time':'mate':s?'draw':timed?t.one(['mate','mate','time','quit']):t.one(['mate','quit']);
 const pool=POOL.filter(g=>g[3]===how&&(k==='no'||g[0]===k)),g=t.one(pool.length>5?pool:POOL.filter(g=>g[3]===how)),mv=g[1].split(' ');
 let side=s===1?g[2]:s===0?g[2]==='w'?'b':'w':t.one(['w','b']),who=t.r()*2**32>>>0,elo=Math.round(cut(me+(t.r()-t.r())*100,400,2900)/10)*10,pl,road='',n=0;
 // the results before this one, the newest last
 for(let i=t.int(0,Math.min(8,(S.gs[k]?.n??(k==='no'?S.gn:0))||0));i--;)past(S,t,sp,t.r()*2**32>>>0,me+t.int(-60,60),t.one([1,1,0,0,.5]),(i+2)*36e5*3);
 let met='nobody met before';if(!ev&&S.pg.length>1&&t.yes(.25)){const m=t.int(1,3),r=[];for(let i=m;i--;){const s=t.one([1,0,0,.5]);r.push(s);past(S,t,sp,who,elo,s,(i+1)*36e5)}met='met before, results for the player: '+r.map(s=>s===1?'win':s?'draw':'loss').join(', ')}
 S.pg.sort((a,b)=>a.t-b.t);
 const o={id:Date.now(),sp,mv,side,elo,who};
 if(ev){const nx=stand(ev,'x').next[0];S.ev.cup=ev;const q=guest(ev,nx[1]);Object.assign(o,{event:ev,ev:ev.id,n:nx[0],pl:'cup',who:q.who,elo:q.elo,side});S.mp.at='champ'}
 else if(t.yes(.5)){pl=t.one(Object.keys(GAMES));n=place(S,t,pl);o.pl=pl;road=`The game stood at ${spotName(pl)}, a place on the road that was not passed yet. Tries there before without a win: ${n}. (Only a win opens the road.)`}
 else o.pl=t.one(Object.keys(RIVAL));
 if(timed){const c=[g[4]||1,g[5]||1].map(s=>s*1000);if(how==='time')c[g[2]==='w'?1:0]=0;Object.assign(o,{c,tm:mv.map((_,i)=>c[i%2]/100),at:0,due:0,flag:0})}else if(SPEEDS[sp].d)o.at=Date.now();
 S.games=[o];const me0=side,i=me0==='w'?0:1;
 return{S,act:'game',quit:how==='quit',facts:{game:o,k,me,best:S.gp[k]||0,road,met:ev?'':met,last:S.pg.slice(-6).map(g=>g.s===1?'win':g.s?'draw':'loss'),clocks:timed?[o.c[i]/1000,o.c[1-i]/1000]:null,mat:material(mv,me0),ev:ev&&{n:EVENTS[ev.e].n,rule:EVENTS[ev.e].rule('the opponent'),g:ev.g.slice()}}}}
function puzzle(t,kind){const S=player(t),mode=t.one(['mixed','mixed','daily','review']);S.mp.at='champ';S.mp.b.champ=1;
 if(mode==='review'){const l=S.pp.slice(-t.int(1,4));if(!l.length){for(let i=0;i<2;i++){const p=t.one(PZ);S.seen[p]=1;S.pp.push({i:p,t:Date.now()-t.int(1,9)*DAY})}}for(const o of S.pp.slice(-3)){S.miss.push(o.i);o.w=[[1,'a2a3']];o.t=Date.now()-t.int(0,9)*DAY-36e5}S.pp.sort((a,b)=>a.t-b.t)}
 return{S,act:'puzzle',kind,mode,T:mode==='mixed'?t.one(Object.keys(MIXED)):undefined,done:mode==='daily'?t.int(0,2):0,misses:kind==='found'?t.int(0,2):kind==='missed'?t.int(1,2):0,facts:{}}}
function spot(t){const S=player(t),T=t.one(Object.keys(TRICKS)),k=t.one(['new','new','new','gold','done']);place(S,t,T);delete S.mp.n[T];S.mp.k[T]={n:t.one([0,1,2,2])};if(k!=='new'){S.mp.k[T].d=day(-t.int(1,20));S.mp.k[T].n=t.one([0,1,2,2])}if(k==='done'){S.mp.k[T].g=1;S.mp.k[T].n=0}
 const kind=t.one(['solved','solved','solved','found','missed']);if(kind==='missed'&&k==='new')S.mp.n[T]=t.int(0,2);
 return{S,act:'puzzle',kind,mode:'trick',T,misses:kind==='found'?1:kind==='missed'?1:0,facts:{state:k,n:S.mp.k[T].n,tries:S.mp.n[T]||0}}}
function climb(t){const S=player(t),p=t.one(allPieces),st=t.one(['new','new','other','again']),me=t.one(['w','b']);S.mp.at=p.key;S.mp.b[p.key]=1;S.mp.c[p.key]=me;
 if(st==='other'){S.gc[p.key]=me==='w'?[0,t.int(1,2)]:[t.int(1,2),0]}else if(st==='again')S.gc[p.key]=[t.int(1,4),t.int(1,4)];else{const n=t.int(0,2);if(n)S.mp.n[p.key]=n}
 if(t.yes(.35)){let id=p.id;const m=p.path.slice();for(let i=t.int(2,5);i--;){const l=yours(id);if(!l.length)break;const e=t.one(l.slice(0,3));m.push(e.m);id=e.to}if(m.length%2!==(me==='w'?0:1))m.pop();if(m.length>=p.path.length&&m.length){S.lo.push({w:me,m});S.om.push({t:'',w:me,m});if(st==='new')S.mp.n[p.key]||=1}}
 return{S,act:'climb',err:t.yes(.45)?t.int(1,6):99,facts:{name:p.name,st,gc:S.gc[p.key]||[0,0],tries:S.mp.n[p.key]||0,lost:S.lo.length,key:p.key}}}
function rushed(t){const S=player(t);S.mp.at='champ';S.mp.b.champ=1;const n=t.yes(.12)?0:cut(S.rush+t.int(-9,5),1,16);if(t.yes(.6)&&S.rush>n+6)S.rush=n+t.int(-3,6);S.rush=Math.max(0,S.rush);return{S,act:'rush',n,how:t.one(['lives','lives','time']),facts:{best:S.rush}}}
function back(t){const S=player(t),d=t.one([3,5,8,14,30,75]),sp=t.one(['b3','r10','no']);S.day=S.last=day(-d);S.pp=S.pp.map(o=>({...o,t:o.t-d*DAY}));for(let i=t.int(0,4);i--;)past(S,t,sp,t.r()*2**32>>>0,1000,t.one([1,0,.5]),d*DAY+(i+1)*36e5);
 const p=t.one(allPieces);S.mp.at=p.key;S.mp.b[p.key]=1;S.gc[p.key]=[1,0];for(let i=t.int(0,24);i--;)S.gc[t.one(allPieces).key]=[1,0];if(t.yes(.3))S.games=[{id:Date.now()-d*DAY,sp:'no',mv:['e2e4','e7e5'],side:'w',elo:1100,who:t.r()*2**32>>>0}];
 return{S,act:'back',facts:{d,name:p.name}}}
const MAKE={win:t=>game(t,1),loss:t=>game(t,0),draw:t=>game(t,.5),event:t=>game(t,0,true),solved:t=>puzzle(t,'solved'),found:t=>puzzle(t,'found'),missed:t=>puzzle(t,'missed'),shown:t=>puzzle(t,'shown'),place:spot,climb,rush:rushed,back};

/* ---------- the app in the browser ---------- */
const HOOK=`\n;globalThis.T={get S(){return S},get G(){return G},get R(){return R},get ALL(){return ALL},get BY(){return BY},get idle(){return !tb&&!tq.length},next,rush,daily,hint,reveal,leads:i=>CB.leads(i),themes:TH};{const open=BD.open;BD.open=o=>{T.move=o.onMove;return open(o)}}`;
const TYPE={js:'text/javascript',html:'text/html',json:'application/json',css:'text/css',wasm:'application/wasm',woff2:'font/woff2',webmanifest:'application/json',webp:'image/webp',png:'image/png'};
const server=http.createServer((q,a)=>{const f=path.normalize(decodeURIComponent(new URL(q.url,'http://x').pathname)).replace(/\/$/,'/index.html');try{let b=fs.readFileSync(path.join(app,f));if(f==='/app.js')b+=HOOK;a.writeHead(200,{'content-type':TYPE[f.split('.').pop()]||'application/octet-stream'});a.end(b)}catch{a.writeHead(404);a.end()}});
await new Promise(r=>server.listen(0,r));const url=`http://localhost:${server.address().port}/`;
const browser=await pw.chromium.launch({args:['--disable-3d-apis']});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const NOISE=/can't draw the map|puzzles added/;
async function run(m,t){const cx=await browser.newContext({viewport:{width:360,height:640},serviceWorkers:'block'}),pg=await cx.newPage(),bad=[];pg.on('pageerror',e=>bad.push(e.stack.slice(0,400).replaceAll('\n',' ')));
 await pg.addInitScript(({s,seed})=>{if(!localStorage.getItem('castle-climb-v1'))localStorage.setItem('castle-climb-v1',s);let h=seed;Math.random=()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/2**32};
  globalThis.SEEN=[];addEventListener('DOMContentLoaded',()=>{const e=document.getElementById('toast');see=()=>{if(!e.hidden&&e.textContent&&SEEN.at(-1)!==e.textContent)SEEN.push(e.textContent)};see();new MutationObserver(see).observe(e,{attributes:true,childList:true,characterData:true,subtree:true})})},{s:JSON.stringify({...m.S,at:Date.now()}),seed:t.r()*2**31|0});
 await pg.goto(url);await pg.waitForFunction(()=>globalThis.T?.ALL.length,null,{timeout:60000});
 if(m.act!=='back'){await pg.waitForFunction(()=>T.idle&&document.getElementById('mdo').innerHTML,null,{timeout:60000}).catch(()=>{});await pg.waitForFunction(()=>T.idle)}
 const before=await pg.evaluate(()=>JSON.parse(JSON.stringify(T.S)));if(m.act!=='back')await pg.evaluate(()=>{SEEN.length=0});
 const F=await ACT[m.act](pg,m,t,before),{day:d0,days}=await pg.evaluate(()=>({day:T.S.day,days:T.S.days}));if(m.act!=='back'&&d0!==before.day)F.push(`Days in a row on which the player finished something, today too: ${days}.`);
 await wait(1900);await pg.waitForFunction(()=>T.idle,null,{timeout:20000}).catch(()=>{});
 const see=await pg.evaluate(()=>{const $=i=>document.getElementById(i),play=!$('play').hidden,s=$('s2'),lines=e=>{const r=document.createRange();r.selectNodeContents(e);return new Set([...r.getClientRects()].map(q=>Math.round(q.top/4))).size};
  return{...(play&&{title:$('s1').textContent,text:s.textContent,lines:lines(s),fits:document.documentElement.scrollHeight<=innerHeight+1}),banner:play&&!$('cb').hidden?[...$('cb').children].map(e=>e.textContent).join(': '):'',popup:$('pop').hidden?'':[...$('pop').querySelectorAll('h2,p')].map(e=>e.textContent).join(' / '),toasts:SEEN.slice(),buttons:play?[...$('act').children].map(b=>b.textContent.replace(/(\d)\s*(mistake)/,'$1 $2')):[]}});
 see.toasts=see.toasts.filter(s=>!NOISE.test(s));await cx.close();if(bad.length)throw Error(bad[0]);return{facts:F,screen:see}}
// where the player stands in the tournament after this game, in numbers
const stood=(o,s)=>{const ev=o.event,g=ev.g.slice();g[o.n]=s;const t=stand({...ev,g},'x'),me=t.rows?.find(r=>!r.i);return(me?`Now ${me.p} points, and ${t.rows.filter(r=>r.p>me.p).length} of the other ${t.rows.length-1} have more.`:`Now ${g.reduce((a,b)=>a+(b||0),0)} points from ${g.filter(x=>x!=null).length} games.`)+(t.over?` The tournament is over, ${t.won?'and the player won it':'and the player did not win it'}.`:' The tournament goes on.')};
const rate=(b,a,n=20)=>`Puzzle rating before: ${b.r}${n<10?` (only ${n} puzzles rated so far, so it moves in big steps)`:`, best ever ${b.peak}`}. Now: ${a.r}.`;
const after=pg=>pg.evaluate(()=>JSON.parse(JSON.stringify(T.S)));
const ACT={
 async game(pg,m){const f=m.facts,o=f.game;await pg.click('#ntm');if(m.quit){const b=pg.locator('#act button',{hasText:/ive up/}).first();await b.click();await b.click()}await pg.waitForFunction(()=>T.G?.done,null,{timeout:60000});
  await pg.waitForFunction(()=>/Fix \d/.test(document.getElementById('act').textContent)||/No big mistakes/.test(document.getElementById('s2').textContent),null,{timeout:90000}).catch(()=>{}); // Stockfish looks through the game
  const S=await after(pg),g=S.pg.at(-1),name=await pg.evaluate(async o=>(await import('./versus.js')).foe(o).name,o),now=S.pg.at(-1),K={bullet:'bullet',blitz:'blitz',rapid:'rapid',no:'games without a clock or with days to think'}[f.k];
  return[`A ${f.ev?'tournament ':''}game is over. ${SPEEDS[o.sp].n} ${SPEEDS[o.sp].l}. The player (${COL[o.side]}) against ${name}, rated ${o.elo}.`,`Result for the player: ${now.s===1?'win':now.s?'draw':'loss'}. How it ended: ${now.why}. ${o.mv.length} moves of both sides together, so ${Math.ceil(o.mv.length/2)} moves.`,
   `The player's rating (${K}) before: ${f.me}, best ever before this game: ${f.best||'none, this is the first game of this kind'}. Now: ${f.me+g.d}.`,f.last.length?`Results before this one, the newest last: ${f.last.join(', ')}.`:'No other game before this one is known.',f.met&&`This opponent: ${f.met}.`,
   f.clocks&&`Left on the clock at the end: the player ${f.clocks[0]} s, the opponent ${f.clocks[1]} s.`,f.road,
   f.ev&&`Tournament: ${f.ev.n}. ${f.ev.rule} The player's results in it before this game: ${f.ev.g.map(s=>s===1?'win':s==null?'not played':s?'draw':'loss').join(', ')||'none, this was the first'}. ${stood(f.game,now.s)}`,
   `Material after each move, seen by the player (pawn 1, knight and bishop 3, rook 5, queen 9; plus is ahead): ${f.mat.join(' ')}`,(o.mv.length>=10)&&`Stockfish's check for big mistakes by the player: ${g.fx===null?'not finished':g.fx.length?`${g.fx.length} found (the button offers to fix them)`:'none found'}.`].filter(Boolean)},
 async puzzle(pg,m,t,b){await pg.evaluate(({mode,T:p,done})=>{if(mode==='daily'){const d=T.daily();d.done=d.ids.slice(0,done)}T.next(mode,p)},m);
  const step=async f=>{await pg.waitForFunction(()=>T.G.on,null,{timeout:20000});return pg.evaluate(f)},good=()=>T.move(T.G.p.mv[T.G.i]),at=m.kind==='solved'?0:t.r();
  const n=await pg.evaluate(()=>T.G.p.mv.length/2),where=Math.floor(at*n);let tried=[],hints=0;
  for(let i=0;;i++){if(m.kind!=='solved'&&i===where){if(m.kind==='shown'){await step(()=>T.reveal());await pg.waitForFunction(()=>/Next/.test(document.getElementById('act').textContent),null,{timeout:30000});break}
    if(m.kind==='found'&&!m.misses){hints=t.int(2,3);for(let k=0;k<hints;k++)await step(()=>T.hint())}
    for(let k=0;k<m.misses;k++){const r=t.r();await pg.waitForFunction(()=>T.G.on);tried.push(await pg.evaluate(r=>{const l=T.G.ch.moves({verbose:true}).filter(m=>!m.san.includes('#')&&m.from+m.to!==T.G.p.mv[T.G.i].slice(0,4)&&!m.promotion),w=l.filter(m=>/[x+]/.test(m.san)),p=(w.length?w:l)[r*(w.length||l.length)|0];T.move(p.from+p.to);return p.san},r))}
    if(m.kind==='missed')break}
   await step(good);if(await pg.evaluate(()=>!!T.G.over))break}
  const S=await after(pg),p=await pg.evaluate(()=>{const p=T.G.p;return{r:p.r,t:p.t,id:p.id,n:p.mv.length/2|0,first:T.G.first}}),fails=tried.length;
  const how={mixed:`Champions' Isle, ${spotName(m.T)}`,daily:"Today's three (three puzzles a day, the same for everybody of a level)",review:'Repair shop: a puzzle the player got wrong before',trick:'A puzzle place on the road'}[m.mode];
  return[`Puzzle. ${how}. The puzzle is rated ${p.r}, the solution has ${p.n} move${p.n>1?'s':''} by the player. Lichess's themes: ${p.t.join(', ')}.`,
   m.mode==='review'&&`It was got wrong ${Math.round((new Date().setHours(12,0,0,0)-new Date(b.pp.find(o=>o.i===p.id)?.t).setHours(12,0,0,0))/DAY)} calendar days ago. Mistakes left in the repair shop now: ${S.miss.length}.`,m.mode==='daily'&&`Done of today's three, this one too: ${S.daily.done.length}.`,
   m.mode==='trick'&&(f=>`The place is called ${TRICKS[m.T].name}, its theme is ${THEMES[TRICKS[m.T].t][0]} (${LEVELS[TRICKS[m.T].lv]}). ${f.state==='new'?'Not finished yet, so name and theme are still a secret. 3 puzzles solved without help finish it.':f.state==='gold'?'Finished on another day. 3 more solved without help give the golden floor; other themes are mixed in.':'Finished, with the golden floor.'} Solved before this one: ${f.n}. Now: ${S.mp.k[m.T].d&&f.state==='new'?'finished':S.mp.k[m.T].g&&f.state==='gold'?'golden floor won':S.mp.k[m.T].n}. Tries that failed before: ${f.tries}. (Only a win opens the road.)`)(m.facts),
   {solved:'The player just solved it at the first try, without help.',found:`The player just solved it${fails?`, after ${fails} wrong ${fails>1?'tries':'try'} (${tried.join(', ')})`:`, with ${hints} hints`}.`,missed:`The player just played a wrong move (${tried.at(-1)}), wrong try number ${fails}, at move ${where+1} of the solution. The puzzle goes on: it can be tried again.`,shown:`The player tapped Show answer at move ${where+1}. The solution has just been played on the board, and the puzzle is saved to try again.`}[m.kind],
   rate(b,S,b.n),`Solved in a row before this one: ${b.run}. Now: ${S.run}.`].filter(Boolean)},
 async rush(pg,m,t,b){await pg.evaluate(()=>T.rush());let done=0,hard=0;const id=()=>pg.evaluate(()=>T.G.p.id);
  while(done<m.n){const i=await id();while(await pg.evaluate(i=>T.G.p.id===i,i)){await pg.waitForFunction(()=>T.G.on,null,{timeout:20000}).catch(()=>{});await pg.evaluate(()=>{if(!T.G.over){hardNow=T.G.p.r;T.move(T.G.p.mv[T.G.i])}});await wait(360)}hard=Math.max(hard,await pg.evaluate(()=>hardNow));done++;if(!await pg.evaluate(()=>!!T.R))break}
  if(m.how==='time')await pg.evaluate(()=>{T.R.end=Date.now()});else for(let k=0;k<3;k++){await pg.waitForFunction(()=>T.G?.on);await pg.evaluate(()=>{const l=T.G.ch.moves({verbose:true}).filter(m=>!m.san.includes('#')&&!m.promotion&&m.from+m.to!==T.G.p.mv[T.G.i].slice(0,4));T.move(l[0].from+l[0].to)});await wait(800)}
  await pg.waitForFunction(()=>!T.R,null,{timeout:20000});const S=await after(pg);
  return[`Puzzle Rush is over: 3 minutes, 3 lives, the puzzles get harder. It ended because ${m.how==='time'?'the time ran out':'the third life was lost'}.`,`Solved: ${done}. Best before: ${b.rush||'none, this was the first Rush with a result'}. The hardest puzzle solved was rated ${hard||'(none solved)'}, the player's own puzzle rating is ${S.r}.`]},
 async climb(pg,m,t,b){const f=m.facts;const road=await pg.evaluate(k=>T.leads(k),f.key);await pg.click('#mdo button');let mine=0;await pg.waitForFunction(()=>T.G?.p?.key);
  const end=()=>/Map/.test(document.getElementById('act').textContent);
  for(;;){await pg.waitForFunction(()=>T.G.on||/Map/.test(document.getElementById('act').textContent),null,{timeout:60000});if(await pg.evaluate(end))break;
   await pg.evaluate(async({r,q,err})=>{const M=await import('./pieces.js'),F=await import('./fish.js'),g=T.G,l=g.id>=0?M.yours(g.id):[];let u;
    if(!err&&l.length){const n=l.reduce((a,e)=>a+e.n+1,0);let x=r*n;u=l.find(e=>(x-=e.n+1)<=0)?.m||l[0].m}else if(err){const a=g.ch.moves({verbose:true}).filter(m=>!l.some(e=>e.m===m.from+m.to));const p=a[q*a.length|0];u=p?p.from+p.to:l[0].m}else u=(await F.ask(g.ch.fen(),300)).best;T.move(u)},{r:t.r(),q:t.r(),err:mine>=m.err});mine++;await wait(120)}
  await wait(200);const S=await after(pg),g=await pg.evaluate(()=>({lost:!!T.G.lost,good:T.G.good,me:T.G.me,san:T.G.ch.history().join(' '),fresh:T.G.fresh,own:!!T.G.own,off:!!T.G.off,start:T.G.p.path.length}));
  const w=['w','b'],gc=f.gc;
  return[`A climb: the player learns an opening by playing it, here as ${COL[g.me]}. The first ${g.start} moves are shown, then the player goes on. The opening is ${f.name}.${gc[0]+gc[1]?'':' Its name is a secret until the first good climb.'}`,`Moves: ${g.san}`,
   `Good climbs here before: ${gc[0]} as White, ${gc[1]} as Black. (The first one finishes the place and opens the road, one with each colour gives the golden floor.) Climbs that failed before the first good one: ${f.tries}.`,
   g.lost?`The last move was a mistake and ended the climb, after ${g.good} good moves. (The app also says why the move was worse. Whether that explanation is right is not part of this.)`:`The climb went all the way: ${g.good} good moves${g.own?', some of them not from the opening book':''}.`,
   `Would a first good climb open a new road? ${road?'Yes':'No'}. Variations met here for the first time: ${g.fresh.join('; ')||'none'}.`,f.lost?`The player has lost a line here before, after ${b.lo[0].m.length} moves of both sides${S.lo.length<b.lo.length?', and has now got past that mistake':''}.`:''].filter(Boolean)},
 async back(pg,m,t,b){await wait(4500);const l=b.pg.at(-1);return[`The player opens the app after a break of ${m.facts.d} days. The map shows. Their piece stands at ${m.facts.name}, which is finished.`,`On the last day they were here: ${b.pp.filter(o=>new Date(o.t).toDateString()===new Date(Date.now()-m.facts.d*DAY).toDateString()).length} puzzles solved, ${b.pg.length} games (${b.pg.map(g=>g.s===1?'win':g.s?'draw':'loss').join(', ')||'none'}).`,b.games.length?'One game without a clock is unfinished; the map also has a small sign with it.':'No game is unfinished.',`Puzzle rating ${b.r}. Places finished on the map: ${Object.keys(b.gc).length}.`]}};

/* ---------- draw them ---------- */
const kinds=tools(dice('kinds'+seed)),total=Object.values(KINDS).reduce((a,b)=>a+b,0),list=Array.from({length:+count},()=>{if(only)return only;let r=kinds.r()*total;return Object.keys(KINDS).find(k=>(r-=KINDS[k])<0)}),out=[];let at=0;
await Promise.all(Array.from({length:4},async()=>{while(at<list.length){const i=at++,k=list[i];for(let go=0;go<3;go++)try{const t=tools(dice(`${seed}:${i}:${go}`)),r=await run(MAKE[k](t),t);out[i]={id:`${seed}-${i+1}`,kind:k,...r};break}catch(e){console.error(seed,i+1,k,String(e.message).split('\n')[0])}
 console.log(at,k)}}));
fs.writeFileSync(file,JSON.stringify(out.filter(Boolean),null,1)+'\n');await browser.close();server.close();process.exit(0);
