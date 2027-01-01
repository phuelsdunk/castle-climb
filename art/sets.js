// Three boards, each with its own pieces and its own sound: Soft (felt), Wood (carved), Clear (marble). Everything is flat SVG on a 45 x 45 box, x = 0 in the middle.
const INK='#3b2a1b';
// f: the side in the light, s: in the shade, h: where the light falls, l: thin lines, o: the outline, e: the knight's eye, p: the felt under the foot
const MAT={
 soft:{w:{f:'#fbf3df',s:'#dcc9a0',h:'#fffdf5',l:INK,o:INK,e:INK,p:'#a8503a'},b:{f:'#6b4c36',s:'#49311f',h:'#94725a',l:'#dcc3a0',o:'#21150c',e:'#f6e6c6',p:'#a8503a'}},
 wood:{w:{f:'#fcecc8',s:'#deb878',h:'#fff8e4',l:'#6d4522',o:INK,e:INK},b:{f:'#6e3b22',s:'#4b2413',h:'#9b6040',l:'#e0ae7c',o:'#21100a',e:'#f7d9ac'}},
 clear:{w:{f:'#ffffff',s:'#ccd5d8',h:'#ffffff',l:'#33424b',o:'#2b363d',e:'#2b363d'},b:{f:'#43545f',s:'#293740',h:'#8ba1ad',l:'#cfdde3',o:'#131b20',e:'#eef6f8'}}};
// an outline from top to bottom, half of it: "x,y" is a straight line there, "x,y>x,y" a curve over the first point
const side=s=>s.split(' ').map(t=>t.split('>').map(p=>p.split(',').map(Number))),f1=n=>+n.toFixed(2);
// down at a times the half width, up again at b times: -1 and 1 is the whole piece, .35 and 1 its right edge
function ring(s,a,b){const l=side(s),at=(p,k)=>`${f1(p[0]*k)} ${f1(p[1])}`,end=q=>q[q.length-1];let d='M'+at(end(l[0]),b);
 for(const q of l.slice(1))d+=q[1]?`Q${at(q[0],b)} ${at(q[1],b)}`:'L'+at(q[0],b);d+='L'+at(end(l[l.length-1]),a);
 for(let i=l.length-1;i>0;i--){const t=end(l[i-1]);d+=l[i][1]?`Q${at(l[i][0],a)} ${at(t,a)}`:'L'+at(t,a)}return d+'z'}
const fill=(d,c)=>`<path d="${d}" fill="${c}"/>`,shade=(d,m)=>fill(d,m.s)+fill(d,`url(#h${m.l.slice(1)})`),line=(d,c,w=1.5)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
// one turned part: colour, shade on the right, light on the left, ink around it
const turn=(s,m,lit=1)=>{const d=ring(s,-1,1);return fill(d,m.f)+shade(ring(s,.38,1),m)+(lit?fill(ring(s,-.78,-.5),m.h):'')+line(d,m.o)};
const disc=(y,x,h,m)=>turn(`${x-h/2},${y-h/2} ${x},${y-h/2}>${x},${y} ${x},${y+h/2}>${x-h/2},${y+h/2}`,m,0);
const ball=(x,y,r,m)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${m.f}"/>`+fill(`M${x+r*.25} ${y-r*.968}A${r} ${r} 0 0 1 ${x+r*.25} ${y+r*.968}Q${x+r*.75} ${y} ${x+r*.25} ${y-r*.968}z`,m.s)+(r>4?`<ellipse cx="${x-r*.42}" cy="${y-r*.35}" rx="${r*.18}" ry="${r*.34}" fill="${m.h}"/>`:'')+`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${m.o}" stroke-width="1.5"/>`;
const shape=(d,dark,m)=>fill(d,m.f)+(dark?shade(dark,m):'')+line(d,m.o);

const SETS={
 // plump and round, on a felt foot
 soft(t,m){const foot=w=>`<rect x="${-w+.8}" y="38.6" width="${2*w-1.6}" height="3.4" rx="1.2" fill="${m.p}" stroke="${m.o}" stroke-width="1.3"/>`+turn(`${w*.66},32.6 ${w},33.4>${w},39`,m,0);
  return{
  p:()=>foot(11)+turn('3.6,20 4.2,28>8,33.4',m)+disc(20.4,7,3,m)+ball(0,12.6,6.8,m),
  r:()=>foot(12.6)+turn('7,17 6.6,26>9.2,33.4',m)+shape('M-11 6H-5.6V9.6H-2.8V6H2.8V9.6H5.6V6H11V14.5Q11 18.4 7.4 18.4H-7.4Q-11 18.4 -11 14.5z','M5.6 6H11V14.5Q11 18.4 7.4 18.4H3Q5.6 14 5.6 9.6z',m)+line('M-10.4 13.4H10.4',m.l,1.1),
  b:()=>foot(12)+turn('3.8,24 4.4,29>8.6,33.4',m)+turn('0,6 9.6,12.5>7.8,19 7,22.4>4,24',m)+disc(24.6,7.4,3,m)+ball(0,5,2.5,m)+line('M4.4 11.6L.6 17.2',m.l,1.7),
  n:()=>foot(12.6)+shape('M-9 33.4C-9.5 26.5 -2.6 24.6 -1.6 19.6C-4.4 20.8 -6 24 -9.4 24C-12.8 24 -14.4 20.6 -13 17.8C-11.4 14.8 -9 13.4 -7.6 9.6L-7.2 4L-2.2 7.2C8 7 12.6 15 11.4 24.4C11 28 10 30.6 9.4 33.4z','M1.4 7.6C9 9 12.4 15.6 11.4 24.4C11 28 10 30.6 9.4 33.4H2.8C7.6 25 8 15 1.4 7.6z',m)+line('M-.6 11.4Q4.6 15 4.4 22.6',m.l,1.2)+`<circle cx="-4.800" cy="13.600" r="1.500" fill="${m.e}"/><circle cx="-10.800" cy="19.800" r=".8" fill="${m.e}"/>`,
  q:()=>foot(13)+turn('6.4,25 6,29>9.6,33.4',m)+shape('M-13 11.6Q-9.4 16 -8 16.4Q-7 12 -5.8 8.4Q-2.600 13.400 0 15Q2.600 13.400 5.800 8.400Q7 12 8 16.400Q9.400 16 13 11.600L8.400 24.600H-8.400z','M8 16.400Q9.400 16 13 11.600L8.400 24.600H3Q6.400 20 5.800 8.400Q7 12 8 16.400z',m)+disc(25,9,3.2,m)+[[-13,10.4],[-5.8,7],[5.8,7],[13,10.4]].map(([x,y])=>ball(x,y,2.3,m)).join('')+ball(0,12.600,2.3,m),
  k:()=>foot(13)+turn('6.400,25 6,29>9.600,33.400',m)+shape('M-1.500 1.200H1.500V3.800H4.200V6.800H1.500V10.500H-1.500V6.800H-4.200V3.800H-1.500z','',m)+shape('M0 12.600C2.400 8.600 12.800 9.200 12 16.400C11.600 20 9 22.400 8.400 24.600H-8.400C-9 22.400 -11.600 20 -12 16.400C-12.800 9.200 -2.400 8.600 0 12.600z','M5.400 10.200C9.600 9.800 12.500 12 12 16.400C11.600 20 9 22.400 8.400 24.600H3C7 20 7.600 14.600 5.400 10.200z',m)+line('M0 12.600V23',m.l,1.2)+disc(25,9,3.2,m)}[t]()},
 // cut with a knife: flat faces, hard corners
 wood(t,m){const foot=w=>turn(`${w-2.6},33 ${w},36 ${w},41.6`,m,0)+line(`M${-w} 36H${w}`,m.l,1)+line(`M${-w*.6} 39.2H${-w*.1}M${w*.15} 38.6H${w*.3}`,m.l,.8);
  const cut=(s,m)=>turn(s,m,0);return{
  p:()=>foot(10.6)+cut('3.4,19 6.6,33',m)+cut('3,6 6.4,10 6.4,15 3,19.4',m)+cut('6.4,19 6.4,22',m),
  r:()=>foot(12)+cut('7.4,16 8.6,33',m)+shape('M-11 5H-5.400V9H-2.600V5H2.600V9H5.400V5H11V14L8 17.400H-8L-11 14z','M5.400 5H11V14L8 17.400H3.600L5.400 9z',m)+line('M-4.200 22.600H.6M-1.600 27.400H4',m.l,1),
  b:()=>foot(11.4)+cut('4.400,24 7.400,33',m)+cut('0,3.600 7.800,13.600 6,22.600',m)+line('M0 8.400V19.400M-3.400 13.600H3.400',m.l,1.5)+cut('7.400,22.600 7.400,25.800',m),
  n:()=>foot(12)+shape('M-9 33L-7.600 27.400L-.8 20.600L-6.200 21.600L-9.600 24.800L-13.200 21.800L-12.600 17.400L-7.400 10.600L-6.800 4L-2 7.400L5 9L9.800 15L10.800 23L9.400 33z','M1.600 8.200L5 9L9.800 15L10.800 23L9.400 33H3L6 24L5.400 15.600z',m)+line('M5.200 9.400L1.600 12.400M9.400 15L4.600 17M10.400 21L5.600 21.800M10.400 27L5.400 26.600',m.l,1.1)+`<path d="M-6.400 12.800L-3 13.400L-5.400 15.200z" fill="${m.e}"/><path d="M-11.600 20.200h1.600" stroke="${m.e}" stroke-width="1.300"/>`,
  q:()=>foot(12.4)+cut('6,25 8.600,33',m)+shape('M-12.800 8.600L-7.400 15.400L-5.400 5.600L0 13.800L5.400 5.600L7.400 15.400L12.800 8.600L8.600 23H-8.600z','M5.400 5.600L7.400 15.400L12.800 8.600L8.600 23H3.400z',m)+line('M-7.400 19.400H7.400',m.l,1.1)+cut('9,22.600 9,26',m),
  k:()=>foot(12.4)+cut('6,25 8.600,33',m)+shape('M-1.700 1H1.700V3.800H4.600V7H1.700V11H-1.700V7H-4.600V3.800H-1.700z','',m)+shape('M-10.800 12L-5 10H5L10.800 12L8.600 23H-8.600z','M5 10L10.800 12L8.600 23H3.600z',m)+line('M-9.400 19.400H9.400M-3.200 12.800L0 16.400L3.200 12.800',m.l,1.1)+cut('9,22.600 9,26',m)}[t]()},
 // tall and slim, with sharp rings and a bright edge
 clear(t,m){const foot=w=>turn(`${w*.62},33.400 ${w*.72},36>${w-.6},36.600 ${w},38>${w},41.600`,m,0)+line(`M${-w+.8} 38.400H${w-.8}`,m.l,.9);
  return{
  p:()=>foot(10.400)+turn('2.400,18 2.600,28>6.400,34',m)+disc(19.400,5.800,2.2,m)+ball(0,12.400,5.600,m),
  r:()=>foot(11.800)+turn('6,16 4.600,26>7.800,34',m)+shape('M-9.600 6H-5V9H-2.400V6H2.400V9H5V6H9.600L8.800 14.600H-8.800z','M5 6H9.600L8.800 14.600H3.800L5 9z',m)+disc(15.600,7.600,2.2,m),
  b:()=>foot(11.200)+turn('2.800,23 3,30>7,34',m)+turn('0,6 7.400,13.400>5.400,18.600 4.600,20.600>3,22',m)+disc(22.600,6.200,2.200,m)+disc(25.400,4.800,1.800,m)+ball(0,4.600,2,m)+line('M3.800 11L.8 16.400',m.l,1.5),
  n:()=>foot(11.800)+shape('M-7.400 34C-8 27.600 -1.200 25 -.8 19C-3.400 20.400 -5.400 22.400 -8.400 23.400L-11.400 22.800L-12.200 19.400C-10.400 16 -7.800 13.800 -6.400 10L-6.800 3.400L-2 7.200C6.800 7.200 10.800 14.600 9.800 23C9.400 27.400 7.800 30.400 7.400 34z','M1.400 7.600C8 9 10.600 15.400 9.800 23C9.400 27.400 7.800 30.400 7.400 34H2.400C6.400 25 6.800 15 1.400 7.600z',m)+line('M-1 10.400C3.200 13 4.400 18 3.600 24.400M-11.400 21.400L-8.600 20.400',m.l,1)+`<circle cx="-4.200" cy="13.400" r="1.300" fill="${m.e}"/>`,
  q:()=>foot(12.200)+turn('4,23 3.800,30>7.800,34',m)+shape('M-11.400 9.400L-7 14.400L-4.400 7.600L0 13.400L4.400 7.600L7 14.400L11.400 9.400L6.400 21.400H-6.400z','M4.400 7.600L7 14.400L11.400 9.400L6.400 21.400H2.400Q5 16 4.400 7.600z',m)+disc(22.400,7.400,2.200,m)+disc(25.200,5.800,1.800,m)+[[-11.400,8.400],[-4.400,6.400],[4.400,6.400],[11.400,8.400]].map(([x,y])=>ball(x,y,1.700,m)).join(''),
  k:()=>foot(12.200)+turn('4,23 3.800,30>7.800,34',m)+shape('M-1.300 1H1.300V3.600H3.800V6.200H1.300V10H-1.300V6.200H-3.800V3.600H-1.300z','',m)+turn('0,8.800 6,9>9.400,12.600 6.200,21.400',m)+line('M-8.400 13Q0 16.400 8.400 13',m.l,1)+disc(22.400,7.400,2.200,m)+disc(25.200,5.800,1.800,m)}[t]()}};
const body=(set,t,c)=>`<g transform="translate(22.500)" stroke-linejoin="round" stroke-linecap="round">${SETS[set](t,MAT[set][c])}</g>`;
// the hatching, named after its colour, so that the same name is always the same picture
const hatch=(set,c)=>{const l=MAT[set][c].l;return`<pattern id="h${l.slice(1)}" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><path d="M0 1.1H2.2" stroke="${l}" stroke-width=".5" opacity=".38"/></pattern>`};
const svg=s=>`<svg viewBox="0 0 45 45" aria-hidden="true">${s}</svg>`;
// one piece of any set, drawn in full
export const drawn=(set,t,c)=>svg(hatch(set,c)+body(set,t,c));
// the pieces of the chosen board are in the page once (sheet), and every board shows them from there. So a new choice changes all of them at once. edge: a light edge around it, drawn, because iPhones leave out a shadow here
export const sheet=set=>[...'wb'].map(c=>hatch(set,c)+[...'pnbrqk'].map(t=>`<g id="pc${c+t}">${body(set,t,c)}</g><g id="pe${c+t}" class="eg">${body(set,t,c)}</g>`).join('')).join('');
export const piece=(t,c,edge)=>svg((edge?`<use href="#pe${c+t}"/>`:'')+`<use href="#pc${c+t}"/>`);

// The boards, as names for the styles (lay() in app.js): colours for plain squares and the last move, for a chosen square, a good and a bad move, and one picture each for light and dark squares, as wide as the board so that neighbours differ
const url=s=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' fill='none'>${s}</svg>`).replaceAll("'",'%27')}")`;
let a=7;const rnd=()=>(a=a*16807%2147483647)/2147483647,rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const weave=c=>`<path d="${rep(200,i=>`M${f1(rnd()*400)} ${f1(rnd()*400)}q${f1(rnd()*8-4)} 5 ${f1(rnd()*16-8)} ${f1(rnd()*8)}`)}" stroke="${c}" stroke-linecap="round"/>`; // loose fibres
const grain=(c,o)=>`<g stroke="${c}" opacity="${o}">${rep(64,i=>{const y=i*6.25+rnd()*4;let d=`M0 ${f1(y)}`,x=0;while(x<400){const n=x+40+rnd()*60;d+=`Q${f1((x+n)/2)} ${f1(y+rnd()*5-2.5)} ${f1(n)} ${f1(y+rnd()*2-1)}`;x=n}return`<path d="${d}" stroke-width="${f1(.6+rnd()*.9)}"/>`})}</g>`;
const vein=(c,o)=>`<g stroke="${c}" opacity="${o}">${rep(7,i=>{let x=i*75-90,y=-10,d=`M${f1(x)} ${y}`;while(y<410){const u=x+rnd()*50,v=y+20+rnd()*30;x+=10+rnd()*40;y=v+20+rnd()*30;d+=`Q${f1(u)} ${f1(v)} ${f1(x)} ${f1(y)}`}return`<path d="${d}" stroke-width="${f1(.6+rnd()*2)}"/>`})}</g>`;
export const BOARD={
 soft:{ls:'#f0e4c3',ds:'#9bb07c',ll:'#f2d37a',dl:'#d0b04a',sel:'#e0a067',right:'#a9c47c',wrong:'#d27a5e',lt:url(weave('#3b2a1b12')),dk:url(weave('#2c3f1a22'))},
 wood:{ls:'#e2c187',ds:'#b57f4a',ll:'#d9d27a',dl:'#a3a04a',sel:'#f2a13a',right:'#8fbf5f',wrong:'#d8503a',lt:url(grain('#8a5a2a',.3)),dk:url(grain('#5a2f14',.36))},
 clear:{ls:'#edf0ec',ds:'#93aab5',ll:'#f0dc8c',dl:'#cbb65e',sel:'#e0a067',right:'#a9c47c',wrong:'#d27a5e',lt:url(vein('#7e949e',.2)),dk:url(vein('#f2f8fa',.25))}};
