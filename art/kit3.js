// The drawing language of kit.js with bodies: the same words, colours and measures, but every shape is a solid. x to the right, z to the viewer, y as in the drawings: up is minus. A shape keeps one number (its ink line) and its box (its light and shade), and the shader in look.js does the rest
import {ShapeUtils} from '../three.js';
export const C={r:'#a8503a',b:'#54708a',g:'#6f8450',y:'#cf9d35',o:'#c67a48',w:'#f2e9d4',k:'#493a2d',s:'#b3a790',d:'#7d7263',p:'#85678f',t:'#6a9795',n:'#94683f',i:'#d49a90',l:'#a9bd7a',a:'#a3c0c0',c:'#dfc892',m:'#8b3b2b',e:'#d9d3c6',q:'#5b442f',v:'#3f5a45',skin:'#e5bd94',ink:'#3b2a1b'};
const TEX={tile:1,brick:2,plank:3,log:4,straw:5,fur:6,wave:7,dot:8},rgb=c=>{const h=C[c]||c;return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)};
const PI=Math.PI,{sin,cos,abs,max,min,hypot,sqrt}=Math,clamp=(x,a,b)=>max(a,min(b,x));
let buf,M,id,open,rnd=()=>.5;
export const random=()=>rnd(),seed=s=>{let a=[...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);rnd=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const begin=()=>{buf={p:[],n:[],c:[],u:[],m:[],h:[],o:[],turns:[]};M=[1,0,0,0,1,0,0,0,1,0,0,0,1];id=0;open=null};
export const end=()=>buf;
// --- where things go: a move, a turn (degrees) around y, x or z, a size; negative sizes mirror left and right
export const at=(x,y,z,o,f)=>{if(typeof o==='function'){f=o;o={}}const K=M,r=PI/180,a=(o.ry||0)*r,b=(o.rx||0)*r,c=(o.rz||0)*r,s=o.s??1,k=abs(s),sx=(o.sx??1)*s,sy=(o.sy??1)*k,sz=(o.sz??1)*k;
 // first around z (as in the drawings), then x, then y
 const q=v=>{let[X,Y,Z]=[v[0]*sx,v[1]*sy,v[2]*sz];[X,Y]=[X*cos(c)-Y*sin(c),X*sin(c)+Y*cos(c)];[Y,Z]=[Y*cos(b)-Z*sin(b),Y*sin(b)+Z*cos(b)];[X,Z]=[X*cos(a)+Z*sin(a),-X*sin(a)+Z*cos(a)];return[X,Y,Z]};
 const I=q([1,0,0]),J=q([0,1,0]),L=q([0,0,1]),t=(v,w)=>[0,1,2].map(i=>K[i]*v[0]+K[3+i]*v[1]+K[6+i]*v[2]+w*K[9+i]);
 M=[...t(I,0),...t(J,0),...t(L,0),...t([x,y,z],1),K[12]*k];f();M=K};
const put=(p,n,u,c)=>{const q=i=>M[i]*p[0]+M[3+i]*p[1]+M[6+i]*p[2]+M[9+i],m=i=>M[i]*n[0]+M[3+i]*n[1]+M[6+i]*n[2];let a=m(0),b=m(1),d=m(2),l=hypot(a,b,d)||1;buf.p.push(q(0),-q(1),q(2));buf.n.push(a/l,-b/l,d/l);buf.u.push(u[0],u[1]);buf.c.push(...c)};
// a shape: everything made in f gets one number, one box and the options: flat (no light and shade), nohatch, tex, n (no ink line), soft (no folds), round, sh (where the shade begins), w (weight of the line)
const shape=(o,f)=>{if(open){f();return}const s=buf.p.length/3;open=o;f();open=null;const e=buf.p.length/3;if(e===s)return;id++;const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=s*3;i<e*3;i++){const v=buf.p[i],k=i%3;if(v<a[k])a[k]=v;if(v>b[k])b[k]=v}
 const fl=(o.flat?1:0)+(o.nohatch?2:0)+(o.n?4:0)+(o.soft?8:0)+(o.round?16:0),q=[id+(fl&4?32768:0)+(fl&8?16384:0),fl,o.sh??.66,(TEX[o.tex]||0)+min(.99,M[12]*(o.w||1.7)/1.7/4)];
 for(let i=s;i<e;i++){buf.m.push((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);buf.h.push((b[0]-a[0])/2+.01,(b[1]-a[1])/2+.01,(b[2]-a[2])/2+.01);buf.o.push(...q)}};
export const one=(o,f)=>shape(o,f);
// what turns on the map, in rounds a minute, clockwise as you look at it: around the z of here, and the last shape of f sits on the axle
export const turning=(speed,f)=>{const s=buf.p.length/3;f();buf.turns.push({s,e:buf.p.length/3,speed,axis:[M[6],-M[7],M[8]]})};
const tri=(a,b,c,na,nb,nc,ua,ub,uc,k)=>{put(a,na,ua,k);put(b,nb,ub,k);put(c,nc,uc,k)};
const norm=(a,b,c)=>{const u=[0,1,2].map(i=>b[i]-a[i]),v=[0,1,2].map(i=>c[i]-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1;return n.map(x=>x/l)};
// a flat face with its corners in a row; away: a point inside the body, so that the face looks outwards
const face=(q,c,away,uv)=>{let n=norm(q[0],q[1],q[2]);if(away){const d=[0,1,2].reduce((s,i)=>s+n[i]*(q[0][i]-away[i]),0);if(d<0)n=n.map(x=>-x)}const ux=abs(n[0])>.7?2:0,u=q.map(p=>uv?uv(p):[ux?p[2]:p[0],abs(n[1])>.9?p[2]:p[1]]);for(let i=2;i<q.length;i++)tri(q[0],q[i-1],q[i],n,n,n,u[0],u[i-1],u[i],c)};
// --- paths of the drawings as corners
export const path=(d,step=7)=>{const t=d.match(/[a-df-zA-DF-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g)||[];let i=0,x=0,y=0,c='M',sx=0,sy=0,out=[],cur;const N=()=>+t[i++],pt=()=>{cur.push([x,y])},line=(X,Y)=>{x=X;y=Y;pt()};
 const bez=(...q)=>{const l=q.reduce((s,p,j)=>s+(j?hypot(p[0]-q[j-1][0],p[1]-q[j-1][1]):0),0),n=clamp(Math.ceil(l/step)+1,3,18);for(let k=1;k<=n;k++){let p=q,u=k/n;while(p.length>1)p=p.slice(1).map((e,j)=>[p[j][0]+(e[0]-p[j][0])*u,p[j][1]+(e[1]-p[j][1])*u]);cur.push(p[0])}[x,y]=q.at(-1)};
 while(i<t.length){if(/^[a-zA-Z]/.test(t[i]))c=t[i++];const r=c===c.toLowerCase(),X=r?x:0,Y=r?y:0;switch(c.toUpperCase()){case'M':{const a=X+N(),b=Y+N();cur=[];out.push(cur);x=sx=a;y=sy=b;pt();c=r?'l':'L';break}case'L':{const a=X+N(),b=Y+N();line(a,b);break}case'H':line(X+N(),y);break;case'V':line(x,Y+N());break;case'Q':{const a=[X+N(),Y+N()],b=[X+N(),Y+N()];bez([x,y],a,b);break}case'C':{const a=[X+N(),Y+N()],b=[X+N(),Y+N()],e=[X+N(),Y+N()];bez([x,y],a,b,e);break}case'Z':cur.closed=1;x=sx;y=sy;break;default:throw Error('path '+c)}}
 return out};
const ringOf=(d,s)=>{const q=(typeof d==='string'?path(d,s)[0]:d).filter((p,i,a)=>{const b=a[(i+a.length-1)%a.length];return hypot(p[0]-b[0],p[1]-b[1])>.05});return q};
export const pts=s=>s.trim().split(/\s+/).map(p=>p.split(',').map(Number));
// --- solids
export const box=(x,y,z,w,h,d,c,o={})=>shape(o,()=>{const k=rgb(c),X=w/2,Z=d/2,m=[x,y-h/2,z],P=(a,b,e)=>[x+a*X,y-b*h,z+e*Z];for(const q of[[P(-1,0,1),P(1,0,1),P(1,1,1),P(-1,1,1)],[P(-1,0,-1),P(1,0,-1),P(1,1,-1),P(-1,1,-1)],[P(1,0,1),P(1,0,-1),P(1,1,-1),P(1,1,1)],[P(-1,0,1),P(-1,0,-1),P(-1,1,-1),P(-1,1,1)],[P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1)],[P(-1,0,1),P(1,0,1),P(1,0,-1),P(-1,0,-1)]])face(q,k,m)});
// a roof over w by d, its ridge from left to right, shorter at each end by e; e=0 is a gable, e=w/2 a pyramid
export const hip=(x,y,z,w,d,h,e,c,o={})=>shape(o,()=>{const k=rgb(c),X=w/2,Z=d/2,a=[x-X,y,z+Z],b=[x+X,y,z+Z],f=[x+X,y,z-Z],g=[x-X,y,z-Z],r=[x+X-e,y-h,z],l=[x-X+e,y-h,z],m=[x,y-h*.2,z],s=hypot(h,Z)/h,uv=p=>[p[0],p[1]*s],vv=p=>[p[2],p[1]*hypot(h,e)/h];face([a,b,r,l],k,m,uv);face([f,g,l,r],k,m,uv);face([b,f,r],k,m,vv);face([g,a,l],k,m,vv);face([a,b,f,g],k,m)});
// round around its middle: the outline of the drawing turned
export const lat=(d,c,o={})=>{const q=ringOf(d,4),xs=q.map(p=>p[0]),cx=o.cx??(min(...xs)+max(...xs))/2,Z=o.z||0,ys=[...new Set(q.map(p=>+p[1].toFixed(2)))].sort((a,b)=>b-a),R=y=>{let r=0;q.forEach((a,i)=>{const b=q[(i+1)%q.length];if((a[1]-y)*(b[1]-y)<=0&&a[1]!==b[1])r=max(r,abs(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])-cx))});return r};
 const f=[];ys.forEach((y,i)=>{for(const e of[i?.01:0,i<ys.length-1?-.01:0]){if(!e)continue;const r=R(y+e),l=f.at(-1);if(!l||abs(l[0]-r)>.15||abs(l[1]-y)>.1)f.push([r,y])}});return turn(f,c,{cx,...o,z:Z})};
export const turn=(f,c,o={})=>shape({round:1,...o},()=>{const k=rgb(c),k2=o.c2&&rgb(o.c2),n=o.seg||24,cx=o.cx||0,cz=o.z||0,sz=o.sz??1;if(f[0][0]>.2&&!o.open)f=[[0,f[0][1]],...f];if(f.at(-1)[0]>.2&&!o.open)f=[...f,[0,f.at(-1)[1]]];const N=[],W=max(...f.map(p=>p[0]));for(let i=1;i<f.length;i++){const a=f[i-1],b=f[i],l=hypot(b[0]-a[0],b[1]-a[1])||1;N.push([-(b[1]-a[1])/l,(b[0]-a[0])/l])}
 const mix=(i,j)=>{const a=N[i],b=N[j];if(!b||a[0]*b[0]+a[1]*b[1]<.64)return a;const s=[a[0]+b[0],a[1]+b[1]],l=hypot(...s)||1;return[s[0]/l,s[1]/l]};let run=0;
 for(let i=1;i<f.length;i++){const a=f[i-1],b=f[i],na=mix(i-1,i-2),nb=mix(i-1,i),v0=-run;run+=hypot(b[0]-a[0],b[1]-a[1]);for(let j=0;j<n;j++){const s=j/n*2*PI,t=(j+1)/n*2*PI,p=(r,g)=>[cx+r[0]*cos(g),r[1],cz+r[0]*sz*sin(g)],m=(q,g)=>[q[0]*cos(g),q[1],q[0]*sin(g)/sz],K=k2&&cos((s+t)/2)>0?k2:k,u=s*W,w=t*W,A=p(a,s),B=p(a,t),D=p(b,t),E=p(b,s);if(a[0]>.01)tri(A,B,D,m(na,s),m(na,t),m(nb,t),[u,v0],[w,v0],[w,-run],K);if(b[0]>.01)tri(A,D,E,m(na,s),m(nb,t),m(nb,s),[u,v0],[w,-run],[u,-run],K)}}});
export const cyl=(x,y,z,r,h,c,o={})=>turn([[r,y],[o.r2??r,y-h]],c,{cx:x,z,...o});
// a ball, or an egg
export const E=(x,y,z,a,b,d,c,o={})=>shape({round:1,soft:1,...o},()=>{const k=rgb(c),n=o.seg||16,m=10,P=(i,j)=>{const u=-PI/2+i/m*PI,v=j/n*2*PI,q=[cos(u)*cos(v),sin(u),cos(u)*sin(v)];return[[x+a*q[0],y+b*q[1],z+d*q[2]],[q[0]/a,q[1]/b,q[2]/d],[v*a,y+b*q[1]]]};for(let i=0;i<m;i++)for(let j=0;j<n;j++){const A=P(i,j),B=P(i,j+1),D=P(i+1,j+1),F=P(i+1,j);if(i)tri(A[0],B[0],D[0],A[1],B[1],D[1],A[2],B[2],D[2],k);if(i<m-1)tri(A[0],D[0],F[0],A[1],D[1],F[1],A[2],D[2],F[2],k)}});
export const blob=(l,c,o={})=>shape({soft:1,round:1,...o},()=>{for(const[x,y,z,r,b=r,d=r]of l)E(x,y,z,r,b,d,c)});
// cut out of a board of this thickness
export const ext=(d,c,t=6,o={})=>{const q=ringOf(d),z=o.z||0,T=t/2;shape(o,()=>{const k=rgb(c),v=q.map(([x,y])=>({x,y,equals(p){return p.x===x&&p.y===y}})),area=ShapeUtils.area(v);for(const f of ShapeUtils.triangulateShape(v,[]))for(const s of[1,-1])tri(...f.map(i=>[q[i][0],q[i][1],z+s*T]),[0,0,s],[0,0,s],[0,0,s],...f.map(i=>q[i]),k);
 const n=q.map((a,i)=>{const b=q[(i+1)%q.length],l=hypot(b[0]-a[0],b[1]-a[1])||1,s=area>0?1:-1;return[(b[1]-a[1])/l*s,-(b[0]-a[0])/l*s,0]}),mix=(i,j)=>{const a=n[i],b=n[(j+q.length)%q.length];return a[0]*b[0]+a[1]*b[1]<.64?a:[a[0]+b[0],a[1]+b[1],0]};
 q.forEach((a,i)=>{const b=q[(i+1)%q.length],A=mix(i,i-1),B=mix(i,(i+1)%q.length),e=abs(n[i][0])>.5,u=(p,s)=>e?[s*T,p[1]]:[p[0],s*T];tri([...a,z+T],[...b,z+T],[...b,z-T],A,B,B,u(a,1),u(b,1),u(b,-1),k);tri([...a,z+T],[...b,z-T],[...a,z-T],A,B,A,u(a,1),u(b,-1),u(a,-1),k)})})};
// blown up like a cushion, t thick on each side: bodies of animals, bread, boots
// how far the last cushion reaches towards you at a spot, so that eyes and marks lie on it
export let top=()=>0;
export const puf=(d,c,t=10,o={})=>{const q=ringOf(d),xs=q.map(p=>p[0]),ys=q.map(p=>p[1]),x0=min(...xs),x1=max(...xs),y0=min(...ys),y1=max(...ys),g=o.step||max(2,max(x1-x0,y1-y0)/26),nx=Math.ceil((x1-x0)/g)+2,ny=Math.ceil((y1-y0)/g)+2,ox=x0-g*.5,oy=y0-g*.5,z=o.z||0;
 const sdf=(x,y)=>{let m=1e9,s=-1;for(let i=0,j=q.length-1;i<q.length;j=i++){const[a,b]=q[i],[e,f]=q[j],w=clamp(((x-a)*(e-a)+(y-b)*(f-b))/((e-a)**2+(f-b)**2||1),0,1);m=min(m,hypot(x-a-w*(e-a),y-b-w*(f-b)));if((b>y)!==(f>y)&&x<(e-a)*(y-b)/(f-b)+a)s=-s}return s*m};
 const S=[];let R=0;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const v=sdf(ox+i*g,oy+j*g);S.push(v);R=max(R,v)}const r=min(o.r||1e9,R),H=s=>{const u=1-clamp(s/r,0,1);return t*sqrt(max(0,1-u*u))},G=(x,y)=>{const e=.6,a=H(max(.02,sdf(x+e,y)))-H(max(.02,sdf(x-e,y))),b=H(max(.02,sdf(x,y+e)))-H(max(.02,sdf(x,y-e)));return[-a/2/e,-b/2/e]};
 top=(x,y)=>z+H(max(0,sdf(x,y)));
 shape({soft:1,...o},()=>{const k=rgb(c),mem=new Map,V=(x,y,s)=>{const K=x.toFixed(2)+','+y.toFixed(2);let v=mem.get(K);if(!v){const n=G(x,y),h=s<=.001?0:H(s);v=[x,y,h,n[0],n[1]];mem.set(K,v)}return v};
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const P=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[ox+a*g,oy+b*g,S[b*(nx+1)+a]]),out=[];P.forEach((a,n)=>{const b=P[(n+1)%4];if(a[2]>0)out.push(a);if((a[2]>0)!==(b[2]>0)){const u=a[2]/(a[2]-b[2]);out.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,0])}});if(out.length<3)continue;const v=out.map(p=>V(...p));for(const s of[1,-1])for(let n=2;n<v.length;n++){const f=[v[0],v[n-1],v[n]];tri(...f.map(p=>[p[0],p[1],z+s*p[2]]),...f.map(p=>[p[3],p[4],s]),...f.map(p=>[p[0],p[1]]),k)}}})};
// a soft line through these corners
export const curve=(q,n=6)=>{const r=[];for(let i=0;i<q.length-1;i++){const a=q[max(0,i-1)],b=q[i],c=q[i+1],d=q[min(q.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n;r.push([0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}}r.push(q.at(-1));return r};
// a rope, pole or neck along a path: corners are [x,y,z] or a path of the drawing at depth o.z
export const rod=(d,w,c,o={})=>{const ls=typeof d==='string'?path(d,5).map(l=>{const q=l.map(p=>[p[0],p[1],o.z||0]);if(l.closed)q.push(q[0]);return q}):[d];shape({round:o.round??0,nohatch:w<9,soft:1,...o},()=>{const k=rgb(c),n=w<2.5?5:8;for(const q0 of ls){const q=q0.filter((p,i)=>!i||hypot(...p.map((v,j)=>v-q0[i-1][j]))>.05);if(q.length===1)q.push([q[0][0]+.1,q[0][1],q[0][2]||0]);
 const T=q.map((p,i)=>{const a=q[max(0,i-1)],b=q[min(q.length-1,i+1)],v=[0,1,2].map(j=>b[j]-a[j]),l=hypot(...v)||1;return v.map(x=>x/l)});let u=abs(T[0][2])>.8?[1,0,0]:[0,0,1];const rs=q.map((p,i)=>{const t=T[i],e=u[0]*t[0]+u[1]*t[1]+u[2]*t[2];u=u.map((x,j)=>x-e*t[j]);const l=hypot(...u)||1;u=u.map(x=>x/l);const v=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]],r=(o.w2?w+(o.w2-w)*i/(q.length-1):w)/2;return Array.from({length:n},(_,j)=>{const a=j/n*2*PI,m=[0,1,2].map(h=>u[h]*cos(a)+v[h]*sin(a));return[[0,1,2].map(h=>p[h]+m[h]*r),m]})});
 let L=0;for(let i=1;i<q.length;i++){const s=L;L+=hypot(...q[i].map((x,j)=>x-q[i-1][j]));for(let j=0;j<n;j++){const a=rs[i-1][j],b=rs[i-1][(j+1)%n],e=rs[i][(j+1)%n],f=rs[i][j];tri(a[0],b[0],e[0],a[1],b[1],e[1],[j,s],[j+1,s],[j+1,L],k);tri(a[0],e[0],f[0],a[1],e[1],f[1],[j,s],[j+1,L],[j,L],k)}}
 for(const[i,s]of[[0,-1],[q.length-1,1]]){const t=T[i].map(x=>x*s),r=rs[i],tip=[0,1,2].map(h=>q[i][h]+t[h]*w*.35);for(let j=0;j<n;j++)tri(r[j][0],r[(j+1)%n][0],tip,t,t,t,[0,0],[0,0],[0,0],k)}}})};
// a pen line lying on a surface: no edge of its own
export const ink=(d,w=1.4,z=0,c='ink')=>rod(d,w,c,{z,n:1,flat:1});
// the same on the front and, turned round, on the back; or on all four sides
export const fb=f=>{f();at(0,0,0,{ry:180},f)};
export const around=(n,f,a0=0)=>{for(let i=0;i<n;i++)at(0,0,0,{ry:a0+i*360/n},()=>f(i))};
export const rep=(n,f)=>{for(let i=0;i<n;i++)f(i)};
// --- the small things of every building; z is the surface they sit on
export const eye=(x,y,z,r=1.5)=>E(x,y,z,r,r,r*.7,'ink',{n:1,flat:1,seg:8});
export const ball=(x,y,z=0,r=3)=>E(x,y,z,r,r,r,'y',{nohatch:1,seg:12});
export const win=(x,y,z,w=9,h=15,c='y')=>{ext(`M${x-w/2} ${y} L${x-w/2} ${y-h*.6} Q${x-w/2} ${y-h} ${x} ${y-h} Q${x+w/2} ${y-h} ${x+w/2} ${y-h*.6} L${x+w/2} ${y}Z`,c,1.6,{z,nohatch:1,w:1.5});if(c!=='k')ink(`M${x} ${y} V${y-h} M${x-w/2} ${y-h*.45} H${x+w/2}`,.9,z+.9)};
export const sq=(x,y,z,w=11,h=12,c='y')=>{box(x,y,z,w,h,1.6,c,{nohatch:1,w:1.4});ink(`M${x} ${y} V${y-h} M${x-w/2} ${y-h/2} H${x+w/2}`,.9,z+.9)};
const ar=(x,y,w,h)=>`M${x-w/2} ${y} L${x-w/2} ${y-h+w/2} Q${x-w/2} ${y-h} ${x} ${y-h} Q${x+w/2} ${y-h} ${x+w/2} ${y-h+w/2} L${x+w/2} ${y}Z`;
export const arch=(x,y,z,w,h,c='k')=>ext(ar(x,y,w,h),c,1.6,{z,flat:c==='k',nohatch:1});
export const door=(x,y,z,w=16,h=25,c='n')=>{ext(ar(x,y,w,h),c,2,{z,tex:'plank',nohatch:1});eye(x+w*.25,y-h*.4,z+1.2)};
export const grid=(x,y,z,w=18,h=27)=>{arch(x,y,z,w,h);rep(3,i=>ink(`M${x-w/4+i*w/4} ${y} V${y-h+4}`,1.4,z+1,'s'));ink(`M${x-w/2} ${y-h*.35} H${x+w/2} M${x-w/2} ${y-h*.62} H${x+w/2}`,1.4,z+1,'s')};
export const flag=(x,y,z,h=16,c='r')=>{rod(`M${x} ${y} V${y-h}`,1.6,'ink',{z,n:1,flat:1});ext(`M${x} ${y-h} Q${x+7} ${y-h-4} ${x+12} ${y-h+1} Q${x+16} ${y-h+3} ${x+21} ${y-h} L${x+16} ${y-h+6} L${x+19} ${y-h+11} Q${x+12} ${y-h+12} ${x+8} ${y-h+9} Q${x+4} ${y-h+7} ${x} ${y-h+10}Z`,c,1,{z,nohatch:1,w:1.4})};
export function roof(x,y,z,w,k,c){const o={z,cx:x};
 if(k==='cone'){lat(`M${x-w*.66} ${y+2} Q${x} ${y+w*.1} ${x+w*.66} ${y+2} Q${x+w*.16} ${y-w*.8} ${x} ${y-w*1.65} Q${x-w*.16} ${y-w*.8} ${x-w*.66} ${y+2}Z`,c,{...o,tex:'tile'});ball(x,y-w*1.65-3,z)}
 if(k==='spire'){lat([[x-w*.6,y],[x,y-w*2.6],[x+w*.6,y]],c,{...o,tex:'tile'});ball(x,y-w*2.6-3,z)}
 if(k==='dome'){lat(`M${x-w*.54} ${y} C${x-w*.58} ${y-w*.75} ${x+w*.58} ${y-w*.75} ${x+w*.54} ${y}Z`,c,o);ink(`M${x} ${y-w*.56} V${y-w*.72}`,1.6,z);ball(x,y-w*.78,z)}
 if(k==='onion'){lat(`M${x-w*.4} ${y} C${x-w*.95} ${y-w*.55} ${x-w*.35} ${y-w*.95} ${x} ${y-w*1.5} C${x+w*.35} ${y-w*.95} ${x+w*.95} ${y-w*.55} ${x+w*.4} ${y}Z`,c,o);const q=path(`M${w*.4} ${y} C${w*.95} ${y-w*.55} ${w*.35} ${y-w*.95} 0 ${y-w*1.5}`)[0];if(w>20)at(x,0,z,()=>rep(8,i=>{const a=(i+.5)*PI/4;ink2(q.map(p=>[p[0]*cos(a)*1.01,p[1],p[0]*sin(a)*1.01]),.9)}));ball(x,y-w*1.5-2,z)}
 if(k==='cap')lat([[x-w*.68,y],[x,y-w*.8],[x+w*.68,y]],c,{...o,tex:'tile'});
 if(k==='cren'||k==='broken'){const r=w*.64,h=w*.34;one({round:1},()=>{turn([[w*.5,y+w*.12],[r,y+w*.05],[r,y-h*.45]],c,{cx:x,z});at(x,0,z,()=>around(8,i=>{const t=k==='broken'&&i>2&&i<6?.3:1;box(0,y-h*.4,r*.84,r*.46,h*.6*t,r*.3,c)},22.5))})}}
export const ink2=(q,w=1.4,c='ink')=>rod(q,w,c,{n:1,flat:1});
// a round tower standing on y; its windows look to all four sides
export function tow(x,y,z,w,h,k='cone',c='b',wl='w',o={}){cyl(x,y,z,w/2,h,wl,{tex:o.tex||'brick'});if(!o.nowin)at(x,0,z,()=>around(4,i=>{win(-w*.06,y-h*.55,w*.49,w*.26,w*.5,o.lit?'y':'k');if(h>w*2.6)win(-w*.06,y-h*.18,w*.49,w*.24,w*.42,'k')}));roof(x,y-h,z,w,k,k==='cren'||k==='broken'?wl:c)}
// a house: gable to the front (+z), the ridge from front to back
export function house(W,D,h,r,c,wl,o={}){const tx=o.thatch?'straw':'tile',Z=D/2;ext([[-W/2,0],[-W/2,-h],[0,-h-r],[W/2,-h],[W/2,0]],wl,D,{tex:o.tex,sh:.8});
 const s=5/(W/2),q=[[-W/2-5,-h+r*s*.9],[0,-h-r-3],[W/2+5,-h+r*s*.9],[W/2+5,-h+r*s*.9-5],[0,-h-r-8],[-W/2-5,-h+r*s*.9-5]];
 at(0,0,0,{ry:90},()=>hip(0,-h+r*s*.9,0,D+6,W+10,r+r*s*.9+3,0,c,{tex:tx,sh:.75}));fb(()=>rod([[-W/2-5,-h+r*s*.9,Z+3.5],[0,-h-r-2,Z+3.5],[W/2+5,-h+r*s*.9,Z+3.5]],3.4,'q',{n:1,flat:1}));
 // the gable wall shows under the roof
 fb(()=>ext([[-W/2,-h],[0,-h-r+1],[W/2,-h]],wl,1,{z:Z+3,n:1,sh:.8}));
 const F=Z+3.6;if(o.beam){fb(()=>ink(`M${-W/2} ${-h} H${W/2} M${-W*.24} ${-h-r*.5} H${W*.24} M0 ${-h} V${-h-r}`,2.4,F,'q'));fb(()=>ink(`M${-W/2} ${-h*.52} H${W/2} M${-W*.18} ${-h*.52} V${-h} M${W*.18} ${-h*.52} V${-h} M${-W/2} ${-h*.52} L${-W*.18} ${-h} M${W/2} ${-h*.52} L${W*.18} ${-h}`,2.4,Z+.6,'q'));for(const a of[90,-90])at(0,0,0,{ry:a},()=>ink(`M${-Z} ${-h*.52} H${Z} M${-Z*.4} 0 V${-h} M${Z*.4} 0 V${-h}`,2.2,W/2+.4,'q'))}
 const w=W*.86;if(!o.nodoor)door(-(o.dx||0),0,Z+.6,w*.24,h*.62);if(!o.nowin){const g=(y,z,u=.15)=>sq(0,y,z,w*u,w*u*1.1);for(const x of[-w*.3,w*.3])fb(()=>at(x,0,0,()=>g(-h*.2,Z+.6)));if(o.nodoor||1)at(0,0,0,{ry:180},()=>sq(0,-h*.25,Z+.6,w*.16,w*.2));if(r>18)fb(()=>g(-h-r*.18,F,.14));for(const a of[90,-90])at(0,0,0,{ry:a},()=>{for(const x of[-D*.24,D*.24])sq(x,-h*.3,W/2+.6,w*.15,w*.18)})}}
// as in the drawings: seen from the corner, the long side to the right
export const hs=(x,y,z,w,h,r,c='r',wl='w',o={})=>{const d=o.d??w*.62;at(x+d/2,y,z,{ry:-30},()=>house(w*1.12,d*1.9,h,r,c,wl,o))};
// a long house with its door in the middle
export const lh=(x,y,z,w,h,r,c='r',wl='w',o={})=>at(x,y,z,()=>{const D=o.d||min(60,w*.52);box(0,0,0,w,h,D,wl,{tex:o.tex});hip(0,-h+3,0,w+12,D+12,r+3,r*.5+6,c,{tex:o.thatch?'straw':'tile',sh:.74});if(!o.nodoor)door(0,0,D/2+.6,min(18,w*.2),h*.72);if(!o.nowin){const n=Math.floor(w/34);rep(n,i=>{const a=-w/2+17+i*(w-34)/max(1,n-1);fb(()=>abs(a)<14?0:sq(a,-h*.3,D/2+.6,10,12))});for(const a of[90,-90])at(0,0,0,{ry:a},()=>sq(0,-h*.3,w/2+.6,10,12))}});
export const wall=(x,y,z,w,h,c='w',t=8)=>one({tex:'brick'},()=>{box(x+w/2,y,z,w,h,t,c);const n=max(3,Math.round(w/9)|1);for(let i=0;i<n;i+=2)box(x+(i+.5)*w/n,y-h,z,w/n,6,t,c)});
export const smoke=(x,y,z=0)=>{E(x,y,z,4,3.4,4,'w',{nohatch:1,w:1.2});E(x+4,y-10,z,6,5,6,'w',{nohatch:1,w:1.2});E(x+1,y-22,z,8,6.5,8,'w',{nohatch:1,w:1.2})};
export const chim=(x,y,z,h=18)=>{box(x,y,z,8,h,8,'r',{nohatch:1});smoke(x,y-h-7,z)};
export const leg=(x,y,z,h,c,w=6)=>turn([[w*.43,y],[w*.5,y-h]],c,{cx:x,z,nohatch:1,seg:10});
export const fan=(n,a0,a1,f)=>rep(n,i=>f((a0+(a1-a0)*i/(n-1))*PI/180,i));
// loose corners for bodies that are not in the list: away is a point inside
export const tri3=(a,b,d,c,away)=>{const go=()=>face([a,b,d],rgb(c),away||[0,1e4,-1e4]);open?go():shape({},go)};
export const quad3=(a,b,d,e,c,away)=>{const go=()=>{face([a,b,d],rgb(c),away||[0,1e4,-1e4]);face([a,d,e],rgb(c),away||[0,1e4,-1e4])};open?go():shape({},go)};
