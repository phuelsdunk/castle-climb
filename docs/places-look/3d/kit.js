// Pen and watercolour: every drawing is made of these parts. One place is a line of words in places.txt: part@x,y*size~turn#colour.colour/option
// x and y are in a cell of 300 by 270, the ground is at 222. Runs in the browser; render.cjs takes the pictures.
const INK='#3b2a1b',G=222;
const C={r:'#a8503a',b:'#54708a',g:'#6f8450',y:'#cf9d35',o:'#c67a48',w:'#f2e9d4',k:'#493a2d',s:'#b3a790',d:'#7d7263',p:'#85678f',t:'#6a9795',n:'#94683f',i:'#d49a90',l:'#a9bd7a',a:'#a3c0c0',c:'#dfc892',m:'#8b3b2b',e:'#d9d3c6',q:'#5b442f',v:'#3f5a45'};
let id=0,rnd,MODE='colour';
const seed=s=>{let a=[...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);rnd=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const col=c=>C[c]||c,f1=n=>+n.toFixed(1);
// the shape: wash, light from the left, shade and hatching on the right, ink line
function P(d,c='w',o={}){
 const n=(d.match(/-?\d*\.?\d+/g)||[]).map(Number);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i+1<n.length;i+=2){x0=Math.min(x0,n[i]);x1=Math.max(x1,n[i]);y0=Math.min(y0,n[i+1]);y1=Math.max(y1,n[i+1])}
 const w=x1-x0,h=y1-y0,pale=MODE==='sketch',k='c'+id++;let s=`<path d="${d}" fill="${pale?'#faf6ea':col(c)}"/>`;
 if(!o.flat&&w>5&&h>5){let g='';const sx=x0+w*(o.sh??.66);
  if(!pale){g+=`<path d="M${f1(x0-3)} ${f1(y0-3)} L${f1(x0+w*.42)} ${f1(y0-3)} Q${f1(x0+w*.2)} ${f1(y0+h*.3)} ${f1(x0+w*.34)} ${f1(y0+h*.55)} Q${f1(x0+w*.1)} ${f1(y0+h*.7)} ${f1(x0-3)} ${f1(y0+h*.62)}Z" fill="#fff6dd" opacity=".26"/>`;
   if(w>26)g+=`<path d="M${f1(x0+w*.4)} ${f1(y1+2)} Q${f1(x0+w*.45)} ${f1(y0+h*.6)} ${f1(x0+w*.62)} ${f1(y0+h*.64)} L${f1(x1+2)} ${f1(y0+h*.5)} L${f1(x1+2)} ${f1(y1+2)}Z" fill="#6b4a2e" opacity=".1"/>`;
   g+=`<path d="M${f1(sx)} ${f1(y0-3)} Q${f1(sx+w*.06)} ${f1(y0+h*.5)} ${f1(sx-w*.03)} ${f1(y1+3)} L${f1(x1+3)} ${f1(y1+3)} L${f1(x1+3)} ${f1(y0-3)}Z" fill="#4a3322" opacity=".2"/>`}
  if(w>11&&h>9&&!o.nohatch){let l='';for(let y=y0-4;y<y1+(x1-sx);y+=4.6)l+=`M${f1(sx+rnd()*2)} ${f1(y+rnd())} L${f1(x1+2)} ${f1(y-(x1-sx)*.8)} `;g+=`<path d="${l}" stroke="${INK}" stroke-width=".7" opacity="${pale?.6:.4}" fill="none"/>`}
  if(o.tex)g+=tex(o.tex,x0,y0,w,h);
  s+=`<clipPath id="${k}"><path d="${d}"/></clipPath><g clip-path="url(#${k})">${g}</g>`}
 return s+(o.n?'':`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${o.w||1.7}" stroke-linejoin="round" stroke-linecap="round"/>`)}
const L=(d,w=1.4,c=INK,o=1)=>`<path d="${d}" fill="none" stroke="${MODE==='sketch'?INK:col(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
// a thick line with an ink edge: ropes, necks, tails, poles
const K=(d,w,c)=>L(d,w+3)+`<path d="${d}" fill="none" stroke="${MODE==='sketch'?'#faf6ea':col(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function tex(t,x,y,w,h){let d='';
 if(t==='tile')for(let j=y+5,r=0;j<y+h+6;j+=7,r++)for(let i=x-6+(r%2)*4;i<x+w;i+=8)d+=`M${f1(i)} ${f1(j)} q4 5 8 0 `;
 if(t==='brick')for(let j=0;j<w*h/420+2;j++){const a=x+rnd()*w*.9,b=y+rnd()*h;d+=`M${f1(a)} ${f1(b)} h9 v5 h-9 `}
 if(t==='plank')for(let i=x+5;i<x+w;i+=6)d+=`M${f1(i)} ${y} V${y+h} `;
 if(t==='log')for(let j=y+6;j<y+h;j+=6)d+=`M${x} ${f1(j)} H${x+w} `;
 if(t==='straw')for(let j=0;j<w*h/60;j++){const a=x+rnd()*w,b=y+rnd()*h;d+=`M${f1(a)} ${f1(b)} l${f1(rnd()*3-1.5)} 7 `}
 if(t==='fur')for(let j=0;j<w*h/90;j++){const a=x+rnd()*w,b=y+rnd()*h;d+=`M${f1(a)} ${f1(b)} l4 2 `}
 if(t==='wave')for(let j=0;j<w*h/260;j++){const a=x+rnd()*w*.9,b=y+rnd()*h;d+=`M${f1(a)} ${f1(b)} q3 -3 6 0 q3 3 6 0 `}
 if(t==='dot')for(let j=0;j<w*h/60;j++){const a=x+rnd()*w,b=y+rnd()*h;d+=`M${f1(a)} ${f1(b)} h.6 `}
 return `<path d="${d}" stroke="${INK}" stroke-width="${t==='dot'?1.8:.9}" fill="none" opacity=".5" stroke-linecap="round"/>`}
const E=(x,y,a,b=a,c,o)=>P(`M${f1(x-a)} ${y} C${f1(x-a)} ${f1(y-b*.55)} ${f1(x-a*.55)} ${f1(y-b)} ${x} ${f1(y-b)} C${f1(x+a*.55)} ${f1(y-b)} ${f1(x+a)} ${f1(y-b*.55)} ${f1(x+a)} ${y} C${f1(x+a)} ${f1(y+b*.55)} ${f1(x+a*.55)} ${f1(y+b)} ${x} ${f1(y+b)} C${f1(x-a*.55)} ${f1(y+b)} ${f1(x-a)} ${f1(y+b*.55)} ${f1(x-a)} ${y}Z`,c,o);
const R=(x,y,w,h,c,o)=>P(`M${f1(x)} ${f1(y)} L${f1(x+w)} ${f1(y)} L${f1(x+w)} ${f1(y+h)} L${f1(x)} ${f1(y+h)}Z`,c,o);
const V=(pts,c,o)=>P('M'+pts.trim().split(/\s+/).map(p=>p.replace(',',' ')).join(' L')+'Z',c,o);
const g=(t,s)=>`<g transform="${t}">${s}</g>`,rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const eye=(x,y,r=1.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`;
const ball=(x,y,r=3)=>E(x,y,r,r,'y',{nohatch:1});
const win=(x,y,w=9,h=15,c='y')=>P(`M${x-w/2} ${y} L${x-w/2} ${y-h*.6} Q${x-w/2} ${y-h} ${x} ${y-h} Q${x+w/2} ${y-h} ${x+w/2} ${y-h*.6} L${x+w/2} ${y}Z`,c,{nohatch:1,w:1.5})+L(`M${x} ${y} V${y-h} M${x-w/2} ${y-h*.45} H${x+w/2}`,.9);
const sq=(x,y,w=11,h=12,c='y')=>R(x-w/2,y-h,w,h,c,{nohatch:1,w:1.4})+L(`M${x} ${y} V${y-h} M${x-w/2} ${y-h/2} H${x+w/2}`,.9);
const arch=(x,y,w,h,c='k')=>P(`M${x-w/2} ${y} L${x-w/2} ${y-h+w/2} Q${x-w/2} ${y-h} ${x} ${y-h} Q${x+w/2} ${y-h} ${x+w/2} ${y-h+w/2} L${x+w/2} ${y}Z`,c,{flat:c==='k'});
const door=(x,y,w=16,h=25,c='n')=>P(`M${x-w/2} ${y} L${x-w/2} ${y-h+w/2} Q${x-w/2} ${y-h} ${x} ${y-h} Q${x+w/2} ${y-h} ${x+w/2} ${y-h+w/2} L${x+w/2} ${y}Z`,c,{tex:'plank',nohatch:1})+eye(x+w*.25,y-h*.4);
const grid=(x,y,w=18,h=27)=>arch(x,y,w,h)+L(rep(3,i=>`M${x-w/4+i*w/4} ${y} V${y-h+4} `)+`M${x-w/2} ${y-h*.35} H${x+w/2} M${x-w/2} ${y-h*.62} H${x+w/2}`,1.4,'s');
const flag=(x,y,h=16,c='r')=>L(`M${x} ${y} V${y-h}`,1.6)+P(`M${x} ${y-h} Q${x+7} ${y-h-4} ${x+12} ${y-h+1} Q${x+16} ${y-h+3} ${x+21} ${y-h} L${x+16} ${y-h+6} L${x+19} ${y-h+11} Q${x+12} ${y-h+12} ${x+8} ${y-h+9} Q${x+4} ${y-h+7} ${x} ${y-h+10}Z`,c,{nohatch:1,w:1.4});
function roof(x,y,w,k,c){
 if(k==='cone')return P(`M${x-w*.66} ${y+2} Q${x} ${y+w*.28} ${x+w*.66} ${y+2} Q${x+w*.16} ${y-w*.8} ${x} ${y-w*1.65} Q${x-w*.16} ${y-w*.8} ${x-w*.66} ${y+2}Z`,c,{tex:'tile'})+ball(x,y-w*1.65-3);
 if(k==='spire')return V(`${x-w*.6},${y} ${x},${y-w*2.6} ${x+w*.6},${y}`,c,{tex:'tile'})+ball(x,y-w*2.6-3);
 if(k==='dome')return P(`M${x-w*.54} ${y} C${x-w*.58} ${y-w*.75} ${x+w*.58} ${y-w*.75} ${x+w*.54} ${y}Z`,c)+L(`M${x} ${y-w*.56} V${y-w*.72}`,1.6)+ball(x,y-w*.78);
 if(k==='onion')return P(`M${x-w*.4} ${y} C${x-w*.95} ${y-w*.55} ${x-w*.35} ${y-w*.95} ${x} ${y-w*1.5} C${x+w*.35} ${y-w*.95} ${x+w*.95} ${y-w*.55} ${x+w*.4} ${y}Z`,c)+L(`M${x-w*.2} ${y} C${x-w*.45} ${y-w*.55} ${x-w*.2} ${y-w*.9} ${x} ${y-w*1.5} M${x+w*.15} ${y} C${x+w*.3} ${y-w*.55} ${x+w*.1} ${y-w*.9} ${x} ${y-w*1.5}`,.9)+ball(x,y-w*1.5-2);
 if(k==='cap')return V(`${x-w*.68},${y} ${x},${y-w*.8} ${x+w*.68},${y}`,c,{tex:'tile'});
 if(k==='cren'||k==='broken'){const a=w*.64,h=w*.34;let d=`M${x-a} ${y+4} Q${x} ${y+w*.24} ${x+a} ${y+4} L${x+a} ${y-h} `;const n=5;for(let i=0;i<n;i++){const u=x+a-i*2*a/n,v=u-2*a/n;d+=i%2?`L${f1(u)} ${f1(y-h*.45)} L${f1(v)} ${f1(y-h*.45)} `:`L${f1(u)} ${f1(y-h-(k==='broken'&&i>2?-h*.5:0))} L${f1(v)} ${f1(y-h-(k==='broken'&&i>1?-h*.6:0))} `}return P(d+'Z',c)}
 return ''}
function tow(x,y,w,h,k='cone',c='b',wl='w',o={}){
 return P(`M${x-w/2} ${y-h} L${x-w/2} ${y} Q${x} ${y+w*.14} ${x+w/2} ${y} L${x+w/2} ${y-h}Z`,wl,{tex:o.tex||'brick'})+(o.nowin?'':win(x-w*.06,y-h*.55,w*.26,w*.5,o.lit?'y':'k')+(h>w*2.6?win(x-w*.06,y-h*.18,w*.24,w*.42,'k'):''))+roof(x,y-h,w,k,k==='cren'||k==='broken'?wl:c)}
// a house seen from the corner
function hs(x,y,w,h,r,c='r',wl='w',o={}){const d=o.d??w*.62,e=d*.26,tx=o.thatch?'straw':o.roof||'tile';
 return V(`${x+w/2},${y} ${x+w/2+d},${y-e} ${x+w/2+d},${y-e-h} ${x+w/2},${y-h}`,wl,{sh:.05,tex:o.tex})+V(`${x-w/2},${y} ${x-w/2},${y-h} ${x},${y-h-r} ${x+w/2},${y-h} ${x+w/2},${y}`,wl,{tex:o.tex,sh:.8})
 +(o.beam?L(`M${x-w/2} ${y-h} H${x+w/2} M${x-w/2} ${y-h*.52} H${x+w/2} M${x} ${y-h} V${y-h-r} M${x-w*.18} ${y-h*.52} V${y-h} M${x+w*.18} ${y-h*.52} V${y-h} M${x-w/2} ${y-h*.52} L${x-w*.18} ${y-h} M${x+w/2} ${y-h*.52} L${x+w*.18} ${y-h} M${x-w*.24} ${y-h-r*.5} H${x+w*.24}`,2.4,'q'):'')
 +V(`${x},${y-h-r} ${x+d},${y-h-r-e} ${x+w/2+d+5},${y-h-e+5} ${x+w/2+5},${y-h+5}`,c,{tex:tx,sh:.75})+L(`M${x-w/2-5} ${y-h+5} L${x} ${y-h-r} L${x+w/2+5} ${y-h+5}`,3.4,'q')
 +(o.nodoor?'':door(x-(o.dx||0),y,w*.24,h*.62))+(o.nowin?'':sq(x-w*.3,y-h*.2,w*.15,w*.17)+sq(x+w*.3,y-h*.2,w*.15,w*.17)+(r>18?sq(x,y-h-r*.18,w*.14,w*.15):'')+sq(x+w/2+d*.5,y-e*.5-h*.3,w*.15,w*.18))}
// a long house seen from the front
function lh(x,y,w,h,r,c='r',wl='w',o={}){return R(x-w/2,y-h,w,h,wl,{tex:o.tex})+V(`${x-w/2-6},${y-h+3} ${x-w/2+r*.5},${y-h-r} ${x+w/2-r*.5},${y-h-r} ${x+w/2+6},${y-h+3}`,c,{tex:o.thatch?'straw':'tile',sh:.74})+(o.nodoor?'':door(x,y,Math.min(18,w*.2),h*.72))+(o.nowin?'':rep(Math.floor(w/34),i=>{const a=x-w/2+17+i*(w-34)/Math.max(1,Math.floor(w/34)-1);return Math.abs(a-x)<14?'':sq(a,y-h*.3,10,12)}))}
const wall=(x,y,w,h,c='w')=>{let d=`M${x} ${y} L${x} ${y-h} `;const n=Math.max(3,Math.round(w/9)|1);for(let i=0;i<n;i++)d+=i%2?`L${f1(x+i*w/n)} ${y-h} L${f1(x+(i+1)*w/n)} ${y-h} `:`L${f1(x+i*w/n)} ${y-h-6} L${f1(x+(i+1)*w/n)} ${y-h-6} `;return P(d+`L${x+w} ${y}Z`,c,{tex:'brick'})};
const smoke=(x,y)=>E(x,y,4,3.4,'w',{nohatch:1,w:1.2})+E(x+4,y-10,6,5,'w',{nohatch:1,w:1.2})+E(x+1,y-22,8,6.5,'w',{nohatch:1,w:1.2});
const chim=(x,y,h=18)=>R(x-4,y-h,8,h,'r',{nohatch:1})+smoke(x,y-h-7);
const leg=(x,y,h,c,w=6)=>P(`M${x-w/2} ${y-h} L${x-w*.36} ${y} L${x+w*.5} ${y} L${x+w/2} ${y-h}Z`,c,{nohatch:1});
const fan=(n,a0,a1,f)=>rep(n,i=>f((a0+(a1-a0)*i/(n-1))*Math.PI/180,i));
// four legs: body, neck and head by kind
function beast(c,o={}){const h=o.h||26,b=o.b||24,t=o.neck||18,H=-h-14;return leg(-b*.62,0,h,c)+leg(b*.72,0,h,c)
 +(o.tail==='bush'?P(`M${-b} ${H} C${-b-26} ${H-14} ${-b-34} ${H+12} ${-b-22} ${H+20} C${-b-12} ${H+18} ${-b-8} ${H+10} ${-b+2} ${H+8}Z`,c):o.tail==='none'?'':K(`M${-b} ${H} C${-b-14} ${H-4} ${-b-12} ${H+18} ${-b-16} ${H+22}`,o.tw||3,o.mane||c))
 +P(`M${-b} ${H-6} C${-b*.4} ${H-14} ${b*.5} ${H-10} ${b} ${H-8} L${b+8} ${H-t} L${b+22} ${H-t+6} L${b+10} ${H+6} C${b+4} ${H+16} ${b*.5} ${H+14} 0 ${H+15} C${-b*.6} ${H+16} ${-b-8} ${H+12} ${-b} ${H-6}Z`,c,{tex:o.tex})
 +leg(-b*.85,1,h,c)+leg(b*.5,1,h,c)
 +(o.mane&&o.mane!=='lion'?P(`M${b-4} ${H-7} L${b+6} ${H-t-6} L${b+13} ${H-t-8} L${b+10} ${H-t+6} L${b+3} ${H-2}Z`,o.mane,{nohatch:1}):'')
 +(o.mane==='lion'?E(b+14,H-t+2,17,18,'n',{tex:'straw'}):'')
 +P(`M${b+4} ${H-t+2} C${b+4} ${H-t-9} ${b+18} ${H-t-10} ${b+22} ${H-t-5} L${b+(o.snout||34)} ${H-t+3} Q${b+(o.snout||34)+2} ${H-t+9} ${b+(o.snout||34)-5} ${H-t+9} L${b+14} ${H-t+9} Z`,c,{nohatch:1})
 +(o.ears==='round'?E(b+10,H-t-8,4,4,c,{flat:1}):V(`${b+7},${H-t-5} ${b+9},${H-t-17} ${b+15},${H-t-7}`,c,{flat:1}))+eye(b+19,H-t)+eye(b+(o.snout||34)-1,H-t+4,1.7)
 +(o.horn?L(`M${b+10} ${H-t-8} C${b+2} ${H-t-20} ${b+2} ${H-t-30} ${b+8} ${H-t-40} M${b+4} ${H-t-20} L${b-7} ${H-t-28} M${b+3} ${H-t-28} L${b-4} ${H-t-38} M${b+14} ${H-t-8} C${b+22} ${H-t-18} ${b+24} ${H-t-28} ${b+20} ${H-t-40} M${b+21} ${H-t-20} L${b+32} ${H-t-28} M${b+23} ${H-t-28} L${b+31} ${H-t-38}`,3,'q'):'')
 +(o.stripe?L(rep(5,i=>`M${-b+6+i*9} ${H-9} q3 8 -1 14 `)+`M${b+6} ${H-t-2} q5 2 6 6`,2.4):'')+(o.extra||'')}
// birds, looking left
function bird(c,o={}){const n=o.neck||0;return (o.legs?L(`M-3 0 V-${o.legs} M5 0 V-${o.legs} M-7 0 H-1 M1 0 H8`,2,'o'):'')+g(`translate(0 ${-(o.legs||0)})`,
 (n?K(`M-15 -16 C-30 -24 -8 -${24+n*.6} -19 -${24+n}`,8,c):'')+P(`M-20 -14 C-16 2 14 4 20 -8 L${34+(o.tail||0)} -${20-(o.tail||0)*.3} C18 -24 6 -26 -6 -25 C-14 -26 -20 -24 -20 -14Z`,c)+P('M-4 -18 C6 -24 18 -20 26 -14 C16 -6 4 -6 -4 -18Z',o.wing||c)
 +g(`translate(-18 ${-26-n})`,(o.beak==='hook'?V('-8,-4 -20,2 -15,7 -7,4','y',{flat:1}):o.beak==='pouch'?P('M-7 -2 L-40 4 Q-22 22 -6 6Z','o',{flat:1}):V('-7,-3 -20,2 -7,5','o',{flat:1}))+E(0,0,9,8.5,o.head||c,{nohatch:1})+eye(-3,-1.5)+(o.crest?L('M4 -8 L9 -18 M1 -9 L2 -20 M6 -5 L15 -12',1.8):'')))}
const king=(x,y,c)=>P(`M${x-13} ${y} L${x-13} ${y-5} L${x-8} ${y-9} L${x-5} ${y-26} L${x-9} ${y-36} L${x+9} ${y-36} L${x+5} ${y-26} L${x+8} ${y-9} L${x+13} ${y-5} L${x+13} ${y}Z`,c)+L(`M${x} ${y-36} V${y-48} M${x-5} ${y-43} H${x+5}`,2.4);
const PIECE={pawn:'M-15 0 L-15 -6 L-9 -11 L-5 -26 L-9 -30 L-5 -33 C-15 -40 -9 -54 0 -54 C9 -54 15 -40 5 -33 L9 -30 L5 -26 L9 -11 L15 -6 L15 0Z',
 rook:'M-17 0 L-17 -7 L-11 -12 L-9 -38 L-15 -44 L-15 -58 L-8 -58 L-8 -52 L-4 -52 L-4 -58 L4 -58 L4 -52 L8 -52 L8 -58 L15 -58 L15 -44 L9 -38 L11 -12 L17 -7 L17 0Z',
 bishop:'M-16 0 L-16 -6 L-9 -11 L-5 -34 L-10 -38 L-5 -41 C-14 -52 -4 -62 0 -70 C4 -62 14 -52 5 -41 L10 -38 L5 -34 L9 -11 L16 -6 L16 0Z',
 knight:'M-17 0 L-17 -7 L-12 -11 C-12 -26 2 -28 -2 -36 L-14 -30 L-21 -36 C-18 -48 -10 -52 -6 -60 L-3 -68 L3 -60 C18 -54 18 -30 12 -11 L17 -7 L17 0Z',
 queen:'M-17 0 L-17 -6 L-10 -12 L-6 -38 L-11 -42 L-17 -62 L-8 -52 L-5 -67 L0 -54 L5 -67 L8 -52 L17 -62 L11 -42 L6 -38 L10 -12 L17 -6 L17 0Z',
 king:'M-17 0 L-17 -6 L-10 -12 L-6 -38 L-11 -42 L-15 -58 L-3 -60 L-3 -66 L-8 -66 L-8 -71 L-3 -71 L-3 -77 L3 -77 L3 -71 L8 -71 L8 -66 L3 -66 L3 -60 L15 -58 L11 -42 L6 -38 L10 -12 L17 -6 L17 0Z'};
const piece=(k,c='w')=>P(PIECE[k],c)+L('M-10 -11 H10',1.1)+(k==='knight'?eye(-7,-47,2)+L('M4 -58 C12 -48 10 -30 4 -14',1):'');
// a fighter with helmet and sword, looking right
const man=(c,c2)=>leg(-5,0,20,'s',7)+leg(6,0,20,'s',7)+P('M-12 -46 C-10 -52 10 -52 12 -46 L11 -16 L-11 -16Z',c,{nohatch:1})+P('M0 -49 L12 -46 L11 -16 L0 -16Z',c2,{nohatch:1})+P('M-9 -52 C-10 -68 10 -68 9 -52Z','s')+L('M0 -57 H9 M5 -52 V-62',1.6)+P('M-2 -65 C-16 -74 -18 -60 -14 -56 C-12 -62 -8 -62 -2 -62Z',c,{flat:1})+K('M9 -43 L19 -42',4,'s')+V('19,-45 45,-62 47,-59 22,-40','e',{flat:1})+L('M16 -48 L24 -37',3,'y')+P('M-16 -44 L-1 -44 C0 -30 -4 -24 -9 -20 C-15 -24 -17 -32 -16 -44Z',c2,{nohatch:1});
const rider=(c,c2)=>g('scale(.82)',beast('w',{mane:'q',h:24})+P('M-26 -52 C-10 -56 16 -54 26 -48 L24 -22 L-28 -20Z',c,{tex:'plank'})+P('M-8 -82 L8 -82 L10 -48 L-10 -48Z',c2)+P('M-8 -84 C-9 -100 9 -100 8 -84Z','s')+P('M-2 -97 C-16 -106 -18 -92 -14 -88Z',c,{flat:1})+K('M-20 -64 L84 -80',3,c)+V('84,-84 97,-82 84,-76','e',{flat:1}));
const crowd=(x,y,n,w)=>rep(n,i=>{const a=x+i*w;return P(`M${a-5} ${y+12} L${a-4} ${y+4} L${a+4} ${y+4} L${a+5} ${y+12}Z`,'rbgyop'[Math.floor(rnd()*6)],{flat:1,w:1})+E(a,y,3.6,3.8,'#e5bd94',{flat:1,w:1})});
