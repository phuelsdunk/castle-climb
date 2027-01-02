// A speed test for a real phone: node phone.mjs puts a page with one island of the map into out/phone, to be published as a private artifact. The map is the one of the app, with a few handles for measuring
import fs from 'node:fs';
const R=new URL('../../',import.meta.url),O=new URL('out/phone/',import.meta.url),read=f=>fs.readFileSync(new URL(f,R),'utf8');
const put=(f,t)=>{const u=new URL(f,O);fs.mkdirSync(new URL('.',u),{recursive:true});fs.writeFileSync(u,t)},change=(t,l)=>l.reduce((t,[a,b])=>{if(t.split(a).length!==2)throw Error('Not there once: '+a);return t.replace(a,()=>b)},t);
fs.rmSync(O,{recursive:true,force:true});
for(const f of['three.js','land-data.js','land/games.js',...'build look ground themes things3 parts3 kit3 stories3 floors draw'.split(' ').map(f=>`art/${f}.js`)])put(f,read(f));
put('index.html',read('tools/map/phone.html'));
// Handles for measuring. lab.light: the models with fewer sides (swap), lab.always: every picture whole, lab.hold: the phone never gets fewer dots
// Round 2: the same picture with less work.
// lab.mask: before the ink is drawn, blocks of side by side painted dots are summed up (TALLY), and every block that lies with all its neighbours in one shape, without a fold and without a step in depth, is marked as calm (CALM). In a calm one pen() can only come out as 0, so it stops there; why that is certain stands at each test. Everywhere else nothing changes
// side: pen() looks .95 of a line (unit) around, and a block is at least as long as that, so it never looks further than the next one
const BLOCK=`precision highp float;precision highp int;precision highp sampler2D;precision highp usampler2D;
float num(vec4 m){float i=floor(m.r*255.+.5)*256.+floor(m.g*255.+.5);if(i==16386.||i==16388.)return 0.;return i>=49152.?0.:i;}`;
const TALLY=BLOCK+`uniform sampler2D d,z;uniform float slope,world;uniform int side;out uvec4 o;
void main(){ivec2 S=textureSize(d,0),a=ivec2(gl_FragCoord.xy)*side;o=uvec4(65535u,0u,0u,0u);
 if(any(lessThan(a,ivec2(side)))||any(greaterThan(a+2*side,S)))return; // at the edge of the picture pen() looks at the last dots again and again: never calm
 vec4 m=texelFetch(d,a,0);float i=num(m),lo=1e9,hi=-1e9;vec2 n0=vec2(1),n1=vec2(0);bool sea=i==16385.;
 for(int y=0;y<side;y++)for(int x=0;x<side;x++){ivec2 p=a+ivec2(x,y);vec4 q=texelFetch(d,p,0);if(q.xy!=m.xy&&num(q)!=i)return;n0=min(n0,q.ba);n1=max(n1,q.ba);
  if(!sea){float r=texelFetch(z,p,0).r*world-slope*float(p.y);lo=min(lo,r);hi=max(hi,r);}}
 o=uvec4(uint(i),floatBitsToUint(lo),floatBitsToUint(hi),uint(n0.x*255.+.5)|uint(n0.y*255.+.5)<<8|uint(n1.x*255.+.5)<<16|uint(n1.y*255.+.5)<<24);}`;
const CALM=BLOCK+`uniform usampler2D t;uniform float far,ground;out vec4 o;
void main(){ivec2 a=ivec2(gl_FragCoord.xy),S=textureSize(t,0);o=vec4(1);uvec4 m=texelFetch(t,a,0);if(m.x==65535u)return;float lo=1e9,hi=-1e9;vec2 n0=vec2(1),n1=vec2(0);
 for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){uvec4 q=texelFetch(t,clamp(a+ivec2(x,y),ivec2(0),S-1),0);if(q.x!=m.x)return;lo=min(lo,uintBitsToFloat(q.y));hi=max(hi,uintBitsToFloat(q.z));n0=min(n0,vec2(q.w&255u,q.w>>8&255u)/255.);n1=max(n1,vec2(q.w>>16&255u,q.w>>24)/255.);}
 float i=float(m.x);
 // one shape everywhere: no line from its number. Two directions less than .7 apart have a dot product over .75, and a fold needs less than .72
 if(mod(floor(i/16384.),2.)<.5){vec2 u=n0*2.-1.,v=n1*2.-1.,w=v-u,b=max(abs(u),abs(v)),c=max(max(u,-v),0.);float h=sqrt(max(0.,1.-dot(c,c)))-sqrt(max(0.,1.-dot(b,b)));if(dot(w,w)+h*h>.48)return;}
 // without the slope of level ground, which cancels out across a dot, the depths of a pair and of the dot between them are at most hi-lo apart
 if(i!=16385.&&2.*(hi-lo)+.1>(i<.5?ground:far))return;
 o=vec4(0);}`;
// the steps that the four corners of the noise have in common, done once
const VN=['return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);','vec4 q=fract(vec4(i,i+1.)*vec4(123.34,456.21,123.34,456.21)),e=q*(q+45.32),x=q.xzxz,y=q.yyww,s=e.xzxz+e.yyww,h=fract((x+s)*(y+s));return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);'];
put('lab.js',`export const TALLY=${JSON.stringify(TALLY)},CALM=${JSON.stringify(CALM)},VN=${JSON.stringify(VN)};\n`);
put('world.js',change(read('world.js').replaceAll('gl.render(page,cam)','lay2()'),[["import * as T from './three.js';","import * as T from './three.js';import{TALLY,CALM}from'./lab.js';"],
 ['const snap=()=>{','let memo=null;const snap=()=>{if(!lab.memo)return snap0();if(memo&&memo.x===eye.x&&memo.y===eye.y&&memo.Z===eye.Z&&memo.t===turn&&memo.i===tilt&&memo.D===DPR)return memo.v;memo={x:eye.x,y:eye.y,Z:eye.Z,t:turn,i:tilt,D:DPR,v:snap0()};return memo.v},snap0=()=>{'],
 ['two=t*t*(3-2*t)','two9=t*t*(3-2*t),two=!lab.snapTwo?two9:two9<.005?0:two9>.995?1:two9'],
 ['const paintAll=',`const full9=(f,u)=>{const m=new T.ShaderMaterial({glslVersion:'300 es',depthTest:false,depthWrite:false,uniforms:u,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:f}),s=new T.Mesh(new T.PlaneGeometry(2,2),m),c=new T.Scene();s.frustumCulled=false;c.add(s);return[c,u]};
const tally=full9(TALLY,{d:{value:null},z:{value:null},slope:{value:0},world:{value:DEEP*2},side:{value:4}}),calmer=full9(CALM,{t:{value:null},far:{value:0},ground:{value:0}});let mt=null,mc=null;F.uniforms.calm={value:null};F.uniforms.side={value:4};
const lay2=()=>{const to=gl.getRenderTarget();if(lab.mask){const side=max(4,ceil(.95*F.uniforms.unit.value+.001)),w=ceil(rt.width/side),h=ceil(rt.height/side);if(!mt||mt.width!==w||mt.height!==h){mt?.dispose();mc?.dispose();mt=new T.WebGLRenderTarget(w,h,{format:1033,type:1014,minFilter:1003,magFilter:1003,depthBuffer:false});mc=new T.WebGLRenderTarget(w,h,{minFilter:1003,magFilter:1003,depthBuffer:false})}
 const a=tally[1],b=calmer[1],c=rt.scissor,x=floor(c.x/side),y=floor(c.y/side);a.d.value=rt.textures[1];a.z.value=rt.depthTexture;a.side.value=F.uniforms.side.value=side;a.slope.value=K/S/(eye.Z*DPR*SS);b.t.value=mt.texture;b.far.value=F.uniforms.far.value;b.ground.value=F.uniforms.ground.value;F.uniforms.calm.value=mc.texture;
 for(const t of[mt,mc]){t.scissorTest=rt.scissorTest;t.scissor.set(x,y,ceil((c.x+c.z)/side)-x,ceil((c.y+c.w)/side)-y)}const auto=gl.autoClear;gl.autoClear=false;gl.setRenderTarget(mt);gl.render(tally[0],cam);gl.setRenderTarget(mc);gl.render(calmer[0],cam);gl.autoClear=auto;gl.setRenderTarget(to)}gl.render(page,cam)};
const paintAll=`],
['const all=need||SHIP.visible','const all=need||lab.always||SHIP.visible'],
 ['slow>2&&(SS>1','!lab.hold&&slow>2&&(SS>1'],
 ['let DPR=FULL','const lab={};let DPR=FULL'],
 ['ask({key:q.key,line:q.line,full:+near}','ask({key:q.key,line:q.line,full:+near,light:lab.light}'],
 ["ask({part:[part,...col?col.split(','):[]],both:1},d=>{t.geo=d.g.map(geo);got=null})","t.q={part:[part,...col?col.split(','):[]],both:1};ask({...t.q},d=>{t.geo=d.g.map(geo);got=null})"],
 ['return{reveal',`// the other set of models: each place and thing keeps both
const swap=l=>{if(!!lab.light===l)return;lab.light=l;for(const q of places){for(const m of[q.full,q.lite])if(m){m.visible=false;pose(m,false)}const o=[q.full,q.lite];[q.full,q.lite]=q.alt??[];q.alt=o;q.now=null}for(const t of kinds.values()){for(const m of t.mesh)if(m){scene.remove(m);m.dispose()}t.mesh=[];const o=t.geo;t.geo=t.alt;t.alt=o;if(!t.geo)ask({...t.q,light:l},d=>{t.geo=d.g.map(geo);got=null})}got=null;need=true};
Object.assign(lab,{scene,wind,page,cam,kinds,thing,F,lands,places,swap,rt:()=>rt,mc:()=>mc,pics:()=>pics,dots(d){lab.dpr=d;DPR=low=d||FULL;need=true}});
return{draw,places,lab,think(){for(const o of lands)for(const q of o.cells)q.e.visible=see(q.x,q.y,0,q.r,q.h);gather();houses();cull([0,0,vw,vh])},reset(){lab.dots(0);plain=rough=weak=false},reveal`]]));
// lighter models: round shapes from half as many sides, which are corners the round ones have too, and nothing smaller than one step of the drawing
put('art/kit3.js',change(read('art/kit3.js'),[['n=o.seg||24','n=lod.sides&&(o.seg||24)>8?(o.seg||24)>>1:o.seg||24'],['n=o.seg||16,m=10','n=lod.sides&&(o.seg||16)>8?(o.seg||16)>>1:o.seg||16,m=lod.sides?5:10'],['export const begin=','export const lod={sides:0};export const begin=']]));
put('art/build.js',change(read('art/build.js'),[['{smoke,','{lod,smoke,'],['export const build=q=>{','export const build=q=>{lod.sides=q.light?1:0;'],['size<3.2)break;',"size<3.2)break;if(full&&lod.sides&&size<1.2)continue;"]]));
// the book is not needed here, and a file needs an ending to be served
put('pack.js',change(read('pack.js'),[["'data/'+f","'data/'+f+'.bin'"],["globalThis.document&&unpack('book')",'null']]));
for(const f of['land-0','relief-0','places'])put(`data/${f}.bin`,fs.readFileSync(new URL('data/'+f,R)));put('gelasio.woff2',fs.readFileSync(new URL('gelasio.woff2',R)));
