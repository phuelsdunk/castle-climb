const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,$=i=>document.getElementById(i);
const {Chess}=(()=>{/*CHESS*/
return{Chess}})();
const T0=/*SIC*/,BOOK=/*BOOK*/,ME=/*ME*/,P=/*PIECES*/,ND=Object.fromEntries(T0.map(o=>[o.id,o]));
/*DRAW*/
const W=1680,H=2330,wx=x=>x*1.4,wy=y=>1.4*y-160; // the plan below is drawn small, the land is 1.4 times as big
// a place: x, y on the road, where its building stands beside it, drawing, name, what it is
const node=i=>/^[A-EV]/.test(i);
const G={
0:[400,1570,-130,176,'ship','Sicilian Harbour','Black answers on the side and keeps an eye on the centre. Everybody lands here.'],
72:[215,1500,0,0,'stall','Smith-Morra Gambit','White gives away a pawn to bring the pieces out fast. A market where the first one is free.'],
15:[165,1310,0,0,'low','Closed Sicilian','White keeps the centre shut and takes time.'],
50:[150,1110,0,0,'tower','Traditional','Black brings out a knight and waits.'],
21:[890,1500,0,0,'house','Alapin','White prepares a big pawn centre with a small pawn move.'],
110:[1085,1352,0,0,'mill','Barmen','Black hits the centre at once, and the queen comes out early.'],
92:[1090,1150,0,0,'house','Delayed Alapin','White prepares the big centre one move later.'],
64:[430,1235,0,0,'tents','Hyperaccelerated Dragon','Black moves the g-pawn already on move two. These dragon hunters are in a hurry.'],
94:[905,1335,0,0,'mill',"O'Kelly",'A small pawn move at the edge that sets a few traps.'],
10:[900,1115,0,0,'house','Pawn to e6','The eastern road. Black opens the way for a bishop.'],
2:[660,990,0,0,'house','Pawn to d6','The middle road. It leads to Najdorf City and the big Dragon.'],
7:[380,1060,0,0,'house','Knight to c6','Across the river. From here you get to Pelican Bay and the small dragon.'],
32:[130,960,0,0,'tower','Rossolimo',"White's bishop goes for the knight that guards the centre."],
85:[90,790,0,0,'mill','Rossolimo Mill','Black gets the other bishop ready for the long diagonal.'],
102:[215,665,0,0,'hill','Accelerated Dragon','A smaller dragon that tries to save a move.'],
133:[145,500,0,0,'gate','Maróczy Bind','Two white pawns hold the centre like a wall.'],
142:[385,505,0,0,'tents','Accelerated, Modern','White brings both knights and lets the dragon come.'],
129:[315,745,0,0,'house','Löwenthal','The same idea as in Pelican Bay, a little sooner.'],
125:[445,700,0,0,'pelican','Pelican Bay','The Lasker-Pelikan. Black chases a knight away and leaves a hole in the centre.'],
47:[810,975,0,0,'onion','Moscow','White gives check with the bishop. Golden evenings under the domes.'],
106:[850,835,0,0,'tower','Moscow Road','Black answers the check by putting a bishop in between.'],
101:[625,790,0,0,'gate','Classical','Both black knights are out. An old stone gate on the river.'],
127:[615,645,0,0,'tower','Richter-Rauzer',"White's bishop goes straight for a knight."],
59:[905,725,0,0,'city','Najdorf City','The big city, and the most visited place in the north. Named after Miguel Najdorf.'],
126:[1065,575,0,0,'tents','English Attack',"White sets up camp and often storms forward on the king's side."],
132:[815,560,0,0,'house','Opocensky','White places a bishop quietly and castles soon.'],
123:[655,440,0,0,'volcano','The Dragon',"Black's pawns are said to look like a dragon, and the bishop breathes fire along the long diagonal."],
143:[905,435,0,0,'tents','Yugoslav Attack',"White often castles on the other side and storms the dragon's lair."],
80:[955,985,0,0,'tower','Taimanov','Black stays flexible: many roads are still open.'],
100:[1010,800,0,0,'iron','French Corner','A corner that feels like France.'],
99:[1130,780,0,0,'keep','Kan','A small pawn move keeps white pieces away.'],
// crossings: x, y and the board you have there. Crossings with the same board form a ring
A1:[455,1500,0],A2:[720,1470,0],A3:[570,1465,0],A4:[520,1300,0],B1:[660,1240,'F0'],B2:[775,1195,'F0'],B5:[830,1290,'F0'],B3:[715,1105,'F0'],B4:[560,1085,'F0'],
V1:[255,1035,7],V2:[430,975,7],C1:[310,940,'F2'],C2:[425,825,'F2'],D1:[715,845,'F1'],D2:[785,765,'F1'],E1:[1035,1050,'F3'],E2:[1115,945,'F3']};
for(const i in G){G[i][0]=wx(G[i][0]);G[i][1]=wy(G[i][1])}
// all roads are equal. r: one move, or the same board further on. p: a road between places that share boards, t: a tunnel, m: a magic gate; those join places that share boards too, but far apart
const ED=['0 A1','A1 72','A1 A3','A3 A2','A3 A4','A2 21','A2 B5','A4 15','A4 B1','B1 64','B1 B2','B2 B5','B5 94','B2 B3','B3 10','B3 B4','B4 2','B4 7','15 50','21 110','10 92','7 V1','7 V2','V1 32','V2 C1','C1 102','C1 C2','C2 129','C2 125','32 85','102 133','102 142','2 47','2 D1','47 106','D1 101','D1 D2','D2 59','D2 123','101 127','59 126','59 132','123 143','10 E1','E1 80','E1 E2','E2 100','E2 99'].map(e=>[...e.split(' '),'r']).concat(
['72 15','15 64','110 92','94 92','50 V1','V2 101','126 132','142 123','129 125','80 100'].map(e=>[...e.split(' '),'p']),['32 47','64 133','7 80','72 2','142 143'].map(e=>[...e.split(' '),'t']),['106 123','85 64','127 59','99 126'].map(e=>[...e.split(' '),'m']))
.map(([a,b,k])=>{const p=i=>node(i)?G[i][2]:i,n=BOOK.l.find(o=>o[0]==p(a)&&o[1]==p(b)||o[0]==p(b)&&o[1]==p(a));if(k!=='r'&&!n)throw a+'-'+b+' is not in the book';return{a,b,k,n:n&&n[2]}});
const QUEST={2:['The broken cart','Win it back with a fork and the road is free.','fork',59],7:['The locked chest','One move opens it: checkmate.','mateIn1',125],21:["The farmer's riddle",'Something stands there without a guard.','hangingPiece',92],59:['Lost in the city','A piece has no way out. Go and get it.','trappedPiece',143],101:['The gatekeeper','Checkmate in two moves, and you may pass.','mateIn2',142]};
const K=y=>.8+.24*(y-400)/1700,NM=i=>node(i)?'A crossing':G[i][5];
const BRD=i=>node(i)?ND[G[i][2]]:ND[i];
const sub=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y)||1;return[x/d,y/d]},of=(i,l=ED)=>l.filter(e=>e.a===i||e.b===i),other=(e,i)=>e.a===i?e.b:e.a;
// the two roads that meet most nearly in a straight line are one road, the others leave it at the side
const THRU={};for(const i in G){const l=of(i).filter(e=>e.k==='r');let best=-.2;for(const e of l)for(const f of l)if(e!==f){const u=sub(G[i],G[other(e,i)]),v=sub(G[i],G[other(f,i)]),c=-(u[0]*v[0]+u[1]*v[1]);if(c>best){best=c;THRU[i]=[e,f]}}}
const head=(e,i)=>{const j=other(e,i),d=sub(G[i],G[j]),t=THRU[i];if(e.k==='r'&&t&&t.includes(e)){const f=t[0]===e?t[1]:t[0];return sub(G[other(f,i)],G[j])}return d};
ED.forEach((e,n)=>{const a=G[e.a],b=G[e.b],D=Math.hypot(b[0]-a[0],b[1]-a[1]),p=head(e,e.a),q=head(e,e.b),z=[a,[a[0]+p[0]*D*.38,a[1]+p[1]*D*.38],[b[0]+q[0]*D*.38,b[1]+q[1]*D*.38],b],on=t=>[0,1].map(i=>(1-t)**3*z[0][i]+3*(1-t)**2*t*z[1][i]+3*(1-t)*t*t*z[2][i]+t**3*z[3][i]),o=sub(a,b);
 e.pts=Array.from({length:25},(_,i)=>{const t=i/24,c=on(t),w=Math.sin(t*Math.PI)**2*Math.sin(t*Math.PI*(D>230?3:2)+n*2)*Math.min(17,D*.07)+(e.k==='p'?Math.sin(t*Math.PI)*D*.1*(n%2?1:-1):0);return[c[0]-o[1]*w,c[1]+o[0]*w]})});
const LAND=ED.filter(e=>e.k==='r'||e.k==='p');
const wide=()=>11;
const strip=(e,x)=>{const l=[],q=[];e.pts.forEach((p,i)=>{const[dx,dy]=sub(e.pts[Math.max(0,i-1)],e.pts[Math.min(24,i+1)]),w=wide(e)/2*K(p[1])*(.95+.05*Math.sin(i*1.3+p[0]))+x;l.push(`${(p[0]-dy*w).toFixed(1)} ${(p[1]+dx*w*.88).toFixed(1)}`);q.unshift(`${(p[0]+dy*w).toFixed(1)} ${(p[1]-dx*w*.88).toFixed(1)}`)});return`M${l.join('L')}L${q.join('L')}z`};
const curve=l=>{let d=`M${l[0]}`;for(let i=1;i<l.length-1;i++)d+=`Q${l[i]} ${(l[i][0]+l[i+1][0])/2} ${(l[i][1]+l[i+1][1])/2}`;return d+`L${l.at(-1)}`};
const RV=[[500,395],[512,470],[505,560],[535,640],[540,740],[528,840],[512,930],[490,1010],[480,1090],[450,1150],[370,1172],[270,1190],[170,1212],[80,1205],[-20,1225]].map(p=>[wx(p[0]),wy(p[1])]),RIVER=curve(RV);
const RP=RV.slice(1).flatMap((b,i)=>Array.from({length:12},(_,k)=>[RV[i][0]+(b[0]-RV[i][0])*k/12,RV[i][1]+(b[1]-RV[i][1])*k/12]));
const BRIDGE=LAND.flatMap(e=>{let m=1e9,o;e.pts.forEach((p,i)=>i>1&&i<23&&RP.forEach(r=>{const d=Math.hypot(p[0]-r[0],p[1]-r[1]);if(d<m){m=d;o=[p[0],p[1],Math.atan2(e.pts[i+1][1]-e.pts[i-1][1],e.pts[i+1][0]-e.pts[i-1][0])*180/Math.PI,e]}}));return m<14?[o]:[]});
const deck=(x,y,a,l,w,m)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M${-l} ${-w+6}h${2*l}v${2*w}h${-2*l}z" fill="#083f48" opacity=".35"/><path d="M${-l} ${-w}h${2*l}v${2*w}h${-2*l}z" fill="${m[0]}"/><path d="${Array.from({length:9},(_,i)=>`M${-l+(i+1)*l/5} ${-w}v${2*w}`).join('')}" stroke="${m[3]}" stroke-width="1.500" opacity=".45"/><path d="M${-l-3} ${-w}h${2*l+6}M${-l-3} ${w}h${2*l+6}" stroke="${m[1]}" stroke-width="5" stroke-linecap="round"/></g>`;
const line=l0=>{const l=l0.map(p=>[wx(p[0]),wy(p[1])]);return x=>{let i=1;while(i<l.length-1&&l[i][0]<x)i++;const[a,b]=l[i-1],[c,d]=l[i],t=Math.max(0,Math.min(1,(x-a)/(c-a))),u=t*t*(3-2*t);return b+(d-b)*u+4*Math.sin(x/19)+2*Math.sin(x/7)}};
const EDGE=[{f:line([[0,1372],[260,1385],[420,1400],[600,1396],[760,1378],[900,1398],[1200,1390]]),h:38,c:'#3ea688',l:'#6fd3a8',g:'#1f7d6c'},{f:line([[0,862],[340,864],[430,880],[620,868],[740,898],[860,884],[1010,870],[1200,858]]),h:56,c:'#56b98e',l:'#8be3b6',g:'#2c8569'},{f:line([[0,560],[200,566],[390,572],[540,560],[640,540],[730,596],[830,626],[1000,634],[1200,640]]),h:52,c:'#7bcd93',l:'#b0eebb',g:'#4d9d6d'}];
const above=e=>{let d=`M-10 360H${W+10}`;for(let x=W+10;x>=-10;x-=10)d+=`L${x} ${e.f(x).toFixed(1)}`;return d+'z'},lip=e=>{let d='';for(let x=-10;x<=W+10;x+=10)d+=`${d?'L':'M'}${x} ${e.f(x).toFixed(1)}`;return d};
const steps=(e)=>EDGE.map(g=>{let o='';for(let q=g.h+4;q>=-4;q-=8)for(let i=1;i<25;i++){const a=e.pts[i-1],b=e.pts[i],u=a[1]-g.f(a[0])-q,v=b[1]-g.f(b[0])-q;if(u*v<=0&&u!==v){const t=u/(u-v),x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,k=wide(e)/2*K(y)+4;o=`<path d="M${(x-k).toFixed(1)} ${y.toFixed(1)}h${2*k}v7h${-2*k}z" fill="#8f8a5c"/><path d="M${(x-k).toFixed(1)} ${(y-5).toFixed(1)}h${2*k}v6h${-2*k}z" fill="#f1ebc4"/>`+o;break}}return o}).join('');
const SHORE=(l=>{const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];return`M${m(l.at(-1),l[0])}`+l.map((p,i)=>`Q${p} ${m(p,l[(i+1)%l.length])}`).join('')+'z'})([[30,415],[300,398],[600,402],[900,400],[1172,415],[1150,600],[1192,740],[1160,900],[1190,1040],[1166,1200],[1192,1340],[1150,1560],[1010,1640],[840,1590],[680,1636],[520,1612],[400,1622],[250,1660],[60,1610],[36,1450],[8,1330],[34,1180],[8,1020],[34,860],[8,700],[34,560]].map(p=>[wx(p[0]),wy(p[1])]));
const cave=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse cx="6" cy="3" rx="34" ry="9" fill="#0b3f3c" opacity=".35"/><path d="M-26 2Q-28-24-8-30 14-36 24-16 30-6 28 2z" fill="#a59a86"/><path d="M6-32Q24-30 28 2H16z" fill="#7d7464"/><path d="M-13 2v-10a12 13 0 0124 0V2z" fill="#1c0d18"/></g>`;
const magic=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse cx="4" cy="3" rx="26" ry="8" fill="#0b3f3c" opacity=".35"/><path d="M-20 2v-28a20 20 0 0140 0V2H11v-27a11 11 0 00-22 0V2z" fill="${ST[0]}"/><path d="M12-42a20 20 0 018 16V2H11v-27a11 11 0 00-5-9z" fill="${ST[1]}"/><path d="M-11 2v-27a11 11 0 0122 0V2z" fill="#ffce4a"/><path d="M-5 0v-23a5 5 0 0110 0V0z" fill="#fff6d0"/><g fill="#fff"><circle cx="-24" cy="-40" r="2.500"/><circle cx="25" cy="-48" r="3"/><circle cx="1" cy="-55" r="2"/></g></g>`;
const post=i=>{const[x,y]=G[i];return`<g transform="translate(${x+30} ${y-6}) scale(.9)"><ellipse cx="4" rx="12" ry="3" fill="#0b3f3c" opacity=".35"/><path d="M-3 0v-46h6V0z" fill="${WO[0]}"/><path d="M0 0v-46h3V0z" fill="${WO[1]}"/><path d="M-5-46h24l8 7-8 7H-5z" fill="#f0bb80"/><path d="M5-29h-24l-7 6 7 6H5z" fill="${WO[0]}"/></g>`};

// the old land: mountains, a gate of two stone kings, standing stones, big old trees
const mount=(x,y,k,v)=>`<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${v%2?-k:k} ${k})"><ellipse cx="6" cy="0" rx="78" ry="14" fill="#0b3f3c" opacity=".3"/>${v%2?'<path d="M-74 0L-46-44-32-56-20-92-4-122 12-96 24-60 44-40 74 0Q0 16-74 0z" fill="#5d6f9a"/><path d="M-74 0L-46-44-32-56-20-92-4-122-8-84 4-50-10-22 0 8Q-40 8-74 0z" fill="#8d9cc4"/><path d="M-4-122L12-96 18-78 8-86 2-72-6-84-14-70-24-80-20-92z" fill="#fff"/><path d="M-4-122L12-96 18-78 8-86 2-72-6-84z" fill="#c9d6ec"/>':'<path d="M-76 0L-50-34-38-78-26-90-14-66 2-84 16-118 30-88 40-52 76 0Q0 16-76 0z" fill="#8d9cc4"/><path d="M16-118L30-88 40-52 76 0Q46 8 14 8L24-26 12-52 20-82zM-26-90L-14-66-18-36-30-14-24-46z" fill="#5d6f9a"/><path d="M16-118L30-88 34-74 24-80 16-68 8-78 2-72 6-94zM-26-90L-18-74-26-66-32-72-40-68-38-78z" fill="#fff"/><path d="M16-118L30-88 34-74 24-80 18-72z" fill="#c9d6ec"/>'}<path d="M-52-12l8-14M-22-8l6-18M28-10l8-12" stroke="#4a5a86" stroke-width="3" opacity=".5" stroke-linecap="round"/></g>`;
const mist=(x,y,w)=>`<g fill="#fff" opacity=".34"><ellipse cx="${x}" cy="${y}" rx="${w}" ry="9"/><ellipse cx="${x+w*.35}" cy="${y-9}" rx="${w*.55}" ry="7"/><ellipse cx="${x-w*.4}" cy="${y+7}" rx="${w*.5}" ry="6"/></g>`;
const king=(x,y,f)=>`<g transform="translate(${x} ${y}) scale(${f*1.15} 1.15)"><ellipse cx="8" cy="2" rx="38" ry="11" fill="#0b3f3c" opacity=".4"/>${box(-26,4,44,22,20,ST)}<path d="M-20-20Q-16-34-14-58L-20-64V-72H16V-64L10-58Q12-34 18-20z" fill="${ST[0]}"/><path d="M4-20Q6-40 4-72H16V-64L10-58Q12-34 18-20z" fill="${ST[1]}"/><path d="M-16-72Q-24-96-10-100L-2-92 6-100Q20-96 12-72z" fill="${ST[0]}"/><path d="M4-72Q8-88 4-98L6-100Q20-96 12-72z" fill="${ST[1]}"/><path d="M-5-98v-8h-7v-7h7v-8h6v8h7v7H1v8z" fill="${ST[4]}"/><path d="M-10-84h3M1-84h3M-8-77Q-2-74 3-77" stroke="${ST[3]}" stroke-width="2.500" stroke-linecap="round" fill="none" opacity=".7"/><path d="M-18-24Q-10-18-2-22 8-18 16-24" stroke="#3fae8c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-13-52l4 9-3 8" stroke="${ST[3]}" stroke-width="1.500" fill="none" opacity=".5"/></g>`;
const stones=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse rx="46" ry="17" fill="#b0eebb" opacity=".35"/>${[[-26,-9,18],[2,-14,22],[28,-8,17],[-38,4,24],[38,5,22],[-14,12,20],[16,13,25]].map(([a,b,h])=>`<ellipse cx="${a+4}" cy="${b+1}" rx="10" ry="3.500" fill="#0b3f3c" opacity=".35"/><path d="M${a-6} ${b}l1-${h}q5-5 10 0l2 ${h}q-6 3-13 0z" fill="${ST[0]}"/><path d="M${a+1} ${b+1.5}V${b-h-3}q3 0 4 3l2 ${h}q-3 2-6 1.500z" fill="${ST[1]}"/>`).join('')}</g>`;
const OAK=[['#58b98a','#2b8068','#8adcab'],['#f0a04b','#c06a2e','#ffcb7d'],['#e8743f','#a8422c','#ffa56c']].map((c,i)=>`<symbol id="ok${i}" viewBox="-30 -64 64 76" overflow="visible"><ellipse cx="7" cy="1" rx="24" ry="8" fill="#0b3f3c" opacity=".35"/><path d="M-6 2Q-3-10-5-24H6Q5-10 9 3 0 6-6 2z" fill="#7a4a22"/><path d="M2 4Q3-10 2-24h4Q5-10 9 3z" fill="#4f2f14"/><path d="M-24-24a13 13 0 01-2-20 15 15 0 0118-17 16 16 0 0125 5 13 13 0 019 20 12 12 0 01-14 13Q-8-14-24-24z" fill="${c[0]}"/><path d="M12-60a14 14 0 015 4 13 13 0 019 20 12 12 0 01-14 13Q2-20-8-20 14-30 12-60z" fill="${c[1]}"/><path d="M-20-42a11 11 0 0111-12" stroke="${c[2]}" stroke-width="5" fill="none" stroke-linecap="round"/></symbol>`).join('');
const oak=(x,y,q,c)=>`<use href="#ok${c}" x="${(x-30*q).toFixed(0)}" y="${(y-64*q).toFixed(0)}" width="${(64*q).toFixed(1)}" height="${(76*q).toFixed(1)}"/>`;
const jag=(y,h,n,s)=>{let d=`M0 520V${y}`;for(let i=0;i<=n;i++){const x=W*i/n,r=Math.abs(Math.sin(i*2.7+s)*.6+Math.sin(i*1.3+s*2)*.4);d+=`L${(x-W/n*.5).toFixed(0)} ${(y-h*r*.35).toFixed(0)}L${x.toFixed(0)} ${(y-h*(.35+r*.65)).toFixed(0)}`}return d+`V520z`};
