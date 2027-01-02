// Moves the map and compares it dot by dot: node pan.cjs [turn:zoom …]. The camera is parallel, so the same land must look exactly the same wherever it is on the screen, and names have to move by the same whole dots. Needs Playwright
const{chromium}=require('playwright'),{serve}=require('../../docs/places-look/3d/sheet.cjs');
(async()=>{const sv=await serve(),b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let bad=0;
 const p=await b.newPage({viewport:{width:390,height:600}});p.on('pageerror',e=>{bad++;console.log(e.message)});
 // on a slow computer the map would draw with fewer dots halfway through, and then nothing is the same
 await p.route('**/world.js',async r=>{const a=await r.fetch(),t=await a.text();if(!t.includes('slow>2'))throw Error('world.js: slow>2 is gone');await r.fulfill({response:a,body:t.replace('slow>2','false').replace('let lively=!calm','let lively=false').replace('return{reveal','return{draw,growing,thin,reveal')})});
 await p.goto(`http://localhost:${sv.address().port}/docs/opening-map/3d.html`);await p.waitForFunction('globalThis.map',null,{timeout:90000});
 for(const a of process.argv[2]?process.argv.slice(2):['0:.645','30:.25','180:1.3']){const[turn,Z]=a.split(':').map(Number);for(const[off,same]of await p.evaluate(async([turn,Z])=>{const E=map.E,c=document.getElementById('c'),s=map.spots.find(s=>s.p.name==='Ruy Lopez')??map.spots[20],out=[],ready=async()=>{do await new Promise(r=>setTimeout(r,500));while(E.left())},
   grab=()=>{E.mask();const k=new OffscreenCanvas(c.width,c.height),g=k.getContext('2d');g.drawImage(c,0,0);return g.getImageData(0,0,c.width,c.height)};
   E.north(turn);E.fly(s.x,s.y,Z,true);await ready();const A=grab(),P=E.on(s.x,s.y,40),W=A.width,H=A.height;
   for(const[x,y]of[[3.3,1.7],[-17.2,8.9],[90.7,-61.1]]){E.fly(s.x+x/Z,s.y+y/Z,Z,true);await ready();const B=grab(),[dx,dy]=E.on(s.x,s.y,40).map((v,i)=>v-P[i]),X=Math.round(dx),Y=Math.round(dy);let n=0,ok=0;
    for(let v=4;v<H-4;v++)for(let u=4;u<W-4;u++){const q=u+X,r=v+Y;if(q<4||r<4||q>W-5||r>H-5)continue;n++;const i=(v*W+u)*4,j=(r*W+q)*4;ok+=[0,1,2].every(k=>Math.abs(A.data[i+k]-B.data[j+k])<9)}
    out.push([Math.hypot(dx-X,dy-Y),ok/n])}return out},[turn,Z])){const fine=off<1e-3&&same>.998;if(!fine)bad++;console.log(a,fine?'fine':'MOVES',(same*100).toFixed(3)+'% the same, names off by',off.toFixed(4))}}
 // while it moves only the new edge is painted (draw() in world.js): that must give the same as a whole new picture
 for(const Z of[1.3,.645,.25]){const same=await p.evaluate(async Z=>{const E=map.E,c=document.getElementById('c'),s=map.spots.find(s=>s.p.name==='Ruy Lopez')??map.spots[20],grab=()=>{const k=new OffscreenCanvas(c.width,c.height),g=k.getContext('2d');g.drawImage(c,0,0);return g.getImageData(0,0,c.width,c.height).data};
  E.north(0);E.fly(s.x,s.y,Z,true);do await new Promise(r=>setTimeout(r,500));while(E.left());E.draw(true);for(let i=1;i<25;i++){E.eye.x+=6*Math.cos(i/2)/Z;E.eye.y+=6*Math.sin(i/2)/Z;E.draw()}const A=grab();E.draw(true);const B=grab();let ok=0;for(let i=0;i<A.length;i+=4)ok+=[0,1,2].every(k=>Math.abs(A[i+k]-B[i+k])<9);return ok/A.length*4},Z);
  const fine=same>.998;if(!fine)bad++;console.log('slid '+Z,fine?'fine':'NOT THE SAME',(same*100).toFixed(3)+'% the same')}
 // a growing road and lifting mist paint only what they change (tip() and thin()): while they grow and after the end the same as a whole new picture, each time after several frames of parts
 for(const Z of[.645,.25]){const same=await p.evaluate(Z=>{const E=map.E,c=document.getElementById('c'),s=map.spots.find(s=>s.p.name==='Ruy Lopez')??map.spots[20],grab=()=>{const k=new OffscreenCanvas(c.width,c.height),g=k.getContext('2d');g.drawImage(c,0,0);return g.getImageData(0,0,c.width,c.height).data};
  const by=(o,q)=>Math.hypot(q[0]+o.x-s.x,q[1]+o.y-s.y)<60,ends=(o,i)=>[o.ways[i].l[0],o.ways[i].l.at(-1)].some(q=>by(o,q)),o=E.lands.find(o=>Object.keys(o.ways).some(i=>ends(o,i))),all=Object.keys(o.ways),near=all.filter(i=>ends(o,i)).slice(0,2);
  E.fly(s.x,s.y,Z,true);E.reveal([[s.x,s.y,300]]);const t=performance.now();E.show(o,all.filter(i=>!near.includes(i)),[],near.map((i,k)=>[i,!!k]),700);E.reveal([[s.x,s.y,300],...near.flatMap(i=>o.ways[i].l.map(q=>[q[0]+o.x,q[1]+o.y,330]))]);E.growing(t);E.draw(true);
  let least=1;for(let f=1;f<=24;f++){E.growing(t+f*35);E.thin();E.draw();if(f%8)continue;const A=grab();E.draw(true);const B=grab();let ok=0;for(let i=0;i<A.length;i+=4)ok+=[0,1,2].every(k=>Math.abs(A[i+k]-B[i+k])<9);least=Math.min(least,ok/A.length*4)}return least},Z);
  const fine=same>.998;if(!fine)bad++;console.log('grown '+Z,fine?'fine':'NOT THE SAME',(same*100).toFixed(3)+'% the same')}
 // you walk while the map goes along: only what is around you is painted, and where you were nothing stays behind
 for(const Z of[1.3,.645,.3]){const same=await p.evaluate(async Z=>{const E=map.E,c=document.getElementById('c'),s=map.spots.find(s=>s.p.name==='Ruy Lopez')??map.spots[20],grab=()=>{const k=new OffscreenCanvas(c.width,c.height),g=k.getContext('2d');g.drawImage(c,0,0);return g.getImageData(0,0,c.width,c.height).data},count=(A,B)=>{let ok=0;for(let i=0;i<A.length;i+=4)ok+=[0,1,2].every(k=>Math.abs(A[i+k]-B[i+k])<9);return ok/A.length*4},
  who={w:0,skin:1,hair:2,style:1,beard:0,extra:0,tint:0,wear:'plain',gear:{}};E.you(null);E.fly(s.x,s.y,Z,true);do await new Promise(r=>setTimeout(r,500));while(E.left());E.draw(true);const none=grab();E.you(who,s.x,s.y,s.z+2,0,null);do await new Promise(r=>setTimeout(r,500));while(E.left());
  let least=1;for(let f=1;f<=16;f++){E.you(who,s.x+f*5,s.y+f*3,s.z+2,-60,f/16%1);E.eye.x+=5;E.eye.y+=3;E.draw();if(f%8)continue;const A=grab();E.draw(true);least=Math.min(least,count(A,grab()))}
  E.fly(s.x,s.y,Z,true);E.draw();const there=count(none,grab());E.you(null);E.draw();return[least,there<.9995,count(none,grab())]},Z);
  const fine=same[0]>.998&&same[1]&&same[2]>.998;if(!fine)bad++;console.log('walked '+Z,fine?'fine':'NOT THE SAME',`${(same[0]*100).toFixed(3)}% the same, ${same[1]?'you are there':'NOBODY THERE'}, ${(same[2]*100).toFixed(3)}% after you have gone`)}
 // too slow: fewer dots while it moves, all of them again when it stands still. Every frame is held up here, so that every computer is slow
 const q=await b.newPage({viewport:{width:200,height:300},deviceScaleFactor:2});q.on('pageerror',e=>{bad++;console.log(e.message)});
 await q.goto(`http://localhost:${sv.address().port}/docs/opening-map/3d.html`);await q.waitForFunction('globalThis.map',null,{timeout:90000});
 const[full,least,after]=await q.evaluate(async()=>{const E=map.E,c=document.getElementById('c'),wait=ms=>new Promise(r=>setTimeout(r,ms)),still=async()=>{do await wait(1500);while(E.left())};await still();const full=c.width;let least=full,on=true;
  const hold=()=>{const t=performance.now();while(performance.now()-t<60);least=Math.min(least,c.width);if(on)requestAnimationFrame(hold)};hold();
  for(const end=performance.now()+40000;performance.now()<end&&least===full;await wait(200))E.stir();on=false;await still();return[full,least,c.width]});
 const sharp=least<full&&after===full;if(!sharp)bad++;console.log('slow',sharp?'fine':'NOT SHARP AGAIN',`${full} dots wide, ${least} while moving, ${after} after`);
 await b.close();sv.close();process.exit(bad?1:0)})();
