// Every sound of the app. All of them are recordings of real pieces (sounds.flac, made by tools/sound), also the little tunes.
// A move sounds after the piece and its weight, the piece it takes, the hand that puts it down and the time left on the clock. Never after how good it is: that would be a hint.
import {lim} from './life.js';
// where each recording is in sounds.flac: [start, length] in seconds
const TAKES={soft:[[.02,.245],[.285,.245],[.55,.245],[.815,.245],[1.08,.245]],click:[[1.345,.112]],take:[[1.477,.236],[1.733,.325],[2.078,.325]],wood:[[2.423,.205],[2.648,.205],[2.873,.205],[3.098,.205],[3.323,.205]],clear:[[3.548,.205],[3.773,.205],[3.998,.205],[4.223,.205]],deep:[[4.448,.225],[4.693,.225]],king:[[4.938,.275]],start:[[5.233,.612]]};
export const BOARDS={soft:'Walnut',wood:'Mahogany',clear:'Marble'};
// the weight of a piece: [half tones up, loudness, its recordings on the Walnut board: the bright ones for light pieces]
const WEIGHT={p:[2.5,.92,[1,4]],n:[1,.92,[1,3]],b:[.5,.92,[1,3,4]],r:[-1,1.04,[0,3]],q:[-2.2,1.1,[0,2]],k:[-3,1.14,[0,2]]};
// how much of a recording is heard: half with a minute left or less, all of it from ten minutes on, and in between it changes gradually
const part=left=>lim(.5+.5*Math.log10(Math.max(left,1)/60),.5,1);
// how firmly a dragged piece was put down, from -1 (gentle) over 0 (like a tap) to 1. h: [[ms, x, y]] in squares, end: when it was let go.
// The hand slows down just before that, so the fastest part of the last 150 ms counts. 6 squares a second is normal
export function force(h,end){const l=h.filter(p=>end-p[0]<150);let v=.1;for(let i=1,j=0;i<l.length;i++){while(j<i-1&&l[i][0]-l[j+1][0]>=30)j++;const t=l[i][0]-l[j][0];if(t>=16)v=Math.max(v,Math.hypot(l[i][1]-l[j][1],l[i][2]-l[j][2])/t*1000)}return lim(Math.log2(v/6)/2,-1,1)}
// somebody else's hand. pace: how quick they are compared with others (habit('pace') of a person), quick: this move compared with their usual, 2 is twice as fast
export const touch=(pace=0,quick=1)=>lim(pace*.4+lim(Math.log2(quick)*.15,-.4,.4)+(Math.random()-.5)*.8,-1,1);
// what is heard for a move of chess.js: [{t: when, l: which recordings, v: loudness, r: speed, cut: highest tone, s: which part}]. f: the hand, left: seconds on the clock of whoever moves, Infinity without a clock, nothing outside a game
export function notes(m,{f=0,left,board='soft'}={}){const out=[],s=part(left??600),close=.2+.8*s; // close: the two parts of a capture or castling move together too
 const put=(t,p,f,took)=>{const[up,loud,own]=WEIGHT[p],v=.6*2**(f*.6)*loud,r=2**((f*1.5+up)/12);
  // the hit sounds like the piece that is taken, the landing like the piece that takes
  if(took){const u=WEIGHT[took][0];out.push({t,l:TAKES.take,v:v*.75,r:2**((f*1.5+u*1.4)/12),cut:2200*2**(f*1.2+u*.35),s:.3*s+.1});t+=.095*close}
  out.push({t,l:board==='soft'?own.map(i=>TAKES.soft[i]):TAKES[board],v:f>0?v*(1-.3*f):v,r,cut:(board==='soft'?5000:14000)*2**((f<0?f*2.6:f*1.8)+up*.25),s});
  if(f>0)out.push({t,l:TAKES.click,v:.34*f,r:1,cut:9000,s});if(left===Infinity)out.push({t,l:TAKES.deep,v:v*.3,r,cut:1400,s:1});return t};
 const is=c=>m.flags?.includes(c);let t;
 if(is('k')||is('q')){put(0,'k',f);t=put((is('q')?.36:.2)*close,'r',f)} // a long castling takes the rook further
 else if(is('e')){put(0,'p',f);t=put(.2*close,'p',Math.max(-1,f-.7))} // en passant: the pawn lands first, then the other one is taken away
 else{t=put(0,m.piece,f,m.captured);if(m.promotion)t=put(t+.26*close,m.promotion,f)}
 if(/[+#]/.test(m.san))put(t+.14*close,is('k')||is('q')?'r':m.promotion||m.piece,Math.max(-1,f-.8)); // check: a quiet second knock
 return out}
// a little tune: the recording with the clearest note, played faster for a higher one. gap: between two notes, t: when it begins
const tune=(l,gap,t=0)=>l.map((r,i)=>({t:t+i*gap,l:[TAKES.soft[4]],v:.6,r,cut:7000,s:1}));
// set(): {on, board}, what the player chose
export function sounds(set){let ac,wav,hand=0;const old={};
 // Phones allow sound only from a real touch: the end of a tap or a click, not its start, and not a move that arrives later. So every one of them wakes it, also after a call or another app took it away
 const wake=()=>{if(!set().on)return;try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();load()}if(ac.state!=='running')return ac.resume()?.catch(()=>{})}catch{}};
 let busy;const load=()=>busy??=fetch('sounds.flac').then(r=>r.arrayBuffer()).then(b=>new Promise((y,n)=>ac.decodeAudioData(b,y,n))).then(b=>{wav=b},()=>{busy=null});
 for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,wake,{capture:true,passive:true});
 addEventListener('pointerdown',()=>{hand=0},{capture:true,passive:true}); // a new touch, a new hand
 // a sound that had to wait too long is dropped, or they would all come at once
 const all=(l,late)=>{if(!set().on)return;const w=wake(),at=Date.now(),go=()=>{if(ac.state==='running'&&wav&&Date.now()-at<400)try{l.forEach(o=>hit(o,late))}catch{}};if(!ac)return;if(!w&&wav)go();else Promise.all([w,load()]).then(go)};
 // one recording, never the same one twice in a row, each time in a slightly different tone. One that stands alone keeps its tone, or the tunes would be false
 const hit=(o,late=0)=>{const id=o.l[0][0],l=o.l.filter(q=>q!==old[id]),[from,len]=old[id]=(l.length?l:o.l)[Math.random()*(l.length||o.l.length)|0],b=ac.createBufferSource(),c=ac.createBiquadFilter(),g=ac.createGain(),r=o.r*2**(o.l.length>1?(Math.random()*.4-.2)/12:0),a=ac.currentTime+late+o.t,s=len*o.s,e=a+s/r;
  b.buffer=wav;b.playbackRate.value=r;c.type='lowpass';c.frequency.value=Math.min(o.cut,ac.sampleRate/2);g.gain.setValueAtTime(o.v,a);g.gain.setValueAtTime(o.v,Math.max(a+.02,e-.05));g.gain.linearRampToValueAtTime(0,e);b.connect(c).connect(g).connect(ac.destination);b.start(a,from,s)};
 return{
  // the board says how firmly the piece was put down. It counts for the next move
  hand:f=>{hand=f},
  // f: the hand of somebody else. Their piece slides over the board, so it lands a little later
  move(m,{f,left}={}){const own=f===undefined;all(notes(m,{f:own?hand:f,left,board:set().board}),own?0:.1);hand=0},
  // solved, built or finished, once the piece has landed, and something to celebrate, like a won game
  good:()=>all(tune([.75,.94,1.12],.09),.2),up:()=>all([...tune([.67,.84,1,1.34],.12),...tune([1],0,.6),...tune([1.68,1.34,.67],0,.74)],.25),
  // new gear: a herald's call, one note three times and then up. It often comes right after a won game, so it must not sound like that
  gear:()=>all([...tune([.75],0),...tune([.75,.75],.1,.2),...tune([1.12],0,.42),...tune([.75],0,.64),...tune([.75,1.12,1.5],0,.86)],.1),
  // one low knock after the piece has landed, the same for every mistake. Not the deepest recording: small speakers can't play it
  bad:()=>all([{t:0,l:[TAKES.soft[0]],v:.6,r:.72,cut:2500,s:1}],.32),
  start:()=>all([{t:0,l:TAKES.start,v:.6,r:1,cut:1500,s:1}]),
  // a lost game: two calm knocks down, and the king falls over
  fall:()=>all([...tune([.94,.7],.2),{t:.48,l:TAKES.king,v:.9,r:1,cut:3000,s:1}],.35)}}
