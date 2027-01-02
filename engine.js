// The one place where music begins, changes and ends. Everybody else only says what should be heard next; nobody else may start, stop or cut a tune.
// A song is a land of the map (land() in music.js) or what goes on at a board (board() in band.js). The rules, the same everywhere (docs/sound-design.md):
// 1. The old tune comes home, softer and slower. 2. The new strings play a bar alone and swell. 3. The old instrument begins the new tune and passes it on, while everybody else joins in little by little.
// 4. The drone belongs to the engine and never stops. 5. Out of silence everything grows. 6. Volume never jumps.
import {HOME,board} from './band.js';
import {land,recordings,fit} from './music.js';
const VOL={board:[0,.1,.22],map:[0,.18,.4]},LONG=3,LEAN=1.2,LOOK=6; // LOOK: for how many seconds you look at another land before its music is wanted; VOL: off, quiet, loud; at a board it stays behind the pieces. LONG: a stroke of the drone in seconds, LEAN: how long two of them overlap
/* the next bar, again and again: {sec, notes, m}. m: which bar of 16 at a board, 15 also for coming home, -1: the strings alone. ask(): the song that should be heard, ready(song): can it be played yet? */
export function conductor(ask,ready=()=>true){let cur,k=0,run=0,unit=0,came=false,hand=0,rise=0,grow=0,heat=0,told,tone=HOME,hum=0;
 // the drone lies below every bar, whoever plays it
 const drone=b=>{const l=[];if(b.quiet)hum=Math.max(hum,b.sec);for(;hum<b.sec;hum+=LONG)for(const[q,v]of[[-12,.2],[-5,.15]])l.push({t:hum,d:LONG+LEAN,p:HOME+q,v,i:'drone',a:LEAN,f:LEAN});hum-=b.sec;return{...b,notes:[...l,...b.notes]}};
 // at a board the speed goes over step by step
 const paced=(b,s)=>{if(!s.beats){unit=0;return b}const own=b.sec/s.beats;unit=unit?(unit+own)/2:own;const f=unit/own;return{...b,sec:b.sec*f,notes:b.notes.map(n=>({...n,t:n.t*f,d:n.d*f}))}};
 const ending=s=>{came=true;let b;
  if(s.beats){const q=paced(s.bar(k|15),s),w=t=>t*(1+.15*t/q.sec);b={sec:w(q.sec),notes:q.notes.map(n=>({...n,t:w(n.t),d:w(n.t+n.d)-w(n.t)}))}}
  else{const sec=Math.min(3,Math.max(2,s.sec*1.4)),h=tone+((HOME-tone)%12+18)%12-6; // whoever sang sinks from the note above to the home note, on a chord of the strings
   b={sec,notes:[...told?[{t:0,d:sec*.3,p:fit(told,h+s.step),v:.55,i:told},{t:sec*.32,d:sec*.66,p:fit(told,h),v:.55,i:told}]:[],...[-12,-5,0].map((q,j)=>({t:sec*.32+j*.07,d:sec*.6,p:HOME+q,v:.35,i:s.strings[0].i}))]}}
  return{...b,m:15,notes:b.notes.map(n=>({...n,v:n.v*(1-.5*n.t/b.sec)}))}};
 const strings=s=>({...paced({sec:s.sec,notes:s.strings.map(n=>({...n,v:n.v*(.6+.4*n.t/s.sec)}))},s),m:-1});
 const play=s=>{const b=s.bar(k);if(b.quiet){told=null;run=0;rise=4;return{...b,m:0}}
  const mine=b.notes.filter(n=>n.tune),who=mine[0]?.i,rest=b.notes.filter(n=>!n.tune);
  if(grow){for(const n of rest)n.v*=1-grow/5;grow--}
  if(rise){for(const n of hand?rest:b.notes)n.v*=1-rise*.15;rise--}
  if(hand){hand--;if(who&&told&&told!==who){b.notes.push(...mine.filter(n=>n.i===who).map(n=>({...n,p:fit(told,n.p),v:n.v*(hand?.75:.5),i:told})));for(const n of mine)n.v*=hand?.4:.8}}
  if(who){if(!hand)told=who;tone=mine.at(-1).p}
  b.m=k%16;if(!s.still)k++;run++;return paced(b,s)};
 // how urgent it is (heat) goes over bar by bar, slower down than up, so that seconds won back don't make it flicker, but quickly when the game is over
 const tense=s=>{const to=s.o?.heat??0;heat=to>heat?Math.min(to,heat+.25):Math.max(to,heat-(to?.1:.25));return s.o?board({...s.o,heat}):s};
 const next=()=>{const s=tense(ask()),was=came;came=false;
  if(!cur){cur=s;rise=4;return play(s)}
  if(was&&cur.beats)k=(k|3)+1; // after coming home it goes on with a new line
  if(s.key===cur.key){ // the same goes on
   if(was)rise=4;return play(cur=s)}
  const other=s.kin!==cur.kin,alone=cur.still||!told,end=s.o?.stage===2; // alone: nobody sings who could hand over
  if(other&&!ready(s))return play(cur);
  const before=cur.beats?board({...cur.o,heat}):cur,rush=heat>.25&&cur.beats&&s.beats;
  if(rush){if(!alone&&k%4)return play(before)} // when it is urgent nothing slows down: a new tune waits only for the end of the line
  else if(!alone){
   if(!cur.beats&&!s.beats&&run<16)return play(before); // a land sings for a while before it hands over to another
   if(other&&!s.still&&s.o&&cur.o&&s.o.diff==null&&cur.o.diff==null&&k%8)return play(before); // another opening waits for the end of the verse, because each of the first moves can lead to one
   if(s.o?.diff!=null&&cur.o?.diff!=null&&(other?k<8:s.size!==cur.size&&k%8))return play(before); // puzzles in a row: a tune sings its verse
   if((other||end)&&!was&&run&&(!cur.beats||k%8))return ending(before); // at k%8 it has just come home by itself
   if(!other&&!end&&(s.o.stage!==cur.o.stage?k%4:k%16>8&&k%16<12))return play(before)} // a relative waits only while the middle of the tune is played
  if(other){cur.leave?.();k=run=0;if(!rush)rise=4}else if(s.o.stage===1&&!cur.o.stage&&!rush)grow=4;
  hand=alone?0:2;if(alone)rise=4;cur=s;
  return other&&!rush&&!alone&&!s.still?strings(s):play(s)};
 return()=>drone(next())}
/* the player. level(): 0 off, 1 quiet, 2 loud. what(): what is going on at the board. play(r): from now on the land r, or without one the board; the engine does the rest. hush(): something else wants to be heard for a moment */
export function music(level,what){let ac,out,mix,want,heard,since=0,rec,go,timer=0,t0=0,wait=0,vol=0;const lands={};
 // heard: what is really asked for. Whoever only brushes past a land on the map hears no change
 const song=()=>{if(heard==null||heard==='board'||want==='board'||ac.currentTime>=since+LOOK)heard=want;return heard==='board'?board(what()):lands[heard]??=land(heard)};
 // are the recordings there? After 5 seconds it goes on without them
 const ready=s=>{s.who.forEach(rec.load);return s.who.every(rec.has)||ac.currentTime>(wait||=ac.currentTime+5)};
 const fade=(v,sec)=>{const g=out.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,sec/3)};
 const open=()=>{ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=0;out.connect(ac.destination);rec=recordings(ac);mix=ac.createGain();mix.connect(out);
  // the hall: a short echo from everywhere, which makes one room of all instruments
  const n=ac.sampleRate*1.7|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let w=0;for(let i=0;i<n;i++){w+=.35*(Math.random()*2-1-w);d[i]=w*Math.exp(-i/n*6)}}
  const hall=ac.createConvolver(),g=ac.createGain();hall.buffer=b;g.gain.value=.5;mix.connect(hall).connect(g).connect(out)};
 // a little ahead, because a timer isn't exact
 const step=()=>{if(!go){if(!ready(song()))return;go=conductor(song,ready);t0=ac.currentTime+.2}
  while(t0<ac.currentTime+.5){t0=Math.max(t0,ac.currentTime+.05);const b=go();for(const o of b.notes)rec.strike(o,t0+o.t,mix);t0+=b.sec}};
 const sync=()=>{const l=document.hidden||want==null?0:level(),v=VOL[want==='board'?want:'map'][l];if(!ac)return;
  if(v!==vol){fade(v,v?vol?.8:2:.5);vol=v}
  if(!l){clearInterval(timer);timer=0;setTimeout(()=>{if(!timer)ac.suspend()?.catch(()=>{})},900);return}
  if(ac.state!=='running')ac.resume()?.catch(()=>{});if(!timer){timer=setInterval(step,200);step()}};
 // phones allow sound only after a real touch
 const wake=()=>{if(!level())return;try{if(!ac)open();if(ac.state!=='running'||!timer)sync()}catch{}};for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,wake,{passive:true});
 document.addEventListener('visibilitychange',sync);
 return{play(r='board'){if(want===r)return;want=r;since=ac?.currentTime??0;wait=0;sync()},sync(){try{if(level()&&!ac)open();sync()}catch{}},hush(){if(timer){fade(vol*.3,.4);out.gain.setTargetAtTime(vol,ac.currentTime+2,.6)}}}}
