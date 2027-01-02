// A speed test for a real phone: node phone.mjs puts a page with one island of the map into out/phone, to be published as a private artifact. The map is the one of the app, with a few handles for measuring
import fs from 'node:fs';
const R=new URL('../../',import.meta.url),O=new URL('out/phone/',import.meta.url),read=f=>fs.readFileSync(new URL(f,R),'utf8');
const put=(f,t)=>{const u=new URL(f,O);fs.mkdirSync(new URL('.',u),{recursive:true});fs.writeFileSync(u,t)},change=(t,l)=>l.reduce((t,[a,b])=>{if(t.split(a).length!==2)throw Error('Not there once: '+a);return t.replace(a,()=>b)},t);
fs.rmSync(O,{recursive:true,force:true});
for(const f of['three.js','land-data.js','land/games.js',...'build look ground themes things3 parts3 kit3 stories3 floors draw'.split(' ').map(f=>`art/${f}.js`)])put(f,read(f));
put('index.html',read('tools/map/phone.html'));
// Handles for measuring, all in lab. always: every picture whole, hold: the phone never gets fewer dots. The others stand at their places below
put('world.js',change(read('world.js'),[
 ['two=t*t*(3-2*t)','two9=t*t*(3-2*t),two=!lab.snapTwo?two9:two9<.005?0:two9>.995?1:two9'],
 ['const paintAll=',`const full9=(f,u)=>{const m=new T.ShaderMaterial({glslVersion:'300 es',depthTest:false,depthWrite:false,uniforms:u,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:f}),s=new T.Mesh(new T.PlaneGeometry(2,2),m),c=new T.Scene();s.frustumCulled=false;c.add(s);return[c,u]};
const paintAll=`],
['const all=need||SHIP.visible','const all=need||lab.always||SHIP.visible'],
 ['slow>2&&(SS>1','!lab.hold&&slow>2&&(SS>1'],
 ['let DPR=FULL','const lab={};let DPR=FULL'],
 // what was built and uploaded, so that a trial knows when something came in between (lab.came, lab.made), and no model is thrown away during a run
 ['stand=(q,d)=>{','stand=(q,d)=>{lab.came=(lab.came||0)+1;'],['full>50','full>(lab.keep?1e9:50)'],
 ['m=t.mesh[i]=new T.InstancedMesh(t.geo[i],thing,m?n*2:max(n,8))','lab.made=(lab.made||0)+1;m=t.mesh[i]=new T.InstancedMesh(t.geo[i],thing,lab.keep?max(8,t.still.length+Object.values(t.live).reduce((s,l)=>s+l.length,0)):m?n*2:max(n,8))'],
 // lab.depth: another kind of depth, lab.packed: number, direction and depth of a shape together in one target, so that the ink needs one look instead of two
 ['depthTexture:new T.DepthTexture(W,H,T.FloatType)});\nlet rt;','depthTexture:new T.DepthTexture(W,H,lab.depth||T.FloatType)}),packed=t=>{if(lab.packed){t.textures[1].format=1033;t.textures[1].type=1012}return t};\nlet rt;'],['rt=sheets(W,H);for','rt=packed(sheets(W,H));for'],
 ['const paintAll=()=>{','const paintAll=()=>{if(lab.packed){const g=gl.getContext();gl.setRenderTarget(rt);gl.state.buffers.depth.setMask(true);g.clearBufferfv(g.COLOR,0,[0,0,0,0]);g.clearBufferuiv(g.COLOR,1,[0,0,0,16256]);g.clearBufferfv(g.DEPTH,0,[1]);gl.autoClear=false;gl.render(scene,cam);gl.autoClear=true;return paintWind()}'],
 // lab.clean: no cut-out around a whole picture, lab.drop: the chip may forget the painted sheets, lab.direct: the ink goes straight to the screen
 ['rt.scissorTest=pics[1].scissorTest=true;const x=','rt.scissorTest=pics[1].scissorTest=!(lab.clean&&all&&!strip);const x='],
 // the stretched zoom (lab.stretch: in how many strips a picture is painted): while the size changes, the last picture is shown bigger or smaller, and a new one is painted strip by strip
 ['let rt;const draw=all=>{','let rt;const draw=(all,strip)=>{'],
 ['patch=[];if(all){parts=[[0,0,w,h]];whole=true}','if(!strip||!strip[0])patch=[];if(all){const cut=k=>floor(h*k/strip[1]);parts=[strip?[0,cut(strip[0]),w,cut(strip[0]+1)-cut(strip[0])]:[0,0,w,h]];whole=true}'],
 ['gl.setRenderTarget(pics[1]);gl.render(page,cam)}','gl.setRenderTarget(lab.direct&&all?null:pics[1]);gl.render(page,cam);if(lab.drop){const g=gl.getContext();gl.setRenderTarget(rt);g.invalidateFramebuffer(g.FRAMEBUFFER,[g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1,g.DEPTH_ATTACHMENT])}}'],
 ['rt.scissorTest=false;lay(pics[1],null);pics.reverse();prev=now};',`rt.scissorTest=false;now.view=[u,v,eye.Z,turn,tilt,DPR];if(strip){if(strip[0]+1===strip[1]){pics.reverse();prev=now}return}if(lab.direct&&all)return void(prev=null);lay(pics[1],null);pics.reverse();prev=now};
const wider=full9('precision highp float;uniform sampler2D t;uniform vec3 by;uniform vec2 size;out vec4 o;void main(){o=texture(t,((gl_FragCoord.xy-size*.5)*by.z+by.xy)/size+.5);}',{t:{value:null},by:{value:V(0,0,1)},size:{value:[1,1]}});let job=null,last9=0,pace=1;
const stretched=()=>{const v=prev?.view,n=lab.stretch;if(!n||!v||v[3]!==turn||v[4]!==tilt||v[5]!==DPR||v[2]===eye.Z&&!job){job=null;last9=eye.Z;pace=1;return false}
 const by=last9?eye.Z/last9:1;last9=eye.Z;pace=pace*.5+by*.5;const on9=abs(by-1)>1e-6;
 // the new picture is for where the zoom will be by the time it is finished, and outwards for the time it is shown too, so that there is land at its edges
 job??={k:0,x:eye.x,y:eye.y,Z:on9?eye.Z*max(.7,min(1.3,pace**(pace<1?2*n:n))):eye.Z};
 const me={x:eye.x,y:eye.y,Z:eye.Z};Object.assign(eye,{x:job.x,y:job.y,Z:job.Z});place();draw(true,[job.k,n]);Object.assign(eye,me);place();if(++job.k===n)job=null;
 const w=prev.view,[a,b]=snap(),q=wider[1];if(w[2]===eye.Z&&w[0]===a&&w[1]===b)lay(pics[0],null);else{q.t.value=pics[0].texture;q.size.value=[pics[0].width,pics[0].height];q.by.value.set((a-w[0])*w[2]*DPR,-(b-w[1])*w[2]*DPR,w[2]/eye.Z);gl.setRenderTarget(null);gl.render(wider[0],cam)}
 if(job||prev.view[2]!==eye.Z)stir(2000);return true};`],
 ['new T.WebGLRenderTarget(w,h,{minFilter:1003,magFilter:1003,depthBuffer:false}));prev=null','new T.WebGLRenderTarget(w,h,{minFilter:1006,magFilter:1006,depthBuffer:false}));prev=null'],
 ['need=false;draw(all)}else blow(t)}','need=false;if(stretched())need=all;else draw(all)}else blow(t)}'],
 ['return{reveal',`Object.assign(lab,{scene,wind,page,cam,kinds,thing,F,lands,places,rt:()=>rt,sheets,single:(W,H)=>new T.WebGLRenderTarget(W,H,{minFilter:1003,magFilter:1003,depthTexture:new T.DepthTexture(W,H,T.FloatType)}),fresh(){rt?.dispose();rt=null;need=true},kind:()=>({left:jobs.length+due.size,came:lab.came||0,made:lab.made||0}),
 // everything a run can need: places in full up to zoom near, simple ones up to zoom far, all small things in both versions. say: how many of how many
 async build(near,far,say){lab.keep=true;const Z=eye.Z,l=[];for(const[k,z]of[['full',near],['lite',far]]){eye.Z=z;place();for(const q of places)if(q.on&&!q[k]&&see(q.x,q.y,q.z,q.r*3,q.s*280*2))l.push([q,k])}eye.Z=Z;place();const more=jobs.length+due.size,all=l.length+more,from=performance.now();let own9=0,worst9=0;
  const ready=l.map(([q,k])=>new Promise(ok=>ask({key:q.key,line:q.line,full:+(k==='full')},d=>{const t=performance.now();q[k]??=stand(q,d);const d9=performance.now()-t;own9+=d9;worst9=max(worst9,d9);ok();return true},q)));let on=true;(async()=>{while(on){say(all-jobs.length-due.size,all);await new Promise(r=>setTimeout(r,100))}})();await Promise.all(ready);while(jobs.length+due.size)await new Promise(r=>setTimeout(r,20));on=false;say(all,all);return{models:all,ms:Math.round(performance.now()-from),page:Math.round(own9),worst:+worst9.toFixed(1)}},
 // brings all of it to the graphics chip, one model after the other: the first picture of a model is the dear one
 upload(){const t=sheets(64,64),px=new Uint8Array(4),go=()=>{const a=performance.now();gl.setRenderTarget(t);gl.render(scene,cam);gl.render(wind,cam);gl.readRenderTargetPixels(t,0,0,1,1,px);return performance.now()-a},from=performance.now(),l=[],was=scene.children.map(m=>[m,m.visible]);
  for(const[m]of was)m.visible=false;go();const empty=go();for(const q of places)for(const m of[q.full,q.lite])if(m){const n=gl.info.memory.geometries;m.visible=true;const ms=go()-empty;if(gl.info.memory.geometries>n)l.push(ms);m.visible=false}
  for(const o of lands)for(const q of o.cells)q.e.visible=true;for(const k of kinds.values())if(k.geo)for(const i of[0,1])if(k.geo[i]){const m=mesh(k,i,1);m.count=max(1,m.count);m.visible=true}
  const rest=go();for(const o of lands)for(const q of o.cells)q.e.visible=false;for(const[m,v]of was)m.visible=v;gl.setRenderTarget(null);t.dispose();got=null;need=true;const two=v=>+v.toFixed(2);return{ms:Math.round(performance.now()-from),models:l.length,each:two(l.reduce((a,b)=>a+b,0)/(l.length||1)),worst:two(max(0,...l)),rest:two(rest)}},show:()=>lay(pics[0],null),dots(d){lab.dpr=d;DPR=low=d||FULL;need=true}});
return{draw,places,lab,think(){for(const o of lands)for(const q of o.cells)q.e.visible=see(q.x,q.y,0,q.r,q.h);gather();houses();cull([0,0,vw,vh])},reset(){lab.dots(0);plain=rough=weak=false},reveal`]]));
// the book is not needed here, and a file needs an ending to be served
put('pack.js',change(read('pack.js'),[["'data/'+f","'data/'+f+'.bin'"],["globalThis.document&&unpack('book')",'null']]));
for(const f of['land-0','relief-0','places'])put(`data/${f}.bin`,fs.readFileSync(new URL('data/'+f,R)));put('gelasio.woff2',fs.readFileSync(new URL('gelasio.woff2',R)));
