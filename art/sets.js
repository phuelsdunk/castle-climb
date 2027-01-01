// Three boards, each with pieces of its own material and its own sound: felt (soft), wood (on walnut) and marble (clear). The shapes are the same on all of them, and the brush is the one of the map (P in draw.js): one ink, light from the left, shade and hatching on the right
import {P,L,E,INK,brush} from './draw.js';
const f1=n=>+n.toFixed(2);
// the marks of a material, few and faint: loose fibres in felt, growth lines in wood, one soft vein in marble. They get the box of a shape and the dice
const felt=(x,y,w,h,r)=>rep(w*h/170,()=>`M${f1(x+r()*w)} ${f1(y+r()*h)}q${f1(r()*3-1.5)} 2 ${f1(r()*6-3)} ${f1(r()*3)}`);
const wood=(x,y,w,h,r)=>rep(7,i=>{const a=x+w*.44+(i-3)*6.2+r()*2,k=(i-3)*1.1;return`M${f1(a)} ${f1(y-2)}C${f1(a+k+3)} ${f1(y+h*.3)} ${f1(a+k-3)} ${f1(y+h*.65)} ${f1(a+k*1.6)} ${f1(y+h+2)}`});
const marble=(x,y,w,h,r)=>{const a=x+w*(.1+r()*.3),m=x+w*(.45+r()*.15),n=y+h*(.4+r()*.2);return`M${f1(a)} ${f1(y-2)}C${f1(a+w*.02)} ${f1(y+h*.25)} ${f1(m-w*.2)} ${f1(n-h*.1)} ${f1(m)} ${f1(n)}S${f1(m+w*.12)} ${f1(y+h*.85)} ${f1(m+w*.3)} ${f1(y+h+2)}`};
// each side as [its colour, the colour of its marks], then the marks: how wide and how strong. Wood has no hatching: together with the growth lines it looked untidy
const MAT={
 soft:{w:['#f6edd8','#a08a62'],b:['#6b4a36','#c9a888'],marks:felt,wide:1.1,o:.4},
 wood:{w:['#f0cf94','#9a6430'],b:['#74361f','#c88a5c'],marks:wood,wide:1.1,o:.55,nohatch:1},
 clear:{w:['#f4f5f1','#8fa2ab'],b:['#3f5060','#a9bcc8'],marks:marble,wide:2.6,o:.38}};
// one piece on a box of 45 x 45, every part a shape of its own. They are drawn twice as big, so that hatching and shade have the measures of the map. plain: only the outlines, for the light edge
function body(set,t,c,plain){
 const M=MAT[set],[k,mc]=M[c],thin=c==='w'?INK:'#f0dcb4',up=d=>d.replace(/\d*\.?\d+/g,n=>f1(n*2));brush(t+c+set);
 const tex=(x,y,w,h,r)=>w<14||h<14?'':L(M.marks(x,y,w,h,r),M.wide,mc,M.o),own={w:3.2,nohatch:M.nohatch,tex,flat:plain};
 const p=(d,o)=>P(up(d),k,{...own,...o}),e=(x,y,r)=>E(x*2,y*2,r*2,r*2,k,r<4?{...own,nohatch:1}:own),l=(d,w=2.4)=>plain?'':L(up(d),w,thin);
 // the foot; felt is sewn along it
 const foot=(a,b)=>p(`M${a} 36 C${a-1.6} 36.4 ${a-1.8} 41.2 ${a} 41.5 L${b} 41.5 C${b+1.8} 41.2 ${b+1.6} 36.4 ${b} 36 C28 35.3 17 35.3 ${a} 36Z`)+(set==='soft'?l(`M${a+1.5} 38.7 L${b-1.5} 38.7`,1.6).replace('<path','<path stroke-dasharray="4 4.5"'):'');
 return`<g transform="scale(.5)">${{
 p:()=>p('M19 20 C19 27 17 31 13 36 L32 36 C28 31 26 27 26 20Z')+foot(12,33)+e(22.5,13.3,6.7)+p('M16.6 19 C16.2 20 16.4 21.5 17 21.8 L28 21.8 C28.8 21.4 28.8 19.6 28.2 19 C25 18.4 20 18.4 16.6 19Z',{nohatch:1}),
 r:()=>p('M15.4 19 L29.6 19 L30.2 30 L33 36 L12 36 L14.8 30Z')+foot(11,34)+p('M11 6.5 L16.6 6.5 L16.8 10.2 L19.8 10.2 L20 6.5 L25 6.5 L25.2 10.2 L28.2 10.2 L28.4 6.5 L34 6.5 L33.6 15.6 L30 20 L15 20 L11.4 15.600Z'),
 b:()=>p('M19 27 C19 31 17 33 14.5 36 L30.5 36 C28 33 26 31 26 27Z')+foot(12,33)+p('M22.5 8 C30 13 32.5 19 30.5 24 C29.7 26 28 27 27 28 L18 28 C17 27 15.3 26 14.5 24 C12.5 19 15 13 22.5 8Z')+e(22.5,6.2,2.6)+l('M26 13.8 L22.4 19.6',3),
 n:()=>p('M13.8 36 C13.6 28 19.4 26 20 20.5 C17 22 15.5 25 12 25.5 C9 25.8 7 23 8 20.2 C9.5 16.5 13 14 14.5 10 L14.8 4.3 L20.5 8 C29.5 8.8 35 16 34.5 27 C34.4 31 33.6 33 33 36Z')+foot(12,34)+l('M25.5 12.5 C29.5 16 30.6 21 30 28')+`<circle cx="35.4" cy="28" r="3" fill="${thin}"/>`,
 q:()=>p('M15.5 30 L29.5 30 L32 36 L13 36Z')+foot(11,34)+p('M8 14 L14.5 21.5 L17 9 L22.5 20 L28 9 L30.5 21.5 L37 14 L32.6 31 C27 29.8 18 29.8 12.4 31Z')+[[7.5,12.3],[17,7.5],[28,7.5],[37.5,12.3]].map(([x,y])=>e(x,y,2.5)).join(''),
 k:()=>p('M15.5 30 L29.5 30 L32 36 L13 36Z')+foot(11,34)+p('M21 2.3 L24 2.3 L24 5.6 L27.4 5.6 L27.4 8.8 L24 8.8 L24 14 L21 14 L21 8.8 L17.6 8.8 L17.6 5.6 L21 5.600Z',{flat:1})+p('M22.5 16.5 C26 11.5 38.6 11.6 37.5 20 C36.8 24.5 33.5 27 32.6 31 C27 29.8 18 29.8 12.4 31 C11.5 27 8.2 24.5 7.5 20 C6.4 11.6 19 11.5 22.5 16.500Z')+l('M22.5 17 L22.5 25')}[t]()}</g>`}
const svg=s=>`<svg viewBox="0 0 45 45" aria-hidden="true">${s}</svg>`;
// one piece of any set, drawn in full
export const drawn=(set,t,c)=>svg(body(set,t,c));
// the pieces of the chosen board are in the page once (sheet), and every board shows them from there. So a new choice changes all of them at once. edge: a light edge around it, drawn, because iPhones leave out a shadow here
export const sheet=set=>[...'wb'].map(c=>[...'pnbrqk'].map(t=>`<g id="pc${c+t}">${body(set,t,c)}</g><g id="pe${c+t}" class="eg">${body(set,t,c,true)}</g>`).join('')).join('');
export const piece=(t,c,edge)=>svg((edge?`<use href="#pe${c+t}"/>`:'')+`<use href="#pc${c+t}"/>`);

// The boards, as names for the styles (lay() in app.js): colours for plain squares and the last move, for a chosen square, a good and a bad move, and one picture each for light and dark squares, as wide as the board so that neighbours differ
const url=s=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' fill='none'>${s}</svg>`)}")`;
let a=7;const rnd=()=>(a=a*16807%2147483647)/2147483647,rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const weave=c=>`<path d="${rep(200,i=>`M${f1(rnd()*400)} ${f1(rnd()*400)}q${f1(rnd()*8-4)} 5 ${f1(rnd()*16-8)} ${f1(rnd()*8)}`)}" stroke="${c}" stroke-linecap="round"/>`; // loose fibres
// the grain of walnut: growth lines that flow around long eyes [x, y, half width, half height] without crossing, and rings in the eyes. The same lines for both colours, so they run on from square to square
const EYES=[[95,70,105,19],[330,148,110,20],[120,238,115,20],[310,332,105,19]];
const grain=c=>{a=7;return`<g stroke="${c}" stroke-linejoin="round" opacity=".36">${rep(41,i=>{const y=i*10+rnd()*4,p=rnd()*1.8;let d='';
 for(let x=0;x<=400;x+=10){let v=y+Math.sin(x/70+p+y/90)*1.6;for(const[ex,ey,w,h]of EYES){const q=y-ey;v+=(q<0?-1:1)*h*Math.exp(-Math.abs(q)/(h*2.2)-((x-ex)/w)**2)}d+=`${x?'L':'M'}${x} ${f1(v)}`}
 return`<path d="${d}" stroke-width="${f1(.7+rnd()*.6)}"/>`})}${EYES.map(([x,y,w,h])=>rep(3,i=>{const k=(i+.6)*.8/3,l=f1(x-w*k),r=f1(x+w*k),b=h*k*1.7;return`<path d="M${l} ${y}Q${x} ${f1(y-b)} ${r} ${y}Q${x} ${f1(y+b)} ${l} ${y}z"/>`})).join('')}</g>`};
const vein=(c,o)=>`<g stroke="${c}" opacity="${o}">${rep(7,i=>{let x=i*75-90,y=-10,d=`M${f1(x)} ${y}`;while(y<410){const u=x+rnd()*50,v=y+20+rnd()*30;x+=10+rnd()*40;y=v+20+rnd()*30;d+=`Q${f1(u)} ${f1(v)} ${f1(x)} ${f1(y)}`}return`<path d="${d}" stroke-width="${f1(.6+rnd()*2)}"/>`})}</g>`;
export const BOARD={
 soft:{ls:'#f0e4c3',ds:'#9bb07c',ll:'#f2d37a',dl:'#d0b04a',sel:'#e0a067',right:'#a9c47c',wrong:'#d27a5e',lt:url(weave('#3b2a1b12')),dk:url(weave('#2c3f1a22'))},
 wood:{ls:'#dcc39a',ds:'#906b4a',ll:'#d9d27a',dl:'#a3a04a',sel:'#f2a13a',right:'#8fbf5f',wrong:'#d8503a',lt:url(grain('#80603c')),dk:url(grain('#3f2815'))},
 clear:{ls:'#edf0ec',ds:'#93aab5',ll:'#f0dc8c',dl:'#cbb65e',sel:'#e0a067',right:'#a9c47c',wrong:'#d27a5e',lt:(a=2001549499,url(vein('#7e949e',.2))),dk:url(vein('#f2f8fa',.25))}};
