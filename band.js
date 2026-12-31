// The music at a board: tunes.js has the melodies, this plays them. bar() works out one bar at a time from what is going on right now, so there is no end and no gap, and every change comes at the next bar line.
// It may follow the opening, the stage of the game, the lower clock and how hard a puzzle is. Never who is winning or how good a move was: that would be a hint.
// Everything rests on the same note (HOME), so that the drone never stops, not even between two tunes. How it sounds: docs/sound-design.md
import {TUNES} from './tunes.js';
export const HOME=62;
const MODE={dorian:[0,2,3,5,7,9,10],bright:[0,2,4,5,7,9,10],dark:[0,2,3,5,7,8,10],five:[0,2,4,7,9]};
const pitch=(m,d)=>{const s=MODE[m],n=s.length;return HOME+12*Math.floor(d/n)+s[((d%n)+n)%n]};
// who plucks, who tells the tune and who joins in the middlegame, on the way of chess from India to Europe
const WAY={India:['harp','flute','flute'],Persia:['psaltery','flute','oud'],Sicily:['oud','vielle','horn'],Europe:['harp','vielle','horn'],Court:['psaltery','vielle','flute'],Isle:['harp','flute','vielle']};
export const BAND=[...new Set([...Object.values(WAY).flat(),'drum','drone'])];
const read=t=>t.split(' | ').map(b=>b.split(' ').map(q=>{const[d,l]=q.split('/');return[+d,+(l??1)]})),made={};
// a tune with its 16 bars. The nearest opening before it on the board is its parent; family: the head
export function tuneOf(k){if(made[k])return made[k];const o=TUNES[k],head=Array.isArray(o)&&o.length>5;let t;
 if(head){const[way,mode,beats,bpm,frame,rest,two]=o,[a,b,open,close]=read(frame);t={family:k,way,mode,beats,bpm,two,a,b,open,close,rest:read(rest)}}
 else{const[from,s,two]=Array.isArray(o)?o:[Object.keys(TUNES).filter(q=>k.startsWith(q+' ')).sort((p,q)=>q.length-p.length)[0],o],p=tuneOf(from),own=read(s);t={...p,two:two||p.two,rest:own.length<5?[p.rest[0],...own]:own}}
 const{a,b,open,close,rest:[c,...mid]}=t;return made[k]={...t,bars:[a,b,c,open,a,b,c,close,...mid,a,b,c,close]}}
// how fast, from the seconds on the lower clock (none: no clock): calm down to a minute, a third faster at ten seconds
export const speed=left=>left==null?1:1+Math.min(1,Math.max(0,(60-left)/50))/3;
// a puzzle much harder than the player's rating is a giant (1), a much easier one something light (-1)
const size=diff=>diff>150?1:diff<-150?-1:0;
// chances that are always the same for the same numbers
const dice=(a,b)=>{let h=Math.imul(a^b*0x9e3779b1,0x2c1b3c6d);h=Math.imul(h^h>>>15,0x297a2d39);return((h^h>>>13)>>>0)/2**32};
// how much higher or lower an instrument tells the tune, and how the strings go along: [beat, half tones above the low home note]
const up=i=>i==='flute'?12:i==='horn'?-12:0,STRUM={6:[[0,0],[2,7],[3,12],[5,7]],8:[[0,0],[2,7],[4,12],[6,7]]};
/* k: which bar. tune: a key of TUNES, stage: 0 opening, 1 middlegame, 2 endgame, left: seconds on the lower clock, diff: only for a puzzle, its rating minus the player's, still: nothing has been played yet, only the drone,
 seed: the small turns, others in every game. Returns {sec: how long it takes, notes: [{t, d: seconds, p: pitch, v: loudness, i: instrument, f: seconds to fade, tune: is it the melody}]} */
export function bar(k,{tune,stage=0,left,diff,still,seed=0}){
 const S=tuneOf(tune),B=S.beats,[pluck,solo,grand]=WAY[S.way],scale=MODE[S.mode],m=k%16,round=(k>>4)%4,half=m>>2,late=left!=null&&left<=10,puzzle=diff!=null,big=size(diff);
 const unit=60/(S.bpm*speed(left)*(stage===2?.8:big>0?.86:1)),notes=[],put=(t,d,p,v,i,tune)=>notes.push({t:t*unit,d:d*unit,p,v,i,...tune&&{tune}});
 for(const[q,v]of[[-12,.2],[-5,.15]])notes.push({t:0,d:B*unit+.6,p:HOME+q,v,i:'drone',f:.6}); // it leans into the next bar, so there is never a hole
 const out={sec:B*unit,notes};if(still)return out;
 // every round of 16 bars somebody else tells the tune. big: a giant (low, a horn, a slow drum) or something light
 const full=stage===1||puzzle&&!big,turn=round+(stage===1?seed%3:0)&3,teller=big>0?(round%2?'horn':solo):big<0?(round%2?pluck:'flute'):stage===2?(round%2?solo:pluck):turn===0?pluck:turn===2&&stage===1?grand:turn===3&&half===2?pluck:solo,other=teller===pluck?solo:pluck;
 const low=scale.length===5?3:4;
 if(!late){let t=0;const line=S.bars[m],end=line.at(-1);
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
  if(stage!==2&&big>=0)for(const[t,q]of STRUM[B])if(full||q!==7)put(t,B-t,HOME-12+q,full?.26:.2,pluck)}
 // the drum, struck in the middle (38) and at the edge (50). In the last seconds it is alone with the drone, so that one can think
 const beat=B===6?[[0,38],[2,50],[3,38],[5,50]]:[[0,38],[3,50],[4,38],[6,50]];
 if(late)for(let t=0;t<B;t++)put(t,1,t%(B/2)?50:38,t%(B/2)?.1:.24,'drum');
 else if(big>0)put(0,1,38,.42,'drum');
 else if(full||speed(left)>1.1)for(const[t,p]of beat)if(full||t%2===0)put(t,1,p,p===38?.28:.15,'drum');
 return out}
/* the next bar, again and again. what(): what is going on (the second thing bar() gets). A change never cuts into a melody; it is handed over (the player chose this from four ways):
 a tune from elsewhere: the old one comes home, slowing down a little, the new strings play a bar alone, the old instrument begins the new tune and passes it on, and the speed goes over step by step.
 A relative waits only while the middle of the tune is played, goes on at the same place, and the middlegame joins in at the end of a line, little by little. Puzzles in a row: a tune first sings its verse of 8 bars, and whoever is quicker than that skips a theme.
 In the last ten seconds there is no tune, so everything changes at once */
export function band(what){let k=0,cur,unit=0,home=false,hand=0,grow=0,told;
 const paced=b=>{const own=b.sec/tuneOf(cur.tune).beats;unit=unit?(unit+own)/2:own;const f=unit/own;return{sec:b.sec*f,notes:b.notes.map(n=>({...n,t:n.t*f,d:n.d*f}))}};
 const ending=o=>{const b=paced(bar(k|15,o)),w=t=>t*(1+.15*t/b.sec);home=true;return{sec:w(b.sec),m:15,notes:b.notes.map(n=>({...n,t:w(n.t),d:w(n.t+n.d)-w(n.t)}))}};
 const strings=()=>{const T=tuneOf(cur.tune),u=60/T.bpm/speed(cur.left),b=bar(0,{...cur,still:true});STRUM[T.beats].forEach(([t,q],i)=>b.notes.push({t:t*u,d:(T.beats-t)*u,p:HOME-12+q,v:.24+.03*i,i:WAY[T.way][0]}));b.sec=T.beats*u;return{...paced(b),m:-1}};
 const play=o=>{const b=bar(k,o),mine=b.notes.filter(n=>n.tune),who=mine[0]?.i;
  if(grow){for(const n of b.notes)if(!n.tune&&n.i!=='drone')n.v*=1-grow/5;grow--}
  if(hand){hand--;if(who&&told&&told!==who){b.notes.push(...mine.map(n=>({...n,p:n.p-up(who)+up(told),v:n.v*(hand?.75:.5),i:told})));for(const n of mine)n.v*=hand?.4:.8}}
  if(!hand&&who)told=who;b.m=k%16;if(!o.still)k++;return{...paced(b),m:b.m}};
 return()=>{const o=what(),was=home;home=false;cur??=o;if(was)k=(k|3)+1; // after coming home it goes on with a new line
  if(o.tune===cur.tune&&o.stage===cur.stage&&!o.still===!cur.still&&size(o.diff)===size(cur.diff))return play(cur=o);
  const old={...cur,left:o.left},other=tuneOf(o.tune).family!==tuneOf(cur.tune).family||!o.still!==!cur.still,late=o.left<=10,m=k%16;
  if(!late&&!cur.still&&k){
   if(o.diff!=null&&cur.diff!=null&&(other?k<8:size(o.diff)!==size(cur.diff)&&k%8))return play(old);
   if((other||o.stage===2)&&!was&&k%8)return ending(old);          // at k%8 it has just come home by itself
   if(!other&&o.stage!==2&&(o.stage!==cur.stage?k%4:m>8&&m<12))return play(old)}
  const first=cur.still||!k;if(o.stage===1&&!cur.stage&&!other)grow=4;hand=late||first?0:2;cur=o;
  if(other)k=0;
  return other&&!late&&!first&&!o.still?strings():play(o)}}
