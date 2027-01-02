// The saved progress: an empty save, loading an old one (adopt) and joining two copies so that nothing earned is lost (merge). tools/test.mjs tests it.
import {PLACE} from './elo.js';
import {SPEEDS} from './versus.js';
import {hosts} from './land-data.js';
import {EVENTS} from './events.js';
import {root} from './friends.js';
import {RATINGS} from './life.js';
import {FREE,CLOTHES} from './people.js';
/* from when there were castles: how many stood, for old saves */
const STEPS=[0,6,15,30,50,80,115,150]; // floors you need for each castle
const stage=f=>STEPS.filter(x=>x<=f).length-1;
const NEED=[100,150,200,250,350,500,700,900]; // the points each castle took before the pieces, for old saves
const sum=n=>NEED.slice(0,n).reduce((a,b)=>a+b,0);
const fromPoints=cp=>{let k=0;while(k<8&&cp>=sum(k+1))k++;return k};
function fromFloors(n){const p=STEPS.map((_,i)=>i?sum(i+1):0);if(n>=STEPS[7])return p[7];const i=stage(n);return Math.floor(p[i]+(p[i+1]-p[i])*(n-STEPS[i])/(STEPS[i+1]-STEPS[i]))}
const num=Number.isFinite; // a progress code can hold anything, and these numbers go straight onto the page
const floors=s=>Object.values(s.op).reduce((a,b)=>a+b,0);
export const FRESH=()=>({r:0,rd:0,cold:0,hot:0,last:'',peak:0,n:0,xp:0,ok:0,run:0,bestRun:0,day:'',days:0,bestDay:0,rush:0,fixed:0,pc:0,seen:{},miss:[],due:{},th:{},bd:[],daily:null,snd:true,sb:'soft',mu:1,op:{},om:[],lo:[],ow:0,ol:0,of:0,era:0,at:0,gr:0,gn:0,gw:0,gl:0,gd:0,gk:{},gs:{},gp:{},pg:[],pp:[],fs:{},games:[],game:null,cp:0,cv:1,cc:{},vd:{},own:0,lv:0,ln:{},pl:{},up:{},gc:{},pd:{},my:null,me:null,fr:{},rh:{},mp:{at:'',b:{},s:{},c:{},t:{},n:{},p:'',k:{},w:{},v:0,rose:0},ev:{}});
// your ratings over time, S.rh: {speed: [[when, rating], ...]}. Saves from before version 9 get them back from the diary, which knows what every game changed
function history(f,had){const o={};for(const k of RATINGS){let r=k==='no'?f.gr:f.gs[k]?.r;const l=had?(Array.isArray(f.rh[k])?f.rh[k]:[]).filter(p=>Array.isArray(p)&&num(p[0])&&num(p[1])):[],g=had?[]:f.pg.filter(g=>SPEEDS[g.sp].k===k&&num(g.t));
 for(let i=g.length;r&&i--;){l.unshift([g[i].t,r]);r-=g[i].d;if(!i)l.unshift([g[0].t-1,r])}if(l.length)o[k]=l}return o}
export const adopt=o=>{const f=FRESH();for(const k in f)if(o&&o[k]!==null&&typeof o[k]===typeof f[k]&&Array.isArray(o[k])===Array.isArray(f[k]))f[k]=o[k];
 if(![0,1,2].includes(o?.mu))f.mu=f.snd?1:0; // the music: off for whoever had the sounds off
 if(Array.isArray(f.game?.mv)&&!f.games.some(g=>g?.id===1))f.games.push({id:1,sp:'no',mv:f.game.mv,side:f.game.side,elo:f.game.elo});f.game=null;
 f.games=f.games.filter(g=>g&&num(g.id)&&num(g.elo)&&Array.isArray(g.mv)&&SPEEDS[g.sp]&&(!SPEEDS[g.sp].t||Array.isArray(g.c))&&(!SPEEDS[g.sp].d||g.at>0)); // game: from when there was only one
 for(const g of f.games){if(!Array.isArray(g.tm))delete g.tm;if(!hosts(g.pl))delete g.pl;if(!g.pl||!num(g.ev)||!num(g.n)){delete g.ev;delete g.n}} // the time left after each move, and the place on the map
 if(f.daily&&!(Array.isArray(f.daily.ids)&&Array.isArray(f.daily.done)))f.daily=null;
 for(const k in f.gc)if(!Array.isArray(f.gc[k]))delete f.gc[k];for(const k in f.up)if(!Array.isArray(f.up[k]))delete f.up[k];
 {const m=f.mp,o=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};f.mp={at:typeof m.at==='string'?m.at:'',b:o(m.b),s:o(m.s),c:o(m.c),t:o(m.t),n:o(m.n),k:Object.fromEntries(Object.entries(o(m.k)).filter(([i,v])=>/^T\d[0-9a-b]$/.test(i)&&v&&num(v.n)&&(v.m===undefined||num(v.m))&&(v.d===undefined||typeof v.d==='string'))),w:Object.fromEntries(Object.entries(o(m.w)).filter(([i,v])=>hosts(i)&&num(v)&&v>0)),p:/^\d:\w+$/.test(m.p)?m.p:'',v:[2,3,4].includes(m.v)?m.v:0,rose:+(m.rose===1)}} // the map
 f.ev=Object.fromEntries(Object.entries(f.ev).filter(([i,v])=>hosts(i)&&v&&num(v.id)&&EVENTS[v.e]&&SPEEDS[v.sp]&&num(v.l)&&num(v.me)&&Array.isArray(v.g)&&v.g.every(s=>s==null||[0,.5,1].includes(s))&&(!v.b||num(v.b.who)))); // the events that are going on
 f.om=f.om.filter(l=>l&&Array.isArray(l.m));
 f.lo=(o&&o.lo===undefined?f.om:f.lo).filter(l=>l&&Array.isArray(l.m)).map(l=>({w:l.w,m:l.m}));if(o&&o.lo===undefined)f.lo=f.lo.filter(l=>!Object.keys(f.ln).some(k=>k.startsWith(l.w+l.m.join('')))); // the climbs you lost. Older saves only have the mistakes
 if(o&&!o.cv)f.cp=Math.max(f.cp,fromFloors(floors(f))); // saves from before the castles
 if(o&&o.own===undefined)f.own=fromPoints(f.cp); // and from when points built them: a finished castle stays finished
 f.pg=f.pg.filter(g=>g&&num(g.id)&&num(g.elo)&&typeof g.mv==='string'&&SPEEDS[g.sp]).map(g=>({...g,d:+g.d||0}));for(const g of f.pg)if(Array.isArray(g.fx))g.fx=g.fx.filter(i=>Number.isInteger(i)&&i>=0&&i<g.mv.split(' ').length);else if(g.fx!==null)delete g.fx;f.pp=f.pp.filter(o=>o&&o.i&&o.t);
 f.fr=Object.fromEntries(Object.entries(f.fr).filter(([k,v])=>k>=0&&v&&num(v.e)&&num(v.t)&&num(v.by?.[0])&&Array.isArray(v.r)&&v.r.length===3&&v.r.every(num)).map(([k,v])=>[k,{...v,g:(Array.isArray(v.g)?v.g:[]).filter(g=>Array.isArray(g)&&num(g[0])&&num(g[2]))}]));
 for(const k in f.fr){const v=f.fr[k];if(!(num(v.by[2])&&RATINGS.includes(v.by[3])))v.by=root({fr:{},pg:f.pg},{who:+k,by:v.by.slice(0,2),id:v.t,sp:v.by[1]?'b3':'no'})} // friends from before version 9 don't say when you met
 {const m=f.my,l=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(num);if(m&&!(m.n>0&&num(m.n)&&num(m.t)&&num(m.e)&&l(m.G,10)&&l(m.H,55)))f.my=null} // how you play. Without it, your games are looked at again
 if(!Object.entries(FREE).every(([k,n])=>Number.isInteger(f.me?.[k])&&f.me[k]>=0&&f.me[k]<n))f.me=null;else if(!CLOTHES[f.me.wear])f.me.wear='plain'; // how you look
 f.gs={...f.gs};for(const k in f.gs)f.gs[k]={r:+f.gs[k]?.r||0,n:+f.gs[k]?.n||0};
 f.gp={...f.gp};for(const k of['bullet','blitz','rapid'])if(f.gs[k]?.r)f.gp[k]=Math.max(f.gp[k]||0,f.gs[k].r);if(f.gn)f.gp.no=Math.max(f.gp.no||0,f.gr); // the best game ratings, for the gear
 f.rh=history(f,o?.rh);if(f.r&&!f.rd){f.rd=Math.max(90,220-10*f.n);if(f.n<PLACE)f.peak=0}return f};
// missed puzzles. S.miss: still to solve. S.due: solved once in the repair shop, and the day they come back, {id: '2027-01-04'}: only solved again after a few days they are gone
// now, next: today and the day BACK days on. A day further ahead comes from a wrong clock and counts as today
export const toFix=(S,now,next)=>[...S.miss,...Object.keys(S.due).filter(i=>!(S.due[i]>now&&S.due[i]<=next))];
export function repair(S,id,clean,next){const back=id in S.due;S.miss=S.miss.filter(i=>i!==id);delete S.due[id];if(!clean)S.miss.push(id);else{S.fixed++;if(!back)S.due[id]=next}}
const MAX=['xp','ok','bestRun','bestDay','rush','fixed','ow','ol','of','peak','gw','gl','gd','pc','cp','cv','own','lv'];
const line=(a=[],b=[])=>[...new Map([...a,...b].map(p=>[p[0],p])).values()].sort((x,y)=>x[0]-y[0]); // two lists that begin with a time
const union=(a={},b={})=>{const o={...a};for(const k in b)o[k]=Math.max(+o[k]||0,+b[k]||0);return o};
// done: the ids of all finished games, only given for a progress code. Then what isn't finished is joined too. Two open copies share one save, so there the newer one is right: joining would bring back what it finished
export function merge(a,b,done){if(!b)return a;if(!a)return b;if((a.era||0)!==(b.era||0))return(a.era||0)>(b.era||0)?a:b; // era goes up when progress is erased on purpose
 const [n,o]=!a.r!==!b.r?a.r?[a,b]:[b,a]:(a.at||0)>=(b.at||0)?[a,b]:[b,a],m={...o,...n};for(const k of MAX)m[k]=Math.max(a[k]||0,b[k]||0);
 for(const k of['seen','th','op','gk','cc','vd','ln','fs','gp','pd'])m[k]=union(a[k],b[k]);m.gc={...o.gc};for(const k in n.gc)m.gc[k]=n.gc[k].map((x,i)=>Math.max(x,o.gc?.[k]?.[i]||0));m.pl={...o.pl,...n.pl};m.up={...o.up};for(const k in n.up)m.up[k]=[...new Set([...n.up[k],...(o.up?.[k]||[])])];m.bd=[...new Set([...(a.bd||[]),...(b.bd||[])])];
 {const p=n.mp||{},q=o.mp||{};m.mp={at:p.at||q.at||'',b:union(p.b,q.b),w:union(p.w,q.w),s:union(p.s,q.s),c:{...q.c,...p.c},t:{...q.t,...p.t},n:{...q.n,...p.n},v:p.v||0,rose:p.rose||q.rose||0,k:Object.fromEntries(Object.keys({...q.k,...p.k}).map(i=>{const w=v=>v?(v.g?200:0)+(v.d?100:0)+v.n:-1,a=p.k?.[i],b=q.k?.[i];return[i,w(a)<w(b)?b:a]})),p:(p.at?p:q).p||''}}
 // the diary: every game once, and each puzzle with its latest time
 const late=(k,id,max)=>{const q=new Map();for(const e of[...(a[k]||[]),...(b[k]||[])])if(!(q.get(e[id])?.t>=e.t))q.set(e[id],e);return[...q.values()].sort((x,y)=>x.t-y.t).slice(-max)};m.pg=late('pg','id',200).map(g=>{const[p,q]=[a,b].map(s=>(s.pg||[]).find(e=>e.id===g.id)?.fx);return p&&q?{...g,fx:p.filter(i=>q.includes(i))}:p||q?{...g,fx:p||q}:g});m.pp=late('pp','i',1500);
 const r=(n.n||0)>=(o.n||0)?n:o;for(const k of['r','rd','n','cold','hot','last'])if(k in r)m[k]=r[k]; // the rating of whoever has solved more
 const g=(n.gn||0)>=(o.gn||0)?n:o;for(const k of['gr','gn'])if(k in g)m[k]=g[k];
 m.me=n.me||o.me||null;m.my=(a.my?.n||0)>=(b.my?.n||0)?a.my:b.my;
 m.fr={...a.fr};for(const k in b.fr||{}){const p=m.fr[k],q=b.fr[k];m.fr[k]=p?{...(p.t>=q.t?p:q),r:p.r.map((v,i)=>Math.max(v,q.r[i])),g:line(p.g,q.g)}:q}
 m.rh={};for(const k of RATINGS){const l=line(a.rh?.[k],b.rh?.[k]);if(l.length)m.rh[k]=l}
 m.gs={...o.gs,...n.gs};for(const k in o.gs)if(o.gs[k].n>(n.gs?.[k]?.n||0))m.gs[k]=o.gs[k];
 const d=(n.day||'')===(o.day||'')?(n.days||0)>=(o.days||0)?n:o:(n.day||'')>(o.day||'')?n:o;m.day=d.day||'';m.days=d.days||0;
 // a mistake that the newer copy has cleared stays cleared; one that only the older copy knows is kept if the newer never saw it
 m.miss=[...new Set([...(n.miss||[]),...(o.miss||[]).filter(i=>!n.seen?.[i])])];m.due={...Object.fromEntries(Object.entries(o.due||{}).filter(([i])=>!n.seen?.[i])),...n.due};
 if(done){const over=new Set([...done,...[...a.pg,...b.pg].map(g=>g.id)]),q=new Map();for(const g of[...n.games,...o.games])if(!over.has(g.id)&&!(q.get(g.id)?.mv.length>=g.mv.length))q.set(g.id,g);m.games=[...q.values()];m.ev={...o.ev,...n.ev}; // the same game twice: the one that got further
  const since=Object.keys(n.ln).filter(k=>!(k in o.ln)),both=k=>[...new Map([...o[k].filter(l=>!since.some(s=>s.startsWith(l.w+l.m.join('')))),...n[k]].map(l=>[l.w+l.m.join(),l])).values()].slice(-60);m.om=both('om');m.lo=both('lo'); // without what the newer copy has climbed past since
  const[d,e]=[n.daily,o.daily].filter(Boolean).sort((x,y)=>x.d===y.d?y.done.length-x.done.length:x.d>y.d?-1:1);m.daily=d&&{...d,done:d.ids.filter(i=>d.done.includes(i)||e?.d===d.d&&e.done.includes(i))}||null}
 return m}
