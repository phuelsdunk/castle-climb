// The name, the look and the About page of the person you play against. All of it comes from the one number that is saved (o.who) and the rating.
// The strongest habit gives the noun and the theme of one piece of gear, the second strongest the adjective. First name and the other gear are chance.
import {Chess} from './chess.js';
import {play} from './explain.js';
import {person,dice} from './human-style.js';
import {dress,DRAW,METAL,AT,wear,solid} from './gear.js';
import {GAMES} from './land-data.js';
// each habit: adjective, noun, its name on the About page, what the bot does, its colour (dark, light) and its picture (40 x 40, VAR is the colour)
export const HABIT={
 castle:['Careful','Hermit','Castling','castles often',['#8a5a34','#ddb48c'],
  '<path d="M20 4L3 20h5v16h24V20h5z"/><path d="M16 36V26a4 4 0 0 1 8 0v10z" fill="VAR"/>'],
 capture:['Hungry','Merchant','Capturing','likes to capture',['#b8322f','#f3a19b'],
  '<circle cx="20" cy="20" r="17"/><circle cx="20" cy="20" r="12" fill="none" stroke-width="1.800"/><path d="M20 11l7 9-7 9-7-9z" fill="VAR"/>'],
 check:['Bold','Jester','Giving check','gives check often',['#7a48ae','#cdb0f0'],
  '<path d="M9 29C10 20 7 15 1 20 0 9 11 4 17 13L20 9l3 4C29 4 40 9 39 20c-6-5-9 0-8 9z"/><path d="M20 9v20" fill="none" stroke-width="2"/><path d="M7 28h26v7H7z" fill="VAR"/><circle cx="2.500" cy="22" r="3.400" fill="VAR"/><circle cx="37.500" cy="22" r="3.400" fill="VAR"/>'],
 fled:['Wary','Nomad','Saving pieces','moves attacked pieces to safety',['#dd7420','#ffc48c'],
  '<path d="M20 7L2 35h36z"/><path d="M20 15l-8 20h16z" fill="VAR"/><path d="M20 7l-4-5M20 7l4-5" fill="none" stroke-width="2.600"/>'],
 forward:['Fierce','Adventurer','Moving forward','likes to move forward',['#2f74bd','#a6d0f7'],
  '<circle cx="20" cy="20" r="16.500"/><path d="M29 11l-5.500 12.500L11 29l5.500-12.500z" fill="VAR"/><circle cx="20" cy="20" r="1.800"/>'],
 knight:['Nimble','Trickster','Using knights','likes using the knights',['#3a3a46','#a3a3b5'],
  '<path d="M2 11c7-3 12-1 18 2 6-3 11-5 18-2 1 12-4 19-11 19-4 0-5-5-7-5s-3 5-7 5C6 30 1 23 2 11z"/><path d="M7.500 18q5-3 9 2-5 4-9-2zM32.500 18q-5-3-9 2 5 4 9-2z" fill="VAR"/>'],
 bishop:['Sharp','Stargazer','Using bishops','likes using the bishops',['#27356e','#9fb0ee'],
  '<path d="M20 2l5.300 11.700 12.700 1.500-9.400 8.700 2.500 12.600L20 30.200 8.900 36.500l2.500-12.600L2 15.200l12.700-1.500z"/>'],
 rook:['Sturdy','Charioteer','Using rooks','likes using the rooks',['#6c7b86','#c9d6de'],
  '<circle cx="20" cy="20" r="17"/><circle cx="20" cy="20" r="11.500" fill="VAR"/><path d="M20 8v24M8 20h24M11.500 11.500l17 17M28.500 11.500l-17 17" fill="none" stroke-width="2.600"/><circle cx="20" cy="20" r="4"/>'],
 queen_move:['Royal','Vizier','Using the queen','likes using the queen',['#c2458f','#f7b3da'],
  '<path d="M9 7h22v26H9z"/><path d="M5 3h30v6H5zM5 31h30v6H5z"/><path d="M14 14h12M14 19h12" fill="none" stroke-width="2"/><circle cx="24" cy="26" r="3.800" fill="VAR"/>'],
 pawn:['Humble','Gardener','Early pawns','pushes pawns early',['#3f8f43','#a9e09c'],
  '<path d="M20 38V19" fill="none" stroke-width="3.600"/><path d="M20 21C7 22 3 13 3 6c11 0 17 5 17 15zM20 27c0-10 6-14 17-14 0 9-5 15-17 14z"/>'],
 pace:['Swift','Messenger','Playing fast','plays fast',['#1f93a5','#a0e6ee'],
  '<path d="M3 8c13-5 26 0 35 12-8 1-10 2-12 5-4 0-6 1-8 5-3-2-6-1-9 1 0-5-1-8-4-10 2-1 3-2 3-4-3-2-5-5-5-9z"/><path d="M13 14c8 0 13 3 17 7M13 21c5 0 8 2 10 4" fill="none" stroke-width="2"/>']};
// names from the way chess took from India to Europe, half of them women. No gods or prophets
export const NAMES={India:'Malati Lilavati Didda Sugandha Vijjaka Harsha Bana Dandin Bhaskara Amaru',Persia:'Shirin Boran Denag Gordiya Mahin Bahram Khosrow Narseh Farhad Burzoy','the Arab world':'Layla Salma Lubna Jamila Buthayna Tariq Ziryab Ziyad Walid Hakam',
 Spain:'Leonor Urraca Jimena Elvira Sancho Ramiro Fruela',Italy:'Beatrice Guido Matteo',France:'Matilda Adela Odo Godfrey Ivo',England:'Edith Hilda Leofric',Scandinavia:'Sigrid Gunnar'};
const ALL=Object.entries(NAMES).flatMap(([from,l])=>l.split(' ').map(name=>({name,from})));
export const CLEAR=.3; // from here on a habit is more than average. A second one below that is not named
// the title for some habits: a, the strongest, b, the second, and the words. held: the strongest so far stays it until another is clearly ahead
export function title(z,keys=Object.keys(z),held){const l=keys.slice().sort((x,y)=>z[y]-z[x]);if(z[held]>CLEAR&&z[l[0]]-z[held]<CLEAR)l.sort((x,y)=>(y===held)-(x===held));const[a,b]=l,great=z[a]-z[b]>1;return{a,b,great,text:`${great?'Great ':z[b]>CLEAR?HABIT[b][0]+' ':''}${HABIT[a][1]}`}}
// timed: only with a clock you can see how fast somebody plays
// by: their rating and clock when you met, which keep name and habits the same for a friend, and last the place where you met, which says what openings they like (friends.js)
export function bot(who,elo,timed,by=[elo,timed]){const p=person(who,elo,GAMES[by[4]]?.likes),old=by[0]===elo?p:person(who,by[0]),z=Object.fromEntries(Object.keys(HABIT).map(k=>[k,old.habit(k)])),t=title(z,Object.keys(HABIT).filter(k=>by[1]||k!=='pace'));
 const n=ALL[Math.floor(dice(who,'name')()*ALL.length)];return{...n,who,elo,timed,p,z,...t,full:`${n.name} the ${t.text}`}}
const emblem=(k,x,y,s)=>`<g transform="translate(${x-20*s} ${y-20*s}) scale(${s})" fill="#fff6df" stroke="#4a2a2a" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${HABIT[k][5].replaceAll('VAR',HABIT[k][4][0])}</g>`;
// metal: for your own gear, which keeps it on the edge
export function themed(slot,k,t,metal){const[c,l]=HABIT[k][4],y=AT[t][0],g=DRAW[slot](t,!metal?['',c,l]:slot==='shield'?metal:['',c,metal[1]]);
 if(slot==='shield')return g.replace('#8b2b42',c).replace(/<path d="M36\.800 24\.500v10.*?<circle cx="36\.800" cy="28\.800"[^>]*>/,'').replace(/<\/g>$/,emblem(k,36.8,29.2,.29)+'</g>');
 return slot==='armour'?g+emblem(k,22.5,(y+35.5)/2+1.3,Math.min(.33,(35.5-y)/34)):slot==='cape'?g+emblem(k,8.2,35,.24)+emblem(k,36.8,35,.24):g} // the sword only has the colour
// x.piece draws a plain piece, x.rank gives the piece for a rating
export function look(b,x,above){const r=dice(b.who,'gear'),l=Object.keys(DRAW),own=l.splice(r()*4|0,1)[0],other=l[r()*3|0],m=METAL[r()*4|0],t=x.rank(b.elo),lay=s=>s===own?themed(s,b.a,t):s===other?DRAW[s](t,m):'';
 const big=solid({t,[own]:wear(own,null,HABIT[b.a]),[other]:wear(other,m)},above);if(big)return big;
 return dress(x.piece(t,'w',1),t).replace('viewBox="-6.5 -7 53 53"','viewBox="-7.5 -8 56 54.5"').replace('<g fill',lay('cape')+'<g fill').replace(/<\/svg>$/,lay('armour')+lay('shield')+lay('sword')+'</svg>')}
// a first move in words
const FILE=["queen's rook's","queen's knight's","queen's bishop's","queen's","king's","king's bishop's","king's knight's","king's rook's"];
export const say=u=>{const f='abcdefgh'.indexOf(u[0]);return'18'.includes(u[1])?`The ${f<4?"queen's":"king's"} knight, ${{c:'towards the middle',f:'towards the middle',d:'in front of the queen',e:'in front of the king'}[u[2]]||'to the edge'}`:`The ${FILE[f]} pawn, ${Math.abs(u[3]-u[1])>1?'two squares':'one square'}`};
// what a title means, and the bars
export const meaning=(z,{a,b,great})=>`<b>${HABIT[a][1]}:</b> ${z[a]>CLEAR?HABIT[a][3]:'close to average in everything'}.${great?'<br><b>Great:</b> does that far more than anything else.':z[b]>CLEAR?`<br><b>${HABIT[b][0]}:</b> ${HABIT[b][3]}.`:''}`;
export function bars(z){const bar=z=>{const n=Math.min(50,Math.abs(z)*20);return`<i class="br"><u style="left:${z<0?50-n:50}%;width:${n}%"></u></i>`},than=z=>z>CLEAR?'more than most':z<-CLEAR?'less than most':'about average';
 return`<div class="cd"><div class="r soft" aria-hidden="true"><span></span><span>less<em>more</em></span></div>${Object.keys(HABIT).filter(h=>h!=='pace').map(h=>`<div class="r" role="img" aria-label="${HABIT[h][2]}: ${than(z[h])}"><span>${HABIT[h][2]}</span>${bar(z[h])}</div>`).join('')}</div>`}
// The openings they reach most, against the usual moves of the other side. B: book.js, known: the counted games of a position (habits() of human.js).
// Two names say little, so there the setup is the name, if it is a well-known one
const SETUP=/(London System|Colle System|Torre Attack|Barry Attack|Veresov|Stonewall Attack|Budapest Gambit)/;
export function family(n){const[f,v='']=n.split(': '),s=/^(Queen's Pawn Game|Indian Defense)$/.test(f)&&v.match(SETUP);return s?[s[1],'']:[f,v.split(',')[0].replace(/ Variation$/,'')]}
// where the games from these moves on end up: [[name, chance], ...], the most likely first. DEEP: half moves from the start, CUT: rarer ways count for the name they have so far
const DEEP=8,CUT=.01;
function reached(p,side,start,known,B){const ch=new Chess(),got={},go=(id,name,pr,ply,mv)=>{const h=known(ch),n=Object.values(h).reduce((a,c)=>a+c,0);
  if(ply>=DEEP||n<20||pr<CUT){const[f,v]=family(name),o=got[f]??={p:0,v:{}};o.p+=pr;o.v[v]=(o.v[v]||0)+pr;return}
  const l=B.kids(id);for(const[u,c]of Object.entries(ch.turn()===side?p.taste(h,ply,mv):h)){if(c/n<.002)continue;const e=l.find(e=>e.m===u);play(ch,u);go(e?e.to:-1,e&&B.nameOf(e.to)||name,pr*c/n,ply+1,[...mv,u]);ch.undo()}};
 let id=0,name='';for(const u of start){play(ch,u);id=B.kids(id).find(e=>e.m===u)?.to??-1;name=B.nameOf(id)||name}
 go(id,name,1,start.length,start);
 // a variant only if most of those games go there
 return Object.entries(got).filter(([f])=>f).map(([f,{p,v}])=>{const[t,q]=Object.entries(v).sort((a,b)=>b[1]-a[1])[0];return[t&&t!=='Normal'&&q>=.6*p?`${f} (${t})`:f,p]}).sort((a,b)=>b[1]-a[1])}
// In three steps with a pause before each, so that a clock on the page behind keeps running smoothly
export async function favourites(b,known,B){const top=h=>Object.entries(h).sort((a,b)=>b[1]-a[1])[0],ch=new Chess(),first=b.p.taste(known(ch),0),w=top(first);if(!w)return'';
 const u=w[0];play(ch,u);const r=top(known(ch))?.[0],same=r&&u[0]===r[0]&&+u[1]+ +r[1]===9&&+u[3]+ +r[3]===9;
 const row=([n,p])=>`<span class="fv"><span>${n}</span><em>${p>=.95?'nearly always':Math.max(1,Math.round(p*10))+' in 10'}</em></span>`,part=(t,l)=>l.length?`<p><small>${t}</small>${l.map(row).join('')}</p>`:'';
 const list=async(side,start)=>{await new Promise(r=>setTimeout(r));const l=reached(b.p,side,start,known,B),q=l.filter(o=>o[1]>=.1).slice(0,3);return q.length?q:l.slice(0,1)};
 return`<h3>Favourite openings</h3><p class="soft">In about how many of 10 games</p><div class="cd">${part('As White, first move',[[say(u),w[1]/Object.values(first).reduce((a,c)=>a+c,0)]])}${r?part(`As White, if you answer ${same?'the same way':'with '+say(r).replace('The','the').replace(', two squares','')}`,await list('w',[u,r])):''}${part("As Black, against the king's pawn",await list('b',['e2e4']))}${part("As Black, against the queen's pawn",await list('b',['d2d4']))}</div>`}
// tie: your score against them and the buttons
// l: their life (life.js), with a place for the graph of their rating
// Their openings come afterwards (favourites()), because they take a moment
export function about(b,x,tie='',l){const v=b.z.pace;
 return`<div class="who"><div>${look(b,x)}</div><h2>${b.full}</h2><p class="soft">Rating ${b.elo}${b.timed&&v>.5?', plays fast':b.timed&&v<-.5?', takes time to think':''}<br>From ${b.from}${l?`, ${l.age} years old, started at ${l.start}`:''}</p>${tie}</div>
<p class="cd">${meaning(b.z,b)}</p>
${l?'<h3>Rating over time</h3><div class="rg"></div>':''}
<h3>How ${b.name} plays</h3>${bars(b.z)}
<div class="fav"></div>`}
