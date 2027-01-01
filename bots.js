// The name, the look and the About page of the person you play against. All of it comes from the one number that is saved (o.who) and the rating.
// The strongest habit gives the noun, the second strongest the adjective, and the first name is chance. They look like people (people.js): the clothes come from their favourite opening, the gear from their ratings.
import {Chess} from './chess.js';
import {play} from './explain.js';
import {person,dice} from './human-style.js';
import {picture,anybody,gearOf,costume} from './people.js';
import {lives} from './friends.js';
import {RATINGS} from './life.js';
import {GAMES} from './land-data.js';
// each habit: adjective, noun, its name on the About page, what the bot does
export const HABIT={
 castle:['Careful','Hermit','Castling','castles often'],
 capture:['Hungry','Merchant','Capturing','likes to capture'],
 check:['Bold','Jester','Giving check','gives check often'],
 fled:['Wary','Nomad','Saving pieces','moves attacked pieces to safety'],
 forward:['Fierce','Adventurer','Moving forward','likes to move forward'],
 knight:['Nimble','Trickster','Using knights','likes using the knights'],
 bishop:['Sharp','Stargazer','Using bishops','likes using the bishops'],
 rook:['Sturdy','Charioteer','Using rooks','likes using the rooks'],
 queen_move:['Royal','Vizier','Using the queen','likes using the queen'],
 pawn:['Humble','Gardener','Early pawns','pushes pawns early'],
 pace:['Swift','Messenger','Playing fast','plays fast']};
// names from the way chess took from India to Europe, half of them women. No gods or prophets
export const NAMES={India:'Malati Lilavati Didda Sugandha Vijjaka Harsha Bana Dandin Bhaskara Amaru',Persia:'Shirin Boran Denag Gordiya Mahin Bahram Khosrow Narseh Farhad Burzoy','the Arab world':'Layla Salma Lubna Jamila Buthayna Tariq Ziryab Ziyad Walid Hakam',
 Spain:'Leonor Urraca Jimena Elvira Sancho Ramiro Fruela',Italy:'Beatrice Guido Matteo',France:'Matilda Adela Odo Godfrey Ivo',England:'Edith Hilda Leofric',Scandinavia:'Sigrid Gunnar'};
const ALL=Object.entries(NAMES).flatMap(([from,l])=>l.split(' ').map((name,i,l)=>({name,from,w:+(i<l.length/2)}))); // w: a woman. They come first in each line
export const CLEAR=.3; // from here on a habit is more than average. A second one below that is not named
// the title for some habits: a, the strongest, b, the second, and the words. held: the strongest so far stays it until another is clearly ahead
export function title(z,keys=Object.keys(z),held){const l=keys.slice().sort((x,y)=>z[y]-z[x]);if(z[held]>CLEAR&&z[l[0]]-z[held]<CLEAR)l.sort((x,y)=>(y===held)-(x===held));const[a,b]=l,great=z[a]-z[b]>1;return{a,b,great,text:`${great?'Great ':z[b]>CLEAR?HABIT[b][0]+' ':''}${HABIT[a][1]}`}}
// timed: only with a clock you can see how fast somebody plays
// by: their rating and clock when you met, which keep name and habits the same for a friend, and last the place where you met, which says what openings they like (friends.js)
export function bot(who,elo,timed,by=[elo,timed]){const p=person(who,elo,GAMES[by[4]]?.likes),old=by[0]===elo?p:person(who,by[0]),z=Object.fromEntries(Object.keys(HABIT).map(k=>[k,old.habit(k)])),t=title(z,Object.keys(HABIT).filter(k=>by[1]||k!=='pace'));
 const n=ALL[Math.floor(dice(who,'name')()*ALL.length)];return{...n,who,elo,timed,by,p,z,...t,full:`${n.name} the ${t.text}`}}
// how they look. The free things and the clothes come from their number, so they stay; the gear goes with their ratings of today. books(): the opening books, once versus.js has them
let books=async()=>null;export const lend=f=>books=f;
const wears=new Map(),dress=async b=>{if(!wears.has(b.who)){const l=await books();if(!l)return'plain';const[B,known]=l;wears.set(b.who,await favourite(bot(b.who,b.by[0],b.timed,b.by),B,c=>known(c,b.by[0])))}return wears.get(b.who)};
export function look(b,x,full){const l=lives(x.S(),{who:b.who,elo:b.elo,by:b.by,id:b.by[2]||0,sp:b.timed?'b3':'no'}).now; // sp: for meetings from older saves, which don't say the speed
 return picture({who:b.who,...anybody(dice(b.who,'looks')),w:b.w,gear:gearOf(x.rank(b.elo),RATINGS.map(k=>l[k])),...wears.has(b.who)&&{wear:wears.get(b.who)}},full,()=>dress(b))}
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
// the clothes for the openings they reach most: half of their games are as White, and most of the others start with the king's pawn
async function favourite(b,B,known){const top=h=>Object.entries(h).sort((a,b)=>b[1]-a[1])[0]?.[0],ch=new Chess(),n={},u=top(b.p.taste(known(ch),0));if(u)play(ch,u);const r=u&&top(known(ch));
 for(const[side,start,k]of[...r?[['w',[u,r],.5]]:[],['b',['e2e4'],.3],['b',['d2d4'],.2]]){await new Promise(r=>setTimeout(r));for(const[name,p]of reached(b.p,side,start,known,B)){const c=costume(name);if(c)n[c]=(n[c]||0)+p*k}}
 return top(n)||'plain'}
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
 return`<div class="who"><div>${look(b,x,1)}</div><h2>${b.full}</h2><p class="soft">Rating ${b.elo}${b.timed&&v>.5?', plays fast':b.timed&&v<-.5?', takes time to think':''}<br>From ${b.from}${l?`, ${l.age} years old, started at ${l.start}`:''}</p>${tie}</div>
<p class="cd">${meaning(b.z,b)}</p>
${l?'<h3>Rating over time</h3><div class="rg"></div>':''}
<h3>How ${b.name} plays</h3>${bars(b.z)}
<div class="fav"></div>`}
