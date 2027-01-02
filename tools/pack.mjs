// Packs the originals for the app: node tools/pack.mjs makes all files in data/ again and puts their marks into sw.js. Needs python3 (its LZMA packs better than any for Node).
// Run it after any of these has changed. tools/test.mjs unpacks every file and compares.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {book,relief} from '../pack.js';
const root=new URL('../',import.meta.url),read=f=>fs.readFileSync(new URL(f,root)),ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const exported=async f=>Buffer.from(JSON.stringify({...await import(new URL(f,root))}));
// the letters of book-data.js as numbers
export const rows=({TREE,LINKS})=>{const T=Uint8Array.from(TREE,c=>ABC.indexOf(c)),l=Uint8Array.from(LINKS,c=>ABC.indexOf(c)),id=i=>l[i]*4096+l[i+1]*64+l[i+2],L=new Uint32Array(l.length/2);for(let i=0;i<l.length/10;i++){const o=i*10;L.set([id(o),l[o+3],l[o+4],id(o+5),l[o+8]*64+l[o+9]],i*5)}return[T,L]};
// what each file in data/ holds once LZMA has unpacked it, and the originals: they stay in the repository for the tools, but are no part of the app
export const SOURCES=['book-data.js','human-book.js','human-fast.js','stockfish-19-lite-single.wasm','art/places.json',...[0,1,2,3].flatMap(n=>[`land/${n}.json`,`land/${n}.relief`]),'land/all.json'];
export const PLAIN={stockfish:()=>read('stockfish-19-lite-single.wasm'),places:()=>Buffer.from(JSON.stringify(JSON.parse(read('art/places.json')))),human:()=>exported('human-book.js'),'human-fast':()=>exported('human-fast.js'),
 names:async()=>{const{FAMS,NAMES,TAGS}=await import(new URL('book-data.js',root));return Buffer.from(JSON.stringify({FAMS,NAMES,TAGS}))},
 ...Object.fromEntries(['all',0,1,2,3].map(n=>['land-'+n,()=>read(`land/${n}.json`)]))};
const PY=`import sys,lzma
b=sys.stdin.buffer.read();best=None
for lc in (0,1,2,3,4):
  for pb in (0,1,2):
    c=bytes([pb*45+lc])+len(b).to_bytes(4,'little')+lzma.compress(b,format=lzma.FORMAT_RAW,filters=[dict(id=lzma.FILTER_LZMA1,preset=9|lzma.PRESET_EXTREME,lc=lc,lp=0,pb=pb)])
    if best is None or len(c)<len(best):best=c
sys.stdout.buffer.write(best)`;
if(process.argv[1]===new URL(import.meta.url).pathname){fs.rmSync(new URL('data',root),{recursive:true,force:true});fs.mkdirSync(new URL('data',root));const files=[],put=(f,b)=>{fs.writeFileSync(new URL('data/'+f,root),b);files.push(f);console.log(f,b.length)};
 for(const f in PLAIN)put(f,execFileSync('python3',['-c',PY],{input:await PLAIN[f](),maxBuffer:1e8}));
 {const[T,L]=rows(await import(new URL('book-data.js',root)));const n=T.length/6,m=L.length/5;put('book',Buffer.concat([Buffer.from([n,n>>8,n>>16,m,m>>8,m>>16]),book(n,m,undefined,T,L)]))}
 for(const n of[0,1,2,3]){const w=JSON.parse(read(`land/${n}.json`)),b=read(`land/${n}.relief`);put('relief-'+n,relief(w.w/16,b.length/3,undefined,Uint8Array.from(b).buffer))}
 const sw=String(read('sw.js')),mark=f=>`'data/${f}':'${createHash('sha256').update(read('data/'+f)).digest('hex').slice(0,8)}'`;
 fs.writeFileSync(new URL('sw.js',root),sw.replace(/'data\/[\w-]+':'\w+',?/g,'').replace('const DATA={',()=>'const DATA={'+files.sort().map(mark).join()+','))}
