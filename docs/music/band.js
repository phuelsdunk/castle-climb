// A sample, not part of the app yet (README.md). The band: bar(k, state) works out bar number k from what is going on right now. There is no song with an end, only the next bar,
// so it goes on for ever and every change comes at the next bar line. Everything rests on the same note (HOME), so that the drone never stops, not even between two tunes.
export const HOME=62;
const MODE={dorian:[0,2,3,5,7,9,10],bright:[0,2,4,5,7,9,10],dark:[0,2,3,5,7,8,10],five:[0,2,4,7,9]}; // five: only five notes
const pitch=(m,d)=>{const s=MODE[m],n=s.length;return HOME+12*Math.floor(d/n)+s[((d%n)+n)%n]};
// who plays where on the way of chess. Only kinds of instruments that were there before about the year 1000
export const WAY={India:{pluck:'harp',solo:'flute',grand:'flute'},Persia:{pluck:'psaltery',solo:'flute',grand:'oud'},Sicily:{pluck:'oud',solo:'vielle',grand:'horn'},Europe:{pluck:'harp',solo:'vielle',grand:'horn'}};
/* The tunes: steps of the mode (0 is home, 7 the octave, in "five" 5), with a length if it isn't 1. a b c are the first bars, open and close the two endings, mid the four bars in the middle.
 from: the family. A child keeps a, b and both endings and changes the rest, so you hear at once where it belongs */
const T={
 'Sicilian Defense':{kind:'opening',way:'Sicily',mode:'dorian',beats:6,bpm:230,a:'4 3 4 5/2 4',b:'3 2 3 4/2 3',c:'2 1 2 3 2 1',open:'1/3 4/3',close:'2 1 -1 0/3',mid:['7/2 6 5/2 4','5/2 6 7/3','6 5 4 5/2 4','3 2 1 4/3']},
 'Sicilian with d6':{from:'Sicilian Defense',c:'2 3 4 3 2 1',mid:['4/2 5 6/2 5','7 6 5 6/3','5 4 3 4/2 3','2 3 1 4/3']},
 'Sicilian: Najdorf':{from:'Sicilian with d6',mid:['4 5 6 7/2 8','9 8 7 8/2 7','6 5 4 5/2 4','2 3 1 4/3']},
 'Sicilian: Closed':{from:'Sicilian Defense',c:'2/3 1/3',mid:['4/3 5/3','4/2 3 2/3','3/3 4/3','3 2 1 4/3']},
 'French Defense':{kind:'opening',way:'Europe',mode:'dark',beats:8,bpm:220,a:'0/2 2 3 4/4',b:'5/2 4 3 2/4',c:'3 4 3 2 1/2 2/2',open:'3/2 2/2 1/4',close:'2/2 1/2 0/4',mid:['4/2 5 6 7/4','6 5 4 5 4/4','3/2 4 5 4/2 3/2','2/2 3/2 1/4']},
 'French: Advance':{from:'French Defense',c:'3 4 5 4 3/2 2/2',mid:['4 5 6 7 8/4','7/2 6 5 4/4','5/2 4 3 4/2 3/2','2/2 3/2 1/4']},
 "King's Indian setups":{kind:'opening',way:'India',mode:'five',beats:8,bpm:290,a:'0 1 2 1 3/2 2/2',b:'3 4 3 2 1/2 2/2',c:'3 2 1 2 1 0 -1/2',open:'0/2 1/2 3/4',close:'1 0 -1 1 0/4',mid:['5/2 4 3 5/2 4/2','6 5 4 5 3/4','4/2 3 2 3 2 1/2','2/2 1/2 3/4']},
 "King's Indian with e4":{from:"King's Indian setups",c:'3 4 3 2 1 0 -1/2',mid:['5 6 7 6 5/2 4/2','5 4 3 4 5/4','4 3 2 3 2 1 0/2','2/2 1/2 3/4']},
 // two at once
 'Fork':{kind:'puzzle',way:'Persia',mode:'bright',beats:6,bpm:250,two:'split',a:'2/2 3 4/2 3',b:'2 3 4 2/3',c:'2/2 1 0 1 2',open:'3 2 1 4/3',close:'3 2 1 0/3',mid:['7/2 4 7/2 4','4 3 2 4/3','3/2 4 2/2 3','1 2 3 4/3']},
 'Discovered attack':{from:'Fork',two:'reveal',c:'2/2 3 4 3 2',mid:['4/3 7/3','6 5 4 5/3','4/2 5 3/2 4','1 2 3 4/3']},
 // on one line
 'Pin':{kind:'puzzle',way:'Persia',mode:'dorian',beats:8,bpm:240,two:'hold',a:'4 5 4 3 4/4',b:'2 3 4 3 2/4',c:'3 2 1 2 3/2 1/2',open:'2/2 3/2 4/4',close:'2/2 1/2 0/4',mid:['7/2 6 5 6/4','5/2 4 3 4/4','5 4 3 4 5/2 3/2','2/2 1/2 4/4']},
 'Skewer':{from:'Pin',two:'fifth',c:'5 4 3 2 1/2 2/2',mid:['8 7 6 5 4/4','7 6 5 4 3/4','6 5 4 3 2/4','3/2 1/2 4/4']},
 // the hunt for the king
 'Quick checkmate':{kind:'puzzle',way:'Europe',mode:'bright',beats:6,bpm:285,two:'fifth',a:'0/2 2 4/2 2',b:'4/2 5 4/3',c:'4 3 2 3 2 1',open:'2/2 3 4/3',close:'2/2 1 0/3',mid:['7/2 7 4/2 4','5/2 6 7/3','6 5 4 5 4 3','2/2 3 4/3']},
 'Checkmate pattern':{from:'Quick checkmate',c:'4/2 3 2/2 1',mid:['4/2 4 7/2 7','8 7 6 7/3','5/2 4 3/2 2','2/2 3 4/3']},
 // a piece to catch
 'Hanging piece':{kind:'puzzle',way:'India',mode:'five',beats:6,bpm:255,two:'fifth',a:'3/2 2 3/2 5',b:'4/2 3 2/3',c:'2/2 1 2/2 3',open:'1/2 2 3/3',close:'1/2 -1 0/3',mid:['5/2 6 5/2 4','3/2 4 5/3','4/2 3 2/2 1','2/2 1 3/3']},
 'Trapped piece':{from:'Hanging piece',two:'hold',c:'2 3 2 1 2 1',mid:['5 3 5 4/3','4 2 4 3/3','3 1 3 2/3','1 2 1 3/3']},
 // lured away
 'Luring a defender away':{kind:'puzzle',way:'Sicily',mode:'dark',beats:6,bpm:225,two:'echo',a:'0 1 2 4/3',b:'3 2 3 1/3',c:'2 3 4 3/2 2',open:'1/2 2 4/3',close:'2/2 1 0/3',mid:['4 5 4 7/3','6 5 4 5/3','4 3 2 3/2 4','2/2 1 4/3']},
 'Luring into a trap':{from:'Luring a defender away',c:'4 3 2 1/2 2',mid:['7 6 5 4/3','6 5 4 3/3','5 4 3 2/2 3','2/2 1 4/3']},
 'Sacrifice':{from:'Luring a defender away',two:'fifth',c:'2/2 1 0/3',mid:['4/3 2/3','0/3 2/3','4 5 6 7/2 6','5 4 3 4/3']},
 // alone
 'Pawn promotion':{kind:'puzzle',way:'Europe',mode:'bright',beats:8,bpm:250,two:'fifth',a:'0/2 1 0 2/4',b:'1/2 2 1 3/4',c:'2/2 3 2 4/2 3/2',open:'2/2 3/2 4/4',close:'2/2 1/2 0/4',mid:['3/2 4 3 5/4','4/2 5 4 6/4','5/2 6 5 7/4','6 5 4 5 4/4']}};
const read=t=>t.split(' ').map(q=>{const[d,l]=q.split('/');return[+d,+(l??1)]});
const make=n=>{const o=T[n],b=o.from?{...make(o.from),...o,family:make(o.from).family}:{...o,family:n};return b};
export const TUNES=Object.fromEntries(Object.keys(T).map(n=>{const o=make(n),A=e=>[o.a,o.b,o.c,e];return[n,{...o,name:n,bars:[...A(o.open),...A(o.close),...o.mid,...A(o.close)].map(read)}]}));
// how fast, from the seconds on the lower clock (null: no clock): calm down to a minute, a third faster at ten seconds
export const speed=left=>left==null?1:1+Math.min(1,Math.max(0,(60-left)/50))/3;
// a string of gut or silk under a soft finger: the bright scratch at the start of a plucked tone is taken off
export const soft=(i,d)=>{if(!['harp','psaltery','oud'].includes(i))return d;let a=0,b=0;return d.map((v,n)=>{a+=.42*(v-a);b+=.42*(a-b);return b*1.25*Math.min(1,n/90)})};
/* state: tune, stage (0 opening, 1 middlegame, 2 endgame), left (seconds on the lower clock or null), diff (rating of the puzzle minus the player's).
 Returns {sec: how long the bar takes, notes: [{t, d: seconds, p: pitch, v: loudness, i: instrument}]} */
export function bar(k,{tune,stage=0,left=null,diff=0}){
 const S=TUNES[tune],B=S.beats,W=WAY[S.way],m=k%16,round=Math.floor(k/16)%4,half=m>>2,late=left!=null&&left<=10,puzzle=S.kind==='puzzle',big=puzzle?(diff>150?1:diff<-150?-1:0):0;
 const unit=60/(S.bpm*speed(left)*(stage===2?.8:big>0?.86:1)),notes=[],put=(t,d,p,v,i)=>notes.push({t:t*unit,d:d*unit,p,v,i});
 // the drone leans into the next bar, so there is never a hole
 for(const[q,v]of[[-12,.2],[-5,.15]])notes.push({t:0,d:B*unit+.6,p:HOME+q,v,i:'drone'});
 // each round of 16 bars somebody else tells the tune. big: a giant (low, a horn, a slow drum) or something light
 const full=stage===1||puzzle&&!big,teller=late?null:big>0?(round%2?'horn':W.solo):big<0?(round%2?W.pluck:'flute'):stage===2?(round%2?W.solo:W.pluck):round===0?W.pluck:round===2&&stage===1?W.grand:round===3&&half===2?W.pluck:W.solo;
 const up=i=>i==='flute'?12:i==='horn'?-12:0;
 if(teller){let t=0;const swap=S.two==='reveal'&&!big&&stage!==2,other=teller===W.pluck?W.solo:W.pluck;
  for(const[d,l]of S.bars[m]){const who=swap&&m%2?other:teller,p=pitch(S.mode,d);put(t,l*.98,p+up(who)-(stage===2&&round%2===0?12:0),(t===0?.7:.58)*(who==='horn'?.8:1),who);
   if(full&&(round||puzzle)&&half!==2||big>0){const n=MODE[S.mode].length,low=n===5?3:4,v=.3,w=big>0?'harp':W.pluck;
    if(S.two==='split'){if(d>=0&&d<=4&&m%4>1)put(t,l,pitch(S.mode,4-d),.4,w)}      // one voice becomes two that walk apart
    else if(S.two==='echo'){if(m%2&&t+l<B)put(t+l/2,l/2,p-12,v,w)}                  // somebody answers, a little later
    else if(S.two==='hold'){if(t===0)for(let x=0;x<B;x+=2)put(x,2,pitch(S.mode,low),.34,w)} // one note can't move away
    else if(t===0||l>1)put(t,l,p-(MODE[S.mode].includes(((p-HOME-7)%12+12)%12)?7:12),v,w)} // singing in fifths, as in the 9th century
   t+=l}
  // the strings go along
  const pat=B===6?[[0,0],[2,7],[3,12],[5,7]]:[[0,0],[2,7],[4,12],[6,7]];if(stage!==2&&big>=0)for(const[t,q]of pat)if(t===0||full||t===pat[2][0])put(t,B-t,HOME-12+q,full?.26:.2,W.pluck)}
 // the drum, a frame drum struck in the middle (38) and at the edge (50)
 const beat=B===6?[[0,38],[2,50],[3,38],[5,50]]:[[0,38],[3,50],[4,38],[6,50]],hurry=speed(left)>1.1;
 if(late)for(let t=0;t<B;t++)put(t,1,t%(B/2)?50:38,t%(B/2)?.1:.24,'drum');
 else if(big>0)put(0,1,38,.42,'drum');
 else if(full||hurry)for(const[t,p]of beat)if(full||t%2===0)put(t,1,p,p===38?.28:.15,'drum');
 return{sec:B*unit,notes:notes.sort((a,b)=>a.t-b.t)}}
