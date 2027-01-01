// Mockup, not in the app: three boards glued together from two materials, and flat, simple pieces cut from the same two. Ink and watercolour as on the map, light from the left
const INK='#33231a',f=n=>+n.toFixed(1),rep=(n,g)=>Array.from({length:n},(_,i)=>g(i)).join('');
let a=1;const seed=s=>{a=[...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261)%2147483646+1;for(let i=0;i<5;i++)rnd()},rnd=()=>(a=a*16807%2147483647)/2147483647;
const line=(d,c,w,o=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
// one cut of each material on 100 x 100. Wood: growth lines around an eye that may lie outside the cut, and pores. Marble: clouds, one vein with side arms, hair veins
const wood=(c,o)=>{const ex=rnd()*160-30,ey=rnd()*140-20,w=45+rnd()*40,h=7+rnd()*10,p=rnd()*6,s=rnd()*.1-.05,t=5.2+rnd()*2.6;
 return rep(Math.ceil(150/t),i=>{const y=i*t-25+rnd()*2;let d='';for(let x=-4;x<=104;x+=9){const q=y-ey;d+=(d?'L':'M')+x+' '+f(y+s*x+Math.sin(x/26+p+y/40)*1.3+(q<0?-1:1)*h*Math.exp(-Math.abs(q)/(h*1.9)-((x-ex)/w)**2))}return line(d,c,.5+rnd()*1.1,f(o*(.5+rnd()*.7)*10)/10)})
 +line(rep(16,()=>`M${f(rnd()*100)} ${f(rnd()*100)}h${f(2+rnd()*5)}`),c,.8,o)};
const marble=(c,o)=>{const go=(x,y,dx,dy,n)=>{let d=`M${f(x)} ${f(y)}`;for(let i=0;i<n;i++){const u=x+dx*(.3+rnd()*.5)+rnd()*8-4,v=y+dy*(.3+rnd()*.5);x+=dx*(.7+rnd()*.6);y+=dy*(.7+rnd()*.6);d+=`Q${f(u)} ${f(v)} ${f(x)} ${f(y)}`}return d},m=rnd()<.5?1:-1,x=m>0?rnd()*60-20:60+rnd()*50;
 return line(go(x-10,-10,m*17,24,6),c,13,o*.3)+line(go(x,-8,m*16,23,6),c,4.5,o*.45)+line(go(x,-8,m*16,23,6),c,1.3,o)+line(go(x+m*18,24,-m*12,19,5),c,.9,o*.9)+line(go(rnd()*100,-5,m*9,25,5),c,.7,o*.7)};
// light and dark: [the colour, the colour of its marks, how strong]. Squares and pieces use the same. The dark one is light enough for the ink to show on it
export const MAT={
 walnut:{name:'Walnut',pair:'Walnut and maple',cut:wood,l:['#ead9b6','#a8875a',.5],d:['#8a6446','#4b301e',.5]},
 mahogany:{name:'Mahogany',pair:'Mahogany and honey-coloured oak',cut:wood,l:['#e9c484','#a8763a',.5],d:['#8e4c36','#51241a',.5]},
 marble:{name:'Marble',pair:'White and slate grey marble',cut:marble,l:['#eceae3','#8d9a9f',.5],d:['#74858c','#dfe7e8',.55]}};
let id=0;
const clip=(d,s)=>{const k='n'+id++;return`<clipPath id="${k}"><path d="${d}"/></clipPath><g clip-path="url(#${k})">${s}</g>`};
// the whole board, 800 x 800: every square its own cut, a touch lighter or darker, edge on edge
export const board=k=>{seed(k);const M=MAT[k];return rep(64,i=>{const x=i%8,y=i>>3,[c,m,o]=M[(x+y)%2?'d':'l'],t=rnd()*.13-.065;
 return`<g transform="translate(${x*100} ${y*100})"><path d="M0 0H100.500V100.500H0Z" fill="${c}"/>${clip('M0 0H100.500V100.500H0Z',M.cut(m,o*(M.cut===wood?.8:.55))+`<path d="M0 0H101V101H0Z" fill="${t<0?'#2b170a':'#fffaf0'}" opacity="${f(Math.abs(t)*100)/100}"/>`)}</g>`})};

// one piece on 100 x 100: three to five flat shapes, each with one light, one shade and a bold ink line, as simple as those in the app
// for the dark pieces, mark: the lines inside (cream, ink, tone: a lighter tone of the material, or cut: ink with a light rim, like a carved groove). edge: the line around (cream, tone or none)
export function piece(k,t,c,mark='cream',edge='cream'){
 seed(k+t+c);const M=MAT[k],[col,mc,o]=M[c==='w'?'l':'d'],dark=c==='b',all=[],tone={walnut:'#c39a72',mahogany:'#cf8a68',marble:'#b4c3c8'}[k];
 const mk=(d,w)=>!dark||mark==='ink'?line(d,INK,w):mark==='cut'?`<g transform="translate(1.5 1.3)">${line(d,tone,w)}</g>`+line(d,INK,w):line(d,mark==='tone'?tone:'#f3e2c2',w);
 const tex=M.cut===wood?`<g transform="rotate(90 50 50)">${M.cut(mc,o)}</g>`:M.cut(mc,o);
 const S=(d,x0,x1)=>{const w=x1-x0;all.push(d);return`<path d="${d}" fill="${col}"/>`+clip(d,tex+`<path d="M0 0H${f(x0+w*.3)}V100H0Z" fill="#fff8e6" opacity="${dark?.16:.35}"/><path d="M${f(x0+w*.68)} 0H100V100H${f(x0+w*.68)}Z" fill="#2e1a10" opacity="${dark?.24:.16}"/>`)+line(d,INK,3.4)};
 const bar=(a,b,y,h)=>S(`M${a+3} ${y}H${b-3}Q${b} ${y} ${b} ${y+h/2}T${b-3} ${y+h}H${a+3}Q${a} ${y+h} ${a} ${y+h/2}T${a+3} ${y}Z`,a,b),ball=(x,y,r)=>S(`M${x-r} ${y}a${r} ${r} 0 1 1 ${r*2} 0a${r} ${r} 0 1 1 ${-r*2} 0Z`,x-r,x+r);
 const foot=()=>bar(22,78,81,11),body=(a,y)=>S(`M${50-a} ${y}C${50-a} ${y+20} ${46-a} 73 29 81H71C${54+a} 73 ${50+a} ${y+20} ${50+a} ${y}Z`,29,71);
 const s={
  p:()=>body(8,44)+foot()+ball(50,31,14.5)+bar(35,65,44,7),
  r:()=>body(14,40)+foot()+S('M25 15H37V23H44V15H56V23H63V15H75V34L67 43H33L25 34Z',25,75),
  n:()=>S('M31 81C30 66 44 62 45 49C39 52 35 51 32 56C28 61 21 60 19 55C17 50 20 46 23 42C27 36 28 31 32 25L35 9L47 17C64 17 76 32 76 54C76 65 74 73 71 81Z',19,76)+foot()+mk('M58 28C67 35 70 47 68 64',3)+mk('M37 33h.01',6),
  b:()=>body(8,52)+foot()+S('M50 17C60 24 67 33 66 41C65.500 46 62 49 60 52H40C38 49 34.500 46 34 41C33 33 40 24 50 17Z',34,66)+mk('M59 30L50 40',3.4)+ball(50,12,5)+bar(34,66,51,7),
  q:()=>body(11,52)+foot()+S('M20 22L34 34L37 15L50 31L63 15L66 34L80 22L70 52H30Z',20,80)+[[20,20],[37,13],[63,13],[80,20]].map(([x,y])=>ball(x,y,4.5)).join('')+bar(30,70,51,7),
  k:()=>body(11,52)+foot()+S('M46.500 5H53.500V11H60V18H53.500V28H46.500V18H40V11H46.500Z',40,60)+S('M50 31C57 23 76 22 76 34C76 42 70 46 69 52H31C30 46 24 42 24 34C24 22 43 23 50 31Z',24,76)+bar(30,70,51,7)}[t]();
 // a thin light edge around it, so that a dark piece stands out on a dark square
 return`<g fill="none" stroke="${dark&&edge==='tone'?tone:'#fff6e0'}" stroke-width="${dark&&edge==='none'?0:6}" stroke-linejoin="round" opacity="${dark?edge==='tone'?.9:.6:.35}">${all.map(d=>`<path d="${d}"/>`).join('')}</g>${s}`}
