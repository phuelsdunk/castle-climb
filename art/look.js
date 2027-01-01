// The look: pen and watercolour as two shader passes. The first paints every solid by the rules of the drawings: wash, a light patch up on the left, shade and hatching on the right of each shape as you see it now, and the marks of tiles, bricks and straw. It also notes the number of the shape, its fold and its distance. The second lays the ink line where these change, and lets everything tremble a little, as a hand does
import * as T from '../three.js';
export const TILT=18*Math.PI/180;
export const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
export const paint=()=>new T.ShaderMaterial({glslVersion:'300 es',side:T.DoubleSide,uniforms:{X:{value:new T.Vector3},Y:{value:new T.Vector3},Z:{value:new T.Vector3},zoom:{value:new T.Vector4},zc:{value:0},pale:{value:0},fade:{value:1}},vertexShader:`in vec3 col,mid,half3;in vec2 tuv;in vec4 opt;uniform vec3 X,Y,Z;uniform vec4 zoom;uniform float zc;out vec3 C;out vec2 S,Q,D;out vec3 N;flat out vec4 O;
void main(){vec3 v=position-mid,g=position-vec3(0,0,zc);bool r=mod(floor(opt.y/16.),2.)>.5;vec3 h=half3;if(r)h.x=h.z=max(h.x*.0+max(h.x,h.z),.01);
 // the shape's box as it looks from here: -1 to 1 from left to right and from below to above
 float w=r?length(vec2(X.x*half3.x,X.z*half3.z)):dot(abs(X),h),t=r?length(vec3(Y.x*half3.x,Y.y*half3.y,Y.z*half3.z)):dot(abs(Y),h);D=vec2(dot(v,X),dot(v,Y));S=D/vec2(max(w,.01),max(t,.01));Q=tuv;C=col;O=opt;N=vec3(dot(normal,X),dot(normal,Y),dot(normal,Z));
 gl_Position=vec4((dot(g,X)-zoom.x)*zoom.z,(dot(g,Y)-zoom.y)*zoom.w,-dot(g,Z)/2000.,1.);}`,fragmentShader:`precision highp float;in vec3 C,N;in vec2 S,Q,D;flat in vec4 O;uniform float pale,fade;layout(location=0) out vec4 a;layout(location=1) out vec4 b;${NOISE}
float ln(float d,float w){float f=fwidth(d)*.75+.0001;return 1.-smoothstep(w*.5-f,w*.5+f,d);}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
// the marks of a surface, in the measures of the drawings
float marks(int t,vec2 p){if(t==1){float r=floor(p.y/7.);vec2 q=vec2(mod(p.x+mod(r,2.)*4.,8.)-4.,mod(p.y,7.));return ln(abs(length(vec2(q.x,q.y*1.3))-4.2+max(0.,-q.y)),1.)*step(0.,q.y)*step(q.y,4.5);}
 if(t==2){vec2 s=vec2(17,11),i=floor(p/s),q=p-i*s;if(h1(i+3.)>.42)return 0.;vec2 o=vec2(h1(i+7.)*6.,h1(i+11.)*4.)+1.;q-=o;vec2 e=abs(q-vec2(4.5,2.5))-vec2(4.5,2.5);return ln(abs(max(e.x,e.y)),.9)*step(.3,h1(i+5.)+step(q.x,8.));}
 if(t==3)return ln(abs(mod(p.x,6.)-3.),.9);if(t==4)return ln(abs(mod(p.y,6.)-3.),.9);
 if(t==5||t==6){vec2 s=t==5?vec2(6,9):vec2(9,8),i=floor(p/s),q=p-i*s;if(h1(i)>.72)return 0.;vec2 o=vec2(1.+h1(i+2.)*3.5,1.+h1(i+4.)*1.5);return ln(seg(q,o,o+(t==5?vec2(h1(i+6.)*2.-1.,6.):vec2(4,2))),.9);}
 if(t==7){vec2 s=vec2(20,12),i=floor(p/s),q=p-i*s;if(h1(i)>.62)return 0.;q-=vec2(2.+h1(i+2.)*5.,3.+h1(i+4.)*5.);if(q.x<0.||q.x>12.)return 0.;return ln(abs(q.y-1.5*sin(q.x*1.047)),.9);}
 if(t==8){vec2 s=vec2(7.5),i=floor(p/s),q=p-i*s;if(h1(i)>.8)return 0.;return ln(length(q-1.5-vec2(h1(i+2.),h1(i+4.))*4.5),1.7);}return 0.;}
void main(){int f=int(O.y+.5),t=int(O.w);float wt=fract(O.w);bool flt=(f&1)>0,hat=(f&2)==0,r=(f&16)>0;vec3 n=normalize(N);if(n.z<0.)n=-n;vec3 c=pale>.5?((f&4)>0&&dot(C,vec3(1))<1.6?C:vec3(.98,.965,.918)):C;vec2 u=S*.5+.5;u.y=1.-u.y;
 if(!flt){float k=vn(D*.045+O.x)*.1-.05,e=1.5*fwidth(u.x),side=smoothstep(.42,.5,n.x),x=O.z+.05*sin(u.y*3.1)+k*.5,shade=max(smoothstep(x-e,x+e,u.x),r?0.:side);shade*=1.-.8*smoothstep(.75,.9,n.y);
  if(pale<.5){float li=mix(.42,.2,smoothstep(0.,.3,u.y));li=mix(li,.34,smoothstep(.3,.55,u.y));li=mix(li,.12,smoothstep(.55,.68,u.y));c=mix(c,vec3(1.,.965,.867),.26*(1.-smoothstep(li-e+k,li+e+k,u.x))*(1.-side));c=mix(c,vec3(1.,.965,.867),.16*smoothstep(.75,.9,n.y));
   float low=.64-.14*smoothstep(.62,1.,u.x)+k;c=mix(c,vec3(.42,.29,.18),.1*smoothstep(low-.01,low+.01,u.y)*smoothstep(.43,.45,u.x+k));c=mix(c,vec3(.29,.2,.133),.2*shade);}
  if(hat){float g=mod(D.y*-1.+D.x*.8+.8*vn(D*.2),4.6);c=mix(c,vec3(.231,.165,.106),(pale>.5?.6:.4)*ln(abs(g-2.3),.75)*shade*fade);}}
 if(t>0)c=mix(c,vec3(.231,.165,.106),.5*fade*marks(t,Q));
 // in the paper sketch what is black in the drawing stays open
 a=vec4(c,wt);float i=floor(O.x+.5);b=vec4(floor(i/256.)/255.,mod(i,256.)/255.,n.x*.5+.5,n.y*.5+.5);}`});
// the twenty spots around a dot where the ink looks, in ten pairs across from each other. Written out one by one: a loop would work out their sines again for every dot
const RING=Array.from({length:10},(_,k)=>{const a=k*.6283+(k>4?.314-3.1415:0),r=k>4?.95:.5;return`PAIR(${(Math.cos(a)*r).toFixed(8)},${(Math.sin(a)*r).toFixed(8)},${(r*.72).toFixed(3)})`}).join('');
export const finish=(world='')=>new T.ShaderMaterial({glslVersion:'300 es',depthTest:false,depthWrite:false,transparent:true,uniforms:{c:{value:null},d:{value:null},z:{value:null},unit:{value:1},ss:{value:1},off:{value:new T.Vector3},pale:{value:0},lie:{value:new T.Vector3(1,0,0)},ma:{value:new T.Vector3},mb:{value:new T.Vector3},mo:{value:new T.Vector3},boat:{value:new T.Vector3(-1e5,0,0)},veil:{value:null},wide:{value:new T.Vector3},misty:{value:0}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:world+`
precision highp float;precision highp sampler2D;uniform sampler2D c,d,z;uniform float unit,pale,ss;uniform vec3 off;out vec4 o;${NOISE}
#ifdef WORLD
uniform vec3 lie,ma,mb,mo,boat;uniform sampler2D veil;uniform vec3 wide;uniform float misty;
#endif
ivec2 W;ivec2 K(vec2 p){return clamp(ivec2(p),ivec2(0),W-1);}
float num(vec4 m){float i=floor(m.r*255.+.5)*256.+floor(m.g*255.+.5);
#ifdef WORLD
if(i==16386.||i==16388.)return 0.;
#endif
return i>=49152.?0.:i;}
#ifndef WORLD
#define WORLD 4000.
#define FAR 7.
#define GROUND !bg
#else
#define GROUND !sea
uniform float far,ground,soft;
#define FAR (bg?ground:far)
#endif
float dep(vec2 p){return texelFetch(z,K(p),0).r*WORLD;}
// how much ink lies here: looks around in two rings of ten, as wide as the line is, always at two spots across from each other
float thick(vec4 m){return sqrt(max(0.,1.-dot(m.xy,m.xy)));}
float pen(vec2 p){vec4 m=texelFetch(d,K(p),0);float i=num(m);if(mod(floor(i/32768.),2.)>.5)return 0.;bool bg=i<.5,sea=i==16385.,same=mod(floor(i/16384.),2.)<.5;float wm=texelFetch(c,K(p),0).a*4.,z0=dep(p),n=0.;vec4 f=vec4(m.ba*2.-1.,0,0);vec3 N=vec3(f.xy,thick(f));
// least: a thin line is only as wide as its shape says
#define PAIR(x,y,least) {vec2 e=vec2(x,y)*unit;ivec2 A=K(p+e),B=K(p-e);vec4 q=texelFetch(d,A,0),t=texelFetch(d,B,0);float j=q.xy==m.xy?i:num(q),l=t.xy==m.xy?i:num(t),u=0.,v=0.;\\
  if(j!=i)u=mod(floor(j/32768.),2.)>.5?0.:1.;if(l!=i)v=mod(floor(l/32768.),2.)>.5?0.:1.;\\
  if(GROUND&&j==i&&l==i&&abs(texelFetch(z,A,0).r*WORLD+texelFetch(z,B,0).r*WORLD-2.*z0)>FAR)u=v=1.;\\
  if(GROUND&&same){if(j==i&&u==0.){vec4 g=vec4(q.ba*2.-1.,0,0);if(dot(N,vec3(g.xy,thick(g)))<.72)u=.9;}if(l==i&&v==0.){vec4 g=vec4(t.ba*2.-1.,0,0);if(dot(N,vec3(g.xy,thick(g)))<.72)v=.9;}}\\
  if(u>0.&&(bg?texelFetch(c,A,0).a*4.:j<.5?wm:min(wm,texelFetch(c,A,0).a*4.))>=least)n+=u;if(v>0.&&(bg?texelFetch(c,B,0).a*4.:l<.5?wm:min(wm,texelFetch(c,B,0).a*4.))>=least)n+=v;}
 ${RING}return smoothstep(.5,4.5,n);}
#define TREMBLE(q) ((vec2(vn((q)*.05+3.),vn((q)*.05+41.))-.5)*2.+(vec2(vn((q)*.22+9.),vn((q)*.22+77.))-.5)*.4)
void main(){W=textureSize(c,0);vec2 p=gl_FragCoord.xy*ss;
#ifdef INKED
// the trembling hand belongs to the land: it grows with it while you zoom and changes over to twice the size little by little (lie: dots for one step of the drawing, and how far the change is)
vec2 q=(p-off.xy)/lie.x,w=lie.y<=0.?TREMBLE(q):lie.y>=1.?TREMBLE(q*.5):mix(TREMBLE(q),TREMBLE(q*.5),lie.y),a=p+w*unit;
#else
vec2 q=(p-off.xy)/unit,w=TREMBLE(q),a=p+w*unit;
#endif
// the paint is the mean of the four dots around, so that its edges have no steps
vec4 t=vec4(0);float on=0.;for(int j=0;j<4;j++){vec2 e=a+vec2(j&1,j>>1)-.5;vec4 m=texelFetch(d,K(e),0);float h=step(.5,m.r*65280.+m.g*255.);on+=h*.25;t+=texelFetch(c,K(e),0)*h*.25;}t/=max(on,.25);
float k=pen(a)
#ifdef INKED
*soft
#endif
;vec3 I=vec3(.231,.165,.106),v=mix(t.rgb,I,k);float al=max(on,k);
 if(pale>.5){vec2 w2=(vec2(vn(q*.06+13.),vn(q*.06+61.))-.5)*4.;float k2=pen(p+w2*unit)*.34*(1.-k);v=mix(v,I,k2);al=max(al,k2);}

#ifdef INKED
 // where you haven't been the map isn't painted yet: bare paper with a faint sketch of what lies there. The paint runs out with a soft edge
 if(misty>.5){vec2 g=ma.xy*p.x+mb.xy*p.y+mo.xy,u=g/wide.xy;float s=u.x<0.||u.y<0.||u.x>1.||u.y>1.?0.:texture(veil,u).r;s=max(s,1.-smoothstep(250.,700.,distance(g,boat.xy)));
  if(s<.97){float n=vn(g*.0045)*.5+vn(g*.011+7.)*.3+vn(g*.03+3.)*.2,e=s+(n-.5)*.55*(1.-s),f=1.-smoothstep(.36,.44,e),dark=1.-smoothstep(.22,.6,dot(v,vec3(.3,.59,.11)));
   vec3 b=mix(vec3(.945,.905,.80),vec3(.965,.94,.875),n);b=mix(b,I,.3*dark);v=mix(v*(1.-.16*smoothstep(.56,.44,e)*(1.-f)),b,f);}}
#endif
 o=vec4(v*al,al);}`});
export class Look{
 // a canvas of its own, or the renderer of the map: then the pictures are made beside its canvas
 constructor(on){if(on.render){this.gl=on;this.out=new T.WebGLRenderTarget(1,1)}else{this.gl=new T.WebGLRenderer({canvas:on,alpha:true,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:true});this.gl.setPixelRatio(1);this.gl.setClearColor(0,0)}this.scene=new T.Scene;this.page=new T.Scene;this.cam=new T.OrthographicCamera(-1,1,1,-1,-1,1);this.p=paint();this.f=finish();this.mesh=new T.Mesh(new T.BufferGeometry,this.p);this.mesh.frustumCulled=false;this.scene.add(this.mesh);const s=new T.Mesh(new T.PlaneGeometry(2,2),this.f);s.frustumCulled=false;this.page.add(s)}
 // b from kit3: numbers to a geometry
 static geometry(b){const g=new T.BufferGeometry,a=(n,v,k)=>g.setAttribute(n,new T.BufferAttribute(new Float32Array(v),k));a('position',b.p,3);a('normal',b.n,3);a('col',b.c,3);a('tuv',b.u,2);a('mid',b.m,3);a('half3',b.h,3);a('opt',b.o,4);g.userData.zc=b.zc||0;g.userData.view=b.view;return g}
 // g seen from a turn of yaw degrees. The picture is w by h dots, unit dots for one step of the drawing, pen how wide the lines are next to that, and shows the cell of 300 by 270 with the ground at 222
 draw(g,{yaw=0,tilt=TILT,w=300,h=270,unit=1,pale=0,ss=2,pen=1,cx=0,cy=87}={}){const W=w*ss,H=h*ss;let u=unit*ss;if(!this.rt||this.rt.width!==W||this.rt.height!==H){this.rt?.dispose();this.rt=new T.WebGLRenderTarget(W,H,{count:2,minFilter:T.NearestFilter??1003,magFilter:1003,depthTexture:new T.DepthTexture(W,H,T.FloatType)})}
  this.out?this.out.setSize(W,H):this.gl.setSize(W,H,false);const zc=g.userData.zc,v=g.userData.view;if(v){const a=Math.min(v[0]-6,-38),b=Math.max(v[1]+6,h/unit-38);cy=(a+b)/2;u*=Math.min(1,h/unit/(b-a))}cy+=zc*Math.sin(tilt);this.p.uniforms.zc.value=zc;const a=-yaw*Math.PI/180,s=Math.sin(a),c=Math.cos(a),S=Math.sin(tilt),K=Math.cos(tilt),U=this.p.uniforms;U.X.value.set(c,0,s);U.Y.value.set(s*S,K,-c*S);U.Z.value.set(-s*K,S,c*K);U.zoom.value.set(cx,cy,2*u/W,2*u/H);U.pale.value=this.f.uniforms.pale.value=pale;
  this.mesh.geometry=g;const F=this.f.uniforms;F.c.value=this.rt.textures[0];F.d.value=this.rt.textures[1];F.z.value=this.rt.depthTexture;F.unit.value=u*pen;F.off.value.set(W/2,H/2,0);
  this.gl.setRenderTarget(this.rt);this.gl.clear();this.gl.render(this.scene,this.cam);this.gl.setRenderTarget(this.out||null);this.gl.clear();this.gl.render(this.page,this.cam);if(!this.out)return this.gl.domElement;
  // back from the graphics card: upside down, and with the colours already multiplied by how solid they are
  const d=new Uint8Array(W*H*4),e=document.createElement('canvas');this.gl.readRenderTargetPixels(this.out,0,0,W,H,d);this.gl.setRenderTarget(null);e.width=W;e.height=H;const x=e.getContext('2d'),i=x.createImageData(W,H);
  for(let y=0;y<H;y++)i.data.set(d.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);for(let k=0;k<i.data.length;k+=4){const a=i.data[k+3];if(a&&a<255)for(let j=0;j<3;j++)i.data[k+j]=Math.min(255,i.data[k+j]*255/a)}x.putImageData(i,0,0);return e}}
