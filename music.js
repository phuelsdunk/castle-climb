// The music. On the map every land has its own instruments (LAND) and its own real tunes of the Middle Ages (music-tunes.js): compose() arranges one, always in the same way. At a board the band plays (band.js, tunes.js).
// Nothing is recorded: the player below plucks, blows and strikes every note. A string is a real string worked out step by step (Karplus and Strong, 1983), not an electronic tone.
import {TUNES} from './music-tunes.js';
import {band,soft} from './band.js';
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
/* the tune of a land on the map. r: the land, n: how often it was played already. Returns {beat: seconds, len: beats, notes: [{t: beat, d: beats, p: pitch, v: loudness, i: instrument}]}.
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
export function compose(r,n=0){const own=dice('land/'+r),rnd=dice('land/'+r+'/'+n),mine=SONGS.filter(t=>t.land===r),S=mine[((own()*mine.length|0)+n)%mine.length],L=LAND[r],B=S.beats,W=WAY[B],up=(own()*5|0)-2,quick=.95+own()*.1,home=S.home+up,ground=home-12*Math.ceil((home-54)/12),notes=[]; // ground: home for the drone, below the tune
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
   at+=end/T.pace;
   if(last){for(const q of[0,7,12])put(q/12,2*B,ground+q+(q?0:12),.5,L.pluck[0],T.pace);for(const q of[0,7])put(0,1.6*B,ground+q,.12,'drone',T.pace);at+=2*B/T.pace}})}
 const beat=60/(S.bpm*quick);return{beat,len:at+(25+rnd()*30)/beat,notes:notes.sort((a,b)=>a.t-b.t)}}
/* ---- the instruments: one recording for every few half tones, worked out when it is first needed */
const RATE=32000,STR={lute:[2.2,.55,.18,.994],citole:[1.4,.8,.12,.992],harp:[3,.3,.35,.997],psaltery:[2.6,.95,.1,.9965],oud:[1.8,.4,.14,.993]}; // seconds, how bright, where it is plucked, how long it rings
const string=(f,[sec,bright,at,ring],rnd)=>{const n=RATE*sec|0,out=new Float32Array(n),N=RATE/f,m=Math.floor(N-.5),frac=N-.5-m,line=new Float32Array(m+2);let low=0,sum=0;
 for(let i=0;i<m;i++){low+=bright*(rnd()*2-1-low);line[i]=low}for(const v of line)sum+=v/m;const src=line.map((v,i)=>v-sum-(line[(i-Math.max(1,at*m|0)+m)%m]-sum)*.8);
 const buf=new Float32Array(n+m+2);buf.set(src.subarray(0,m));const keep=ring**(220/f*.7+.3);
 for(let i=m+1;i<n+m;i++){const a=buf[i-m],b=buf[i-m-1],q=i-m-2>=0?buf[i-m-2]:0,x=a*(1-frac)+b*frac,y=b*(1-frac)+q*frac;buf[i]=(i<m?buf[i]:0)+keep*.5*(x+y)}
 for(let i=0;i<n;i++)out[i]=buf[i]*Math.min(1,(n-i)/(RATE*.2));return out};
// blown and bowed: a few overtones, a slow start, a little breath and a gentle wave in the pitch. [overtones, seconds to start, breath, wave]
const AIR={flute:[[1,.32,.12,.04],.07,.05,.004],recorder:[[1,.12,.22,.03,.05],.04,.035,.002],vielle:[[1,.7,.5,.42,.3,.2,.17,.12,.08],.09,.02,.004],shawm:[[.5,.8,1,.7,.55,.35,.2,.12],.03,.012,.003],horn:[[1,.75,.4,.2,.1,.05],.09,.01,.001],gurdy:[[1,.6,.8,.35,.5,.25,.3,.15,.12],.05,.02,.002],drone:[[1,.55,.4,.2,.18,.08],.5,.012,.001]};
const air=(f,[over,rise,breath,wave],rnd)=>{const n=RATE*4,out=new Float32Array(n),one=Float32Array.from({length:2048},(_,i)=>over.reduce((a,v,k)=>f*(k+1)<RATE*.45?a+v*Math.sin(2*Math.PI*i*(k+1)/2048):a,0));let ph=0,w=0;for(let i=0;i<n;i++){const t=i/RATE;ph+=f/RATE*(1+wave*Math.min(1,t*1.5)*Math.sin(t*32));w+=.12*(rnd()*2-1-w);out[i]=(w*breath*6+one[ph*2048&2047])*Math.min(1,t/rise)}return out};
const drum=(f,rnd)=>{if(f>600){let q=0;return Float32Array.from({length:RATE*.25|0},(_,i)=>{const x=rnd()*2-1,y=x-q;q=x;return y*Math.exp(-i/RATE*22)})} // the jingles of a tambourine
 const n=RATE*.5|0,out=new Float32Array(n);let ph=0,w=0;for(let i=0;i<n;i++){const t=i/RATE;ph+=f*(1+1.2*Math.exp(-t*40))/RATE;w+=.2*(rnd()*2-1-w);out[i]=Math.sin(2*Math.PI*ph)*Math.exp(-t*11)+w*1.2*Math.exp(-t*50)}return out};
const hz=p=>440*2**((p-69)/12);
// a tone of an instrument, as loud as every other one
export const tone=(i,p)=>{const rnd=dice(i+p),f=hz(p),d=i==='drum'?drum(f,rnd):STR[i]?string(f,STR[i],rnd):air(f,AIR[i],rnd);let s=0;const m=Math.min(d.length,RATE*.6);for(let k=0;k<m;k++)s+=d[k]*d[k];const g=.16/Math.sqrt(s/m);for(let k=0;k<d.length;k++)d[k]=.6*Math.tanh(d[k]*g/.6);return d}; // rounded, so that a pluck doesn't stick out
/* the player. level(): 0 off, 1 quiet, 2 loud. what(): what is going on at the board (band.js). play(r): the tune of a land, or without one the band. Whoever comes back to a land hears its tune go on where it was, and not the beginning again */
export function music(level,what){let ac,out,hall,want,now,timer=0;const tones={},past={};
 const sample=(i,p,s)=>{const q=i==='drum'?p:Math.round(p/3)*3,k=i+q+(s?'~':''),fresh=!tones[k];if(fresh){const d=s?soft(i,tone(i,q)):tone(i,q),b=ac.createBuffer(1,d.length,RATE);b.copyToChannel(d,0);tones[k]=b}return[tones[k],2**((p-q)/12),fresh]};
 const open=()=>{ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=0;out.connect(ac.destination);
  // the hall: a short echo from everywhere, which makes one room of all instruments
  const n=ac.sampleRate*1.7|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let w=0;for(let i=0;i<n;i++){w+=.35*(Math.random()*2-1-w);d[i]=w*Math.exp(-i/n*6)}}
  hall=ac.createConvolver();hall.buffer=b;const g=ac.createGain();g.gain.value=.5;hall.connect(g).connect(out)};
 const strike=(o,at,s,to)=>{const[b,r]=sample(o.i,o.p,!!now.next),n=ac.createBufferSource(),g=ac.createGain(),blown=!!AIR[o.i],end=at+(blown?Math.min(b.duration/r-.05,o.d*s):Math.min(b.duration/r,o.d*s+1.2)),v=o.v*(.92+Math.random()*.16);n.buffer=b;n.playbackRate.value=r;
  g.gain.setValueAtTime(v,at);g.gain.setValueAtTime(v,Math.max(at,end-(o.f??(blown?.12:.3))));g.gain.linearRampToValueAtTime(0,end);n.connect(g).connect(to);n.start(at);n.stop(end+.02)};
 // a little ahead, because a timer isn't exact
 const step=()=>{if(!now)return;if(now.next){while(now.t0<ac.currentTime+.5){now.t0=Math.max(now.t0,ac.currentTime+.05);const b=now.next();for(const o of b.notes)strike(o,now.t0+o.t,1,now.g);now.t0+=b.sec;now.ahead=b.ahead}
   for(let o;o=now.ahead.pop();)if(sample(o.i,o.p,true)[2])break;return} // one new tone each time, so that nothing stutters when the middlegame begins
  for(;;){const s=now.tune.beat;const o=now.tune.notes[now.i];if(!o){const t=now.t0+now.tune.len*s;if(t>ac.currentTime+.7)return;now.t0=t;now.i=0;now.tune=compose(now.of,++now.n);continue}const at=now.t0+o.t*s;if(at>ac.currentTime+.7)return;now.i++;if(at>ac.currentTime-.05)strike(o,Math.max(at,ac.currentTime),s,now.g)}};
 const begin=()=>{const t=ac.currentTime;if(now){const g=now.g;if(!now.next)past[now.of]={n:now.n,i:now.i,at:now.t0-t};g.gain.setValueAtTime(1,t);g.gain.linearRampToValueAtTime(0,t+.9);setTimeout(()=>g.disconnect(),1200)}
  const g=ac.createGain();g.connect(out);g.connect(hall);const t0=t+(now?1:.3);if(want==='board'){now={of:want,g,t0:t0-.2,next:band(what),ahead:[]};return}const o=past[want],n=o?.n??0;now={of:want,g,n,i:o?.i??0,t0:t0+(o?.at??0),tune:compose(want,n)}};
 const sync=()=>{const l=document.hidden?0:level();if(!l||want==null){clearInterval(timer);timer=0;if(ac?.state==='running'){out.gain.setTargetAtTime(0,ac.currentTime,.1);setTimeout(()=>{if(!timer)ac.suspend()?.catch(()=>{})},500)}return}
  if(!ac)return;if(ac.state!=='running')ac.resume()?.catch(()=>{});out.gain.setTargetAtTime(VOL[l],ac.currentTime,.25);if(now?.of!==want)begin();if(!timer){timer=setInterval(step,200);step()}};
 // phones allow sound only after a real touch
 const wake=()=>{if(!level())return;try{if(!ac)open();if(ac.state!=='running'||!timer)sync()}catch{}};for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,wake,{passive:true});
 document.addEventListener('visibilitychange',sync);
 return{play(r='board'){if(want===r)return;want=r;sync()},sync(){try{if(level()&&!ac)open();sync()}catch{}}}}
