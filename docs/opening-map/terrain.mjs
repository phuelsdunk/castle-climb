// Lays network.json onto land: node terrain.mjs, then node picture.cjs. Step 2 of README.md, not part of the app.
// It borrows the generator of the app (tools/map/world.mjs): its noise, cliffs, rivers, borders and scenery. What is turned round: there
// the land comes first and the places settle on it, here the places and roads stand and the land grows around them.
// shortcut: takes the generator apart by its text and stops when that has changed, build the network into world.mjs once the plan is agreed
import fs from 'fs';import{execFile}from'child_process';import{promisify}from'util';
const SEED=[19,4,2]; // one number for each island: another one makes other coasts, heights and rivers
const here=new URL('.',import.meta.url),root=new URL('../../',here),src=fs.readFileSync(new URL('tools/map/world.mjs',root),'utf8');
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw Error('world.mjs has changed: '+a);return src.slice(i,j)},swap=(s,a,b)=>{if(!s.includes(a))throw Error('world.mjs has changed: '+a);return s.replace(a,()=>b)};
{const t=new URL('.terrain.tmp.mjs',root);fs.writeFileSync(t,build());try{for(const o of await Promise.all(SEED.map((s,i)=>promisify(execFile)('node',[t.pathname,i,s]))))process.stdout.write(o.stdout)}finally{fs.unlinkSync(t)}await import('./sea.mjs')}
function build(){
 let furnish=cut('const furnish=w=>','// a new player finds');
 furnish=swap(furnish,furnish.slice(furnish.indexOf(' const pass=w.passes'),furnish.indexOf(' const free=')),' const pass=[];\n');
 furnish=swap(furnish,furnish.slice(furnish.indexOf(' // the places for puzzles and games'),furnish.indexOf(' const got=')),' const built=[];\n');
 furnish=swap(furnish,"kings=[-104,104].map(x=>[hb[0]+x,hb[1]+25,40,120,14])",'kings=[]');
 furnish=swap(furnish,'busy=[[hb[0]-120,hb[1]+190,110]]',"busy=[[hb[0],hb[1]+190,150]]");
 return `import fs from 'fs';import{LANDS,REGIONS,PLACES,SPOTS}from'./land-data.js';import{ASSETS}from'./land.js';
const RG=+process.argv[2],ME=LANDS[RG],NET=JSON.parse(fs.readFileSync('${new URL('network.json',here).pathname}')),K=2; // K: how many steps of the land one step of the network is
const isle=["King's Continent","Queen's Continent",'English Isle'][RG],ALL=NET.places.filter(p=>p.island===isle).map(p=>RG?{...p,y:-p.y}:p) /* the two southern islands are turned over, so that every harbour looks south and its island grows up from it */,HUB=String(ME.hub),name=Object.fromEntries(NET.places.map((p,i)=>[p.id,p.kind==='opening'?String(i):p.kind==='crossing'?'J'+i:p.id]));
const PAD=1.4,Q=Math.sqrt(ALL.length/33)*PAD,up16=v=>Math.round(v/16)*16,W=up16(2496*Q+500*Math.max(0,1-Q)),H=up16(408+2600*Q+600*Math.max(0,1-Q)) /* PAD: how much more land there is than the places need */,C=16,NX=W/C,NY=H/C,N=NX*NY,X=c=>c%NX,Y=c=>c/NX|0,at=(x,y)=>(y|0)*NX+(x|0),D8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]],sx=x=>x*Q,sy=y=>408+(y-408)*Q;
const pos0=Object.fromEntries(ALL.map(p=>[name[p.id],[p.x,p.y]])),PL=ALL.filter(p=>p.kind!=='crossing').map(p=>name[p.id]),home=Object.fromEntries(ALL.map(p=>[name[p.id],REGIONS.findIndex(r=>r.name===p.land)])),land=i=>home[i],kind=i=>PLACES[i]?.[0]??'',MINE=REGIONS.map((_,r)=>r).filter(r=>REGIONS[r].on===RG),D={key:[]};
${cut('const heap=','const world=')}
${fs.readFileSync(new URL('around.js',here),'utf8').replace('/*land*/',()=>swap(cut('const world=',' const sites='),'Math.round(3*Q*Q)','Math.round(1.2*Q*Q)'))}
${cut('const share=','const furnish=')}${furnish}
const w=world(+process.argv[3]);if(w.bad){console.log(RG,process.argv[3],99,w.bad);process.exit(process.argv[4]?0:1)}const o=furnish(w),{rise,told:neighbours}=o;if(process.argv[4]){console.log(RG,w.seed,w.told['up and down on one road'],w.told.climbs,JSON.stringify(w.told));process.exit()}o.steps=w.steps;o.dry=[...w.L.keys()].filter(c=>w.L[c]>0&&X(c)%4===0&&Y(c)%4===0).map(c=>[X(c)*C,Y(c)*C]);o.falls=w.falls;delete o.told;${cut('const relief=','fs.writeFileSync(new URL(RG').replace('b.L,...b.F','w.L,...w.F')}fs.writeFileSync('${new URL('land/',here).pathname}'+RG+'.relief',relief);delete o.rise;delete o.links;delete o.key;fs.mkdirSync('${new URL('land/',here).pathname}',{recursive:true});fs.writeFileSync('${new URL('land/',here).pathname}'+RG+'.json',JSON.stringify(o));console.log(isle,W+'x'+H,JSON.stringify({...w.told,neighbours}));
`}
