// node all.cjs : every land in both looks, as WebP sprites (6 across, 450x405 a cell, in the order openings, puzzles, games)
const {chromium}=require('playwright'),{places,sheet}=require('./render.cjs'),{execFileSync:x}=require('child_process'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage({deviceScaleFactor:3});fs.mkdirSync('out',{recursive:true});
const only=process.argv.slice(2);for(const land of new Set(places.map(q=>q.land)))if(!only.length||only.includes(land))for(const m of['sketch','colour']){const l=['opening','isle','puzzle','game'].flatMap(k=>places.filter(q=>q.land===land&&q.kind===k)),n='out/'+land.replace(/\W/g,'')+'-'+m;
 await sheet(p,l,m,6);await p.screenshot({path:n+'.png'});
 x('python3',['-c','import sys;from PIL import Image as I;i=I.open(sys.argv[1]).convert("RGB");i.resize((i.width//2,i.height//2),I.LANCZOS).save(sys.argv[2],quality=84,method=5)',n+'.png',n+'.webp']);fs.unlinkSync(n+'.png')}
await b.close()})()
