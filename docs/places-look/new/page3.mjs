// node page3.mjs FOLDER : after make.mjs. Writes the page where every new place stands as a drawing and as a solid, and both turn together (3d/page with these places)
import fs from 'fs';import {pathToFileURL} from 'url';
const at=f=>new URL(f,import.meta.url),R='../../../',OUT=process.argv[2]+'/',read=f=>fs.readFileSync(at(f),'utf8'),swap=(s,...p)=>{for(const[a,b]of p){if(s.split(a).length!==2)throw Error('found '+(s.split(a).length-1)+' times: '+a);s=s.replace(a,()=>b)}return s};
fs.mkdirSync(OUT+'art',{recursive:true});
for(const f of['three.js','art/kit3.js','art/parts3.js','art/look.js'])fs.copyFileSync(at(R+f),OUT+f);
// whoever has no floor stands on top of what is below (bare): goes into things3.js with the new places
fs.writeFileSync(OUT+'art/things3.js',swap(read(R+'art/things3.js'),["if(HANG.test(q.n)){y=G-q.y;z=-20}","if(HANG.test(q.n)){y=G-q.y;z=-20}\n  else if(q.o.bare){for(const p of put)for(const[a,b,c]of p.sk)if(abs(a+p.x-q.x)<9&&abs(c)<9&&b+p.y>y){y=b+p.y;z=p.z}}"]));
fs.copyFileSync(at('who.js'),OUT+'art/who.js');fs.writeFileSync(OUT+'art/new3.js',swap(read('parts3.js'),["'../../../art/kit3.js'","'./kit3.js'"],["'../../../art/things3.js'","'./things3.js'"]));
fs.writeFileSync(OUT+'draw.js',fs.readFileSync(process.argv[2]+'/draw.mjs','utf8').replace(/^export .*$/m,''));
for(const f of['turntable.js','angles.js'])fs.copyFileSync(at('../3d/'+f),OUT+f);
const places=JSON.parse(fs.readFileSync(OUT+'places.json')),{place}=await import(pathToFileURL(OUT+'art/things3.js'));await import(pathToFileURL(OUT+'art/new3.js'));
let most=0;for(const[k,n,,,l]of places){const b=place(k,l);if(b.p.some(v=>!Number.isFinite(v)))throw Error('not a number in '+n);most=Math.max(most,b.p.length/9)}
fs.writeFileSync(OUT+'places.js','// key, name, land, what it is, drawing, kind\nconst PLACES=[\n'+places.map(x=>JSON.stringify(x)).join(',\n')+'\n];\n');
fs.writeFileSync(OUT+'index.html',swap(read('../3d/page/index.html'),
 ['<title>Castle Climb places in 3D</title>','<title>New places in 2D and 3D</title>'],['<h1>Castle Climb places in 3D</h1><p>Every place as a flat drawing and as a 3D model. Turn and zoom both together, next to each other or in one picture with a slider.</p>','<h1>New places in 2D and 3D</h1><p>Every new place as a drawing and as a 3D model. Both turn and zoom together.</p>'],
 ['A viewer for the 374 places of the Castle Climb map','A viewer for the 362 newly drawn places of the Castle Climb map, openings, puzzles and games,'],
 ['<select id="land" aria-label="Land"></select>','<select id="land" aria-label="Land"></select><select id="kind" aria-label="Kind"><option value="">All kinds</option><option value="opening">Openings</option><option value="puzzle">Puzzles</option><option value="game">Games</option></select>'],
 ['#find{display:flex;gap:8px}#find>*{flex:1}','#find{display:flex;flex-wrap:wrap;gap:8px}#find>*{flex:1 1 130px}'],
 [/<section><h2>Sketched from other sides[\s\S]*?<\/section>\n/.exec(read('../3d/page/index.html'))[0],''],
 ["import{place,part}from'./art/things3.js';","import{place}from'./art/things3.js';import'./art/new3.js';"],
 ["const lands=[...new Set(PLACES.map(p=>p[2]))].sort();if(NEW.length)lands.unshift('New designs');","const lands=[...new Set(PLACES.map(p=>p[2]))];"],["$('land').value=NEW.length?'New designs':'Sicily';","$('kind').value='puzzle';"],
 ["l=at==='New designs'&&!q?NEW.map(k=>PLACES.find(p=>p[0]===k)):PLACES.filter(p=>q?p[1].toLowerCase().includes(q):p[2]===at);","kind=$('kind').value,l=PLACES.filter(p=>(!kind||p[5]===kind)&&(q?(p[1]+' '+p[3]).toLowerCase().includes(q):p[2]===at));"],
 ["$('land').onchange=()=>{","$('kind').onchange=()=>list();$('land').onchange=()=>{"],
 ["if(L){await list();const say=","if(L){await list();document.body.dataset.done=1}\n/*"],["document.body.dataset.done=1}\n</script>","*/\n</script>"]).replace(/\n\/\*[\s\S]*?\*\/\n/,'\n'));
console.log(places.length,'places, at most',Math.round(most),'triangles');
