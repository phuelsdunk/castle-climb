// The 2D drawings of every place and thing in pen and watercolour: shapes (P, L, ...), then buildings, then things and draw(). One place is a line of words: part@x,y*size~turn#colour.colour/option. Cells of 300 by 270, the ground at 222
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
  if(o.tex)g+=o.tex.call?o.tex(x0,y0,w,h,rnd):tex(o.tex,x0,y0,w,h);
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
// --- people at the places: keepers of puzzles and fighters
// every keeper: [what the hands hold, the head, colours, size]
const KEEP={cook:['ladle','cook','r','w'],herald:['scroll','cap','b','y'],squire:['pray','face','n','w'],guard:['halberd','helm','r','w'],monk:['scroll','monk','n','n'],hunter:['stick','hood','g','n'],wizard:['wand','wizard','b','b'],piper:['pipe','cap','r','y'],
 tamer:['trident','crest','r','w'],rogue:['dagger','hood','k','r'],traveller:['stick','hat','r','g'],page:['none','face','b','w'],spartan:['spear','crest','r','y'],judge:['scroll','judge','k','r'],robin:['bow','hood','g','g'],farmer:['fork','straw','b','c'],
 lancelot:['sword','helm','r','w'],martin:['cut','helm','r','w'],fisher:['rod','straw','b','w'],sleepy:['none','helm','n','s'],smith:['smith','face','n','o'],king:['down','king','r','y'],crossbowman:['crossbow','cap','d','r'],tell:['crossbow','hood','n','g'],
 viking:['axe','viking','r','n'],troll:['club','troll','n','q',1.5],lancer:['lance','helm','b','y'],odin:['spear','odin','d','b'],rower:['oar','straw','b','w'],watchman:['look','hat','b','y'],harpooner:['spear','hat','b','w'],lampman:['lamp','hood','d','k'],
 mahout:['none','turban','o','w'],turbanguard:['spear','turban','t','w'],spearman:['spear','turban','g','w'],lady:['glove','lady','r','w'],maid:['pray','lady','w','b'],prince:['sword','prince','b','y'],queen:['down','queen','p','y'],toaster:['toast','cook','r','w'],greenknight:['axe','green','g','v',1.25],jester:['glove','jester','r','g']};
// every way to fight: [weapon, head, how far apart]
const DUELS={swords:['sword','helm',40],axes:['axe','viking',38],bows:['bow','hood',70],spears:['spear','crest',54],hammers:['hammer','helm',42],staffs:['staff','hood',42],flails:['flail','helm',64],halberds:['halberd','cap',42],crossbows:['crossbow','cap',66],rapiers:['rapier','cap',52],nets:['trident+net','crest+face',54],mixed:['axe+sword','viking+helm',40],sabers:['saber','turban',50],forks:['fork','straw',46],oars:['oar','straw',44],daggers:['dagger','hood',40],clubs:['club','hat',42],fists:['fists','face',46]};
// body of a fighter, looking right: head: helm, hood, viking, cap, crest
const HEAD={helm:c=>P('M-9 -52 C-10 -68 10 -68 9 -52Z','s')+L('M0 -57 H9 M5 -52 V-62',1.6)+P('M-2 -65 C-16 -74 -18 -60 -14 -56 C-12 -62 -8 -62 -2 -62Z',c,{flat:1}),
 face:c=>E(0,-57,9,9.5,'#e5bd94',{nohatch:1})+eye(5,-57,1.4),
 hood:c=>HEAD.face()+P('M6 -66 C-4 -74 -14 -66 -12 -48 L-3 -47 C-6 -56 -2 -62 6 -66Z',c,{nohatch:1})+P('M4 -67 C-8 -76 -18 -72 -22 -62 L-10 -64Z',c,{flat:1}),
 viking:c=>HEAD.face()+P('M-4 -50 C-2 -38 8 -40 10 -52 C6 -49 2 -49 -4 -50Z','o',{nohatch:1})+P('M-10 -59 C-10 -73 10 -73 10 -59Z','s')+P('M-9 -64 C-18 -64 -20 -72 -18 -78 C-15 -72 -11 -71 -7 -70Z','w',{flat:1})+P('M9 -64 C18 -64 20 -72 18 -78 C15 -72 11 -71 7 -70Z','w',{flat:1}),
 cap:c=>HEAD.face()+P('M-14 -62 C-8 -74 12 -74 15 -61 C6 -65 -4 -65 -14 -62Z',c)+K('M-6 -69 C-14 -78 -20 -76 -24 -70',2.4,'w'),
 crest:c=>HEAD.face()+P('M-10 -56 C-11 -71 10 -71 10 -58 L4 -58 L2 -52 L-9 -50Z','y')+P('M-15 -60 C-16 -80 8 -82 12 -68 C4 -72 -6 -70 -10 -58Z',c,{flat:1})};
const bod=(c,c2,h)=>leg(-5,0,20,'s',7)+leg(6,0,20,'s',7)+P('M-12 -46 C-10 -52 10 -52 12 -46 L11 -16 L-11 -16Z',c,{nohatch:1})+P('M0 -49 L12 -46 L11 -16 L0 -16Z',c2,{nohatch:1})+HEAD[h](c);
const arm=(x,y,c='s')=>K(`M7 -42 L${x} ${y}`,4,c),shd=c=>P('M-16 -44 L-1 -44 C0 -30 -4 -24 -9 -20 C-15 -24 -17 -32 -16 -44Z',c,{nohatch:1});
const pole=(x,y,t,l,c='n')=>K(`M${x} ${y} l${f1(l*Math.cos(t))} ${f1(-l*Math.sin(t))}`,2.8,c);
const tip=(x,y,t,l,s)=>`<g transform="translate(${f1(x+l*Math.cos(t))} ${f1(y-l*Math.sin(t))}) rotate(${f1(90-t*57.3)})">${s}</g>`;
const ARMS={
 sword:(c,c2)=>arm(19,-42)+V('19,-45 45,-62 47,-59 22,-40','e',{flat:1})+L('M16 -48 L24 -37',3,'y')+shd(c2),
 axe:(c,c2)=>pole(14,-30,1.05,44)+tip(14,-30,1.05,40,P('M0 -2 C8 -8 16 -14 20 -14 C22 -2 22 6 20 16 C14 12 8 8 0 7Z','e',{nohatch:1}))+arm(20,-41)+`<g transform="translate(-9 -32)">${E(0,0,11,12,c2,{nohatch:1})+E(0,0,3.5,4,'y',{flat:1})}</g>`,
 bow:(c,c2)=>K('M22 -70 C40 -60 40 -30 22 -18',2.8,'n')+L('M22 -70 L8 -44 L22 -18',1.1)+K('M6 -44 H40',1.6,'c')+V('40,-48 49,-44 40,-40','e',{flat:1})+arm(33,-44,'n')+K('M4 -43 L8 -44',4,'n')+g('rotate(18 -10 -36)',R(-16,-50,7,24,'n',{nohatch:1})+L('M-15 -50 v-8 M-11 -50 v-9',2,'r')),
 spear:(c,c2)=>pole(-22,-28,.22,76)+tip(-22,-28,.22,76,P('M-5 2 Q-6 -6 0 -18 Q6 -6 5 2Z','e',{flat:1}))+arm(16,-37)+shd(c2),
 hammer:(c,c2)=>pole(8,-26,.95,50)+tip(8,-26,.95,50,R(-13,-9,26,15,'d',{nohatch:1}))+arm(18,-38)+K('M-7 -42 L10 -30',4,'s'),
 staff:(c,c2)=>pole(-14,-18,.62,76,'n')+arm(20,-42,c)+K('M-6 -42 L4 -32',4,c),
 flail:(c,c2)=>pole(14,-34,1.1,26)+L('M26 -57 Q34 -66 42 -56',2.2)+rep(8,i=>L(`M43 -50 l${f1(11*Math.cos(i*.785))} ${f1(11*Math.sin(i*.785))}`,2.4))+E(43,-50,7.5,7.5,'d',{nohatch:1})+arm(17,-38)+shd(c2),
 halberd:(c,c2)=>pole(0,-8,1.05,84)+tip(0,-8,1.05,76,P('M0 -4 C7 -9 13 -9 17 -12 C19 -2 19 5 17 11 C12 7 7 6 0 7Z','e',{nohatch:1})+V('-3,-7 0,-24 3,-7','e',{flat:1})+V('0,-2 -10,1 0,5','e',{flat:1}))+arm(17,-38)+K('M-7 -42 L6 -22',4,'s'),
 crossbow:(c,c2)=>R(8,-46,26,5,'n',{nohatch:1})+K('M31 -58 C36 -50 36 -38 31 -29',2.8,'q')+L('M31 -58 L16 -44 L31 -29',1.1)+K('M18 -47 H42',1.5,'c')+V('42,-51 50,-47 42,-43','e',{flat:1})+arm(18,-40,'n'),
 rapier:(c,c2)=>arm(22,-44,c)+L('M22 -44 L60 -56',3.4)+L('M22 -44 L60 -56',1.5,'e')+P('M19 -50 C27 -50 29 -42 24 -38Z','y',{flat:1})+K('M-7 -43 C-18 -44 -20 -52 -14 -58',4,c),
 trident:(c,c2)=>pole(-20,-26,.24,70)+tip(-20,-26,.24,70,L('M-8 -16 V-4 Q0 2 8 -4 V-16 M0 2 V-18',3.6)+L('M-8 -16 V-4 Q0 2 8 -4 V-16 M0 2 V-18',1.6,'y'))+arm(16,-37,'#e5bd94')+shd(c2),
 net:(c,c2)=>arm(18,-48,'#e5bd94')+P('M16 -50 C30 -66 48 -58 50 -40 C44 -30 32 -26 26 -28 C26 -38 22 -44 16 -50Z','c',{flat:1})+L('M20 -52 L42 -30 M27 -58 L48 -36 M36 -59 L24 -36 M45 -54 L28 -29 M50 -44 L36 -28',1)};
const who=(w,h,c,c2)=>bod(c,c2,h)+ARMS[w](c,c2);
const duel=(w,h,a,b,d=34,k=1.05)=>{const[w1,w2]=w.split('+'),[h1,h2]=h.split('+');return E(0,-4,124,24,'c',{nohatch:1,tex:'dot',w:1.4})+g(`translate(${-d} 0) scale(${k})`,who(w1,h1,a,'w'))+g(`translate(${d} 0) scale(${-k} ${k})`,who(w2||w1,h2||h1,b,'y'))};
const beard=(c,l)=>P(`M-5 -51 C-4 ${-51+l} 9 ${-51+l} 11 -52 C6 -49 1 -49 -5 -51Z`,c,{nohatch:1});
HEAD.wizard=()=>HEAD.face()+beard('w',26)+P('M-15 -62 L14 -63 L-6 -96Z','b')+ball(-2,-72,2);
HEAD.odin=()=>HEAD.face()+beard('e',20)+P('M-19 -60 C-8 -66 10 -66 19 -61 C12 -66 10 -76 0 -76 C-10 -76 -11 -66 -19 -60Z','d')+L('M2 -60 L9 -54',2);
HEAD.king=()=>HEAD.face()+beard('o',22)+V('-10,-62 -12,-76 -5,-69 0,-79 5,-69 12,-76 10,-62','y',{nohatch:1});
HEAD.green=()=>E(0,-57,9,9.5,'l',{nohatch:1})+eye(5,-57,1.4)+beard('g',20)+rep(5,i=>E(-9+i*4.5,-67-(i%2)*2,4,4,'v',{nohatch:1,w:1.2}));
HEAD.turban=c=>HEAD.face()+P('M-12 -60 C-15 -76 14 -78 13 -60 C6 -64 -4 -64 -12 -60Z',c,{nohatch:1})+ball(3,-68,2.6);
HEAD.troll=()=>E(0,-57,12,11,'s',{nohatch:1})+eye(6,-58,1.6)+E(12,-55,4,3.4,'s',{flat:1})+P('M-12 -58 C-18 -78 12 -80 10 -65 C2 -69 -5 -66 -8 -52Z','q',{nohatch:1})+V('4,-50 7,-54 9,-50','w',{flat:1,w:1});
ARMS.none=c=>arm(4,-28,c);ARMS.pray=c=>arm(19,-46,c);
ARMS.wand=c=>pole(20,-4,1.57,62)+ball(20,-69,4.5)+arm(19,-38,c);
ARMS.pipe=c=>K('M9 -52 L32 -44',3.4,'n')+arm(23,-47,c)+K('M-4 -41 L16 -46',4,c)+L('M36 -58 v-12 l7 -2 v11',1.6)+eye(34,-58,2.4)+eye(41,-61,2.4);
ARMS.club=c=>K('M17 -38 L34 -66',8,'n')+arm(18,-38,c);
ARMS.down=c=>V('17,-36 23,-36 21,-2 19,-2','e',{flat:1})+L('M12 -37 H28',3,'y')+arm(20,-40,c);

HEAD.cook=()=>HEAD.face()+P('M-10 -63 C-22 -72 -12 -84 -4 -79 C0 -88 12 -84 11 -77 C20 -74 16 -64 10 -63Z','w',{nohatch:1});
HEAD.hat=c=>HEAD.face()+P('M-18 -61 C-8 -65 8 -65 18 -61 L10 -65 C10 -80 -10 -80 -10 -65Z',c,{nohatch:1});
HEAD.monk=()=>HEAD.face()+P('M-10 -56 C-12 -70 12 -70 10 -60 C4 -65 -4 -64 -5 -54Z','q',{flat:1});
HEAD.straw=()=>HEAD.face()+P('M-20 -60 L20 -60 L8 -65 L5 -75 L-5 -75 L-8 -65Z','c',{nohatch:1});
HEAD.judge=()=>P('M-13 -44 C-18 -74 14 -76 11 -62 L4 -60 L-4 -44Z','w',{nohatch:1})+E(2,-57,8,9,'#e5bd94',{nohatch:1})+eye(6,-57,1.4)+P('M-10 -66 C-6 -74 8 -74 10 -66Z','k',{flat:1});
HEAD.lady=c=>P('M-12 -36 C-18 -74 14 -74 11 -58 L4 -60 L-2 -36Z','o',{nohatch:1})+E(2,-57,8,9,'#e5bd94',{nohatch:1})+eye(6,-57,1.4)+P('M-9 -64 C-6 -74 10 -74 10 -64Z',c,{flat:1});
HEAD.queen=()=>HEAD.lady('o')+V('-9,-63 -10,-76 -4,-70 1,-79 6,-70 12,-76 11,-63','y',{nohatch:1});
HEAD.prince=()=>HEAD.face()+P('M-10 -54 C-13 -72 12 -72 10 -61 C4 -64 -4 -62 -6 -52Z','n',{nohatch:1})+V('-9,-64 -9,-73 -4,-69 0,-75 5,-69 9,-73 9,-64','y',{flat:1});
HEAD.jester=(c,d)=>HEAD.face()+P('M-10 -58 C-14 -66 -20 -76 -30 -70 C-24 -84 -6 -84 0 -72Z',c,{nohatch:1})+P('M10 -60 C14 -68 20 -76 30 -68 C24 -84 6 -84 0 -72Z','g',{nohatch:1})+ball(-30,-69,3)+ball(30,-67,3);
ARMS.saber=(c,c2)=>arm(19,-42)+P('M20 -46 C32 -48 44 -58 46 -74 C54 -56 40 -40 22 -39Z','e',{flat:1})+L('M16 -48 L24 -36',3,'y')+`<g transform="translate(-9 -32)">${E(0,0,10,11,c2,{nohatch:1})+E(0,0,3,3.5,'y',{flat:1})}</g>`;
ARMS.fork=c=>pole(-16,-20,.5,68)+tip(-16,-20,.5,68,L('M-7 -18 V-4 Q0 2 7 -4 V-18 M0 2 V-20',3.8)+L('M-7 -18 V-4 Q0 2 7 -4 V-18 M0 2 V-20',1.6,'e'))+arm(18,-38,c)+K('M-6 -42 L2 -30',4,c);
ARMS.oar=c=>pole(-12,-14,.8,58)+tip(-12,-14,.8,58,P('M-3 2 C-10 -6 -8 -24 0 -28 C8 -24 10 -6 3 2Z','n',{nohatch:1}))+arm(18,-40,c)+K('M-6 -42 L2 -28',4,c);
ARMS.dagger=c=>arm(20,-46,c)+V('20,-50 36,-54 21,-44','e',{flat:1})+L('M18 -52 L23 -42',2.6,'y')+K('M-8 -42 L-16 -30',4,c);
ARMS.fists=()=>K('M6 -42 L20 -50',4,'#e5bd94')+E(23,-52,5,5,'#e5bd94',{nohatch:1})+K('M-4 -40 L12 -38',4,'#e5bd94')+E(15,-39,5,5,'#e5bd94',{nohatch:1});
ARMS.lamp=c=>arm(22,-50,c)+L('M22 -50 v6',1.4)+R(16,-44,13,15,'y',{nohatch:1,w:1.5})+V('14,-44 31,-44 22,-51','d',{flat:1})+L('M22 -40 q-4 5 0 9 q4 -4 0 -9',1.2,'m');
ARMS.ladle=c=>pole(18,-42,1.2,20)+E(27,-62,6,5,'d',{nohatch:1})+arm(18,-42,c);
ARMS.scroll=c=>arm(16,-36,c)+R(12,-52,22,22,'w',{nohatch:1,w:1.5})+L('M16 -46 h14 M16 -41 h14 M16 -36 h9',1)+K('M10 -52 H36',3,'w')+K('M10 -30 H36',3,'w');
ARMS.lance=(c,c2)=>K('M-26 -30 L66 -56',3.2,c)+V('64,-60 80,-60 67,-52','e',{flat:1})+arm(16,-40)+shd(c2);
ARMS.look=c=>arm(14,-54,c)+V('10,-60 38,-66 38,-54 10,-52','y',{nohatch:1,w:1.4});
ARMS.rod=c=>L('M18 -38 C30 -60 46 -76 62 -78 V-40',1.6)+K('M14 -34 L30 -58',2.6,'n')+arm(18,-40,c);
ARMS.cut=()=>arm(19,-42)+V('19,-45 45,-62 47,-59 22,-40','e',{flat:1})+L('M16 -48 L24 -37',3,'y')+P('M-10 -47 C-30 -40 -34 -20 -30 -6 L-12 -14Z','r',{nohatch:1});
ARMS.smith=c=>pole(16,-34,1.2,30)+tip(16,-34,1.2,28,R(-11,-7,22,12,'d',{nohatch:1}))+arm(18,-40,c)+P('M-8 -40 H8 V-14 H-8Z','q',{flat:1});
ARMS.toast=c=>L('M18 -40 L-26 -26 M-26 -26 l-10 -2 M-26 -26 l-8 6',2.6)+arm(18,-40,c)+R(-46,-34,14,12,'c',{nohatch:1});
ARMS.stick=c=>K('M21 0 V-52',2.6,'n')+arm(20,-36,c);
ARMS.glove=c=>arm(20,-50,c);
const DRESS=new Set(['lady','queen','maid']);
const keeper=(k,a,b)=>{const[w,h,c0,d0,z=1]=KEEP[k],c=a||c0,d=b||d0;return g(`scale(${1.05*z})`,DRESS.has(k)?P('M-7 -47 L8 -47 L10 -32 L19 0 L-18 0 L-10 -32Z',c,{nohatch:1})+P('M1 -47 L8 -47 L10 -32 L19 0 L6 0Z',d,{flat:1,w:1.2})+HEAD[h](d)+ARMS[k==='queen'?'glove':w](c,d):who(w,h,c,d))};
const crowd=(x,y,n,w)=>rep(n,i=>{const a=x+i*w;return P(`M${a-5} ${y+12} L${a-4} ${y+4} L${a+4} ${y+4} L${a+5} ${y+12}Z`,'rbgyop'[Math.floor(rnd()*6)],{flat:1,w:1})+E(a,y,3.6,3.8,'#e5bd94',{flat:1,w:1})});
const T={
flying:(a='d',b='w',o)=>g('rotate(14)',P('M4 -6 C14 -14 22 -30 46 -40 C40 -24 30 -8 18 -2Z',a)+(o.fork?P('M14 -4 L46 -11 L32 0 L46 11 L14 5Z',a,{nohatch:1}):P('M14 -5 L42 -9 L45 0 L42 9 L14 5Z',a,{nohatch:1}))+P('M-34 -1 C-28 -12 10 -12 26 0 C10 10 -24 11 -34 -1Z',a)+P('M-31 3 C-20 10 -6 9 2 6 C-6 1 -20 -1 -31 3Z',b,{flat:1,w:1.2})+P('M-16 2 C-16 18 0 36 24 42 C14 28 8 14 8 1Z',a)+P('M-32 -4 L-46 1 L-32 4Z','y',{nohatch:1,w:1.4})+eye(-26,-3,2)+(o.crest?L('M-22 -8 L-12 -20 M-26 -8 L-20 -21 M-18 -9 L-6 -17',1.8):'')),
bunting:()=>L('M-60 0 V-120 M60 0 V-120',5)+L('M-60 0 V-120 M60 0 V-120',2.6,'n')+g('translate(0 -58)',T.tassel(undefined,undefined,{})),
treeowl:()=>E(0,-33,32,42,'k',{flat:1})+T.owl('n',undefined,{}),
hornpost:()=>K('M0 0 V-104',5,'n')+g('translate(0 -28)',T.horn('y',undefined,{})),
sleeper:(a='v',b='r')=>P('M2 -46 C10 -84 50 -92 84 -78 L70 -66 L78 -50 L58 -50 L56 -36Z',b)+L('M4 -46 L78 -78 M16 -44 L74 -52',1.5)+P('M-34 2 C-52 -28 -28 -52 8 -50 C48 -48 66 -24 60 2Z',a,{tex:'tile'})+K('M58 -4 C84 -2 92 8 66 8 L-10 8',9,a)+P('M-84 2 L-82 -10 L-60 -16 C-54 -32 -26 -32 -22 -12 L-24 4Z',a)+V('-40,-26 -24,-42 -30,-22','c',{flat:1})+V('-50,-26 -42,-44 -40,-24','c',{flat:1})+L('M-52 -14 q5 4 10 0',2.2)+eye(-76,-8,1.4)+L('M-92 -34 h9 l-9 10 h9 M-76 -54 h12 l-12 13 h12',2.2),
swordstone:()=>g('translate(0 -40)',P('M-5 6 L5 6 L5 -44 L-5 -44Z','e',{nohatch:1})+R(-19,-50,38,6,'y',{nohatch:1})+R(-4,-66,8,16,'m',{nohatch:1})+ball(0,-70,5))+P('M-46 0 C-50 -22 -32 -40 -12 -38 L14 -40 C34 -38 48 -18 44 0Z','s')+L('M-20 -14 l10 6 M14 -26 l8 8'),
easel:()=>L('M-18 0 L-4 -70 M18 0 L4 -70 M0 -66 V-4',3.4,'n')+R(-24,-62,48,36,'w',{nohatch:1})+P('M-20 -30 L-6 -48 L4 -36 L10 -42 L20 -30Z','g',{flat:1,w:1})+ball(12,-53,4),
duel:(a='r',b='b',o)=>{const k=Object.keys(DUELS).find(k=>o[k]);if(!k)throw Error('no such fight');return duel(DUELS[k][0],DUELS[k][1],a,b,DUELS[k][2])},
keeper:(a,b,o)=>{const k=Object.keys(KEEP).find(k=>o[k]);if(!k)throw Error('no such keeper '+Object.keys(o));return keeper(k,a,b)},
woodhorse:()=>R(-46,-10,92,7,'q',{nohatch:1})+E(-32,-3,9,9,'n')+E(32,-3,9,9,'n')+rep(4,i=>R(-38+i*22+(i>1?2:0),-44,8,36,'n',{tex:'plank'}))+P('M-44 -44 L-42 -78 L22 -80 L40 -116 L62 -112 L74 -94 L66 -86 L50 -92 L44 -44Z','n',{tex:'plank'})+V('22,-80 30,-108 40,-116 38,-96','q',{flat:1})+V('36,-114 40,-128 46,-115','n',{flat:1})+eye(56,-102,2.2)+L('M-43 -76 C-58 -70 -58 -50 -54 -42',4,'q')+R(-20,-72,24,20,'k',{flat:1})+L('M-20 -72 L-30 -60 V-42 L-20 -52',1.6)+E(-8,-60,5,5.5,'#e5bd94',{flat:1})+P('M-14 -62 C-14 -70 -2 -70 -2 -62Z','y',{flat:1})+eye(-6,-60,1),
pit:()=>E(0,-10,74,22,'k',{flat:1,w:2})+g('translate(0 4) scale(.8)',T.tiger('o',undefined,{}))+P('M-74 -10 C-74 16 74 16 74 -10 C60 4 -60 4 -74 -10Z','c',{nohatch:1,w:2})+rep(5,i=>L(`M${-84+i*5} ${-22-i*3} l30 -8`,2.4,'n'))+rep(4,i=>L(`M${52+i*7} ${-34+i*4} l30 6`,2.4,'n')),
applepost:()=>R(-5,-52,10,52,'n',{tex:'log'})+R(-15,-57,30,6,'n',{nohatch:1})+E(0,-67,10,10,'r',{nohatch:1})+L('M0 -76 q2 -6 6 -7',2)+g('translate(-40 -67) rotate(90) scale(.62)',g('translate(0 0)',T.arrow('n','b',{}))),
swordbridge:()=>V('-100,-7 84,-7 102,-1 84,5 -100,5','e',{nohatch:1})+L('M-98 -1 H92',1.2)+R(-106,-20,8,38,'y',{nohatch:1})+R(-132,-5,26,9,'m',{nohatch:1})+ball(-136,-1,6),
// --- buildings
tower:(a='b',b='w',o)=>tow(0,0,o.fat?50:36,o.tall?118:o.low?56:88,['dome','onion','cren','broken','spire','cap','flat'].find(k=>o[k])||'cone',a,b,{lit:o.lit})+(o.nodoor?'':door(0,3,13,21)),
castle:(a='b',b='w')=>tow(-34,-22,26,92,'cone',a,b)+tow(36,-24,24,106,'cone',a,b)+R(-38,-88,78,72,b,{tex:'brick'})+V('-42,-86 -28,-116 34,-116 46,-86',a,{tex:'tile'})+tow(0,-10,36,118,'cren',a,b,{lit:1})+roof(0,-134,26,'cone',a)+tow(-64,0,26,68,'cone',a,b)+tow(66,0,26,76,'cone',a,b)+wall(-50,0,102,28,b)+door(0,1,22,32)+flag(0,-180,15)+flag(-64,-112,12,'y')+flag(66,-122,12,'y'),
fort:(a='s',b,o)=>tow(-46,-8,30,88,'cren',a,a)+tow(46,-8,30,88,'cren',a,a)+R(-46,-74,92,70,a,{tex:'brick'})+wall(-46,-70,92,10,a)+(b?V('-34,-80 -22,-106 22,-106 34,-80',b,{tex:'tile'}):'')+tow(-58,4,26,58,'cren',a,a,{nowin:1})+tow(58,4,26,58,'cren',a,a,{nowin:1})+wall(-46,4,92,34,a)+grid(0,5,26,34),
keep:(a='d',b='r',o)=>R(-30,-112,60,112,a,{tex:'brick'})+V('30,0 50,-8 50,-118 30,-112',a,{sh:.05})+wall(-35,-108,70,16,a)+(o.roof?V('-28,-124 0,-158 28,-124',b,{tex:'tile'})+ball(0,-160):flag(0,-124,20,b))+win(-12,-62,9,18)+win(12,-62,9,18)+win(0,-86,9,16,'k')+grid(0,1,20,30),
gate:(a='b',b='w',o)=>tow(-38,0,32,84,o.cren?'cren':o.dome?'dome':o.onion?'onion':'cone',a,b)+tow(38,0,32,84,o.cren?'cren':o.dome?'dome':o.onion?'onion':'cone',a,b)+wall(-24,0,48,58,b)+(o.open?arch(0,1,28,42):grid(0,1,28,42))+(o.shield?g('translate(0 -44) scale(.3)',T.shield(a,'y',{})):''),
house:(a='r',b='w',o)=>hs(-16,0,62,44,36,a,b,{thatch:o.thatch,tex:o.brick?'brick':o.log?'log':o.plank?'plank':0})+(o.chim?chim(18,-78):''),
inn:(a='r',b='w')=>hs(26,-6,62,56,30,a,b,{beam:1,nodoor:1,d:44})+hs(-34,0,66,62,38,a,b,{beam:1,d:34})+chim(40,-94),
timber:(a='r',b='w',o)=>hs(-14,0,62,58,36,a,b,{beam:1,d:36})+(o.chim?chim(22,-92):''),
hut:(a='y',b='w',o)=>R(-32,-34,64,34,b,{tex:o.log?'log':0})+P('M-46 -28 C-36 -58 -18 -74 0 -78 C18 -74 36 -58 46 -28 Q0 -18 -46 -28Z',a,{tex:'straw'})+door(-6,1,17,27)+sq(20,-10,11,12),
hall:(a='n',b='w',o)=>lh(0,0,o.short?92:128,40,40,a,b,{thatch:o.thatch,tex:o.log?'log':o.brick?'brick':0})+(o.horns?L('M-50 -80 C-62 -92 -60 -98 -54 -102 M50 -80 C62 -92 60 -98 54 -102',4,'q'):''),
barn:(a='r',b='n')=>P('M-44 0 L-44 -48 L-30 -76 L0 -92 L30 -76 L44 -48 L44 0Z',b,{tex:'plank'})+L('M-50 -44 L-32 -78 L0 -96 L32 -78 L50 -44',5,a)+R(-18,-38,36,38,a,{tex:'plank'})+L('M-18 -38 L18 0 M18 -38 L-18 0',2.4,'w')+sq(0,-56,14,13,'k'),
church:(a='b',b='w',o)=>hs(14,0,50,44,34,a,b,{d:44,nodoor:1})+R(-46,-82,32,82,b,{tex:'brick'})+(o.dome?roof(-30,-82,34,'dome',a):o.onion?roof(-30,-82,30,'onion',a):V('-50,-80 -30,-140 -10,-80',a,{tex:'tile'}))+L(`M-30 ${o.dome?-112:o.onion?-130:-140} v-13 m-5 5 h10`,2)+win(-30,-46,12,20)+door(-30,1,15,24)+win(14,-10,10,22),
cathedral:(a='b',b='s')=>V('20,0 62,-10 62,-62 20,-52',b,{sh:.05})+V('0,-94 42,-104 68,-58 26,-50',a,{tex:'tile'})+R(-44,-112,26,112,b,{tex:'brick'})+R(18,-112,26,112,b,{tex:'brick'})+V('-18,0 -18,-76 0,-104 18,-76 18,0',b)+V('-46,-112 -31,-152 -16,-112',a)+V('16,-112 31,-152 46,-112',a)+E(0,-64,12,12,'b',{nohatch:1})+L('M-12 -64 H12 M0 -76 V-52 M-8 -72 L8 -56 M8 -72 L-8 -56',1.1)+arch(0,1,20,36,'n')+win(-31,-66,10,28)+win(31,-66,10,28)+arch(-31,1,12,24)+arch(31,1,12,24),
abbey:(a='r',b='w')=>R(-62,-44,124,44,b)+V('-68,-42 -56,-66 56,-66 68,-42',a,{tex:'tile'})+rep(6,i=>arch(-50+i*20,1,13,26))+R(-18,-100,36,58,b)+V('-22,-100 0,-122 22,-100',a)+arch(0,-62,18,28)+g('translate(0 -66) scale(.34)',T.bell('y',undefined,{}))+L('M0 -122 v-13 m-5 5 h10',2),
stave:(a='q',b='n')=>R(-44,-32,88,32,b,{tex:'plank'})+V('-56,-28 -34,-54 34,-54 56,-28',a,{tex:'tile'})+R(-30,-66,60,18,b,{tex:'plank'})+V('-40,-62 -22,-86 22,-86 40,-62',a,{tex:'tile'})+R(-16,-100,32,20,b,{tex:'plank'})+V('-26,-96 0,-148 26,-96',a,{tex:'tile'})+L('M-34 -54 q-10 -6 -12 -16 M34 -54 q10 -6 12 -16 M-22 -86 q-9 -6 -10 -14 M22 -86 q9 -6 10 -14',3.4,'q')+door(0,1,18,27,'m')+L('M0 -148 v-10 m-4 4 h8',2),
temple:(a='r',b='w',o)=>V('-58,0 58,0 52,-8 -52,-8',b)+R(-44,-58,88,50,'k',{flat:1})+rep(5,i=>P(`M${-46+i*21} -8 L${-45+i*21} -58 L${-37+i*21} -58 L${-36+i*21} -8Z`,b,{nohatch:1}))+R(-54,-68,108,10,b)+(o.dome?roof(0,-68,76,'dome',a):V('-58,-68 0,-98 58,-68',a)),
gopuram:(a='o',b='r',o)=>rep(5,i=>{const w=66-i*10,y=-i*20;return R(-w/2,y-20,w,20,i%2?b:a)+L(rep(Math.floor(w/11),j=>`M${-w/2+7+j*11} ${y-4} v-7 q3 -4 6 0 v7 `),1.2)+R(-w/2-4,y-23,w+8,5,'c',{nohatch:1})})+P('M-15 -101 C-16 -120 16 -120 15 -101Z','y')+rep(3,i=>ball(-9+i*9,-118,2.6))+arch(0,1,17,26),
mogul:(a='w',b='o')=>R(-74,-10,148,12,'w')+R(-48,-60,96,50,b)+R(-22,-70,44,60,'w')+arch(0,-10,24,46)+rep(2,i=>arch(-36+i*72,-36,11,18)+arch(-36+i*72,-13,11,18))+roof(0,-70,54,'onion',a)+rep(2,i=>roof(-37+i*74,-62,16,'onion',a)+tow(-64+i*128,-10,11,92,'flat',a,'w',{nowin:1,tex:'dot'})+roof(-64+i*128,-102,11,'onion','y')),
palace:(a='t',b='w')=>R(-66,-52,132,52,b)+R(-34,-84,68,32,b)+R(-70,-56,140,6,'c',{nohatch:1})+R(-38,-88,76,6,'c',{nohatch:1})+roof(0,-88,44,'dome',a)+roof(-54,-56,24,'dome',a)+roof(54,-56,24,'dome',a)+rep(3,i=>win(-20+i*20,-62,10,17))+rep(5,i=>i===2?'':win(-52+i*26,-16,12,22))+arch(0,1,22,36,'n'),
palazzo:(a='r',b='o')=>R(-56,-96,112,96,b)+V('-62,-94 -52,-110 52,-110 62,-94',a,{tex:'tile'})+rep(5,i=>win(-42+i*21,-66,11,19))+R(-58,-56,116,5,'w',{nohatch:1})+rep(5,i=>arch(-44+i*22,1,16,40)),
domes:(a='r',b='o')=>R(-58,-40,92,40,b)+R(-66,-88,28,88,b,{tex:'brick'})+V('-69,-88 -52,-104 -35,-88',a)+win(-52,-62,11,20,'k')+roof(-20,-40,26,'dome',a)+roof(6,-44,32,'dome',a)+roof(34,-36,22,'dome',a)+rep(3,i=>arch(-22+i*17,1,13,26))+hs(46,2,30,22,14,a,'w',{nowin:1,d:16}),
leaning:(a='r',b='w')=>g('rotate(7)',rep(6,i=>R(-17,-20*i-20,34,20,b)+L(rep(4,j=>`M${-12+j*8} ${-20*i-3} v-9 q3 -5 6 0 v9 `),1.2)+R(-20,-20*i-22,40,4,b,{nohatch:1}))+R(-12,-136,24,15,b)+flag(0,-136,14,a)),
mosque:(a='t',b='w')=>R(-40,-46,80,46,b)+roof(0,-46,66,'dome',a)+arch(0,1,22,36,'b')+win(-27,-16,10,18)+win(27,-16,10,18)+tow(54,0,13,104,'spire',a,b,{nowin:1}),
mill:(a='n',b='w',o)=>P('M-24 0 L-16 -78 L16 -78 L24 0Z',b,{tex:o.brick?'brick':0})+P('M-20 -76 C-18 -104 18 -104 20 -76Z',a,{tex:'tile'})+door(0,1,16,26)+win(0,-42,9,14)+g(`translate(0 -84) rotate(${o.turn?40:22})`,rep(4,i=>g(`rotate(${i*90})`,L('M0 0 V-62',3,'q')+R(1,-62,14,44,'w',{nohatch:1,w:1.3})+L('M1 -51 h14 M1 -40 h14 M1 -29 h14 M8 -62 v44',.9))))+E(0,-84,4,4,'y',{flat:1}),
watermill:(a='r',b='w')=>hs(10,-2,58,46,34,a,b,{beam:1,d:30})+E(-34,-22,26,26,'n',{nohatch:1})+E(-34,-22,19,19,'a',{nohatch:1})+L(rep(8,i=>{const t=i*Math.PI/4;return`M-34 -22 L${f1(-34+29*Math.cos(t))} ${f1(-22+29*Math.sin(t))} `}),2.6,'q')+T.pond(undefined,undefined,{}),
light:(a='r',b='w')=>P('M-20 0 L-12 -96 L12 -96 L20 0Z',b)+P('M-18 -24 L-16 -48 L16 -48 L18 -24Z',a)+P('M-14.500 -66 L-13 -86 L13 -86 L14.500 -66Z',a)+R(-16,-100,32,5,'k',{flat:1})+R(-9,-116,18,16,'y',{nohatch:1})+roof(0,-116,20,'dome',a)+door(0,1,13,20)+V('12,-112 66,-124 66,-98 12,-104','#f4d98a',{flat:1,n:1})+V('-12,-112 -66,-124 -66,-98 -12,-104','#f4d98a',{flat:1,n:1}),
clock:(a='b',b='s')=>R(-19,-116,38,116,b,{tex:'brick'})+R(-23,-120,46,7,b,{nohatch:1})+V('-22,-120 0,-162 22,-120',a,{tex:'tile'})+ball(0,-164)+E(0,-94,14,14,'w',{nohatch:1})+L('M0 -94 V-104 M0 -94 L7 -90',2.2)+L(rep(12,i=>{const t=i*Math.PI/6;return`M${f1(11*Math.cos(t))} ${f1(-94+11*Math.sin(t))} l.1 0 `}),2.2)+win(0,-46,11,20)+door(0,1,16,25),
bridge:(a='r',b='s')=>P('M-76 0 L-76 -26 L76 -26 L76 0 L58 0 C58 -20 36 -20 36 0 L16 0 C16 -20 -16 -20 -16 0 L-36 0 C-36 -20 -58 -20 -58 0Z',b,{tex:'brick'})+rep(4,i=>hs(-46+i*25,-26,20,16+(i%2)*8,13,['r','b','o','g'][i],'w',{nowin:1,nodoor:1,d:8,beam:1}))+tow(-68,-20,22,52,'cone',a,b)+tow(68,-20,22,52,'cone',a,b),
footbridge:(a='n')=>P('M-60 0 C-40 -34 40 -34 60 0 L46 0 C30 -20 -30 -20 -46 0Z',a,{tex:'plank'})+L('M-58 -14 C-38 -48 38 -48 58 -14 M-58 0 V-14 M-30 -20 V-35 M0 -25 V-40 M30 -20 V-35 M58 0 V-14',2.4,'q'),
stonebridge:(a='s')=>P('M-80 0 L-80 -20 C-40 -40 40 -40 80 -20 L80 0 L62 0 C62 -22 28 -22 28 0 L18 0 C18 -26 -18 -26 -18 0 L-28 0 C-28 -22 -62 -22 -62 0Z',a,{tex:'brick'}),
tent:(a='r',b='w')=>{const c=[a,b];return rep(5,i=>P(`M${-30+i*12} 0 L${-26+i*10.4} -42 L${-15.600+i*10.4} -42 L${-18+i*12} 0Z`,c[i%2],{nohatch:i<3}))+P('M-32 -40 Q0 -34 32 -40 L0 -84Z',a)+P('M-10.500 -39 L0 -84 L10.500 -39Z',b,{nohatch:1})+V('-8,0 0,-32 8,0','k',{flat:1})+flag(0,-84,12,a)},
camp:(a='g',b='c')=>V('-40,0 0,-52 14,-46 52,0',a)+V('-40,0 -6,-52 22,0',b)+V('-16,0 -6,-34 4,0','k',{flat:1})+L('M-6 -52 L-10 -60 M-6 -52 L-1 -60',2),
stall:(a='r',b='w')=>R(-34,-26,68,26,'n',{tex:'plank'})+L('M-34 -26 V-66 M34 -26 V-66',3.4,'q')+rep(6,i=>P(`M${-40+i*13.4} -52 L${-34+i*11.4} -74 L${-22.600+i*11.4} -74 L${-26.600+i*13.4} -52 Q${-33.300+i*13.4} -45 ${-40+i*13.4} -52Z`,i%2?b:a,{nohatch:1}))+rep(5,i=>E(-24+i*12,-29,5.5,5,'ryogr'[i],{nohatch:1,w:1.3})),
barrack:(a='n',b='d')=>lh(0,0,110,34,24,a,b,{tex:'brick'}),
stable:(a='y',b='n')=>R(-58,-44,116,44,b,{tex:'plank'})+V('-66,-40 -50,-72 50,-72 66,-40',a,{tex:'straw'})+rep(3,i=>R(-46+i*33,-34,26,34,'k',{flat:1})+R(-46+i*33,-14,26,14,b,{tex:'plank',nohatch:1})),
iron:(a='d',b='k')=>tow(0,0,46,84,'cren',a,b==='k'?'d':b)+roof(0,-96,34,'cone',a)+L('M-23 -24 H23 M-23 -62 H23',4,'k')+grid(0,4,18,26),
pyramid:(a='c')=>rep(5,i=>R(-62+i*12,-16*i-16,124-i*24,16,a,{tex:'brick'}))+R(-13,-98,26,18,a)+arch(0,-80,10,13)+V('-9,0 -5,-80 5,-80 9,0','s',{tex:'log'}),
pagoda:(a='r',b='w')=>rep(4,i=>{const w=56-i*11,y=-i*27;return R(-w/2,y-20,w,20,b)+win(0,y-4,8,12)+P(`M${-w/2-15} ${y-17} Q${-w/2} ${y-22} ${-w/2+5} ${y-31} L${w/2-5} ${y-31} Q${w/2} ${y-22} ${w/2+15} ${y-17}Z`,a,{tex:'tile'})})+L('M0 -112 V-128',2.4)+ball(0,-130),
pavilion:(a='b',b='w',o)=>V('-44,0 44,0 38,-9 -38,-9',b)+rep(4,i=>R(-33+i*20.5,-50,5,41,b,{nohatch:1}))+R(-40,-57,80,8,b)+(o.onion?roof(0,-57,46,'onion',a):o.dome?roof(0,-57,70,'dome',a):V('-46,-57 0,-90 46,-57',a,{tex:'tile'})+ball(0,-92)),
ruin:(a='s')=>P('M-60 0 L-60 -60 L-50 -74 L-42 -56 L-34 -50 L-34 0Z',a,{tex:'brick'})+P('M10 0 L10 -84 L22 -94 L30 -80 L40 -86 L46 -58 L58 -40 L58 0Z',a,{tex:'brick'})+win(32,-32,13,26,'k')+P('M-20 0 L-18 -30 L-8 -30 L-7 0Z',a)+L('M-42 -56 C-20 -76 -4 -84 10 -80',5,a)+T.grass(undefined,undefined,{}),
crypt:(a='s',b='d')=>V('-46,0 46,0 42,-8 -42,-8',a)+R(-36,-52,72,44,a,{tex:'brick'})+V('-44,-52 0,-82 44,-52',a)+R(-32,-50,8,42,'w',{nohatch:1})+R(24,-50,8,42,'w',{nohatch:1})+arch(0,-8,26,38)+P('M0 -72 l3 4 5 -3 -1 7 h-14 l-1 -7 5 3Z','y',{flat:1}),
barrow:(a='g',b='s')=>P('M-76 0 C-66 -50 -30 -66 0 -66 C30 -66 66 -50 76 0Z',a,{tex:'straw'})+R(-20,-36,10,36,b)+R(10,-36,10,36,b)+R(-26,-46,52,11,b)+R(-10,-35,20,35,'k',{flat:1}),
observatory:(a='b',b='w')=>R(-34,-54,68,54,b,{tex:'brick'})+roof(0,-54,64,'dome',a)+V('-4,-58 -2,-86 9,-82 8,-58','k',{flat:1})+g('translate(2 -76) rotate(-38)',R(0,-6,44,12,'y')+R(42,-8,8,16,'y'))+door(0,1)+win(-22,-18,9,15)+win(22,-18,9,15),
forge:(a='d',b='s')=>hs(-12,0,62,42,30,a,b,{tex:'brick',d:30,nodoor:1,nowin:1})+arch(-12,1,30,36)+g('translate(-12 -2) scale(.5)',T.fire('o',undefined,{}))+R(16,-100,15,34,b,{tex:'brick'})+smoke(23,-108),
shop:(a='g',b='w')=>hs(-12,0,60,54,34,a,b,{d:30,nowin:1,nodoor:1})+rep(4,i=>P(`M${-44+i*16} -34 L${-40+i*14} -46 L${-26+i*14} -46 L${-28+i*16} -34Z`,i%2?'w':a,{nohatch:1}))+R(-36,-28,28,20,'y',{nohatch:1})+door(8,1,15,27)+sq(-12,-58,11,12),
crooked:(a='p',b='w')=>P('M-30 0 L-22 -56 L-34 -58 L-34 -84 L28 -90 L32 -60 L22 -58 L28 0Z',b)+P('M-44 -80 C-20 -98 -18 -124 6 -146 C8 -120 28 -104 40 -88Z',a,{tex:'tile'})+win(0,-62,13,18)+door(-2,1,18,28,'m')+sq(16,-28,10,12)+L('M-34 -58 L32 -60',2.4,'q'),
treehouse:(a='n',b='y')=>P('M-12 0 C-6 -30 -8 -50 -12 -70 L12 -70 C8 -50 8 -30 16 0Z','q')+E(-26,-96,32,26,'g')+E(28,-98,32,26,'g')+R(-34,-72,68,6,a)+R(-22,-102,44,30,a,{tex:'plank'})+V('-28,-100 0,-124 28,-100',b,{tex:'straw'})+sq(10,-80,11,12)+arch(-9,-72,12,20)+L('M-26 -66 V0 M-16 -66 V0 M-26 -52 h10 M-26 -39 h10 M-26 -26 h10 M-26 -13 h10',1.8,'q')+E(0,-128,26,15,'g'),
pier:(a='n')=>L('M-50 -10 V10 M-20 -10 V10 M10 -10 V10 M40 -10 V10',5,'q')+R(-64,-14,124,8,a,{tex:'plank'}),
coffee:()=>g('scale(.7)',T.stall('n','w',{}))+g('translate(4 -22) scale(.5)',T.cup('w',undefined,{})),
// --- land and water
pond:(a='a')=>P('M-72 2 C-70 -12 -36 -14 0 -13 C40 -15 74 -10 74 2 C74 13 34 16 0 15 C-40 16 -74 14 -72 2Z',a,{tex:'wave',nohatch:1}),
lake:(a='a')=>P('M-132 2 C-128 -22 -66 -24 0 -23 C72 -25 130 -18 132 2 C132 22 66 26 0 25 C-72 27 -134 22 -132 2Z',a,{tex:'wave',nohatch:1}),
river:(a='a')=>P('M-150 -8 C-80 -24 -40 6 10 0 C60 -6 100 -18 150 -8 L150 12 C100 4 60 16 10 20 C-40 26 -80 0 -150 14Z',a,{tex:'wave',nohatch:1}),
hill:(a='l')=>P('M-90 0 C-70 -40 -34 -56 0 -56 C36 -56 70 -38 90 0Z',a),
mountain:(a='s',b)=>V('-58,0 -34,-50 -22,-58 0,-110 20,-66 34,-48 58,0',a)+V('0,-110 20,-66 12,-72 4,-64 -4,-74 -14,-76','w',{nohatch:1})+L('M0 -60 L-8 -30 M22 -50 L16 -24',1),
rocks:(a='s')=>P('M-44 0 C-48 -50 -40 -90 -32 -92 C-22 -88 -18 -40 -18 0Z',a)+P('M-20 0 C-24 -70 -14 -124 -2 -124 C10 -120 14 -60 14 0Z',a)+P('M10 0 C8 -50 18 -98 28 -96 C40 -90 46 -40 44 0Z',a),
cliff:(a='s')=>P('M-60 0 L-50 -38 L-54 -58 L-30 -66 L30 -66 L54 -56 L50 -30 L62 0Z',a)+L('M-20 -60 L-26 -20 M12 -62 L18 -24 M34 -56 L36 -30',1),
volcano:(a='d',b='o')=>P('M-88 0 C-52 -24 -34 -80 -20 -100 L18 -100 C32 -80 50 -24 88 0Z',a)+P('M-18 -100 C-8 -92 -10 -60 -4 -44 C0 -56 2 -70 6 -60 C10 -44 12 -84 18 -100Z',b,{nohatch:1})+smoke(0,-112)+L('M-26 -112 l-5 -9 M28 -110 l7 -8',2.4,b),
cave:(a='d')=>P('M-64 0 L-54 -36 L-34 -62 L-4 -76 L30 -66 L52 -36 L64 0Z',a)+P('M-24 1 C-26 -30 -14 -46 2 -46 C20 -46 28 -26 26 1Z','k',{flat:1}),
fall:(a='s')=>P('M-60 0 L-50 -60 L-30 -96 L36 -96 L52 -56 L62 0Z',a)+P('M-16 -96 L16 -96 C14 -60 20 -30 22 0 L-22 0 C-20 -30 -14 -60 -16 -96Z','a')+L('M-8 -92 V-10 M2 -90 V-16 M10 -92 V-10',1.2,'w')+T.pond('a',undefined,{}),
quarry:(a='s')=>V('-76,0 -76,-64 -50,-64 -50,-44 -22,-44 -22,-24 20,-24 20,-50 46,-50 46,-78 78,-78 78,0',a)+rep(3,i=>R(-14+i*9-(i===2?9:0),i===2?-18:-9,12,9,'w',{w:1.3,nohatch:1})),
tree:(a='g')=>P('M-4 0 L-3 -24 L3 -24 L5 0Z','n',{nohatch:1})+P('M-22 -30 C-30 -42 -20 -54 -12 -54 C-8 -66 12 -66 14 -54 C26 -52 28 -36 20 -28 C10 -20 -12 -20 -22 -30Z',a),
oak:(a='g')=>P('M-12 0 C-5 -20 -8 -34 -22 -50 L-14 -54 L-3 -40 L4 -60 L10 -40 L24 -54 L26 -46 C10 -34 8 -20 15 0Z','q')+P('M-50 -56 C-64 -76 -42 -96 -26 -92 C-20 -114 22 -114 26 -94 C50 -96 62 -74 46 -58 C34 -42 14 -52 2 -48 C-14 -42 -38 -42 -50 -56Z',a),
banyan:(a='g')=>L(rep(9,i=>`M${-48+i*12} -56 q2 26 ${i%2?-3:3} 56 `),3,'q')+P('M-14 0 C-8 -24 -12 -40 -20 -56 L20 -56 C12 -40 10 -24 16 0Z','q')+P('M-70 -54 C-80 -80 -50 -94 -34 -90 C-22 -112 26 -112 34 -90 C58 -94 80 -76 68 -54 C40 -44 -40 -44 -70 -54Z',a),
pine:(a='v')=>R(-3,-10,6,10,'n',{flat:1})+V('-20,-8 0,-40 20,-8',a)+V('-16,-26 0,-56 16,-26',a)+V('-11,-44 0,-70 11,-44',a),
palm:(a='g')=>P('M-4 0 C0 -24 2 -40 8 -58 L13 -57 C8 -38 6 -22 5 0Z','n',{nohatch:1,tex:'log'})+fan(6,175,365,t=>{const x=10+34*Math.cos(t),y=-58+20*Math.sin(t)+8;return P(`M10 -58 Q${f1(10+18*Math.cos(t))} ${f1(-74+10*Math.sin(t))} ${f1(x)} ${f1(y)} Q${f1(10+14*Math.cos(t))} ${f1(-62+10*Math.sin(t))} 10 -58Z`,a,{nohatch:1,w:1.3})}),
cypress:(a='v')=>R(-2,-8,4,8,'n',{flat:1})+P('M-8 -6 C-12 -36 -4 -58 0 -70 C4 -58 12 -36 8 -6Z',a),
birch:(a='l')=>P('M-4 0 L-2 -60 L2 -60 L4 0Z','w',{nohatch:1})+L('M-3 -14 h3 M0 -26 h3 M-2 -38 h3 M-1 -48 h3',1.8)+P('M-16 -40 C-20 -58 -10 -84 0 -86 C12 -84 20 -58 16 -40 C6 -32 -6 -32 -16 -40Z',a),
willow:(a='l')=>P('M-7 0 C-4 -24 -6 -40 -10 -54 L10 -54 C6 -40 6 -24 10 0Z','n')+P('M-44 -12 C-52 -60 -30 -92 0 -92 C32 -92 52 -60 44 -12 C40 -30 36 -26 32 -10 C28 -32 22 -32 18 -18 C12 -38 -8 -38 -14 -20 C-20 -34 -26 -30 -30 -10 C-34 -28 -40 -28 -44 -12Z',a,{tex:'straw'}),
fruit:(a='g',b='r')=>T.tree(a,undefined,{})+rep(6,i=>E(-14+(i%3)*13+(i>2?4:0),i>2?-34:-47,3.4,3.4,b,{flat:1,w:1.2})),
poplars:()=>rep(4,i=>g(`translate(${-60+i*40} ${i%2*6})`,T.cypress('g',undefined,{}))),
bush:(a='g',b)=>P('M-18 0 C-26 -12 -12 -20 -8 -17 C-4 -25 10 -24 12 -16 C22 -18 26 -4 18 0Z',a)+(b?rep(4,i=>E(-10+i*7,-8-(i%2)*6,3,3,b,{flat:1,w:1.2})):''),
bramble:()=>L('M-60 0 C-50 -46 -20 -40 -26 0 M-30 0 C-20 -60 20 -54 10 0 M0 0 C14 -48 52 -50 56 0',3,'v')+L('M-52 -26 l-7 -4 M-36 -34 l0 -8 M-18 -34 l-6 -6 M-2 -46 l2 -8 M30 -34 l2 -8 M46 -26 l7 -4',1.6)+rep(7,i=>E(-50+i*17,-14-(i%3)*10,4,4,i%2?'p':'k',{flat:1})),
reeds:(a='l')=>rep(7,i=>L(`M${-21+i*7} 0 Q${-20+i*7} -24 ${-24+i*8} -${44+i%3*8}`,2,'g')+(i%2?E(-24+i*8,-48-i%3*8,2.6,8,'n',{flat:1}):'')),
grass:(a='g')=>L(rep(8,i=>`M${-70+i*20} 2 l-3 -9 m3 9 l0 -11 m0 11 l4 -8 `),1.3,a),
fern:(a='g')=>fan(5,-160,-20,t=>{const c=Math.cos(t),s=Math.sin(t);return L(`M0 0 Q${f1(24*c)} ${f1(40*s-10)} ${f1(46*c)} ${f1(44*s)}`,2.4,a)+L(rep(6,i=>{const u=(i+1.5)/7,x=46*c*u,y=(44*s-8*(1-u))*u*1.05;return `M${f1(x-5)} ${f1(y-4)} L${f1(x)} ${f1(y)} L${f1(x+5)} ${f1(y-5)} `}),2,a)}),
toadstool:(a='r')=>P('M-7 0 C-4 -14 -5 -22 -6 -28 L6 -28 C5 -22 4 -14 8 0Z','w')+P('M-28 -26 C-26 -52 26 -52 28 -26 Q0 -18 -28 -26Z',a)+E(-12,-36,4,3,'w',{flat:1,w:1})+E(4,-41,4.5,3,'w',{flat:1,w:1})+E(15,-32,3.5,3,'w',{flat:1,w:1}),
flowers:(a='p',b='y')=>rep(9,i=>{const x=-56+i*14,y=(i%3)*6-2;return L(`M${x} ${y} v-14`,1.5,'g')+E(x,y-17,4.6,4.4,a,{flat:1,w:1.2})+E(x,y-17,1.5,1.5,b,{flat:1,n:1})}),
tulips:()=>rep(10,i=>{const x=-58+i*13;return L(`M${x} 2 v-13 M${x} 0 l-5 -7`,1.5,'g')+P(`M${x-4} -11 L${x-5} -20 L${x-2} -17 L${x} -21 L${x+2} -17 L${x+5} -20 L${x+4} -11Z`,'ryroi'[i%5],{flat:1,w:1.2})}),
lavender:()=>rep(5,i=>L(rep(9,j=>`M${-70+j*17+i*3} ${-14+i*7} v-9 `),5,'p'))+L(rep(5,i=>`M-74 ${-10+i*7} H78 `),1,'g'),
sunflower:(a='y')=>rep(5,i=>{const x=-52+i*26,h=46+(i%2)*16;return L(`M${x} 0 V${-h} M${x} -18 q10 -8 12 -2`,2.6,'g')+rep(10,j=>{const t=j*Math.PI/5;return E(f1(x+10*Math.cos(t)),f1(-h-6+10*Math.sin(t)),4,4,a,{flat:1,w:1})})+E(x,-h-6,7.5,7.5,'n',{flat:1,w:1.3})}),
rose:(a='r')=>L('M0 0 C-4 -20 4 -36 0 -56',3.4,'g')+P('M-2 -24 Q-20 -36 -24 -24 Q-14 -16 -2 -24Z','g',{nohatch:1})+P('M1 -34 Q18 -46 22 -36 Q14 -26 1 -34Z','g',{nohatch:1})+P('M-20 -72 C-26 -90 -12 -98 0 -92 C14 -98 26 -88 20 -72 C16 -56 -16 -56 -20 -72Z',a)+L('M-10 -76 C-10 -88 10 -88 9 -76 C8 -66 -8 -68 -5 -77 C-2 -82 5 -80 4 -75',1.4),
lotus:(a='i')=>V('-26,0 -40,-20 -18,-14',a)+V('26,0 40,-20 18,-14',a)+P('M-20 0 C-34 -24 -22 -34 -14 -36 C-4 -24 -6 -8 0 0Z',a)+P('M20 0 C34 -24 22 -34 14 -36 C4 -24 6 -8 0 0Z',a)+P('M-10 0 C-20 -26 -6 -42 0 -48 C6 -42 20 -26 10 0Z',a)+E(0,2,34,4,'g',{flat:1}),
jasmine:()=>L('M-40 0 C-44 -50 0 -40 -10 -84 C-4 -110 40 -100 44 -70',3,'g')+rep(8,i=>{const p=[[-40,-26],[-26,-46],[-12,-58],[-8,-84],[10,-98],[32,-92],[44,-72],[-36,-8]][i];return rep(5,j=>{const t=j*Math.PI*.4;return E(f1(p[0]+5*Math.cos(t)),f1(p[1]+5*Math.sin(t)),3.6,3.6,'w',{flat:1,w:1.1})})+E(p[0],p[1],2,2,'y',{flat:1,w:.8})}),
clover:(a='g')=>L('M0 0 Q4 -14 0 -26',3,a)+[[0,-44],[-15,-30],[15,-30],[0,-20]].slice(0,4).map(([x,y])=>P(`M${x} ${y+12} C${x-20} ${y+6} ${x-12} ${y-14} ${x} ${y-5} C${x+12} ${y-14} ${x+20} ${y+6} ${x} ${y+12}Z`,a,{nohatch:1})).join(''),
heather:()=>rep(3,i=>g(`translate(${-44+i*44} ${i%2*5})`,P('M-20 0 C-26 -14 -10 -24 0 -20 C12 -26 26 -12 20 0Z','p',{tex:'straw'}))),
field:(a='y')=>V('-74,6 -54,-18 58,-18 76,6',a,{tex:'straw',nohatch:1})+L('M-38 6 L-28 -18 M0 6 L2 -18 M38 6 L30 -18',1),
vines:(a='g')=>rep(3,r=>L(`M${-64+r*6} ${-16+r*12} H${64+r*6}`,1.4)+rep(6,i=>L(`M${-58+i*24+r*6} ${-4+r*12} v-16`,2,'q')+E(-58+i*24+r*6,-18+r*12,9,7,a,{nohatch:1,w:1.3})+E(-54+i*24+r*6,-10+r*12,3,3.6,'p',{flat:1,w:1}))),
hedge:(a='v')=>P('M-60 0 L-60 -28 Q-50 -36 -40 -30 Q-28 -37 -18 -30 Q-6 -37 4 -30 Q16 -37 26 -30 Q38 -37 48 -30 Q58 -34 60 -26 L60 0Z',a,{tex:'dot'}),
maze:(a='v')=>V('-70,8 -46,-42 48,-42 72,8',a,{tex:'dot',nohatch:1})+L('M-50 0 L-34 -34 L36 -34 L50 0 L8 0 M-34 -6 L-24 -27 L26 -27 L36 -8 L-14 -8 M-16 -14 L-12 -20 L16 -20 L20 -14',5,'c'),
stones:(a='s')=>[[-58,-4,16,50],[-30,-12,15,56],[30,-12,15,54],[58,-4,16,48]].map(([x,y,w,h])=>P(`M${x-w/2} ${y} L${x-w/2+2} ${y-h} L${x+w/2-1} ${y-h-3} L${x+w/2} ${y}Z`,a)).join('')+P('M-68 -52 L-20 -66 L-20 -57 L-68 -42Z',a)+P('M20 -66 L68 -50 L68 -41 L20 -57Z',a)+P('M-9 8 L-7 -30 L7 -32 L10 8Z',a),
runestone:(a='s')=>P('M-16 0 C-20 -40 -14 -58 0 -62 C14 -58 20 -36 16 0Z',a)+L('M-6 -14 V-32 L2 -26 M4 -12 V-22 M-4 -40 L4 -48 M4 -38 V-48',2,'m'),
snow:()=>P('M-120 4 C-90 -10 -40 -6 0 -8 C50 -6 90 -10 120 4 C80 14 -80 14 -120 4Z','w',{nohatch:1}),
fog:(a='e')=>rep(3,i=>P(`M${-90+i*16} ${-16-i*26} q-6 -14 12 -13 q8 -14 28 -7 q16 -12 34 0 q22 -8 32 6 q20 0 14 14Z`,a,{nohatch:1,w:1.2})),
cloud:(a='e')=>P('M-44 0 C-58 -4 -52 -22 -38 -20 C-36 -38 -10 -40 -4 -28 C8 -42 34 -34 32 -18 C50 -22 56 -2 42 0Z',a)+L('M-20 -12 q8 -10 14 0 M8 -12 q9 -10 14 0',1.2),
storm:(a='d')=>T.cloud(a,undefined,{})+V('-4,0 -18,26 -6,24 -14,52 14,18 2,19 12,0','y',{nohatch:1}),
rain:(a='d')=>T.cloud(a,undefined,{})+L(rep(9,i=>`M${-36+i*9} ${6+(i%2)*8} l-5 14 `),2,'b'),
moon:(a='y')=>P('M6 -26 C-22 -28 -30 8 -4 22 C6 26 16 22 20 16 C0 18 -8 -12 6 -26Z',a),
sun:(a='y')=>L(rep(12,i=>{const t=i*Math.PI/6;return`M${f1(24*Math.cos(t))} ${f1(24*Math.sin(t))} L${f1(34*Math.cos(t))} ${f1(34*Math.sin(t))} `}),3,a)+E(0,0,18,18,a)+eye(-6,-3)+eye(6,-3)+L('M-6 5 q6 6 12 0',1.5),
stars:()=>[[-40,0],[-10,-20],[30,-6],[56,-26]].map(([x,y])=>P(`M${x} ${y-7} L${x+2} ${y-2} L${x+7} ${y} L${x+2} ${y+2} L${x} ${y+7} L${x-2} ${y+2} L${x-7} ${y} L${x-2} ${y-2}Z`,'y',{flat:1,w:1.1})).join(''),
gulls:()=>L('M-30 0 q5 -7 9 0 q5 -7 9 0 M4 -14 q4 -6 8 0 q4 -6 8 0 M26 4 q4 -6 7 0 q4 -6 7 0',1.6),
iceberg:()=>V('-40,0 -24,-44 -8,-36 6,-66 30,-30 42,0','#dfe9e6'),
};
Object.assign(T,{
sword:(a='e',b='y',o)=>o.up?g('rotate(180) translate(0 92)',T.sword(a,b,{})):P('M-5 -12 L5 -12 L5 -66 L-5 -66Z',a,{nohatch:1})+V('-5,-13 5,-13 0,0',a,{nohatch:1,n:1})+L('M-5 -13 L0 0 L5 -13 M0 -14 V-64',1.3)+R(-18,-71,36,6,b,{nohatch:1})+R(-3.500,-86,7,15,'n',{nohatch:1})+ball(0,-90,5),
dagger:(a='e',b='y')=>g('scale(.95)',V('-6,-16 6,-16 6,-50 -6,-50',a,{nohatch:1})+V('-6,-16 6,-16 0,0',a,{nohatch:1})+L('M0 -4 V-48')+P('M-18 -50 Q0 -58 18 -50 L16 -57 Q0 -64 -16 -57Z',b)+R(-4,-78,8,20,'m',{tex:'log'})+E(0,-82,6,6,'r',{flat:1})),
spear:(a='n',b='e')=>L('M0 0 V-112',5.6,INK)+L('M0 0 V-112',3.2,a)+P('M-8 -108 Q-8 -120 0 -138 Q8 -120 8 -108 L0 -102Z',b)+L('M0 -106 V-130'),
lance:(a='r',b='w')=>V('-4,0 4,0 2.500,-130 -2.500,-130',a)+L(rep(7,i=>`M-4 ${-8-i*17} L4 ${-16-i*17} `),4.5,b)+P('M-12 -30 Q0 -36 12 -30 L5 -44 L-5 -44Z','e')+V('-3.500,-128 3.500,-128 0,-144','e',{flat:1}),
harpoon:(a='e')=>K('M0 0 V-116',3,'n')+V('0,-142 13,-112 4,-117 -4,-117 -13,-112',a)+L('M2 -30 C26 -36 22 -8 34 -12 C46 -16 44 2 34 2 C26 2 26 -6 36 -6',3,'c'),
arrow:(a='n',b='r')=>K('M0 -4 V-104',2.6,a)+V('0,-124 9,-102 0,-106 -9,-102','e',{nohatch:1})+V('-2,-4 -10,4 -10,-18 -2,-26',b,{nohatch:1})+V('2,-4 10,4 10,-18 2,-26',b,{nohatch:1}),
bow:(a='n')=>K('M-4 0 C34 -24 34 -36 20 -52 C34 -68 34 -84 -4 -104',4,a)+L('M-4 0 L-22 -52 L-4 -104',1.1)+K('M-26 -52 H40',2.2,'c')+V('40,-58 56,-52 40,-46','e',{flat:1})+V('-22,-52 -36,-60 -30,-52 -36,-44','r',{flat:1}),
fork:(a='e',b='n')=>P('M-4 0 L-5 -52 L5 -52 L4 0Z',b)+P('M-4 -52 C-5 -66 -20 -64 -20 -82 L-20 -116 L-13 -116 L-13 -86 L-4 -80 L-4 -120 L4 -120 L4 -80 L13 -86 L13 -116 L20 -116 L20 -82 C20 -64 5 -66 4 -52Z',a),
trident:(a='y',b='t')=>K('M0 0 V-90',4,b)+P('M-4 -84 L-4 -96 C-30 -96 -30 -112 -28 -130 L-34 -128 L-24 -146 L-16 -128 L-22 -130 C-22 -114 -20 -106 -4 -106 L-4 -136 L-10 -134 L0 -154 L10 -134 L4 -136 L4 -106 C20 -106 22 -114 22 -130 L16 -128 L24 -146 L34 -128 L28 -130 C30 -112 30 -96 4 -96 L4 -84Z',a),
pitchfork:(a='d',b='n')=>K('M0 0 V-84',4,b)+L('M0 -80 V-130 M-18 -130 V-98 Q-18 -86 0 -86 Q18 -86 18 -98 V-130',6.5)+L('M0 -80 V-130 M-18 -130 V-98 Q-18 -86 0 -86 Q18 -86 18 -98 V-130',3.4,a),
shield:(a='b',b='y',o)=>P('M-34 -84 Q0 -72 34 -84 C36 -40 24 -16 0 0 C-24 -16 -36 -40 -34 -84Z',a,{w:2.4})+(o.cross?R(-5,-76,10,66,b,{flat:1,n:1})+R(-32,-56,64,10,b,{flat:1,n:1}):o.half?P('M0 -77 Q20 -77 34 -84 C36 -40 24 -16 0 0Z',b):o.chev?V('-33,-30 0,-60 33,-30 27,-18 0,-42 -27,-18',b,{flat:1}):o.check?rep(12,i=>(i+(i>>2))%2?'':R(-24+(i%4)*12,-72+(i>>2)*13,12,13,b,{flat:1,n:1})):o.plain?'':o.crown?g('translate(0 -32) scale(.5)',T.crown(b,undefined,{})):P('M0 -62 l6 12 13 2 -10 9 3 13 -12 -6 -12 6 3 -13 -10 -9 13 -2Z',b,{flat:1}))+P('M-34 -84 Q0 -72 34 -84 C36 -40 24 -16 0 0 C-24 -16 -36 -40 -34 -84Z','none',{flat:1,w:2.4}),
banner:(a='r',b='y',o)=>L('M0 0 V-116',4.4)+R(-28,-114,56,4,'n',{flat:1})+P('M-25 -110 L25 -110 L25 -46 L12 -56 L0 -42 L-12 -56 L-25 -46Z',a)+(o.nail?'':o.lion?'':g('translate(0 -64) scale(.42)',o.rook?piece('rook',b):o.fleur?T.fleur(b,undefined,{}):o.crown?T.crown(b,undefined,{}):piece('knight',b))),
pennant:(a='r',b='w')=>L('M0 0 V-96',3)+V('0,-96 54,-86 0,-72',a)+V('0,-90 30,-85 0,-79',b,{flat:1,n:1}),
fleur:(a='y')=>P('M0 -74 C14 -56 12 -42 6 -28 C14 -52 36 -54 34 -36 C32 -26 22 -28 22 -34 C14 -32 10 -24 10 -20 L14 -20 L14 -13 L8 -13 L12 0 L-12 0 L-8 -13 L-14 -13 L-14 -20 L-10 -20 C-10 -24 -14 -32 -22 -34 C-22 -28 -32 -26 -34 -36 C-36 -54 -14 -52 -6 -28 C-12 -42 -14 -56 0 -74Z',a),
crown:(a='y',b='r',o)=>P('M-34 0 L-42 -46 L-22 -26 L0 -56 L22 -26 L42 -46 L34 0Z',a,{nohatch:o.small})+R(-34,-10,68,10,a)+ball(-42,-49,4)+ball(0,-60,5)+ball(42,-49,4)+(o.small?'':E(-18,-5,4,3.5,b,{flat:1})+E(0,-5,4,3.5,'b',{flat:1})+E(18,-5,4,3.5,b,{flat:1})),
coronet:(a='y')=>P('M-34 0 L-36 -26 L-24 -16 L-14 -32 L0 -18 L14 -32 L24 -16 L36 -26 L34 0Z',a)+rep(4,i=>E([-36,-14,14,36][i],[-30,-36,-36,-30][i],4,4,'w',{flat:1})),
throne:(a='r',b='y')=>P('M-28 0 L-28 -100 L-18 -112 L0 -124 L18 -112 L28 -100 L28 0 L20 0 L20 -14 L-20 -14 L-20 0Z',b)+R(-19,-96,38,50,a)+P('M-34 -34 L34 -34 L32 -22 L-32 -22Z',a)+R(-38,-58,10,34,b,{nohatch:1})+R(28,-58,10,34,b,{nohatch:1})+ball(0,-128,5),
helmet:(a='s',b='r')=>P('M-24 0 L-26 -36 C-26 -66 26 -66 26 -36 L24 0 Q0 8 -24 0Z',a)+L('M-22 -32 H26 M0 -30 V2 M8 -18 h1 M14 -18 h1 M8 -10 h1 M14 -10 h1',2.4)+P('M-4 -58 C-40 -86 -56 -40 -40 -24 C-38 -44 -24 -52 -4 -52Z',b),
chair:(a='n')=>R(-16,-74,32,34,a,{tex:'plank'})+R(-19,-36,38,7,a)+L('M-16 -30 V0 M16 -30 V0 M-16 -40 V-30 M16 -40 V-30',4,'q'),
stocks:(a='n')=>R(-44,-62,88,30,a,{tex:'log'})+R(-52,-80,9,80,'q')+R(43,-80,9,80,'q')+E(0,-47,9,9,'k',{flat:1})+E(-25,-47,5,5,'k',{flat:1})+E(25,-47,5,5,'k',{flat:1}),
chain:(a='d')=>rep(5,i=>g(`translate(0 ${-10-i*20}) scale(${i%2?.55:1} 1)`,L('M0 -13 C12 -13 12 13 0 13 C-12 13 -12 -13 0 -13',7)+L('M0 -13 C12 -13 12 13 0 13 C-12 13 -12 -13 0 -13',3.8,a))),
shackle:(a='d')=>L('M-36 -8 C-64 -60 8 -60 -20 -8 M20 -8 C-8 -60 64 -60 36 -8',9)+L('M-36 -8 C-64 -60 8 -60 -20 -8 M20 -8 C-8 -60 64 -60 36 -8',5.5,a)+R(-40,-12,24,9,a)+R(16,-12,24,9,a)+L('M-14 -36 q7 9 14 0 q7 -9 14 0',4)+L('M-14 -36 q7 9 14 0 q7 -9 14 0',1.6,a),
pin:(a='y')=>L('M0 -4 L0 -84',4.5)+L('M0 -4 L0 -84',2,'e')+E(0,-94,13,13,a),
needle:(a='e')=>P('M0 0 L-4 -84 C-4 -98 4 -98 4 -84Z',a,{nohatch:1})+E(0,-85,1.3,6,'k',{flat:1,n:1})+L('M0 -88 C30 -110 50 -60 28 -50 C10 -42 14 -20 40 -18',2,'r'),
nail:(a='d')=>V('-4,-70 4,-70 0,0',a,{nohatch:1})+E(0,-72,15,4.5,a),
hammer:(a='n',b='d')=>P('M-4 0 L-3 -70 L4 -70 L5 0Z',a)+P('M-26 -66 L-26 -90 L14 -90 L30 -78 L14 -66Z',b),
anvil:(a='d')=>P('M-46 -52 L40 -52 L40 -38 C24 -36 14 -30 14 -18 L26 0 L-26 0 L-14 -18 C-14 -30 -20 -34 -28 -36 C-38 -38 -44 -44 -46 -52Z',a),
key:(a='y')=>E(0,-74,17,17,a,{w:2})+E(0,-74,8,8,MODE==='sketch'?'#faf6ea':'#ecdcb6',{flat:1})+R(-4,-58,8,58,a)+R(4,-14,14,7,a,{nohatch:1})+R(4,-28,10,7,a,{nohatch:1}),
lock:(a='y')=>L('M-14 -34 V-50 C-14 -72 14 -72 14 -50 V-34',9)+L('M-14 -34 V-50 C-14 -72 14 -72 14 -50 V-34',5,'s')+R(-24,-38,48,38,a)+E(0,-22,5,5,'k',{flat:1})+V('-2,-20 2,-20 4,-8 -4,-8','k',{flat:1}),
finger:(a='y',b='r')=>L('M0 -50 C34 -50 34 0 0 0 C-34 0 -34 -50 0 -50',10)+L('M0 -50 C34 -50 34 0 0 0 C-34 0 -34 -50 0 -50',6.5,a)+V('0,-48 -13,-62 -7,-72 7,-72 13,-62',b),
brooch:(a='y',b='r')=>E(0,-40,38,38,a)+E(0,-40,26,26,b)+rep(8,i=>{const t=i*Math.PI/4;return E(f1(32*Math.cos(t)),f1(-40+32*Math.sin(t)),4,4,'w',{flat:1,w:1.2})})+L('M-54 -18 L54 -62',4.5)+L('M-54 -18 L54 -62',2,'e'),
gem:(a='r')=>V('0,0 -32,-36 -18,-54 18,-54 32,-36',a)+L('M-32 -36 H32 M-18 -54 L-10 -36 L0 0 L10 -36 L18 -54 M-10 -36 L0 -54 L10 -36',1.3),
coin:(a='y')=>E(0,-22,22,22,a)+E(0,-22,16,16,a,{nohatch:1,w:1.1})+g('translate(0 -13) scale(.28)',T.crown('o',0,{small:1})),
coins:()=>rep(9,i=>E([-26,0,26,-14,14,0,-38,38,-2][i],[-3,-3,-3,-10,-10,-17,-2,-2,-24][i],13,5,'y',{nohatch:1,w:1.4})),
chest:(a='n',o)=>R(-38,-34,76,34,a,{tex:'log'})+P('M-38 -38 C-44 -66 -30 -74 -24 -74 L30 -74 C40 -72 44 -60 38 -38Z',a,{tex:'log'})+P('M-36 -34 C-20 -46 -10 -40 0 -46 C14 -40 24 -46 36 -34Z','y',{nohatch:1})+R(-24,-34,6,34,'y',{flat:1})+R(18,-34,6,34,'y',{flat:1})+R(-6,-32,12,13,'y',{flat:1}),
purse:(a='n',b='y')=>P('M-10 -46 C-44 -30 -40 0 -20 0 L20 0 C40 0 44 -30 10 -46 L18 -60 L8 -56 L0 -62 L-8 -56 L-18 -60Z',a)+L('M-14 -46 Q0 -40 14 -46 M14 -46 q12 2 16 12',2.6,b),
barrel:(a='n')=>P('M-22 0 C-30 -18 -30 -42 -22 -58 L22 -58 C30 -42 30 -18 22 0Z',a,{tex:'plank'})+L('M-27 -16 Q0 -10 27 -16 M-27 -42 Q0 -36 27 -42',4,'k')+E(0,-58,22,5,'n',{nohatch:1}),
pot:(a='y',b='o',o)=>P('M-24 0 C-44 -20 -34 -44 -22 -50 L22 -50 C34 -44 44 -20 24 0Z',b)+R(-24,-58,48,9,b)+P('M-20 -58 Q0 -66 20 -58 L20 -46 Q17 -28 13 -44 Q6 -40 4 -30 Q0 -26 -3 -42 Q-12 -38 -20 -46Z',a,{nohatch:1})+(o.stick?L('M6 -60 L26 -92',5.5)+L('M6 -60 L26 -92',3,'n'):''),
bee:()=>E(0,0,7,5,'y',{flat:1,w:1.3})+L('M-2 -5 V5 M2 -5 V5',1.8)+E(-1,-7,3.5,5,'w',{flat:1,w:1})+E(4,-7,3.5,5,'w',{flat:1,w:1}),
cauldron:(a='k',b='g')=>L('M-28 -10 L-34 4 M28 -10 L34 4',5)+P('M-36 -44 C-50 -10 -24 0 0 0 C24 0 50 -10 36 -44Z',a==='k'?'d':a)+E(0,-44,38,8,b,{nohatch:1})+E(-12,-50,5,5,b,{flat:1})+E(8,-56,7,7,b,{flat:1})+E(18,-46,4,4,b,{flat:1}),
spit:()=>L('M-54 0 L-46 -56 M-38 0 L-46 -56 M54 0 L46 -56 M38 0 L46 -56',4,'q')+K('M-62 -52 H62 M62 -52 V-40',2.6,'d')+P('M-32 -52 C-34 -76 20 -78 34 -58 C40 -46 30 -34 14 -34 C-10 -32 -30 -34 -32 -52Z','o')+L('M-12 -66 q4 10 0 24 M6 -68 q4 12 0 28',1.6)+g('translate(0 4) scale(.62)',T.fire('o',undefined,{})),
fire:(a='o')=>P('M-22 -4 C-36 -26 -16 -34 -18 -54 C-4 -46 -2 -40 -2 -34 C4 -48 2 -60 6 -74 C22 -56 34 -24 20 -4Z',a,{nohatch:1})+P('M-10 -4 C-16 -18 -6 -22 -4 -34 C6 -26 14 -14 8 -4Z','y',{nohatch:1,w:1.2})+L('M-26 0 L24 -8 M-24 -8 L26 0',6.5)+L('M-26 0 L24 -8 M-24 -8 L26 0',3.5,'n'),
brazier:(a='o')=>L('M-10 -26 L-16 0 M10 -26 L16 0 M0 -24 V-2',2.6)+g('translate(0 -36) scale(.6)',T.fire(a,undefined,{}))+V('-20,-42 20,-42 12,-26 -12,-26','d',{nohatch:1}),
torch:()=>V('-4,0 4,0 7,-44 -7,-44','n')+g('translate(0 -40) scale(.66)',T.fire('o',undefined,{}).split('<path d="M-26 0')[0]),
beacon:()=>V('-26,0 -12,-62 12,-62 26,0','n',{tex:'log'})+L('M-26 0 L16 -48 M26 0 L-16 -48',3,'q')+R(-22,-68,44,7,'n')+g('translate(0 -68) scale(.9)',T.fire('o',undefined,{})),
pie:(a='c')=>P('M-44 -16 L-36 0 L36 0 L44 -16Z','s')+P('M-48 -16 C-44 -46 44 -46 48 -16 Q0 -8 -48 -16Z',a)+L('M-14 -30 l4 8 M0 -34 v9 M14 -30 l-4 8',2)+L('M-10 -48 q5 -8 0 -16 q-5 -8 0 -14 M10 -48 q5 -8 0 -16 q-5 -8 0 -14',1.6,'d'),
skewer:()=>L('M0 0 V-150',5.6,INK)+L('M0 0 V-150',3.2,'n')+P('M-6 -146 L0 -166 L6 -146Z','e')+[-40,-72,-104].map(y=>E(0,y,19,15,'g')+E(0,y,5,4,'r')).join(''),
bread:(a='o')=>P('M-44 -8 C-52 -36 -20 -42 0 -42 C24 -42 54 -34 44 -8 C38 2 -38 2 -44 -8Z',a)+L('M-24 -36 q8 10 2 20 M-4 -40 q8 10 2 22 M18 -38 q8 10 2 20',2.4),
grapes:(a='p')=>L('M0 -62 V-50',4,'n')+P('M0 -56 C-26 -74 -34 -50 -22 -44 C-10 -44 -4 -50 0 -56Z','g')+rep(10,i=>{const r=i<4?0:i<7?1:i<9?2:3,k=i-[0,4,7,9][r];return E((k-(3-r)/2)*14,-42+r*12,8,8,a,{nohatch:1,w:1.4})}),
mango:(a='o')=>P('M-26 -18 C-30 -50 10 -62 26 -42 C38 -22 18 0 -2 0 C-16 0 -24 -6 -26 -18Z',a)+L('M18 -48 q4 -8 10 -10',3.4,'n')+P('M26 -56 Q46 -68 56 -54 Q40 -46 26 -56Z','g',{nohatch:1}),
lemon:(a='y')=>P('M-34 -20 C-26 -42 16 -44 26 -24 L36 -20 L27 -14 C16 4 -24 2 -30 -14Z',a)+P('M-20 -36 Q-26 -56 -4 -54 Q-4 -40 -20 -36Z','g',{nohatch:1}),
cake:()=>P('M-34 0 L-34 -26 L34 -26 L34 0Z','i')+P('M-36 -24 Q-26 -14 -18 -24 Q-8 -14 0 -24 Q10 -14 18 -24 Q28 -14 36 -24 L34 -34 L-34 -34Z','w',{nohatch:1})+E(0,-38,5,5,'r',{flat:1}),
cup:(a='w')=>P('M-28 -40 L28 -40 C28 -12 18 0 0 0 C-18 0 -28 -12 -28 -40Z',a)+L('M28 -32 C46 -34 42 -10 22 -12',4)+E(0,-40,28,6,'n',{nohatch:1})+L('M-8 -52 q5 -7 0 -14 M8 -52 q5 -7 0 -14',1.6),
chalice:(a='y',b='g')=>P('M-22 0 C-10 -6 -5 -12 -5 -28 C-26 -36 -30 -56 -28 -74 L28 -74 C30 -56 26 -36 5 -28 C5 -12 10 -6 22 0Z',a)+E(0,-74,28,6,b,{nohatch:1})+E(0,-50,5,6,'r',{flat:1})+(b==='g'?L('M-8 -82 q-6 -8 0 -16 q6 -8 0 -16 M8 -82 q-6 -8 0 -16',1.8,'g'):''),
amphora:(a='o')=>P('M-7 0 L7 0 C30 -26 28 -58 9 -68 L9 -84 L-9 -84 L-9 -68 C-28 -58 -30 -26 -7 0Z',a)+L('M-9 -82 C-28 -84 -28 -62 -20 -58 M9 -82 C28 -84 28 -62 20 -58',4)+L('M-22 -46 H22 M-22 -38 l6 5 6 -5 6 5 6 -5 6 5 6 -5 6 5',1.4),
bottle:(a='g')=>P('M-14 0 L-14 -48 C-14 -58 -6 -58 -6 -68 L-6 -84 L6 -84 L6 -68 C6 -58 14 -58 14 -48 L14 0Z',a)+R(-10,-36,20,22,'w',{nohatch:1})+R(-5,-92,10,9,'n',{flat:1}),
spices:()=>[['r',-44],['y',-16],['g',14],['o',42]].map(([c,x])=>P(`M${x-13} -20 L${x} -44 L${x+13} -20Z`,c)+P(`M${x-16} -20 L${x+16} -20 L${x+12} 0 L${x-12} 0Z`,'n')).join(''),
hat:(a='b',b='r')=>P('M-44 -12 C-40 2 40 2 44 -12 C34 -18 26 -18 22 -18 C24 -58 -24 -58 -22 -18 C-28 -18 -36 -18 -44 -12Z',a)+L('M-22 -20 Q0 -12 22 -20',5,b)+P('M14 -24 C34 -46 40 -74 24 -84 C10 -70 8 -46 14 -24Z',b),
jester:(a='r',b='g')=>P('M-26 0 C-30 -20 -34 -30 -54 -30 C-48 -58 -14 -56 -4 -40 L0 0Z',a)+P('M26 0 C30 -20 34 -30 54 -30 C48 -58 14 -56 4 -40 L0 0Z',b)+P('M-14 -6 C-18 -40 -10 -64 0 -74 C10 -64 18 -40 14 -6Z','y')+ball(-55,-26,5)+ball(55,-26,5)+ball(0,-78,5)+R(-28,-8,56,10,'w',{nohatch:1}),
glove:(a='n')=>P('M-18 0 L-22 -30 C-40 -46 -36 -56 -28 -52 L-16 -42 L-18 -78 C-18 -86 -10 -86 -9 -78 L-7 -56 L-6 -86 C-6 -94 3 -94 3 -86 L4 -56 L7 -82 C8 -90 16 -88 15 -80 L13 -52 L18 -70 C20 -76 27 -74 26 -67 L20 -30 L18 0Z',a)+P('M-26 4 L-22 -14 L20 -14 L26 4Z','w',{nohatch:1}),
scissors:(a='y',b='e')=>V('-4,-40 4,-44 24,-112 16,-108',b,{nohatch:1})+V('4,-40 -4,-44 -24,-112 -16,-108',b,{nohatch:1})+L('M4 -42 L-12 -26 M-4 -42 L12 -26',7)+L('M-18 -30 C-38 -26 -34 4 -18 2 C-2 0 -4 -30 -18 -30 M18 -30 C38 -26 34 4 18 2 C2 0 4 -30 18 -30',7.5)+L('M-18 -30 C-38 -26 -34 4 -18 2 C-2 0 -4 -30 -18 -30 M18 -30 C38 -26 34 4 18 2 C2 0 4 -30 18 -30',4.4,a)+ball(0,-42,3),
bell:(a='y')=>P('M-34 -8 C-22 -18 -24 -38 -20 -54 C-16 -74 16 -74 20 -54 C24 -38 22 -18 34 -8 Q0 2 -34 -8Z',a)+E(0,-2,7,7,a,{flat:1})+L('M0 -70 V-80 M-6 -80 H6',4)+L('M-24 -18 Q0 -10 24 -18',1.3),
belfry:(a='r',b='n')=>L('M-28 0 V-84 M28 0 V-84 M-28 -12 L28 -60',6,'q')+V('-42,-80 0,-112 42,-80',a,{tex:'tile'})+g('translate(0 -26) scale(.66)',T.bell('y',undefined,{})),
candle:(a='w')=>P('M-26 0 C-24 -12 24 -12 26 0Z','y')+R(-9,-62,18,54,a)+P('M-9 -62 L-9 -40 Q-5 -34 -4 -46 L-2 -62Z','w',{flat:1,w:1.2})+P('M0 -94 C14 -78 8 -66 0 -66 C-8 -66 -14 -78 0 -94Z','y',{nohatch:1}),
moth:(a='c')=>P('M0 0 C-10 -26 -40 -30 -36 -10 C-34 4 -14 8 0 4Z',a)+P('M0 0 C10 -26 40 -30 36 -10 C34 4 14 8 0 4Z',a)+E(-20,-10,4,4,'n',{flat:1})+E(20,-10,4,4,'n',{flat:1})+P('M-4 14 C-7 0 -4 -10 0 -12 C4 -10 7 0 4 14Z','n',{flat:1})+L('M-2 -12 q-6 -8 -12 -8 M2 -12 q6 -8 12 -8',1.3),
lantern:(a='y',b='d')=>L('M-12 -66 C-12 -86 12 -86 12 -66',3)+V('-22,-54 0,-70 22,-54',b)+R(-17,-54,34,44,a,{nohatch:1})+R(-21,-10,42,10,b)+L('M-17 -54 V-10 M17 -54 V-10 M0 -54 V-10',2.6)+P('M0 -42 C8 -32 5 -22 0 -22 C-5 -22 -8 -32 0 -42Z','o',{flat:1}),
lamp:(a='d')=>K('M0 0 V-82',3,a)+E(0,-2,10,4,a,{flat:1})+g('translate(0 -78) scale(.6)',T.lantern('y','d',{})),
web:()=>{const q=i=>i*Math.PI/4;let d='';for(let i=0;i<8;i++)d+=`M0 -50 L${f1(52*Math.cos(q(i)))} ${f1(-50+52*Math.sin(q(i)))} `;for(const r of[14,26,38,50])for(let i=0;i<8;i++){const a=q(i),b=q(i+1),m=(a+b)/2;d+=`M${f1(r*Math.cos(a))} ${f1(-50+r*Math.sin(a))} Q${f1(r*.78*Math.cos(m))} ${f1(-50+r*.78*Math.sin(m))} ${f1(r*Math.cos(b))} ${f1(-50+r*Math.sin(b))} `}return L(d,1.3)},
spider:(a='k')=>L('M-6 -12 C-24 -28 -28 -14 -32 0 M-6 -10 C-20 -18 -20 -6 -22 2 M6 -12 C24 -28 28 -14 32 0 M6 -10 C20 -18 20 -6 22 2 M-5 -16 C-20 -36 -32 -30 -38 -14 M5 -16 C20 -36 32 -30 38 -14',2.4)+E(0,-16,12,13,a==='k'?'d':a)+E(0,-3,7,6,a==='k'?'d':a,{flat:1})+E(0,-18,3.5,5,'r',{flat:1}),
cage:(a='y',b='o',o)=>P('M-30 -8 L-30 -56 C-30 -92 30 -92 30 -56 L30 -8Z','none',{flat:1})+(o.lion?g('translate(-8 -9) scale(.56)',T.lion('c',undefined,{})):g('translate(2 -24) scale(.6)',bird(b)))+L('M-30 -56 V-8 M-18 -78 V-8 M-6 -83 V-8 M6 -83 V-8 M18 -78 V-8 M30 -56 V-8 M-30 -44 H30',2.8)+L('M-30 -56 V-8 M-18 -78 V-8 M-6 -83 V-8 M6 -83 V-8 M18 -78 V-8 M30 -56 V-8',1.1,a)+R(-34,-10,68,10,a)+L('M0 -84 V-90 M0 -90 C8 -90 8 -102 0 -102 C-8 -102 -8 -90 0 -90',2.6),
bars:(a='c')=>R(-54,-78,108,8,'d')+g('translate(-10 -8) scale(.82)',T.lion(a,undefined,{}))+R(-54,-10,108,10,'d')+L(rep(8,i=>`M${-50+i*14.3} -72 V-8 `),4.4)+L(rep(8,i=>`M${-50+i*14.3} -72 V-8 `),2,'s'),
trap:()=>V('-50,0 50,0 42,-12 -42,-12','n',{tex:'log'})+L('M-20 -14 V-40 H20 V-14',3.4,'d')+V('18,-14 44,-14 44,-30','y',{nohatch:1})+E(36,-19,2.5,2.5,'o',{flat:1,w:1})+L('M-20 -40 q6 -6 12 0 q6 -6 12 0',2.4,'d'),
cheese:()=>V('-34,0 34,0 34,-26 -34,-8','y')+V('-34,-8 34,-26 10,-40','y',{nohatch:1})+E(8,-7,4,4,'o',{flat:1})+E(24,-14,3.4,3.4,'o',{flat:1}),
snare:(a='c')=>L('M-40 0 C-40 -60 -20 -84 30 -74',5,'n')+L('M30 -74 C34 -50 28 -44 26 -40 M26 -40 C48 -34 46 0 24 0 C4 0 4 -34 26 -40',3.6)+L('M30 -74 C34 -50 28 -44 26 -40 M26 -40 C48 -34 46 0 24 0 C4 0 4 -34 26 -40',1.8,a),
net:(a='c')=>P('M-46 -70 C-20 -84 20 -84 46 -70 C40 -20 20 0 0 0 C-20 0 -40 -20 -46 -70Z',MODE==='sketch'?'none':'#efe2bd',{flat:1})+L(rep(7,i=>`M${-42+i*14} -73 L${-16+i*5.5} -3 `)+'M-44 -56 Q0 -66 44 -56 M-40 -40 Q0 -50 40 -40 M-32 -24 Q0 -32 32 -24 M-22 -10 Q0 -16 22 -10',1.2)+rep(6,i=>E(-42+i*17,-74-(i>0&&i<5?4:0),4.5,3.6,'n',{flat:1,w:1.2})),
hook:(a='e')=>L('M0 -108 V-32 C0 4 -40 4 -36 -30',7)+L('M0 -108 V-32 C0 4 -40 4 -36 -30',3.6,a)+V('-42,-26 -36,-44 -28,-26',a,{flat:1})+E(0,-112,6,6,'none',{flat:1,w:2.4})+L('M0 -20 C22 -14 10 8 30 4 C40 2 38 -10 32 -10',7)+L('M0 -20 C22 -14 10 8 30 4 C40 2 38 -10 32 -10',4,'i'),
anchor:(a='d')=>L('M0 -86 V-6 M-22 -70 H22 M-40 -30 C-34 2 34 2 40 -30',9)+L('M0 -86 V-6 M-22 -70 H22 M-40 -30 C-34 2 34 2 40 -30',5,a)+V('-50,-24 -40,-44 -28,-26',a,{nohatch:1})+V('50,-24 40,-44 28,-26',a,{nohatch:1})+L('M0 -88 C10 -88 10 -106 0 -106 C-10 -106 -10 -88 0 -88',5),
oar:(a='n',o)=>K('M0 -50 V-122',3.6,a)+P('M-4 -54 C-14 -44 -13 -6 0 0 C13 -6 14 -44 4 -54Z',a)+L('M0 -50 V-6',1.1),
boat:(a='n',b='w',o)=>P('M-50 -18 C-34 2 34 2 52 -20 L44 -4 C38 8 -36 8 -42 -4Z',a,{tex:'log'})+(o.row?L('M-10 -16 L-36 10 M10 -16 L36 10',3.4,'q'):L('M0 -14 V-84',3,'q')+P('M4 -82 C40 -60 38 -36 36 -24 L4 -24Z',b)+P('M-4 -72 C-26 -50 -28 -36 -28 -24 L-4 -24Z',b)),
ship:(a='w',b='r',o)=>P('M-72 -30 L-58 -28 L46 -28 L56 -44 L78 -44 C72 -14 56 4 36 4 L-44 4 C-58 -2 -68 -14 -72 -30Z','n',{tex:'log'})+L('M-22 -28 V-122 M28 -28 V-104',4,'q')+P('M-50 -108 Q-20 -114 6 -108 C14 -84 12 -62 4 -46 Q-20 -54 -48 -46 C-40 -66 -40 -88 -50 -108Z',a)+P('M10 -94 Q30 -98 50 -94 C56 -76 54 -62 48 -50 Q30 -56 12 -50 C18 -64 18 -80 10 -94Z',a)+g('translate(-20 -60) scale(.5)',o.queen?piece('queen',b):o.pawn?piece('pawn',b):piece('king',b))+flag(-22,-122,10,b)+flag(28,-104,10,b),
longship:(a='n',b='r')=>P('M-70 -44 C-60 -6 -44 2 0 2 C44 2 60 -6 72 -40 L64 -42 C56 -22 40 -18 0 -18 C-40 -18 -54 -22 -60 -52 C-66 -62 -78 -56 -74 -50Z',a,{tex:'log'})+rep(6,i=>E(-36+i*14,-13,6,6,'ryb'[i%3],{flat:1}))+L('M0 -18 V-96',3.6,'q')+rep(5,i=>P(`M${-35+i*14} -90 L${-21+i*14} -90 L${-19+i*13} -36 L${-32+i*13} -36Z`,i%2?'w':b,{nohatch:1})),
wreck:()=>g('rotate(-16)',P('M-60 -24 C-44 0 30 4 52 -24 L40 0 C30 14 -40 14 -50 0Z','n',{tex:'log'})+L('M-8 -18 V-84 M-8 -62 L22 -70',4,'q')+P('M-6 -60 L20 -66 L12 -40 L2 -46 L-4 -34Z','e')),
ropewheel:(a='c')=>E(0,-26,28,26,a)+E(0,-26,19,18,a,{nohatch:1})+E(0,-26,9,9,'n',{flat:1})+L('M26 -18 C40 -10 40 0 54 -2',4,a),
ladder:(a='n')=>L('M-14 0 L-10 -116 M14 0 L10 -116',6)+L('M-14 0 L-10 -116 M14 0 L10 -116',3,a)+L(rep(8,i=>`M${-13+i*.4} ${-10-i*14} H${13-i*.4} `),3,'q'),
stairs:(a='s')=>P('M-62 0 L-62 -14 L-40 -14 L-40 -30 L-18 -30 L-18 -46 L4 -46 L4 -62 L26 -62 L26 -78 L62 -78 L62 0Z',a)+L('M-40 -14 H62 M-18 -30 H62 M4 -46 H62 M26 -62 H62',1.1),
doorway:(a='n')=>R(-28,-90,56,90,'s',{tex:'brick'})+arch(0,0,38,78)+P('M-19 0 L-19 -58 Q-16 -74 2 -84 L2 8Z',a,{tex:'plank'})+eye(-4,-34,2),
curtain:(a='r',b='y')=>R(-46,-106,92,6,b)+R(-38,-100,76,98,'k',{flat:1})+P('M-44 -100 L-2 -100 C-8 -70 -26 -60 -34 -44 L-28 0 L-44 0Z',a,{tex:'plank'})+P('M44 -100 L2 -100 C8 -70 26 -60 34 -44 L28 0 L44 0Z',a,{tex:'plank'})+ball(-36,-46,4)+ball(36,-46,4),
shutter:(a='g')=>R(-24,-88,48,66,'y',{nohatch:1})+L('M0 -88 V-22 M-24 -56 H24',2.4)+R(-52,-88,26,66,a,{tex:'log'})+g('rotate(12 26 -88)',R(26,-88,26,66,a,{tex:'log'}))+R(-30,-22,60,6,'w',{nohatch:1})+g('translate(0 -20) scale(.7)',T.flowers('r','y',{}).slice(0)),
slit:(a='s')=>P('M-50 0 L-50 -104 L50 -104 L50 0Z',a,{tex:'brick'})+R(-5,-86,10,62,'k',{flat:1})+R(-15,-60,30,8,'k',{flat:1})+g('translate(-4 -56) rotate(-90) scale(.6)',T.arrow('n','r',{})),
mirror:(a='y')=>E(0,-58,34,46,a)+E(0,-58,26,38,'a')+L('M-14 -66 L6 -86 M-10 -50 L14 -76',1.6,'w')+R(-7,-14,14,14,a),
statue:(a='s')=>R(-22,-16,44,16,a)+R(-17,-24,34,8,a)+g('translate(0 -24) scale(1.1)',piece('king',a)),
toppled:(a='s')=>R(-60,-22,36,22,a)+R(-64,-27,44,7,a)+g('translate(-12 -10) rotate(82) scale(1.1)',piece('king',a))+V('-20,0 -12,-10 -4,0',a,{flat:1}),
obelisk:(a='s')=>V('-12,-12 -8,-98 0,-112 8,-98 12,-12',a)+R(-18,-12,36,12,a)+L('M-3 -80 h6 M-3 -66 h6 M-4 -52 h8 M-4 -38 h8',1.5),
coffin:(a='s')=>V('-52,0 52,0 50,-30 -50,-30',a)+V('-56,-30 56,-30 48,-42 -48,-42',a)+g('translate(0 -40) scale(.42)',T.crown('y','r',{})),
skull:(a='w')=>P('M-16 -14 C-34 -48 34 -48 16 -14 L12 -14 L12 0 L-12 0 L-12 -14Z',a)+E(-8,-24,5,5.5,'k',{flat:1})+E(8,-24,5,5.5,'k',{flat:1})+L('M-4 0 v-7 M4 0 v-7 M0 -14 v-4',1.8),
pipe:(a='n')=>g('rotate(-36)',R(-6,-100,12,100,a)+L('M-6 -90 H6 M-6 -10 H6',3,'y')+rep(5,i=>E(0,-22-i*12,2,2,'k',{flat:1,n:1})))+L('M-46 -100 v-22 l14 -4 v22',2.4)+E(-50,-99,5,3.6,'k',{flat:1})+E(-36,-103,5,3.6,'k',{flat:1}),
harp:(a='y')=>P('M-24 0 L-16 -92 C0 -76 14 -96 34 -86 L26 -76 C14 -84 4 -66 -8 -76 L-12 -14 L30 -76 L36 -72 L-8 0Z',a)+L('M-4 -72 V-22 M4 -72 V-34 M12 -76 V-46 M19 -80 V-56',1),
horn:(a='y')=>P('M-40 -38 C-30 -10 10 0 40 -40 L52 -60 L28 -58 C10 -24 -20 -26 -32 -42Z',a)+L('M-30 -40 C-20 -70 20 -76 34 -56',2.4,'r')+L('M58 -66 l8 -6 M60 -56 l10 0 M54 -72 l4 -9',1.7),
whistle:(a='y')=>L('M-28 -66 C-40 -100 30 -104 24 -60',2.4,'r')+P('M-44 -60 L26 -60 C52 -56 50 -14 22 -14 C0 -14 -4 -30 -4 -40 L-44 -40Z',a)+E(20,-38,9,9,'k',{flat:1})+V('-14,-60 0,-60 -6,-48','k',{flat:1}),
scroll:(a='w',b='r')=>P('M-28 -84 L30 -84 L30 -12 L-28 -12Z',a)+P('M-34 -92 L36 -92 C42 -92 42 -80 36 -80 L-34 -80 C-40 -80 -40 -92 -34 -92Z',a)+P('M-34 -14 L36 -14 C42 -14 42 -2 36 -2 L-34 -2 C-40 -2 -40 -14 -34 -14Z',a)+L('M-18 -68 H20 M-18 -58 H20 M-18 -48 H10 M-18 -38 H16',1.5)+E(14,-24,8,8,b,{flat:1}),
book:(a='r',o)=>P('M0 -6 C-16 -16 -36 -14 -50 -8 L-50 -54 C-36 -60 -16 -62 0 -52Z','w')+P('M0 -6 C16 -16 36 -14 50 -8 L50 -54 C36 -60 16 -62 0 -52Z','w')+L('M-42 -46 q16 -6 34 2 M-42 -36 q16 -6 34 2 M-42 -26 q16 -6 34 2 M42 -46 q-16 -6 -34 2 M42 -36 q-16 -6 -34 2 M42 -26 q-16 -6 -34 2',1.2)+P('M-54 -6 C-36 -12 -16 -12 0 -2 C16 -12 36 -12 54 -6 L54 0 C36 -4 16 -4 0 6 C-16 -4 -36 -4 -54 0Z',a,{flat:1}),
scales:(a='y')=>K('M0 -4 V-96',4,a)+E(0,-3,24,5,a)+L('M-46 -86 Q0 -98 46 -86 M-46 -86 L-62 -48 M-46 -86 L-30 -48 M46 -86 L30 -48 M46 -86 L62 -48',2.2)+P('M-64 -48 L-28 -48 C-32 -34 -60 -34 -64 -48Z',a)+P('M28 -48 L64 -48 C60 -34 32 -34 28 -48Z',a)+ball(0,-100,5)+g('translate(-46 -46) scale(.4)',piece('pawn','w'))+g('translate(46 -46) scale(.4)',piece('pawn','k')),
hourglass:(a='n')=>P('M-20 -8 C-20 -32 -4 -34 -4 -42 C-4 -50 -20 -52 -20 -76 L20 -76 C20 -52 4 -50 4 -42 C4 -34 20 -32 20 -8Z','a',{nohatch:1})+P('M-16 -9 Q0 -34 16 -9Z','y',{flat:1})+P('M-14 -62 L14 -62 L2 -46 L-2 -46Z','y',{flat:1})+R(-27,-84,54,8,a)+R(-27,-8,54,8,a),
sundial:(a='s')=>P('M-8 -8 L-6 -40 L6 -40 L8 -8Z',a)+R(-18,-8,36,8,a)+E(0,-44,34,11,a)+V('-4,-46 20,-46 16,-72','y')+L('M-24 -44 l6 1 M-14 -38 l4 -3 M4 -36 v-3 M20 -38 l-4 -3',1.4),
dial:(a='y')=>E(0,-46,46,46,a)+E(0,-46,37,37,'w',{nohatch:1})+L(rep(12,i=>{const t=i*Math.PI/6;return`M${f1(29*Math.cos(t))} ${f1(-46+29*Math.sin(t))} L${f1(34*Math.cos(t))} ${f1(-46+34*Math.sin(t))} `}),2.4)+L('M0 -46 V-74 M0 -46 L18 -38',3.6)+ball(0,-46,4),
crystal:(a='a')=>P('M-26 0 L-18 -18 L18 -18 L26 0Z','y')+E(0,-48,34,34,a)+P('M-16 -60 C-10 -72 4 -74 8 -72 C-4 -66 -10 -60 -12 -52Z','w',{flat:1,n:1})+g('translate(4 -30) scale(.44)',piece('queen','p')),
wheel:(a='n')=>L('M0 -62 C40 -62 40 0 0 0 C-40 0 -40 -62 0 -62',9)+L('M0 -62 C40 -62 40 0 0 0 C-40 0 -40 -62 0 -62',5.4,a)+L('M0 -60 V-2 M-29 -31 H29 M-20 -52 L20 -10 M20 -52 L-20 -10',3.6,'q')+E(0,-31,7,7,a,{flat:1}),
millstone:(a='s')=>E(0,-36,36,36,a)+E(0,-36,8,8,'k',{flat:1})+L(rep(8,i=>{const t=i*Math.PI/4;return`M${f1(12*Math.cos(t))} ${f1(-36+12*Math.sin(t))} L${f1(30*Math.cos(t+.3))} ${f1(-36+30*Math.sin(t+.3))} `}),1.4),
cart:(a='n',b='c')=>P('M-44 -30 L46 -30 L54 -52 L-52 -52Z',a,{tex:'log'})+P('M-46 -52 C-40 -84 40 -84 48 -52Z',b,{tex:'straw'})+L('M52 -38 L84 -24',4,'q')+g('translate(0 0) scale(.56)',T.wheel('n',undefined,{})),
hay:(a='y')=>P('M-42 0 C-52 -40 -24 -84 0 -90 C24 -84 52 -40 42 0Z',a,{tex:'straw'})+L('M0 -90 V-102',3,'n'),
hollowhay:(a='y')=>T.hay(a,undefined,{})+P('M-16 1 C-18 -30 -8 -40 0 -40 C10 -40 18 -30 16 1Z','k',{flat:1})+g('translate(0 0) scale(.5)',piece('bishop','w')),
scarecrow:()=>L('M0 0 V-90 M-38 -66 H38',4.4,'q')+P('M-34 -74 L34 -74 L32 -58 L14 -56 L16 -22 L-16 -22 L-14 -56 L-32 -58Z','b')+E(0,-86,12,12,'c',{nohatch:1})+eye(-4,-88)+eye(4,-88)+V('-22,-94 22,-94 6,-98 0,-118 -8,-98','n'),
maypole:(a='r')=>K('M0 0 V-132',3.6,'w')+rep(6,i=>{const x=-60+i*24;return L(`M0 -126 Q${x*.5} ${-90} ${x} ${-20-Math.abs(x)*.02}`,2.8,'rygbop'[i])})+E(0,-130,18,6,'g',{nohatch:1})+rep(4,i=>E(-13+i*9,-130,3,3,'ryir'[i],{flat:1,w:1})),
target:(a='r')=>L('M-14 -26 L-30 0 M14 -26 L30 0',4.4,'q')+E(0,-48,34,34,'w')+E(0,-48,24,24,a,{nohatch:1})+E(0,-48,14,14,'w',{nohatch:1})+E(0,-48,6,6,'y',{flat:1})+g('translate(2 -46) rotate(74) scale(.42)',g('translate(0 122) ',T.arrow('n','b',{}))),
well:(a='s')=>P('M-26 0 L-26 -28 L26 -28 L26 0Z',a,{tex:'brick'})+E(0,-28,26,7,'k',{flat:1})+L('M-22 -28 V-66 M22 -28 V-66 M-22 -54 H22 M0 -54 V-36',3.4,'q')+V('-36,-62 0,-90 36,-62','r',{tex:'tile'}),
fountain:(a='s')=>P('M-50 -18 L50 -18 L42 0 L-42 0Z',a)+E(0,-18,50,9,'a',{tex:'wave',nohatch:1})+P('M-6 -18 L-4 -50 L4 -50 L6 -18Z',a)+P('M-24 -58 L24 -58 L12 -46 L-12 -46Z',a)+L('M0 -60 C-4 -84 -24 -80 -30 -24 M0 -60 C4 -84 24 -80 30 -24 M0 -60 V-82',2.4,'b'),
signpost:(a='n')=>K('M0 0 V-88',4,a)+V('-4,-84 36,-84 46,-75 36,-66 -4,-66',a,{tex:'log'})+V('4,-58 -36,-58 -46,-49 -36,-40 4,-40',a,{tex:'log'}),
fence:(a='n')=>L('M-66 -8 H66 M-66 -20 H66',3,a)+rep(8,i=>P(`M${-66+i*18} 0 L${-66+i*18} -24 L${-62+i*18} -30 L${-58+i*18} -24 L${-58+i*18} 0Z`,a,{nohatch:1,w:1.3})),
catapult:()=>V('-50,-10 50,-10 54,-20 -46,-20','n')+L('M-20 -18 L0 -58 L20 -18',5,'q')+K('M-34 -20 L34 -92',4,'n')+P('M24 -94 C26 -78 44 -76 48 -94Z','n')+E(36,-98,9,9,'s')+g('translate(-32 4) scale(.42)',T.wheel('n',undefined,{}))+g('translate(32 4) scale(.42)',T.wheel('n',undefined,{})),
board:(a='g',b='w')=>V('-60,0 60,0 46,-52 -46,-52','n',{nohatch:1})+rep(36,i=>{const r=i/6|0,k=i%6,y=q=>-4-q*7.4,x=(q,j)=>(j-3)*(18-q*.72);return V(`${f1(x(r,k))},${f1(y(r))} ${f1(x(r,k+1))},${f1(y(r))} ${f1(x(r+1,k+1))},${f1(y(r+1))} ${f1(x(r+1,k))},${f1(y(r+1))}`,(r+k)%2?a:b,{flat:1,w:.8})}),
pawn:(a='w')=>piece('pawn',a),knight:(a='w')=>piece('knight',a),bishop:(a='w')=>piece('bishop',a),rook:(a='w')=>piece('rook',a),queen:(a='w')=>piece('queen',a),king:(a='w')=>piece('king',a),
fallen:(a='w')=>g('translate(-34 -14) rotate(86)',piece('king',a)),
trail:(a='r')=>L('M-70 0 C-40 -14 -20 10 10 -4 C34 -14 50 4 70 -4',3,a).replace('/>',' stroke-dasharray="9 8"/>'),
tassel:()=>L('M-60 -60 Q-30 -40 0 -58 Q30 -40 60 -60',1.6)+rep(9,i=>{const x=-54+i*13.5,y=-58+12*Math.sin(Math.abs((i%4.5)/4.5)*Math.PI)*.8;return V(`${f1(x-5)},${f1(y)} ${f1(x+5)},${f1(y)} ${f1(x)},${f1(y+12)}`,'rybgo'[i%5],{flat:1,w:1.2})}),
quill:(a='w')=>P('M0 0 C2 -20 10 -36 14 -46 C4 -60 20 -96 44 -106 C50 -80 38 -50 20 -42 C12 -32 6 -18 3 0Z',a)+L('M2 -4 C10 -36 24 -70 42 -102',1.2)+P('M-26 2 L-22 -20 L2 -20 L6 2Z','k',{flat:1}),
// --- animals and people
horse:(a='n',b='q')=>beast(a,{mane:b,h:30,tw:5}),stag:(a='n')=>beast(a,{horn:1,h:32,tail:'none',neck:22}),wolf:(a='d')=>beast(a,{tail:'bush',h:22,tex:'fur'}),fox:(a='o')=>beast(a,{tail:'bush',h:16,b:20,neck:10}),
tiger:(a='o')=>beast(a,{stripe:1,h:20,neck:12,ears:'round',snout:30,tw:5}),lion:(a='c')=>beast(a,{mane:'lion',h:22,snout:30,ears:'round'}),cow:(a='w')=>beast(a,{h:22,neck:12,extra:E(-4,-38,8,6,'n',{flat:1,n:1})+L('M34 -56 q-6 -8 -2 -12 M44 -56 q6 -6 2 -12',2.4)}),
goat:(a='e')=>beast(a,{h:20,b:18,neck:16,extra:L('M30 -58 C22 -66 16 -66 12 -60',3,'q')}),badger:(a='d')=>P('M-44 -4 C-46 -34 -10 -40 10 -32 C30 -34 48 -22 56 -12 L54 -5 L30 -3 L28 2 L16 2 L14 -4 L-20 -4 L-22 2 L-34 2Z',a,{tex:'fur'})+P('M18 -30 C32 -30 48 -20 55 -11 L44 -13 C34 -20 26 -22 16 -20Z','w',{flat:1,w:1.2})+eye(37,-20)+eye(55,-9,2.2),
sheep:()=>leg(-14,0,12,'k',4)+leg(14,0,12,'k',4)+P('M-26 -12 C-38 -22 -28 -40 -16 -38 C-8 -48 12 -46 18 -38 C32 -38 34 -18 24 -12 C12 -4 -14 -4 -26 -12Z','w')+P('M22 -36 C34 -40 44 -28 40 -20 C32 -14 24 -20 22 -36Z','k',{flat:1}),
horsehead:(a='w')=>g('scale(1.5)',piece('knight',a)),
elephant:(a='s',b='r',o)=>leg(-28,0,32,a,14)+leg(18,0,32,a,14)+P('M-44 -24 C-52 -66 -16 -78 6 -74 C26 -80 50 -70 50 -50 C52 -30 58 -10 66 -6 C68 2 54 2 50 -8 C44 -20 42 -30 38 -32 L30 -24Z',a)+P('M14 -66 C34 -70 36 -36 20 -32 C8 -36 6 -60 14 -66Z',a)+eye(40,-54)+P('M42 -34 C50 -28 60 -32 66 -40 C60 -38 52 -40 46 -42Z','w',{flat:1})+leg(-16,2,26,a,13)+leg(6,2,26,a,13)+(o.plain?'':P('M-30 -72 C-16 -80 0 -78 8 -74 L4 -44 L-32 -44Z',b,{nohatch:1})+(o.howdah?R(-28,-94,34,20,'y')+V('-34,-94 -11,-114 12,-94',b):'')),
duck:(a='w')=>bird(a),goose:(a='w')=>bird(a,{neck:26,legs:8}),swan:(a='w')=>bird(a,{neck:40}),raven:(a='d')=>bird(a,{beak:'hook',tail:10,legs:8}),dove:(a='w')=>bird(a,{tail:8,legs:6}),gull:(a='w')=>bird(a,{wing:'s',legs:10}),pelican:(a='w')=>bird(a,{beak:'pouch',neck:22,legs:14}),robin:(a='o')=>g('scale(.6)',bird('n',{head:a,legs:10})),kingfisher:()=>bird('b',{wing:'t',head:'b',beak:'',legs:5,crest:1}),heron:(a='s')=>bird(a,{neck:50,legs:40}),
falcon:(a='n')=>bird(a,{beak:'hook',tail:14,legs:8,wing:'w'}),
peacock:(a='b')=>fan(9,-170,-10,t=>{const x=58*Math.cos(t),y=-22+74*Math.sin(t);return P(`M0 -18 Q${f1(x*.6-8*Math.sin(t))} ${f1(-22+(y+22)*.6)} ${f1(x)} ${f1(y)} Q${f1(x*.6+8*Math.sin(t))} ${f1(-22+(y+22)*.6)} 0 -18Z`,'g',{nohatch:1,w:1.2})+E(f1(x),f1(y),8,8,'t',{flat:1,w:1.3})+E(f1(x),f1(y),3.5,3.5,'y',{flat:1,w:1})})+P('M-16 0 C-22 -22 -6 -30 -5 -44 C-8 -58 9 -58 7 -44 C8 -30 22 -22 16 0Z',a)+eye(-1,-49)+V('-6,-48 -14,-44 -5,-43','y',{flat:1,w:1.2})+L('M0 -56 V-64 M2 -56 L6 -63 M-1 -56 L-5 -63',1.4),
owl:(a='n')=>P('M-22 0 C-32 -24 -28 -54 -22 -66 L-12 -58 L12 -58 L22 -66 C28 -54 32 -24 22 0Z',a)+P('M-12 -2 C-18 -20 -12 -34 0 -36 C12 -34 18 -20 12 -2Z','c',{tex:'tile',nohatch:1})+E(-9,-46,9,9,'w',{nohatch:1})+E(9,-46,9,9,'w',{nohatch:1})+eye(-9,-46,3.6)+eye(9,-46,3.6)+V('-4,-40 4,-40 0,-32','y',{flat:1})+L('M-10 0 v4 M-4 0 v4 M4 0 v4 M10 0 v4',2.2,'o'),
eagle2:(a='k')=>P('M0 -6 C-10 -14 -12 -30 -12 -40 C-30 -28 -50 -28 -64 -60 C-50 -56 -52 -66 -58 -80 C-44 -72 -40 -78 -42 -92 C-28 -84 -16 -76 -10 -62 L-14 -78 C-26 -76 -32 -82 -34 -84 C-28 -96 -8 -96 -4 -80 L0 -66 L4 -80 C8 -96 28 -96 34 -84 C32 -82 26 -76 14 -78 L10 -62 C16 -76 28 -84 42 -92 C40 -78 44 -72 58 -80 C52 -66 50 -56 64 -60 C50 -28 30 -28 12 -40 C12 -30 10 -14 0 -6Z',a==='k'?'d':a)+P('M-14 6 L0 -22 L14 6 L5 2 L0 10 L-5 2Z',a==='k'?'d':a)+g('translate(0 -98) scale(.4)',T.crown('y','r',{}))+eye(-20,-86)+eye(20,-86)+g('translate(0 -24) scale(.36)',T.shield('r','y',{plain:1})),
mouse:(a='s')=>L('M-24 -6 C-50 0 -44 -24 -60 -20',2.2,'i')+P('M-26 0 C-32 -28 6 -32 20 -18 L36 -5 L28 0Z',a)+E(12,-23,7,7,'i',{nohatch:1})+eye(22,-12)+eye(36,-5,2)+L('M30 -4 l10 3 M30 -6 l10 -2',1),
rabbit:(a='c')=>E(-25,-10,6,6,'w',{flat:1})+P('M-24 0 C-32 -28 -4 -34 8 -26 L10 0Z',a)+P('M4 -28 C-4 -46 2 -62 8 -62 C14 -56 12 -44 12 -40 C16 -56 24 -62 28 -56 C28 -46 20 -38 20 -36 C32 -30 30 -16 18 -14 L10 -12Z',a)+eye(20,-27)+eye(29,-22,1.6)+leg(6,0,12,a,7),
frog:(a='g')=>P('M-28 0 C-34 -20 -12 -30 0 -30 C12 -30 34 -20 28 0Z',a)+E(-11,-31,7,7,a,{nohatch:1})+E(11,-31,7,7,a,{nohatch:1})+eye(-11,-32,2.4)+eye(11,-32,2.4)+L('M-14 -17 q14 9 28 0',1.8),
cicada:(a='g')=>P('M0 -60 C-34 -50 -42 -16 -26 2 C-10 -12 -4 -34 0 -60Z','a')+P('M0 -60 C34 -50 42 -16 26 2 C10 -12 4 -34 0 -60Z','a')+P('M-9 -4 C-14 -30 -10 -62 0 -66 C10 -62 14 -30 9 -4 L0 8Z',a,{tex:'log'})+E(-9,-64,5,5,'r',{flat:1})+E(9,-64,5,5,'r',{flat:1})+L('M-4 -70 l-5 -9 M4 -70 l5 -9',1.4),
fish:(a='b')=>P('M-44 -16 C-26 -40 12 -38 28 -18 L46 -34 L42 -16 L46 0 L28 -12 C12 4 -26 4 -44 -16Z',a,{tex:'tile'})+eye(-30,-18,2.4)+L('M-20 -28 q6 11 0 22',1.5),
lobster:(a='r')=>L('M-14 -40 l-16 6 M-14 -30 l-16 8 M-12 -20 l-14 10 M14 -40 l16 6 M14 -30 l16 8 M12 -20 l14 10 M-5 -62 C-10 -90 -24 -96 -34 -98 M5 -62 C10 -90 24 -96 34 -98',2.4,a)+K('M-12 -54 C-24 -60 -30 -66 -30 -72 M12 -54 C24 -60 30 -66 30 -72',4,a)+P('M-30 -70 C-44 -82 -40 -100 -28 -104 L-28 -90 L-20 -102 C-14 -88 -20 -74 -30 -70Z',a)+P('M30 -70 C44 -82 40 -100 28 -104 L28 -90 L20 -102 C14 -88 20 -74 30 -70Z',a)+P('M-15 -34 C-17 -56 -8 -66 0 -66 C8 -66 17 -56 15 -34 L10 -8 L-10 -8Z',a,{tex:'log'})+V('-16,2 -8,-9 8,-9 16,2 0,-1',a,{flat:1})+eye(-4,-61)+eye(4,-61),
cobra:(a='g',b='y')=>K('M-40 -4 C-10 6 30 2 34 -8 C34 -20 -26 -16 -24 -26 C-20 -38 20 -32 6 -50',10,a)+P('M-2 -40 C-26 -60 -18 -92 0 -96 C18 -92 26 -60 2 -40Z',a)+P('M-5 -48 C-14 -62 -8 -76 0 -76 C8 -76 14 -62 5 -48Z',b,{tex:'log',nohatch:1})+eye(-5,-84,2)+eye(5,-84,2)+L('M0 -78 V-70 l-3 5 m3 -5 l3 5',1.5,'r'),
dragonhead:(a='v')=>K('M0 0 C4 -40 -34 -50 -20 -84',18,a)+P('M-34 -84 C-34 -110 0 -114 8 -96 L4 -78 C-4 -74 -12 -78 -20 -76 L-62 -72 L-58 -82 L-34 -88Z',a)+P('M-24 -76 L-58 -62 L-20 -64Z',a,{flat:1})+V('-2,-106 14,-124 8,-98','c',{flat:1})+V('-14,-108 -8,-128 -4,-106','c',{flat:1})+eye(-20,-94,2.6)+P('M-62 -68 C-78 -84 -92 -70 -108 -76 C-98 -62 -106 -56 -98 -48 C-84 -50 -74 -56 -62 -66Z','o',{nohatch:1})+V('12,-60 24,-62 10,-46','r',{flat:1})+V('12,-36 24,-34 8,-22','r',{flat:1}),
dragon:(a='v',b='r')=>P('M6 -56 C24 -110 66 -116 96 -104 L82 -88 L90 -72 L70 -70 L72 -52 L48 -56 L34 -36Z',b)+L('M8 -56 L90 -104 M20 -52 L88 -74 M28 -46 L70 -54',1.5)+P('M-26 -8 C-44 -34 -24 -62 6 -60 C40 -58 48 -30 42 -14 C60 -4 82 -12 88 -30 L98 -22 C92 8 50 12 34 2 L-20 4Z',a,{tex:'tile'})+K('M-18 -44 C-38 -58 -42 -72 -34 -88',13,a)+g('translate(-20 -6) scale(.82)',T.dragonhead(a,undefined,{}).slice(T.dragonhead(a,undefined,{}).indexOf('<path d="M-34 -84')))+leg(-12,4,16,a,10)+leg(24,4,16,a,10),
serpent:(a='g')=>K('M-34 4 C-34 -50 -44 -56 -54 -48',11,a)+P('M-46 -62 C-62 -66 -72 -50 -76 -42 L-54 -42 C-40 -44 -36 -56 -46 -62Z',a)+eye(-54,-54)+rep(2,i=>P(`M${-14+i*36} 4 C${-14+i*36} -26 ${16+i*36} -26 ${16+i*36} 4 L${7+i*36} 4 C${7+i*36} -14 ${-5+i*36} -14 ${-5+i*36} 4Z`,a,{nohatch:1})),
mermaid:()=>P('M-6 -44 C-20 -28 10 -20 24 -24 C40 -28 42 -44 48 -54 L60 -46 L74 -52 C70 -36 58 -36 52 -36 C44 -12 6 0 -14 -12 C-24 -22 -18 -36 -10 -46Z','t',{tex:'tile'})+P('M-12 -44 C-14 -58 -12 -66 -8 -70 L6 -70 C8 -60 8 -52 4 -44Z','#e5bd94')+P('M-14 -70 C-22 -92 4 -100 10 -84 C18 -66 20 -52 14 -40 C6 -46 4 -62 2 -70Z','o')+E(-4,-80,8,9,'#e5bd94',{nohatch:1})+eye(-7,-81)+L('M-10 -64 C-24 -58 -28 -66 -24 -74',4.5)+L('M-10 -64 C-24 -58 -28 -66 -24 -74',2,'#e5bd94'),
lady:(a='a')=>K('M22 0 V-54 L30 -66',9,a)+T.sword('e','y',{up:1}).replace(/^<g transform="[^"]*"/,'<g transform="translate(32 -70) rotate(180) translate(0 88) scale(.96)"')+L('M-46 2 q23 -8 46 0 q23 8 48 0 M-34 10 q20 -6 40 0',1.5,'b'),
man:(a='r',b='w')=>man(a,b),
folk:(a='b',b='y')=>P('M-14 0 L-10 -36 L10 -36 L14 0Z',a)+E(0,-46,9,10,'#e5bd94',{nohatch:1})+P('M-11 -48 C-12 -62 12 -62 11 -48Z',b)+eye(-3,-45,1.3)+eye(4,-45,1.3),
monk:()=>P('M-18 0 C-18 -26 -14 -36 0 -38 C14 -36 18 -26 18 0Z','n')+E(0,-46,10,11,'#e5bd94',{nohatch:1})+P('M-11 -46 C-13 -62 13 -62 11 -46 C6 -52 -6 -52 -11 -46Z','q',{flat:1})+E(0,-57,5,2.6,'#e5bd94',{flat:1})+eye(-4,-45,1.3)+eye(4,-45,1.3)+L('M-15 -18 Q0 -12 15 -18 M6 -16 v11',2,'c'),
acorn:(a='o')=>P('M-22 -42 C-26 -14 -8 -4 0 4 C8 -4 26 -14 22 -42Z',a)+P('M-28 -40 C-30 -64 30 -64 28 -40 Q0 -30 -28 -40Z','n',{tex:'tile'})+L('M0 -58 Q2 -70 10 -74',5,'q')+P('M10 -70 C20 -90 50 -86 56 -70 C46 -58 26 -56 10 -70Z','g',{nohatch:1}),
boot:(a='n')=>P('M-22 -74 L10 -74 L10 -34 C26 -28 42 -26 42 -8 L-20 -8 C-16 -30 -18 -50 -22 -74Z',a)+R(-22,-8,65,7,'q',{flat:1})+R(-26,-80,40,10,'c',{nohatch:1})+L('M10 -54 h-10 M10 -46 h-10 M10 -38 h-9',1.8,'y'),
antler:()=>{const d='M-4 0 C-20 -6 -44 -10 -46 -44 M-34 -14 C-36 -26 -30 -34 -28 -42 M-44 -26 L-58 -36 M-20 -6 C-20 -16 -14 -22 -12 -28 M4 0 C20 -6 44 -10 46 -44 M34 -14 C36 -26 30 -34 28 -42 M44 -26 L58 -36 M20 -6 C20 -16 14 -22 12 -28';return L(d,8)+L(d,4.6,'c')+P('M-10 -6 L10 -6 L7 14 L0 20 L-7 14Z','w')},
wave:()=>P('M-64 4 C-50 -50 -10 -78 24 -60 C48 -46 44 -20 24 -22 C12 -24 14 -38 24 -38 C4 -50 -6 -14 64 4Z','b',{tex:'wave'})+P('M-20 -58 C-2 -76 24 -72 34 -60 C50 -46 44 -20 24 -22 C34 -28 36 -40 24 -46 C8 -56 -8 -56 -20 -58Z','w',{nohatch:1}),
// --- where games are played: the ring, the lists and the table. a and b are the two sides, the option is the fence
ring:(a='r',b='b',o)=>{const k=o.stone?'s':o.hedge?'v':'n',post=(x,y,h)=>o.hedge?E(x,y-h*.4,8,h*.55,k,{nohatch:1}):o.rope?L(`M${x} ${y} v-${h}`,3.4,'q'):P(`M${x-4.5} ${y} L${x-4.5} ${y-h} ${o.stone?`L${x+4.5} ${y-h}`:`L${x} ${y-h-5} L${x+4.5} ${y-h}`} L${x+4.5} ${y}Z`,k,{nohatch:1,w:1.3}),arc=(s,e,h)=>{let r='';const n=o.rope?7:o.stone?17:15;for(let i=0;i<=n;i++){const t=s+(e-s)*i/n;r+=post(f1(104*Math.cos(t)),f1(-26+28*Math.sin(t)),h)}return r};
 const rope=(s,e)=>{let d='';for(let i=0;i<=12;i++){const t=s+(e-s)*i/12;d+=(i?'L':'M')+f1(104*Math.cos(t))+' '+f1(-38+28*Math.sin(t))+' '}return L(d,2.4,'c')};
 return arc(Math.PI,2*Math.PI,15)+(o.rope?rope(Math.PI,2*Math.PI):'')+E(0,-26,102,27,o.grass?'l':o.ice?'#dbe6e4':o.water?'a':'c',{nohatch:1,tex:o.water?'wave':o.grass?'straw':'dot'})+(o.empty?'':g('translate(-28 -14) scale(.82)',man(a,'w'))+g('translate(28 -14) scale(-.82 .82)',man(b,'y')))+arc(.12,1.02,14)+arc(2.12,3.02,14)+(o.rope?rope(.12,1.02)+rope(2.12,3.02):'')+g('translate(-48 0) scale(.5)',T.pennant(a,'w',{}))+g('translate(48 0) scale(-.5 .5)',T.pennant(b,'y',{}))},
lists:(a='r',b='b')=>P('M-132 2 C-120 -24 120 -24 132 2 C120 16 -120 16 -132 2Z','c',{nohatch:1,tex:'dot'})+g('translate(-74 -10)',rider(a,'w'))+g('translate(74 -10) scale(-1 1)',rider(b,'y'))+L('M-96 -6 H96 M-96 -16 H96',5)+L('M-96 -6 H96 M-96 -16 H96',2.6,'w')+rep(9,i=>R(-98+i*24,-22,5,26,i%2?a:b,{flat:1,w:1.3})),
table:(a='g',b='w',o)=>g('translate(0 -28) scale(.72)',T.board(a,b,{}))+g('translate(-20 -44) scale(.46)',piece('king','w'))+g('translate(4 -40) scale(.46)',piece('knight','w'))+g('translate(22 -46) scale(.46)',piece('queen','d'))+R(-46,-28,92,8,'n')+L('M-36 -20 L-42 4 M36 -20 L42 4',5,'q')+g('translate(-66 2)',P('M-16 -26 L16 -26 L16 0 L-16 0Z','n',{tex:'log'})+g('translate(0 -22)',T.folk('r','n',{})))+g('translate(66 2)',P('M-16 -26 L16 -26 L16 0 L-16 0Z','n',{tex:'log'})+g('translate(0 -22)',T.folk('b','y',{}))),
stand:(a='r',b='w')=>R(-46,-52,92,52,'n',{tex:'plank'})+R(-42,-48,84,30,'k',{flat:1})+crowd(-35,-38,9,8.800)+crowd(-31,-26,8,8.800)+rep(7,i=>P(`M${-52+i*15} -52 L${-44+i*12.6} -76 L${-31.400+i*12.6} -76 L${-37+i*15} -52 Q${-44.500+i*15} -45 ${-52+i*15} -52Z`,i%2?b:a,{nohatch:1}))+flag(-44,-76,12,a)+flag(44,-76,12,a),
// --- the twelve places that looked too much like another one (January 2027)
sleigh:(a='r')=>L('M-46 0 H40 Q58 0 56 -16 M-28 0 V-12 M24 0 V-12',5)+L('M-46 0 H40 Q58 0 56 -16 M-28 0 V-12 M24 0 V-12',2.4,'y')+P('M-46 -56 C-34 -50 -30 -34 -14 -32 L24 -32 C34 -32 40 -40 46 -42 C48 -22 36 -12 22 -12 L-28 -12 C-46 -14 -44 -36 -46 -56Z',a)+L('M-34 -24 Q0 -18 34 -24',2,'y'),
triumph:(a='w')=>R(-66,-88,132,90,a,{tex:'brick'})+R(-72,-96,144,10,a)+arch(0,2,38,68)+arch(-46,2,20,44)+arch(46,2,20,44)+R(-60,-116,120,20,a)+[-26,26,-62,62].map(x=>R(x-4,-84,8,84,a,{nohatch:1})).join('')+[-42,-14,14,42].map((x,i)=>g(`translate(${x} -116) scale(.62)`,piece('knight','y'))).join(''),
stupa:(a='w')=>R(-76,-16,152,18,a,{tex:'brick'})+P('M-62 -16 C-66 -86 66 -86 62 -16Z',a)+L('M-60 -32 H60',1.4)+R(-13,-80,26,13,a)+L('M0 -80 V-112',3)+[0,1,2].map(i=>E(0,-90-i*9,15-i*4,3.4,'y',{nohatch:1,w:1.3})).join('')+arch(0,2,24,36),
boxtrap:(a='n')=>L('M31 0 L27 -42',5)+L('M31 0 L27 -42',2.6,'c')+V('-40,0 -65,-41 6,-85 31,-44',a,{tex:'log'})+V('-40,0 31,-44 29,-37 -36,4','k',{flat:1})+g('translate(8 4) scale(.5)',T.gem('y')),
rockhall:(a='s')=>P('M-98 0 L-90 -46 L-76 -62 L-70 -96 L-44 -112 L-20 -138 L16 -128 L40 -134 L66 -98 L82 -84 L88 -40 L98 0Z',a)+L('M-76 -62 L-62 -50 M66 -98 L60 -84 M-20 -138 L-14 -118',1.2)+V('-54,-74 0,-102 54,-74',a,{nohatch:1})+R(-50,-74,100,76,'k',{flat:1})+[-42,-19,19,42].map(x=>R(x-7,-68,14,68,a)+R(x-10,-74,20,7,a,{nohatch:1})).join('')+arch(0,2,20,46,'y'),
hops:(a='l')=>[-60,-30,0,30,60].map((x,i)=>L(`M${x} 0 V${-104+(i%2)*8}`,4.4)+L(`M${x} 0 V${-104+(i%2)*8}`,2,'n')+rep(6,j=>E(x+(j%2?6:-6),-14-j*15,9.5,8,'g',{nohatch:1,w:1.2}))+rep(5,j=>P(`M${x+(j%2?-7:7)} ${-28-j*15} c-5 3 -5 9 0 13 c5 -4 5 -10 0 -13Z`,a,{flat:1,w:1.1}))).join('')+L('M-60 -104 L-30 -96 L0 -104 L30 -96 L60 -104',1.3),
oast:(a='r',b='w')=>hs(30,0,46,40,28,a,'o',{d:34,nodoor:1})+P('M-46 -56 L-46 0 Q-22 8 2 0 L2 -56Z','o',{tex:'brick'})+P('M-51 -54 Q-22 -46 7 -54 L-14 -112 L-30 -112Z',a,{tex:'tile'})+P('M-31 -111 L-34 -124 L-14 -138 L-12 -111Z',b,{nohatch:1})+door(-22,3,15,26),
izba:(a='r',b='n')=>{const shut=(x,y)=>R(x-14,y-17,6,17,'b',{nohatch:1,w:1.2})+R(x+8,y-17,6,17,'b',{nohatch:1,w:1.2})+sq(x,y,15,17)+V(`${x-11},${y-17} ${x},${y-25} ${x+11},${y-17}`,'w',{nohatch:1,w:1.2});
 return V('40,0 92,-13 92,-61 40,-48',b,{sh:.05,tex:'log'})+V('-50,0 -50,-48 -5,-96 40,-48 40,0',b,{tex:'log',sh:.8})+V('-5,-96 47,-109 100,-58 46,-43',a,{tex:'tile',sh:.75})
 +L('M-58 -40 L-5 -96 L48 -40',7)+L('M-58 -40 L-5 -96 L48 -40',4,'w')+rep(5,i=>E(-50+i*9,-43+i*-9.5+4,2.6,2.6,'y',{flat:1,w:1}))+rep(5,i=>E(40-i*9,-43+i*-9.5+4,2.6,2.6,'y',{flat:1,w:1}))
 +shut(-27,-16)+shut(17,-16)+sq(-5,-54,12,14)+R(56,-38,11,15,'y',{nohatch:1,w:1.3})+R(74,-43,11,15,'y',{nohatch:1,w:1.3})+R(56,-118,13,26,'s',{tex:'brick',nohatch:1})+smoke(62,-126)
 +L('M-5 -96 V-110',3)+g('translate(-5 -106) scale(.24)',piece('knight',a))},
bullring:(a='o',b='w')=>{const rx=98,ry=34,cy=-56,pt=(t,k=1)=>[rx*k*Math.cos(t),cy+ry*k*Math.sin(t)];
 return E(0,cy,rx,ry,b)+E(0,cy,rx-7,ry-5,a,{nohatch:1})+E(0,cy+5,rx-17,ry-9,'c',{tex:'dot',nohatch:1})
 +rep(9,i=>{const t=Math.PI*(1.1+.8*i/8),[x,y]=pt(t,.9);return arch(x,y+8,9,13)})
 +[[-62,-42,'w',-1],[-23,-50,'k',-1],[23,-50,'w',1],[62,-42,'k',1]].map(([x,y,c,f])=>g(`translate(${x} ${y}) scale(${.68*f} .68)`,piece('knight',c))).join('')
 +P('M-98 -56 C-92 -12 92 -12 98 -56 L98 -14 C90 30 -90 30 -98 -14Z',b,{tex:'brick'})+P('M-98 -56 C-92 -12 92 -12 98 -56 L98 -48 C92 -3 -92 -3 -98 -48Z',a,{tex:'tile',nohatch:1})
 +[-82,-58,58,82].map(x=>{const y=8-Math.abs(x)*.17;return arch(x,y,15,25)}).join('')
 +[-88,88].map(x=>flag(x,-70,15,x<0?'r':'y')).join('')
 +R(-30,-26,60,42,b,{tex:'brick'})+P('M-34 -24 C-32 -33 -14 -31 -10 -38 Q0 -47 10 -38 C14 -31 32 -33 34 -24Z',a)+arch(0,17,26,36)+P('M-13 17 V-8 L-5 -3 V20Z','r',{tex:'plank',nohatch:1})+P('M13 17 V-8 L5 -3 V20Z','r',{tex:'plank',nohatch:1})},
chhatri:(a='y',b='w')=>{const small=x=>R(x-13,-52,4,34,b,{nohatch:1,w:1.3})+R(x+9,-52,4,34,b,{nohatch:1,w:1.3})+R(x-16,-57,32,6,b,{nohatch:1})+g(`translate(${x} -57)`,roof(0,0,22,'onion',a));
 return V('-92,0 92,0 84,-10 -84,-10',b)+R(-80,-18,160,8,b,{tex:'brick'})+rep(3,i=>R(-17-i*4,-14+i*6,34+i*8,6,b,{nohatch:1,w:1.3}))
 +small(-62)+small(62)+R(-34,-68,68,50,'#b98a72',{nohatch:1})+g('translate(0 -18) scale(.68)',piece('queen','w'))
 +[-38,-22,14,30].map(x=>R(x,-68,8,50,b,{nohatch:1})).join('')+P('M-14 -68 Q-14 -58 -22 -56 V-68Z',b,{nohatch:1,w:1.2})+P('M14 -68 Q14 -58 22 -56 V-68Z',b,{nohatch:1,w:1.2})
 +V('-52,-64 52,-64 42,-74 -42,-74',a,{nohatch:1})+R(-38,-84,76,11,b)+rep(5,i=>V(`${-32+i*16},-78 ${-28+i*16},-82 ${-24+i*16},-78 ${-28+i*16},-74`,'p',{flat:1,w:1}))+roof(0,-84,46,'onion',a)},
gatebridge:(a='b',b='s')=>P('M-128 -2 L-128 -34 C-70 -52 10 -54 62 -50 L62 -2 L34 -2 C32 -34 -8 -34 -12 -2 L-34 -2 C-38 -32 -80 -30 -84 -2Z',b,{tex:'brick'})+P('M-128 -34 C-70 -52 10 -54 62 -50 L62 -58 C10 -62 -70 -60 -128 -42Z',b,{nohatch:1})
 +R(60,-112,60,66,'w',{tex:'brick'})+P('M46 4 L50 -50 H130 L134 4Z',b,{tex:'brick'})+P('M46 -50 H134 V-43 H46Z',b,{nohatch:1})+grid(90,-50,28,38)+win(78,-94,9,13,'y')+win(102,-94,9,13,'y')+wall(56,-110,68,10,'w')+V('58,-118 90,-160 122,-118',a,{tex:'tile'})+ball(90,-163)+flag(90,-164,14,'r')
 +g('translate(-26 -50) scale(.92)',piece('knight','k')),
rope:()=>K('M0 -34 Q30 -2 78 -12',2.6,'c')+E(80,-11,6,3,'c',{nohatch:1,w:1.2}),
hangnet:()=>L('M-73 -120 L0 -104 L73 -120',4)+L('M-73 -120 L0 -104 L73 -120',2,'c')+P('M0 -104 C-12 -84 -46 -66 -42 -34 C-38 -6 38 -6 42 -34 C46 -66 12 -84 0 -104Z',MODE==='sketch'?'none':'#efe2bd',{flat:1})+L('M-9 -92 Q0 -88 9 -92 M-26 -74 Q0 -64 26 -74 M-40 -54 Q0 -40 40 -54 M-42 -34 Q0 -20 42 -34 M0 -104 C-30 -72 -24 -32 -14 -14 M0 -104 C30 -72 24 -32 14 -14 M0 -104 V-13',1.4),
});
// one place: its ground, then its parts from back to front
function draw(key,line,mode){
 MODE=mode;seed(key+line);let gr='l',w=128,up=0,out='';const S=mode==='sketch';
 for(const tok of line.trim().split(/\s+/)){
  if(tok[0]==='^'){const[c,n,u]=tok.slice(1).split(',');gr=c;w=+(n||128);up=+(u||0)/2;continue}
  const m=tok.match(/^([a-z]\w*)(?:@(-?[\d.]+)(?:,(-?[\d.]+))?)?(?:\*(-?[\d.]+))?(?:~(-?[\d.]+))?(?:#(\w)(?:\.(\w))?)?((?:\/\w+)*)$/);
  if(!m||!T[m[1]])throw Error(key+': '+tok);
  const o={};for(const k of m[8].split('/'))if(k)o[k]=1;
  const s=+(m[4]||1);out+=g(`translate(${m[2]||150} ${m[3]||G})${m[5]?` rotate(${m[5]})`:''} scale(${s} ${Math.abs(s)})`,T[m[1]](m[6],m[7],o))}
 const gcol={l:'#bcc48d',c:'#dcc798',s:'#b9ae97',w:'#ebe9dd',a:'#a3c0c0',v:'#98a878',y:'#dcc06f',i:'#cdbb9c'}[gr];
 let d='M',n=18;for(let i=0;i<=n;i++){const t=i/n*2*Math.PI,r=1+(rnd()-.5)*.1;d+=`${i?'L':''}${f1(150+w*r*Math.cos(t))} ${f1(G+4-up+(17+up)*r*Math.sin(t))} `}
 const ground=gr==='0'?'':(S?L(rep(9,i=>`M${f1(150-w+i*w/4.6+rnd()*8)} ${f1(G+6+rnd()*12)} h${f1(10+rnd()*18)} `),1.1):`<path d="${d}Z" fill="${gcol}" opacity=".85" stroke="${gcol}" stroke-width="8" stroke-linejoin="round"/>`+P(`M${150-w*.5} ${G+14} Q150 ${G+2} ${150+w*.86} ${G+1} Q${150+w*.7} ${G+19} ${150-w*.5} ${G+14}Z`,'#8d8760',{flat:1,n:1}).replace('/>',' opacity=".35"/>'))+(gr==='a'?'':L(rep(7,i=>{const x=150-w*.85+rnd()*w*1.7,y=G+9+rnd()*9;return`M${f1(x)} ${f1(y)} l-3 -6 m3 6 v-8 m0 8 l3 -6 `}),1.1,gr==='w'?'d':INK,.75));
 return ground+out}
export {draw,INK,PIECE,L,KEEP,DUELS};
