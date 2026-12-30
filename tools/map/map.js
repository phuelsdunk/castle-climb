const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,$=i=>document.getElementById(i);
const {Chess}=(()=>{/*CHESS*/
return{Chess}})();
const T0=/*SIC*/,BOOK=/*BOOK*/,WORLD=/*WORLD*/,ME=/*ME*/,P=/*PIECES*/,ND=Object.fromEntries(T0.map(o=>[o.id,o]));
/*DRAW*/
// a place: drawing, name, what it is. Where it stands is worked out by world.mjs
const INFO={
0:['ship','Sicilian Harbour','Black answers on the side and keeps an eye on the centre. Everybody lands here.'],
72:['stall','Smith-Morra Gambit','White gives away a pawn to bring the pieces out fast. A market where the first one is free.'],
15:['low','Closed Sicilian','White keeps the centre shut and takes time.'],
50:['tower','Traditional','Black brings out a knight and waits.'],
21:['house','Alapin','White prepares a big pawn centre with a small pawn move.'],
110:['mill','Barmen','Black hits the centre at once, and the queen comes out early.'],
92:['house','Delayed Alapin','White prepares the big centre one move later.'],
64:['tents','Hyperaccelerated Dragon','Black moves the g-pawn already on move two. These dragon hunters are in a hurry.'],
94:['mill',"O'Kelly",'A small pawn move at the edge that sets a few traps.'],
10:['house','Pawn to e6','The eastern road. Black opens the way for a bishop.'],
2:['house','Pawn to d6','The middle road. It leads to Najdorf City and the big Dragon.'],
7:['house','Knight to c6','Across the river. From here you get to Pelican Bay and the small dragon.'],
32:['tower','Rossolimo',"White's bishop goes for the knight that guards the centre."],
85:['mill','Rossolimo Mill','Black gets the other bishop ready for the long diagonal.'],
102:['hill','Accelerated Dragon','A smaller dragon that tries to save a move.'],
133:['gate','Maróczy Bind','Two white pawns hold the centre like a wall.'],
142:['tents','Accelerated, Modern','White brings both knights and lets the dragon come.'],
129:['house','Löwenthal','The same idea as in Pelican Bay, a little sooner.'],
125:['pelican','Pelican Bay','The Lasker-Pelikan. Black chases a knight away and leaves a hole in the centre.'],
47:['onion','Moscow','White gives check with the bishop. Golden evenings under the domes.'],
106:['tower','Moscow Road','Black answers the check by putting a bishop in between.'],
101:['gate','Classical','Both black knights are out. An old stone gate on the river.'],
127:['tower','Richter-Rauzer',"White's bishop goes straight for a knight."],
59:['city','Najdorf City','The big city, and the most visited place in the north. Named after Miguel Najdorf.'],
126:['tents','English Attack',"White sets up camp and often storms forward on the king's side."],
132:['house','Opocensky','White places a bishop quietly and castles soon.'],
123:['volcano','The Dragon',"Black's pawns are said to look like a dragon, and the bishop breathes fire along the long diagonal."],
143:['tents','Yugoslav Attack',"White often castles on the other side and storms the dragon's lair."],
80:['tower','Taimanov','Black stays flexible: many roads are still open.'],
100:['iron','French Corner','A corner that feels like France.'],
99:['keep','Kan','A small pawn move keeps white pieces away.']};
const W=2496,H=3008,G={};for(const i in WORLD.at)G[i]=[...WORLD.at[i],0,0,...(INFO[i]||[])];
// r: a stretch of road between two stops, t: a tunnel, m: a magic gate
const ED=WORLD.ways;
const QUEST={2:['The broken cart','Win it back with a fork and the road is free.','fork',59],7:['The locked chest','One move opens it: checkmate.','mateIn1',125],21:["The farmer's riddle",'Something stands there without a guard.','hangingPiece',92],59:['Lost in the city','A piece has no way out. Go and get it.','trappedPiece',143],101:['The gatekeeper','Checkmate in two moves, and you may pass.','mateIn2',142]};
const node=i=>i[0]==='J',K=y=>.8+.24*(y-400)/2350,NM=i=>node(i)?'A crossing':G[i][5];
const sub=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y)||1;return[x/d,y/d]},of=(i,l=ED)=>l.filter(e=>e.a===i||e.b===i),other=(e,i)=>e.a===i?e.b:e.a;
const LAND=ED.filter(e=>e.k==='r'),wide=()=>11;
const strip=(e,x)=>{const l=[],q=[];e.pts.forEach((p,i)=>{const[dx,dy]=sub(e.pts[Math.max(0,i-1)],e.pts[Math.min(24,i+1)]),w=wide(e)/2*K(p[1])*(.95+.05*Math.sin(i*1.3+p[0]))+x;l.push(`${(p[0]-dy*w).toFixed(1)} ${(p[1]+dx*w*.88).toFixed(1)}`);q.unshift(`${(p[0]+dy*w).toFixed(1)} ${(p[1]-dx*w*.88).toFixed(1)}`)});return`M${l.join('L')}L${q.join('L')}z`};
const curve=l=>{let d=`M${l[0]}`;for(let i=1;i<l.length-1;i++)d+=`Q${l[i]} ${(l[i][0]+l[i+1][0])/2} ${(l[i][1]+l[i+1][1])/2}`;return d+`L${l.at(-1)}`};
const deck=(x,y,a,l,w,m)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M${-l} ${-w+6}h${2*l}v${2*w}h${-2*l}z" fill="#083f48" opacity=".35"/><path d="M${-l} ${-w}h${2*l}v${2*w}h${-2*l}z" fill="${m[0]}"/><path d="${Array.from({length:9},(_,i)=>`M${-l+(i+1)*l/5} ${-w}v${2*w}`).join('')}" stroke="${m[3]}" stroke-width="1.500" opacity=".45"/><path d="M${-l-3} ${-w}h${2*l+6}M${-l-3} ${w}h${2*l+6}" stroke="${m[1]}" stroke-width="5" stroke-linecap="round"/></g>`;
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
