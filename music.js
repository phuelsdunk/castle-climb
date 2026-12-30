// The music: every land has its own (LAND), and every place a tune of its own in the style of its land. Nothing is recorded: compose() writes the notes from the name of the place, always the same ones,
// and the player below plucks, blows and strikes them. A string is a real string worked out step by step (Karplus and Strong, 1983), not an electronic tone.
// It never depends on the board or the clock: that would be a hint.
export const LEVEL=['Off','Quiet','Loud'];
const VOL=[0,.25,.6];
// scale: half tones above root (a MIDI number), all of them old church modes. beats: in a bar, bpm: beats in a minute. pluck, solo, grand: who tells, who answers and who joins at the height, with the octaves up or down for each.
// under: rows of four bars, the step of the scale that lies below. pat: how the plucked one goes along, [beat, note of the chord]. feel: rhythms, the lengths of the notes in a bar. drum: [beat, 0 deep, 1 high or 2 jingles]. voice: how far below the second voice sings, in steps
const DORIAN=[0,2,3,5,7,9,10],MIXO=[0,2,4,5,7,9,10],AEOL=[0,2,3,5,7,8,10],PHRYG=[0,1,3,5,7,8,10],HIJAZ=[0,1,4,5,7,8,10],LYD=[0,2,4,6,7,9,11];
const LAND=[
 /* an estampie, danced on the village green */ {scale:MIXO,root:55,beats:6,bpm:236,pluck:['lute',0],solo:['recorder',1],grand:['shawm',0],under:[[0,0,-1,0],[0,3,-1,0],[0,-1,3,0]],pat:[[0,0],[2,1],[3,2],[5,1]],feel:[[2,1,2,1],[3,2,1],[1,1,1,2,1],[2,1,3]],drum:[[0,0],[3,1],[5,1]],voice:4},
 /* a saltarello, the leaping dance of Italy */ {scale:DORIAN,root:57,beats:6,bpm:300,pluck:['citole',0],solo:['shawm',0],grand:['recorder',1],under:[[0,0,-1,0],[0,2,-1,0],[0,-1,-2,-1]],pat:[[0,0],[2,1],[3,2],[5,1]],feel:[[1,1,1,1,1,1],[2,1,2,1],[2,1,1,1,1],[3,2,1]],drum:[[0,0],[2,2],[3,1],[5,2]],voice:4},
 /* a song of the troubadours */ {scale:DORIAN,root:53,beats:6,bpm:176,pluck:['harp',0],solo:['vielle',0],grand:['flute',1],under:[[0,2,-1,0],[0,-1,3,0],[0,3,2,-1]],pat:[[0,0],[1,1],[2,2],[3,3],[4,2],[5,1]],feel:[[2,1,2,1],[3,3],[2,1,1,1,1],[4,2]],drum:[[0,0],[3,1]],voice:2},
 /* pilgrims on their way over the mountains */ {scale:AEOL,root:50,beats:4,bpm:92,pluck:['harp',0],solo:['vielle',0],grand:['horn',0],under:[[0,-1,2,0],[0,3,-1,0],[0,-2,-1,0]],pat:[[0,0],[1,1],[2,2],[3,1]],feel:[[2,1,1],[3,1],[1,1,2],[2,2]],drum:[[0,0],[2,0]],voice:4},
 /* a hunt in the deep woods */ {scale:MIXO,root:53,beats:6,bpm:214,pluck:['lute',0],solo:['flute',1],grand:['horn',0],under:[[0,-1,0,0],[0,3,-1,0],[0,0,3,-1]],pat:[[0,0],[2,1],[3,2],[5,1]],feel:[[3,2,1],[2,1,3],[2,1,2,1],[1,1,1,3]],drum:[[0,0],[3,0],[5,1]],voice:4},
 /* fishermen, wind and waves */ {scale:DORIAN,root:52,beats:4,bpm:126,pluck:['lute',0],solo:['gurdy',0],grand:['recorder',1],under:[[0,-1,0,-1],[0,2,-1,0],[0,3,-1,0]],pat:[[0,0],[1,2],[2,1],[3,2]],feel:[[1,1,1,1],[1.5,.5,1,1],[2,1,1],[1,1,2]],drum:[[0,0],[1.5,1],[3,1]],voice:4},
 /* a caravan from the east */ {scale:HIJAZ,root:50,beats:8,bpm:192,pluck:['oud',0],solo:['flute',1],grand:['shawm',0],under:[[0,0,-1,0],[0,3,0,-1],[0,-1,-1,0]],pat:[[0,0],[3,1],[4,2],[6,1]],feel:[[3,1,2,2],[2,1,1,2,2],[1,1,1,1,4],[3,3,2]],drum:[[0,0],[2,1],[3,1],[5,0],[6,1]],voice:7},
 /* a slow dance at the queen's court */ {scale:LYD,root:53,beats:6,bpm:206,pluck:['psaltery',0],solo:['recorder',1],grand:['vielle',0],under:[[0,1,4,0],[0,-1,1,0],[0,4,1,-1]],pat:[[0,0],[2,2],[4,1]],feel:[[2,2,2],[3,1,2],[2,1,1,2],[4,2]],drum:[[0,0],[4,1]],voice:2},
 /* a ballad by the fire */ {scale:DORIAN,root:55,beats:6,bpm:168,pluck:['harp',0],solo:['recorder',1],grand:['vielle',0],under:[[0,-1,0,-1],[0,2,3,-1],[0,-1,2,0]],pat:[[0,0],[1,1],[2,2],[3,3],[5,1]],feel:[[2,1,2,1],[3,2,1],[2,1,3],[1,1,1,2,1]],drum:[[0,0],[3,1]],voice:2}];
// a row of chances that is always the same for the same word
const dice=t=>{let h=[...t].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619),2166136261);return()=>{h=Math.imul(h^h>>>15,0x2c1b3c6d)+0x9e3779b9|0;const x=Math.imul(h^h>>>13,0x297a2d39);return((x^x>>>16)>>>0)/2**32}};
/* the tune of a place. id: the place, or 'land' for the map, r: its land, n: how often it was played already. Returns {beat: seconds, len: beats, notes: [{t: beat, d: beats, p: pitch, v: loudness, i: instrument}]}.
 It tells a tale of about two minutes in the manner of an estampie: every verse has an open end and then a closed one, and the theme comes back changed by what happened. Then it is quiet for a while.
 The theme belongs to the place. All the rest is new each time (n), so that the same tale is never told twice */
const TALE={ // who: the voices of the tune. up: octaves, v: loudness, pace: how fast, drum: 0 none to 1 all, pluck: how loud the strings go along, two: a second voice
 dawn:{of:'half',who:['pluck'],v:.6,pace:.86,drum:0,pluck:0},
 theme:{of:'theme',who:['pluck'],v:.78,pace:.96,drum:0,pluck:.3},
 meet:{of:'other',who:['solo'],v:.7,pace:1,drum:.4,pluck:.4},
 again:{of:'theme',who:['solo'],v:.8,pace:1.02,drum:.7,pluck:.4,two:'pluck'},
 dark:{of:'dark',who:['solo'],low:1,v:.55,pace:.84,drum:0,pluck:.22},
 alone:{of:'dark',who:['pluck'],v:.6,pace:.8,drum:0,pluck:0},
 climb:{of:'climb',who:['pluck'],v:.6,to:.95,pace:1.04,drum:.8,pluck:.35},
 height:{of:'theme',who:['solo','grand'],v:.85,pace:1.08,drum:1,pluck:.5,two:'pluck'},
 feast:{of:'other',who:['grand'],v:.8,pace:1.08,drum:1,pluck:.5},
 home:{of:'half',who:['pluck'],v:.55,pace:.8,drum:0,pluck:.2,end:1}};
const PLOT=[['dawn','theme','meet','again','dark','climb','height','feast','home'],['dawn','meet','theme','alone','again','dark','climb','height','home'],['theme','again','alone','meet','climb','height','dark','feast','home']];
export function compose(id,r,n=0){const L=LAND[r],own=dice(id+'/'+r),rnd=dice(id+'/'+r+'/'+n),pick=(l,d=rnd)=>l[d()*l.length|0],N=L.scale.length,B=L.beats,note=s=>L.root+L.scale[(s%N+N)%N]+12*Math.floor(s/N),notes=[];
 /* a verse of four bars. arc: how high the tune is at each half bar, in steps above the last note of the mode. The first beat of a bar is a note of the chord below, the way between them goes in steps, so that it always leads somewhere */
 const verse=(arc,under,feel,end)=>{const l=[];let s=arc[0];for(let b=0;b<4;b++){const ch=under[b],rh=b===3&&end!==undefined?[B]:feel[b];let t=0;rh.forEach((d,j)=>{const x=(b+t/B)*2,k=Math.min(7,x|0),aim=arc[k]+(arc[Math.min(8,k+1)]-arc[k])*(x-k);
   if(!j)s=[-N,0,N,2*N].flatMap(o=>[ch+o,ch+2+o,ch+4+o]).reduce((a,q)=>Math.abs(q-aim)<Math.abs(a-aim)?q:a);else{const g=Math.round(aim)-s;s+=g?Math.sign(g)*(Math.abs(g)>3?2:1):j%2?1:-1}
   if(b===3&&end!==undefined)s=end;l.push([b*B+t,d,s]);t+=d})}return l};
 // the shape of a verse: up from the ground and down again, with its height at another place each time
 const arc=(d,low,high)=>{const top=2+(d()*4|0),a=low+(d()*2|0);return Array.from({length:9},(_,i)=>Math.max(-2,(i<=top?a+(high-a)*i/top:high-(high-low)*(i-top)/(8-top))+(d()-.5)*2.4))};
 // open: it stops on the step above home and wants to go on. closed: at home
 const part=(d,low,high)=>{const under=pick(L.under,d),a=pick(L.feel,d),b=pick(L.feel,d),feel=[a,b,a,b],h=arc(d,low,high);return[verse(h,under,feel,1),verse(h,[...under.slice(0,3),0],feel,0)].map((l,k)=>({l,under:k?[...under.slice(0,3),0]:[...under.slice(0,3),-1]}))};
 const theme=part(own,0,5+(own()*3|0)),other=part(rnd,3,8),dark=part(rnd,-1,3),made={theme,other,dark,half:[theme[1]]};
 // the climb: the beginning of the theme, each time a step higher
 made.climb=[0,1].map(k=>({l:[0,1,2,3].flatMap(b=>theme[0].l.filter(q=>q[0]<B).map(([t,d,s])=>[b*B+t,d,s+k*4+b-2])),under:[0,1,2,3].map(b=>[0,1,2,3,4,3,4,-1][k*4+b])}));
 let at=0;const calm=id==='land'?1:.7; // at a board the drum is softer
 const put=(t,d,p,v,i,pace)=>notes.push({t:at+t/pace,d:d/pace,p,v:Math.min(1,v),i});
 for(const name of PLOT[n%PLOT.length]){const T=TALE[name],P=made[T.of];P.forEach(({l,under},k)=>{const swell=x=>T.to?T.v+(T.to-T.v)*(k+x/(4*B))/P.length:T.v*(.92+.12*Math.sin(Math.PI*x/(4*B))),last=T.end&&k===P.length-1;
   for(const w of T.who){const[i,up]=L[w];for(const[t,d,s]of l)put(t,d*(d===B?.92:.97),note(s)+12*(up-(T.low?1:0)),swell(t)*(t%B?.84:1)*(w==='grand'?.75:1),i,T.pace);if(T.two&&w==='solo')for(const[t,d,s]of l)if(t%B===0||d>=2)put(t,d,note(s-L.voice),swell(t)*.5,L[T.two][0],T.pace)}
   for(let b=0;b<4;b++){const c=under[b],x=b*B;for(const s of[0,4])put(x,B,note(s)-12,(T.who.includes('grand')?.24:.17)*(T.v+.25),'drone',T.pace);
    if(T.pluck)for(const[t,q]of L.pat)if(t===0||rnd()<.88)put(x+t,B-t,note(c+[0,4,N,N+2][q])-(q?0:12),T.pluck*(t?.8:1.15),L.pluck[0],T.pace);
    if(T.drum&&!last)for(const[t,q]of L.drum)if(q===0&&t===0||rnd()<T.drum)put(x+t,1,[38,50,80][q],T.drum*calm*[.34,.2,.1][q],'drum',T.pace);
    if(b===3&&T.drum>.6)put(x+B-1,1,50,.2*calm,'drum',T.pace)}
   at+=4*B/T.pace;
   if(last){for(const q of[0,4,N])put(q/6,2*B,note(q),.5,L.pluck[0],T.pace);for(const s of[0,4])put(0,1.6*B,note(s)-12,.12,'drone',T.pace);at+=2*B/T.pace}})}
 const beat=60/(L.bpm*(.96+own()*.08));return{beat,len:at+(9+rnd()*8)/beat,notes:notes.sort((a,b)=>a.t-b.t)}}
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
/* the player. level(): 0 off, 1 quiet, 2 loud. play(id, r): the tune of a place. Whoever comes back hears it go on where it was, and not the beginning again */
export function music(level){let ac,out,hall,want,now,timer=0;const tones={},past={};
 const sample=(i,p)=>{const q=i==='drum'?p:Math.round(p/3)*3,k=i+q;if(!tones[k]){const d=tone(i,q),b=ac.createBuffer(1,d.length,RATE);b.copyToChannel(d,0);tones[k]=b}return[tones[k],2**((p-q)/12)]};
 const open=()=>{ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=0;out.connect(ac.destination);
  // the hall: a short echo from everywhere, which makes one room of all instruments
  const n=ac.sampleRate*1.7|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let w=0;for(let i=0;i<n;i++){w+=.35*(Math.random()*2-1-w);d[i]=w*Math.exp(-i/n*6)}}
  hall=ac.createConvolver();hall.buffer=b;const g=ac.createGain();g.gain.value=.5;hall.connect(g).connect(out)};
 const strike=(o,at,s,to)=>{const[b,r]=sample(o.i,o.p),n=ac.createBufferSource(),g=ac.createGain(),blown=!!AIR[o.i],end=at+(blown?Math.min(b.duration/r-.05,o.d*s):Math.min(b.duration/r,o.d*s+1.2)),v=o.v*(.92+Math.random()*.16);n.buffer=b;n.playbackRate.value=r;
  g.gain.setValueAtTime(v,at);g.gain.setValueAtTime(v,Math.max(at,end-(blown?.12:.3)));g.gain.linearRampToValueAtTime(0,end);n.connect(g).connect(to);n.start(at);n.stop(end+.02)};
 // a little ahead, because a timer isn't exact
 const step=()=>{if(!now)return;for(;;){const s=now.tune.beat;const o=now.tune.notes[now.i];if(!o){const t=now.t0+now.tune.len*s;if(t>ac.currentTime+.7)return;now.t0=t;now.i=0;now.tune=compose(...now.of,++now.n);continue}const at=now.t0+o.t*s;if(at>ac.currentTime+.7)return;now.i++;if(at>ac.currentTime-.05)strike(o,Math.max(at,ac.currentTime),s,now.g)}};
 const begin=()=>{const t=ac.currentTime;if(now){const g=now.g;past[now.key]={n:now.n,i:now.i,at:now.t0-t};g.gain.setValueAtTime(1,t);g.gain.linearRampToValueAtTime(0,t+.9);setTimeout(()=>g.disconnect(),1200)}
  const g=ac.createGain();g.connect(out);g.connect(hall);const key=want.join(),o=past[key],n=o?.n??0;now={key,of:want,g,n,i:o?.i??0,t0:t+(now?1:.3)+(o?.at??0),tune:compose(...want,n)}};
 const sync=()=>{const l=document.hidden?0:level();if(!l||!want){clearInterval(timer);timer=0;if(ac?.state==='running'){out.gain.setTargetAtTime(0,ac.currentTime,.1);setTimeout(()=>{if(!timer)ac.suspend()?.catch(()=>{})},500)}return}
  if(!ac)return;if(ac.state!=='running')ac.resume()?.catch(()=>{});out.gain.setTargetAtTime(VOL[l],ac.currentTime,.25);if(now?.key!==want.join())begin();if(!timer){timer=setInterval(step,200);step()}};
 // phones allow sound only after a real touch
 const wake=()=>{if(!level())return;try{if(!ac)open();if(ac.state!=='running'||!timer)sync()}catch{}};for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,wake,{passive:true});
 document.addEventListener('visibilitychange',sync);
 return{play(id,r){if(want?.[0]===id&&want[1]===r)return;want=[id,r];sync()},sync(){try{if(level()&&!ac)open();sync()}catch{}}}}
