// What moves in the samples. K and T: kit3.js and things3.js of the game. mark(name,f) notes which corners belong to what, for check.mjs
export default (K,T)=>{
const {at,lat,turn,cyl,E,ext,puf,rod,ink,ink2,rep,eye,leg,one,win,door,hs,arch}=K,F={flat:1},NH={nohatch:1},{PI,sin,cos,max,min,abs,hypot,sqrt,atan2,floor}=Math,TAU=2*PI,RAD=PI/180;
const two=f=>{for(const s of[1,-1])f(s)},lim=x=>max(0,min(1,x)),soft=x=>{x=lim(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,n=()=>K.end().p.length/3;
let marks=null;const mark=(name,f)=>{const a=n();f();marks?.push([name,a,n()])},noting=f=>{marks=[];f();const m=marks;marks=null;return m};
const spin=(x,y,px,py,d)=>{const c=cos(d*RAD),s=sin(d*RAD);return[px+(x-px)*c-(y-py)*s,py+(x-px)*s+(y-py)*c]};

// small things get a thin pen line: at their size they would have none
const inked=f=>{const a=n();f();const o=K.end().o;for(let i=a*4+3;i<o.length;i+=4)o[i]=floor(o[i])+max(.13,o[i]%1)};
// --- what stands still: the places of the game without the parts that move
T.duel=()=>cyl(0,0,0,124,3,'c',{nohatch:1,tex:'dot',sz:.58,seg:48,w:1.4});
T.gulls=()=>{};
T.banner=()=>{rod('M0 0 V-118',5,'ink',F);rod('M-28 -112 H28',4,'n',F)};
T.mill=(a='n',b='w')=>{lat('M-24 0 L-16 -78 L16 -78 L24 0Z',b);lat('M-20 -76 C-18 -104 18 -104 20 -76Z',a,{tex:'tile'});door(0,1,23.4,16,26);K.around(4,()=>win(0,-42,20.2,9,14));rod([[0,-84,0],[0,-84,27]],5,'q')};
T.watermill=(a='r',b='w')=>{hs(10,0,-4,58,48,34,a,b,{beam:1,d:30});K.box(36,-62,-14,9,34,9,'r',{tex:'brick',w:1.4});K.box(36,-94,-14,12,4,12,'s',NH);at(0,0,26,()=>T.pond())};

// --- legs with knees: the feet stay where they are while the body moves
const HIP=22,legs=(x,hip,feet,c='s',w=7)=>feet.forEach(([fx,fy,z])=>{const dx=fx-x,dy=fy-hip,d=min(23.9,hypot(dx,dy)),h=sqrt(144-d*d/4),kx=x+dx/2+dy/(d||1)*h,ky=hip+dy/2-dx/(d||1)*h;rod([[x,hip,z],[kx,ky,z],[fx,fy-3,z]],w*.9,c,NH);E(fx+2,fy-2.6,z,5.4,2.8,3.8,c==='s'?'d':'q',{...NH,seg:10,w:1.2})});
const sinkOf=(x,feet)=>min(HIP,...feet.map(([fx,fy])=>sqrt(max(1,23.8**2-(fx-x)**2))-fy));

// --- the fight, in seconds. x: where the body is, f and b: the front and the back foot, h: the hand with the sword, p: where the blade points (up is minus), w: turned towards us (minus) or away, s: the shield (the further in front, the more it is turned to the other one), up: a jump, low: knees bent, lean: forward. What a line doesn't say stays as it was
const A0={x:0,f:6,b:-6,hx:19,hy:-42,p:-64,w:0,sx:-3,sy:-34,up:0,low:0,lean:0},SIDE={sx:-3,sy:-34},GUARD={hx:19,hy:-42,p:-64,w:0,low:0,lean:0,up:0,...SIDE};
// the shield comes to the front only when the sword is out of its way, and goes back first
const AWAY={hx:2,hy:-60,p:-108,w:0};
const A=[[0,{}],[.7,{x:4,f:11,lean:2,p:-60}],[1.4,{x:1,b:-7,f:7,lean:0,p:-66}],
 [1.9,{x:-3,hx:7,hy:-60,p:-128,lean:-8}],[2.05,{}],[2.3,{x:8,f:19,hx:20,hy:-55,p:2,lean:10,low:2}],[2.6,{hx:19,p:-3}],     // a cut from above: sword on sword
 [2.95,{x:1,f:9,...AWAY,lean:0}],[3.3,{x:-3,sx:17,sy:-31,lean:-4}],[3.5,{x:-6,b:-15,lean:-8}],[3.8,{x:-5,lean:-2,f:3}],[4.1,{x:-6,...SIDE}],      // takes the low cut on the shield
 [4.35,{...GUARD,x:-7}],[4.65,{x:-20,f:-10,b:-31,lean:-12,hx:14,hy:-48,p:-88}],[5,{}],                                        // jumps back from the thrust
 [5.35,{x:-6,f:4,b:-19,hx:15,hy:-64,p:-8,w:-110,lean:0}],[5.5,{}],[5.72,{x:6,f:17,b:-8,hx:20,w:0,lean:6}],[5.88,{hx:16,w:60,lean:3}],[6.1,{...AWAY,lean:0}],   // a wide swing over the head
 [6.4,{x:3,f:13,lean:-2,sx:17,sy:-36}],[6.55,{x:-6,f:13,lean:-16}],[6.9,{x:-17,f:-3,lean:-12,...SIDE}],[7.2,{x:-24,b:-35,f:-14,lean:-4}],   // pushed away
 [7.7,{x:-26,lean:6,low:5,hx:10,hy:-54,p:-100}],[7.95,{x:-14,up:15,low:0,f:-3,b:-24,hx:8,hy:-62,p:-125,lean:-6}],[8.2,{x:4,up:0,f:16,b:-11,hx:21,hy:-54,p:2,lean:14,low:4}],[8.5,{p:-5,hy:-55}],   // jumps and cuts
 [9,{x:-2,f:5,b:-13,...GUARD}],[9.4,{x:5,f:14,b:-8,hx:22,hy:-46,p:-50,lean:6}],[9.75,{x:8,lean:10}],[10.1,{x:2,lean:3}],[10.4,{x:7,lean:9}],                              // blade on blade, pushing
 [10.7,{x:-8,f:2,b:-18,...GUARD,lean:-5}],[11.1,{x:-2,f:5,b:-7,hx:13,hy:-38,p:-90,lean:0}],[11.6,{hy:-41}],[12,{...A0}]];
const B=[[0,{}],[.7,{x:-3,b:-10,p:-68}],[1.4,{x:0,b:-6,p:-62}],
 [2.05,{}],[2.3,{x:-3,b:-14,hx:17,hy:-38,p:-76,lean:-5}],[2.6,{x:-1,hx:18,p:-73,lean:0}],
 [3.1,{x:-2,hx:4,hy:-46,p:-160,lean:-4}],[3.35,{x:9,f:20,b:-8,hx:20,hy:-36,p:14,lean:10,low:2}],[3.5,{x:8,hx:18}],
 [3.9,{x:2,f:10,...GUARD}],[4.35,{x:-2,hx:6,hy:-44,p:0,lean:-4}],[4.6,{x:14,f:27,b:-6,hx:23,hy:-46,p:-2,lean:12,low:3}],[4.9,{}],
 [5.3,{x:0,f:8,b:-10,...GUARD,hx:16,hy:-36,p:-60}],[5.55,{x:-4,low:9,lean:34,hx:14,hy:-20,p:-12,sx:2,sy:-22}],[5.9,{}],
 [6.1,{x:2,f:15,low:4,lean:6,...AWAY,...SIDE}],[6.3,{x:9,low:2,lean:6,sx:18,sy:-36}],[6.42,{x:15,f:28,b:3,low:0,lean:12,sx:21,sy:-37}],[6.6,{x:17}],
 [7,{x:8,f:16,b:-2,...SIDE,lean:2}],[7.3,{x:4,f:12,b:-6}],[7.7,{x:2,f:8,b:-7,lean:0}],[8,{x:0,sx:17,sy:-44}],[8.2,{x:-3,b:-14,low:6,lean:-6,sy:-49}],[8.45,{low:8,sy:-47}],[8.6,{sy:-34,lean:-3}],[8.85,{...SIDE,low:3,lean:0}],
 [9,{x:1,b:-7,...GUARD}],[9.4,{x:5,f:14,hx:22,hy:-46,p:-50,lean:6}],[9.75,{x:2,lean:3}],[10.1,{x:8,lean:10}],[10.4,{x:3,lean:4}],
 [10.7,{x:-8,f:2,b:-18,...GUARD,lean:-5}],[11.1,{x:-2,f:5,b:-7,hx:13,hy:-38,p:-90,lean:0}],[11.6,{hy:-41}],[12,{...A0}]];
for(const l of[A,B]){let was=A0;for(const k of l)was=k[1]={...was,...k[1]}}
const LONG=12,pose=(l,s)=>{const i=max(1,l.findIndex(k=>k[0]>s)),[t0,a]=l[i-1],[t1,b]=l[i],t=(s-t0)/(t1-t0),e=soft(t),o={};for(const k in A0)o[k]=mix(a[k],b[k],e);const lift=(p,q)=>abs(p-q)>2&&!a.up&&!b.up?min(5,abs(p-q)*.4)*sin(PI*t):0;o.lf=lift(a.f,b.f);o.lb=lift(a.b,b.b);o.sz=22-14*soft((o.sx-4)/11);o.t=-10+70*soft((o.sx+3)/18);return o};
// lane: how far in front the blade is. The two swords never share one, so they slide along each other and can't cut through
const knight=(who,c,d,s,lane)=>{const q=pose(who==='A'?A:B,s),feet=[[q.f,-q.up-q.lf,4],[q.b,-q.up-q.lb,-4]],hip=-sinkOf(q.x,[[q.f,q.up],[q.b,q.up]].map(([x])=>[x,0]))-q.up+q.low+.4*sin(s*TAU/1.5),X=q.x,tip=(x,y)=>spin(X+x,y+hip+HIP,X,hip,q.lean),dy=hip+HIP;
 const[ax,ay]=tip(3,-44),hx=X+q.hx,hy=q.hy+dy-q.low*.5,sx=X+q.sx,sy=q.sy+dy-q.low*.5;
 mark(who+' body',()=>{legs(X,hip,feet);at(X,hip,0,{rz:q.lean},()=>at(0,HIP,0,()=>{
  one({nohatch:1,round:1},()=>turn([[11,-15],[12,-43],[9,-49],[0,-50]],c,{sz:.85,c2:d}));turn([[11.9,-25],[11.9,-28.5]],'q',{...F,sz:.87,open:1,w:1});at(0,0,0,{ry:0},()=>E(0,-26.8,10.3,2.6,2.3,1,'y',{...F,seg:8,w:1}));
  two(s=>E(1,-45,s*9.5,5,4.4,4.2,'s',{...NH,seg:10,w:1.3}));
  lat('M-9.5 -48 C-10.5 -69 10.5 -69 9.5 -48Z','s');two(s=>{ink2([[9.6,-57,0],[7.5,-57,s*6],[2,-57,s*9.4]],1.8);ink2([[9.3,-52,s*2],[8.6,-52,s*4.5]],1)});
  // the feathers trail behind
  at(0,-65,0,{rz:5*sin(s*TAU/1.5+1)-q.lean*.4},()=>puf('M0 0 C-16 -11 -20 3 -15 11 C-12 3 -8 2 0 3Z',c,2.6,F))}))});
 mark(who+' arm',()=>{rod([[ax,ay,9],[(ax+hx)/2-1,(ay+hy)/2+(hy<-50?-1:3),11.5],[hx,hy,lane]],5.6,'s',NH);E(hx,hy,lane,3.1,3.1,3.1,'skin',{...NH,seg:8,w:1.2})});
 mark(who+' sword',()=>at(hx,hy,lane,{ry:q.w,rz:q.p},()=>{ext('M3.5 -2.8 L32 -2 L37 0 L32 2 L3.5 2.8Z','e',1.8,F);rod([[3.5,-7,0],[3.5,7,0]],2.6,'y',F);E(-5,0,0,2.2,2.2,2.2,'y',{...F,seg:8,w:1})}));
 rod([[ax,ay,-9],[(ax+sx)/2+4,(ay+sy)/2+3,q.sz*.3-2],[sx-1,sy,q.sz-3]],5.2,'s',NH);
 mark(who+' shield',()=>at(sx,sy,q.sz,{ry:q.t},()=>{ext('M-9 -12 Q0 -9 9 -12 C10 2 6 9 0 13 C-6 9 -10 2 -9 -12Z',d,2.6,NH);ext('M-2 -10 L2 -10 L1.6 10.5 L0 12 L-1.6 10.5Z',c,1,{z:1.9,n:1,...F})}))};
// sand that is kicked up: as sand-coloured as the ground, low and wide, without a pen line, and a few grains that fly further
const dust=(x,k)=>{const o=soft(k*5)*(1-k)**.7;K.blob(Array.from({length:9},(_,i)=>{const a=i*2.4,d=(4+i*1.3)*(.5+k);return[x+d*1.5*cos(a),-2.5-(2+i%3*2)*sqrt(k)*o*1.6,9+d*.6*sin(a),(3.2+i%3)*o+.1,(1.8+i%2*.9)*o+.1,(2.6+i%2)*o+.1]}),'c',{...NH,n:1,soft:0});
 rep(7,i=>{const a=i*2.4+.5,d=6+k*(12+i%3*5);E(x+d*cos(a),-3-(9+i%3*4)*sin(k*PI),9+d*.4*sin(a),.9,.9,.9,'#b0905a',{...F,n:1,soft:0,seg:6})})};
// when steel meets steel, and where: seconds, x, height, sparks or dust
const HITS=[[2.3,18,-53],[3.35,-26,-27],[6.4,-9,-36,1],[8.2,22,-50],[9.4,0,-62],[10.1,0,-62]],DUST=[[4.65,-64],[7.1,-70],[8.2,-32],[10.7,-52],[10.7,52]];
const duel=(c1,c2)=>s=>{const at2=(x,k,f)=>at(x,-3,0,{s:k},f);at2(-40,1.05,()=>knight('A',c1,'w',s,13));at2(40,-1.05,()=>knight('B',c2,'y',s,16.6));
 for(const[t,x,y,soft]of HITS){const k=(s-t)/.25;if(k>=0&&k<1)rep(soft?5:9,i=>{const a=i*TAU/(soft?5:9)+.3,p=r=>[x+r*cos(a),y-3+r*sin(a),27];rod([p(4+k*9),p(9+k*13)],3-1.5*k,i%2?'o':'y',{...F,n:1,soft:0})})}
 for(const[t,x]of DUST){const k=(s-t)/.5;if(k>=0&&k<1)dust(x,k)}
 // the squires hop when a hit lands
 const joy=HITS.reduce((m,[t])=>max(m,s>t&&s<t+.9?abs(sin((s-t)/.45*PI))*(1-(s-t)/.9):0),0);mark('squire',()=>at(-96,-3-joy*9,-34,{s:.72,ry:38},()=>cheer(c1,joy,s)));mark('squire',()=>at(96,-3-joy*9,-34,{s:.72,ry:-38},()=>cheer(c2,joy,s+.4)))};
const cheer=(c,joy,s)=>{T.folk(c,'n');two(k=>{const a=(joy>.05?-60-18*sin(s*16):38)*RAD;rod([[k*9,-32,2],[k*(9+12*cos(a)),-32+12*sin(a),5]],5,c,NH);E(k*(9+14*cos(a)),-32+14*sin(a),5.5,2.8,2.8,2.8,'skin',{...NH,seg:8,w:1.2})})};
const banner=(c,e)=>s=>mark('banner',()=>at(0,-111,3.2,{rx:5.5+4.5*sin(s*TAU/4),ry:1.5*sin(s*TAU/6)},()=>at(0,111,0,()=>{ext('M-25 -110 L25 -110 L25 -46 L12 -56 L0 -42 L-12 -56 L-25 -46Z',c,2,{z:1.2});at(0,-64,3.7,{s:.42,sz:.15},()=>T.crown(e,'r',{}))})));

// --- gulls with wings that beat (up: degrees) and a body that lies level
const gull=up=>{puf('M-34 0 C-28 -11 10 -11 26 0 C10 11 -28 11 -34 0Z','w',9,{step:3});two(s=>at(0,0,3,{rx:s*up},()=>{ext(s>0?'M-14 2 C-14 18 0 38 26 46 C15 30 9 14 9 2Z':'M-14 -2 C-14 -18 0 -38 26 -46 C15 -30 9 -14 9 -2Z','w',3.4);ext(s>0?'M10 33 C14 39 20 43 26 46 C22 40 17 32 14 25Z':'M10 -33 C14 -39 20 -43 26 -46 C22 -40 17 -32 14 -25Z','d',4.2,F)}));ext('M14 -5 L42 -9 L45 0 L42 9 L14 5Z','w',3.4,NH);at(-32,0,2,{rz:-90},()=>turn([[4,0],[0,-14]],'y',{nohatch:1,seg:10}));two(s=>eye(-25,s*2.6-.5,5.6,1.8))};
const flock=[[112,92,138,0,.44,18],[100,84,148,.36,.4,16],[118,98,104,.7,.38,20]];
// the fourth one sits on the dome, takes off, flies a round and lands again
const SEAT=[0,-196,-10.4],round=t=>{const a=t*TAU,r=sin(t*PI)**.8;return[104*r*sin(a),SEAT[1]-4-16*sin(t*PI),SEAT[2]+70*r*(1-cos(a))*.9]};
const gulls=s=>{const u=s/12;for(const[rx,rz,h,off,z,beats]of flock){const t=(u+off)%1,a=t*TAU,f=min(1,max(0,sin(t*TAU*2+off*9)*3+1.2)),w=sin(t*beats*TAU),dir=atan2(rz*cos(a),rx*sin(a))/RAD;mark('gull',()=>at(rx*cos(a),-h-6*sin(a*2),rz*sin(a),{ry:dir,rx:62,s:z},()=>inked(()=>gull(-14+f*(4-34*w)))))}
 if(s<4.5||s>=11.6){const look=s>1&&s<2.2?180:0,peck=s>3&&s<3.8?14*abs(sin((s-3)/.8*TAU)):0;mark('sitting gull',()=>at(SEAT[0],SEAT[1],SEAT[2],{s:.42,ry:look,rz:-peck},()=>T.gull('w')))}
 else{const t=(s-4.5)/7.1,p=round(t),q=round(min(.999,t+.01)),o=round(max(.001,t-.01)),near=1-soft(min(t,1-t)*9);mark('gull',()=>at(...p,{ry:atan2(q[2]-o[2],-(q[0]-o[0]))/RAD,rx:62+24*near,s:.42},()=>gull(-10-(26+14*near)*sin(s*(near>.3?3:1.75)*TAU))))}};

// --- what turns in the wind and in the water
const sails=s=>mark('sails',()=>at(0,-84,31,{rz:22+s/4*90},()=>{rep(4,i=>at(0,0,0,{rz:i*90},()=>{rod('M0 0 V-62',3,'q',{n:1,flat:1});ext('M1 -62 h14 v44 h-14Z','w',1,{...NH,w:1.3});K.fb(()=>ink('M1 -51 h14 M1 -40 h14 M1 -29 h14 M8 -62 v44',.9,.8))}));E(0,0,3,4,4,3,'y',F)}));
const wheel=s=>mark('wheel',()=>at(-34,-22,22,{rz:-s/4*90},()=>{one(NH,()=>at(0,0,0,{rx:90},()=>turn([[26,-5],[26,5]],'n')));for(const z of[5.5,-5.5])E(0,0,z,19,19,1,'a',NH);for(const z of[7,-7])rep(8,i=>{const t=i*PI/4;rod([[0,0,z],[29*cos(t),29*sin(t),z]],2.6,'q',{n:1,flat:1})});rep(8,i=>{const t=i*PI/4;rod([[28*cos(t),28*sin(t),-8],[28*cos(t),28*sin(t),8]],3,'q')})}));
const splash=s=>rep(5,i=>{const k=(s*1.5+i/5)%1;E(-50-k*12+i*3,-3-9*sin(k*PI),28+i*3-6,1.3,1.6,1.3,'a',{...F,w:.7,seg:6})});
const duck=(x,z,rx,rz,off)=>s=>{const a=(s/16+off)*TAU;mark('duck',()=>at(x+rx*cos(a),-2.5-.5*sin(s*TAU),z+rz*sin(a),{s:.3,ry:atan2(rz*cos(a),rx*sin(a))/RAD,rz:3*sin(s*TAU)},()=>inked(()=>T.duck('w'))))};

// --- people on foot. way: the spots, with the corners made round; they walk it from a to b. Feet and way fit together, so nobody slides
const WAY=q=>{const l=K.curve(q.map(([x,z])=>[x,0,z]),10),d=[0];for(let i=1;i<l.length;i++)d.push(d[i-1]+hypot(l[i][0]-l[i-1][0],l[i][2]-l[i-1][2]));return{len:d.at(-1),at:v=>{v=max(0,min(d.at(-1)-.001,v));const i=max(1,d.findIndex(x=>x>v)),t=(v-d[i-1])/(d[i]-d[i-1]);return[mix(l[i-1][0],l[i][0],t),mix(l[i-1][2],l[i][2],t)]}}};
const walker=(who,way,s,size,plan)=>{let d=0,turnTo=null,go=0,seen=false,act='';for(const[t0,t1,from,to,o={}]of plan)if(s>=t0&&s<t1){seen=true;const k=(s-t0)/(t1-t0);d=mix(from,to,k)*way.len;go=from===to?0:Math.sign(to-from);act=o.act||'';turnTo=o.face;}
 if(!seen)return;const p=way.at(d),a=way.at(d-3),b=way.at(d+3),dir=turnTo??(atan2(-(b[1]-a[1])*go,(b[0]-a[0])*go)/RAD),ph=d/(21*size)*PI;mark(who.name,()=>at(p[0],0,p[1],{s:size,ry:dir},()=>inked(()=>who.draw(go?ph:null,act,s))))};
const body=(ph,c,d,skirt)=>{const a=ph===null?0:sin(ph),feet=ph===null?[[1,0,4],[-1,0,-4]]:[[10*a,-max(0,cos(ph))*4,4],[-10*a,-max(0,-cos(ph))*4,-4]],hip=-sinkOf(0,feet.map(f=>[f[0],0]));legs(0,hip,feet,skirt?'q':c==='n'?'q':'n',6.5);return[a,hip+HIP]};
const armTo=(x,y,z,c)=>{const k=z<0?-1:1;rod([[2,-44,8*k],[x*.5,(y-44)/2+2,(z+10*k)/2+k],[x,y,z]],5.6,c,NH);E(x,y,z,3.1,3.1,3.1,'skin',{...NH,seg:8,w:1.2})};
const head=()=>{E(0,-57,0,9,9.5,9,'skin',NH);E(9,-55.5,0,2.2,2,2,'skin',{n:1,seg:8});two(s=>eye(5.6,-58,s*6.8,1.5))};
const bucket=(x,y,z,full)=>{ink2([[x,y,z],[x-5,y+8,z]],1.3);ink2([[x,y,z],[x+5,y+8,z]],1.3);turn([[4.6,y+18],[6.2,y+8]],'n',{cx:x,z,nohatch:1,seg:12,tex:'plank'});if(full)E(x,y+8,z,5.4,.8,5.4,'a',{...F,seg:12})};
const maid={name:'maid',draw:(ph,act,s)=>{const[a,dy]=body(ph,'b','w',1);at(0,dy,0,()=>{one({nohatch:1,round:1},()=>turn([[15,-5],[12,-24],[9,-34],[9,-46],[0,-49]],'b',{sz:.9}));ext('M0 -33 L9.5 -33 L14 -9 L6 -8Z','w',13,{...NH,w:1.2});head();E(-3.5,-59,0,9.2,10.5,9.8,'o',NH);E(-12,-60,0,5,5,5,'o',{...NH,seg:10});
 const pull=act==='draw'?sin(s*TAU*.9):0;if(act==='draw'){armTo(17,-42+pull*7,5,'b');armTo(17,-38-pull*7,-5,'b')}else{armTo(4-a*6,-25,14,'b');bucket(4-a*6,-25,16,act==='full');armTo(act==='wave'?8:5+a*7,act==='wave'?-64+3*sin(s*TAU*2):-26,-15,'b')}})}};
const watch={name:'guard',draw:(ph,act,s)=>{const[a,dy]=body(ph,'r','w');at(0,dy,0,()=>{one({nohatch:1,round:1},()=>turn([[12,-13],[12,-43],[9,-49],[0,-50]],'r',{sz:.85,c2:'y'}));turn([[11.9,-26],[11.9,-29]],'q',{...F,sz:.87,open:1,w:1});head();lat('M-9.8 -57 C-10 -71 10 -71 9.8 -57Z','s');turn([[14,-58],[13,-60.5],[9,-61]],'s',{nohatch:1,seg:16});
 // the spear is short enough for the door
 const hx=10+a*2;rod([[hx,act?0:-4,14],[hx,-64,14]],2.8,'n',F);ext(`M${hx-3.4} -63 L${hx} -74 L${hx+3.4} -63Z`,'e',2,{z:14,...F});armTo(hx,-36,14,'r');armTo(act==='wave'?9:act==='look'?10:5-a*7,act==='wave'?-68+4*sin(s*TAU*2):act==='look'?-62:-26,act==='look'?-7:-14,'r')})}};
// a door that opens: a dark doorway before the painted door, and the leaf on its hinge
const leaf=(x,y,z,ry,w,h,o,c='n')=>at(x,0,z,{ry},()=>{if(o<.02)return;arch(0,y,1.3,w,h,'k');at(-w/2,0,2.2,{ry:-100*o},()=>at(w/2,0,0,()=>door(0,y,0,w,h,c)))}),open=(s,...l)=>max(0,...l.map(([a,b])=>soft((s-a)/.5)*(1-soft((s-b)/.5))));
const HOUSE=[-76.3,-38.3],TOWER=[10,-39.2],toWell=WAY([[-70.5,-48.5],HOUSE,[-76,-32],[-64,-14],[-36,18],[0,38],[20.5,41]]),toLook=WAY([[10,-50],TOWER,[9,-27],[0,-12],[-10,-1]]);
const SIZE=.3,street=s=>{leaf(HOUSE[0],1,HOUSE[1],-30,12,22.5,open(s,[.2,2.1],[16.3,18.4]));leaf(TOWER[0],1,TOWER[1],0,15,24,open(s,[3.2,5],[12.2,14]));
 walker(maid,toWell,s,SIZE,[[.7,6.7,0,1],[6.7,7.4,1,1,{face:0,act:''}],[7.4,10.2,1,1,{face:0,act:'draw'}],[10.2,11,1,1,{face:150,act:'wave'}],[11,18.1,1,0,{act:'full'}]]);
 walker(watch,toLook,s,SIZE,[[3.7,7.2,0,1],[7.2,8.6,1,1,{face:-150,act:'look'}],[8.6,9.8,1,1,{face:-70,act:'look'}],[9.8,11,1,1,{face:-40,act:'wave'}],[11,13.9,1,0]]);
 // the bucket of the well comes up while she pulls
 const up=s>7.4&&s<10.2?(s-7.4)/2.8:0;if(up)at(46,0,40.2,{s:.6},()=>{const y=-52+22*(1-up);rod([[0,-54,2],[0,y,2]],1.6,'c',F);bucket(0,y,2,1)});
 // doves pick crumbs, and hop
 for(const[x,z,r,o]of[[-70,34,30,0],[-84,26,160,.9],[-58,42,200,2.1]]){const k=(s+o)%4,d=k<2?34*abs(sin(k*PI)):0,h=k>3&&k<3.4?sin((k-3)/.4*PI)*3:0;mark('dove',()=>at(x,-h,z,{s:.2,ry:r,rz:-d},()=>inked(()=>T.dove(o?'w':'s'))))}};
// one plume: lumps that run into each other, leave the chimney narrow, swell, lean with the wind and get thin at the end
const smoke=(x,y,z)=>s=>{const N=22;K.blob(Array.from({length:N},(_,i)=>{const k=(i/N+s/8)%1,r=(2+6.5*k**.8)*(1-soft((k-.5)*2))*(1+.22*sin(i*2.4))+.1;return[x+30*k**1.7+(1+5*k)*sin(k*7-s*TAU/4)*.6,y-50*k**.85,z+2*k*sin(i*1.7),r*1.1,r*.9,r]}).filter(l=>l[5]>.9),'e',{...NH,w:.9})};

return{noting,LONG,SHOW:[
 {name:'The fighters',text:'Knights at Camlann Field trade cuts, blocks, a duck, a shield push and a leap. They end with a salute and begin again. The squires cheer every hit.',line:'^l,140,60 sword@86,172*1~-20 sword@214,172*1~20 banner@150,172*1#r.y/crown duel@150,246*.95#r.d/swords',move:[[3,.95,duel('r','d')],[2,1,banner('r','y')]],sec:LONG,cy:22,zoom:1.3},
 {name:'Coming and going',text:'The Old Watchtower: a maid leaves the house to fetch water. The guard steps out of the tower, looks around, waves to her, and both go back inside.',line:'^c,140 tower@160,210*1.1#r.c/dome house@86,214*.8#r.w fruit@236#g.y well@196,240*.6',move:[[-1,1,street]],sec:20,cy:50,zoom:1.12},
 {name:'The birds',text:'Gulls circle the Cliff Palace. One sits on the dome, looks around, flies a round and lands again.',line:'^c cliff@150*1.35#c palace@150,135*.85#o.w gulls@60,70 palm@255,222',move:[[-2,1,gulls]],sec:12,cy:96,zoom:.92},
 {name:'The mills',text:'The Two Mills: sails in the wind, the wheel in the water, smoke from the house and ducks on the pond.',line:'^c mill@98*1.05#b.w/turn watermill@214*.95 barrel@34,230*.6',move:[[0,1.05,sails],[1,.95,s=>{wheel(s);splash(s)}],[1,.95,smoke(36,-98,-14)],[1,.95,duck(-20,53,11,5,0)],[1,.95,duck(-20,53,11,5,.5)]],sec:16,cy:52,zoom:.97}]}};
