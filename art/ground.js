// The ground of an island from what the terrain generator made: how high it is anywhere, with its mountains, and where coast, rivers and roads run. No drawing here: both the 2D sketches (plan.mjs) and the 3D map (world.js) read it
const {hypot,sin,cos,max,min,abs,floor,round,PI}=Math,lim=(v,a=0,b=1)=>max(a,min(b,v)),ease=t=>t*t*(3-2*t);
export const C=16;
// the mountains, the same rules as rocks() in world.js of the app: how high the rock is above the ground, and how near its top
export const rocks=w=>{const vents=Object.values(w.vents),near=new Map(),G=64,NONE=[0,0];for(const p of w.peaks){const[x,y,x2,y2,,,,R,R2]=p,r=max(R,R2)*1.2;for(let b=floor((min(y,y2)-r)/G);b<=(max(y,y2)+r)/G;b++)for(let a=floor((min(x,x2)-r)/G);a<=(max(x,x2)+r)/G;a++){const i=b*1e4+a;near.get(i)?.push(p)||near.set(i,[p])}}
 return(x,y)=>{for(const[a,b,R]of vents){const X=x-a,Y=y-b;if(abs(X)>R*1.2||abs(Y)>R*1.2)continue;const d=hypot(X,Y)/R,t=Math.atan2(Y,X);if(d>=1.2)continue;const q=d/(1+min(1,max(0,d*2.5-.8))*(.09*sin(t*3+a)+.05*sin(t*7+b))),h=q>=1?0:q>.27?((1-q)/.73)**1.3:1-.3*min(1,(.27-q)/.12);return[h*R*1.05,h*.5,1]}
  const l=near.get(floor(y/G)*1e4+floor(x/G));if(!l)return NONE;let m=0,f=0;for(const[ax,ay,bx,by,s,H1,H2,R1,R2]of l){const X=bx-ax,Y=by-ay,L=X*X+Y*Y,u=L?lim(((x-ax)*X+(y-ay)*Y)/L):0,dx=x-ax-X*u,dy=y-ay-Y*u,d=hypot(dx,dy);if(d>=max(R1,R2)*1.2)continue;const a=Math.atan2(dy,dx),q=d/((R1+(R2-R1)*u)*(L?1:1+.13*sin(a*3+s)+.07*sin(a*5+s*2)));if(q>=1)continue;
   const H=(H1+(H2-H1)*u)*(L?1-.16*sin(u*PI)+.1*sin(u*9+s):1),h=H*(1-q)**1.12*(1+(L?.1*sin(d*.16+u*21+s):q*(.5*abs(sin(a*2.5+s+q*1.3))+.22*sin(a*9+s*3+q*5)-.3)));if(h>m){m=h;f=h/max(110,H)}}return[m,f]}};
// half the width of a river at a point of its line
export const wide=(r,i)=>7+9*min(1,i/r.p.length*1.5)+(r.sea?max(0,i-r.p.length+5)*3:0);
// behind the middle the level ground is wider than an ellipse (the cubes in q), so that nothing at the back of a place sinks into a hill
// w: land/N.json, buf: land/N.relief, as it is unpacked (relief() in pack.js), spots: [x, y, half width, half depth, x and y of its stop] of what stands there, which needs level ground (level())
// which land a spot belongs to: that of the nearest place, with a wavy border. P: [x, y, land]
export const whose=P=>(x,y)=>{const X=x+38*sin(y*.021)+17*sin(y*.055+x*.01),Y=y+38*sin(x*.019+2)+17*sin(x*.05);let m=1e12,l=0;for(const p of P){const d=(p[0]-X)**2+(p[1]-Y)**2;if(d<m){m=d;l=p[2]}}return l};
// L: art/places.json: for every place its size, half its width and depth, its line, how far its building stands to the side of its stop and behind it, and where its people stand in it (x, y, half the width)
export const level=(w,L)=>Object.entries(w.at).filter(([i])=>L[i]).map(([i,[x,y]])=>{const[,a,b,,side,back]=L[i];return[x+side/2,y-back/2,a+abs(side)/2,b+back/2,x,y]});
export function island(w,buf,spots=[]){const NX=w.w/C,NY=w.h/C,raw=new Uint16Array(buf,0,NX*NY),inside=new Int8Array(buf,2*NX*NY),g=Float32Array.from(raw,v=>16+max(0,v/64-16)*1.25) /* hills a little higher, so that they stand out in a drawing */,rock=rocks(w);
 const at=(f,o)=>(x,y)=>{x/=C;y/=C;const a=lim(floor(x),0,NX-2),b=lim(floor(y),0,NY-2),u=lim(x-a),v=lim(y-b),i=b*NX+a;return((f[i]*(1-u)+f[i+1]*u)*(1-v)+(f[i+NX]*(1-u)+f[i+NX+1]*u)*v)*o},low=at(g,1),F=at(inside,1);
 const wet=new Uint8Array(NX*NY);for(const r of w.rivers)for(const[x,y]of r.p)for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)wet[(round(y/C)+b)*NX+round(x/C)+a]=1;
 // the beach runs out to the sea: before the ground is made level, or it would slope through the places by the water
 for(let n=0;n<g.length;n++){g[n]=max(0,g[n]-16*(1-lim(inside[n]/40)));if(inside[n]<=3)wet[n]=1}
 const was=Float32Array.from(g),base=at(was,1),key=new Float32Array(NX*NY).fill(2);
 // the ground around a stop belongs to its own place
 const mine=new Map;spots.forEach(([,,,,x,y],k)=>{if(x!==undefined)for(let j=Math.ceil((y-44)/C);j<=(y+44)/C;j++)for(let i=Math.ceil((x-44)/C);i<=(x+44)/C;i++)mine.set(j*NX+i,k)});
 for(const[k,[x,y,a,b]]of spots.entries()){const h=base(x,y),E=46;for(let j=Math.ceil((y-b-E)/C);j<=(y+b+E)/C;j++)for(let i=Math.ceil((x-a-E)/C);i<=(x+a+E)/C;i++){const n=j*NX+i,X=i*C-x,Y=j*C-y,d=hypot(X,Y),q=(Y<0?(abs(X/a)**3+abs(Y/b)**3)**(1/3):hypot(X/a,Y/b))||.001,t=max(0,d-d/q)/E;if(t>=1||wet[n]&&was[n]<=h /* a bank or the sea's edge may sink, never rise */||t+q/1e3>=key[n]||(mine.get(n)??k)!==k)continue;key[n]=t+q/1e3; /* two that share it: the nearer one */ g[n]=h+(was[n]-h)*ease(t)}}
 // nothing of the land hides a stop: a hill in front of one is only as high as you can look over (the last two of spots)
 for(const[,,,,x,y]of spots)if(x!==undefined){const h=low(x,y);for(let j=Math.ceil((y+20)/C);j<=(y+460)/C&&j<NY;j++)for(let i=Math.ceil((x-120)/C);i<=(x+120)/C&&i<NX;i++){if(i<0)continue;const n=j*NX+i,top=h+max(0,j*C-y-44)*.6;if(g[n]>top&&!wet[n])g[n]=top+(g[n]-top)*ease(lim((abs(i*C-x)-50)/70))}}
 const high=(x,y)=>low(x,y)+rock(x,y)[0];
 return{w,NX,NY,F,rock,high,low:(x,y)=>max(0,low(x,y)-16)}}
