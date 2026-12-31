// Paints land/N.json (terrain.mjs) into land/flat-N.webp and writes land.html, the network on its land. With the flat drawings the app had in version 9 (land.js of 9332dcb). Needs Playwright
const{chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..'),SCALE=.5;
(async()=>{const t=R+'/.land.tmp.mjs';fs.writeFileSync(t,execFileSync('git',['show','9332dcb:land.js'],{cwd:R,maxBuffer:1e8}));let old;try{old=await import(t)}finally{fs.unlinkSync(t)}
 const D=await import(__dirname+'/../../land-data.js'),{AT,SIZE,LANES}=await import(__dirname+'/land/sea.js'),net=JSON.parse(fs.readFileSync(__dirname+'/network.json')),isle=["King's Continent","Queen's Continent",'English Isle',"Champions' Isle"],b=await chromium.launch(),box=[];
 await Promise.all([0,1,2,3].map(async n=>{const w=JSON.parse(fs.readFileSync(`${__dirname}/land/${n}.json`)),me=D.LANDS[n]||{name:isle[3],hub:'champ',rock:1},K=old.near(w),climbs=w.steps;w.steps=[];const g=old.ground(n,w,me,[...D.REGIONS,{name:isle[3],hue:46,lore:[]}]),inn=s=>s.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,''),h=w.at[me.hub];
  const house=(p,i)=>p.harbour?old.DR.fort():p.kind==='opening'?`<g transform="scale(${{volcano:.62,city:.75}[D.PLACES[i][0]]||.95})">${old.DR[D.PLACES[i][0]]()}</g>`:p.kind==='puzzle'?`<g transform="scale(.85)">${old.DR[p.id]()}</g>`:p.kind==='game'?`<g transform="scale(.85)">${old.SPOT[['Knockout','Round robin','Swiss','Arena'].includes(p.type)?5:['Single game','Armageddon','Lightning','Opening battle','Revenge'].includes(p.type)?3:4]()}</g>`:p.kind==='special'?`<g transform="scale(1.15)">${old.SPOT[{daily:0,rush:2,random:8,fix:6,see:7}[p.id]]()}</g>`:p.kind==='tunnel'?old.cave(0,0):p.kind==='gate'?old.magic(0,0):'';
  const homes=net.places.map((p,i)=>[p,i]).filter(([p])=>p.island===isle[n]&&p.kind!=='crossing').map(([p,i])=>{const[x,y]=w.at[p.kind==='opening'?i:p.id];return[y,`<g transform="translate(${x} ${y})">${house(p,i)}</g>`]}).sort((a,b)=>a[0]-b[0]).map(o=>o[1]).join('');
  const stairs=climbs.map(([x,y,a,k])=>{const l=Math.sin(a*Math.PI/180)>.3?w.levels[k-1][1]:18;return`<g transform="translate(${x} ${y}) rotate(${a})">${Array.from({length:Math.ceil(l/8)+1},(_,i)=>`<path d="M${i*8-4}-11h5v22h-5z" fill="#fffbe0"/><path d="M${i*8+1}-11h3v22h-3z" fill="#8f8a5c"/>`).join('')}</g>`}).join('');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w.w*SCALE}" height="${w.h*SCALE}" viewBox="0 0 ${w.w} ${w.h}">${[g.under(),g.flat(),g.roads.replace(/<text[^]*?<\/text>/g,''),stairs,g.full()].map(inn).join('')}${homes}<g transform="translate(${h[0]+4} ${h[1]+232})">${old.DR.ship()}</g></svg>`;
  const p=await b.newPage();const out=await p.evaluate(async s=>{const i=new Image();i.src=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}));await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);
   return c.toDataURL('image/webp',.86).split(',')[1]},svg);fs.writeFileSync(`${__dirname}/land/flat-${n}.webp`,Buffer.from(out,'base64'));box[n]=w;console.log(n,out.length*.75/1024|0,'KB')}));
await b.close();
 // the page: index.html with the places and roads where the land has them
 let h=fs.readFileSync(__dirname+'/index.html','utf8');const put=(a,b)=>{if(h.split(a).length!==2)throw Error('index.html has changed: '+a);h=h.replace(a,()=>b)};
 // where each picture lies, in steps of the page (one is K steps of the land)
 const K=2,size=w=>[w.w/K,w.h/K],at=AT.map(p=>p.map(v=>v/K));
 const spot=net.places.map((p,i)=>{const n=isle.indexOf(p.island),q=box[n].at[p.kind==='opening'?i:p.kind==='crossing'?'J'+i:p.id];return[Math.round(at[n][0]+q[0]/K),Math.round(at[n][1]+q[1]/K)]}),lines=net.roads.map(()=>'');
 box.forEach((w,n)=>{const mine=[...net.roads.keys()].filter(i=>net.places.find(p=>p.id===net.roads[i].a).island===isle[n]);w.ways.forEach((e,j)=>{const l=e.pts.map(q=>q.map((v,z)=>+(at[n][z]+v/K).toFixed(1)));lines[mine[j]]='M'+l.map(q=>q.join(' ')).join('L')})});
 const ships=LANES.map(l=>'M'+l.map(p=>p.map(v=>v/K).join(' ')).join('L'));
 put('<title>Opening roads</title>','<title>Opening map on land</title>');put('<h1>Opening roads</h1>','<h1>Opening map on land</h1>');
 put('const HOME=',`const SPOT=${JSON.stringify(spot)},LINE=${JSON.stringify(lines)},SHIPS=${JSON.stringify(ships)},LAND=${JSON.stringify(at.map((p,n)=>[...p.map(Math.round),...size(box[n])]))};N.forEach((n,i)=>{[n[4],n[5]]=SPOT[i]});\nconst HOME=`);
 put('W=Math.max(...N.map(n=>n[4]))+100,H=Math.max(...N.map(n=>n[5]))+70',`W=${SIZE[0]/K},H=${SIZE[1]/K}`);
 put('viewBox="0 0 ${W} ${H}">','viewBox="0 0 ${W} ${H}">${LAND.map((l,i)=>`<image href="land/flat-${i}.webp" x="${l[0]}" y="${l[1]}" width="${l[2]}" height="${l[3]}"/>`).join(\'\')}');
 put('d="${way(a,b,a===43?.12:0)}"','d="${SHIPS[i]}"');put('SEA.map(([a,b])=>`<path','SEA.map(([a,b],i)=>`<path');
 h=h.replaceAll('d="${way(r[0],r[1],bend(r,i))}"','d="${LINE[i]}"');
 put('</style>',`/* on land the picture shows the places and roads, the drawing only names, passages and what is picked */
#v{background:#2a93a3}#v svg{color-scheme:light}.e,.x{display:none}.r{stroke:transparent}.r.on{opacity:.75}.s{stroke:#eefafa}.p{stroke-width:4}#g{display:none}
.n circle,.n.h circle,.n.z circle{fill:transparent;stroke:none;r:28px;cy:-12px}.n.me circle,.n.z.me circle,.n.q.me circle{fill:none;stroke:var(--hot);stroke-width:4}.n.z rect,g.q path{display:none}
</style>`);
 put('<p>Circles are openings, roads join those that follow from each other. Small dots are crossings, dotted lines are ships.</p>','<p>Every castle, house, mill or volcano is an opening, and roads join those that follow from each other. Dotted lines are ships.</p>');
 put('Puzzle places</b> stand','Puzzle places</b> are the houses with a big thing on the roof. They stand');put('Games</b> stand','Games</b> are the greens (one game), tents (a few games) and purple castles (tournaments). They stand');put('Tunnels</b> join','Tunnels</b> are the caves. They join');put('Magic gates</b> do','Magic gates</b> are the glowing arches. They do');
 fs.writeFileSync(__dirname+'/land.html',h)})().catch(e=>{console.error(e);process.exit(1)});
