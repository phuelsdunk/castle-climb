// Pictures of the pieces people play as (figure.js): yours and everybody you meet, in games, in lists and on the map. A paint of their own: three shades, a strong ink line and nothing around them
import * as T from './three.js';
import {figure} from './figure.js';
import {WORLD} from './land-data.js';
const NEAR=.645,TILT=42*Math.PI/180,[WW,WH]=WORLD;
const V=(x,y,z)=>new T.Vector3(x,y,z),PAD=26,GRID=Object.fromEntries(['gx','gy','gz','go','gs'].map(k=>[k,{value:V(1,1,1)}])),
 SPOT=`uniform vec3 gx,gy,gz,go,gs;vec4 spot(vec3 w){w-=vec3(${WORLD[0]/2}.,-${WORLD[1]/2}.,0.);vec2 p=floor(vec2(dot(gx,w),dot(gy,w))*256.+.5)/256.;return vec4((p+go.xy)/gs.xy,-dot(gz,w)/40000.,1.);}`;
const TONE='vec3 tone(vec3 c,vec3 n,float k){vec3 q=n*n;k*=q.x*(n.x>0.?.7:.9)+q.y*(n.y<0.?1.:.8)+q.z*(n.z>0.?1.07:.6);k=k>.93?1.06:k>.78?.9:.72;return c*k*mix(vec3(.93,.95,1.12),vec3(1.),smoothstep(.68,.98,k));}';
const drawn=({alpha=1,mark=1}={})=>new T.ShaderMaterial({side:T.DoubleSide,transparent:alpha<1,depthWrite:alpha===1,uniforms:{...GRID,alpha:{value:alpha*mark}},vertexShader:`${SPOT}attribute vec3 color;varying vec3 tint,q;
void main(){mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=m*instanceMatrix;
#endif
vec4 w=m*vec4(position,1.);tint=color;q=mat3(m)*position;gl_Position=spot(w.xyz);}`,fragmentShader:`uniform vec3 gz;varying vec3 tint,q;uniform float alpha;${TONE}
void main(){vec3 n=normalize(cross(dFdx(q),dFdy(q)));if(dot(n,gz)<0.)n=-n;gl_FragColor=vec4(tone(tint,n,1.),alpha);}`});
const NOISE='uniform float ft;float fh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y);}';
const geo=o=>{const g=new T.BufferGeometry();for(const k in o)g.setAttribute(k,new T.BufferAttribute(new Float32Array(o[k]),3));return g},canvas=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c};
// gl: the renderer of the map, so that the phone needs only one. Returns what makes a picture of one figure
export function painting(gl){const house=drawn(),cam=new T.OrthographicCamera();
const pic=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthTexture:new T.DepthTexture(1,1,T.FloatType)}),U={cut:{value:0},lie:{value:V(1,0,0)},c:{value:pic.texture},d:{value:pic.depthTexture},s:{value:V(1,1,1)},cam:{value:V(1,2,1)},o:{value:V(0,0,0)}};
const page=new T.Scene(),sheet=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:U,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;precision highp sampler2D;uniform sampler2D c,d;uniform vec3 s,cam,o,lie;uniform float cut;${NOISE.replace('uniform float ft;','')}
// paint and paper lie on the land and grow with it, or they would race over it while you zoom or turn. Two sizes, one twice as fine, take turns, so that the strokes stay about as big on the screen. lie: how the map is turned, and how far it is on the way to the finer one. Both start from the same spot: the finer one becomes the coarser one of the next size, and any shift between them makes the paint jump there
vec2 w;float brush(vec2 e){float k=lie.z;return(mix(fn(w*e),fn(w*e*2.),k)-.5)/sqrt(k*k+(1.-k)*(1.-k))+.5;}float brush(float d){return brush(vec2(1./d));}
float far(ivec2 p){return texelFetch(d,p,0).r*80000.;}
float bend(ivec2 p,ivec2 e,float m){return abs(far(p+e)+far(p-e)-2.*m);}
// the big patches of watercolour are part of the land: always the same ones, whatever the zoom
float wash(float d){return fn(w*exp2(lie.z)*${NEAR}/cam.z/d);}
ivec2 G;vec2 R;
vec4 dotAt(vec2 e){vec2 a=R+e,i=floor(a),f=a-i;ivec2 b=G+ivec2(i);return mix(mix(texelFetch(c,b,0),texelFetch(c,b+ivec2(1,0),0),f.x),mix(texelFetch(c,b+ivec2(0,1),0),texelFetch(c,b+ivec2(1),0),f.x),f.y);}
float mark(vec2 e){return step(.96,texelFetch(c,G+ivec2(floor(R+e+.5)),0).a);}
void main(){G=ivec2(gl_FragCoord.xy)+ivec2(${PAD});w=(vec2(G)-o.xy)/s.z;w=mat2(lie.x,lie.y,-lie.y,lie.x)*vec2(w.x,w.y/${Math.cos(TILT).toFixed(4)})*exp2(-lie.z);R=(vec2(brush(7.),brush(vec2(-1./7.)))-.5)*(cut>0.?1.3:2.6)*s.z;vec4 t=dotAt(vec2(0));vec3 q=t.rgb;
ivec2 P=G+ivec2(floor(R+.5));int e=max(1,int(.7*s.z+.5)),z7=max(1,int(float(e)*.7+.5));float m=far(P),l=max(max(bend(P,ivec2(e,0),m),bend(P,ivec2(0,e),m)),max(bend(P,ivec2(z7,z7),m),bend(P,ivec2(z7,-z7),m)))*cam.z;
float rim=smoothstep(5.,10.,l),fold=smoothstep(1.5,3.,l),a=smoothstep(.45,.95,t.a/.8);
vec3 g=abs(dotAt(vec2(2.5,0)*s.z).rgb-q)+abs(dotAt(vec2(0,2.5)*s.z).rgb-q);float n=wash(110.)*.6+wash(45.)*.4;
q=1.-(1.-q)*(.46+.4*n+.1*(brush(2.5)-.5));q*=1.-.16*smoothstep(.12,.5,g.r+g.g+g.b);q=mix(q,vec3(.24,.21,.34),a*max(rim*.8,fold*.35)*(.45+.55*brush(11.)));q=mix(q,vec3(.985,.97,.94),.1);q-=.035*brush(1.3);
float b=smoothstep(.94,.99,t.a),n1=0.,n2=0.;for(int i=0;i<12;i++){float h=float(i)*.5236;vec2 z=vec2(cos(h),sin(h))*s.z;n1=max(n1,mark(z*1.3));n2+=mark(z*5.)+mark(z*3.5);}
vec3 u=t.rgb;u=mix(vec3(dot(u,vec3(.3,.59,.11))),u,1.14);u=u*(.95+.09*(cut>0.?brush(30.):wash(45.)));u=mix(u,vec3(.2,.13,.22),max(rim*.85,fold*.5));
q=mix(q,vec3(1.,.985,.94),(1.-b)*a*min(1.,n2/12.)*.38);q=mix(q,vec3(.2,.13,.22),(1.-b)*n1*(cut>0.?1.:a*.75));q=mix(q,u,b);
gl_FragColor=vec4(q,cut>0.?max(b,n1):1.);}`}));sheet.frustumCulled=false;page.add(sheet);
const lone=new T.Scene(),out=new T.WebGLRenderTarget(1,1),BIG=704;
const portrait=o=>{const g=geo(figure(o));
 const m=new T.Mesh(g,house),n=BIG,W=n+2*PAD,k=n/49,line=n/80,keep=Object.values(GRID).map(u=>[u.value,u.value.clone()]),b=-.3,s=Math.sin(b),c=Math.cos(b),up=.3,S=Math.sin(up),K=Math.cos(up);m.frustumCulled=false;m.position.set(WW/2,-WH/2,0);lone.add(m);
 GRID.gx.value.set(c*k,s*k,0);GRID.gy.value.set(-s*S*k,c*S*k,K*k);GRID.gz.value.set(K*s,-K*c,S);GRID.go.value.set(0,-Math.round(18.5*K*k),0);GRID.gs.value.set(W/2,W/2,0);pic.setSize(W,W);out.setSize(n,n);U.s.value.set(W,W,line);U.cam.value.set(0,0,k/line);U.o.value.set(0,0,0);U.lie.value.set(1,0,0);U.cut.value=1;
 gl.setClearColor(0,0);gl.setRenderTarget(pic);gl.render(lone,cam);gl.setRenderTarget(out);gl.render(page,cam);const px=new Uint8Array(n*n*4);gl.readRenderTargetPixels(out,0,0,n,n,px);gl.setRenderTarget(null);U.cut.value=0;for(const[u,v]of keep)u.copy(v);lone.remove(m);g.dispose();
 const q=canvas(n,n),x=q.getContext('2d'),d=x.createImageData(n,n);for(let y=0;y<n;y++)d.data.set(px.subarray((n-1-y)*n*4,(n-y)*n*4),y*n*4);x.putImageData(d,0,0);const half=canvas(n/2,n/2),z=half.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(q,0,0,n/2,n/2);return half.toDataURL()};
return portrait}
