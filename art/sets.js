// Three boards, each glued together from a light and a dark material, with pieces of the same two and its own sound: walnut (soft), mahogany (wood) and marble (clear). Flat and simple, in the ink of the map, light from the left
import {L,INK} from './draw.js';
const f1=n=>+n.toFixed(1),rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
let a=1;const rnd=()=>(a=a*16807%2147483647)/2147483647,dice=s=>{a=[...s].reduce((h,c)=>h*31+c.charCodeAt(0)|0,7)>>>1||1;for(let i=0;i<5;i++)rnd()};
// one cut of a material on 100 x 100, c: the colour of its marks, o: how strong. Wood: growth lines that flow around an eye, which may lie outside the cut, and pores. Marble: a cloud, a vein with a side arm, a hair
const wood=(c,o)=>{const ex=rnd()*160-30,ey=rnd()*140-20,w=45+rnd()*40,h=7+rnd()*10,p=rnd()*6,s=rnd()*.1-.05,t=5.2+rnd()*2.6;
 return rep(Math.ceil(150/t),i=>{const y=i*t-25+rnd()*2;let d='';for(let x=-4;x<=104;x+=12){const q=y-ey;d+=(d?'L':'M')+x+' '+f1(y+s*x+Math.sin(x/26+p+y/40)*1.3+(q<0?-1:1)*h*Math.exp(-Math.abs(q)/(h*1.9)-((x-ex)/w)**2))}return L(d,f1(.5+rnd()*1.1),c,f1(o*(.5+rnd()*.7)))})
 +L(rep(14,()=>`M${f1(rnd()*100)} ${f1(rnd()*100)}h${f1(2+rnd()*5)}`),.8,c,o)};
const marble=(c,o)=>{const go=(x,y,dx,dy,n)=>{let d=`M${f1(x)} ${f1(y)}`;for(let i=0;i<n;i++){const u=x+dx*(.3+rnd()*.5)+rnd()*8-4,v=y+dy*(.3+rnd()*.5);x+=dx*(.7+rnd()*.6);y+=dy*(.7+rnd()*.6);d+=`Q${f1(u)} ${f1(v)} ${f1(x)} ${f1(y)}`}return d},m=rnd()<.5?1:-1,x=m>0?rnd()*60-20:60+rnd()*50,v=go(x,-8,m*16,23,6);
 return L(go(x,-10,m*17,24,6),13,c,o*.3)+L(v,4.5,c,o*.45)+L(v,1.3,c,o)+L(go(x+m*18,24,-m*12,19,5),.9,c,o*.9)+L(go(rnd()*100,-5,m*9,25,5),.7,c,o*.7)};
// light and dark as [its colour, the colour of its marks], the same for squares and pieces. The dark one is light enough for the ink to show on it. on: how strong the marks are on the board, where they must stay behind the pieces
const MAT={
 soft:{cut:wood,w:['#ead9b6','#a8875a'],b:['#8a6446','#4b301e'],on:.4},
 wood:{cut:wood,w:['#e9c484','#a8763a'],b:['#8e4c36','#51241a'],on:.4},
 clear:{cut:marble,w:['#eceae3','#8d9a9f'],b:['#74858c','#dfe7e8'],on:.28}};
let id=0;
// one piece on a box of 100 x 100, three to eight flat shapes. plain: only the outlines, for a light edge
function body(set,t,c,plain){
 dice(set+t+c);const M=MAT[set],[col,mc]=M[c],dark=c==='b',all=[],g='pg'+id++,marks=`<g id="${g}"${M.cut===wood?' transform="rotate(90 50 50)"':''}>${M.cut(mc,.5)}</g>`; // the grain is there once and runs through all shapes
 const S=(d,x0,x1)=>{const w=x1-x0,k='pz'+id++;all.push(`<path d="${d}"/>`);return`<path d="${d}" fill="${col}"/><clipPath id="${k}"><path d="${d}"/></clipPath><g clip-path="url(#${k})">${all.length<2?marks:`<use href="#${g}"/>`}<path d="M0 0H${f1(x0+w*.3)}V100H0Z" fill="#fff8e6" opacity="${dark?.16:.35}"/><path d="M${f1(x0+w*.68)} 0H100V100H${f1(x0+w*.68)}Z" fill="#2e1a10" opacity="${dark?.24:.16}"/></g>${L(d,3.4)}`};
 const bar=(a,b,y,h)=>S(`M${a+3} ${y}H${b-3}Q${b} ${y} ${b} ${y+h/2}T${b-3} ${y+h}H${a+3}Q${a} ${y+h} ${a} ${y+h/2}T${a+3} ${y}Z`,a,b),ball=(x,y,r)=>S(`M${x-r} ${y}a${r} ${r} 0 1 1 ${r*2} 0a${r} ${r} 0 1 1 ${-r*2} 0Z`,x-r,x+r);
 const stem=(a,y)=>S(`M${50-a} ${y}C${50-a} ${y+20} ${46-a} 73 29 81H71C${54+a} 73 ${50+a} ${y+20} ${50+a} ${y}Z`,29,71)+foot(),foot=()=>bar(22,78,81,11);
 const s={
  p:()=>stem(8,44)+ball(50,31,14.5)+bar(35,65,44,7),
  r:()=>stem(14,40)+S('M25 15H37V23H44V15H56V23H63V15H75V34L67 43H33L25 34Z',25,75),
  n:()=>S('M31 81C30 66 44 62 45 49C39 52 35 51 32 56C28 61 21 60 19 55C17 50 20 46 23 42C27 36 28 31 32 25L35 9L47 17C64 17 76 32 76 54C76 65 74 73 71 81Z',19,76)+foot()+L('M58 28C67 35 70 47 68 64',3)+L('M37 33h.01',6),
  b:()=>stem(8,52)+S('M50 17C60 24 67 33 66 41C65.5 46 62 49 60 52H40C38 49 34.5 46 34 41C33 33 40 24 50 17Z',34,66)+L('M59 30L50 40',3.4)+ball(50,12,5)+bar(34,66,51,7),
  q:()=>stem(11,52)+S('M20 22L34 34L37 15L50 31L63 15L66 34L80 22L70 52H30Z',20,80)+[[20,20],[37,13],[63,13],[80,20]].map(([x,y])=>ball(x,y,4.5)).join('')+bar(30,70,51,7),
  k:()=>stem(11,52)+S('M46.5 5H53.5V11H60V18H53.5V28H46.5V18H40V11H46.5Z',40,60)+S('M50 31C57 23 76 22 76 34C76 42 70 46 69 52H31C30 46 24 42 24 34C24 22 43 23 50 31Z',24,76)+bar(30,70,51,7)}[t]();
 // a thin light edge, so that a dark piece stands out on a dark square
 return plain?all.join(''):`<g fill="none" stroke="#fff6e0" stroke-width="6" stroke-linejoin="round" opacity="${dark?.6:.35}">${all.join('')}</g>${s}`}
const svg=s=>`<svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
// one piece of any set, drawn in full
export const drawn=(set,t,c)=>svg(body(set,t,c));
// the pieces of the chosen board are in the page once (sheet), and every board shows them from there. So a new choice changes all of them at once. edge: a wider light edge around it, drawn, because iPhones leave out a shadow here
export const sheet=set=>[...'wb'].map(c=>[...'pnbrqk'].map(t=>`<g id="pc${c+t}">${body(set,t,c)}</g><g id="pe${c+t}" class="eg">${body(set,t,c,true)}</g>`).join('')).join('');
export const piece=(t,c,edge)=>svg((edge?`<use href="#pe${c+t}"/>`:'')+`<use href="#pc${c+t}"/>`);

// The grain of the 32 light or dark squares, one picture as wide as the board: every square is a cut of its own, edge on edge, without a line between. 8 cuts, each turned over in 4 ways, and each square a touch lighter or darker, with a soft stain as on paper
const cuts=(set,c)=>{dice(set+c);const M=MAT[set],mc=M[c][1];
 const all=`<defs><radialGradient id="g"><stop stop-color="#3a2210" stop-opacity=".08"/><stop offset="1" stop-color="#3a2210" stop-opacity="0"/></radialGradient>${rep(8,i=>`<g id="c${i}">${M.cut(mc,M.on)}<circle cx="${f1(rnd()*100)}" cy="${f1(rnd()*100)}" r="${f1(50+rnd()*40)}" fill="url(#g)"/></g>`)}</defs>`;
 return`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='800' height='800'>${all}${rep(32,i=>{const y=i>>2,x=i%4*2+(c==='w'?y%2:1-y%2),t=rnd()*.13-.065,n=i*5%8,w=i>>3;
  return`<svg x="${x*100}" y="${y*100}" width="100" height="100"><use href="#c${n}" transform="translate(${w&1?100:0} ${w&2?100:0})scale(${w&1?-1:1} ${w&2?-1:1})"/><path d="M0 0H100V100H0Z" fill="${t<0?'#2b170a':'#fffaf0'}" opacity="${Math.abs(t).toFixed(2)}"/></svg>`})}</svg>`)}")`};
// The boards, as names for the styles (lay() in app.js): plain squares, the last move, a chosen square, a good and a bad move, the letters on dark squares, and the grain for light and dark squares
const board=(k,o)=>({ls:MAT[k].w[0],ds:MAT[k].b[0],...o,lt:cuts(k,'w'),dk:cuts(k,'b')});
export const BOARD={
 soft:board('soft',{ll:'#e6cf6c',dl:'#b39a45',sel:'#e89a4c',right:'#9dbb66',wrong:'#d0593f',dc:'#f6e9cd'}),
 wood:board('wood',{ll:'#ddd07a',dl:'#a8954a',sel:'#ee8f3c',right:'#93b45c',wrong:'#dd5b40',dc:'#f6e9cd'}),
 clear:board('clear',{ll:'#f0dc8c',dl:'#c4b05c',sel:'#e5a468',right:'#a3c178',wrong:'#d5725a',dc:'#22180f'})};
