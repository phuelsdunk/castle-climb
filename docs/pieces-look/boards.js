// Wood patterns for the wooden board of today: same colours, only the grain differs. One picture each for the light and the dark squares, as wide as the board (a square is 50).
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
const PATTERN={
 calm:()=>flow(12.500,[],.9),
 bands:()=>flow(25,[],9),
 knots:()=>flow(8.500,KNOT,.9)+rings(KNOT,2),
 arches:()=>flow(10,ARCH,1)+rings(ARCH,3),
 turned:dark=>rep(64,i=>{const x=i%8,y=i>>3,b=rnd()*8-4;return(x+y)%2===dark?`<g transform="${dark?`translate(${x*50} ${y*50})`:`matrix(0 1 1 0 ${x*50} ${y*50})`}">${rep(6,j=>{const v=5+j*8+rnd()*2;return`<path d="M0 ${f(v)}Q25 ${f(v+b)} 50 ${f(v+b*.3)}" stroke-width="${f(.7+rnd()*.5)}"/>`})}</g>`:''}),
 flecks:()=>`<g stroke-linecap="round">${rep(40,i=>rep(13,j=>{const x=j*32+(i%2)*16+rnd()*14-8,w=4+rnd()*8;return`<path d="M${f(x)} ${f(i*10+5+rnd()*4-2)}h${f(w)}" stroke-width="${f(1+rnd()*.6)}"/>`}))}</g>`};
const ink={bands:[.13,.17],flecks:[.38,.42]};
// both colours start from the same number, so the lines run on from square to square
export const IDEAS=Object.fromEntries(Object.entries(PATTERN).map(([k,g])=>{const[l,d]=ink[k]||[.32,.38],draw=(dark,c,o)=>{a=7;return url(`<g stroke="${c}" stroke-linejoin="round" opacity="${o}">${g(dark)}</g>`)};return[k,{...BOARD.wood,lt:draw(0,'#8a5a2a',l),dk:draw(1,'#5a2f14',d)}]}));
