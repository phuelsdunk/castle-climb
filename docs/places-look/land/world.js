// The whole map in 3D, in pen and watercolour: the ground of the terrain generator, its coasts, rivers and roads, and every place and thing on it. A parallel camera. The same two steps as for a single place (look.js): first colours, shades and the number of every shape, then the ink where these change
import * as T from './three.js';import {paint,finish,NOISE} from './look.js';import {island,whose,C,wide} from './ground.js';import './themes.js';
const {max,min,abs,hypot,floor,ceil,round,log2,sin,cos,PI}=Math,lim=(v,a=0,b=1)=>max(a,min(b,v)),rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),DEEP=40000,SIZE=[19120,19632],SPOT=8,CH=32;
const VIEW='uniform vec3 X,Y,Z,eye;uniform vec2 zoom;',OUT=`gl_Position=vec4(dot(wp,X)*zoom.x,dot(wp,Y)*zoom.y,-dot(wp,Z)/${DEEP}.,1.);`;
// light and hatching on the ground, in the measures of the drawings but never finer than the screen can show. W: a spot on the paper, k: how wide one step of the drawing is there
const INKS=`${NOISE}const vec3 INK=vec3(.231,.165,.106);uniform float pen,pale;
float ln(float d,float w){float f=fwidth(d)*.75+.0001;return 1.-smoothstep(w*.5-f,w*.5+f,d);}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
float hatch(vec2 p){float g=mod(p.x*.8-p.y+.9*vn(p*.16),5.6);return ln(abs(g-2.8),.85);}
float tuft(vec2 p,float much){vec2 s=vec2(44.,34.),i=floor(p/s),q=p-i*s;if(h1(i)>much)return 0.;q-=vec2(10.+h1(i+2.)*24.,8.+h1(i+4.)*10.);return max(ln(seg(q,vec2(0),vec2(0,9)),1.3),max(ln(seg(q,vec2(0),vec2(-3.5,7)),1.3),ln(seg(q,vec2(0),vec2(3.5,7)),1.3)));}
float wave(vec2 p){vec2 s=vec2(74.,46.),i=floor(p/s),q=p-i*s;if(h1(i)>.5)return 0.;q-=vec2(8.+h1(i+2.)*30.,12.+h1(i+4.)*22.);if(q.x<0.||q.x>24.)return 0.;return ln(abs(q.y-3.*sin(q.x*.5236)),1.3);}
`;
const land=()=>new T.ShaderMaterial({glslVersion:'300 es',side:T.DoubleSide,uniforms:{X:{value:0},Y:{value:0},Z:{value:0},eye:{value:0},zoom:{value:0},pen:{value:0},pale:{value:0},px:{value:1},sd:{value:null},tint:{value:null},high:{value:null},stone:{value:null},size:{value:new T.Vector3}},vertexShader:VIEW+`in vec4 rock;uniform vec3 size;out vec3 P,M;out vec2 D,uv0;out vec3 R;void main(){vec3 g=(modelMatrix*vec4(position,1.)).xyz,wp=g-eye;P=g;M=normal;R=rock.xyz;uv0=position.xz/size.xy;D=vec2(dot(g-vec3(9560.,0.,9816.),X),dot(g-vec3(9560.,0.,9816.),Y));${OUT}}`,fragmentShader:`precision highp float;layout(location=0) out vec4 a;layout(location=1) out vec4 b;in vec3 P,M,R;in vec2 D,uv0;uniform vec3 X,Y,Z;uniform float px;uniform sampler2D sd,tint,high,stone;${INKS}
void main(){vec4 s=texture(sd,uv0);float coast=s.r*255.-128.;if(coast<0.)discard;vec3 m=normalize(M),n=vec3(dot(m,X),dot(m,Y),dot(m,Z));vec2 W=D/pen;
 float river=s.g*64.-32.,road=s.b*64.,rk=R.x*255.,near=smoothstep(.1,.3,px),k=vn(P.xz*.02)*.6+vn(P.xz*.07)*.4-.5,elev=P.y-rk,wob=(vn(P.xz*.11)-.5)*6.;
 // the wash of the land, stronger on the hills, with patches where the brush was wetter
 vec3 w=texture(tint,uv0).rgb,hi=texture(high,uv0).rgb,c=mix(w,hi,.85*smoothstep(26.,74.,elev+k*26.));float p=vn(P.xz*.0065+7.)+.12*k;c=mix(c,hi,.2*smoothstep(.66,.672,p));c=mix(c,vec3(1.,.965,.867),.2*(1.-smoothstep(.27,.282,p)));
 c=mix(vec3(.902,.827,.627),c,smoothstep(8.5,9.5,coast+k*3.));if(pale>.5)c=vec3(.98,.965,.918);
 float steep=1.-m.y,dark=smoothstep(.2,.235,n.x+k*.16)*smoothstep(.015,.05,steep),lit=(1.-smoothstep(-.235,-.2,n.x+k*.16))*smoothstep(.015,.05,steep),h=hatch(W),ink=0.;
 // the line over a hill, where the ground turns away from you
 ink=.85*(1.-smoothstep(.13,.21,n.z))*step(.05,steep)*(1.-smoothstep(-16.,-6.,river))*smoothstep(3.,9.,coast);
 bool wet=river>0.&&rk<12.;
 if(rk>7.){ // rock: its own colour, snow near the top, lava on a volcano
  float f=R.y,e=smoothstep(7.,10.,rk+k*4.);vec3 r=R.z>.5?vec3(.50,.45,.40):texture(stone,uv0).rgb;float sn=f-.7+.07*sin(W.x*.16)+.05*sin(W.x*.37+2.);if(pale>.5)r=c;
  if(R.z>.5){float q=f*2.;if(q>.8+.06*sin(W.x*.3)||(q>.36+.12*sin(W.x*.45)&&abs(n.x)<.1+.1*(q-.4)))r=pale>.5?r:vec3(.776,.478,.282);}else{if(sn>0.&&pale<.5)r=vec3(.949,.914,.831);ink=max(ink,.9*ln(abs(sn)/max(fwidth(sn),1e-5)*fwidth(W.x),1.5));}
  c=mix(c,r,e);dark=smoothstep(.0,.05,n.x+k*.1);lit=1.-smoothstep(-.45,-.4,n.x);
  // the fold between the light and the dark side
  ink*=smoothstep(.04,.25,px);ink=max(ink,.75*smoothstep(.04,.25,px)*e*smoothstep(.3,.42,steep)*ln(abs(n.x+k*.1)/max(fwidth(n.x+k*.1),1e-5)*fwidth(W.x),1.2));}
 if(pale<.5){c=mix(c,vec3(1.,.965,.867),.26*lit);c=mix(c,vec3(.29,.2,.133),(rk>7.?.22:.13)*dark);}
 c=mix(c,INK,(pale>.5?.55:.36)*dark*h);
 if(rk<5.&&!wet&&road>14.&&coast>10.)ink=max(ink,.7*tuft(W,.16+.3*smoothstep(.05,.2,steep)));
 float id=rk>7.?4.:2.,wt=.34;
 if(wet){c=pale>.5?c:vec3(.663,.765,.753);id=3.;wt=.3;ink=0.;}
 // roads: a light band, a broken line on both sides, never thinner than a dot or two
 if(rk<12.){float half0=max(5.6,1.1/px),o=.9*pen;c=mix(c,pale>.5?vec3(.98,.965,.918):vec3(.937,.875,.698),smoothstep(half0+.6/px,half0-.6/px,road));if(road<half0+2.*o){ink*=step(half0,road);ink=max(ink,.8*near*ln(abs(road-half0)/o,1.5)*smoothstep(.3,.36,vn(P.xz*.13+5.)));}if(wet&&road<half0){id=2.;wt=.34;}}
 a=vec4(mix(c,INK,ink),wt);b=vec4((64.*256./256.)/255.,id/255.,n.x*.5+.5,n.y*.5+.5);}`});
const sea=()=>new T.ShaderMaterial({glslVersion:'300 es',side:T.DoubleSide,uniforms:{X:{value:0},Y:{value:0},Z:{value:0},eye:{value:0},zoom:{value:0},pen:{value:0},pale:{value:0},px:{value:1},shore:{value:null}},vertexShader:VIEW+`out vec3 P;out vec2 D;void main(){vec3 wp=position-eye;P=position;D=vec2(dot(position-vec3(9560.,0.,9816.),X),dot(position-vec3(9560.,0.,9816.),Y));${OUT}}`,fragmentShader:`precision highp float;layout(location=0) out vec4 a;layout(location=1) out vec4 b;in vec3 P;in vec2 D;uniform vec3 Z;uniform float px;uniform sampler2D shore;${INKS}
void main(){vec2 W=D/pen,u=P.xz/vec2(${SIZE});float d=texture(shore,u).r*255.;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)d=255.;vec3 c=pale>.5?vec3(.98,.965,.918):vec3(.663,.765,.753);vec2 q=P.xz+420.*(vec2(vn(P.zx*.0021),vn(P.xz*.0023+9.))-.5)+vec2(P.z,-P.x)*.6;float k=vn(q*.0016+3.)*.6+vn(q.yx*.0041)*.4+.05*vn(P.xz*.05);if(pale<.5){c=mix(c,vec3(.58,.70,.70),.28*smoothstep(.6,.62+.004/px,k));c=mix(c,vec3(1.,.965,.867),.13*(1.-smoothstep(.34-.004/px,.36,k)));c=mix(c,vec3(.80,.86,.82),.5*(1.-smoothstep(4.,42.,d)));}
 float w=.8*pen+.25/px,i=0.;for(int j=0;j<3;j++){float r=j==0?10.:j==1?22.:37.;i=max(i,(j==0?.5:j==1?.3:.2)*(1.-smoothstep(w*.5,w*.5+.8/px,abs(d-r-1.6*sin(W.x*.05)))));}
 i=max(i*smoothstep(.06,.2,px),.42*wave(W)*step(48.,d));a=vec4(mix(c,INK,i),.5);b=vec4(64./255.,1./255.,.5,.5);}`});
// one shader for all that stands on the land: the one of the single places, with a place in the world
const model=()=>{const m=paint(),f=m.fragmentShader;for(const u of['X','Y','Z'])m.uniforms[u].value=0;Object.assign(m.uniforms,{eye:{value:0},zoom:{value:0},zc:{value:0},add:{value:0}});m.vertexShader=VIEW+`uniform float zc,add;in vec4 col;in vec2 tuv;in vec3 mid,half3;in vec4 opt;out vec3 C;out vec2 S,Q,D;out vec3 N;flat out vec4 O;
void main(){mat4 m=modelMatrix;float i=mod(opt.x,16384.),more=add;
#ifdef USE_INSTANCING
m=m*instanceMatrix;more+=float(gl_InstanceID)*61.;
#endif
 float s=length(m[0].xyz);mat3 R=mat3(m)/s;vec3 x=X*R,y=Y*R,z=Z*R,p=position/32.,v=p-mid/32.,h=half3/32.,e=h;bool r=mod(floor(opt.y/16.),2.)>.5;if(r)h.x=h.z=max(h.x,h.z);
 float w=r?length(vec2(x.x*e.x,x.z*e.z)):dot(abs(x),h),t=r?length(y*e):dot(abs(y),h);D=vec2(dot(v,x),dot(v,y));S=D/vec2(max(w,.01),max(t,.01));Q=tuv/16.;C=col.rgb;O=opt;O.x=opt.x-i+mod(i+more,16300.)+20.;N=vec3(dot(normal,x),dot(normal,y),dot(normal,z));
 vec3 wp=(m*vec4(p-vec3(0.,0.,zc),1.)).xyz-eye;${OUT}}`;m.fragmentShader=f;return m};
const tex=(d,w,h,near)=>{const t=new T.DataTexture(d,w,h);t.minFilter=t.magFilter=near?1003:T.LinearFilter;t.needsUpdate=true;return t};
const geo=g=>{const o=new T.BufferGeometry,four={position:4,normal:4,col:4,tuv:2,mid:4,half3:4,opt:4};for(const k in four)o.setAttribute(k,new T.BufferAttribute(g[k],four[k],k==='normal'||k==='col'));o.setIndex(new T.BufferAttribute(g.index,1));o.userData.far=g.far;return o};
export class Map3{
 // want: called when a new picture is needed
 constructor(canvas,want){this.cv=canvas;this.want=want;this.gl=new T.WebGLRenderer({canvas,alpha:true,antialias:false,preserveDrawingBuffer:true});this.gl.setPixelRatio(1);this.scene=new T.Scene;this.page=new T.Scene;this.cam=new T.OrthographicCamera(-1,1,1,-1,-1,1);this.f=finish(`#define WORLD ${DEEP*2}.\n#define INKED`);Object.assign(this.f.uniforms,{far:{value:3.5},ground:{value:8},soft:{value:1}});const s=new T.Mesh(new T.PlaneGeometry(2,2),this.f);s.frustumCulled=false;this.page.add(s);
  this.U={X:new T.Vector3,Y:new T.Vector3,Z:new T.Vector3,eye:new T.Vector3,zoom:{x:1,y:1,isVector2:true,toArray(a=[],i=0){a[i]=this.x;a[i+1]=this.y;return a}}};this.mats=[];this.sea=this.share(sea());this.thing=this.share(model());this.isles=[];this.places=[];this.kinds=new Map;this.view={x:SIZE[0]/2,z:SIZE[1]/2,px:.05,yaw:0,tilt:38};this.pale=0;this.pend=new Map;this.ids=0;this.queue=[];this.busy=0;
  const n=max(1,min(4,(navigator.hardwareConcurrency||2)-1));this.crew=Array.from({length:n},()=>{const w=new Worker(new URL('./worker.js',import.meta.url),{type:'module'});w.free=1;w.onmessage=({data:d})=>{w.free=1;const f=this.pend.get(d.id);this.pend.delete(d.id);f(d);this.next()};w.onerror=e=>console.error('worker',e.message);return w})}
 share(m){for(const k in this.U)m.uniforms[k].value=this.U[k];this.mats.push(m);return m}
 // work for the crew, what is nearest to the middle of the view first
 ask(q,done,at){this.queue.push({q,done,at});this.next()}
 next(){for(const w of this.crew)if(w.free&&this.queue.length){let b=0,m=1e12;this.queue.forEach((j,i)=>{const d=j.at?hypot(j.at[0]-this.view.x,j.at[1]-this.view.z):-1;if(d<m){m=d;b=i}});const[j]=this.queue.splice(b,1);j.q.id=++this.ids;this.pend.set(j.q.id,j.done);w.free=0;w.postMessage(j.q)}}
 get left(){return this.queue.length+this.pend.size}
 add(g,m,order=0){const o=new T.Mesh(g,m);o.frustumCulled=false;this.scene.add(o);return o}
 async load(base,tell=()=>{}){const data=await(await fetch(base+'world.json')).json(),SX=ceil(SIZE[0]/C),SY=ceil(SIZE[1]/C),shore=new Float32Array(SX*SY).fill(1e3);
  for(const w of data){const buf=await(await fetch(base+`relief${w.n}.bin`)).arrayBuffer(),[ox,oy]=w.at,o=island(w,buf,w.places.map(p=>[p[4],p[5],p[7],p[8]]));this.isle(w,o);
   for(let b=0;b<o.NY;b++)for(let a=0;a<o.NX;a++){const x=(a*C+ox)/C,y=(b*C+oy)/C,X=round(x),Y=round(y);if(X<0||Y<0||X>=SX||Y>=SY)continue;const f=o.F(a*C,b*C),i=Y*SX+X;if(f>0)shore[i]=0;else if(shore[i]>C){let near=0;for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1]]){const g=o.F((a+p)*C,(b+q)*C);if(g>0)near=max(near,g/(g-f))}if(near)shore[i]=C*(1-near)}}
   tell(w);this.want();await new Promise(r=>setTimeout(r))}
  for(const s of[1,-1])for(let n=0;n<SX*SY;n++){const i=s>0?n:SX*SY-1-n,a=i%SX,b=i/SX|0;for(const[x,y]of[[-s,0],[0,-s],[-s,-s],[s,-s]])if(a+x>=0&&a+x<SX&&b+y>=0&&b+y<SY)shore[i]=min(shore[i],shore[i+x+y*SX]+C*hypot(x,y))}
  const d=new Uint8Array(SX*SY*4);shore.forEach((v,i)=>d[i*4]=min(255,v));this.sea.uniforms.shore.value=tex(d,SX,SY);const g=new T.BufferGeometry,E=3e4,[W,H]=SIZE;g.setAttribute('position',new T.BufferAttribute(new Float32Array([-E,-2,-E,-E,-2,H+E,W+E,-2,H+E,-E,-2,-E,W+E,-2,H+E,W+E,-2,-E]),3));this.add(g,this.sea);this.want();return data}
 // one island: its ground in squares, its pictures (coast, rivers, roads, colours), and all that stands on it
 isle(w,o){const[ox,oz]=w.at,A=ceil(w.w/SPOT),B=ceil(w.h/SPOT),sd=new Uint8Array(A*B*4),wet=new Float32Array(A*B).fill(-32),way=new Float32Array(A*B).fill(64);
  const draw=(l,R,f)=>{for(let i=1;i<l.length;i++){const[a,b]=[l[i-1],l[i]],X=b[0]-a[0],Y=b[1]-a[1],L=X*X+Y*Y||1;for(let y=max(0,floor((min(a[1],b[1])-R)/SPOT));y<=min(B-1,(max(a[1],b[1])+R)/SPOT);y++)for(let x=max(0,floor((min(a[0],b[0])-R)/SPOT));x<=min(A-1,(max(a[0],b[0])+R)/SPOT);x++){const px=(x+.5)*SPOT-a[0],py=(y+.5)*SPOT-a[1],u=lim((px*X+py*Y)/L);f(y*A+x,hypot(px-X*u,py-Y*u),i-1+u)}}};
  for(const r of w.rivers)draw(r.p,58,(i,d,t)=>{const a=floor(t),e=min(a+1,r.p.length-1);wet[i]=max(wet[i],wide(r,a)+(wide(r,e)-wide(r,a))*(t-a)-d)});for(const r of w.ways)draw(r,64,(i,d)=>way[i]=min(way[i],d));
  for(let y=0;y<B;y++)for(let x=0;x<A;x++){const i=y*A+x;sd[i*4]=lim(round(o.F((x+.5)*SPOT,(y+.5)*SPOT)+128),0,255);sd[i*4+1]=lim((wet[i]+32)*4,0,255);sd[i*4+2]=min(255,way[i]*4);sd[i*4+3]=255}
  // the colours of the lands run into each other at their borders; woods are darker, so that they still show from far away
  const land0=whose(w.places.map(p=>[p[4],p[5],p[2]])),of=(x,y)=>THEME.find(t=>t.name===land0(x,y));const wash=(key)=>{const k=32,a=ceil(w.w/k),b=ceil(w.h/k),cv=document.createElement('canvas'),c2=document.createElement('canvas');cv.width=c2.width=a;cv.height=c2.height=b;const x=cv.getContext('2d'),y=c2.getContext('2d',{willReadFrequently:true});x.scale(1/k,1/k);for(let j=0;j<b;j++)for(let i=0;i<a;i++){x.fillStyle=of(i*k+16,j*k+16)[key];x.fillRect(i*k,j*k,k,k)}
   if(key!=='rock')x.globalAlpha=.2;if(key!=='rock')for(const[p,q]of[...w.t,...w.o]){x.fillStyle='#5f7a4a';x.beginPath();x.arc(p,q,34,0,7);x.fill()}y.filter='blur(2px)';y.drawImage(cv,0,0);return tex(new Uint8Array(y.getImageData(0,0,a,b).data.buffer),a,b)};
  const m=this.share(land());m.uniforms.sd.value=tex(sd,A,B);m.uniforms.tint.value=wash('wash');m.uniforms.high.value=wash('hill');m.uniforms.stone.value=wash('rock');m.uniforms.size.value.set(A*SPOT,B*SPOT,0);
    // squares of ground, twice as fine where a mountain stands
  const J={};const index=(n,s=1)=>J[n+'/'+s]??=(()=>{const I=[],r=(n+1)*s;for(let b=0;b<n;b+=s)for(let a=0;a<n;a+=s){const i=b*(n+1)+a;(a/s+b/s)%2?I.push(i,i+r,i+s,i+s,i+r,i+r+s):I.push(i,i+r,i+r+s,i,i+r+s,i+s)}return new T.BufferAttribute(new Uint16Array(I),1)})(),isle={w,o,ox,oz,cells:[]};
  for(let b=0;b*CH<o.NY;b++)for(let a=0;a*CH<o.NX;a++){let dry=0,rk=0,top=0;for(let j=-1;j<=CH+1;j++)for(let i=-1;i<=CH+1;i++){const x=(a*CH+i)*C,y=(b*CH+j)*C;if(o.F(x,y)>0)dry=1;if(!rk&&!(i%2)&&!(j%2)&&o.rock(x,y)[0]>0)rk=1}if(!dry)continue;
   const n=rk?CH*2:CH,q=CH*C/n,P=new Float32Array((n+1)**2*3),M=new Int8Array((n+1)**2*4),R=new Uint8Array((n+1)**2*4);for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=a*CH*C+i*q,y=b*CH*C+j*q,k=j*(n+1)+i;let h=o.high(x,y);if(rk&&(i===0||i===n)&&j%2)h=(o.high(x,y-q)+o.high(x,y+q))/2;if(rk&&(j===0||j===n)&&i%2)h=(o.high(x-q,y)+o.high(x+q,y))/2;const r=o.rock(x,y),e=r[0]>0?6:12,dx=(o.high(x-e,y)-o.high(x+e,y))/2/e,dz=(o.high(x,y-e)-o.high(x,y+e))/2/e,l=hypot(dx,1,dz);P.set([x,h,y],k*3);top=max(top,h);M.set([dx/l*127,127/l,dz/l*127,0],k*4);R.set([min(255,r[0]),r[1]*255,r[2]?255:0,0],k*4)}
   const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(M,4,true));g.setAttribute('rock',new T.BufferAttribute(R,4,true));g.setIndex(index(n));const e=this.add(g,m);e.position.set(ox,0,oz);isle.cells.push({e,fine:index(n),rough:index(n,rk?2:1),x:ox+(a+.5)*CH*C,z:oz+(b+.5)*CH*C,r:CH*C*.71,h:top})}
  this.isles.push(isle);
  w.places.forEach((p,i)=>{const[key,name,land,sub,x,y,s,gw,rz,line]=p,q={key,name,land,sub,x:x+ox,z:y+oz,y:o.high(x,y)+1.2,s,r:max(gw,rz),line,n:this.places.length};this.places.push(q);this.ask({key,line,full:0},d=>{q.zc=d.zc;q.lite=this.stand(q,d.g[0]);this.want()},[q.x,q.z])});
  const put=(l,x,y,k=1,turn=0,z)=>{if(!l)return;const id=l[0]+'.'+(l[2]||'');let t=this.kinds.get(id);if(!t){t={at:[],r:0};this.kinds.set(id,t);this.ask({part:[l[0],l[2]],both:1},d=>{t.geo=d.g.map(geo);t.mesh=t.geo.map(g=>{const e=new T.InstancedMesh(g,this.thing,t.at.length);e.frustumCulled=false;e.onBeforeRender=()=>{this.thing.uniforms.zc.value=0;this.thing.uniforms.add.value=t.add;this.thing.uniformsNeedUpdate=true};this.scene.add(e);return e});this.want()});t.add=this.kinds.size*977}t.at.push([x+ox,z??o.high(x,y),y+oz,l[1]*k,turn])};
  for(const[x,y,k,v]of w.t)put(of(x,y).t[v],x,y,k);for(const[x,y,k]of w.o)put(of(x,y).o,x,y,k);for(const[x,y,n]of w.A)put(of(x,y).more[n]||THINGS[n],x,y);for(const[x,y]of w.S0)put(['stones',.34],x,y);for(const[x,y,r]of w.bridges)put(['footbridge',.42],x,y,1,-r,o.high(x,y)+1);for(const[n,x,y]of w.doors)put(n==='cave'?['cave',.4]:['runestone',.5],x,y-8);for(const[n,x,y,k]of w.sea)put(SEA[n],x,y,k,0,0);for(const v of Object.values(w.vents))put(['puff',.6],v[0],v[1],1,0,o.low(v[0],v[1])+v[2]*1.12);put(['pier',.55],w.hub[0]-70,w.hub[1]+150,1,90,8);put(['ship',.62],w.hub[0]-120,w.hub[1]+190,1,0,0)}
 stand(q,g){const e=this.add(geo(g),this.thing);e.position.set(q.x,q.y,q.z);e.scale.set(q.s,q.s,q.s);e.onBeforeRender=()=>{this.thing.uniforms.zc.value=q.zc;this.thing.uniforms.add.value=q.n*523%16000;this.thing.uniformsNeedUpdate=true};return e}
 // what the ground is, dot by dot, without anything on it: 1 sea, 3 river, 4 rock, 2 other land (for check.cjs)
 mask(w,h){const hide=this.scene.children.filter(e=>e.material===this.thing);this.draw(w,h,1);for(const e of hide)e.visible=false;this.gl.setRenderTarget(this.rt);this.gl.clear();this.gl.render(this.scene,this.cam);const d=new Uint8Array(w*h*4);this.gl.readRenderTargetPixels(this.rt,0,0,w,h,d,undefined,1);this.gl.setRenderTarget(null);const o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)o[(h-1-y)*w+x]=d[(y*w+x)*4+1];return o}
 // where a spot of the world is on the screen, in dots of the page from its middle, and back (at a height of y)
 on(x,y,z){const v=this.view,a=-v.yaw*PI/180,t=v.tilt*PI/180,X=(x-v.x)*cos(a)+(z-v.z)*sin(a),D=-(x-v.x)*sin(a)+(z-v.z)*cos(a);return[X*v.px,(D*sin(t)-y*cos(t))*v.px]}
 at(X,Y,y=0){const v=this.view,a=-v.yaw*PI/180,t=v.tilt*PI/180,p=X/v.px,d=(Y/v.px+y*cos(t))/sin(t);return[v.x+p*cos(a)-d*sin(a),v.z+p*sin(a)+d*cos(a)]}
 // w, h: the size on the page, ratio: dots of the picture for each of it
 draw(w,h,ratio){const v=this.view,W=round(w*ratio),H=round(h*ratio),px=v.px*ratio;if(!this.rt||this.rt.width!==W||this.rt.height!==H){this.rt?.dispose();this.rt=new T.WebGLRenderTarget(W,H,{count:2,minFilter:1003,magFilter:1003,depthTexture:new T.DepthTexture(W,H,T.FloatType)});this.gl.setSize(W,H,false)}
  const a=-v.yaw*PI/180,t=v.tilt*PI/180,s=sin(a),c=cos(a),S=sin(t),K=cos(t),U=this.U;U.X.set(c,0,s);U.Y.set(s*S,K,-c*S);U.Z.set(-s*K,S,c*K);U.eye.set(v.x,0,v.z);U.zoom.x=2*px/W;U.zoom.y=2*px/H;
  // pen: how wide one step of the drawing is on the land. Half a step of the land, as at the places, and twice that each time the lines would get too close
  const step=.5*px,pen=.5*2**max(0,ceil(log2(.62*ratio**.5/step)));for(const m of this.mats){const u=m.uniforms;if(u.pen)u.pen.value=pen;if(u.px)u.px.value=px;if(u.fade)u.fade.value=lim((step-.28)/.3);u.pale.value=this.pale}
  const F=this.f.uniforms,o=this.on(SIZE[0]/2,0,SIZE[1]/2);F.c.value=this.rt.textures[0];F.d.value=this.rt.textures[1];F.z.value=this.rt.depthTexture;F.unit.value=max(step,.62*ratio);F.off.value.set(W/2+o[0]*ratio,H/2-o[1]*ratio,0);F.pale.value=this.pale;F.soft.value=.5+.5*lim((step-.04)/.14);F.far.value=max(3.5,2.4*F.unit.value/px);F.ground.value=max(16,12*F.unit.value/px);
  const see=(x,y,z,r,up)=>{const[p,q]=this.on(x,y,z);return abs(p)<w/2+r*v.px&&q>-h/2-r*v.px&&q-up*v.px<h/2+r*v.px};let n=0;
  for(const i of this.isles)for(const q of i.cells){q.e.visible=see(q.x,0,q.z,q.r,q.h);q.e.geometry.index=v.px<.1?q.rough:q.fine}
  const close=step>.3,tiny=step<.11,some=g=>g.setDrawRange(0,tiny?g.userData.far:Infinity);for(const q of this.places){const on=see(q.x,q.y,q.z,q.r*1.3+20,170*q.s*1.6);q.on=on;if(on&&close&&!q.full&&!q.asked){q.asked=1;this.ask({key:q.key,line:q.line,full:1},d=>{q.asked=0;q.zc=d.zc;q.full=this.stand(q,d.g[0]);this.want()},[q.x,q.z])}if(q.full&&!on&&this.places.filter(p=>p.full).length>60){q.full.geometry.dispose();this.scene.remove(q.full);q.full=null}const f=close&&q.full;if(q.full)q.full.visible=on&&!!f;if(q.lite){q.lite.visible=on&&!f;some(q.lite.geometry)}}
  const M=new T.Matrix4;for(const t of this.kinds.values())if(t.mesh){const e=t.mesh[close?1:0],x=t.mesh[close?0:1];x.visible=false;let n=0;if(step>.045)for(const[x,y,z,k,r]of t.at)if(see(x,y,z,90*k+10,130*k)){const g=r*PI/180,c=cos(g)*k,s=sin(g)*k;M.set(c,0,s,x,0,k,0,y,-s,0,c,z,0,0,0,1);e.setMatrixAt(n++,M)}if(!close)some(e.geometry);e.count=n;e.visible=n>0;e.instanceMatrix.needsUpdate=true}
  this.gl.setClearColor(0,0);this.gl.setRenderTarget(this.rt);this.gl.clear();this.gl.render(this.scene,this.cam);this.gl.setRenderTarget(null);this.gl.render(this.page,this.cam)}}
