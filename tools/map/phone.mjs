// A speed test for a real phone: node phone.mjs puts a page with one island of the map into out/phone, to be published as a private artifact. The map is the one of the app, with a few handles for measuring
import fs from 'node:fs';
const R=new URL('../../',import.meta.url),O=new URL('out/phone/',import.meta.url),read=f=>fs.readFileSync(new URL(f,R),'utf8');
const put=(f,t)=>{const u=new URL(f,O);fs.mkdirSync(new URL('.',u),{recursive:true});fs.writeFileSync(u,t)},change=(t,l)=>l.reduce((t,[a,b])=>{if(t.split(a).length!==2)throw Error('Not there once: '+a);return t.replace(a,()=>b)},t);
fs.rmSync(O,{recursive:true,force:true});
for(const f of['three.js','land-data.js','land/games.js',...'build look ground themes things3 parts3 kit3 stories3 floors draw'.split(' ').map(f=>`art/${f}.js`)])put(f,read(f));
put('index.html',read('tools/map/phone.html'));
put('world.js',change(read('world.js'),[['const all=need||SHIP.visible','const all=need||always||SHIP.visible'],['let lively=!calm','let always=false,lively=!calm'],['return{reveal','return{draw,places,get always(){return always},set always(v){always=v},reset(){low=DPR=FULL;plain=rough=weak=false;need=true},reveal']]));
// the book is not needed here, and a file needs an ending to be served
put('pack.js',change(read('pack.js'),[["'data/'+f","'data/'+f+'.bin'"],["globalThis.document&&unpack('book')",'null']]));
for(const f of['land-0','relief-0','places'])put(`data/${f}.bin`,fs.readFileSync(new URL('data/'+f,R)));put('gelasio.woff2',fs.readFileSync(new URL('gelasio.woff2',R)));
