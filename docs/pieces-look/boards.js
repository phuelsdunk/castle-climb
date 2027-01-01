// Three ideas for a new wooden board. Like BOARD in art/sets.js: colours, and one picture each for the light and the dark squares, as wide as the board (a square is 50)
const url=s=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' fill='none'>${s}</svg>`)}")`;
let a=11;const f=n=>+n.toFixed(1),rnd=()=>(a=a*16807%2147483647)/2147483647,rep=(n,g)=>Array.from({length:n},(_,i)=>g(i)).join('');
// only the squares of one colour
const squares=(dark,g)=>rep(64,i=>{const x=i%8,y=i>>3;return(x+y)%2===dark?g(x*50,y*50):''});
const tone=()=>{const t=rnd()*.16-.08;return`fill="${t>0?'#fff3d0':'#4a210c'}" opacity="${f(Math.abs(t)*100)/100}"`}; // no two pieces of wood are the same
// a few growth lines, all bent the same way, so they never cross
const lines=(c,o)=>{const b=rnd()*10-5,t=rnd()*12-6;return`<g stroke="${c}" opacity="${o}">${rep(5,i=>{const y=6+i*9.500+rnd()*2;return`<path d="M0 ${f(y)}Q${f(25+t)} ${f(y+b)} 50 ${f(y+b*.3)}" stroke-width="${f(.8+rnd()*.5)}"/>`})}</g>`};
const inlay=(dark,c,o)=>url(squares(dark,(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 0H50V50H0z" ${tone()}/><g${dark?'':' transform="matrix(0 1 1 0 0 0)"'}>${lines(c,o)}</g><path d="M0 0H50V50H0z" stroke="#4a260f" stroke-width="1.200" opacity=".55"/></g>`));
// light squares stand up, dark ones are cut out: the light comes from the top left, as on the pieces
const chisel=(dark,hi,lo)=>url(squares(dark,(x,y)=>{const[p,q]=dark?[lo,hi]:[hi,lo],b=2.200;return`<g transform="translate(${x} ${y})"><path d="M0 0H50V50H0z" ${tone()}/><path d="M0 50V0H50L${50-b} ${b}H${b}V${50-b}z" fill="${p}"/><path d="M50 0V50H0L${b} ${50-b}H${50-b}V${b}z" fill="${q}"/></g>`}));
// four wide planks, the squares stained on them: the grain runs on from square to square
const plank=(()=>{const rows=Array.from({length:4},(_,r)=>{const kx=60+rnd()*280,ky=r*100+35+rnd()*30;return rep(9,i=>{const y=r*100+8+i*10.500,d=y-ky,push=(d<0?-1:1)*9*Math.exp(-Math.abs(d)/16);return`<path d="M0 ${f(y)}Q${f(kx/2)} ${f(y+rnd()*4-2)} ${f(kx-34)} ${f(y)}Q${f(kx)} ${f(y+push*2)} ${f(kx+34)} ${f(y)}Q${f(kx+(400-kx)/2)} ${f(y+rnd()*4-2)} 400 ${f(y)}" stroke-width="${f(.8+rnd()*.5)}"/>`})+`<ellipse cx="${f(kx)}" cy="${f(ky)}" rx="7" ry="3.400" stroke-width="1.200"/>`}).join('');
 return(c,o)=>url(`<g stroke="${c}" opacity="${o}">${rows}</g><path d="M0 100H400M0 200H400M0 300H400" stroke="#3b2314" stroke-width="2" opacity=".7"/>`)})();
const MARK={sel:'#f2a13a',right:'#8fbf5f',wrong:'#d8503a'};
export const IDEAS={
 inlay:{ls:'#e3c48c',ds:'#b27441',ll:'#dbd277',dl:'#a5a048',...MARK,lt:inlay(0,'#a8733a',.34),dk:inlay(1,'#693313',.34)},
 chisel:{ls:'#e0bf87',ds:'#ae7445',ll:'#dbd277',dl:'#a5a048',...MARK,lt:chisel(0,'#fff0c878','#8a522850'),dk:chisel(1,'#efc08a58','#5a2c126e')},
 plank:{ls:'#dfbc82',ds:'#ac713f',ll:'#dbd277',dl:'#a5a048',...MARK,lt:plank('#9a6430',.38),dk:plank('#5f2d10',.42)}};
