// Materials, the eight castles, and the scene on the home screen.
import {LIST} from './pieces-data.js';
// a: light side, b: dark side, r: roof, l: lines
export const MAT=[{k:'Wood',a:'#c98a4b',b:'#96602c',r:'#6b3f1c',l:'#4a2a12'},{k:'Brick',a:'#f0805c',b:'#bf5238',r:'#7d2a35',l:'#5a1a24'},{k:'Stone',a:'#d2c8b6',b:'#a59a86',r:'#4d6478',l:'#4a4236'},
 {k:'Iron',a:'#74859c',b:'#4b5a70',r:'#33405a',l:'#1c2433'},{k:'Bronze',a:'#d9875a',b:'#9a4f30',r:'#3f9482',l:'#4f2415'},{k:'Silver',a:'#e9f0f6',b:'#a9b8c9',r:'#6a5fa8',l:'#414e63'},{k:'Gold',a:'#ffd75e',b:'#e09f22',r:'#a8323e',l:'#6b4200'},{k:'Diamond',a:'#c9f6ff',b:'#76cdea',r:'#4b7fe0',l:'#23508c'}];
const STEPS=[0,6,15,30,50,80,115,150]; // floors you need for each castle
const stage=f=>STEPS.filter(x=>x<=f).length-1;
// the castle in the scene behind the home screen, centred on x = 130, standing on y = 216
export function castle(st,layer){const m=MAT[st],G=216,z=st*5/7; // z: how grand the shape is, 0 to 5

 // the wall of each material, inside its own outline. Light from the left
 const n1=v=>+v.toFixed(1);
 const courses=(x,y,w,h,rh,bw)=>{let d='',t='';for(let r=0,yy=y+h;yy>y+1;yy-=rh,r++){const top=Math.max(y,yy-rh);if(top>y+.5)d+=`M${n1(x)} ${n1(top)}h${n1(w)}`;for(let xx=x+(r%2?bw/2:bw),i=0;xx<x+w-1;xx+=bw,i++){d+=`M${n1(xx)} ${n1(top)}V${n1(yy)}`;if((r*5+i*3)%7===2)t+=`<path d="M${n1(xx)} ${n1(top)}h${n1(Math.min(bw,x+w-xx))}V${n1(yy)}H${n1(xx)}z" fill="${(r+i)%2?'#fff':m.l}" opacity=".16"/>`}}return t+`<path d="${d}" stroke="${m.l}" stroke-width=".8" opacity=".38" fill="none"/>`};
 const planks=(x,y,w,h)=>{let d='',g='',c='';for(let xx=x+6;xx<x+w-1;xx+=6)d+=`M${n1(xx)} ${y}v${h}`;for(let xx=x+3,i=0;xx<x+w-1;xx+=6,i++){for(let yy=y+9+(i*7)%11;yy<y+h-6;yy+=17)g+=`M${n1(xx-.8)} ${n1(yy)}v5M${n1(xx+1)} ${n1(yy+3)}v4`;c+=`<circle cx="${n1(xx)}" cy="${n1(y+h-3)}" r=".7"/>`}return`<path d="${d}" stroke="${m.l}" stroke-width="1" opacity=".5"/><path d="${g}" stroke="${m.l}" stroke-width=".7" opacity=".35"/><g fill="${m.l}" opacity=".6">${c}</g>`};
 const plates=(x,y,w,h)=>{let d='',c='';const u=w>40?w/4:w/2;for(let yy=y+h-13;yy>y+3;yy-=13)d+=`M${x} ${n1(yy)}h${w}`;for(let xx=x+u;xx<x+w-1;xx+=u)d+=`M${n1(xx)} ${y}v${h}`;for(let yy=y+h-2.5;yy>y+3;yy-=13)for(let xx=x+2.5;xx<x+w;xx+=u)c+=`<circle cx="${n1(xx)}" cy="${n1(yy)}" r=".9"/><circle cx="${n1(xx+u-5)}" cy="${n1(yy)}" r=".9"/>`;return`<path d="${d}" stroke="${m.l}" stroke-width=".9" opacity=".5"/><g fill="#fff" opacity=".4">${c}</g>`};
 const facets=(x,y,w,h)=>{let d='',f='';const q=w>40?w/4:w/2;for(let yy=y+h,r=0;yy>y+2;yy-=14,r++){const t=Math.max(y,yy-14);for(let xx=x;xx<x+w-1;xx+=q){d+=`M${n1(xx)} ${n1(yy)}L${n1(xx+q/2)} ${n1(t)}L${n1(xx+q)} ${n1(yy)}z`;if((r+Math.round(xx))%2)f+=`M${n1(xx)} ${n1(yy)}L${n1(xx+q/2)} ${n1(t)}V${n1(yy)}z`}}return`<path d="${f}" fill="#fff" opacity=".5"/><path d="${d}" stroke="#fff" stroke-width=".8" fill="none" opacity=".65"/>`};
 const tex=(x,y,w,h)=>[planks,(...a)=>courses(...a,4.6,8),(...a)=>courses(...a,8,12),plates,plates,(...a)=>courses(...a,10,15),(...a)=>courses(...a,10,15),facets][st](x,y,w,h);
 const shine=(x,y,h)=>st>4?`<path d="M${x} ${y}h2.600v${h}h-2.600z" fill="#fff" opacity=".45"/>`:'';
 const wall=(x,y,w,h,dark)=>`<rect x="${n1(x)}" y="${n1(y)}" width="${w}" height="${n1(h)}" fill="${m.a}"/>${dark?`<rect x="${n1(x+w-dark)}" y="${n1(y)}" width="${n1(dark)}" height="${n1(h)}" fill="${m.b}"/>`:''}${tex(x,y,w,h)}${shine(x+2.5,y,h)}`;
 const teeth=(x,w,y)=>{const n=Math.max(3,Math.round(w/14)),u=w/(2*n-1);return Array.from({length:n},(_,i)=>`<rect x="${(x+2*i*u).toFixed(1)}" y="${y-6}" width="${u.toFixed(1)}" height="7" fill="${m.a}"/><path d="M${(x+(2*i+.7)*u).toFixed(1)} ${y-6}h${(u*.3).toFixed(1)}v6.500h-${(u*.3).toFixed(1)}z" fill="${m.b}"/><path d="M${(x+2*i*u).toFixed(1)} ${y-5.4}h${u.toFixed(1)}" stroke="#fff" stroke-width="1.200" opacity=".45"/>`).join('')+`<path d="M${x} ${y+1.5}h${w}" stroke="${m.l}" stroke-width="1.600" opacity=".55"/>`};
 // a roof with tiles, a dark side and an eave
 const roof=(x,w,y)=>{const H=w*1.15,W=w+10,l=x-W/2;let t='';for(let r=1,yy=y-H+7;yy<y-2;yy+=5.5,r++){const half=(yy-y+H)/H*W/2,c=Math.max(1,Math.round(half*2/6)),u=half*2/c;t+=`M${n1(x-half)} ${n1(yy)}`;for(let i=0;i<c;i++)t+=`q${n1(u/2)} 3.200 ${n1(u)} 0`}
  return`<path d="M${l} ${y}L${x} ${n1(y-H)}L${l+W} ${y}z" fill="${m.r}"/><path d="${t}" stroke="${m.l}" stroke-width=".9" fill="none" opacity=".6"/><path d="M${l+2} ${y-1}L${x} ${n1(y-H)}l-1 6L${l+7} ${y-1}z" fill="#fff" opacity=".2"/><path d="M${x} ${n1(y-H)}L${l+W} ${y}H${n1(x+w*.12)}z" fill="#000" opacity=".22"/><path d="M${l} ${y-1.1}h${W}" stroke="${m.l}" stroke-width="2.200"/>`};
 const win=(x,y,w)=>{const r=w/2;return`<path d="M${n1(x-r-1.8)} ${y+14.5}V${n1(y+r)}a${n1(r+1.8)} ${n1(r+1.8)} 0 0 1 ${n1(w+3.6)} 0V${y+14.5}z" fill="${m.a}" stroke="${m.l}" stroke-width=".7"/><path d="M${n1(x-r)} ${y+13}V${n1(y+r)}a${n1(r)} ${n1(r)} 0 0 1 ${n1(w)} 0V${y+13}z" fill="#ffcf66"/><path d="M${x} ${y}V${y+13}M${n1(x-r)} ${y+7}h${n1(w)}" stroke="${m.l}" stroke-width="1.100"/><path d="M${n1(x-r-2.8)} ${y+14.3}h${n1(w+5.6)}" stroke="${m.l}" stroke-width="1.800"/>`};
 const tw=(x,w,h,flag)=>{const l=x-w/2,y=G-h,H=w*1.15;let c='';for(let i=0;i<Math.round(w/5);i++){const u=w/Math.round(w/5);c+=`M${n1(l+i*u+u*.2)} ${y+4.5}v-2a${n1(u*.3)} ${n1(u*.3)} 0 0 1 ${n1(u*.6)} 0v2z`}
  return wall(l,y,w,h,w*.32)+`<path d="M${l} ${y}h${w}v5h-${w}z" fill="${m.b}"/><path d="${c}" fill="${m.l}" opacity=".7"/><path d="M${l} ${G-4}h${w}v4h-${w}z" fill="${m.l}" opacity=".4"/>`+win(x,y+9,w*.26)
  +(w===34&&G-y>95?`<path d="M${x-6} ${y+30}h12v17l-6-4-6 4z" fill="#8b2b42"/><path d="M${x} ${y+30}h6v17l-6-4z" fill="#000" opacity=".18"/><path d="M${x-7.500} ${y+30}h15" stroke="#ffce4a" stroke-width="1.800" stroke-linecap="round"/><circle cx="${x}" cy="${y+35.500}" r="1.900" fill="#ffce4a"/><path d="M${x-2.800} ${y+41.500}q2-1.500 2-4h1.600q0 2.500 2 4z" fill="#ffce4a"/>`:'')
  +(flag?`<path d="M${x} ${n1(y-H+1)}v-17" stroke="${m.l}" stroke-width="1.700"/>`:'')+roof(x,w,y)+(flag?`<path d="M${x+.8} ${n1(y-H-16)}q4.500-1.500 8.500.7t8.500-.2l-3.200 4.200 3.200 4.800q-4.500 1.700-8.500-.2t-8.500 0z" fill="#ff5b3e"/><path d="M${x+.8} ${n1(y-H-9.500)}q4.500-1.500 8.500 0t7 .2l1.500 2.600q-4.500 1.700-8.500-.2t-8.500 0z" fill="#c93f2b"/><circle cx="${x}" cy="${n1(y-H-16.500)}" r="1.600" fill="#ffce4a"/>`:'')};
 const wh=30+z*3,s=[],back=[];if(st>4)back.push(tw(46,20,46+z*2),tw(214,20,46+z*2),wall(46,G-28,168,28,0)+`<rect x="46" y="${G-28}" width="168" height="28" fill="${m.b}" opacity=".7"/>`);if(st>1)back.push(tw(130,34,78+z*7,1));
 s.push(wall(82,G-wh,96,wh,0),teeth(96,68,G-wh),tw(82,26,56+z*6,1),tw(178,26,56+z*6,1),[106,154].map(x=>`<path d="M${x-1.3} ${G-wh+9}h2.600v9h-2.600z" fill="${m.l}"/>`).join('')+`<path d="M115 ${G}v-14a15 15 0 0130 0v14z" fill="${m.b}" stroke="${m.l}" stroke-width=".8"/><path d="M119.400 ${G-24.600}l-2-2.200M124.500 ${G-28}l-1-1.400M135.500 ${G-28}l1-1.400M140.600 ${G-24.600}l2-2.200M115 ${G-13}h3M142 ${G-13}h3M115 ${G-6}h3M142 ${G-6}h3" stroke="${m.l}" stroke-width=".8"/><path d="M118 ${G}v-14a12 12 0 0124 0v14z" fill="#2a1712"/><path d="M122 ${G-22}v10M126 ${G-25}v15M130 ${G-26}v17M134 ${G-25}v15M138 ${G-22}v10M118.500 ${G-15.500}h23M120.500 ${G-20.500}h19" stroke="#8d8f96" stroke-width="1.100"/><path d="M121.200 ${G-12.200}h1.600l-.8 2.600zM125.200 ${G-10.200}h1.600l-.8 2.600zM129.200 ${G-9.200}h1.600l-.8 2.600zM133.200 ${G-10.200}h1.600l-.8 2.600zM137.200 ${G-12.200}h1.600l-.8 2.600z" fill="#8d8f96"/>`);
 if(layer)return(layer==='back'?back:s).join('');s.unshift(...back);
 if(st===7)s.push([[70,120],[190,112],[130,84],[108,168],[226,150]].map(([x,y])=>`<path d="M${x} ${y-8}l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff"/>`).join(''));
 return s.join('')}

/* ---------- the eight castles, one after the other ---------- */
const NEED=[100,150,200,250,350,500,700,900]; // the points each castle took before the pieces, for old saves
const sum=n=>NEED.slice(0,n).reduce((a,b)=>a+b,0);
// how many castles stood with these points
export const fromPoints=cp=>{let k=0;while(k<8&&cp>=sum(k+1))k++;return k};
// where the player stands. n: castles finished, up: the built pieces of the next one (S.up), gc: the good climbs (S.gc). own: the newest whole castle, -1 for none. next: the one being built, -1 when all stand. built, half: its blocks that stand and those with a climb
export const where=(n,up=[],gc={})=>{const k=Math.min(n,7),l=LIST[k].map(([,s])=>s.replaceAll(' ','')||'-'),b=[...l.keys()];return{own:n-1,next:n<8?n:-1,k,built:b.filter(i=>up.includes(l[i])),half:b.filter(i=>!up.includes(l[i])&&gc[l[i]]?.some(n=>n))}};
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
// half: a started chunk, cut to a full row at the bottom and half a row on top
const cutout=([x,y,w,h,kind,layer,half])=>{if(half){const t=h/3;return`<path d="M${x} ${y+h}v${-2*t}h${w/2}v${t}h${w/2}v${t}z"/>`}const e=kind==='roof'?17:kind==='top'?6:0,side=layer==='back'&&w===20?14:0;return`<rect x="${x-side}" y="${y-e}" width="${w+2*side+(kind==='roof'?2:0)}" height="${h+e}"/>`};
const solid=(st,chunks,id)=>['back','front'].map(l=>{const c=chunks.filter(p=>p[5]===l);return c.length?`<clipPath id="${id}${l}">${c.map(cutout).join('')}</clipPath><g clip-path="url(#${id}${l})">${castle(st,l)}</g>`:''}).join('');
// scaffolding: only where a block that stands or is started has nothing below it. The rest shows nothing
const over=(p,q)=>Math.abs(q[1]+q[3]-p[1])<.1&&q[0]<p[0]+p[2]&&q[0]+q[2]>p[0],carries=(P,i,on)=>P.some((q,j)=>over(P[i],q)&&(on.has(j)||carries(P,j,on)));
const poles=([x,y,w,h])=>{const D='#7a4a22',L='#c88a45',l=x+1.6,r=x+w-1.6,c=x+w/2,g=y+h;let d=`M${c-3} ${g}V${y+2}M${c+3} ${g}V${y+2}`;for(let a=y+5;a<g-1;a+=4)d+=`M${c-3} ${a}h6`;
 // a ladder in a tower, a brace in a wall or the gate
 return`<g fill="none">${w===21||w===28?`<path d="M${l} ${g}L${r} ${y+2}" stroke="${L}" stroke-width="1.6"/>`:`<path d="${d}" stroke="${D}" stroke-width="1.1"/>`}<path d="M${l} ${g}V${y}M${r} ${g}V${y}" stroke="${D}" stroke-width="2.2"/><path d="M${x} ${y+1.3}H${x+w}" stroke="${L}" stroke-width="2.6"/></g>`};
const scaffold=(st,built,half)=>{const P=parts(st),on=new Set([...built,...half]);return P.map((p,i)=>!built.includes(i)&&carries(P,i,on)?poles(p):'').join('')};
const standing=(st,built,half)=>{const P=parts(st);return[...built.map(i=>P[i]),...half.map(i=>[...P[i],1])]};
// a castle on its own page: built blocks are solid, started ones half solid, and the rest is a faint shadow. label: what a screen reader says for each block
// whole: is it finished? on: the block that is selected. grew: the blocks that were just worked on
export function inside(st,built,half,whole,on=-1,grew=[],label=[]){const P=parts(st),up=i=>whole||built.includes(i),some=i=>!up(i)&&half.includes(i);
 const lift=on<0?'':`<g class="lift">${up(on)||some(on)?solid(st,[some(on)?[...P[on],1]:P[on]],'lift'):''}<path d="${shape(P[on])}" fill="${up(on)||some(on)?'none':'#ffce4a'}" fill-opacity=".75" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></g>`;
 const taps=P.map((p,i)=>`<path class="part${grew.includes(i)?' grew':''}" data-p="${i}" d="${shape(p)}" role="button" tabindex="0" aria-label="${label[i]||''}"/>`).join('');
 return`<svg viewBox="${st<2?'34 92 192 130':'24 42 212 180'}">${whole?castle(st):`<g opacity=".2">${castle(st)}</g>${scaffold(st,built,half)}${solid(st,standing(st,built,half),'built')}`}${lift}${taps}</svg>`}
export const picture=st=>`<svg viewBox="${st<2?'34 92 192 130':'24 42 212 180'}" width="100%" height="100%" aria-hidden="true">${castle(st)}</svg>`;

/* ---------- the scene behind the home screen: woods, the newest whole castle, and the next one being built ---------- */
const TREE=[['#2f8f7a','#1f7263'],['#23796f','#175c57'],['#3da287','#2a8270']];
const tree=([x,y,s,c=0])=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2.5 0h5v-9h-5z" fill="#6b3f1c"/><path d="M-13-7L0-29 13-7zM-10.5-20L0-39 10.5-20zM-7.5-31L0-47 7.5-31z" fill="${TREE[c][0]}"/><path d="M0-29L13-7H0zM0-39L10.5-20H0zM0-47L7.5-31H0z" fill="${TREE[c][1]}"/></g>`;
const woods=l=>l.slice().sort((a,b)=>a[1]-b[1]).map(tree).join('');
const FAR=[[232,190,.6,1],[250,186,.55,1],[268,184,.62,2],[288,182,.55,1],[306,183,.6,1],[326,186,.62,2],[345,188,.7,1],[62,190,.6,1],[80,192,.55,2],[100,194,.6,1]],SIDE=[[-60,232,1.1,2],[-28,228,1,0],[4,232,1.1,1],[28,226,.95,0],[392,232,1.1,0],[418,228,1,2],[448,232,1.1,1]];
const NEAR=[[52,222,1,0],[72,226,1.1,2],[95,221,.95,0],[118,228,1.15,1],[340,232,1.1,0],[358,228,1,2]],MID=[[142,222,1,0],[166,227,1.1,2],[190,221,.95,0],[212,227,1.1,0],[236,223,1,2],[258,229,1.15,0],[282,226,1,1],[304,231,1.1,2],[322,226,.95,0]];
const TOP=[134,133,104,98,88,86,76,68]; // the highest point of each drawing
// a building site: the pieces that stand, scaffolding where they need it, and a crane
function site(st,built,half,x,y,k){const S=standing(st,built,half),cut=Math.min(216,...S.map(p=>p[1]+(p[6]?p[3]/3:0))),R=st>4?224:194,up=Math.min(200,Math.max(TOP[st]+30,cut-20)),m=MAT[st];let s=scaffold(st,built,half)+solid(st,S,'site');
 s+=`<path d="M${R+16} 216V${up-34}M${R+22} ${up-34}H${R-52}M${R+16} ${up-24}L${R-10} ${up-34}" stroke="#5a1a24" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${R-46} ${up-34}v16" stroke="#5a1a24" stroke-width="1.6"/><rect x="${R-54}" y="${up-18}" width="16" height="10" fill="${m.a}" stroke="${m.l}"/>`;
 return`<g transform="translate(${x-130*k} ${y-216*k}) scale(${k})">${s}</g>`}
// the road from the gate down to your piece. x: the middle of the gate
export const road=w=>{const first=w.own<0&&w.built.length+w.half.length,x=w.next<0?178:142,d=x-142; // the first castle stands further back, so its road comes over the hill
 const way=(e,f)=>`<path fill="${f}" d="${first?`M${198-e} 199C${199-e} 222 ${204-e} 238 ${212-e} 252C${224-e} 270`:`M${x-8-e} 213C${x-6-e} ${236+e} ${188+d*.3-e} ${234+e} ${206-e} ${248+e}C${226-e} ${262+e}`} ${226-e} 284 ${218-e} 312H${342+e}C${336+e} 284 ${300+e} ${266-e} ${268+e} ${250-e}C${first?`${238+e} ${236-e} ${213+e} ${228-e} ${212+e} 199`:`${232+d*.2+e} ${234-e} ${x+16+e} ${236-e} ${x+10+e} 213`}z"/>`;
 return way(3,'#b3ad7c')+way(0,'#d9d2a0')+`<g fill="#b3ad7c">${[...(first?[]:[[150+d,229,3],[178+d*.6,236,4],[205+d*.3,240,4]]),[226,251,5],[240,266,5],[232,282,6],[322,290,6]].map(([a,b,r])=>`<ellipse cx="${a}" cy="${b}" rx="${r}" ry="${r*.36}"/>`).join('')}</g>`};
export function scene(w,started){const{own,next,built,half}=w,f=started?1:0;
 if(own<0)return woods([...FAR,...SIDE])+(f>0?site(0,built,half,205,198,.68):'')+woods(f>0?[...NEAR,[142,232,.85,0],[166,235,.72,2],[258,235,.75,0],[282,233,.85,1],[308,232,.95,0]]:[...NEAR,...MID]);
 const k=.86,x=next<0?178:142;return woods([...SIDE,...(next<0?[]:FAR.filter(t=>t[0]>330||t[0]<120))])+(next<0?'':site(next,built,half,292,194,.42))+`<g transform="translate(${x-130*k} ${222-216*k}) scale(${k})">${castle(own)}</g>`+woods([[46,228,.95,0],[250,233,.7,2],[352,232,1,0],...(own<4?[[62,233,.8,2],[336,237,.8,2]]:[])])}
