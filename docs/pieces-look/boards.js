// Kinds of wood for the wooden board, in the style of today: each has its own colours and its own grain. One picture each for the light and the dark squares, as wide as the board (a square is 50).
// Turned down before: other kinds of boards (chiselled, inlaid, planks, painted, walnut, birch, burnt, parquet, diamonds)
import {BOARD} from '../../art/sets.js';
const url=s=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' fill='none'>${s}</svg>`)}")`;
let a;const f=n=>+n.toFixed(1),rnd=()=>(a=a*16807%2147483647)/2147483647,rep=(n,g)=>Array.from({length:n},(_,i)=>g(i)).join('');
// growth lines that flow around eyes [x, y, half width, half height] and never cross
const flow=(gap,eyes,wide)=>rep(Math.round(400/gap)+1,i=>{const y=i*gap+rnd()*gap*.4,p=rnd()*6;let d='';
 for(let x=0;x<=400;x+=10){let v=y+Math.sin(x/70+p*.3+y/90)*1.600;for(const[ex,ey,w,h]of eyes){const q=y-ey;v+=(q<0?-1:1)*h*Math.exp(-Math.abs(q)/(h*2.200))*Math.exp(-(((x-ex)/w)**2))}d+=(x?'L':'M')+x+' '+f(v)}
 return`<path d="${d}" stroke-width="${f(wide*(.7+rnd()*.6))}"/>`});
const rings=(eyes,n)=>eyes.map(([x,y,w,h])=>rep(n,i=>{const k=(i+.6)/n*.8,W=w*k,H=h*k;return`<path d="M${f(x-W)} ${y}Q${x} ${f(y-H*1.700)} ${f(x+W)} ${y}Q${x} ${f(y+H*1.700)} ${f(x-W)} ${y}z" stroke-width="1"/>`})).join('');
const KNOT=[[78,118,26,7],[318,66,24,6],[222,262,28,8],[92,338,24,6],[352,318,26,7]],ARCH=[[95,70,105,19],[330,148,110,20],[120,238,115,20],[310,332,105,19]];
const GRAIN={
 calm:()=>flow(12.500,[],.9),
 bands:()=>flow(25,[],9),
 knots:()=>flow(8.500,KNOT,.9)+rings(KNOT,2),
 arches:()=>flow(10,ARCH,1)+rings(ARCH,3),
 flecks:()=>`<g stroke-linecap="round">${rep(40,i=>rep(13,j=>{const x=j*32+(i%2)*16+rnd()*14-8,w=4+rnd()*8;return`<path d="M${f(x)} ${f(i*10+5+rnd()*4-2)}h${f(w)}" stroke-width="${f(1+rnd()*.6)}"/>`}))}</g>`};
// light and dark squares, the ink of the grain on each, how strong it is, and the grain
const WOOD={
 oak:['#e5c88f','#ab7f48','#8a5f2a','#583614',.36,'arches'],
 walnut:['#dcc39a','#906b4a','#80603c','#3f2815',.36,'arches'],
 cherry:['#ebcb9e','#b97850','#a8623a','#6d2f16',.34,'calm'],
 maple:['#f1e0bb','#cb9f6a','#b58a52','#8a5c2c',.18,'bands'],
 beech:['#ecd0a6','#c18d61','#a06a3c','#6b3d1e',.4,'flecks'],
 pine:['#f0d798','#c9954f','#b07a34','#7a4a1a',.4,'knots']};
// both colours start from the same number, so the lines run on from square to square
export const IDEAS=Object.fromEntries(Object.entries(WOOD).map(([k,[ls,ds,l,d,o,g]])=>{const draw=c=>{a=7;return url(`<g stroke="${c}" stroke-linejoin="round" opacity="${o}">${GRAIN[g]()}</g>`)};return[k,{...BOARD.wood,ls,ds,lt:draw(l),dk:draw(d)}]}));
