// How much of today's picture a faster way to paint changes, counted dot by dot on the page of phone.mjs (run that first):
//   node quality.cjs [names of TRIALS in phone.html, or "stretch"] [zooms]
// Every zoom three times: standing still, slid sideways, and turned and tilted. For each: how many dots differ at all, how many clearly (more than CLEAR of 255), how many of those look like nothing within one dot of them (a line that only moved by one painted dot is not among them), and the biggest difference.
// It passes with no clear difference from .645 on inwards and at most .1% further out. out/quality/ holds a picture for each that fails: today's in grey, yellow where it differs, red where it does so clearly.
// The count knows nothing of better or worse: more detail than today counts as a difference too, so look at the pictures
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),R=__dirname+'/out/phone',O=__dirname+'/out/quality/';
const names=(process.argv[2]||'d24,d16,packed,clean,drop,direct,quick,quickShade,best,stretch').split(','),zooms=(process.argv[3]||'1.6,.645,.43,.3,.14').split(',').map(Number),CLEAR=9,NEAR=.645,FEW=.1;
(async()=>{const s=http.createServer((q,r)=>{const f=R+(q.url==='/'?'/index.html':q.url);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}let t=fs.readFileSync(f);
 if(q.url==='/')t=String(t).replace('let E,q,','let q,').replace('E=world(','globalThis.E=world(').replace('loaded=await load()','await ready();Object.assign(globalThis,{TRIALS,home,ready,stretch})').replace('</head>','<style>#p{display:none!important}</style></head>');
 r.writeHead(200,{'content-type':/\.js$/.test(f)?'text/javascript':/html$/.test(f)?'text/html':'application/octet-stream'});r.end(t)}).listen(0);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await(await b.newContext({viewport:{width:375,height:420},deviceScaleFactor:3})).newPage();let bad=0;p.on('pageerror',e=>{console.log('Error',e.message);bad++});p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,300));bad++}});
await p.goto('http://localhost:'+s.address().port);await p.waitForFunction('globalThis.TRIALS&&!document.getElementById("go").disabled',null,{timeout:80000});fs.mkdirSync(O,{recursive:true});
for(const Z of zooms){await p.evaluate(async([Z,CLEAR])=>{E.lively=false;E.lab.hold=true;await home(Z);E.north(50,40);E.stir();await ready();E.north();E.eye.x+=28/Z;E.eye.y+=10/Z;E.stir();await ready();await home(Z);const c=document.getElementById('c'),x=E.eye.x,y=E.eye.y;
  const grab=()=>{const k=new OffscreenCanvas(c.width,c.height),g=k.getContext('2d');g.drawImage(c,0,0);return g.getImageData(0,0,c.width,c.height)};
  const go=(X,Y)=>{E.fly(x+X/Z,y+Y/Z,Z,true)};
  globalThis.shots=()=>{const r=[];E.north();go(0,0);E.draw(true);r.push(grab());for(const k of[1,2]){go(14*k,5*k);E.draw()}r.push(grab());E.north(50,40);go(0,0);E.draw(true);r.push(grab());E.north();go(0,0);E.draw(true);return r};
  // zoomed by the new way, and then at rest
  globalThis.rested=async()=>{const r=[],stop=async()=>{for(let i=0;i<60;i++)await new Promise(requestAnimationFrame)};for(const k of[1,2,3]){E.north();if(k===3)E.north(50,40);E.fly(x,y,Z*1.3,true);E.draw(true);stretch(true);for(let i=0;i<9;i++){await new Promise(requestAnimationFrame);E.eye.Z=Z*1.3**(1-i/8);E.stir()}E.eye.Z=Z;E.stir(300);await stop();if(k===2)for(const j of[1,2]){go(14*j,5*j);await stop()}
    E.lab.show();r.push(grab());stretch(false)}E.north();go(0,0);return r};
  globalThis.compare=(A,B)=>{const a=A.data,b=B.data,W=A.width,H=A.height,at=(i,j)=>Math.max(Math.abs(a[j]-b[i]),Math.abs(a[j+1]-b[i+1]),Math.abs(a[j+2]-b[i+2])),o=new ImageData(W,H);let any=0,clear=0,lost=0,most=0;
   for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const i=(Y*W+X)*4,d=at(i,i),g=150+(a[i]+a[i+1]+a[i+2])/8;o.data.set(d>CLEAR?[220,0,0,255]:d?[255,210,60,255]:[g,g,g,255],i);if(!d)continue;any++;most=Math.max(most,d);if(d<=CLEAR)continue;clear++;
    let near=false;for(let v=-1;v<2&&!near;v++)for(let u=-1;u<2&&!near;u++)if(X+u>=0&&X+u<W&&Y+v>=0&&Y+v<H&&at(i,i+(v*W+u)*4)<=CLEAR)near=true;if(!near)lost++}
   const k=document.createElement('canvas');k.width=W;k.height=H;k.getContext('2d').putImageData(o,0,0);return{n:[any,clear,lost].map(v=>v/W/H*100),most,mark:()=>k.toDataURL()}};
  globalThis.today=shots()},[Z,CLEAR]);
 for(const k of names){const r=await p.evaluate(async([k,Z,NEAR,FEW])=>{const sw=k==='stretch'?null:TRIALS[k][1];sw?.[0]();const l=sw?shots():await rested();sw?.[1]();return l.map((b,i)=>{const c=compare(today[i],b),ok=c.n[1]<=(Z>=NEAR?0:FEW);return{...c,ok,mark:ok?'':c.mark()}})},[k,Z,NEAR,FEW]);
  r.forEach((c,i)=>{const how=['still','slid','turned'][i];if(!c.ok)fs.writeFileSync(`${O}${k}-${Z}-${how}.png`,Buffer.from(c.mark.split(',')[1],'base64'));console.log(`${String(Z).padEnd(5)} ${k.padEnd(11)} ${how.padEnd(7)} ${c.ok?'passes':'FAILS '} any ${c.n[0].toFixed(3)}%  clearly ${c.n[1].toFixed(3)}%  not even nearby ${c.n[2].toFixed(3)}%  at most ${c.most}`)})}}
await b.close();s.close();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
