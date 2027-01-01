// The music at a board: tunes.js has the melodies, this plays them. bar() works out one bar at a time from what is going on right now, so there is no end and no gap, and every change comes at the next bar line.
// It may follow the opening, the stage of the game, how urgent the clock is and how hard a puzzle is. Never who is winning or how good a move was: that would be a hint.
// Everything rests on the same note (HOME), so that the drone never stops, not even between two tunes. How it sounds: docs/sound-design.md
import {TUNES} from './tunes.js';
export const HOME=62;
const MODE={dorian:[0,2,3,5,7,9,10],bright:[0,2,4,5,7,9,10],dark:[0,2,3,5,7,8,10],five:[0,2,4,7,9]};
const pitch=(m,d)=>{const s=MODE[m],n=s.length;return HOME+12*Math.floor(d/n)+s[((d%n)+n)%n]};
// who plucks, who tells the tune and who joins in the middlegame, on the way of chess from India to Europe
const WAY={India:['harp','flute','flute'],Persia:['psaltery','flute','oud'],Sicily:['oud','vielle','horn'],Europe:['harp','vielle','horn'],Court:['psaltery','vielle','flute'],Isle:['harp','flute','vielle']};
export const BAND=[...new Set([...Object.values(WAY).flat(),'lute','drum','drone'])];
const read=t=>t.split(' | ').map(b=>b.split(' ').map(q=>{const[d,l]=q.split('/');return[+d,+(l??1)]})),made={};
// a tune with its 16 bars. The nearest opening before it on the board is its parent; family: the head
export function tuneOf(k){if(made[k])return made[k];const o=TUNES[k],head=Array.isArray(o)&&o.length>5;let t;
 if(head){const[way,mode,beats,bpm,frame,rest,two]=o,[a,b,open,close]=read(frame);t={family:k,way,mode,beats,bpm,two,a,b,open,close,rest:read(rest)}}
 else{const[from,s,two]=Array.isArray(o)?o:[Object.keys(TUNES).filter(q=>k.startsWith(q+' ')).sort((p,q)=>q.length-p.length)[0],o],p=tuneOf(from),own=read(s);t={...p,two:two||p.two,rest:own.length<5?[p.rest[0],...own]:own}}
 const{a,b,open,close,rest:[c,...mid]}=t;return made[k]={...t,bars:[a,b,c,open,a,b,c,close,...mid,a,b,c,close]}}
// how urgent it is, from 0 at the start to 1 when the time is up: how much likelier a loss on time has become, fitted to real games (docs/sound-design.md). All in seconds: left on the clock, at the start, extra for each move
export const urgent=(left,base,inc=0)=>{const h=.36*base**.75/(1+.7*inc),f=l=>1/(1+(Math.max(0,l)/h)**1.2),z=f(base);return Math.max(0,(f(left)-z)/(1-z))};
// how much faster the music gets then
export const speed=(heat=0)=>1+.12*heat;
// who joins as it gets urgent, and from where on. Each grows from silence and stays below the tune
const join=(heat,from)=>.55*Math.max(0,(heat-from)/(1-from));
// a puzzle much harder than the player's rating is a giant (1), a much easier one something light (-1)
const size=diff=>diff>150?1:diff<-150?-1:0;
// chances that are always the same for the same numbers
const dice=(a,b)=>{let h=Math.imul(a^b*0x9e3779b1,0x2c1b3c6d);h=Math.imul(h^h>>>15,0x297a2d39);return((h^h>>>13)>>>0)/2**32};
// how much higher or lower an instrument tells the tune, and how the strings go along: [beat, half tones above the low home note]
const up=i=>i==='flute'?12:i==='horn'?-12:0,STRUM={6:[[0,0],[2,7],[3,12],[5,7]],8:[[0,0],[2,7],[4,12],[6,7]]};
/* k: which bar. tune: a key of TUNES, stage: 0 opening, 1 middlegame, 2 endgame, diff: only for a puzzle, its rating minus the player's, still: nothing has been played yet, only the drone of the engine,
 heat: how urgent it is, 0 to 1 (urgent(), smoothed by engine.js), seed: the small turns, others in every game. Returns {sec: how long it takes, notes: [{t, d: seconds, p: pitch, v: loudness, i: instrument, tune: is it the melody}]} */
export function bar(k,{tune,stage=0,diff,still,seed=0,heat=0}){
 const S=tuneOf(tune),B=S.beats,[pluck,solo,grand]=WAY[S.way],scale=MODE[S.mode],m=k%16,round=(k>>4)%4,half=m>>2,puzzle=diff!=null,big=size(diff);
 const unit=60/(S.bpm*speed(heat)*(1-(stage===2?.2:big>0?.14:0))),notes=[],put=(t,d,p,v,i,tune)=>notes.push({t:t*unit,d:d*unit,p,v,i,...tune&&{tune}});
 const out={sec:B*unit,notes};if(still)return out;
 // every round of 16 bars somebody else tells the tune. big: a giant (low, a horn, a slow drum) or something light
 const full=stage===1||puzzle&&!big,turn=round+(stage===1?seed%3:0)&3,teller=big>0?(round%2?'horn':solo):big<0?(round%2?pluck:'flute'):stage===2?(round%2?solo:pluck):turn===0?pluck:turn===2&&stage===1?grand:turn===3&&half===2?pluck:solo,other=teller===pluck?solo:pluck;
 const low=scale.length===5?3:4;
 let t=0;const line=S.bars[m],end=line.at(-1);
  line.forEach(([d,l],i)=>{const who=S.two==='reveal'&&!big&&stage!==2&&m%2?other:teller,p=pitch(S.mode,d),to=line[i+1]?.[0],v=(t===0?.7:.58)*(who==='horn'?.8:1);
   // a small turn: a long note leans over to its neighbour before it goes on
   const lean=l>1&&to!=null&&to!==d&&k>15&&dice(seed+i,k)<.3;put(t,l*.98-(lean?.5:0),p+up(who),v,who,true);if(lean)put(t+l-.5,.48,pitch(S.mode,d+(to>d?1:-1))+up(who),v*.8,who,true);
   // the second voice
   if(full&&(round||puzzle)&&half!==2||big>0){const w=big>0?'harp':pluck;
    if(S.two==='split'){if(d>=0&&d<=4&&m%4>1)put(t,l,pitch(S.mode,4-d),.4,w)}                 // one voice becomes two that walk apart
    else if(S.two==='echo'){if(m%2&&t+l<B)put(t+l/2,l/2,p-12,.3,w)}                             // somebody answers, a little later
    else if(S.two==='hold'){if(t===0)for(let x=0;x<B;x+=2)put(x,2,pitch(S.mode,low),.34,w)}     // one note can't move away
    else if(t===0||l>1)put(t,l,p-(scale.includes(((p-HOME-7)%12+12)%12)?7:12),.3,w)}            // in fifths, as in the 9th century
   t+=l});
  // sometimes somebody has a word to say while the last note of a line rings
  if(m%4===3&&end[1]>2&&stage!==2&&!big&&dice(seed+99,k)<.45)[2,1,0].forEach((q,i)=>put(B-3+i+.02,.95,pitch(S.mode,end[0]+q)+up(other),.3,other));
  // the strings go along
  if(stage!==2&&big>=0)for(const[t,q]of STRUM[B])if(full||q!==7)put(t,B-t,HOME-12+q,full?.26:.2,pluck);
 // the drum, struck in the middle (38) and at the edge (50)
 const beat=B===6?[[0,38],[2,50],[3,38],[5,50]]:[[0,38],[3,50],[4,38],[6,50]];
 if(big>0)put(0,1,38,.42,'drum');
 else if(full)for(const[t,p]of beat)put(t,1,p,p===38?.28:.15,'drum');
 // the more urgent, the bigger the band: low strings and a drum on every beat, then the harp (the zither if the harp plays already) and more drum in between, and the horn at last. The tune stays as it is
 if(heat){const strong=B===8?[0,3,6]:[0,3],a=join(heat,0),p=join(heat,.3),e=join(heat,.5),h=join(heat,.75);
  for(let x=0;x<B;x++){const s=strong.includes(x);put(x,.9,HOME-(s||x%2?12:0),(s?.45:.26)*a,'lute');put(x,1,s?38:50,(s?.36:.13)*a,'drum');if(x%2===0)put(x,2,HOME-7,.3*a,'vielle');
   put(x+.5,.5,HOME+[0,7,12,7][x%4],.3*p,pluck==='harp'?'psaltery':'harp');put(x+.5,.6,50,.08*e,'drum')}
  for(const x of[0,B/2])notes.push({t:x*unit,d:(B/2+.4)*unit,p:HOME-12,v:.4*h,i:'horn',a:.35*unit,f:.4*unit});
  out.notes=notes.filter(n=>n.v>.002)}
 return out}
/* a song for the engine (engine.js). key: what must change before anything is heard, kin: relatives go on at the same place, bar(k): the next bar, strings: what they play before the tune (seconds) */
export function board(o){const T=tuneOf(o.tune),u=60/T.bpm/speed(o.heat);
 return{o,key:[o.tune,o.stage??0,!o.still,size(o.diff)].join(),kin:T.family+!o.still,size:size(o.diff),who:BAND,beats:T.beats,still:!!o.still,bar:k=>bar(k,o),sec:T.beats*u,strings:STRUM[T.beats].map(([t,q],i)=>({t:t*u,d:(T.beats-t)*u,p:HOME-12+q,v:.24+.03*i,i:WAY[T.way][0]}))}}
