// node page3.mjs FOLDER : after make.mjs. Writes the page where every new place stands as a drawing and as a solid, and both turn together (3d/page with these places)
import fs from 'fs';import {pathToFileURL} from 'url';
const at=f=>new URL(f,import.meta.url),R='../../../',OUT=process.argv[2]+'/',read=f=>fs.readFileSync(at(f),'utf8'),swap=(s,...p)=>{for(const[a,b]of p){if(s.split(a).length!==2)throw Error('found '+(s.split(a).length-1)+' times: '+a);s=s.replace(a,()=>b)}return s};
fs.mkdirSync(OUT+'art',{recursive:true});
for(const f of['three.js','art/kit3.js','art/parts3.js'])fs.copyFileSync(at(R+f),OUT+f);
// finished as on the map (draw() in world.js): painted ss times as fine, and the ink step makes one dot of the screen out of these
fs.writeFileSync(OUT+'art/look.js',swap(read(R+'art/look.js'),['this.gl.setSize(W,H,false);','this.gl.setSize(w,h,false);'],['F.unit.value=u*pen;','F.unit.value=u*pen;F.ss.value=ss;']));
// whoever has no floor stands on top of what is below (bare): goes into things3.js with the new places
fs.writeFileSync(OUT+'art/things3.js',swap(read(R+'art/things3.js'),["if(HANG.test(q.n)){y=G-q.y;z=-20}","if(HANG.test(q.n)){y=G-q.y;z=-20}\n  else if(q.o.bare){for(const p of put)for(const[a,b,c]of p.sk)if(abs(a+p.x-q.x)<9&&abs(c)<9&&b+p.y>y){y=b+p.y;z=p.z}}"]));
fs.copyFileSync(at('who.js'),OUT+'art/who.js');fs.writeFileSync(OUT+'art/new3.js',swap(read('parts3.js'),["'../../../art/kit3.js'","'./kit3.js'"],["'../../../art/things3.js'","'./things3.js'"]));
fs.writeFileSync(OUT+'draw.js',fs.readFileSync(process.argv[2]+'/draw.mjs','utf8').replace(/^export .*$/m,''));
for(const f of['turntable.js','angles.js'])fs.copyFileSync(at('../3d/'+f),OUT+f);
const HANGS='/^(storm|rain|';fs.writeFileSync(OUT+'art/things3.js',swap(fs.readFileSync(OUT+'art/things3.js','utf8'),[HANGS,'/^(flying|storm|rain|'],
 // the ground reaches as far as the last thing on it
 ['const n=56;K.one(','let far=1;for(const p of put)if(!p.y&&p.H>7)for(const[a,b,c]of p.sk)if(b<6)far=max(far,1.05*Math.hypot((a+p.x)/w,(c+p.z-zc)/rz));const n=56;K.one('],['return[w*r*cos(t),1.5,zc+rz*r*sin(t)]','return[w*(far>1?1.04:1)*r*cos(t),1.5,zc+rz*far*r*sin(t)]']));
const SIZE=JSON.parse(read(R+'art/places.json')),places=JSON.parse(fs.readFileSync(OUT+'places.json')).map(p=>[...p,SIZE[p[0]][0]]),{place}=await import(pathToFileURL(OUT+'art/things3.js'));await import(pathToFileURL(OUT+'art/new3.js'));
let most=0;for(const[k,n,,,l]of places){const b=place(k,l);if(b.p.some(v=>!Number.isFinite(v)))throw Error('not a number in '+n);most=Math.max(most,b.p.length/9)}
fs.writeFileSync(OUT+'places.js','// key, name, land, what it is, drawing, kind, size on the map\nconst PLACES=[\n'+places.map(x=>JSON.stringify(x)).join(',\n')+'\n];\n');
fs.writeFileSync(OUT+'index.html',swap(read('../3d/page/index.html'),
 ['<title>Castle Climb places in 3D</title>','<title>New places in 2D and 3D</title>'],['<h1>Castle Climb places in 3D</h1><p>Every place as a flat drawing and as a 3D model. Turn and zoom both together, next to each other or in one picture with a slider.</p>','<h1>New places in 2D and 3D</h1><p>Every new place as a drawing and as a 3D model. Both turn and zoom together.</p>'],
 ['A viewer for the 374 places of the Castle Climb map','A viewer for the 362 newly drawn places of the Castle Climb map, openings, puzzles and games,'],
 ['<select id="land" aria-label="Land"></select>','<select id="land" aria-label="Land"></select><select id="kind" aria-label="Kind"><option value="">All kinds</option><option value="opening">Openings</option><option value="puzzle">Puzzles</option><option value="game">Games</option></select>'],
 ['#find{display:flex;gap:8px}#find>*{flex:1}','#find{display:flex;flex-wrap:wrap;gap:8px}#find>*{flex:1 1 130px}'],
 [/<section><h2>Sketched from other sides[\s\S]*?<\/section>\n/.exec(read('../3d/page/index.html'))[0],''],
 ["import{place,part}from'./art/things3.js';","import{place}from'./art/things3.js';import'./art/new3.js';"],
 ["const lands=[...new Set(PLACES.map(p=>p[2]))].sort();if(NEW.length)lands.unshift('New designs');","const lands=[...new Set(PLACES.map(p=>p[2]))];"],["$('land').value=NEW.length?'New designs':'Sicily';","$('kind').value='puzzle';"],
 ["l=at==='New designs'&&!q?NEW.map(k=>PLACES.find(p=>p[0]===k)):PLACES.filter(p=>q?p[1].toLowerCase().includes(q):p[2]===at);","kind=$('kind').value,l=PLACES.filter(p=>(!kind||p[5]===kind)&&(q?(p[1]+' '+p[3]).toLowerCase().includes(q):p[2]===at));"],
 // painted twice as fine as the screen, like the map
 ["cy:cy-g.userData.zc*Math.sin(tilt),ss:1","cy:cy-g.userData.zc*Math.sin(tilt),ss:2"],["ss:1,pale:s.ink?1:0","ss:2,pale:s.ink?1:0"],
 // the map's own size, angle and line (draw() in world.js) at three of its zooms
 ['<section><h2>Sketch and model</h2>','<section><h2>On the map</h2><p>In the real size, from the angle of the map and with its lines. The lines keep about the same width at every zoom, so next to the building they look thinner the closer you are.</p><div class="row" id="real"></div></section>\n<section><h2>Sketch and model</h2>'],
 ['</style>','#real{align-items:end;gap:12px}#real figure{display:block;background:#9db16f;max-width:100%}#real canvas{aspect-ratio:auto;height:auto;max-width:100%}#real figcaption{color:var(--ink)}\n</style>'],
 ["const open=p=>{","const MAP=38*Math.PI/180,onMap=p=>{const g=solid(place(p[0],noGround(p[4]))),[l,r,d,u]=side(g,0,MAP),D=Math.min(devicePixelRatio||1,3);$('real').replaceChildren(...[['From far away',.42],['Normal',.645],['Close up',1.6]].map(([t,Z])=>{const f=document.createElement('figure'),c=document.createElement('canvas'),n=document.createElement('figcaption'),k=p[6]*Z,W=Math.ceil((r-l)*k+16),H=Math.ceil((u-d)*k+16);c.width=Math.round(W*D);c.height=Math.round(H*D);c.style.width=W+'px';c.setAttribute('role','img');c.setAttribute('aria-label',p[1]+', '+t.toLowerCase());n.textContent=t;f.append(c,n);L.p.uniforms.fade.value=Math.max(0,Math.min(1,(.5*Z*D-.28)/.3));L.draw(g,{yaw:0,tilt:MAP,w:c.width,h:c.height,unit:k*D,cx:(l+r)/2,cy:(d+u)/2-g.userData.zc*Math.sin(MAP),ss:2,pen:Math.max(.5*Z,.62)/k});c.getContext('2d').drawImage(cv,0,0);return f}));L.p.uniforms.fade.value=1;g.dispose()};\nconst open=p=>{"],
 ["$('sub').textContent=","onMap(p);$('sub').textContent="],
 ["$('land').onchange=()=>{","$('kind').onchange=()=>list();$('land').onchange=()=>{"],
 ["if(L){await list();const say=","if(L){await list();document.body.dataset.done=1}\n/*"],["document.body.dataset.done=1}\n</script>","*/\n</script>"]).replace(/\n\/\*[\s\S]*?\*\/\n/,'\n'));
console.log(places.length,'places, at most',Math.round(most),'triangles');
