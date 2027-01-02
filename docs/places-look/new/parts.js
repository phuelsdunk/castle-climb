// Drawings that are not in the app yet, added to art/draw.js by make.mjs: first the people, then the things
//PEOPLE
// body of a fighter, looking right: head: helm, hood, viking, cap, crest
const HEAD={helm:c=>P('M-9 -52 C-10 -68 10 -68 9 -52Z','s')+L('M0 -57 H9 M5 -52 V-62',1.6)+P('M-2 -65 C-16 -74 -18 -60 -14 -56 C-12 -62 -8 -62 -2 -62Z',c,{flat:1}),
 face:c=>E(0,-57,9,9.5,'#e5bd94',{nohatch:1})+eye(5,-57,1.4),
 hood:c=>HEAD.face()+P('M6 -66 C-4 -74 -14 -66 -12 -48 L-3 -47 C-6 -56 -2 -62 6 -66Z',c,{nohatch:1})+P('M4 -67 C-8 -76 -18 -72 -22 -62 L-10 -64Z',c,{flat:1}),
 viking:c=>HEAD.face()+P('M-4 -50 C-2 -38 8 -40 10 -52 C6 -49 2 -49 -4 -50Z','o',{nohatch:1})+P('M-10 -59 C-10 -73 10 -73 10 -59Z','s')+P('M-9 -64 C-18 -64 -20 -72 -18 -78 C-15 -72 -11 -71 -7 -70Z','w',{flat:1})+P('M9 -64 C18 -64 20 -72 18 -78 C15 -72 11 -71 7 -70Z','w',{flat:1}),
 cap:c=>HEAD.face()+P('M-14 -62 C-8 -74 12 -74 15 -61 C6 -65 -4 -65 -14 -62Z',c)+K('M-6 -69 C-14 -78 -20 -76 -24 -70',2.4,'w'),
 crest:c=>HEAD.face()+P('M-10 -56 C-11 -71 10 -71 10 -58 L4 -58 L2 -52 L-9 -50Z','y')+P('M-15 -60 C-16 -80 8 -82 12 -68 C4 -72 -6 -70 -10 -58Z',c,{flat:1})};
const bod=(c,c2,h)=>leg(-5,0,20,'s',7)+leg(6,0,20,'s',7)+P('M-12 -46 C-10 -52 10 -52 12 -46 L11 -16 L-11 -16Z',c,{nohatch:1})+P('M0 -49 L12 -46 L11 -16 L0 -16Z',c2,{nohatch:1})+HEAD[h](c);
const arm=(x,y,c='s')=>K(`M7 -42 L${x} ${y}`,4,c),shd=c=>P('M-16 -44 L-1 -44 C0 -30 -4 -24 -9 -20 C-15 -24 -17 -32 -16 -44Z',c,{nohatch:1});
const pole=(x,y,t,l,c='n')=>K(`M${x} ${y} l${f1(l*Math.cos(t))} ${f1(-l*Math.sin(t))}`,2.8,c);
const tip=(x,y,t,l,s)=>`<g transform="translate(${f1(x+l*Math.cos(t))} ${f1(y-l*Math.sin(t))}) rotate(${f1(90-t*57.3)})">${s}</g>`;
const ARMS={
 sword:(c,c2)=>arm(19,-42)+V('19,-45 45,-62 47,-59 22,-40','e',{flat:1})+L('M16 -48 L24 -37',3,'y')+shd(c2),
 axe:(c,c2)=>pole(14,-30,1.05,44)+tip(14,-30,1.05,40,P('M0 -2 C8 -8 16 -14 20 -14 C22 -2 22 6 20 16 C14 12 8 8 0 7Z','e',{nohatch:1}))+arm(20,-41)+`<g transform="translate(-9 -32)">${E(0,0,11,12,c2,{nohatch:1})+E(0,0,3.5,4,'y',{flat:1})}</g>`,
 bow:(c,c2)=>K('M22 -70 C40 -60 40 -30 22 -18',2.8,'n')+L('M22 -70 L8 -44 L22 -18',1.1)+K('M6 -44 H40',1.6,'c')+V('40,-48 49,-44 40,-40','e',{flat:1})+arm(33,-44,'n')+K('M4 -43 L8 -44',4,'n')+g('rotate(18 -10 -36)',R(-16,-50,7,24,'n',{nohatch:1})+L('M-15 -50 v-8 M-11 -50 v-9',2,'r')),
 spear:(c,c2)=>pole(-22,-28,.22,76)+tip(-22,-28,.22,76,P('M-5 2 Q-6 -6 0 -18 Q6 -6 5 2Z','e',{flat:1}))+arm(16,-37)+shd(c2),
 hammer:(c,c2)=>pole(8,-26,.95,50)+tip(8,-26,.95,50,R(-13,-9,26,15,'d',{nohatch:1}))+arm(18,-38)+K('M-7 -42 L10 -30',4,'s'),
 staff:(c,c2)=>pole(-14,-18,.62,76,'n')+arm(20,-42,c)+K('M-6 -42 L4 -32',4,c),
 flail:(c,c2)=>pole(14,-34,1.1,26)+L('M26 -57 Q34 -66 42 -56',2.2)+rep(8,i=>L(`M43 -50 l${f1(11*Math.cos(i*.785))} ${f1(11*Math.sin(i*.785))}`,2.4))+E(43,-50,7.5,7.5,'d',{nohatch:1})+arm(17,-38)+shd(c2),
 halberd:(c,c2)=>pole(0,-8,1.05,84)+tip(0,-8,1.05,76,P('M0 -4 C7 -9 13 -9 17 -12 C19 -2 19 5 17 11 C12 7 7 6 0 7Z','e',{nohatch:1})+V('-3,-7 0,-24 3,-7','e',{flat:1})+V('0,-2 -10,1 0,5','e',{flat:1}))+arm(17,-38)+K('M-7 -42 L6 -22',4,'s'),
 crossbow:(c,c2)=>R(8,-46,26,5,'n',{nohatch:1})+K('M31 -58 C36 -50 36 -38 31 -29',2.8,'q')+L('M31 -58 L16 -44 L31 -29',1.1)+K('M18 -47 H42',1.5,'c')+V('42,-51 50,-47 42,-43','e',{flat:1})+arm(18,-40,'n'),
 rapier:(c,c2)=>arm(22,-44,c)+L('M22 -44 L60 -56',3.4)+L('M22 -44 L60 -56',1.5,'e')+P('M19 -50 C27 -50 29 -42 24 -38Z','y',{flat:1})+K('M-7 -43 C-18 -44 -20 -52 -14 -58',4,c),
 trident:(c,c2)=>pole(-20,-26,.24,70)+tip(-20,-26,.24,70,L('M-8 -16 V-4 Q0 2 8 -4 V-16 M0 2 V-18',3.6)+L('M-8 -16 V-4 Q0 2 8 -4 V-16 M0 2 V-18',1.6,'y'))+arm(16,-37,'#e5bd94')+shd(c2),
 net:(c,c2)=>arm(18,-48,'#e5bd94')+P('M16 -50 C30 -66 48 -58 50 -40 C44 -30 32 -26 26 -28 C26 -38 22 -44 16 -50Z','c',{flat:1})+L('M20 -52 L42 -30 M27 -58 L48 -36 M36 -59 L24 -36 M45 -54 L28 -29 M50 -44 L36 -28',1)};
const who=(w,h,c,c2)=>bod(c,c2,h)+ARMS[w](c,c2);
const duel=(w,h,a,b,d=34,k=1.05)=>{const[w1,w2]=w.split('+'),[h1,h2]=h.split('+');return E(0,-4,124,24,'c',{nohatch:1,tex:'dot',w:1.4})+g(`translate(${-d} 0) scale(${k})`,who(w1,h1,a,'w'))+g(`translate(${d} 0) scale(${-k} ${k})`,who(w2||w1,h2||h1,b,'y'))};
const beard=(c,l)=>P(`M-5 -51 C-4 ${-51+l} 9 ${-51+l} 11 -52 C6 -49 1 -49 -5 -51Z`,c,{nohatch:1});
HEAD.wizard=()=>HEAD.face()+beard('w',26)+P('M-15 -62 L14 -63 L-6 -96Z','b')+ball(-2,-72,2);
HEAD.odin=()=>HEAD.face()+beard('e',20)+P('M-19 -60 C-8 -66 10 -66 19 -61 C12 -66 10 -76 0 -76 C-10 -76 -11 -66 -19 -60Z','d')+L('M2 -60 L9 -54',2);
HEAD.king=()=>HEAD.face()+beard('o',22)+V('-10,-62 -12,-76 -5,-69 0,-79 5,-69 12,-76 10,-62','y',{nohatch:1});
HEAD.green=()=>E(0,-57,9,9.5,'l',{nohatch:1})+eye(5,-57,1.4)+beard('g',20)+rep(5,i=>E(-9+i*4.5,-67-(i%2)*2,4,4,'v',{nohatch:1,w:1.2}));
HEAD.turban=c=>HEAD.face()+P('M-12 -60 C-15 -76 14 -78 13 -60 C6 -64 -4 -64 -12 -60Z',c,{nohatch:1})+ball(3,-68,2.6);
HEAD.troll=()=>E(0,-57,12,11,'s',{nohatch:1})+eye(6,-58,1.6)+E(12,-55,4,3.4,'s',{flat:1})+P('M-12 -58 C-18 -78 12 -80 10 -65 C2 -69 -5 -66 -8 -52Z','q',{nohatch:1})+V('4,-50 7,-54 9,-50','w',{flat:1,w:1});
ARMS.none=c=>arm(4,-28,c);ARMS.pray=c=>arm(19,-46,c);
ARMS.wand=c=>pole(20,-4,1.57,62)+ball(20,-69,4.5)+arm(19,-38,c);
ARMS.pipe=c=>K('M9 -52 L32 -44',3.4,'n')+arm(23,-47,c)+K('M-4 -41 L16 -46',4,c)+L('M36 -58 v-12 l7 -2 v11',1.6)+eye(34,-58,2.4)+eye(41,-61,2.4);
ARMS.club=c=>K('M17 -38 L34 -66',8,'n')+arm(18,-38,c);
ARMS.down=c=>V('17,-36 23,-36 21,-2 19,-2','e',{flat:1})+L('M12 -37 H28',3,'y')+arm(20,-40,c);

HEAD.cook=()=>HEAD.face()+P('M-10 -63 C-22 -72 -12 -84 -4 -79 C0 -88 12 -84 11 -77 C20 -74 16 -64 10 -63Z','w',{nohatch:1});
HEAD.hat=c=>HEAD.face()+P('M-18 -61 C-8 -65 8 -65 18 -61 L10 -65 C10 -80 -10 -80 -10 -65Z',c,{nohatch:1});
HEAD.monk=()=>HEAD.face()+P('M-10 -56 C-12 -70 12 -70 10 -60 C4 -65 -4 -64 -5 -54Z','q',{flat:1});
HEAD.straw=()=>HEAD.face()+P('M-20 -60 L20 -60 L8 -65 L5 -75 L-5 -75 L-8 -65Z','c',{nohatch:1});
HEAD.judge=()=>P('M-13 -44 C-18 -74 14 -76 11 -62 L4 -60 L-4 -44Z','w',{nohatch:1})+E(2,-57,8,9,'#e5bd94',{nohatch:1})+eye(6,-57,1.4)+P('M-10 -66 C-6 -74 8 -74 10 -66Z','k',{flat:1});
HEAD.lady=c=>P('M-12 -36 C-18 -74 14 -74 11 -58 L4 -60 L-2 -36Z','o',{nohatch:1})+E(2,-57,8,9,'#e5bd94',{nohatch:1})+eye(6,-57,1.4)+P('M-9 -64 C-6 -74 10 -74 10 -64Z',c,{flat:1});
HEAD.queen=()=>HEAD.lady('o')+V('-9,-63 -10,-76 -4,-70 1,-79 6,-70 12,-76 11,-63','y',{nohatch:1});
HEAD.prince=()=>HEAD.face()+P('M-10 -54 C-13 -72 12 -72 10 -61 C4 -64 -4 -62 -6 -52Z','n',{nohatch:1})+V('-9,-64 -9,-73 -4,-69 0,-75 5,-69 9,-73 9,-64','y',{flat:1});
HEAD.jester=(c,d)=>HEAD.face()+P('M-10 -58 C-14 -66 -20 -76 -30 -70 C-24 -84 -6 -84 0 -72Z',c,{nohatch:1})+P('M10 -60 C14 -68 20 -76 30 -68 C24 -84 6 -84 0 -72Z','g',{nohatch:1})+ball(-30,-69,3)+ball(30,-67,3);
ARMS.saber=(c,c2)=>arm(19,-42)+P('M20 -46 C32 -48 44 -58 46 -74 C54 -56 40 -40 22 -39Z','e',{flat:1})+L('M16 -48 L24 -36',3,'y')+`<g transform="translate(-9 -32)">${E(0,0,10,11,c2,{nohatch:1})+E(0,0,3,3.5,'y',{flat:1})}</g>`;
ARMS.fork=c=>pole(-16,-20,.5,68)+tip(-16,-20,.5,68,L('M-7 -18 V-4 Q0 2 7 -4 V-18 M0 2 V-20',3.8)+L('M-7 -18 V-4 Q0 2 7 -4 V-18 M0 2 V-20',1.6,'e'))+arm(18,-38,c)+K('M-6 -42 L2 -30',4,c);
ARMS.oar=c=>pole(-12,-14,.8,58)+tip(-12,-14,.8,58,P('M-3 2 C-10 -6 -8 -24 0 -28 C8 -24 10 -6 3 2Z','n',{nohatch:1}))+arm(18,-40,c)+K('M-6 -42 L2 -28',4,c);
ARMS.dagger=c=>arm(20,-46,c)+V('20,-50 36,-54 21,-44','e',{flat:1})+L('M18 -52 L23 -42',2.6,'y')+K('M-8 -42 L-16 -30',4,c);
ARMS.fists=()=>K('M6 -42 L20 -50',4,'#e5bd94')+E(23,-52,5,5,'#e5bd94',{nohatch:1})+K('M-4 -40 L12 -38',4,'#e5bd94')+E(15,-39,5,5,'#e5bd94',{nohatch:1});
ARMS.lamp=c=>arm(22,-50,c)+L('M22 -50 v6',1.4)+R(16,-44,13,15,'y',{nohatch:1,w:1.5})+V('14,-44 31,-44 22,-51','d',{flat:1})+L('M22 -40 q-4 5 0 9 q4 -4 0 -9',1.2,'m');
ARMS.ladle=c=>pole(18,-42,1.2,20)+E(27,-62,6,5,'d',{nohatch:1})+arm(18,-42,c);
ARMS.scroll=c=>arm(16,-36,c)+R(12,-52,22,22,'w',{nohatch:1,w:1.5})+L('M16 -46 h14 M16 -41 h14 M16 -36 h9',1)+K('M10 -52 H36',3,'w')+K('M10 -30 H36',3,'w');
ARMS.lance=(c,c2)=>K('M-26 -30 L66 -56',3.2,c)+V('64,-60 80,-60 67,-52','e',{flat:1})+arm(16,-40)+shd(c2);
ARMS.look=c=>arm(14,-54,c)+V('10,-60 38,-66 38,-54 10,-52','y',{nohatch:1,w:1.4});
ARMS.rod=c=>L('M18 -38 C30 -60 46 -76 62 -78 V-40',1.6)+K('M14 -34 L30 -58',2.6,'n')+arm(18,-40,c);
ARMS.cut=()=>arm(19,-42)+V('19,-45 45,-62 47,-59 22,-40','e',{flat:1})+L('M16 -48 L24 -37',3,'y')+P('M-10 -47 C-30 -40 -34 -20 -30 -6 L-12 -14Z','r',{nohatch:1});
ARMS.smith=c=>pole(16,-34,1.2,30)+tip(16,-34,1.2,28,R(-11,-7,22,12,'d',{nohatch:1}))+arm(18,-40,c)+P('M-8 -40 H8 V-14 H-8Z','q',{flat:1});
ARMS.toast=c=>L('M18 -40 L-26 -26 M-26 -26 l-10 -2 M-26 -26 l-8 6',2.6)+arm(18,-40,c)+R(-46,-34,14,12,'c',{nohatch:1});
ARMS.stick=c=>K('M21 0 V-52',2.6,'n')+arm(20,-36,c);
ARMS.glove=c=>arm(20,-50,c);
const DRESS=new Set(['lady','queen','maid']);
// every keeper: [what the hands hold, the head, colours, size]
const KEEP={cook:['ladle','cook','r','w'],herald:['scroll','cap','b','y'],squire:['pray','face','n','w'],guard:['halberd','helm','r','w'],monk:['scroll','monk','n','n'],hunter:['stick','hood','g','n'],wizard:['wand','wizard','b','b'],piper:['pipe','cap','r','y'],
 tamer:['trident','crest','r','w'],rogue:['dagger','hood','k','r'],traveller:['stick','hat','r','g'],page:['none','face','b','w'],spartan:['spear','crest','r','y'],judge:['scroll','judge','k','r'],robin:['bow','hood','g','g'],farmer:['fork','straw','b','c'],
 lancelot:['sword','helm','r','w'],martin:['cut','helm','r','w'],fisher:['rod','straw','b','w'],sleepy:['none','helm','n','s'],smith:['smith','face','n','o'],king:['down','king','r','y'],crossbowman:['crossbow','cap','d','r'],tell:['crossbow','hood','n','g'],
 viking:['axe','viking','r','n'],troll:['club','troll','n','q',1.5],lancer:['lance','helm','b','y'],odin:['spear','odin','d','b'],rower:['oar','straw','b','w'],watchman:['look','hat','b','y'],harpooner:['spear','hat','b','w'],lampman:['lamp','hood','d','k'],
 mahout:['none','turban','o','w'],turbanguard:['spear','turban','t','w'],spearman:['spear','turban','g','w'],lady:['glove','lady','r','w'],maid:['pray','lady','w','b'],prince:['sword','prince','b','y'],queen:['down','queen','p','y'],toaster:['toast','cook','r','w'],greenknight:['axe','green','g','v',1.25],jester:['glove','jester','r','g']};
const keeper=(k,a,b,slab)=>{const[w,h,c0,d0,z=1]=KEEP[k],c=a||c0,d=b||d0;return(slab?E(0,-1,42*z,9*z,'s',{nohatch:1,w:1.5})+E(0,-2,33*z,6*z,'e',{flat:1,w:1}):'')+g(`scale(${1.05*z})`,DRESS.has(k)?P('M-7 -47 L8 -47 L10 -32 L19 0 L-18 0 L-10 -32Z',c,{nohatch:1})+P('M1 -47 L8 -47 L10 -32 L19 0 L6 0Z',d,{flat:1,w:1.2})+HEAD[h](d)+ARMS[k==='queen'?'glove':w](c,d):who(w,h,c,d))};
// every way to fight: [weapon, head, how far apart]
const DUELS={swords:['sword','helm',40],axes:['axe','viking',38],bows:['bow','hood',70],spears:['spear','crest',54],hammers:['hammer','helm',42],staffs:['staff','hood',42],flails:['flail','helm',64],halberds:['halberd','cap',42],crossbows:['crossbow','cap',66],rapiers:['rapier','cap',52],nets:['trident+net','crest+face',54],mixed:['axe+sword','viking+helm',40],sabers:['saber','turban',50],forks:['fork','straw',46],oars:['oar','straw',44],daggers:['dagger','hood',40],clubs:['club','hat',42],fists:['fists','face',46]};
//THINGS
sleeper:(a='v',b='r')=>P('M2 -46 C10 -84 50 -92 84 -78 L70 -66 L78 -50 L58 -50 L56 -36Z',b)+L('M4 -46 L78 -78 M16 -44 L74 -52',1.5)+P('M-34 2 C-52 -28 -28 -52 8 -50 C48 -48 66 -24 60 2Z',a,{tex:'tile'})+K('M58 -4 C84 -2 92 8 66 8 L-10 8',9,a)+P('M-84 2 L-82 -10 L-60 -16 C-54 -32 -26 -32 -22 -12 L-24 4Z',a)+V('-40,-26 -24,-42 -30,-22','c',{flat:1})+V('-50,-26 -42,-44 -40,-24','c',{flat:1})+L('M-52 -14 q5 4 10 0',2.2)+eye(-76,-8,1.4)+L('M-92 -34 h9 l-9 10 h9 M-76 -54 h12 l-12 13 h12',2.2),
keeper:(a,b,o)=>keeper(Object.keys(KEEP).find(k=>o[k]),!o.bare),
swordstone:()=>g('translate(0 -40)',P('M-5 6 L5 6 L5 -44 L-5 -44Z','e',{nohatch:1})+R(-19,-50,38,6,'y',{nohatch:1})+R(-4,-66,8,16,'m',{nohatch:1})+ball(0,-70,5))+P('M-46 0 C-50 -22 -32 -40 -12 -38 L14 -40 C34 -38 48 -18 44 0Z','s')+L('M-20 -14 l10 6 M14 -26 l8 8'),
easel:()=>L('M-18 0 L-4 -70 M18 0 L4 -70 M0 -66 V-4',3.4,'n')+R(-24,-62,48,36,'w',{nohatch:1})+P('M-20 -30 L-6 -48 L4 -36 L10 -42 L20 -30Z','g',{flat:1,w:1})+ball(12,-53,4),
swordstone:()=>g('translate(0 -40)',P('M-5 6 L5 6 L5 -44 L-5 -44Z','e',{nohatch:1})+R(-19,-50,38,6,'y',{nohatch:1})+R(-4,-66,8,16,'m',{nohatch:1})+ball(0,-70,5))+P('M-46 0 C-50 -22 -32 -40 -12 -38 L14 -40 C34 -38 48 -18 44 0Z','s')+L('M-20 -14 l10 6 M14 -26 l8 8'),
easel:()=>L('M-18 0 L-4 -70 M18 0 L4 -70 M0 -66 V-4',3.4,'n')+R(-24,-62,48,36,'w',{nohatch:1})+P('M-20 -30 L-6 -48 L4 -36 L10 -42 L20 -30Z','g',{flat:1,w:1})+ball(12,-53,4),
duel:(a='r',b='b',o)=>{const k=Object.keys(DUELS).find(k=>o[k]);if(!k)throw Error('no such fight');return duel(DUELS[k][0],DUELS[k][1],a,b,DUELS[k][2])},
keeper:(a,b,o)=>{const k=Object.keys(KEEP).find(k=>o[k]);if(!k)throw Error('no such keeper '+Object.keys(o));return keeper(k,a,b,!o.bare)},
woodhorse:()=>R(-46,-10,92,7,'q',{nohatch:1})+E(-32,-3,9,9,'n')+E(32,-3,9,9,'n')+rep(4,i=>R(-38+i*22+(i>1?2:0),-44,8,36,'n',{tex:'plank'}))+P('M-44 -44 L-42 -78 L22 -80 L40 -116 L62 -112 L74 -94 L66 -86 L50 -92 L44 -44Z','n',{tex:'plank'})+V('22,-80 30,-108 40,-116 38,-96','q',{flat:1})+V('36,-114 40,-128 46,-115','n',{flat:1})+eye(56,-102,2.2)+L('M-43 -76 C-58 -70 -58 -50 -54 -42',4,'q')+R(-20,-72,24,20,'k',{flat:1})+L('M-20 -72 L-30 -60 V-42 L-20 -52',1.6)+E(-8,-60,5,5.5,'#e5bd94',{flat:1})+P('M-14 -62 C-14 -70 -2 -70 -2 -62Z','y',{flat:1})+eye(-6,-60,1),
pit:()=>E(0,-10,74,22,'k',{flat:1,w:2})+g('translate(0 4) scale(.8)',T.tiger('o',undefined,{}))+P('M-74 -10 C-74 16 74 16 74 -10 C60 4 -60 4 -74 -10Z','c',{nohatch:1,w:2})+rep(5,i=>L(`M${-84+i*5} ${-22-i*3} l30 -8`,2.4,'n'))+rep(4,i=>L(`M${52+i*7} ${-34+i*4} l30 6`,2.4,'n')),
applepost:()=>R(-5,-52,10,52,'n',{tex:'log'})+R(-15,-57,30,6,'n',{nohatch:1})+E(0,-67,10,10,'r',{nohatch:1})+L('M0 -76 q2 -6 6 -7',2)+g('translate(-40 -67) rotate(90) scale(.62)',g('translate(0 0)',T.arrow('n','b',{}))),
swordbridge:()=>V('-100,-7 84,-7 102,-1 84,5 -100,5','e',{nohatch:1})+L('M-98 -1 H92',1.2)+R(-106,-20,8,38,'y',{nohatch:1})+R(-132,-5,26,9,'m',{nohatch:1})+ball(-136,-1,6),
