// Ideas for a new wooden board. Like BOARD in art/sets.js: colours, and one picture each for the light and the dark squares, as wide as the board (a square is 50).
// Three earlier ones (chiselled, inlaid, planks) were turned down: all had the same orange-brown
const url=s=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' fill='none'>${s}</svg>`)}")`;
let a=11;const f=n=>+n.toFixed(1),rnd=()=>(a=a*16807%2147483647)/2147483647,rep=(n,g)=>Array.from({length:n},(_,i)=>g(i)).join('');
// only the squares of one colour
const squares=(dark,g)=>url(rep(64,i=>{const x=i%8,y=i>>3;return(x+y)%2===dark?`<g transform="translate(${x*50} ${y*50})">${g()}</g>`:''}));
// painted by hand: the edge of a dark square trembles, the paint is thicker there
const edge=()=>{const e=()=>1+rnd()*1.800,c=[[e(),e()],[50-e(),e()],[50-e(),50-e()],[e(),50-e()]];return'M'+c[0].map(f)+c.map((p,i)=>{const q=c[(i+1)%4];return`Q${f((p[0]+q[0])/2+rnd()*1.600-.8)} ${f((p[1]+q[1])/2+rnd()*1.600-.8)} ${q.map(f)}`}).join('')+'z'};
const painted=(paper,deep)=>squares(1,()=>{const d=edge();return`<path d="M0 0V50H50V0z${d}" fill="${paper}" fill-rule="evenodd"/><path d="${d}" stroke="${deep}" stroke-width="2.200" opacity=".5"/>`});
// burnt in with a hot pen, line by line
const burnt=c=>squares(1,()=>`<g stroke="${c}" stroke-linecap="round" opacity=".5">${rep(17,i=>{const s=(i+1)*100/18+rnd()-.5,p=s<50?[2,s,s,2]:[s-48,48,48,s-48];return`<path d="M${p.map(f).join(' ').replace(/^(\S+ \S+) /,'$1L')}" stroke-width="${f(1+rnd()*.5)}"/>`})}</g><path d="M.5 .5H49.500V49.500H.5z" stroke="${c}"/>`);
// three strips in every square, standing in the light ones and lying in the dark ones
const parquet=(dark,c)=>squares(dark,()=>`<g${dark?'':' transform="matrix(0 1 1 0 0 0)"'}>${rep(3,i=>{const t=rnd()*.18-.09;return`<path d="M0 ${f(i*16.667)}H50V${f((i+1)*16.667)}H0z" fill="${t>0?'#fff3d0':'#3a1a0a'}" opacity="${f(Math.abs(t)*100)/100}"/>`})}<path d="M0 16.700H50M0 33.300H50" stroke="${c}" opacity=".4"/></g><path d="M0 0H50V50H0z" stroke="${c}" opacity=".5"/>`);
// a small diamond where four squares meet
const diamonds=c=>url(rep(81,i=>{const x=i%9*50,y=(i/9|0)*50;return`<path d="M${x} ${y-7}L${x+7} ${y}L${x} ${y+7}L${x-7} ${y}z" fill="${c}"/>`}));
const thin=c=>url(rep(9,i=>`<path d="M${i*50} 0V400M0 ${i*50}H400" stroke="${c}" stroke-width="1.200" opacity=".5"/>`)),MARK={sel:'#f2a13a',right:'#8fbf5f',wrong:'#d8503a'};
export const IDEAS={
 paint:{ls:'#f0e0b9',ds:'#c08d5c',ll:'#f0d77c',dl:'#cfa83f',...MARK,lt:'none',dk:painted('#f0e0b9','#8a5730')},
 walnut:{ls:'#dcc7a3',ds:'#98744f',ll:'#dcc26a',dl:'#ad8c38',...MARK,lt:thin('#4b3324'),dk:thin('#4b3324')},
 birch:{ls:'#f2e6cb',ds:'#d3ae7c',ll:'#dfe09a',dl:'#b9b866',...MARK,lt:'none',dk:'none'},
 burnt:{ls:'#e9cf9c',ds:'#dcb67c',ll:'#e6dc80',dl:'#c9c063',...MARK,lt:'none',dk:burnt('#7a431f')},
 parquet:{ls:'#e5cfa2',ds:'#a97a52',ll:'#dcd07a',dl:'#a69a48',...MARK,lt:parquet(0,'#6b4426'),dk:parquet(1,'#4d2a14')},
 diamonds:{ls:'#ead7ae',ds:'#8f9a72',ll:'#f0d070',dl:'#c6a640',...MARK,lt:diamonds('#7b3b26'),dk:diamonds('#7b3b26')}};
