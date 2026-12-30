// Turns the drawings of the land (ground() in land.js) into pictures, because Safari paints such big drawings again for every frame. Needs Playwright.
// land/N.webp: the whole continent, small. land/N.tiles: all sharp pictures of a continent behind each other, land/tiles.json says where each one is: [layer, column, row, start, length].
// Layer 0 lies below the roads, 1 above them. Run it after world.mjs or a change of the drawings; it also writes the new marks into sw.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{createHash}=require('crypto'),R=path.join(__dirname,'../..');
const SIDE=512,SHARP=1.5,TINY=.36; // a tile covers SIDE steps of the map, with SHARP dots for each
const sv=http.createServer((q,a)=>{const f=path.join(R,q.url);if(q.url==='/x')return a.writeHead(200,{'content-type':'text/html'}).end('<body>');fs.readFile(f,(e,d)=>{a.writeHead(e?404:200,{'content-type':f.endsWith('.js')?'text/javascript':'application/json'});a.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),index={side:SIDE,lands:[]};
 await Promise.all([0,1,2].map(async n=>{const p=await b.newPage();p.setDefaultTimeout(0);await p.goto(`http://localhost:${sv.address().port}/x`);
  const r=await p.evaluate(async([n,SIDE,SHARP,TINY])=>{const{ground,RIM}=await import('/land.js'),{LANDS,REGIONS}=await import('/land-data.js'),w=await(await fetch(`/land/${n}.json`)).json(),g=ground(n,w,LANDS[n],REGIONS),W=w.w+2*RIM,H=w.h+2*RIM;
   const img=async t=>{const i=new Image();i.src=URL.createObjectURL(new Blob([t],{type:'image/svg+xml'}));await i.decode();return i},[under,flat,full,far]=await Promise.all([g.under,g.flat,g.full,g.far].map(f=>img(f())));
   const put=async(l,x,y,s,k,q)=>{const c=document.createElement('canvas');c.width=Math.round(k*(s||W));c.height=Math.round(k*(s||H));const t=c.getContext('2d',{willReadFrequently:true});t.scale(k,k);t.translate(-x,-y);for(const i of l)t.drawImage(i,0,0,W,H);
    if(!t.getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>3))return null;const u=await new Promise(r=>c.toBlob(r,'image/webp',q)),d=new Uint8Array(await u.arrayBuffer());let o='';for(let i=0;i<d.length;i+=8192)o+=String.fromCharCode(...d.subarray(i,i+8192));return btoa(o)};
   const out=[];for(const[k,l]of[[0,[under,flat]],[1,[full]]])for(let y=0;y*SIDE<H;y++)for(let x=0;x*SIDE<W;x++){const t=await put(l,x*SIDE,y*SIDE,SIDE,SHARP,.82);if(t)out.push([k,x,y,t])}
   return{small:await put([under,flat,far],0,0,0,TINY,.8),out}},[n,SIDE,SHARP,TINY]);
  let at=0;const l=[],parts=r.out.map(([k,x,y,t])=>{const d=Buffer.from(t,'base64');l.push([k,x,y,at,d.length]);at+=d.length;return d});index.lands[n]=l;
  fs.writeFileSync(`${R}/land/${n}.webp`,Buffer.from(r.small,'base64'));fs.writeFileSync(`${R}/land/${n}.tiles`,Buffer.concat(parts));console.log(n,parts.length,'tiles',(at/1024|0)+' KB, small',(r.small.length*.75/1024|0)+' KB')}));
 fs.writeFileSync(R+'/land/tiles.json',JSON.stringify(index));let s=fs.readFileSync(R+'/sw.js','utf8');for(const n of[0,1,2]){const f=`land/${n}.tiles`,h=createHash('sha256').update(fs.readFileSync(`${R}/${f}`)).digest('hex').slice(0,8);s=s.replace(new RegExp(`'${f}':'\\w*'`),`'${f}':'${h}'`)}fs.writeFileSync(R+'/sw.js',s);await b.close();sv.close()});
