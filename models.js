import {SVGLoader,ShapeUtils} from './three.js';
import {TRICKS,MIXED,RIVAL} from './land-data.js';
import {THINGS,LOOK} from './signs.js';
// The 3D models of the map, made by code from a few solid shapes, in the colours of the drawings in land.js. No state: world.js puts them on the land.
// x to the right, y away from you, z up, one step is one step of the map. The foot of a model stands at 0, 0, 0 and its front looks towards you (-y)
const BR=['#f58c66','#bf5238','#a8323e','#5a1a24','#ffb08c'],ST=['#ddd4c4','#a0957f','#4d6f9c','#4a4236','#f5efe2'],WO=['#d99a58','#96602c','#8a4a24','#4a2a12','#f0bb80'],IR=['#8b9bb2','#4b5a70','#33405a','#1c2433','#b9c6d8'],CM=['#fff3dc','#d3b68c','#d6533c','#5a1a24','#ffffff'],DK=['#7a659c','#4b3c63','#8f78ad','#2c2040','#8f78ad'],LI=['#e9d3a0','#c2a066','#8a5fbf','#3a2500','#fffaf0'];
const NIGHT='#24110f',GOLD='#ffce4a',RED='#ff5b3e';
let P,C,M; // the corners and colours of the model that is being made, and where the shapes go now
const at=([x,y,z])=>{for(const f of M)[x,y,z]=f(x,y,z);return[x,y,z]};
const within=(f,make)=>{M.unshift(f);make();M.shift()};
const move=(x,y,z,make,k=1)=>within((a,b,c)=>[x+a*k,y+b*k,z+c*k],make),spin=(a,make)=>{const s=Math.sin(a),c=Math.cos(a);within((x,y,z)=>[x*c-y*s,x*s+y*c,z],make)},lean=(a,make)=>{const s=Math.sin(a),c=Math.cos(a);within((x,y,z)=>[x,y*c-z*s,y*s+z*c],make)},roll=(a,make)=>{const s=Math.sin(a),c=Math.cos(a);within((x,y,z)=>[x*c+z*s,y,z*c-x*s],make)}; // turned around z, x and y
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),tri=(a,b,c,col)=>{const q=rgb(col);for(const p of[a,b,c]){P.push(...at(p));C.push(...q)}},quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col)};
// rings of corners on top of each other, closed below and above
const loft=(rings,cols,cap)=>{for(let k=1;k<rings.length;k++){const a=rings[k-1],b=rings[k],n=a.length;for(let i=0;i<n;i++){const j=(i+1)%n,c=typeof cols==='function'?cols(k-1,i):cols;quad(a[i],a[j],b[j],b[i],c)}}for(const[r,up]of[[rings[0],0],[rings.at(-1),1]]){const c=cap&&up?cap:typeof cols==='function'?cols(up?rings.length-2:0,0):cols;for(let i=2;i<r.length;i++)up?tri(r[0],r[i-1],r[i],c):tri(r[0],r[i],r[i-1],c)}};
const ring=(x,y,z,rx,ry=rx,n=14,a0=0)=>Array.from({length:n},(_,i)=>[x+rx*Math.cos(a0+i/n*2*Math.PI),y+ry*Math.sin(a0+i/n*2*Math.PI),z]);
const box=(x,y,z,w,d,h,c,top)=>{const r=z=>[[x-w/2,y-d/2,z],[x+w/2,y-d/2,z],[x+w/2,y+d/2,z],[x-w/2,y+d/2,z]];loft([r(z),r(z+h)],c,top)};
const cyl=(x,y,z,q,h,c,t=q,top,n=14)=>loft([ring(x,y,z,q,q,n),ring(x,y,z+h,Math.max(t,.01),Math.max(t,.01),n)],c,top);
const cone=(x,y,z,q,h,c,n=14)=>cyl(x,y,z,q,h,c,.01,0,n);
const lathe=(x,y,z,l,c,n=14)=>loft(l.map(([r,h])=>ring(x,y,z+h,Math.max(r,.01),Math.max(r,.01),n)),typeof c==='function'?c:c);
const ball=(x,y,z,rx,c,ry=rx,rz=rx,n=10)=>loft(Array.from({length:7},(_,i)=>{const a=-Math.PI/2+i/6*Math.PI;return ring(x,y,z+rz*Math.sin(a),Math.max(.01,rx*Math.cos(a)),Math.max(.01,ry*Math.cos(a)),n)}),c);
const beam=(a,b,r,c,n=5)=>{const d=[0,1,2].map(i=>b[i]-a[i]),l=Math.hypot(...d)||1,u=Math.abs(d[2])/l>.9?[1,0,0]:[0,0,1],v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],m=Math.hypot(...v),e=v.map(q=>q/m),f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]].map(q=>q/l),R=p=>Array.from({length:n},(_,i)=>{const s=i/n*2*Math.PI;return p.map((q,k)=>q+r*(Math.cos(s)*f[k]+Math.sin(s)*e[k]))});loft([R(a),R(b)],c)};
// a roof with its ridge from left to right, a little wider than the wall below it (w, d) with gables in the colour of the wall
const gable=(x,y,z,w,d,h,c,wall)=>{const e=4,X=w/2,Y=d/2;tri([x-X,y+Y,z],[x-X,y-Y,z],[x-X,y,z+h-3],wall);tri([x+X,y-Y,z],[x+X,y+Y,z],[x+X,y,z+h-3],wall);for(const s of[-1,1]){const a=[x-X-e,y+s*(Y+e),z-h/Y*e*.8],b=[x+X+e,y+s*(Y+e),z-h/Y*e*.8],t=[x+X+e,y,z+h],u=[x-X-e,y,z+h],o=q=>[q[0],q[1],q[2]-3.5];if(s<0){quad(a,b,t,u,c);quad(o(b),o(a),o(u),o(t),c)}else{quad(b,a,u,t,c);quad(o(a),o(b),o(t),o(u),c)}quad(o(a),o(b),b,a,c);quad(b,a,o(a),o(b),c);quad(o(b),o(t),t,b,c);quad(o(u),o(a),a,u,c);quad(b,t,o(t),o(b),c);quad(u,a,o(a),o(u),c)}};
// a door or window in a wall that looks to the front at y
const arch=(x,y,z,w,h,c,rim)=>{const face=(w,h,y,c)=>{const p=[[x-w,y,z],[x+w,y,z],...Array.from({length:7},(_,i)=>[x+w*Math.cos(i/6*Math.PI),y,z+h-w+w*Math.sin(i/6*Math.PI)])];for(let i=2;i<p.length;i++)tri(p[0],p[i-1],p[i],c)};if(rim)face(w+2.5,h+2.5,y-.8,rim);face(w,h,y-1.4,c)};
const win=(x,y,z,k=1)=>arch(x,y,z,4.5*k,13*k,'#ffcf66','#5a3a2a');
// windows on the back and both sides of a house, w wide and d deep
const around=(w,d,z=9,k=.9)=>{spin(Math.PI,()=>{for(const x of[-w/4,w/4])win(x,-d/2,z,k)});for(const a of[1,-1])spin(a*Math.PI/2,()=>win(0,-w/2,z,k))};
const flag=(x,y,z,c=RED)=>{cyl(x,y,z,1.3,22,'#5a1a24',1.3,0,5);const p=[[x+1,y,z+21],[x+12,y+2,z+22],[x+23,y-1,z+21],[x+19,y,z+15.5],[x+23,y+1,z+10],[x+12,y+2,z+9],[x+1,y,z+10]];for(let i=2;i<p.length;i++){tri(p[0],p[i],p[i-1],c);tri(p[0],p[i-1],p[i],c)}};
const turret=(x,y,z,q,h,m,f)=>{cyl(x,y,z,q,h,m[0]);cyl(x,y,z+h-4,q*1.14,8,m[1],q*1.14,m[4]);cone(x,y,z+h+4,q*1.32,q*2.2,m[2]);for(const a of[0,Math.PI/2,Math.PI,-Math.PI/2])move(x,y,0,()=>spin(a,()=>win(0,-q*.98,z+h*.55,q/19)));if(f)flag(x,y,z+h+q*2)};
const teeth=(w,d,h,m)=>{for(let i=0;i<5;i++)for(const s of[-1,1])box((i-2)*w/5,s*(d/2-3),h,w/10,6,8,m[0],m[4])};
const castle=(m,big=0)=>{const d=44;box(0,0,0,78,d,38,m[0],m[1]);teeth(78,d,38,m);arch(0,-d/2,0,11,25,NIGHT,'#8a7d6a');spin(Math.PI,()=>{for(const x of[-15,15])win(x,-d/2,12)});for(const x of[-41,41]){turret(x,-d/2+2,0,14,56,m,1);turret(x,d/2-2,0,13,big>0?82:50,m,0)}if(big>=0)turret(0,6,0,big>0?20:17,big>0?112:78,m,1)};
const ASKEW=-.5,askew=make=>()=>spin(ASKEW,make); // a house shows its right side too, as in the drawings
const house=(m,roof=m[2])=>spin(ASKEW,()=>{box(0,0,0,44,32,28,m[0]);gable(0,0,28,44,32,23,roof,m[0]);win(-11,-16,9);arch(8,-16,0,6,19,NIGHT);box(14,6,34,8,8,20,m[1]);around(44,32)});
const dome=(x,y,z,q,c)=>{lathe(x,y,z,[[q*.72,0],[q*1.02,q*.45],[q*1.05,q*.8],[q*.86,q*1.3],[q*.45,q*1.75],[q*.14,q*2.15],[.1,q*2.6]],c);beam([x,y,z+q*2.4],[x,y,z+q*2.6+8],1.2,'#5a1a24');ball(x,y,z+q*2.6+9,3,GOLD)};
const tent=(x,y,q,h,a,b,f)=>{const n=16,r=ring(x,y,0,q,q,n),s=ring(x,y,h*.12,q*.97,q*.97,n),t=[x,y,h];for(let i=0;i<n;i++){const j=(i+1)%n,c=i>>1&1?b:a;quad(r[i],r[j],s[j],s[i],c);tri(s[i],s[j],t,c)}const k=q+.6;tri([x-q*.3,y-k*.98,0],[x+q*.3,y-k*.98,0],[x,y-q*.42,h*.56],NIGHT);if(f)flag(x,y,h-3)};
// fire and smoke: the volcano itself is part of the land (rocks() in world.js)
const volcano=k=>move(0,0,0,()=>{for(const[x,y,h,q]of[[0,0,46,11],[-13,3,30,8],[13,2,34,8]])lathe(x,y,-4,[[q*.6,0],[q,h*.25],[q*.55,h*.6],[.1,h]],x?RED:GOLD,8);for(const[x,z,r]of[[-6,56,10],[8,70,13],[24,86,10],[36,98,7]])ball(x,4,z,r,'#fff3dc',r*.8,r*.8)},k);
const rock=(x,y,k)=>loft([ring(x,y,-2,16*k,12*k,7),ring(x-1,y,9*k,14*k,10*k,7),ring(x-2*k,y+1,17*k,6*k,5*k,7)],'#a9b3bd');
const jigsaw=(x,y,z,k)=>{box(x,y,z,13*k,4,13*k,GOLD);for(const[a,b]of[[0,8],[8,0]])lean(0,()=>ball(x+a*k,y,z+(6.5+b)*k,3.2*k,GOLD,2.4,3.2*k,8))};
// h: how high the head is
const beast=(c,d,h,extra)=>{for(const[x,y]of[[-13,-4],[-13,4],[11,-4],[11,4]])cyl(x,y,0,2,15,d,2.4,0,6);ball(-1,0,21,17,c,8,8.5);beam([12,0,24],[17,0,h-2],4.5,c,7);move(20,0,h,()=>{ball(0,0,0,6.5,c,4.5,5);for(const s of[-1,1])ball(4,s*2.8,2,1.2,'#210a18');extra()})};
const lamb=(x,y,a)=>move(x,y,0,()=>spin(a,()=>{for(const[u,v]of[[-6,-3],[-6,3],[5,-3],[5,3]])cyl(u,v,0,1.4,8,'#4a3a4a',1.4,0,5);ball(0,0,13,11,'#fff6e6',7.5,7.5);ball(11,0,15,4.6,'#4a3a4a',3.6,5);ball(9.5,0,19,3.5,'#fff6e6')}));
const cabin=roof=>spin(ASKEW,()=>{box(0,0,0,58,34,28,LI[0]);gable(0,0,28,58,34,28,roof,LI[0]);arch(-4,-17,0,8,23,'#2a1712');win(16,-17,8,.9);around(58,34)});
const wheel=(x,y,z,r)=>move(x,y,z,()=>lean(Math.PI/2,()=>{cyl(0,0,-1.5,r,3,WO[2]);cyl(0,0,-2,r*.7,4,WO[0])}));
const boat=(k,sail1,sail2)=>{const deck=(z,w,l)=>[[-l,0,z+4],[-l*.7,-w,z],[0,-w*1.15,z-1],[l*.62,-w*.8,z+1],[l,0,z+6],[l*.62,w*.8,z+1],[0,w*1.15,z-1],[-l*.7,w,z]];move(0,0,0,()=>{loft([deck(-9,9,36),deck(2,16,48),deck(13,19,55)],(j)=>j?WO[0]:WO[1],WO[4]);cyl(0,0,10,2.6,94,WO[3],2,0,7);const sheet=(l,c)=>{for(let i=1;i<l.length-1;i++){tri(l[0],l[i],l[i+1],c);tri(l[0],l[i+1],l[i],c)}};sheet([[3,0,98],[22,-13,84],[42,-20,54],[45,-16,30],[24,-9,22],[4,0,20]],sail1);sheet([[-3,0,88],[-24,-9,64],[-37,-12,30],[-20,-6,20],[-4,0,20]],sail2);flag(0,0,102)},k)};
/* the puzzle places: the same buildings and the same big things as in the drawings (LOOK and THINGS in signs.js), the things cut out of thick board */
const WALLS=[[LI[0],LI[1],'#8a5fbf'],['#ddd4c4','#a0957f','#7a4fb0'],['#6d5a86','#4b3c63','#47306e']],reader=new SVGLoader();
const thing=(k,z)=>THINGS[k].forEach(([c,d],n)=>{for(const m of d.match(/M[^M]*/g)){const p=reader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${m}"/></svg>`).paths[0].subPaths[0].getPoints(4);if(p.length>2&&p[0].equals(p.at(-1)))p.pop();const f=ShapeUtils.triangulateShape(p,[]),y=2.500+n*.7,v=(q,s)=>[q.x*1.15,s*y,z-q.y*1.15];for(const s of[-1,1])for(const t of f)tri(...t.map(i=>v(p[i],s)),c);p.forEach((q,i)=>{const w=p[(i+1)%p.length];quad(v(q,-1),v(w,-1),v(w,1),v(q,1),c)})}});
const BUILT={
 hut:m=>{box(0,0,0,52,34,24,m[0]);gable(0,0,24,52,34,24,m[2],m[0]);arch(-10,-17,0,7,18,NIGHT);around(52,34,6);return[70,12,-18.500,12]},
 inn:m=>{box(0,0,0,58,36,36,m[0]);gable(0,0,36,58,36,20,m[2],m[0]);arch(-12,-18,0,7,18,NIGHT);win(-12,-18,22,.8);win(14,-18,22,.8);around(58,36,14);return[78,14,-19.500,9]},
 tower:m=>{cyl(0,0,0,23,48,m[0],23,m[1]);cyl(0,0,46,28,8,m[1],28,m[0]);arch(0,-23,0,7,18,NIGHT);for(const a of[Math.PI/2,Math.PI,-Math.PI/2])spin(a,()=>win(0,-22.8,22));return[76,0,-24,30]},
 keep:m=>{box(0,0,0,62,40,34,m[0],m[1]);teeth(62,40,34,m);for(const x of[-31,31])for(const y of[-18,18])cyl(x,y,0,11,44,m[0],11,m[1]);arch(0,-20,0,8,20,NIGHT);around(62,40,12);return[64,14,-21.500,22]},
 hall:m=>{box(0,0,0,78,46,8,m[1],m[0]);box(0,4,8,60,30,24,m[0]);for(const x of[-32,-11,11,32])cyl(x,-17,8,3.500,24,m[0]);gable(0,0,32,72,44,16,m[2],m[0]);arch(0,-11,8,6,17,NIGHT);return[70,21,-12.500,18]},
 tomb:m=>{ball(0,6,0,52,'#69b98a',36,40,14);box(0,-24,0,38,16,24,m[0],m[1]);cyl(0,-24,22,15,6,m[1],9);arch(0,-32,0,10,20,NIGHT);return[60,14,-33.500,17]},
 barn:m=>{box(0,0,0,62,38,28,m[0]);gable(0,0,28,62,38,28,m[2],m[0]);box(-8,-19.300,0,26,1.500,19,NIGHT);beam([-20,-20.500,0],[4,-20.500,19],1.300,'#f0bb80');beam([4,-20.500,0],[-20,-20.500,19],1.300,'#f0bb80');around(62,38);return[78,19,-20.500,13]},
 gate:m=>{box(0,0,26,50,18,10,m[0],m[1]);for(const x of[-1,1]){box(x*20,0,0,14,18,28,m[0]);cyl(x*33,0,0,13,44,m[0],13,m[1])}teeth(50,18,36,m);arch(0,-9.500,0,13,26,NIGHT);return[66,-33,-14,24]},
 dock:m=>{cyl(0,0,-1,58,2.500,'#5fc3cf',56,'#8fe0dc',18);for(const x of[-34,34])for(const y of[-14,14])cyl(x,y,0,2.500,13,WO[3],2.500,0,6);box(0,0,12,82,38,4,WO[0],WO[4]);box(-6,2,16,46,26,20,m[0]);gable(-6,2,36,46,26,18,m[2],m[0]);arch(-14,-11,16,6,15,NIGHT);return[74,5,-12.500,26]}};
const signed=(b,k,lv,jig)=>{const turned=/hut|inn|hall|barn|dock/.test(b);let z;spin(turned?ASKEW:0,()=>{const[top,x,y,h]=BUILT[b](WALLS[lv]);z=top;if(jig)jigsaw(x,y,h,.8)});thing(k,z)};
const plate=(side,top)=>()=>{cyl(0,0,0,27,6,'#b9a77a',26,'#fff6dc',24);cyl(0,0,6,21,2.5,side,20,top,24)};
export const MODELS={
 palace:()=>castle(['#fff3dc','#d9bb8c','#d9576a','#6b2f45','#fffaf0']),gate:()=>castle(ST),low:()=>castle(ST,-1),keep:()=>move(0,0,0,()=>castle(BR),.84),
 fort:()=>{box(0,0,0,76,34,30,WO[0],WO[1]);teeth(76,34,30,WO);arch(0,-17,0,9,21,NIGHT,WO[3]);for(const x of[-38,38])for(const y of[-15,15]){cyl(x,y,0,12,42,WO[1]);cone(x,y,42,15.5,19,WO[2])}},
 clock:()=>{box(0,0,0,30,28,70,CM[0]);box(0,0,70,37,35,27,'#fff3dc');for(const y of[-17.6])move(0,y,84,()=>lean(Math.PI/2,()=>{cyl(0,0,0,11,1.5,'#4a2238');cyl(0,0,.6,9,1.8,'#fffaf0');box(0,3,2.4,2,8,1,'#4a2238');box(2.500,0,2.4,6,2,1,'#4a2238')}));loft([[[-23,-22,97],[23,-22,97],[23,22,97],[-23,22,97]],[[-.1,-.1,130],[.1,-.1,130],[.1,.1,130],[-.1,.1,130]]],'#3f9482');arch(0,-14,0,7,19,NIGHT,CM[1])},
 hall:askew(()=>{box(0,0,0,70,38,26,WO[0]);gable(0,0,26,70,38,34,'#5b9a6b',WO[0]);win(-23,-19,7);win(23,-19,7);arch(0,-19,0,9,21,NIGHT,WO[1]);around(70,38)}),
 stable:askew(()=>{box(0,0,0,58,32,24,WO[0]);gable(0,0,24,58,32,24,CM[2],WO[0]);box(-14,-16.3,0,20,1.5,16,NIGHT);beam([-24,-17.5,0],[-4,-17.5,16],1.3,WO[4]);beam([-4,-17.5,0],[-24,-17.5,16],1.3,WO[4]);win(14,-16,6,.9);around(58,32,6);for(const x of[36,48,60])cyl(x,-10,0,1.8,19,WO[1],1.8,0,6);for(const z of[6,13])beam([32,-10,z],[62,-10,z],1.4,WO[0])}),
 temple:()=>{box(0,0,0,86,46,8,ST[0],ST[4]);box(0,2,8,58,30,30,'#ffe3ad');for(const x of[-38,38])for(const y of[-17,19]){cyl(x,y,8,5.5,36,CM[0]);dome(x,y,44,7,'#ff9a4a')}dome(0,2,37,21,GOLD);arch(0,-13,8,9,21,NIGHT,'#d29a52')},
 ship:()=>boat(1,'#fff3dc','#ff8a5c'),boat:()=>boat(.55,GOLD,'#fff3dc'),
 stall:()=>{box(0,0,0,56,26,20,WO[0],WO[4]);for(const x of[-26,26])for(const y of[-13,13])cyl(x,y,0,2,y<0?46:56,WO[3],2,0,6);for(let i=0;i<6;i++){const a=-33+i*11,b=a+11,c=i%2?'#fff3dc':RED;quad([a,-20,42],[b,-20,42],[b,17,62],[a,17,62],c);quad([b,-20,42],[a,-20,42],[a,17,62],[b,17,62],c);quad([a,-20,36],[b,-20,36],[b,-20,42],[a,-20,42],c);quad([b,-20,36],[a,-20,36],[a,-20,42],[b,-20,42],c)}for(const[x,c]of[[-16,GOLD],[-4,'#ff8a5c'],[8,GOLD],[18,'#8adcab']])ball(x,-5,24,5.5,c)},
 city:()=>{move(0,4,0,()=>castle(['#ffe3ad','#d29a52','#3f9482','#5a3a1c','#fff6dd'],1),1.02);for(const[x,y,k,m]of[[-80,8,.8,CM],[82,6,.8,BR],[-62,-34,.66,BR],[60,-36,.66,CM]])move(x,y,0,()=>house(m),k)},
 house:()=>house(CM),tower:()=>{turret(0,0,0,20,68,BR,1);arch(0,-20,0,7,19,NIGHT,BR[3])},
 iron:()=>{for(const x of[-1,1])for(const y of[-1,1]){beam([x*30,y*24,0],[x*14,y*11,44],4.5,IR[0],4);beam([x*14,y*11,44],[x*1.5,y*1.5,112],3.4,IR[0],4)}box(0,0,41,38,32,7,IR[1],IR[4]);box(0,0,70,20,18,5,IR[1],IR[4]);cyl(0,0,108,4,8,IR[2]);flag(0,0,112)},
 mill:()=>{cyl(0,0,0,23,60,CM[0],16);cyl(0,0,58,18,5,CM[1]);cone(0,0,62,21,24,BR[2]);win(0,-18.5,34,.9);arch(0,-22,0,7,19,NIGHT,CM[1]);beam([0,-10,66],[0,-26,66],2.5,WO[3])},
 sails:()=>{for(let i=0;i<4;i++)roll(i*Math.PI/2+.38,()=>{beam([0,0,0],[0,0,48],1.8,WO[2]);box(8,0,12,13,1.4,33,'#ffe0b0')});move(0,0,0,()=>lean(Math.PI/2,()=>cyl(0,0,-2,5,5,WO[3])))},
 tents:()=>{tent(-26,8,28,48,'#fff3dc','#ffb070',1);tent(22,-4,32,66,'#fff3dc',RED,1)},
 onion:()=>{box(0,0,0,62,40,34,BR[0],BR[1]);for(const[x,y]of[[-22,-8],[22,-8],[-22,12],[22,12]]){cyl(x,y,34,9.500,15,CM[0]);dome(x,y,48,10.500,'#3f9d92')}cyl(0,2,34,14,28,CM[0]);dome(0,2,61,17,GOLD);arch(0,-20,0,8,20,NIGHT,BR[3]);win(-20,-20,9);win(20,-20,9)},
 volcano:()=>volcano(1),hill:()=>volcano(.7),
 pelican:()=>{cyl(0,0,-3,72,5,'#d9d2a0');cyl(0,0,1,62,2,'#4fb3c0');for(const x of[-5,8])cyl(x,0,2,1.700,16,'#e09f22',1.7,0,5);ball(-2,0,30,27,'#ffffff',15,15);beam([16,0,34],[24,0,62],7,'#ffffff',8);ball(25,0,68,10.500,'#ffffff');loft([[[32,-5,64],[32,5,64],[34,0,74]],[[62,-1,54],[62,1,54],[62,0,58]]],GOLD);ball(28,-9,71,1.700,'#210a18');ball(28,9,71,1.700,'#210a18');ball(-8,-13,32,17,'#dfe6ea',5,9)},
 daily:()=>{tent(0,0,46,80,'#fff3dc',RED,0);flag(0,0,77,'#5fa9a6')},
 rush:()=>{cyl(0,0,0,32,12,ST[0],32,ST[4]);cyl(0,0,12,25,6,'#a8703a');cyl(0,0,78,25,6,'#a8703a');lathe(0,0,18,[[18,0],[17,12],[4,30],[17,48],[18,60]],(j)=>j<1?'#ffb03a':'#d8f2f2');for(let i=0;i<4;i++){const a=i*Math.PI/2+.8;cyl(21*Math.cos(a),21*Math.sin(a),18,1.700,60,'#4a2a12',1.7,0,6)}},
 game:()=>{cyl(0,0,0,52,6,'#3b7f50',52,'#8fe0b0',22);for(let i=0;i<12;i++){const a=i/12*2*Math.PI;if(i!==9)cyl(48*Math.cos(a),48*Math.sin(a),5,2.4,13,'#c98a4b',2.4,0,6)}cyl(30,8,5,4,28,'#7a4a22',3.5,0,7);ball(30,8,50,20,'#3fa37a');ball(25,4,56,14,'#74d3a4');cyl(-6,0,5,2.4,70,'#fff3dc',2,0,7);ball(-6,0,77,4.5,GOLD);for(let i=0;i<8;i++){const a=i/8*2*Math.PI,p=k=>[-6+28*k*Math.cos(a),28*k*Math.sin(a),74-68*k**1.6];for(let j=0;j<4;j++)beam(p(j/4),p((j+1)/4),1.2,i%2?GOLD:RED,4)}},
 cup:()=>{cyl(0,0,0,60,4,'#d9b36a',60,'#f1d494',22);tent(-30,16,25,54,'#fff3dc','#5fa9a6',0);flag(-30,16,53,GOLD);tent(31,16,25,54,'#fff3dc',RED,0);flag(31,16,53,GOLD);for(const x of[-42,1,44])cyl(x,-22,3,2.4,18,WO[3],2.4,0,6);for(let i=0;i<8;i++)box(-36.6+i*10.75,-22,9,10.75,2,8,i%2?'#fff3dc':i%4?RED:'#5fa9a6')},
 fix:()=>{cabin('#3f9d92');move(0,-15,46,()=>{roll(.8,()=>{beam([0,-4,-16],[0,-4,18],2.6,'#c98a4b');box(0,-4,16,17,8,9,'#9fb0b6')});roll(-.8,()=>{beam([0,-6,-16],[0,-6,-6],2.4,'#c98a4b');box(0,-6,-7,12,3,3,'#8f6a3a');box(0,-6,-4,5,2,24,'#d8e4e6')})})},
 see:()=>{tent(0,0,44,78,'#5f3f8f','#7a56ad',0);cyl(0,-38,0,7,7,'#c98a12',4);ball(0,-38,16,11,'#a5ecff');for(let i=0;i<9;i++){const a=-1.2+i*.48;ball(3+9*Math.cos(a+1.6),0,91+9*Math.sin(a+1.6),2.2+1.6*Math.sin(i/8*Math.PI),GOLD,2,2.2+1.6*Math.sin(i/8*Math.PI),6)}},
 pn0:()=>pine(['#3fae8c','#69cda4']),pn1:()=>pine(['#2f9680','#53b797']),pn2:()=>pine(['#57bf90','#86dcae']),
 ok0:()=>oak('#58b98a','#8adcab'),ok1:()=>oak('#f0a04b','#ffcb7d'),ok2:()=>oak('#e8743f','#ffa56c'),
 king:()=>{box(0,0,0,56,44,24,ST[0],ST[4]);lathe(0,0,24,[[19,0],[17,12],[14,36],[20,42],[20,50],[11,50.500]],ST[0]);lathe(0,0,74,[[13,0],[19,16],[20,23],[13,29],[3,30]],ST[0]);box(0,0,103,6,6,22,ST[4]);box(0,0,112,20,6,6,ST[4]);for(const x of[-5,5])box(x,-17,88,4,3,2.4,ST[3]);beam([-5,-16.500,80],[5,-16.500,80],1.2,ST[3]);lathe(0,0,24,[[20,0],[19,5]],'#3fae8c')},
 ruin:()=>{for(const[x,h]of[[-30,46],[22,62]]){box(x,0,0,16,14,h,ST[0],ST[4]);box(x-4,0,h,7,14,8,ST[0])}box(15,0,58,24,13,8,ST[0]);move(-6,-8,0,()=>rock(0,0,.6))},
 fallen:()=>spin(.15,()=>{move(-6,0,15,()=>roll(Math.PI/2,()=>lathe(0,0,-40,[[21,0],[21,9],[14,15],[11,40],[18,52],[18,66],[12,70],[17,84],[8,92]],ST[0])));for(const[x,y,z]of[[-52,-14,7],[44,12,5]])box(x,y,0,13,12,z,ST[1],ST[0])}),
 stones:()=>{for(const[a,b,h]of[[-26,20,26],[2,28,30],[28,18,25],[-40,-4,32],[40,-6,30],[-14,-20,28],[18,-22,33]])move(a,b,0,()=>spin(a,()=>loft([ring(0,0,-2,7.500,5.500,6),ring(0,0,h*.8,6.500,4.500,6),ring(1,0,h,4,3,6)],ST[0])))},
 sheep:()=>{lamb(-20,6,.3);lamb(20,8,2.7);lamb(2,-10,-.2)},
 cow:()=>{beast('#fff6e6','#b9a692',28,()=>{for(const s of[-1,1])beam([-1,s*3,4],[-2,s*6,9],1.2,'#d9a05f');ball(6,0,-2,3.5,'#ffb7a0')});ball(-7,-4,24,6,'#5a3a3a',5,5);ball(5,4,24,5,'#5a3a3a',5,5)},
 deer:()=>{beast('#c9834a','#8a4f28',38,()=>{for(const s of[-1,1]){beam([-2,s*2,4],[-5,s*8,19],1.2,'#f1ebc4');beam([-3.5,s*5,12],[3,s*8,17],1,'#f1ebc4')}});ball(-18,0,24,3.500,'#ffffff')},
 hay:()=>{lathe(-6,0,0,[[21,0],[21,12],[15,25],[5,33],[.1,35]],'#f2c14e');move(25,-4,11,()=>lean(Math.PI/2,()=>{cyl(0,0,-8,11,16,'#e0a83c')}))},
 scarecrow:()=>{cyl(0,0,0,2,48,WO[2],2,0,6);beam([-20,0,35],[20,0,35],2,WO[2]);cyl(0,0,15,12,26,'#d6533c',8,0,8);ball(0,0,48,8,'#ffe0b0');cyl(0,0,53,14,2,'#f2c14e');cone(0,0,54,8,14,'#f2c14e')},
 fence:()=>{for(const z of[5,12])beam([-38,0,z],[38,0,z],1.5,WO[1]);for(const x of[-34,-17,0,17,34]){box(x,0,0,5,3,17,WO[0]);}},
 well:askew(()=>{cyl(0,0,0,18,15,ST[0],18,'#1b4a5c');for(const x of[-15,15])cyl(x,0,0,2,40,WO[2],2,0,6);gable(0,0,37,38,26,17,CM[2],CM[2]);cyl(0,0,20,4,8,WO[1]);beam([0,0,28],[0,0,40],.7,'#5a4a3a')}),
 cart:()=>{box(0,0,9,48,26,13,WO[0],WO[1]);wheel(-10,-15,10,10);wheel(-10,15,10,10);for(const y of[-8,8])beam([24,y,11],[46,y,5],1.8,WO[2]);for(const[x,y,c]of[[-14,-5,'#ff8a5c'],[-3,4,GOLD],[8,-4,'#ff8a5c'],[12,6,GOLD],[-14,7,GOLD]])ball(x,y,24,6,c)},
 fire:()=>{for(let i=0;i<3;i++)spin(i*1.05,()=>beam([-15,0,3],[15,0,3],2.8,WO[2]));lathe(0,0,2,[[7,0],[11,8],[8,18],[3,28],[.1,37]],RED,8);lathe(0,-3,3,[[5,0],[8,6],[5,14],[.1,24]],GOLD,8);for(const x of[-27,27])beam([x-9,-6,4],[x+9,-3,4],4,WO[1])},
 rocks:()=>{rock(-8,0,1);rock(17,-6,.6)},bush:()=>{for(const[x,y,r]of[[-9,0,10],[8,1,11],[0,-4,12]])ball(x,y,r*.62,r,'#58b98a',r,r,9);for(const[x,y,z]of[[-10,-9,9],[-1,-15,12],[9,-10,7],[4,-12,16]])ball(x,y,z,2.3,RED)},
 mushrooms:()=>{for(const[x,k,c]of[[-6,1,'#e0422a'],[11,.6,'#ff8a5c']]){cyl(x,0,0,4*k,11*k,'#fff3dc',3.4*k);lathe(x,0,9*k,[[14*k,0],[12.500*k,7*k],[6*k,14*k],[.1,16*k]],c);for(const a of[.4,1.9,3.6,5])ball(x+10*k*Math.cos(a),10*k*Math.sin(a),18*k,2*k,'#ffffff')}},
 logs:()=>{for(const[y,z]of[[-8,7.500],[8,7.500],[0,20]])move(0,y,z,()=>roll(Math.PI/2,()=>cyl(0,0,-17,7.500,34,WO[1],7.5,WO[4])))},
 hives:()=>{for(const x of[-15,15]){cyl(x,0,0,9,6,WO[1]);lathe(x,0,6,[[11,0],[12,6],[10,14],[5.500,20],[.1,22]],j=>j%2?'#f2c14e':'#e3ac3a');arch(x,-11.500,8,2.5,6,'#4a2a12')}},
 watch:()=>{for(const x of[-1,1])for(const y of[-1,1])beam([x*16,y*14,0],[x*10,y*9,52],2,WO[2]);for(const s of[-1,1]){beam([-15,s*12,10],[12,s*10,38],1.4,WO[2]);beam([15,s*12,10],[-12,s*10,38],1.4,WO[2])}box(0,0,51,36,32,14,WO[0],WO[1]);for(const x of[-14,14])for(const y of[-12,12])cyl(x,y,65,1.700,11,WO[2],1.7,0,5);loft([[[-24,-22,75],[24,-22,75],[24,22,75],[-24,22,75]],[[-.1,-.1,95],[.1,-.1,95],[.1,.1,95],[-.1,.1,95]]],BR[2])},
 crystal:()=>{for(const[x,y,h,r,c]of[[0,2,42,9,'#8fe0dc'],[-16,-3,24,6.500,'#c4f2ee'],[16,-2,22,6.500,'#5fc3cf']])loft([ring(x,y,-2,r*.7,r*.7,6),ring(x,y,h*.62,r,r,6),ring(x,y,h,.1,.1,6)],c)},
 wheat:()=>{box(0,0,0,108,46,3,'#c98a2e','#d99a30');for(let i=0;i<8;i++)box(-47+i*13.500,0,3,8,44,12,'#f2c14e','#ffe08a')},
 whale:()=>{ball(-10,0,8,40,'#3f6f9a',22,24,12);ball(-14,0,2,37,'#cfe3ee',19,14,12);beam([22,0,14],[44,0,32],7,'#3f6f9a',7);for(const s of[-1,1]){ball(52,s*11,37,11,'#3f6f9a',12,3);ball(-38,s*16,14,2.500,'#210a18')}for(const s of[-1,1])beam([-14,0,31],[-14+s*9,0,50],1.500,'#d6f3f5')},
 serpent:()=>{const hump=(x,r)=>{for(let i=0;i<8;i++){const a=i/8*Math.PI,b=(i+1)/8*Math.PI;beam([x-r*Math.cos(a),0,r*1.3*Math.sin(a)-4],[x-r*Math.cos(b),0,r*1.3*Math.sin(b)-4],6.500,'#58b98a',7)}cone(x,0,r*1.3+1,5,11,GOLD,5)};hump(0,16);hump(42,12);beam([-42,0,-4],[-42,0,38],6.500,'#58b98a',7);ball(-47,0,42,11,'#58b98a',8,8);for(const s of[-1,1])ball(-52,s*6.500,45,2,'#210a18');cone(-42,0,48,4,12,GOLD,5)},
 lighthouse:()=>{rock(-26,-4,1.3);rock(26,-6,1.4);rock(0,-6,1.8);rock(4,14,1.6);lathe(0,0,12,[[16,0],[14.500,14],[13.500,24],[12.500,34],[11.500,44],[10.500,56]],j=>j%2?'#d6533c':'#fff3dc');cyl(0,0,68,14,3,CM[1]);cyl(0,0,71,9,14,GOLD);cone(0,0,85,14,15,BR[2])},
 wreck:()=>{lean(.25,()=>roll(.2,()=>{const d=(z,w,l)=>[[-l,0,z+4],[-l*.6,-w,z],[l*.6,-w,z+3],[l,0,z+9],[l*.6,w,z+3],[-l*.6,w,z]];loft([d(-14,9,30),d(6,17,44)],WO[2],WO[3]);cyl(0,0,4,3,58,WO[3],2,0,6);beam([-16,0,44],[18,0,52],2,WO[3])}))},
 compass:()=>{cyl(0,0,-1,40,1.5,'#ffe0a0');cyl(0,0,-.5,37,1.5,'#0f5d6a');for(let i=0;i<4;i++)spin(i*Math.PI/2,()=>{tri([0,52,2],[-8,8,2],[0,0,5],'#ffe0a0');tri([0,52,2],[0,0,5],[8,8,2],'#e08a4a')})},
 cave:()=>{loft([ring(0,4,-2,30,20,9),ring(0,5,18,25,17,9),ring(2,6,33,11,8,9)],'#a59a86');arch(-1,-17,0,12,23,'#1c0d18','#7d7464')},
 magic:()=>{for(let i=0;i<8;i++){const p=a=>[15.500*Math.cos(a),0,26+15.500*Math.sin(a)];beam(p(i/8*Math.PI),p((i+1)/8*Math.PI),5,ST[0],6)}for(const x of[-15.500,15.500])cyl(x,0,0,5.500,27,ST[0],5,0,8);arch(0,1,0,11,37,GOLD);arch(0,0,0,5,30,'#fff6d0');for(const[x,z]of[[-25,40],[26,48],[1,56]])ball(x,-3,z,2.6,'#ffffff')},
 bridge:()=>deck(WO),
 quay:()=>{for(let i=0;i<9;i++)box(0,-24+i*7,7,104,6,3,i%2?WO[0]:WO[4]);for(const x of[-48,-16,16,48])for(const y of[-24,30])cyl(x,y,-26,3,36,WO[3],3,0,6);for(const x of[-48,48])cyl(x,-24,8,2.4,34,WO[3],2,0,6);for(const x of[-48,48])ball(x,-24,46,5.5,GOLD);
  box(33,18,10,30,22,20,'#fff3dc');box(33,18,29,36,28,4,'#c8453a');box(33,18,33,24,18,5,'#e2574a');box(26,6,10,9,1.5,13,WO[3]);cyl(-34,14,10,6,11,WO[1],6,0,8);cyl(-24,20,10,5,9,WO[0],5,0,8);cyl(-48,30,8,1.8,64,WO[3],1.8,0,6);box(-38,30,60,20,1.5,12,'#fff3dc');box(-38,29.5,64,20,1.5,4,'#ff8a5c')},
 pier:()=>{for(let i=0;i<17;i++)box(0,-4-i*8,7+(i%2)*.6,30,7,2.500,i%2?WO[0]:WO[4]);for(const y of[-30,-70,-110,-138])for(const x of[-13,13])cyl(x,y,-26,2.4,40,WO[3],2.4,0,6)},
 // under every place: green is done, cream still to do, gold has the gold flag, purple is no level
 pad:plate('#1c7f45','#35c46b'),pad0:plate('#b9b08a','#e9e0bd'),pad3:plate('#c98a12','#ffce4a'),pad2:plate('#5f3f8f','#c4a6f0'),
 // around a level that isn't finished yet, and one dot of a ship lane
 ring:()=>{for(const[q,w]of[[33,4],[41,2.500]]){const n=28,p=(i,r)=>[r*Math.cos(i/n*2*Math.PI),r*Math.sin(i/n*2*Math.PI),0];for(let i=0;i<n;i++)quad(p(i,q),p(i,q+w),p(i+1,q+w),p(i+1,q),GOLD)}},dot:()=>{const p=i=>[5*Math.cos(i/8*2*Math.PI),5*Math.sin(i/8*2*Math.PI),0];for(let i=0;i<8;i++)tri([0,0,0],p(i),p(i+1),'#c9f3ee')},
 pool:()=>{const n=20,p=i=>[Math.cos(i/n*2*Math.PI),Math.sin(i/n*2*Math.PI),0];for(let i=0;i<n;i++)tri([0,0,0],p(i),p(i+1),'#0b3f3c')},won:()=>move(0,0,0,()=>flag(0,0,0),1.9),gold:()=>move(0,0,0,()=>flag(0,0,0,GOLD),1.9)};
const pine=([a,b])=>{cyl(0,0,-3,4,16,'#7a4a22',3.5,0,7);cone(0,0,9,16.500,26,a,10);cone(0,0,23,13,24,b,10);cone(0,0,38,9.500,22,a,10)};
const oak=(a,b)=>{cyl(0,0,-3,6,30,'#7a4a22',4,0,7);ball(-11,2,38,15,a,14,13);ball(11,1,38,15,a,14,13);ball(0,-4,48,16,b,15,14);ball(0,8,40,14,a,13,13)};
const deck=m=>{const h=x=>9-9*(x/33)**2;for(let i=0;i<11;i++){const x=-30+i*6;box(x,0,h(x)-1,5.400,21,3,i%2?m[0]:m[4])}for(const y of[-10.500,10.500]){for(let i=0;i<6;i++){const a=-33+i*11,b=a+11;beam([a,y,h(a)+10],[b,y,h(b)+10],1.700,m[1],5)}for(const x of[-32,-16,0,16,32])cyl(x,y,h(x)-8,1.900,19,m[1],1.9,0,5)}};
// the corners (three for each face) and colours of a model
export const make=id=>{P=[];C=[];M=[];const t=TRICKS[id],a=MIXED[id],b=RIVAL[id];t?signed(...LOOK(t.r,t.t),t.lv,true):a?signed(a[0],'ask',a[1],true):b?signed(b[0],'rival',b[1]):MODELS[id]();return{position:new Float32Array(P),color:new Float32Array(C)}};
