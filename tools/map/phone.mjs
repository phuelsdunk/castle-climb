// A speed test for a real phone: node phone.mjs puts a page with one island of the map into out/phone, to be published as a private artifact. The map is the one of the app, with a few handles for measuring
import fs from 'node:fs';
const R=new URL('../../',import.meta.url),O=new URL('out/phone/',import.meta.url),read=f=>fs.readFileSync(new URL(f,R),'utf8');
const put=(f,t)=>{const u=new URL(f,O);fs.mkdirSync(new URL('.',u),{recursive:true});fs.writeFileSync(u,t)},change=(t,l)=>l.reduce((t,[a,b])=>{if(t.split(a).length!==2)throw Error('Not there once: '+a);return t.replace(a,()=>b)},t);
fs.rmSync(O,{recursive:true,force:true});
for(const f of['three.js','land-data.js','land/games.js',...'build look ground themes things3 parts3 kit3 stories3 floors draw'.split(' ').map(f=>`art/${f}.js`)])put(f,read(f));
put('index.html',read('tools/map/phone.html'));
// Handles for measuring. lab.ss: 1 or 2 dots averaged, lab.dpr: dots of the screen, lab.light: the trial of lighter models, lab.coarse: mountains from a quarter of the triangles, lab.tight: only small things that are really on the screen
put('world.js',change(read('world.js'),[['const all=need||SHIP.visible','const all=need||lab.always||SHIP.visible'],
 ['SS=smooth&&!(rough&&plain)&&w*h*4<=21e6?2:1;const W=w*SS','SS=lab.ss||(smooth&&!(rough&&plain)&&w*h*4<=21e6?2:1);const W=w*SS'],
 ['slow>2&&(SS>1','!lab.hold&&slow>2&&(SS>1'],
 ['let DPR=FULL','const lab={};let DPR=FULL'],
 ['far=r*.15','far=lab.tight?0:r*.15'],['+far*1.3+160','+far*1.3+(lab.tight?50:160)'],['+far*1.3+260','+far*1.3+(lab.tight?110:260)'],
 ['eye.Z<.16?q.rough','eye.Z<.16||lab.coarse?q.rough'],
 ['ask({key:q.key,line:q.line,full:+near}','ask({key:q.key,line:q.line,full:+near,light:lab.light}'],
 ["ask({part:[part,...col?col.split(','):[]],both:1},d=>{t.geo=d.g.map(geo);got=null})","t.q={part:[part,...col?col.split(','):[]],both:1};ask({...t.q},d=>{t.geo=d.g.map(geo);got=null})"],
 ['return{reveal',`// the other set of models: each place and thing keeps both
const swap=l=>{if(!!lab.light===l)return;lab.light=l;for(const q of places){for(const m of[q.full,q.lite])if(m){m.visible=false;pose(m,false)}const o=[q.full,q.lite];[q.full,q.lite]=q.alt??[];q.alt=o;q.now=null}for(const t of kinds.values()){for(const m of t.mesh)if(m){scene.remove(m);m.dispose()}t.mesh=[];const o=t.geo;t.geo=t.alt;t.alt=o;if(!t.geo)ask({...t.q,light:l},d=>{t.geo=d.g.map(geo);got=null})}got=null;need=true};
Object.assign(lab,{scene,wind,page,cam,kinds,thing,F,lands,places,swap,rt:()=>rt,pics:()=>pics,again(){got=null;need=true},dots(d){lab.dpr=d;DPR=low=d||FULL;need=true}});
return{draw,places,lab,reset(){lab.dots(0);plain=rough=weak=false},reveal`]]));
// lighter models: round shapes from half as many sides, which are corners the round ones have too, and nothing smaller than one step of the drawing
put('art/kit3.js',change(read('art/kit3.js'),[['n=o.seg||24','n=lod.sides&&(o.seg||24)>8?(o.seg||24)>>1:o.seg||24'],['n=o.seg||16,m=10','n=lod.sides&&(o.seg||16)>8?(o.seg||16)>>1:o.seg||16,m=lod.sides?5:10'],['export const begin=','export const lod={sides:0};export const begin=']]));
put('art/build.js',change(read('art/build.js'),[['{smoke,','{lod,smoke,'],['export const build=q=>{','export const build=q=>{lod.sides=q.light?1:0;'],['size<3.2)break;',"size<3.2)break;if(full&&lod.sides&&size<1.2)continue;"]]));
// the book is not needed here, and a file needs an ending to be served
put('pack.js',change(read('pack.js'),[["'data/'+f","'data/'+f+'.bin'"],["globalThis.document&&unpack('book')",'null']]));
for(const f of['land-0','relief-0','places'])put(`data/${f}.bin`,fs.readFileSync(new URL('data/'+f,R)));put('gelasio.woff2',fs.readFileSync(new URL('gelasio.woff2',R)));
