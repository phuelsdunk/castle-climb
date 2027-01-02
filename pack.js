// Unpacks the files in data/, which tools/pack.mjs makes from the originals (SOURCES there), without loss. Two ways: LZMA, and for the book and the heights of the land
// a model that guesses what comes next: the better the guess, the fewer bits it takes. book() and relief() do both, packing and unpacking, so the two can't differ. A change there means packing again.
const wrong=()=>{throw Error('Not a packed file')};
export const bytes=async f=>{const u=new URL('data/'+f,import.meta.url);if(u.protocol==='file:')return new Uint8Array(await(await import('node:fs/promises')).readFile(u)); // the tests and tools
 const r=await fetch(u);if(!r.ok)throw Error(f);return new Uint8Array(await r.arrayBuffer())};
export const json=async f=>JSON.parse(new TextDecoder().decode(lzma(await bytes(f))));

// LZMA1, after the public domain description of Igor Pavlov. b: one byte with the settings, four with the size, then the data
export function lzma(b){if(b.length<10)wrong();const size=b[1]|b[2]<<8|b[3]<<16|b[4]<<24,out=new Uint8Array(size),lc=b[0]%9,pb=b[0]/45|0,lp=(b[0]/9|0)%5,chance=n=>new Uint16Array(n).fill(1024);let p=10,range=-1>>>0,code=(b[6]<<24|b[7]<<16|b[8]<<8|b[9])>>>0,at=0,state=0,r0=0,r1=0,r2=0,r3=0;
 const bit=(t,i)=>{const v=t[i],q=(range>>>11)*v;let o;if(code<q){range=q;t[i]=v+(2048-v>>5);o=0}else{range-=q;code-=q;t[i]=v-(v>>5);o=1}if(range<16777216){range=range*256;code=(code<<8|b[p++])>>>0}return o};
 const even=n=>{let v=0;while(n--){range>>>=1;let o=0;if(code>=range){code-=range;o=1}v=v<<1|o;if(range<16777216){range=range*256;code=(code<<8|b[p++])>>>0}}return v};
 const tree=(t,i,n)=>{let m=1;for(let k=n;k--;)m=m<<1|bit(t,i+m);return m-(1<<n)},back=(t,i,n)=>{let m=1,v=0;for(let k=0;k<n;k++){const o=bit(t,i+m);m=m<<1|o;v|=o<<k}return v};
 const lit=chance(768<<lc+lp),match=chance(192),rep=chance(12),g0=chance(12),g1=chance(12),g2=chance(12),long=chance(192),slot=chance(256),near=chance(128),align=chance(16),lens=[0,0].map(()=>[chance(2),chance(128),chance(128),chance(256)]);
 const length=([c,low,mid,high],s)=>!bit(c,0)?tree(low,s*8,3):!bit(c,1)?8+tree(mid,s*8,3):16+tree(high,0,8);
 while(at<size){if(p>b.length+4)wrong();const s=at&(1<<pb)-1;
  if(!bit(match,state*16+s)){const i=768*(((at&(1<<lp)-1)<<lc)+((at?out[at-1]:0)>>8-lc));let m=1;
   if(state>6){let w=out[at-r0-1];do{const h=w>>7&1,o=bit(lit,i+(1+h<<8)+m);w<<=1;m=m<<1|o;if(h!==o)break}while(m<256)}
   while(m<256)m=m<<1|bit(lit,i+m);out[at++]=m;state=state<4?0:state<10?state-3:state-6;continue}
  let n;
  if(bit(rep,state)){if(!bit(g0,state)){if(!bit(long,state*16+s)){state=state<7?9:11;out[at]=out[at-r0-1];at++;continue}}
   else{let d;if(!bit(g1,state))d=r1;else{if(!bit(g2,state))d=r2;else{d=r3;r3=r2}r2=r1}r1=r0;r0=d}
   n=length(lens[1],s);state=state<7?8:11}
  else{r3=r2;r2=r1;r1=r0;n=length(lens[0],s);state=state<7?7:10;const k=tree(slot,Math.min(n,3)*64,6);r0=k;
   if(k>3){const e=(k>>1)-1;r0=(2|k&1)<<e;if(k<14)r0+=back(near,r0-k,e);else{r0+=even(e-4)*16;r0+=back(align,0,4)}}}
  if(r0>=at||r0<0)wrong();for(n+=2;n--&&at<size;at++)out[at]=out[at-r0-1]}
 return out}

// yes or no, again and again, each with a chance of its own (i) that learns from what came before. With b it reads, without it writes: then v is what comes next
const TOP=-2147483648,LEARN=Int32Array.from({length:256},(_,n)=>Math.round(32768*Math.max(1/(n+1.6),1/90)));
// reading has a function of its own, because speed counts there
class Coder{constructor(n,b){const p=new Uint16Array(n).fill(32768),seen=new Uint8Array(n);this.p=p;this.seen=seen;this.r=-1>>>0;this.out=[];this.low=this.held=0;this.more=1;if(!b)return;
  // z: how wide the range is, where in it we are (32 bits without a sign, kept as whole numbers) and the next byte. In an array, because browsers are slow with such big numbers anywhere else
  const z=new Int32Array([-1,b[1]<<24|b[2]<<16|b[3]<<8|b[4],5]),end=b.length+4,learn=LEARN;
  this.bit=i=>this.number(i-1,1);
  // all digits of a number in one go
  this.number=(i,bits)=>{let r=z[0],x=z[1],at=z[2],m=1;for(let k=bits;k--;){const j=i+m,c=p[j],h=seen[j],q=Math.imul(r>>>16,c);let a;
    if((x^TOP)<(q^TOP)){m=m<<1|1;r=q;a=c+((65536-c)*learn[h]>>15)}else{m<<=1;x=x-q|0;r=r-q|0;a=c-(c*learn[h]>>15)}
    while((r&-16777216)===0){if(at>end)wrong();r<<=8;x=x<<8|b[at++]}
    if(h<255)seen[j]=h+1;p[j]=a<64?64:a>65472?65472:a}
   z[0]=r;z[1]=x;z[2]=at;return m-(1<<bits)}}
 bit(i,v){const c=this.p[i],k=this.seen[i],q=(this.r>>>16)*c;if(v)this.r=q;else{this.low+=q;this.r-=q}while(this.r<16777216){this.r*=256;this.shift()}
  if(k<255)this.seen[i]=k+1;const a=v?c+((65536-c)*LEARN[k]>>15):c-(c*LEARN[k]>>15);this.p[i]=a<64?64:a>65472?65472:a;return v}
 shift(){if(this.low<4278190080||this.low>4294967295){const c=this.low>4294967295?1:0;let t=this.held;do{this.out.push(t+c&255);t=255}while(--this.more);this.held=this.low/16777216&255}this.more++;this.low=this.low%16777216*256}
 end(){for(let i=0;i<5;i++)this.shift();return Uint8Array.from(this.out)}
 number(i,bits,v){let m=1;for(let k=bits;k--;)m=m<<1|this.bit(i+m,v>>k&1);return m-(1<<bits)} // i: its first chance of 2**bits
 // how big a number is, then its digits. Chances: 32 for the size, then 32 x 8 for the first digits of each size
 size(i,j,v){const n=v===undefined?0:32-Math.clz32(v);let k=0;while(this.bit(i+k,+(k<n)))if(++k>24)wrong();if(!k)return 0;let o=1;for(let z=k-2;z>=0;z--)o=o*2+this.bit(j+k*8+(o<4?o:4+(z&3)),v>>z&1);return o}}

// the opening book, n positions and m links (book.js says what T and L hold). Whoever knows the board knows which pieces can move, and what stands where tells where a link leads
export function book(n,m,b,T=new Uint8Array(n*6),L=new Uint32Array(m*5)){let room=0;const have=k=>(room+=k)-k;
 const A={deep:have(512),from:have(8192),to:have(65536),few:have(12288),games:have(4096),same:have(4096),eval:have(4096),link:have(1024),few2:have(64),games2:have(4096),know:have(1),id:have(64),id2:have(512)},c=new Coder(room,b),R=!!b;
 const line=[new Uint8Array(64)],keys=[0],hash=new Int32Array(n+1),sib=new Uint8Array(1024),up=Uint8Array.of(0,0,0,31,...Array(1020).fill(0)),dice=(p,q)=>Math.imul(p*64+q+1,0x9e3779b1)^Math.imul(p*97+q*89+7,0x85ebca6b)>>>7;[4,2,3,5,6,3,2,4].forEach((p,i)=>{line[0].set([p],i);line[0].set([1],8+i);line[0].set([9],48+i);line[0].set([p+8],56+i)});
 const from=(b,s,k,v)=>{for(let q=0;q<64;q++){const p=b[q];if(p&&p>>3===s&&c.bit(A.from+(p*64+q)*2+k,+(q===v)))return q}return wrong()};
 const play=(b,f,t,h)=>{const put=(q,p)=>{if(b[q])h^=dice(b[q],q);b[q]=p;if(p)h^=dice(p,q)},p=b[f],k=p&7;put(f,0);if(k===1&&(f-t)%8&&!b[t])put(f&56|t&7,0);put(t,p);if(k===6&&Math.abs(f-t)===2){const r=t>f?f+3:f-4,w=b[r];put(r,0);put(f+t>>1,w)}return h};
 let at=0;const links=(i,d)=>{const b=line[d],s=d&1;for(let k=0;c.bit(A.link+Math.min(d,63)*8+Math.min(k,7),R?0:+(at<m&&L[at*5]===i));k++,at++){const o=at*5;L[o]=i;L[o+1]=from(b,s,1,L[o+1]);L[o+2]=c.number(A.to+((b[L[o+1]]*64+L[o+1])*64),6,L[o+2]);
  const x=b.slice(),h=play(x,L[o+1],L[o+2],keys[d])^(s?0:1),g=c.number(A.few2,6,L[o+4]>>6);goes.push(h);L[o+4]=g*64+c.number(A.games2+g*64,6,L[o+4]&63)}},goes=[];
 links(0,0);
 for(let i=0,last=0;i<n;i++){const o=i*6,w=last+1-T[o+2];let k=0;while(c.bit(A.deep+Math.min(last,63)*8+Math.min(k,7),+(k<w)))if(++k>last)wrong();const d=last+1-k,first=d>last,P=d*4-4,Q=first?up:sib,b=line[d-1];let q=first?P:d*4;
  const f=T[o]=from(b,d+1&1,first?0:1,T[o]),t=T[o+1]=c.number(A.to+(b[f]*64+f)*64,6,T[o+1]);T[o+2]=d;const g=T[o+3]=c.number(A.few+(Q[q+1]*2+(first?0:1))*64,6,T[o+3]),z=T[o+4]=c.number(first&&g===Q[q+1]?A.same+Q[q+2]*64:A.games+g*64,6,T[o+4]),e=T[o+5]=c.number(A.eval+up[P+3]*64,6,T[o+5]);
  q=d*4;up[q+1]=sib[q+1]=g;up[q+2]=sib[q+2]=z;up[q+3]=e;const x=line[d]??=new Uint8Array(64);x.set(b);keys[d]=play(x,f,t,keys[d-1]);hash[i+1]=keys[d]^(d&1);last=d;links(i+1,d)}
 const want=new Set(goes),where=new Map();for(let i=n;i>=0;i--)if(want.has(hash[i]))where.set(hash[i],i);
 goes.forEach((h,i)=>{const w=where.get(h)??0;L[i*5+3]=c.bit(A.know,+(w===L[i*5+3]))?w:c.size(A.id,A.id2,L[i*5+3])});
 return R?[T,L]:c.end()}

// the heights of the land, nx spots wide, n in all: for every spot its height in 64ths (two bytes), then for every spot how far inside the coast it lies (one signed byte).
// Only how much each spot differs from what its three neighbours before it lead one to expect; where the ground is rough, more is to be expected
export function relief(nx,n,b,buf=new ArrayBuffer(3*n)){const c=new Coder(4*16*32+256+9,b),R=!!b,off=new Int32Array(n),inside=new Int8Array(buf,2*n),high=new Uint16Array(buf,0,n);
 const one=(a,wrap,kind)=>{for(let i=0;i<n;i++){const l=i%nx>0,u=i>=nx,w=l?a[i-1]:0,o=u?a[i-nx]:0,guess=w+o-(l&&u?a[i-nx-1]:0),x=l?off[i-1]:0,y=u?off[i-nx]:0,near=Math.abs(x)+Math.abs(y)+(u&&(i+1)%nx?Math.abs(off[i-nx+1])>>1:0),k=(kind(i)*16+Math.min(15,32-Math.clz32(near)))*32;
  const d=R?0:a[i]-guess<<wrap>>wrap,z=c.size(k,2048,R?undefined:Math.abs(d)),v=z&&c.bit(2304+(Math.sign(x)+1)*3+Math.sign(y)+1,+(d<0))?-z:z;off[i]=v;a[i]=guess+v}};
 one(inside,24,()=>0);one(high,16,i=>inside[i]<-20?1:inside[i]<2?2:3);return R?buf:c.end()}

// the two that take longest are unpacked beside the page by a helper (this file again, as a worker), so that the page goes on meanwhile. Where there is none, the page does it
const KINDS={book:b=>book(b[0]|b[1]<<8|b[2]<<16,b[3]|b[4]<<8|b[5]<<16,b.subarray(6)),relief:(b,nx,n)=>relief(nx,n,b)},here=async(f,a)=>KINDS[f.split('-')[0]](await bytes(f),...a);
const due=new Map();let helper,ids=0;const alone=()=>{helper=null;for(const d of due.values())d();due.clear()}; // it can't run: what it still had to do is done here
if(globalThis.document)try{helper=new Worker(import.meta.url,{type:'module',name:'unpack'});helper.onerror=alone;helper.onmessage=({data:[id,v]})=>{due.get(id)(v);due.delete(id)}}catch{helper=null}
export const unpack=(f,...a)=>new Promise((ok,no)=>{const done=v=>v?ok(v):here(f,a).then(ok,no);if(!helper)return done();due.set(++ids,done);helper.postMessage([ids,f,a])});
if(globalThis.name==='unpack'&&!globalThis.document)onmessage=({data:[id,f,a]})=>here(f,a).catch(()=>{}).then(v=>postMessage([id,v]));

// the book takes longest and everything waits for it, so the app begins with it while its other files are still loading
export const early=globalThis.document&&unpack('book');early?.catch(()=>{});

// the book and the pieces made from it: everybody gets them here. Safari stumbles over a module that is asked for again while it is still waiting for its data
let shelf;export const library=()=>shelf??=import('./pieces.js').then(async pieces=>({pieces,book:await import('./book.js')})).catch(e=>{shelf=null;throw e});
