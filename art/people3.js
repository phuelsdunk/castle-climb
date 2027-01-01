// The people of the game as solids: you and everybody you meet. One body: the favourite opening gives the clothes, each of the five ratings one piece of gear. Words and measures as in kit3.js: feet at 0,0, y up is minus, z to the viewer, about 165 high with a hat
import * as K from './kit3.js';
import {PIECE} from './draw.js';
import {SKIN,HAIR,TINT} from '../people.js';
const {at,box,turn,E,ext,rod,one,rep,quad3}=K,{sin,cos,sqrt,max,min,PI}=Math,N={nohatch:1},F={flat:1,nohatch:1},S=s=>s<0?-1:1;
// the metals, and from which rating on
export const METALS=[['bronze','#a9713c',0],['silver','#b4bcbd',1000],['gold','#d9a833',1400],['diamond','#86d3de',1800]],RANKS=[['pawn',0],['knight',900],['bishop',1200],['rook',1500],['queen',1800],['king',2100]];
// --- shapes of their own
const smooth=(l,n=5)=>K.curve(l.map(([r,y])=>[r,y,0]),n).map(p=>[max(0,p[0]),p[1]]);
const radius=(l,y)=>{for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i];if((a[1]-y)*(b[1]-y)<=0&&a[1]!==b[1])return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])}return l.at(-1)[0]};
// a turned sheet that stays open in front: capes, hoods, veils. gap: how many degrees are open, one number or one for each ring. wave: folds at the lower end
const shell=(f,c,{gap=90,sz=1,z=0,n=22,wave=0,...o}={})=>one({soft:1,...o},()=>{const P=(j,i)=>{const g=(Array.isArray(gap)?gap[j]:gap)*PI/360,a=g+(2*PI-2*g)*i/n,r=f[j][0]*(1+wave*(1-j/(f.length-1))**2*cos(i*PI));return[r*sin(a),f[j][1],z+r*cos(a)*sz]};rep(f.length-1,j=>rep(n,i=>quad3(P(j,i),P(j,i+1),P(j+1,i+1),P(j+1,i),c,[0,(f[j][1]+f[j+1][1])/2,z])))});
// the body as it is now: cloth and lines lie on it
let body,deep;const out=(x,y,d=.7)=>deep*sqrt(max(0,radius(body,y)**2-x*x))+d;
const line=(d,w,c='ink')=>{for(const l of K.path(d,4)){const q=[];l.forEach((p,i)=>{if(!i)return q.push(p);const a=l[i-1],n=Math.ceil(Math.hypot(p[0]-a[0],p[1]-a[1])/5);rep(n,k=>q.push([a[0]+(p[0]-a[0])*(k+1)/n,a[1]+(p[1]-a[1])*(k+1)/n]))});rod(q.map(([x,y])=>[x,y,out(x,y,.9)]),w,c,{n:1,flat:1,soft:0})}};
// a patch of cloth on the body, from a drawn outline that has one piece at every height
const cloth=(d,c,o={})=>{const q=K.path(d,4)[0],ys=q.map(p=>p[1]),a=min(...ys),b=max(...ys),n=Math.ceil((b-a)/3),m=8,row=y=>{const x=[];q.forEach((p,i)=>{const e=q[(i+1)%q.length];if((p[1]-y)*(e[1]-y)<=0&&p[1]!==e[1])x.push(p[0]+(e[0]-p[0])*(y-p[1])/(e[1]-p[1]))});return[min(...x),max(...x)]},rows=Array.from({length:n+1},(_,i)=>{const y=a+.02+(b-a-.04)*i/n,[l,r]=row(y);return Array.from({length:m+1},(_,j)=>{const x=l+(r-l)*j/m;return[x,y,out(x,y,o.d??.8)]})});
 one({soft:1,nohatch:1,...o},()=>rep(n,i=>rep(m,j=>quad3(rows[i][j],rows[i][j+1],rows[i+1][j+1],rows[i+1][j],c,[0,rows[i][j][1],-20]))))};
const stud=(x,y,r=2.1,c='y')=>E(x,y,out(x,y,.4),r,r,r*.7,c,{nohatch:1,seg:10});
const ringAt=(y,r,w,c,sz=.95,z=0,o=N)=>turn([[r,y+w/2],[r+w*.45,y+w*.25],[r+w*.45,y-w*.25],[r,y-w/2]],c,{sz,z,open:1,...o});
const feather=(x,y,z,c,s=1,rz=0,ry=0)=>at(x,y,z,{s,rz,ry},()=>{K.puf('M0 0 C-4 -16 6 -34 26 -38 C30 -22 18 -6 0 0Z',c,2.2,N);rod([[0,0,2.2],[8,-18,2.6],[22,-35,1.5]],1,'ink',{n:1,flat:1,soft:0})});
const fur=(c,lo=-82,r=23)=>turn(smooth([[9,-102],[18,-100],[r,-92],[r-1,lo-2],[r-6,lo]]),c,{sz:.78,tex:'fur',nohatch:1,open:1});
const dome=(c,{r=20.5,y=-131,top=-153,o={}}={})=>turn(smooth([[r,y],[r+.3,y-7],[r*.86,top+7],[r*.45,top+1],[0,top]]),c,{sz:.96,z:-1,...o});
const brim=(r,y,c,up=2,z=0)=>turn([[17,y+1],[r*.7,y+1.5],[r,y-up],[r,y-up-2],[r*.7,y-1.5],[17,y-2]],c,{sz:.92,z,open:1,nohatch:1});
const hood=(c,o={})=>{shell([[25,-101],[25,-112],[23,-125],[22.5,-137]],c,{gap:[70,92,98,86],sz:.96,z:-1.5,...o});shell(smooth([[22.5,-137],[21,-148],[14,-157],[0,-161]]),c,{gap:[86,70,52,40,30,20,14,8,4,2,0,0,0,0,0,0],sz:.96,z:-1.5,...o});turn([[24,-103],[24,-96],[16,-98]],c,{sz:.8,open:1,...o})};
const studs=()=>rep(4,i=>stud(0,-90+i*9));
/* The costumes. o: the opening, k: who it is, c: the main colour, t: cuffs and hem, e: the cape and the other half of the shield, form: tunic, kilt, robe or gown, legs: their colour, d: what lies on the body, hat: w for a woman */
export const WEAR={
 sicilian:{c:'w',t:'r',e:'b',form:'tunic',legs:'n',sash:1,d(){for(const y of[-92,-84,-76,-68])ringAt(y,radius(body,y)+.2,3.6,'b',deep,0,{n:1});turn([[16.5,-54],[17.5,-58],[16.5,-65]],'r',{sz:.72,open:1,nohatch:1});cloth('M8 -58 L15 -58 L20 -38 L11 -36Z','r',{d:1.6})},
  hat(){dome('r');rep(7,i=>{const a=(i-3)*.42,y=i%2?-146:-138,r=i%2?17.8:20.8;E(r*sin(a),y,r*cos(a)*.96-.7,1.7,1.7,1,'w',{n:1,flat:1,soft:0,seg:8})});at(17,-133,-12,()=>{E(0,0,0,5,4.5,4.5,'r',N);ext('M0 -2 L15 3 L10 7 L14 15 L2 5Z','r',2.5,N)});at(-20,-112,1,()=>turn([[2.5,2],[3.5,0],[2.5,-2]],'y',{open:1,nohatch:1,sz:.5,seg:12}))}},
 french:{c:'b',t:'w',e:'r',form:'tunic',legs:'d',d(){for(const s of[0,180])at(0,0,0,{ry:s},()=>cloth('M-11 -96 L11 -96 L13 -39 L-13 -39Z','#6f93b8'));line('M0 -93 V-68 M-9 -82 H9',4,'w')},collar(){turn([[8,-103],[20,-98],[22,-91],[19,-90],[10,-99]],'w',{sz:.72,open:1,nohatch:1})},
  hat(){brim(39,-137,'q',3);dome('q',{y:-137,top:-160});ringAt(-140,20.3,4,'y');feather(14,-142,-6,'w',1.2,22,20)}},
 caro:{c:'#77806a',t:'#e9e1cf',e:'d',form:'tunic',legs:'q',d(){line('M0 -94 V-64',1.4);studs()},collar(){fur('#e9e1cf',-84,22)},
  hat(){brim(29,-136,'v',4);turn(smooth([[18.5,-136],[18,-150],[15,-160],[9,-163],[0,-158]]),'v',{sz:.9});ringAt(-140,18.4,3.5,'y');at(-12,-143,14.5,{ry:-35},()=>{E(0,0,0,5,5,2,'w',N);E(0,0,2,1.8,1.8,1,'y',{n:1,flat:1,soft:0})});feather(15,-141,2,'n',.65,-16,0)}},
 spanish:{c:'#5a3038',t:'y',e:'k',form:'tunic',legs:'k',d(){line('M-9 -92 L-8 -65 M9 -92 L8 -65 M0 -92 V-65',1.8,'y')},collar(){one({round:1,nohatch:1},()=>rep(14,i=>{const a=i/14*2*PI;E(19*sin(a),-100+(i%2?1:-1),15.5*cos(a),5.5,4.6,5.5,'w',{seg:8})}));turn([[8,-98],[18,-100],[8,-104]],'w',{sz:.8,nohatch:1})},
  hat(){turn(smooth([[20,-133],[21,-138],[24,-150],[22,-158],[12,-162],[0,-162]]),'#5a3038',{sz:.95});ringAt(-136,20.3,4.5,'y');feather(-15,-143,8,'r',.95,-34,-20)}},
 italian:{c:'g',t:'r',e:'r',form:'tunic',legs:'r',half:'w',d(){line('M-6 -91 L6 -85 M6 -91 L-6 -85 M-6 -81 L6 -75 M6 -81 L-6 -75',1.3)},
  hat(){ringAt(-134,20,5,'y');turn(smooth([[20,-136],[29,-140],[32,-149],[26,-158],[12,-162],[0,-162]]),'r',{sz:.92,cx:3,z:-3})}},
 scotch:{c:'w',t:'r',e:'g',form:'kilt',legs:'skin',d(){for(const s of[0,180])at(0,0,0,{ry:s},()=>cloth(s?'M-18 -94 L-8 -97 L15 -66 L6 -62Z':'M8 -97 L18 -94 L-6 -62 L-15 -66Z','r',{d:1.2}));line('M11 -92 L-11 -65',1,'y')},
  hat(){turn([[19,-130],[20.8,-131],[20.8,-140],[19,-141]],'w',{sz:.96,nohatch:1});K.around(14,()=>box(0,-132,20.4,4.4,7,1,'r',{n:1,flat:1,soft:0}));turn(smooth([[19,-140],[31,-146],[31,-151],[20,-157],[0,-159]]),'b',{sz:.95,cx:2});E(2,-161,0,6,5.5,6,'r',N)}},
 russian:{c:'m',t:'#8d7358',e:'m',form:'robe',legs:'q',d(){line('M0 -94 V-10',1.5);for(const y of[-84,-76,-68])line(`M-9 ${y} H9`,3,'y')},collar(){fur('#8d7358',-88,21)},
  hat(){turn(smooth([[14,-148],[15,-158],[9,-165],[0,-166]]),'r',{nohatch:1});turn(smooth([[20,-129],[25,-133],[26,-144],[24,-152],[14,-155],[0,-155]]),'#8d7358',{sz:.96,tex:'fur'})}},
 vienna:{c:'t',t:'y',e:'p',form:'tunic',legs:'w',bald:1,d(){cloth('M-7 -97 L7 -97 L6 -64 L-6 -64Z','w');for(const s of[-10,10])rep(3,i=>stud(s,-88+i*9,1.8))},collar(){at(0,-97,12,()=>{K.puf('M-4 -4 L4 -4 L8 12 L0 17 L-8 12Z','w',3,N)})},
  hat(){shell(smooth([[19.5,-112],[21,-124],[21,-138]]),'e',{gap:118,sz:.98,z:-2.5});one({soft:1,round:1},()=>{E(0,-141,-3.5,21.5,15,20,'e');for(const s of[-8,8])E(s,-150,-3,12,9.5,14,'e')});for(const s of[-1,1])rod(K.curve([[s*1.5,-151,11.8],[s*9,-150,13.5],[s*16,-143,11.5]],4),1.1,'ink',{n:1,flat:1,soft:0});for(const s of[-1,1])for(const y of[-125,-113])at(s*22,y,1,{ry:90},()=>at(0,0,0,{rz:90},()=>{turn([[3,8],[5.5,6.5],[5.5,-6.5],[3,-8]],'e',{nohatch:1,seg:14})}));at(0,-112,-22,()=>{E(-6,0,0,6,4.5,3,'k',N);E(6,0,0,6,4.5,3,'k',N);rod([[0,0,0],[0,20,-2]],7,'e')})}},
 nordic:{c:'n',t:'d',e:'b',form:'tunic',legs:'b',d(){line('M-14 -84 L14 -66',4,'q')},collar(){fur('#b9aa90',-82,23.5)},
  hat(){for(const s of[-1,1])rod(K.curve([[s*18,-145,0],[s*30,-147,0],[s*38,-156,0],[s*38,-173,2]],4),13,'w',{w2:2.5,round:1,nohatch:1});dome('s',{r:21,y:-133,top:-159});ringAt(-134,20.6,7,'d');box(0,-118,18.5,6,18,3,'d',N)}},
 dutch:{cover:w=>w,c:'#4d6f95',t:'w',e:'o',form:'gown',legs:'b',clogs:1,d(){cloth('M-12 -58 L12 -58 L18 -8 L-18 -8Z','w',{d:1.2,nohatch:0})},collar(){turn([[8,-103],[19,-97],[17,-90],[9,-99]],'r',{sz:.74,open:1,nohatch:1})},
  hat(w){if(w){shell(smooth([[21.5,-112],[22,-128],[21.5,-140],[15,-152],[0,-157]]),'w',{gap:[116,116,116,114,112,110,104,96,86,74,62,48,36,26,18,10,4,0,0,0,0],z:-1});for(const s of[-1,1])at(s*20,-126,3,{s:1,ry:s>0?0:180},()=>K.puf('M-2 4 C10 2 20 -6 19 -18 C12 -12 6 -12 -2 -14Z','w',3,N))}else{turn([[19.5,-130],[21,-132],[21,-142],[19,-143]],'k',{sz:.96,nohatch:1});turn(smooth([[19.5,-142],[25,-147],[23,-155],[12,-158],[0,-158]]),'k',{sz:.95});for(const s of[-7,7])E(s,-137,19.5,2,2,1.5,'y',N)}}},
 london:{c:'r',t:'y',e:'k',form:'tunic',legs:'r',d(){for(const s of[-11,11]){line(`M${s} -94 L${s*.95} -39`,3.6,'y');line(`M${s} -94 L${s*.95} -39`,1.2,'k')}at(0,-70,out(0,-76,.2),{s:.24},()=>ext('M-34 0 L-42 -46 L-22 -26 L0 -56 L22 -26 L42 -46 L34 0Z','y',7,N))},collar(){one({nohatch:1,round:1},()=>rep(12,i=>{const a=i/12*2*PI;E(15*sin(a),-101,12.5*cos(a),4.6,3.6,4.6,'w',{seg:8})}))},
  hat(){brim(30,-136,'#4a4048',1);turn([[19.5,-136],[20,-145],[26,-152],[24,-156],[0,-159]],'#4a4048',{sz:.95});K.around(15,i=>box(0,-138,18.7,8,6.5,1.6,'rwb'[i%3],{w:1,flat:1}))}},
 indian:{cover:w=>w,c:'o',t:'y',e:'p',form:'robe',legs:'w',d(){line('M6 -95 L-9 -66 M0 -56 L7 -9',2.6,'y')},collar(){ringAt(-97,13,3,'y',.75);stud(0,-90,3.2)},
  hat(w){if(w){shell(smooth([[29,-66],[28,-90],[24,-112],[22,-130],[18,-146],[0,-155]],4),'i',{gap:[150,146,140,136,132,128,124,122,120,120,120,120,116,108,98,84,66,44,22,8,0],z:-3,wave:.03});shell([[21.5,-128],[21,-137]],'y',{gap:110,z:-2});E(0,-139,17.5,3.4,4,2.5,'y',N)}else{turn(smooth([[20,-131],[25,-138],[28,-148],[24,-160],[12,-168],[0,-169]]),'w',{sz:.95,z:-1});for(const[a,b,c]of[[-134,-152,18],[-141,-161,14]])for(const s of[-1,1])rod(K.curve([[-22*s,a,11],[-4*s,(a+b)/2,24.5],[18*s,b,c]],5),2,'#cfc3a8',{n:1,flat:1,soft:0});feather(-3,-152,23,'t',.55,-32);E(0,-148,24,4.6,5.5,3,'r',N)}}},
 queen:{c:'p',t:'y',e:'#5b3f66',form:'gown',legs:'p',d(){cloth('M-6 -58 L6 -58 L14 -8 L-14 -8Z','#d9c3da')},collar(){ringAt(-97,13,3,'y',.75);stud(0,-90,2.8)},
  hat(w){if(w){at(0,-134,0,{rx:14},()=>{turn([[20,0],[2,-56]],'p',{sz:.95});ringAt(-1,19.8,4.5,'y')});one({soft:1,nohatch:1},()=>{const q=[[2,-188,-15],[7,-172,-26],[11,-150,-34],[14,-125,-37],[16,-96,-35]];rep(4,i=>{const[a,y,z]=q[i],[b,v,u]=q[i+1];quad3([-a,y,z],[a,y,z],[b,v,u],[-b,v,u],'w',[0,y,0])})})}else{turn(smooth([[18,-140],[19,-150],[12,-160],[0,-162]]),'p');at(0,-131,0,{s:.53},()=>{const n=40,P=(i,t)=>{const a=i/n*2*PI,u=(i/n*8)%1,h=t?-17-25*(1-Math.abs(u*2-1)):0,r=39-h*.1;return[r*sin(a),h,r*cos(a)*.96]};one({nohatch:1,round:1},()=>rep(n,i=>quad3(P(i),P(i+1),P(i+1,1),P(i,1),'y',[0,-10,0])));K.around(8,()=>E(0,-8,38.5,4,4,2.5,'r',{w:1,flat:1}))})}}},
 english:{c:'g',t:'n',e:'v',form:'tunic',legs:'n',d(){line('M-14 -88 L14 -64',3.6,'q')},collar(){at(0,0,0,()=>one({soft:1,nohatch:1},()=>rep(12,i=>{const A=a=>a/12*2*PI,P=(a,r,y)=>[r*sin(A(a)),y,r*cos(A(a))*.74];quad3(P(i,9,-102),P(i+1,9,-102),P(i+1,22,-92),P(i,22,-92),'v',[0,-80,0]);quad3(P(i,22,-92),P(i+1,22,-92),P(i+.5,23.5,-82),P(i+.5,23.5,-82),'v',[0,-90,0])})))},
  hat(){at(0,-131,0,{rx:-4},()=>{turn(smooth([[20.5,0],[21,-8],[16,-20],[7,-27],[0,-28]]),'g',{sz:1,z:-1});one({soft:1,nohatch:1},()=>{const n=28,P=(i,t)=>{const a=i/n*2*PI,f=max(0,cos(a))**3;return t?[(24-f*6)*sin(a),-5+f*2-max(0,-cos(a))*5,24*cos(a)+f*19]:[20*sin(a),1,20*cos(a)]};rep(n,i=>quad3(P(i),P(i+1),P(i+1,1),P(i,1),'v',[0,20,0]))})});feather(17,-139,-3,'r',.95,16,24)}},
 wood:{cover:()=>1,c:'#7c6a48',t:'o',e:'n',form:'tunic',legs:'v',d(){},collar(){turn([[24,-84],[23,-92],[10,-101]],'g',{sz:.76,open:1,tex:'straw',nohatch:1});E(0,-91,18,3,3,2,'y',N)},
  hat(){hood('o',{tex:'fur'});for(const s of[-1,1])at(s*15,-149,-1,{rz:s*12},()=>{turn([[8,2],[6,-10],[.5,-24]],'o',{sz:.5,nohatch:1,seg:12});ext('M-4 -2 L0 -17 L4 -2Z','w',1.5,{z:3.6,flat:1,w:1})});for(const s of[-6,6])E(s,-149,17,2,2.2,1.5,'k',F);E(0,-143,20.5,3.2,2.4,2.5,'k',F)}},
 plain:{cover:()=>1,c:'#a58a63',t:'n',e:'n',form:'tunic',legs:'d',d(){},collar(){turn([[24,-82],[23,-92],[10,-101]],'n',{sz:.76,open:1})},hat(){hood('n')}}};
// --- gear, 0 to 3 (the banner 0 to 5). Better ones are bigger and richer too, so that they can be told apart without the colours
const metal=m=>METALS[m][1];
const sword=m=>{const c=metal(m),h=[40,52,62,72][m],w=[4,3.6,4.2,5.4][m],g=[9,11,13,16][m];at(-35,-57,9,{rz:-8,rx:-8},()=>{one(m?N:{tex:'plank',nohatch:1},()=>{const b=m===3?c:m?'#dfe3df':'n',q=[[w,-9],[w*.9,-h],[0,-h-(m?10:4)],[-w*.9,-h],[-w,-9]];for(const s of[1,-1]){quad3([0,-9,s*2],[q[0][0],-9,0],[q[1][0],-h,0],[0,-h,s*1.7],b,[0,-h/2,0]);quad3([0,-9,s*2],[q[4][0],-9,0],[q[3][0],-h,0],[0,-h,s*1.7],b,[0,-h/2,0]);K.tri3([0,-h,s*1.7],[q[1][0],-h,0],[0,q[2][1],0],b,[0,-h,0]);K.tri3([0,-h,s*1.7],[q[3][0],-h,0],[0,q[2][1],0],b,[0,-h,0])}});
 rod(m<2?[[-g,-9,0],[g,-9,0]]:K.curve([[-g,-14,0],[0,-8,0],[g,-14,0]],4),5,m===3?'y':c,N);rod([[0,-6,0],[0,8,0]],4.4,'q',N);E(0,11,0,3.6+m*.4,3.6+m*.4,3.6+m*.4,m===3?'y':c,N);if(m>1)E(0,-9,2.5,2.5,2.5,1.5,m===3?'w':'r',F)})};
const shield=(m,a,b)=>{const c=metal(m),o='M-20 -24 Q0 -30 20 -24 C21 -2 15 16 0 25 C-15 16 -21 -2 -20 -24Z';at(33,-52,17,{s:[.86,.94,1,1.08][m],ry:16},()=>{if(!m){at(0,0,0,{rx:90},()=>{turn([[23,-2],[23,2],[0,2.5]],c,{seg:28});turn([[18.5,2],[18,3.6],[0,5]],a,{seg:28,tex:'plank'})});E(0,0,4.5,6,6,4,c,N);return}
 ext(m>1?'M-25 -30 Q-12 -29 0 -36 Q12 -29 25 -30 C27 0 18 21 0 32 C-18 21 -27 0 -25 -30Z':'M-23 -27 Q0 -34 23 -27 C24 0 17 19 0 29 C-17 19 -24 0 -23 -27Z',c,5,N);ext(o,a,2,{z:3,nohatch:1});ext('M0 -27 Q10 -27 20 -24 C21 -2 15 16 0 25Z',b,2.4,{z:3.2,nohatch:1});
 if(m>1)ext('M-20 -14 L0 -2 L20 -14 L19 -3 L0 10 L-19 -3Z',c,2,{z:4.6,nohatch:1});E(0,m>1?2:-4,5,6+m,6+m,4,c,N);if(m===3){E(0,2,8.3,4,4,2,'w',N);for(const[x,y]of[[-21,-27],[21,-27],[0,30]])at(x,y,2,{rz:45},()=>box(0,3.8,0,7.6,7.6,6,'w',N))}})};
const cape=(m,c)=>{const y=[-46,-30,-15,-5][m],w=[24,29,34,39][m],f=smooth([[w,y],[w*.88,(y-60)/2],[22,-82],[17,-97],[9,-102]]),g=f.map((_,i)=>[170,160,150,120,100][min(4,i>>2)]),o={gap:170,sz:.74,z:-3,wave:.045};shell(f,c,o);
 const q=Array.from({length:23},(_,i)=>{const a=(85+190*i/22)*PI/180,r=w*(1+.045*cos(i*PI));return[r*sin(a),y,-3+r*cos(a)*.74]});rod(q,m===3?7:3,m===3?'#fbf6e8':metal(m),N);if(m===3)rep(7,i=>{const p=q[2+i*3];E(p[0]*1.09,p[1]-.5,p[2]-3*S(-p[2]),1.2,2.4,1.2,'ink',{n:1,flat:1,soft:0,seg:6})})};
const armour=m=>{const c=metal(m);for(const s of[-1,1])at(0,0,0,{ry:s<0?180:0},()=>at(s<0?0:0,0,0,()=>{E(22,-92,0,9.5,8,10.5,c,N);if(m>1)turn(smooth([[9,-95],[12,-101],[8,-106],[2,-105]]),c,{cx:20,nohatch:1,sz:1});if(m)rod([[28,-86,-6],[31,-85,0],[28,-86,6]],3,c,N);if(m===3)at(24,-95,10,{rz:45},()=>box(0,3,0,6,6,4,'w',N))}))};
const knee=(m,x)=>{if(!m)return;const c=metal(m);E(x,-28,2.5,7.5,7,7,c,N);if(m>1)turn([[7.3,-7],[6.6,-21]],c,{cx:x,nohatch:1})};
const banner=(i,c)=>{const h=[36,42,48,54,58,62][i],y=-182,t=metal([0,0,1,2,3,3][i]),k=RANKS[i][0];at(0,0,-15,()=>{rod([[30,-58,0],[42,y-3,0]],4,'n',{w:1.5});ext(i<2?`M42 ${y} L76 ${y+2} L70 ${y+h*.5} L76 ${y+h} L41 ${y+h-3}Z`:`M42 ${y} L77 ${y} L77 ${y+h} L59 ${y+h-10} L41 ${y+h}Z`,c,2);
 const s=[.5,.46,.46,.5,.47,.43][i],Y=y+h*.5+[14,15,16,15,16,17][i]-(i>1?3:0);for(const b of[1,-1]){at(59,Y,b*1.6,{sx:s*b,sy:s,sz:1},()=>ext(PIECE[k],'w',1.2,{nohatch:1,w:2.8}));if(i>1)rod((i<3?[[44,y+4],[75,y+4]]:[[45,y+4],[73,y+4],[73,y+h-9],[59,y+h-16],[45,y+h-9],[45,y+4]]).map(p=>[...p,b*1.5]),2,t,{n:1,flat:1,soft:0})}
 if(i<2)E(42,y-5,0,3.8,3.8,3.8,t,N);else turn([[0,y+1],[5,y-7],[0,y-16]],t,{cx:42,nohatch:1,seg:4})})};
// --- a head, after the children in Where is Willow: wide and round, big dark eyes set low, a tiny nose. think: after a mistake they look up and wonder, never stern
const HEAD=smooth([[0,-101],[9,-101.6],[16,-105.5],[20,-112.5],[21,-120],[19.7,-130],[16,-140],[9,-146],[0,-147]]),on=(x,y,d=0)=>.92*sqrt(max(0,radius(HEAD,y)**2-x*x))+d,M={n:1,flat:1,soft:0};
const arc=([a,b],[c,d],[e,f])=>Array.from({length:9},(_,i)=>{const t=i/8,u=1-t;return[u*u*a+2*u*t*c+t*t*e,u*u*b+2*u*t*d+t*t*f]});
// hair on the forehead, down to the line e(degrees)
const fringe=(h,e)=>one({soft:1,nohatch:1},()=>{const n=32,P=(i,j)=>{const g=-96+192*i/n,a=g*PI/180,y=-146.5+(e(g)+146.5)*j/3,q=radius(HEAD,y)+1.3;return[q*sin(a),y,q*cos(a)*.95]};rep(n,i=>rep(3,j=>quad3(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),h,[0,-122,0])))});
const side=g=>max(0,Math.abs(g)-48)*.3; // the line goes down in front of the ears
const LINE=[g=>-128.5+3*cos((g+25)*PI/70)+side(g),g=>-126.5+side(g),g=>-133+Math.abs(g+14)*.13+side(g),g=>-132+Math.abs(g)*.1+side(g),g=>-128+side(g),g=>-129.5+Math.abs((g+96)%24-12)*.36+side(g)];
function head(p,s,h,W){const pen=(l,w,c='ink',d=.35)=>rod(l.map(([x,y])=>[x,y,on(x,y,d)]),w,c,M),t=p.think,full=!p.w&&p.beard===1,tash=!p.w&&p.beard===2;
 turn([[6.5,-92],[6.5,-106]],s,N);turn(HEAD,s,{sz:.92,soft:1,nohatch:1});for(const x of[-21,21])E(x,-116,-1,3.2,4.8,3.4,s,N);
 const at3=(x,y,f)=>at(x,y,on(x,y),{ry:Math.asin(x/22)*180/PI,rx:(y+120)*.9},f);
 for(const x of[-14,14])at3(x,full?-112:-110.5,()=>E(0,0,-.3,3.5,2.3,.8,'#dd8f78',{...M,seg:12}));
 const Y=t?-118.3:-117,brow=h===HAIR[0]||h===HAIR[4]?'#7d6142':'ink';for(const x of[-7.9,7.9])at3(x+(t?.9:0),Y,()=>{E(0,0,-.3,3.1,4.2,1.1,'#33262a',{...M,seg:14});E(.9,-1.7,.75,1.2,1.2,.5,'#ffffff',{...M,seg:8});E(-.9,1.9,.7,.6,.6,.4,'#ffffff',{...M,seg:6});
  rod(arc([-4.1,-1.6],[0,-7.2],[4.1,-1.6]).map(([a,b])=>[a,b,.5-a*a*.02]),1.5,'ink',M);if(p.w)rod([[S(x)*4,-1.8,.3],[S(x)*6.4,-3,-.5]],1.3,'ink',M);if(p.extra===2)rod(Array.from({length:21},(_,i)=>[6.1*sin(i*PI/10),6.3*cos(i*PI/10),2.3]),1.5,'#5b3d1f',M)});
 if(p.extra===2)rod(arc([-2.2,-118],[0,-119.5],[2.2,-118]).map(([x,y])=>[x,y,on(x,y,2.4)]),1.5,'#5b3d1f',M);
 if(p.extra===1)for(const x of[-1,1])for(const[a,b]of[[10.5,-111.5],[13,-112.6],[15.4,-111.6],[12,-109.2],[14.6,-109]])at3(x*a,b,()=>E(0,0,.3,.7,.7,.4,'#a0603c',{...M,seg:6}));
 for(const x of[-1,1]){const u=t&&x>0?-1.6:t?-.8:0;pen(arc([x*4.4,-125.6+u],[x*8,-128+u],[x*11.6,-125.2+u]),p.w?1.2:1.7,brow)}
 E(0,-112.6,on(0,-112.6,-.6),1.9,1.7,1.9,s,{...M,soft:1});pen(arc([-1.7,-111.8],[0,-109.9],[1.7,-111.8]),1.3,'ink',1.1);
 // a beard grows out of the cheeks and the chin: its edge lies on the face, and only from there on it gets thicker
 if(full)one({soft:1,nohatch:1},()=>{const B=[[0,-89],[8,-91],[14,-95.5],[18.5,-102],[21.5,-110],[21.8,-122]],n=36,P=(i,j)=>{const g=-98+196*i/n,G=Math.abs(g),a=g*PI/180,k=min(1,(98-G)/35),u=G<22?-109+G*.1:-106.8-12*((G-22)/76)**1.2,y=u+(-102+12.8*sqrt(k)-u)*j/8,f=y<-101?radius(HEAD,y):0,v=min(1,(y-u)/max(1,-101-u))*k,q=f+.7+(radius(B,y)-f)*v;return[q*sin(a),y,q*cos(a)*.94]};rep(n,i=>rep(8,j=>quad3(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),h,[0,-115,0])))});
 // each half of the moustache bends back along the cheek
 if(full||tash)for(const x of[-1,1])at(0,-109,on(0,-109,full?1.5:-.4),{sx:x},()=>at(0,0,0,{ry:24,s:tash?1:.8},()=>K.puf('M-1 -1.6 C4 -4 9 0 15 -2.5 C12 4 4 4 -1 1.6Z',h,2.2,N)));
 const m=tash?-105:-105.6,z=full?3.7:.5;if(t)E(2,m,on(2,m,z),1.9,1.6,.9,'ink',{...M,seg:12});else pen(arc([-4,m-.9],[0,m+2.6],[4,m-.9]),1.6,'ink',z);
 if(W.bald)return;
 const k=W.cover?.(p.w)&&p.style>2?1:p.style;one({soft:1,nohatch:1},()=>{E(0,-126,-4,21.6,21.5,19,h);if(k!==1&&k!==2)shell(smooth([[14,-102.5],[18.5,-105.5],[21.8,-113],[22.2,-122],[20,-134]]),h,{gap:176,sz:.94,z:-.5})});fringe(h,LINE[k]);
 if(k===1)shell(smooth([[24,-96],[25.5,-103],[24.5,-116],[20.5,-132]]),h,{gap:146,sz:.92,z:-2});
 if(k===2)shell(smooth([[24,-78],[25.5,-94],[24.500,-112],[20.5,-132]]),h,{gap:150,sz:.84,z:-3,wave:.04});
 if(k===3)for(const x of[-1,1]){rod(K.curve([[x*18,-113,-5],[x*25,-103,2],[x*23,-91,11],[x*19,-77,15]],4),8.5,h,{w2:5.5,tex:'log'});E(x*18.7,-75,15.4,3.6,2.8,3.6,p.hue,N);E(x*18.4,-71,15.4,2.8,3.6,2.8,h,N)}
 if(k===4){one({soft:1,nohatch:1},()=>{for(const[x,y,z,q]of[[22,-121,-1,8],[23,-110,-4,8.5],[18,-101,-9,8],[7,-99,-16,9],[19,-129,5,6]])for(const u of[-1,1])E(x*u,y,z,q,q,q,h);for(const[x,y]of[[-13,-129],[-5,-130.5],[4,-130],[12,-129]])E(x,y,on(x,y,-1.5),5.6,4.8,4.5,h)})}
 if(k===5)for(const x of[-1,1]){E(x*29,-114,-3,9.5,10.5,9.5,h,N);E(x*21.5,-119,-2,3.4,3.6,3.6,p.hue,N)}}
// --- walking. p.walk: how far the two steps are, 0 to 1. A leg swings from the hip and the foot that comes forward is lifted; the body sinks when the legs are apart, so that the other foot stays on the ground. Arms go against the legs, less far with a cape or a sword, and a shield is held out in front of the knees
const HIP=-50;
// cloth goes where the leg under it goes: every corner made since n is pushed out by as much as the leg at that height, so nothing can poke through. back: only the back, for the cape, which also trails behind
function push(n,z,back){const b=K.end().p;for(let i=n;i<b.length;i+=3){const x=b[i],y=-b[i+1],s=b[i+2]<0?-1:1,w=min(1,max(0,(y-HIP+6)/20))*min(1,Math.abs(b[i+2])/5);if(!w||back&&s>0)continue;
 let m=0;for(const[X,t]of z)m=max(m,s*t*(y-HIP+4)*min(1,max(0,1.8-Math.abs(x-X)/12)));b[i+2]+=s*w*(m+(back?4+max(0,y-HIP)*.12:0))}}
/* p: {walk: see above, wear: the costume, the free things of FREE, gear: the step of each item, nothing or -1 without one, think} */
export function person(p){K.begin();K.seed(p.wear+p.skin+p.hair);const W={...WEAR[p.wear]},hue=W.e=TINT[p.tint]||WEAR[p.wear].e,s=SKIN[p.skin],h=HAIR[p.hair],q=p.gear||{},has=k=>q[k]>=0,long=W.form==='robe'||W.form==='gown',lg=W.legs==='skin'?s:W.legs,c=W.c,bc=hue;
 const skirt=long?[[30,-5],[26,-22],[20,-42]]:W.form==='kilt'?[[23,-33],[20,-46]]:[[22,-36],[19,-47]],chest=smooth([[15,-60],[16,-72],[18.3,-86],[16,-95],[8,-100]],4);deep=.72;body=[...skirt,[15,-60],...chest];
 const go=p.walk>=0,f=go?p.walk*2*PI:0,A=go?long?15:25:0,a0=A*sin(f),legs=[[-10,Math.tan(a0*PI/180)],[10,-Math.tan(a0*PI/180)]],sink=-HIP*(1-cos(a0*PI/180)),n=()=>K.end().p.length,parts=[];let i0;
 const swing=right=>right&&has('shield')?15+2*sin(f):(right?1:-1)*sin(f)*(has('sword')||has('cape')?9:20)+(has('cape')?5:0),part=(k,f)=>{const a=n();f();parts.push([k,a,n()])};
 part('legs',()=>{for(const x of[-10,10])at(0,sink+HIP-(go?max(0,cos(f)*-S(x))*5:0),0,{rx:-a0*S(x)},()=>at(0,-HIP,0,()=>{if(!long){turn([[5.5,-10],[6.6,-52]],lg,{cx:x});if(W.form==='kilt'){turn([[6.4,-13],[6.8,-25]],'w',{cx:x,nohatch:1});turn([[7,-22],[7,-25]],'r',{cx:x,nohatch:1})}}
  if(W.clogs){E(x,-5,5,7.5,5.5,12,'y',N)}else if(long)E(x,-4,9,7,4.5,10,'q',N);else one(N,()=>{turn([[7,-2],[7.4,-18]],'q',{cx:x});E(x,-4,5.5,7.2,4.8,10.5,'q')});if(has('armour')&&!long)knee(q.armour,x)}))});
 at(0,sink,0,{rz:go?2.5*sin(f):0},()=>{
 if(has('banner'))at(0,0,0,{rz:go?2*sin(f+1):0},()=>banner(q.banner,bc));if(has('cape'))part('cape',()=>{i0=n();cape(q.cape,W.e);push(i0,legs,1)});
 part('skirt',()=>{i0=n();
 turn([...skirt,[15,-60]],W.form==='kilt'?'r':c,{sz:deep,c2:W.form==='kilt'?undefined:W.half});if(W.form==='kilt'){for(const y of[-52,-42])ringAt(y,radius(body,y)+.1,1.6,'y',deep,0,{n:1,flat:1,soft:0});for(const x of[-14,-7,0,7,14])line(`M${x*.72} -58 L${x} -35`,1.4,'y')}else line(long?'M-7 -54 L-13 -12 M7 -54 L12 -12':'M-7 -55 L-9 -38 M7 -55 L9 -38',1);
 if(long)ringAt(-6.5,29.3,4,W.t,deep);
 W.d(p.w);if(go)push(i0,legs)});
 turn(chest,c,{sz:deep,soft:1,c2:W.half});if(!W.sash)ringAt(-59,15.3,6,'q',deep);box(0,-55,deep*15.3+2,8,8,3,has('armour')?metal(q.armour):'y',N);
 if(has('armour'))armour(q.armour);W.collar?.(p.w);
 // arms: one on the hip or behind the shield, one holding the sword
 for(const[a,f]of[[[[17,-92,0],[32,-77,has('shield')?2:-3],[26,-62,has('shield')?11:7]],1],[[[-17,-92,0],[-31,-77,-1],[-35,-62,8]],0]])part(f?'shield':'sword',()=>at(0,-92,0,{rx:go?swing(f):0},()=>at(0,92,0,()=>{rod(K.curve(a,4),10.5,f&&W.half||c,{round:1});const[u,v]=a.slice(-2),m=u.map((x,i)=>x+(v[i]-x)*.62),e=u.map((x,i)=>x+(v[i]-x)*1);rod([m,e],12,W.t,N);E(v[0],v[1]+4,v[2]+1,5.8,5.8,5.8,s,N);if(f){if(has('shield'))shield(q.shield,c==='w'?W.t:c,c==='w'||['w','y'].includes(W.t)?W.e:W.t)}else if(has('sword'))sword(q.sword)})));
 at(0,-101,0,{s:1.13},()=>at(0,101,0,()=>{head({...p,hue},s,h,W);W.hat(p.w)}))});const b=K.end();b.parts=parts;return b}
// one piece of gear by itself, as p wears it, for the list of ratings. The armour sits on a bust in the colour of the clothes
export function piece(p,k){K.begin();K.seed(k);const W={...WEAR[p.wear]},hue=W.e=TINT[p.tint]||W.e,c=W.c,m=Math.max(0,p.gear[k]??0);deep=.72;
 if(k==='banner')banner(m,hue);if(k==='sword')sword(m);if(k==='cape')cape(m,hue);if(k==='shield')shield(m,c==='w'?W.t:c,c==='w'||['w','y'].includes(W.t)?hue:W.t);
 if(k==='armour'){turn(smooth([[17,-50],[15,-60],[16,-72],[18.3,-86],[16,-95],[8,-100]],4),c,{sz:deep,soft:1,c2:W.half});ringAt(-59,15.3,6,'q',deep);box(0,-55,deep*15.3+2,8,8,3,metal(m),N);armour(m)}
 return K.end()}
