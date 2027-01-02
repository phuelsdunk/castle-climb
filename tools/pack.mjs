// Packs the opening book and the heights of the land for the app (pack.js unpacks them). Nothing is lost: both functions check that the same comes out again.
import assert from 'node:assert/strict';
import {deflateRawSync} from 'node:zlib';
import {inflate,rows,relief,guess} from '../pack.js';
const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',zip=b=>[6,7,8,9].map(memLevel=>deflateRawSync(b,{level:9,memLevel})).reduce((a,b)=>b.length<a.length?b:a);
// rows of k letters, `to` as in rows()
const columns=(s,k,to)=>{const v=Uint8Array.from(s,c=>ABC.indexOf(c)),n=v.length/k,out=[];for(let j=0;j<k;j++){const l=[...Array(n).keys()];if(j===to)l.sort((a,b)=>v[a*k+to-1]-v[b*k+to-1]||a-b);for(const i of l)out.push(v[i*k+j])}return Uint8Array.from(out)};
// TREE and LINKS as letters (book.js says what they mean): what stands in book-data.js
export function packBook(TREE,LINKS){const a=columns(TREE,6,1),b=columns(LINKS,10,4),z=zip(Buffer.concat([a,b])),c=inflate(z,a.length+b.length),letters=r=>Array.from(r,v=>ABC[v]).join('');
 assert.ok(letters(rows(c,a.length/6,6,1))===TREE&&letters(rows(c.subarray(a.length),b.length/10,10,4))===LINKS);return{SIZE:[a.length/6,b.length/10],PACK:z.toString('base64')}}
// high: heights in 64ths, inside: how far inside the coast, nx: spots in a row
export function packRelief(high,inside,nx){const n=high.length,out=new Uint8Array(3*n);
 for(let i=0;i<n;i++){let d=(high[i]-guess(high,i,nx))<<16>>16;d=(d<<1^d>>31)&65535;out[i]=d;out[n+i]=d>>8;d=(inside[i]-guess(inside,i,nx))<<24>>24;out[2*n+i]=d<<1^d>>31}
 const z=zip(out),buf=relief(z,nx,n);assert.ok(Buffer.from(buf).equals(Buffer.concat([Buffer.from(high.buffer,high.byteOffset,2*n),Buffer.from(inside.buffer,inside.byteOffset,n)])));return z}
if(process.argv[2]==='book'){let s='';for await(const d of process.stdin)s+=d;const{TREE,LINKS}=JSON.parse(s);process.stdout.write(JSON.stringify(packBook(TREE,LINKS)))} // for tools/book/grow.py
