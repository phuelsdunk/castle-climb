// The music. On the map every land has its own instruments (LAND) and its own real tunes of the Middle Ages (music-tunes.js): compose() arranges one, always in the same way. At a board the band plays (band.js, tunes.js).
// The notes are written, the instruments are real: recordings of single notes (NOTES), which the player below puts together.
import {TUNES} from './music-tunes.js';
import {band,BAND} from './band.js';
export const LEVEL=['Off','Quiet','Loud'];
const VOL=[0,.25,.6];
// pluck, solo, grand: who tells, who answers and who joins at the height, with the octaves up or down for each
const LAND=[
 /* a dance on the village green */ {pluck:['lute',0],solo:['recorder',1],grand:['shawm',0]},
 /* the leaping dance of Italy */ {pluck:['citole',0],solo:['vielle',0],grand:['shawm',0]},
 /* a song of the troubadours */ {pluck:['harp',0],solo:['vielle',0],grand:['flute',1]},
 /* pilgrims on their way over the mountains */ {pluck:['harp',0],solo:['vielle',0],grand:['horn',-1]},
 /* a hunt in the deep woods */ {pluck:['lute',0],solo:['flute',1],grand:['horn',-1]},
 /* fishermen, wind and waves */ {pluck:['lute',0],solo:['gurdy',0],grand:['recorder',1]},
 /* a caravan from the east */ {pluck:['oud',0],solo:['flute',1],grand:['shawm',0]},
 /* a dance at the queen's court */ {pluck:['psaltery',0],solo:['recorder',1],grand:['vielle',0]},
 /* a song by the fire */ {pluck:['harp',0],solo:['recorder',1],grand:['vielle',0]}],HIGH=['shawm','horn']; // the loud ones play without strings, as people did then
// how the strings and the drum go along, by the units in a bar. pat: [unit, 0 home, 1 fifth, 2 octave], drum: [unit, 0 deep, 1 high, 2 jingles]
const WAY={2:{pat:[[0,0],[1,1]],drum:[[0,0],[1,1],[1.5,2]]},3:{pat:[[0,0],[1,1],[2,2]],drum:[[0,0],[2,1]]},4:{pat:[[0,0],[1,1],[2,2],[3,1]],drum:[[0,0],[2,0],[3,1]]},6:{pat:[[0,0],[2,1],[3,2],[5,1]],drum:[[0,0],[3,1],[5,2]]},8:{pat:[[0,0],[2,1],[4,2],[6,1]],drum:[[0,0],[4,1],[6,2]]},12:{pat:[[0,0],[2,1],[3,2],[5,1],[6,0],[8,1],[9,2],[11,1]],drum:[[0,0],[3,1],[6,0],[9,1],[11,2]]}};
// a row of chances that is always the same for the same word
const dice=t=>{let h=[...t].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619),2166136261);return()=>{h=Math.imul(h^h>>>15,0x2c1b3c6d)+0x9e3779b9|0;const x=Math.imul(h^h>>>13,0x297a2d39);return((x^x>>>16)>>>0)/2**32}};
/* the tune of a land on the map. r: the land, n: how often it was played already. Returns {beat: seconds, len: beats, verses: where each begins and the last one ends (beats), home: the chord for leaving it early (t: which string, d: seconds), notes: [{t: beat, d: beats, p: pitch, v: loudness, i: instrument}]}.
 The tunes are real ones of the Middle Ages (music-tunes.js). Which one comes first, how high it lies, how fast it goes and its small turns belong to the land. It tells a tale: every verse has an open end and then
 a closed one, each time somebody joins, it gets dark, climbs, and comes home. Then it is quiet for a while */
const TALE={ // who: the voices of the tune. up: octaves, v: loudness, pace: how fast, drum: 0 none to 1 all, pluck: how loud the strings go along, two: a second voice
 dawn:{of:'half',who:['pluck'],v:.6,pace:.86,drum:0,pluck:0},
 theme:{of:'theme',who:['pluck'],v:.62,pace:.96,drum:0,pluck:.3},
 meet:{of:'other',who:['solo'],v:.6,pace:1,drum:.4,pluck:.4},
 again:{of:'theme',who:['solo'],v:.66,pace:1.02,drum:.7,pluck:.4,two:'pluck'},
 dark:{of:'dark',who:['solo'],low:1,v:.48,pace:.84,drum:0,pluck:.22},
 alone:{of:'dark',who:['pluck'],v:.6,pace:.8,drum:0,pluck:0},
 climb:{of:'climb',who:['pluck'],v:.6,to:.95,pace:1.04,drum:.8,pluck:.35},
 height:{of:'theme',who:['solo','grand'],v:.95,pace:1.08,drum:1,pluck:.5,two:'pluck'},
 feast:{of:'other',who:['grand'],v:.85,pace:1.08,drum:1,pluck:.5},
 home:{of:'half',who:['pluck'],v:.5,pace:.8,drum:0,pluck:.2,end:1}};
const PLOT=[['dawn','theme','again','dark','climb','height','feast','home'],['theme','meet','alone','again','climb','height','home'],['dawn','again','dark','climb','feast','height','home']];
const read=t=>t.split('|').map(b=>b.split(' ').map(q=>{const[p,d]=q.split('/');return[+p,+(d??1)]})),SONGS=TUNES.map(t=>({...t,bars:read(t.notes),low:t.two&&read(t.two)}));
export function compose(r,n=0){const own=dice('land/'+r),rnd=dice('land/'+r+'/'+n),mine=SONGS.filter(t=>t.land===r),S=mine[((own()*mine.length|0)+n)%mine.length],L=LAND[r],B=S.beats,W=WAY[B],up=(own()*5|0)-2,quick=.95+own()*.1,home=S.home+up,verses=[0],ground=home-12*Math.ceil((home-54)/12),notes=[]; // ground: home for the drone, below the tune
 const top=up+Math.max(...S.bars.flat().map(q=>q[0])),scale=[...new Set(S.bars.flat().filter(q=>q[0]).map(q=>q[0]%12))],inside=p=>scale.includes((p%12+12)%12),near=(p,d)=>{do p+=d;while(!inside(p));return p};
 // verse('1-3,6-7'): its bars behind each other. lead: how long the upbeat is
 const len=l=>l.reduce((a,q)=>a+q[1],0),verse=t=>{const ks=t.split(',').flatMap(g=>{const[a,b]=g.split('-').map(Number);return Array.from({length:b-a+1},(_,i)=>a-1+i)}),lay=bars=>{let t=0;return ks.flatMap(k=>bars[k]).flatMap(([p,d])=>{const o=[t,d,p];t+=d;return p?[o]:[]})},first=len(S.bars[ks[0]]);
  return{l:lay(S.bars),low:S.low&&lay(S.low),lead:first<B?first:0,long:len(ks.flatMap(k=>S.bars[k]))}};
 const parts=S.parts.split(' / ').map(p=>p.split(' ').map(verse)),pick=k=>parts[Math.min(k,parts.length-1)],made={theme:parts[0],other:pick(1),dark:pick(2),half:[parts[0].at(-1)]};
 // the climb: the beginning of the tune, each time a step higher
 {const s=parts[0][0],l=s.l.filter(q=>q[0]>=s.lead&&q[0]<s.lead+(B<4?2*B:B)),m=B<4?2*B:B;made.climb=[0,1].map(k=>({lead:0,long:4*m,l:[0,1,2,3].flatMap(b=>l.map(([t,d,p])=>{for(let i=k*2+b;i>0;i--)p=near(p,1);return[b*m+t-s.lead,d,p]}))}))}
 // small turns: a long note leans over to its neighbour before it goes on, another one each time
 const turn=(l,d)=>l.flatMap(([t,q,p],i)=>{const to=l[i+1]?.[2];return q>=2&&q<=4&&to&&to!==p&&d()<.4?[[t,q*.75,p],[t+q*.75,q*.25,near(p,to>p?1:-1)]]:[[t,q,p]]});
 let at=0;
 const put=(t,d,p,v,i,pace)=>notes.push({t:at+t/pace,d:d/pace,p,v:Math.min(1,v),i});
 for(const name of PLOT[n%PLOT.length]){const T=TALE[name],P=made[T.of],who=T.who.length>1&&HIGH.includes(L.grand[0])?['grand']:T.who,loud=who.some(w=>HIGH.includes(L[w][0])),string=loud?0:T.pluck;P.forEach((V,k)=>{const l=turn(V.l,name==='theme'?own:rnd),end=V.long,swell=x=>T.to?T.v+(T.to-T.v)*(k+x/end)/P.length:T.v*(.92+.12*Math.sin(Math.PI*x/end)),last=T.end&&k===P.length-1,beat=t=>Math.abs((t-V.lead)/B-Math.round((t-V.lead)/B))<.01;
   for(const w of who){const[i,u]=L[w],o=u>0&&top>74?0:u;for(const[t,d,p]of l)put(t,d*.97,p+up+12*(o-(T.low?1:0)),swell(t)*(beat(t)?1:.86)*(w==='grand'&&!loud?.8:1),i,T.pace)}
   // the second voice: its own if the tune has one, the same tune a bar later in a round, or else fifths and at the end the octave
   if(T.two&&!loud){const second=V.low||(S.round?V.l.map(([t,d,p])=>[t+B,d,p]).filter(q=>q[0]<end):V.l.filter(([t,d])=>beat(t)||d>=2).map(([t,d,p],i,a)=>[t,d,i<a.length-1&&inside(p-7)?p-7:p-12]));for(const[t,d,p]of second)put(t,d,p+up,swell(t)*.5,L[T.two][0],T.pace)}
   for(let x=V.lead;x<end;x+=B*2)for(const q of[0,7])put(x,Math.min(B*2,end-x),ground+q,(loud?.24:.17)*(T.v+.25),'drone',T.pace);
   for(let x=V.lead;x<end;x+=B){const m=x+B>=end;if(string)for(const[t,q]of W.pat)if(x+t<end&&(t===0||rnd()<.85))put(x+t,B-t,ground+[0,7,12][q],string*(t?.75:1.1),L.pluck[0],T.pace);
    if(T.drum&&!last)for(const[t,q]of W.drum)if(x+t<end&&(t===0||rnd()<T.drum)&&!(m&&t))put(x+t,1,[38,50,80][q],T.drum*[.34,.2,.1][q],'drum',T.pace)}
   at+=end/T.pace;verses.push(at);
   if(last){for(const q of[0,7,12])put(q/12,2*B,ground+q+(q?0:12),.5,L.pluck[0],T.pace);for(const q of[0,7])put(0,1.6*B,ground+q,.12,'drone',T.pace);at+=2*B/T.pace}})}
 const beat=60/(S.bpm*quick);return{beat,verses,home:[0,7,12].map((q,t)=>({t,d:2.5,p:ground+q,v:.4,i:L.pluck[0]})),len:at+(25+rnd()*30)/beat,notes:notes.sort((a,b)=>a.t-b.t)}}
/* ---- the instruments: recordings of real ones, band/<instrument>.mp3, made by tools/music. [note, where it starts, how long it is (seconds)]; in between the nearest one is played a little faster or slower */
export const NOTES={harp:[[46,.151,3],[50,3.201,3],[54,6.251,3],[58,9.301,3],[62,12.351,3],[66,15.401,3],[70,18.451,3],[74,21.501,3],[78,24.551,2.93],[82,27.533,1.92],[86,29.505,2.61]],psaltery:[[46,.151,2.6],[50,2.801,2.6],[54,5.451,2.6],[58,8.101,2.6],[62,10.751,2.6],[66,13.401,2.6],[70,16.051,2.6],[74,18.701,2.6],[78,21.351,2.6]],lute:[[40,.151,2.6],[44,2.801,2.6],[47,5.451,2.6],[52,8.101,2.6],[57,10.751,2.6],[59,13.401,2.6],[64,16.051,2.6],[68,18.701,1.56],[71,20.313,2.6],[76,22.963,1.43],[80,24.448,1.56],[82,26.061,1.55]],citole:[[50,.151,2.4],[54,2.601,2.4],[57,5.051,2.4],[62,7.501,2.4],[66,9.951,2.4],[69,12.401,2.4],[74,14.851,2.4],[78,17.301,2.4],[81,19.751,1.28]],recorder:[[60,.151,2],[65,2.201,2],[68,4.251,2],[72,6.301,2],[76,8.351,2],[80,10.401,2],[84,12.451,2]],flute:[[60,.151,2],[64,2.201,2],[69,4.251,2],[72,6.301,2],[76,8.351,2],[81,10.401,2],[84,12.451,2],[88,14.501,2],[93,16.551,2]],vielle:[[55,.151,2.3],[60,2.501,2.3],[64,4.851,2.3],[67,7.201,2.3],[72,9.551,2.3],[76,11.901,2.3],[79,14.251,2.3]],shawm:[[58,.151,1.8],[65,2.001,1.8],[70,3.851,1.8],[74,5.701,1.8],[77,7.551,1.8]],horn:[[46,.151,1.8],[53,2.001,1.8],[57,3.851,1.8],[60,5.701,1.8]],gurdy:[[58,.151,2.1],[62,2.301,2.1],[66,4.451,2.1],[70,6.601,2.1],[74,8.751,2.1]],drone:[[42,.151,5],[48,5.201,5],[52,10.251,5],[56,15.301,5],[60,20.351,5]],drum:[[38,.151,.6],[50,.801,.6],[80,1.451,.6]]};
const LIKE={oud:['lute',4]},BLOWN=['flute','recorder','vielle','shawm','horn','gurdy','drone']; // the oud is a lute with longer strings: the recording of a higher note, played slower
export function recordings(ac,at='band/'){const got={},busy={};
 // a click says where a file begins, because some browsers put a short silence before an MP3
 const load=i=>{i=LIKE[i]?.[0]??i;return busy[i]??=fetch(at+i+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((y,n)=>ac.decodeAudioData(b,y,n))).then(b=>{got[i]=[b,b.getChannelData(0).findIndex(v=>Math.abs(v)>.3)/b.sampleRate]},()=>{setTimeout(()=>delete busy[i],1e4)})};
 // plays a note of the band at a time, s: seconds in a beat. Nothing while its recording isn't there
 const strike=(o,t,to,s=1)=>{const[i,h]=LIKE[o.i]??[o.i,0],f=got[i];if(!f){load(i);return}
  const[p,from,len]=NOTES[i].reduce((a,b)=>Math.abs(b[0]-o.p-h)<Math.abs(a[0]-o.p-h)?b:a),r=2**((o.p-p)/12),n=ac.createBufferSource(),g=ac.createGain(),blown=BLOWN.includes(i),end=t+Math.min(len/r-.02,o.d*s+(blown?0:1.2)),v=o.v*(.92+Math.random()*.16);n.buffer=f[0];n.playbackRate.value=r;
  g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,Math.max(t,end-(o.f??(blown?.12:.3))));g.gain.linearRampToValueAtTime(0,end);n.connect(g).connect(to);n.start(t,f[1]+from);n.stop(end+.02)};
 return{load,strike,has:i=>!!got[LIKE[i]?.[0]??i]}}
// everybody who plays in a land, and the seconds of quiet between two lands
const who=r=>[...Object.values(LAND[r]).map(q=>q[0]),'drum','drone'],BREATH=1.8;
/* the player. level(): 0 off, 1 quiet, 2 loud. what(): what is going on at the board (band.js). play(r): the tune of a land, or without one the band. Whoever comes back to a land hears its tune go on with the verse where it was, and not the beginning again */
export function music(level,what){let ac,out,hall,want,now,rec,timer=0;const past={};
 const open=()=>{ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=0;out.connect(ac.destination);rec=recordings(ac);
  // the hall: a short echo from everywhere, which makes one room of all instruments
  const n=ac.sampleRate*1.7|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let w=0;for(let i=0;i<n;i++){w+=.35*(Math.random()*2-1-w);d[i]=w*Math.exp(-i/n*6)}}
  hall=ac.createConvolver();hall.buffer=b;const g=ac.createGain();g.gain.value=.5;hall.connect(g).connect(out)};
 // a little ahead, because a timer isn't exact
 const step=()=>{if(!now)return;
  if(now.need){if(now.need.every(rec.has)||ac.currentTime>now.wait)now.need=null;else{const d=ac.currentTime+.2-now.from;if(d>0){now.from+=d;now.t0+=d}return}} // it begins when the recordings are there
  if(now.next){while(now.t0<ac.currentTime+.5){now.t0=Math.max(now.t0,ac.currentTime+.05);const b=now.next();for(const o of b.notes)rec.strike(o,now.t0+o.t,now.g);now.t0+=b.sec}return}
  for(;;){const s=now.tune.beat;const o=now.tune.notes[now.i];
   if(now.till!=null&&(!o||o.t>=now.till)){const at=now.t0+now.till*s;if(at>ac.currentTime+.7)return;for(const q of now.tune.home)rec.strike(q,at+q.t*.12,now.g);begin(at);return}
   if(!o){const t=now.t0+now.tune.len*s;if(t>ac.currentTime+.7)return;now.t0=t;now.i=0;now.tune=compose(now.of,++now.n);continue}const at=now.t0+o.t*s;if(at>ac.currentTime+.7)return;now.i++;if(at>ac.currentTime-.05)rec.strike(o,Math.max(at,ac.currentTime),now.g,s)}};
 // the next tune. end: when the old one has come home; without it the old one fades out. A land goes on with the verse where one left it
 const begin=end=>{const t=ac.currentTime;if(now){const g=now.g;if(!now.next){const v=now.tune.verses,k=v.filter(q=>q*now.tune.beat<=(end??t)-now.t0+.01).length-1;past[now.of]=k<v.length-1?{n:now.n,k:Math.max(0,k)}:{n:now.n+1,k:0}}
   if(end==null){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(1,t);g.gain.linearRampToValueAtTime(0,t+.9)}setTimeout(()=>g.disconnect(),end==null?1200:7000)}
  const g=ac.createGain(),at=end!=null?end+BREATH:t+(now?1:.3),need=want==='board'?BAND:who(want);g.connect(out);g.connect(hall);need.forEach(rec.load);now={of:want,g,t0:at,need,from:at,wait:t+5};
  if(want==='board'){now.next=band(what);return}
  const{n,k}=past[want]??{n:0,k:0},T=compose(want,n),v=T.verses[k];Object.assign(now,{n,tune:T,i:T.notes.findIndex(o=>o.t>=v),t0:at-v*T.beat});if(k){g.gain.setValueAtTime(.3,at);g.gain.linearRampToValueAtTime(1,at+3)}};
 // from land to land the old tune first sings its verse to the end. Whoever comes back before that hears no change at all
 const change=()=>{if(!now||now.next||now.need||want==='board')return begin();
  const t=(ac.currentTime+.7-now.t0)/now.tune.beat;now.till??=now.tune.verses.find(v=>v>=t);if(now.till==null)begin();else who(want).forEach(rec.load)};
 const sync=()=>{const l=document.hidden?0:level();if(!l||want==null){clearInterval(timer);timer=0;if(ac?.state==='running'){out.gain.setTargetAtTime(0,ac.currentTime,.1);setTimeout(()=>{if(!timer)ac.suspend()?.catch(()=>{})},500)}return}
  if(!ac)return;if(ac.state!=='running')ac.resume()?.catch(()=>{});out.gain.setTargetAtTime(VOL[l],ac.currentTime,.25);if(now?.of!==want)change();else now.till=null;if(!timer){timer=setInterval(step,200);step()}};
 // phones allow sound only after a real touch
 const wake=()=>{if(!level())return;try{if(!ac)open();if(ac.state!=='running'||!timer)sync()}catch{}};for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,wake,{passive:true});
 document.addEventListener('visibilitychange',sync);
 return{play(r='board'){if(want===r)return;want=r;sync()},sync(){try{if(level()&&!ac)open();sync()}catch{}}}}
