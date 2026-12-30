// The music: every land has its own (LAND), and every place a tune of its own in the style of its land. Nothing is recorded: compose() writes the notes from the name of the place, always the same ones,
// and the player below plucks, blows and strikes them. A string is a real string worked out step by step (Karplus and Strong, 1983), not an electronic tone.
// It never depends on the board or the clock: that would be a hint.
import {lim} from './life.js';
export const LEVEL=['Off','Quiet','Loud'];
const VOL=[0,.25,.6];
// scale: half tones above root (a MIDI number). beats: in a bar, bpm: beats in a minute. lead and low: the instruments of the tune and of what goes with it. chords: rows of four bars, as steps of the scale.
// pat: when the low one plays in a bar, [beat, which note of the chord]. feel: rhythms for the tune, the lengths of the notes in a bar. oct: the tune this many octaves higher. drone: root and fifth keep sounding. drum: beats with a soft drum
const MAJOR=[0,2,4,5,7,9,11],MINOR=[0,2,3,5,7,8,10],DORIAN=[0,2,3,5,7,9,10],MIXO=[0,2,4,5,7,9,10];
const LAND=[
 /* a dance in the village */ {scale:MAJOR,root:55,beats:3,bpm:104,lead:'lute',low:'lute',chords:[[0,3,4,0],[0,5,3,4],[0,4,5,4]],pat:[[0,0],[1,1],[2,2]],feel:[[1,1,1],[2,1],[1,.5,.5,1],[1.5,.5,1]],drum:[0]},
 /* a tarantella */ {scale:[0,2,3,5,7,8,11],root:57,beats:6,bpm:264,lead:'mandolin',low:'lute',chords:[[0,0,4,0],[0,3,4,0],[0,5,4,4]],pat:[[0,0],[2,1],[3,2],[5,1]],feel:[[1,1,1,1,1,1],[2,1,2,1],[2,1,1,1,1],[3,2,1]],drum:[0,3]},
 /* a waltz by the river */ {scale:MAJOR,root:53,beats:3,bpm:92,oct:1,lead:'flute',low:'harp',chords:[[0,5,1,4],[0,2,3,4],[5,3,0,4]],pat:[[0,0],[1,1],[1,2],[2,1],[2,2]],feel:[[2,1],[1,1,1],[1.5,.5,1],[3]]},
 /* a song of the mountains */ {scale:MINOR,root:50,beats:4,bpm:72,lead:'cello',low:'harp',chords:[[0,5,2,6],[0,3,6,0],[0,6,5,4]],pat:[[0,0],[1,1],[2,2],[3,1]],feel:[[2,1,1],[3,1],[2,2],[1,1,2]]},
 /* a walk in the woods */ {scale:MIXO,root:55,beats:6,bpm:192,lead:'flute',low:'harp',chords:[[0,6,3,0],[0,3,0,6],[0,4,6,3]],pat:[[0,0],[1,1],[2,2],[3,3],[4,2],[5,1]],feel:[[3,3],[2,1,3],[2,1,2,1],[3,1,1,1]]},
 /* a song of the sea */ {scale:DORIAN,root:52,beats:4,bpm:112,lead:'squeeze',low:'lute',chords:[[0,6,0,6],[0,2,6,0],[0,3,6,0]],pat:[[0,0],[1,2],[2,1],[3,2]],feel:[[1,1,1,1],[1.5,.5,1,1],[2,1,1],[1,1,2]],drum:[0,2]},
 /* an evening raga */ {scale:[0,1,4,5,7,8,11],root:50,beats:4,bpm:76,lead:'sitar',low:'sitar',chords:[[0,0,0,0]],pat:[[0,0],[1.5,2],[2.5,2]],feel:[[1,.5,.5,2],[2,1,1],[1.5,.5,1,1],[3,1],[.5,.5,1,2]],drone:1,drum:[0,1.5,3]},
 /* a minuet at court */ {scale:MAJOR,root:50,beats:3,bpm:116,lead:'harpsichord',low:'harpsichord',chords:[[0,4,5,2],[3,0,1,4],[0,3,4,0]],pat:[[0,0],[1,2],[2,1]],feel:[[1,.5,.5,.5,.5],[1,1,1],[2,1],[1,.5,.5,1]]},
 /* a ballad by the lake */ {scale:[0,2,4,7,9],root:55,beats:4,bpm:80,lead:'recorder',low:'harp',chords:[[0,4,3,0],[0,1,4,3],[4,3,1,0]],pat:[[0,0],[1,1],[2,2],[2.5,3],[3,1]],feel:[[1.5,.5,1,1],[2,1,1],[3,1],[1,1,2]]}];
// a row of chances that is always the same for the same word
const dice=t=>{let h=[...t].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619),2166136261);return()=>{h=Math.imul(h^h>>>15,0x2c1b3c6d)+0x9e3779b9|0;const x=Math.imul(h^h>>>13,0x297a2d39);return((x^x>>>16)>>>0)/2**32}};
/* the tune of a place. id: the place, or 'land' for the map, r: its land. Returns {beat: seconds, len: beats, notes: [{t: beat, d: beats, p: pitch, v: loudness, i: instrument}]}, to be played again and again.
 Sixteen bars in four rows, A A' B A: a theme that comes back is what one remembers. Then a few bars without the tune, so that it doesn't tire */
export function compose(id,r){const L=LAND[r],rnd=dice(id+'/'+r),pick=l=>l[rnd()*l.length|0],n=L.scale.length,note=s=>L.root+L.scale[(s%n+n)%n]+12*Math.floor(s/n),B=L.beats,five=n===5;
 const third=five?[0,2,3]:[0,2,4],notes=[],A=pick(L.chords),C=pick(L.chords.filter(c=>c!==A).concat(L.chords.length>1?[]:[A])),up=five?5:7;
 const rhythm=[pick(L.feel),pick(L.feel),pick(L.feel)],shape=()=>Array.from({length:4},()=>Array.from({length:6},()=>pick([-2,-1,-1,1,1,2,0]))),SA=shape(),SB=shape(),high=pick([0,0,1]);
 // one row: on the first beat a note of the chord, near the last note, then small steps
 const row=(k,ch,sh,end)=>{let s=(up+k%2);for(let b=0;b<4;b++){const last=b===3,rh=last?(end||rnd()<.6?[B]:rhythm[1]):rhythm[b%2?1:0];let t=0;
   rh.forEach((d,j)=>{if(!j){const near=third.flatMap(x=>[ch[b]+x-n,ch[b]+x,ch[b]+x+n,ch[b]+x+2*n]);s=near.reduce((a,x)=>Math.abs(x-s-sh[b][0])<Math.abs(a-s-sh[b][0])?x:a)}else s+=sh[b][j%6];
    s=lim(s,up-3,up+n+2);if(last&&end&&!j)s=up+(s>up+n/2?n:0);notes.push({t:(k*4+b)*B+t,d:last&&rh.length===1?B*.85:d*.95,p:note(s)+12*(L.oct||0),v:j?.72:.9,i:L.lead});t+=d})}};
 row(0,A,SA);row(1,A,SA,true);row(2,C,SB);row(3,A,SA,true);
 const bars=16+pick([4,4,8]);
 for(let b=0;b<bars;b++){const ch=(b>>2)===2?C:A,c=b===7||b===15||b===bars-1?0:ch[b%4],tail=b>=16;
  for(const[t,k]of L.pat)if(!tail||rnd()<.8)notes.push({t:b*B+t,d:B-t,p:note(c+[...third,n][k]-(k===0?n:0)),v:t?.34:.5,i:L.low});
  if(L.drone)for(const s of[0,4])notes.push({t:b*B,d:B,p:note(s)-12,v:.22,i:'drone'});
  if(L.drum&&(id!=='land'||b%2===0))for(const t of L.drum)notes.push({t:b*B+t,d:1,p:t?45:38,v:t?.16:.28,i:'drum'})}
 // now and then a second voice a third below in the last row
 if(high)for(const o of notes.filter(o=>o.i===L.lead&&o.t>=12*B&&o.t<16*B)){const s=L.scale.indexOf(((o.p-L.root)%12+12)%12);if(s>=0&&o.d>=1)notes.push({...o,p:note(s-2)+12*Math.floor((o.p-L.root)/12),v:o.v*.5})}
 return{beat:60/(L.bpm*(.95+rnd()*.1)),len:bars*B,notes:notes.sort((a,b)=>a.t-b.t)}}
/* ---- the instruments: one recording for every few half tones, worked out when it is first needed */
const RATE=32000,STR={lute:[2.2,.55,.18,.994],mandolin:[1.4,.8,.12,.992],harp:[3,.3,.35,.997],harpsichord:[2,.95,.09,.995],sitar:[3,.85,.06,.9975]}; // seconds, how bright, where it is plucked, how long it rings
const string=(f,[sec,bright,at,ring],rnd)=>{const n=RATE*sec|0,out=new Float32Array(n),N=RATE/f,m=Math.floor(N-.5),frac=N-.5-m,line=new Float32Array(m+2);let low=0,sum=0;
 for(let i=0;i<m;i++){low+=bright*(rnd()*2-1-low);line[i]=low}for(const v of line)sum+=v/m;const src=line.map((v,i)=>v-sum-(line[(i-Math.max(1,at*m|0)+m)%m]-sum)*.8);
 const buf=new Float32Array(n+m+2);buf.set(src.subarray(0,m));const keep=ring**(220/f*.7+.3);
 for(let i=m+1;i<n+m;i++){const a=buf[i-m],b=buf[i-m-1],q=i-m-2>=0?buf[i-m-2]:0,x=a*(1-frac)+b*frac,y=b*(1-frac)+q*frac;buf[i]=(i<m?buf[i]:0)+keep*.5*(x+y)}
 for(let i=0;i<n;i++)out[i]=buf[i]*Math.min(1,(n-i)/(RATE*.2));return out};
// blown and bowed: a few overtones, a slow start, a little breath and a gentle wave in the pitch. [overtones, seconds to start, breath, wave]
const AIR={flute:[[1,.32,.12,.04],.07,.05,.004],recorder:[[1,.12,.22,.03,.05],.04,.035,.002],cello:[[1,.6,.45,.3,.2,.14,.1,.06],.13,.012,.004],squeeze:[[1,.5,.55,.25,.3,.12,.14],.05,.01,.002],drone:[[1,.5,.3,.16,.1],.5,.01,.001]};
const air=(f,[over,rise,breath,wave],rnd)=>{const n=RATE*4,out=new Float32Array(n),one=Float32Array.from({length:2048},(_,i)=>over.reduce((a,v,k)=>f*(k+1)<RATE*.45?a+v*Math.sin(2*Math.PI*i*(k+1)/2048):a,0));let ph=0,w=0;for(let i=0;i<n;i++){const t=i/RATE;ph+=f/RATE*(1+wave*Math.min(1,t*1.5)*Math.sin(t*32));w+=.12*(rnd()*2-1-w);out[i]=(w*breath*6+one[ph*2048&2047])*Math.min(1,t/rise)}return out};
const drum=(f,rnd)=>{const n=RATE*.5|0,out=new Float32Array(n);let ph=0,w=0;for(let i=0;i<n;i++){const t=i/RATE;ph+=f*(1+1.2*Math.exp(-t*40))/RATE;w+=.2*(rnd()*2-1-w);out[i]=Math.sin(2*Math.PI*ph)*Math.exp(-t*11)+w*1.2*Math.exp(-t*50)}return out};
const hz=p=>440*2**((p-69)/12);
// a tone of an instrument, as loud as every other one
export const tone=(i,p)=>{const rnd=dice(i+p),f=hz(p),d=i==='drum'?drum(f,rnd):STR[i]?string(f,STR[i],rnd):air(f,AIR[i],rnd);let s=0;const m=Math.min(d.length,RATE*.6);for(let k=0;k<m;k++)s+=d[k]*d[k];const g=.16/Math.sqrt(s/m);for(let k=0;k<d.length;k++)d[k]=.6*Math.tanh(d[k]*g/.6);return d}; // rounded, so that a pluck doesn't stick out
/* the player. level(): 0 off, 1 quiet, 2 loud. play(id, r): the tune of a place, from the next breath on; the same one just goes on */
export function music(level){let ac,out,hall,want,now,timer=0;const tones={};
 const sample=(i,p)=>{const q=i==='drum'?p:Math.round(p/3)*3,k=i+q;if(!tones[k]){const d=tone(i,q),b=ac.createBuffer(1,d.length,RATE);b.copyToChannel(d,0);tones[k]=b}return[tones[k],2**((p-q)/12)]};
 const open=()=>{ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=0;out.connect(ac.destination);
  // the hall: a short echo from everywhere, which makes one room of all instruments
  const n=ac.sampleRate*1.7|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let w=0;for(let i=0;i<n;i++){w+=.35*(Math.random()*2-1-w);d[i]=w*Math.exp(-i/n*6)}}
  hall=ac.createConvolver();hall.buffer=b;const g=ac.createGain();g.gain.value=.5;hall.connect(g).connect(out)};
 const strike=(o,at,s,to)=>{const[b,r]=sample(o.i,o.p),n=ac.createBufferSource(),g=ac.createGain(),blown=!!AIR[o.i],end=at+(blown?Math.min(b.duration/r-.05,o.d*s):Math.min(b.duration/r,o.d*s+1.2)),v=o.v*(.92+Math.random()*.16);n.buffer=b;n.playbackRate.value=r;
  g.gain.setValueAtTime(v,at);g.gain.setValueAtTime(v,Math.max(at,end-(blown?.12:.3)));g.gain.linearRampToValueAtTime(0,end);n.connect(g).connect(to);n.start(at);n.stop(end+.02)};
 // a little ahead, because a timer isn't exact
 const step=()=>{if(!now)return;const s=now.tune.beat;for(;;){const o=now.tune.notes[now.i];if(!o){now.i=0;now.t0+=now.tune.len*s;continue}const at=now.t0+o.t*s;if(at>ac.currentTime+.7)return;now.i++;if(at>ac.currentTime-.05)strike(o,Math.max(at,ac.currentTime),s,now.g)}};
 const begin=()=>{const t=ac.currentTime;if(now){const g=now.g;g.gain.setValueAtTime(1,t);g.gain.linearRampToValueAtTime(0,t+.9);setTimeout(()=>g.disconnect(),1200)}
  const g=ac.createGain();g.connect(out);g.connect(hall);now={key:want.join(),g,i:0,t0:t+(now?1:.3),tune:compose(...want)}};
 const sync=()=>{const l=document.hidden?0:level();if(!l||!want){clearInterval(timer);timer=0;if(ac?.state==='running'){out.gain.setTargetAtTime(0,ac.currentTime,.1);setTimeout(()=>{if(!timer)ac.suspend()?.catch(()=>{})},500)}return}
  if(!ac)return;if(ac.state!=='running')ac.resume()?.catch(()=>{});out.gain.setTargetAtTime(VOL[l],ac.currentTime,.25);if(now?.key!==want.join())begin();if(!timer){timer=setInterval(step,200);step()}};
 // phones allow sound only after a real touch
 const wake=()=>{if(!level())return;try{if(!ac)open();if(ac.state!=='running'||!timer)sync()}catch{}};for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,wake,{passive:true});
 document.addEventListener('visibilitychange',sync);
 return{play(id,r){if(want?.[0]===id&&want[1]===r)return;want=[id,r];sync()},sync(){try{if(level()&&!ac)open();sync()}catch{}}}}
