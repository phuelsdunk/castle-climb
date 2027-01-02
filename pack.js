// Unpacks the opening book (book.js) and the heights of the land (world.js). tools/pack.mjs packs them.
// Its own code, because the DecompressionStream of browsers is missing on iPhones before iOS 16.4.
const ORDER=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
const steps=(n,first,from)=>{const extra=Array.from({length:n},(_,i)=>i<from*2?0:(i/from|0)-1),base=[];extra.reduce((v,x,i)=>(base[i]=v,v+2**x),first);return[base,extra]};
const [LEN,LENX]=steps(28,3,4),[DIST,DISTX]=steps(30,1,2);LEN[28]=258;LENX[28]=0;
// every 15 bits that can come next: 16 x the symbol + how many bits it takes
const table=lens=>{const t=new Uint16Array(32768);let code=0;for(let n=1;n<16;n++){for(let s=0;s<lens.length;s++)if(lens[s]===n){let r=0;for(let i=0;i<n;i++)r|=(code>>i&1)<<n-1-i;for(;r<32768;r+=1<<n)t[r]=s<<4|n;code++}code<<=1}return t};
const FIXED=[table(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8)),table(Array(30).fill(5))];
// b: bytes packed with deflate, size: how many come out. Half a file, or an old one right after a release, is an error and never an endless loop
export function inflate(b,size){const out=new Uint8Array(size);let at=0,p=0,hold=0,have=0;const wrong=()=>{throw Error('Not a packed file')};
 const need=n=>{if(p>b.length+2||at>size)wrong();while(have<n){hold|=b[p++]<<have;have+=8}},bits=n=>{need(n);const v=hold&(1<<n)-1;hold>>>=n;have-=n;return v},next=t=>{need(15);const v=t[hold&32767]||wrong();hold>>>=v&15;have-=v&15;return v>>4};
 for(let last=0;!last;){last=bits(1);const kind=bits(2);let[lit,dist]=FIXED;
  if(kind===0){p-=have>>3;hold=have=0;const n=b[p]|b[p+1]<<8;out.set(b.subarray(p+4,p+4+n),at);at+=n;p+=4+n;continue}
  if(kind===2){const a=bits(5)+257,d=bits(5)+1,n=bits(4)+4,c=Array(19).fill(0),l=[];for(let i=0;i<n;i++)c[ORDER[i]]=bits(3);const t=table(c);
   while(l.length<a+d){const s=next(t);if(s<16)l.push(s);else{const v=s===16?l.at(-1):0;for(let k=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);k--;)l.push(v)}}
   lit=table(l.slice(0,a));dist=table(l.slice(a))}
  for(let s;(s=next(lit))!==256;)if(s<256)out[at++]=s;else{s-=257;let n=LEN[s]+bits(LENX[s]);const d=next(dist);for(let from=at-DIST[d]-bits(DISTX[d]);n--;)out[at++]=out[from++]}}
 if(at!==size)wrong();return out}
// rows of k numbers, packed column by column. Column `to` is sorted by the one before it: where a piece goes depends on where it stood
export function rows(c,n,k,to){const out=new Uint8Array(n*k);for(let j=0;j<k;j++)if(j!==to)for(let i=0;i<n;i++)out[i*k+j]=c[j*n+i];
 let p=to*n;for(let s=0;s<64;s++)for(let i=0;i<n;i++)if(c[(to-1)*n+i]===s)out[i*k+to]=c[p++];return out}
const back=v=>v>>1^-(v&1);
export const guess=(a,i,nx)=>{const l=i%nx>0,u=i>=nx;return(l?a[i-1]:0)+(u?a[i-nx]:0)-(l&&u?a[i-nx-1]:0)};
// land/N.relief, nx spots wide, n in all: for every spot its height in 64ths (two bytes), then for every spot how far inside the coast it lies (one signed byte).
// Packed is only how much each spot differs from what its three neighbours before it lead one to expect
export function relief(b,nx,n){const c=inflate(b,3*n),buf=new ArrayBuffer(3*n),high=new Uint16Array(buf,0,n),inside=new Int8Array(buf,2*n);
 for(let i=0;i<n;i++){high[i]=guess(high,i,nx)+back(c[i]|c[n+i]<<8);inside[i]=guess(inside,i,nx)+back(c[2*n+i])}return buf}
