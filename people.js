// Who looks how: you and everybody you meet as people. The favourite opening gives the clothes, each of the five ratings one piece of gear, and the rest is chance (docs/people-look).
// The models are art/people3.js. Here are the names, what belongs to whom, and the pictures.
import {METAL,metal} from './gear.js';
// each costume: its opening, who it is, and the names of the openings that count for it
export const CLOTHES={sicilian:['Sicilian','Corsair',/Sicilian/],french:['French','Musketeer',/French/],caro:['Caro-Kann','Mountain shepherd',/Caro-Kann/],spanish:['Spanish (Ruy Lopez)','Noble of Spain',/Ruy Lopez|Spanish/],italian:['Italian','Artist from Florence',/Italian/],scotch:['Scotch','Highlander',/Scotch/],russian:['Russian (Petrov)','Traveller from the north',/Petrov|Russian/],queen:["Queen's Gambit","At the Queen's court",/Queen's Gambit|Slav|Catalan|Chigorin/],vienna:['Vienna','Court musician',/Vienna|Bishop's Opening|King's Gambit|Philidor/],nordic:['Scandinavian','Viking',/Scandinavian/],dutch:['Dutch','Miller from Holland',/Dutch/],london:['London System','Guard of the Tower',/London|Colle|Torre|Stonewall/],english:['English','Archer of the greenwood',/English|Réti|Zukertort|Nimzo-Larsen|Indian Attack/],indian:['Indian','Court of the Moguls',/Indian|Grünfeld|Benoni|Benko|Budapest/],wood:['Pirc, Alekhine, Owen','Fox of the Wild Woods',/Pirc|Modern|Alekhine|Owen/],plain:['','Traveller',/^$/]};
// the costume for the name of an opening: the family first, because a variation can be named after another opening
export const costume=n=>{const of=t=>Object.keys(CLOTHES).find(k=>k!=='plain'&&CLOTHES[k][2].test(t));return of(n.split(/[:(]/)[0])||of(n)};
// what is free and says nothing about anybody. w: a woman
export const SKIN=['#f3d0ad','#e3ae82','#c48d5f','#9b6743','#75503a'],HAIR=['#dcb965','#c8703c','#573522','#33272a','#aaa196','#8a3f2f'],TINT=['#a8503a','#c98a3c','#6f8f52','#4f7f86','#54709a','#85658f'];
export const FREE={w:2,skin:SKIN.length,hair:HAIR.length,style:6,beard:3,extra:3,tint:TINT.length};
export const anybody=(rnd=Math.random)=>Object.fromEntries(Object.entries(FREE).map(([k,n])=>[k,Math.floor(rnd()*n)]));
const WORDS={w:['I am a',['man','woman']],skin:['Skin',SKIN],hair:['Hair colour',HAIR],style:['Hairstyle',['short','bob','long','plaits','curls','bunches']],beard:['Beard',['none','full','moustache']],extra:['Extra',['none','freckles','glasses']],tint:['Colour',TINT]};
// what Me shows to change your look: one line each, with an arrow to both sides
export const editor=o=>Object.entries(WORDS).filter(([k])=>k!=='beard'||!o.w).map(([k,[t,v]])=>{const x=v[o[k]],b=(d,c,n)=>`<button data-k="${k}" data-d="${d}" aria-label="${t}: ${n}">${c}</button>`;return`<div>${t}${b(-1,'‹','one back')}<span>${x[0]==='#'?`<i style="background:${x}" role="img" aria-label="${o[k]+1} of ${v.length}"></i>`:x}</span>${b(1,'›','one on')}</div>`}).join('');
// the gear. rank: which piece is on the banner, 0 to 5. games: the ratings for bullet, blitz, rapid and slow, nothing for one without a game
export const gearOf=(rank,[bullet,blitz,rapid,slow])=>({banner:rank,sword:metal(bullet),shield:metal(blitz),cape:metal(rapid),armour:metal(slow)});
// your clothes: the opening of most of your finished games, once there are ten. held: what you wear now, until another is clearly ahead
export function clothes(pg,held){if(pg.length<10)return'plain';const n={};for(const g of pg){const k=costume(g.n||'');if(k)n[k]=(n[k]||0)+1}const best=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];return!best?'plain':n[held]&&n[best]<n[held]+2?held:best}

// --- the pictures. One is painted at a time, between two frames, so that a long list of people doesn't hold up the app; the KEEP newest stay
const KEEP=80,made=new Map(),due=new Map(),esc=s=>s.replaceAll('"',"'");let paint,busy=false;
// before the picture is there, and on phones without WebGL: a simple drawing of the same person
const flat=o=>`<g stroke="#3b2a1b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="M-17 -60Q-22 -102 0 -102T17 -60L25 -5H-25Z" fill="${TINT[o.tint]}"/><ellipse cy="-126" rx="23" ry="25" fill="${SKIN[o.skin]}"/><path d="M-23 -124C-27 -162 27 -162 23 -124Q8 -142 -23 -124Z" fill="${HAIR[o.hair]}"/><path d="${o.think?'M1 -108h2':'M-5 -109q5 4 10 0'}" fill="none"/><g fill="#33262a" stroke="none"><ellipse cx="-9" cy="-119" rx="3.3" ry="4.5"/><ellipse cx="9" cy="-119" rx="3.3" ry="4.5"/></g></g>`;
// the same for one piece of gear, in a square of 62
const ITEM={banner:'M14 58V6M14 8H46L40 20L46 32H14',sword:'M31 4L35 10V40H27V10ZM20 40H42M31 40V56',shield:'M12 10Q31 4 50 10Q50 42 31 56Q12 42 12 10Z',cape:'M23 6H39L50 52Q31 60 12 52Z',armour:'M10 12L24 8H38L52 12L48 24H43V54H19V24H14Z'};
const inside=(k,o)=>o.item?made.has(k)?`<image width="62" height="62" href="${made.get(k)}"/>`:`<path d="${ITEM[o.item]}" fill="${METAL[Math.min(3,o.gear[o.item])]?.[1]||'none'}" stroke="#3b2a1b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`:made.has(k)?`<image x="-64" y="-200" width="146" height="210" href="${made.get(k)}"/>`:flat(o);
const spots=k=>[...document.querySelectorAll('g[data-who]')].filter(e=>e.dataset.who===k);
// only what is on screen is painted: who is gone is forgotten, who is on a hidden page waits, so that a long diary doesn't slow down a game. The thinking face is painted ahead
function ready(){for(const[k,q]of due){const l=spots(k);if(q[0].think||l.some(e=>e.getClientRects().length))return[k,...q];if(!l.length)due.delete(k)}}
async function work(){if(busy||!paint)return;busy=true;for(let q;await new Promise(r=>setTimeout(r,15)),q=ready();){const[k,o,find]=q;due.delete(k);
  try{made.set(k,paint({...o,wear:o.wear||await find()}));if(made.size>KEEP)made.delete(made.keys().next().value);for(const e of spots(k))e.innerHTML=inside(k,o)}catch(e){console.warn(e)}}busy=false}
// o: the free things, gear, think and wear, or who it is and find() for clothes that have to be worked out first. full: from head to foot, otherwise only the head
export function picture(o,full,find){const k=esc(JSON.stringify(o));if(made.has(k)){const u=made.get(k);made.delete(k);made.set(k,u)}else{due.set(k,[o,find]);work()}
 return`<svg viewBox="${full?'-64 -200 146 210':o.item?'0 0 62 62':'-43 -172 86 86'}" aria-hidden="true"><g data-who="${k}">${inside(k,o)}</g></svg>`}
// you, walking on the map: POSES pictures of two steps and one standing, from TURNS sides. Each is painted once, when it is needed for the first time, and kept until you look different, the SHOTS newest at most: a sharp one takes 1.3 MB
const POSES=8,TURNS=12,SHOTS=48;let film,shape,shot;
const reel=o=>{const k=JSON.stringify(o);if(film?.k!==k){film?.shapes.forEach(g=>g.dispose());film={k,shapes:[],shots:new Map}}return film};
// the models ahead, one at a time, so that the first steps don't wait for them
export async function warm(o){if(!shape||!o)return;const f=reel(o);for(let i=0;i<=POSES&&f===film;i++){f.shapes[i]??=shape(o,i);await new Promise(r=>setTimeout(r,60))}}
// gait: how far the two steps are, 0 to 1, or null for standing. yaw: where you look, in degrees, 0 is out of the picture. near: how many dots high the picture is close up, with finer lines; 0 for the small one. Nothing while the painter isn't there yet
export function moving(o,gait,yaw,near){if(!shape)return;const f=reel(o),i=gait===null?POSES:Math.floor(gait*POSES)%POSES,a=(Math.round(yaw/360*TURNS)%TURNS+TURNS)%TURNS,k=(near?'n':'')+(i*TURNS+a);if(!f.shots.has(k)){if(f.shots.size>=SHOTS)f.shots.delete(f.shots.keys().next().value);f.shots.set(k,shot(f.shapes[i]??=shape(o,i),a*360/TURNS,near,i===POSES))}return f.shots.get(k)}
// one piece of the gear of o by itself, a white outline if it isn't there yet
export const gearPicture=({wear,tint,gear},item)=>picture({wear,tint,item,gear:{[item]:gear[item]}});
// from which side each piece of gear looks best, in degrees, and how big the biggest is: a better one stays bigger
const VIEW={banner:[0,92],sword:[0,112],shield:[-16,86],cape:[200,112],armour:[12,78]},TIP=.25;
// gl: the renderer of the map, so that the phone needs only one
export async function painter(gl){const[{person,piece},{Look}]=await Promise.all([import('./art/people3.js'),import('./art/look.js')]),L=new Look(gl);
 const alone=o=>{const k=o.item,[yaw,most]=VIEW[k],b=piece(o,k),a=-yaw*Math.PI/180,s=Math.sin(a),c=Math.cos(a),q=[1/0,-1/0,1/0,-1/0],p=b.p;
  for(let i=0;i<p.length;i+=3){if(k==='banner'&&p[i+1]<112)continue;const X=p[i]*c+p[i+2]*s,Y=p[i+1]*Math.cos(TIP)+(p[i]*s-p[i+2]*c)*Math.sin(TIP);q[0]=Math.min(q[0],X);q[1]=Math.max(q[1],X);q[2]=Math.min(q[2],Y);q[3]=Math.max(q[3],Y)}
  const size=Math.max(q[1]-q[0],q[3]-q[2]),g=Look.geometry(b),e=L.draw(g,{w:186,h:186,unit:186/Math.max((size*1.1+most)/2,size*1.05),cx:(q[0]+q[1])/2,cy:(q[2]+q[3])/2,tilt:TIP,yaw,pale:o.gear[k]<0?1:0}),t=document.createElement('canvas');g.dispose();t.width=t.height=186;t.getContext('2d').drawImage(e,0,0,186,186);return t.toDataURL()};
 paint=o=>{if(o.item)return alone(o);const g=Look.geometry(person(o)),c=L.draw(g,{w:438,h:630,unit:3,cx:9,cy:97,tilt:TIP}),s=document.createElement('canvas');g.dispose();s.width=438;s.height=630;const x=s.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,438,630);return s.toDataURL()};
 shape=(o,i)=>Look.geometry(person(i<POSES?{...o,walk:i/POSES}:o));
 // near: as many dots as the screen shows, so nothing is stretched. Steps are painted plainly, because they have to be quick; standing is painted twice as fine and averaged, like the land. pen .79: the lines of the land at that size
 shot=(g,yaw,near,still)=>{const h=near||315,w=Math.round(h*264/315),ss=near&&!still?1:2,c=L.draw(g,{w,h,unit:h/210,ss,pen:near?.79:1,cx:0,cy:97,tilt:TIP,yaw});if(ss<2)return c;const s=document.createElement('canvas');s.width=w;s.height=h;const x=s.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,w,h);return s};work()}
