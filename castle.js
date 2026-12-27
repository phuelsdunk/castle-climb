// Materials, the eight castles, and the scene on the home screen.
// a: light side, b: dark side, r: roof, l: lines
export const MAT=[{k:'Wood',a:'#c98a4b',b:'#96602c',r:'#6b3f1c',l:'#4a2a12'},{k:'Brick',a:'#f0805c',b:'#bf5238',r:'#7d2a35',l:'#5a1a24'},{k:'Stone',a:'#d2c8b6',b:'#a59a86',r:'#4d6478',l:'#4a4236'},
 {k:'Iron',a:'#74859c',b:'#4b5a70',r:'#33405a',l:'#1c2433'},{k:'Bronze',a:'#d9875a',b:'#9a4f30',r:'#3f9482',l:'#4f2415'},{k:'Silver',a:'#e9f0f6',b:'#a9b8c9',r:'#6a5fa8',l:'#414e63'},{k:'Gold',a:'#ffd75e',b:'#e09f22',r:'#a8323e',l:'#6b4200'},{k:'Diamond',a:'#c9f6ff',b:'#76cdea',r:'#4b7fe0',l:'#23508c'}];
// n of total floors built, the rest as a pale outline
export function tower(n,total=3,mat=1){const m=MAT[mat],h=Math.min(11,40/total),w=20+mat*1.5,x=26-w/2,done=n>=total;let s='';
 for(let i=0;i<total;i++){const y=50-(i+1)*h,on=i<n;s+=on?`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${m.a}"/><rect x="${x+w*.68}" y="${y}" width="${w*.32}" height="${h}" fill="${m.b}"/><path d="M${x} ${y}h${w}" stroke="${m.l}" stroke-width="1.200"/>${h>5?`<rect x="${26-w*.12}" y="${y+h*.28}" width="${w*.18}" height="${h*.5}" rx="1.500" fill="${m.l}"/>`:''}`:`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${m.a}" opacity=".2"/><path d="M${x} ${y}h${w}" stroke="${m.a}" stroke-width=".8" opacity=".5"/>`}
 const t=50-total*h;if(done)s+=`<path d="M${x-3} ${t}L26 ${Math.max(1,t-10)}L${x+w+3} ${t}z" fill="${m.r}"/>`;
 if(mat===7){const top=50-n*h,star=(x,y,k,o=1)=>`<path d="M${x} ${y-4*k}l${k} ${3*k} ${3*k} ${k} ${-3*k} ${k} ${-k} ${3*k} ${-k} ${-3*k} ${-3*k} ${-k} ${3*k} ${-k}z" fill="#fff" opacity="${o}"/>`;
  if(n)s+=`<path d="M${x} ${top+(50-top)*.2}l${w*.42} ${(50-top)*.2}l${-w*.42} ${(50-top)*.3}z" fill="#fff" opacity=".6"/>`;
  s+=star(x-4,18,1.3,n?1:.6)+star(x+w+4,30,1.1,n?1:.6)+(n?star(26+w*.2,Math.max(top+4,12),1):'')+(done?star(x+w+3,7,1.4)+star(x+3,42,.9):'')}
 return`<svg viewBox="0 0 52 52" aria-hidden="true">${s}<rect x="6" y="50" width="40" height="2" rx="1" fill="${m.b}"/></svg>`}
export const STEPS=[0,6,15,30,50,80,115,150]; // floors you need for each castle
export const stage=f=>STEPS.filter(x=>x<=f).length-1;
// the castle in the scene behind the home screen, centred on x = 130, standing on y = 216
export function castle(st,layer){const m=MAT[st],G=216,z=st*5/7; // z: how grand the shape is, 0 to 5

 const lines=(x,y,w,h)=>st===0?Array.from({length:w/6|0},(_,i)=>`<path d="M${x+6*(i+1)-1} ${y}v${h}" stroke="${m.b}" stroke-width="1"/>`).join(''):st<3?Array.from({length:h/9|0},(_,i)=>`<path d="M${x+(i%2?2:w*.35)} ${y+9*(i+1)-3}h${w*.25}" stroke="${m.b}" stroke-width="1.500"/>`).join(''):st===7?`<path d="M${x} ${y+h*.3}l${w*.4} ${h*.2}l-${w*.4} ${h*.25}z" fill="#fff" opacity=".6"/>`:'';
 const teeth=(x,w,y)=>{const n=Math.max(3,Math.round(w/14)),u=w/(2*n-1);return Array.from({length:n},(_,i)=>`<rect x="${(x+2*i*u).toFixed(1)}" y="${y-6}" width="${u.toFixed(1)}" height="7" fill="${m.a}"/>`).join('')};
 const tw=(x,w,h,flag)=>{const l=x-w/2,y=G-h;return`<rect x="${l}" y="${y}" width="${w}" height="${h}" fill="${m.a}"/>${lines(l,y,w*.68,h)}<rect x="${l+w*.68}" y="${y}" width="${w*.32}" height="${h}" fill="${m.b}"/><rect x="${x-w*.14}" y="${y+10}" width="${w*.28}" height="13" rx="${w*.14}" fill="${m.l}"/><path d="M${l-5} ${y}L${x} ${y-w*1.15}L${l+w+5} ${y}z" fill="${m.r}"/><path d="M${x} ${y-w*1.15}L${l+w+5} ${y}h-${w*.42}z" fill="#000" opacity=".18"/>${flag?`<path d="M${x} ${y-w*1.15}v-16" stroke="${m.l}" stroke-width="2"/><path d="M${x+1} ${y-w*1.15-16}l17 6-17 6z" fill="#ff5b3e"/>`:''}`};
 const wh=30+z*3,s=[],back=[];if(st>4)back.push(tw(46,20,46+z*2),tw(214,20,46+z*2),`<rect x="46" y="${G-28}" width="168" height="28" fill="${m.b}"/>`);if(st>1)back.push(tw(130,34,78+z*7,1));
 s.push(`<rect x="82" y="${G-wh}" width="96" height="${wh}" fill="${m.a}"/>`,lines(96,G-wh,68,wh),teeth(96,68,G-wh),tw(82,26,56+z*6,1),tw(178,26,56+z*6,1),`<path d="M118 ${G}v-14a12 12 0 0124 0v14z" fill="${m.l}"/>`);
 if(layer)return(layer==='back'?back:s).join('');s.unshift(...back);
 if(st===7)s.push([[70,120],[190,112],[130,84],[108,168],[226,150]].map(([x,y])=>`<path d="M${x} ${y-8}l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff"/>`).join(''));
 return s.join('')}

/* ---------- the eight castles, one after the other ---------- */
const NEED=[100,150,200,250,350,500,700,900]; // the points each castle took before the pieces, for old saves
export const RARE=[30,50,100,150,225,325,450,600]; // a castle holds what you meet in at least 1 of so many games. Only the opponent's choices count
const sum=n=>NEED.slice(0,n).reduce((a,b)=>a+b,0);
// how many castles stood with these points
export const fromPoints=cp=>{let k=0;while(k<8&&cp>=sum(k+1))k++;return k};
// where the player stands. n: castles finished, built, half: pieces of the next one. own: the newest whole castle, -1 for none. next: the one being built, -1 when all stand
export const where=(n,built=0,half=0)=>({own:n-1,next:n<8?n:-1,k:Math.min(n,7),built,half});
// floors from the old opening towers become points, so that nobody loses the castle they had
export function fromFloors(n){const p=STEPS.map((_,i)=>i?sum(i+1):0);if(n>=STEPS[7])return p[7];const i=stage(n);return Math.floor(p[i]+(p[i+1]-p[i])*(n-STEPS[i])/(STEPS[i+1]-STEPS[i]))}
// the chunks of a castle's drawing from the ground up: [x, y, width, height, kind, layer]. kind: '' a piece of wall or tower, 'roof', or 'top' for a wall with battlements
export function parts(st){const z=st*5/7,G=216,wh=30+z*3,o=[],many=st===4||st>5,k=many?4:3,sh=56+z*6,put=(x,y,w,h,kind='',layer='front')=>o.push([x,y,w,h,kind,layer]);
 const tw=(x,w,h,n,from=0,layer)=>{const y=G-h,top=n>1?Math.max(26,(h-from)/n):h,H=(h-from-top)/(n-1);put(x-w/2,y,w,top,'',layer);for(let i=0;i<n-1;i++)put(x-w/2,G-from-(i+1)*H,w,H,'',layer);put(x-w/2-5,y-w*1.15,w+10,w*1.15,'roof',layer)}; // the highest piece holds the window
 tw(82,26,sh,k);tw(178,26,sh,k);for(const x of many?[95,144]:[95]){put(x,G-wh/2,21,wh/2);put(x,G-wh,21,wh/2,'top')}
 if(many){put(116,G-26,28,26);put(116,G-wh,28,wh-26,'top');}else{put(116,G-wh,28,wh,'top');put(144,G-wh/2,21,wh/2);put(144,G-wh,21,wh/2,'top')}
 if(st>1)tw(130,34,78+z*7,many?3:2,wh,'back');if(st>4){tw(46,20,46+z*2,1,0,'back');tw(214,20,46+z*2,1,0,'back')}
 return o.sort((a,b)=>(b[1]+b[3])-(a[1]+a[3])||a[0]-b[0])}
const shape=([x,y,w,h,kind])=>kind==='roof'?`M${x} ${y+h}L${x+w/2} ${y}L${x+w} ${y+h}z`:`M${x} ${y}h${w}v${h}h${-w}z`;
// what to cut out of the drawing for a chunk: a roof has its flag, a wall its battlements, a corner turret the low wall beside it
const cutout=([x,y,w,h,kind,layer])=>{const e=kind==='roof'?17:kind==='top'?6:0,side=layer==='back'&&w===20?14:0;return`<rect x="${x-side}" y="${y-e}" width="${w+2*side+(kind==='roof'?2:0)}" height="${h+e}"/>`};
// a started chunk: whole rows of bricks at the bottom, and a row on top that is only half laid
const laid=(st,[x,y,w,h,kind])=>{const m=MAT[st],R=Math.max(3,Math.round(h/5)),H=h/R,full=Math.ceil(R/2)-1,n=Math.max(3,Math.round(w/8)),tower=w!==21&&w!==28;let s='';
 for(let i=0;i<=full;i++){const e=kind==='roof'?w/2*(i+1)/R:0,l=x+e,W=w-2*e,u=W/n,end=i<full?l+W:l+W*(i%2?.5:Math.floor(n/2)/n)+(i%2&&n%2===0?u/2:0);
  for(let a=i%2?l-u/2:l;a<end-.1;a+=u){const f=Math.max(a,l),t=Math.min(a+u,l+W);s+=`<rect x="${f.toFixed(1)}" y="${(y+h-(i+1)*H).toFixed(1)}" width="${(t-f).toFixed(1)}" height="${H.toFixed(1)}" fill="${kind==='roof'?m.r:tower&&(f+t)/2>x+w*.68?m.b:m.a}" stroke="${m.l}" stroke-width=".7"/>`}}
 return s};
const solid=(st,all,id)=>['back','front'].map(l=>{const c=all.filter(p=>p[5]===l&&!p[6]),b=all.filter(p=>p[5]===l&&p[6]).map(p=>laid(st,p)).join('');return b+(c.length?`<clipPath id="${id}${l}">${c.map(cutout).join('')}</clipPath><g clip-path="url(#${id}${l})">${castle(st,l)}</g>`:'')}).join('');
// the pieces that stand, from the ground up. n: how many are built, h: how many after them are half built
const standing=(st,n,h)=>parts(st).slice(0,n+h).map((p,i)=>i<n?p:[...p,1]);
// a castle on its own page: built pieces are solid, started ones half solid, the others see-through with a question mark. Tap one to see its opening
// n: how many are built, h: how many are started. whole: is it finished? on: the piece that is open. grew: the piece that was just worked on
export function inside(st,n,h,whole,on=-1,grew=-1){const P=parts(st),m=MAT[st],up=i=>whole||i<n,some=i=>!up(i)&&i<n+h,mark=p=>`<text x="${p[0]+p[2]/2}" y="${p[1]+p[3]/2+(p[4]==='roof'?8:4)}" font-size="11.5">?</text>`;
 const ghost=P.map((p,i)=>up(i)?'':`<path d="${shape(p)}" fill="#fff" fill-opacity=".16" stroke="${m.l}" stroke-opacity=".45" stroke-width=".7" stroke-dasharray="2.4 1.8"/>${some(i)?'':mark(p)}`).join('');
 const lift=on<0?'':`<g class="lift">${up(on)||some(on)?solid(st,[some(on)?[...P[on],1]:P[on]],'lift'):''}<path d="${shape(P[on])}" fill="${up(on)||some(on)?'none':'#fff3c4'}" fill-opacity=".75" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>${up(on)||some(on)?'':mark(P[on])}</g>`;
 const taps=P.map((p,i)=>`<path class="part${i===grew?' grew':''}" data-p="${i}" d="${shape(p)}" role="button" tabindex="0" aria-label="Piece ${i+1}, ${up(i)?'built':some(i)?'half built':'not found yet'}" aria-pressed="${i===on}"/>`).join('');
 return`<svg viewBox="${st<2?'34 92 192 130':'24 42 212 180'}">${whole?castle(st):`<g opacity=".16">${castle(st)}</g>${solid(st,standing(st,n,h),'built')}`}<g text-anchor="middle" font-weight="600" fill="${m.l}">${ghost}${lift}</g>${taps}</svg>`}
export const picture=st=>`<svg viewBox="${st<2?'34 92 192 130':'24 42 212 180'}" width="100%" height="100%" aria-hidden="true">${castle(st)}</svg>`;

/* ---------- the scene behind the home screen: woods, the newest whole castle, and the next one being built ---------- */
const TREE=[['#2f8f7a','#1f7263'],['#23796f','#175c57'],['#3da287','#2a8270']];
const tree=([x,y,s,c=0])=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2.5 0h5v-9h-5z" fill="#6b3f1c"/><path d="M-13-7L0-29 13-7zM-10.5-20L0-39 10.5-20zM-7.5-31L0-47 7.5-31z" fill="${TREE[c][0]}"/><path d="M0-29L13-7H0zM0-39L10.5-20H0zM0-47L7.5-31H0z" fill="${TREE[c][1]}"/></g>`;
const woods=l=>l.slice().sort((a,b)=>a[1]-b[1]).map(tree).join('');
const FAR=[[232,190,.6,1],[250,186,.55,1],[268,184,.62,2],[288,182,.55,1],[306,183,.6,1],[326,186,.62,2],[345,188,.7,1],[62,190,.6,1],[80,192,.55,2],[100,194,.6,1]],SIDE=[[-60,232,1.1,2],[-28,228,1,0],[4,232,1.1,1],[28,226,.95,0],[392,232,1.1,0],[418,228,1,2],[448,232,1.1,1]];
const NEAR=[[52,222,1,0],[72,226,1.1,2],[95,221,.95,0],[118,228,1.15,1],[340,232,1.1,0],[358,228,1,2]],MID=[[142,222,1,0],[166,227,1.1,2],[190,221,.95,0],[212,227,1.1,0],[236,223,1,2],[258,229,1.15,0],[282,226,1,1],[304,231,1.1,2],[322,226,.95,0]];
const TOP=[134,133,104,98,88,86,76,68]; // the highest point of each drawing
// a building site: only the pieces that stand, with scaffolding and a crane
function site(st,n,h,x,y,k){const S=standing(st,n,h),cut=Math.min(216,...S.map(p=>p[1]+(p[6]?p[3]/2:0))),L=st>4?36:66,R=st>4?224:194,up=Math.min(200,Math.max(TOP[st]+30,cut-20)),m=MAT[st];let s=solid(st,S,'site');
 for(let a=L;a<=R+1;a+=(R-L)/4)s+=`<path d="M${a} 216V${up}" stroke="#7a4a22" stroke-width="2.6"/>`;for(let a=200;a>=up;a-=17)s+=`<path d="M${L-4} ${a}H${R+4}" stroke="#a8713a" stroke-width="2.6"/>`;
 s+=`<path d="M${R+16} 216V${up-34}M${R+22} ${up-34}H${R-52}M${R+16} ${up-24}L${R-10} ${up-34}" stroke="#5a1a24" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${R-46} ${up-34}v16" stroke="#5a1a24" stroke-width="1.6"/><rect x="${R-54}" y="${up-18}" width="16" height="10" fill="${m.a}" stroke="${m.l}"/>`;
 return`<g transform="translate(${x-130*k} ${y-216*k}) scale(${k})">${s}</g>`}
export function scene(w,started){const{own,next,built,half}=w,f=started?1:0;
 if(own<0)return woods([...FAR,...SIDE])+(f>0?site(0,built,half,205,198,.68):'')+woods(f>0?[...NEAR,[142,232,.85,0],[166,235,.72,2],[258,235,.75,0],[282,233,.85,1],[308,232,.95,0]]:[...NEAR,...MID]);
 const k=.86,x=next<0?178:142;return woods([...SIDE,...(next<0?[]:FAR.filter(t=>t[0]>330||t[0]<120))])+(next<0?'':site(next,built,half,292,194,.42))+`<g transform="translate(${x-130*k} ${222-216*k}) scale(${k})">${castle(own)}</g>`+woods([[46,228,.95,0],[250,233,.7,2],[352,232,1,0],...(own<4?[[62,233,.8,2],[336,237,.8,2]]:[])])}
