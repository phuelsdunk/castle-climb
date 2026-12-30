// The chess life of the people you play: an age, a rating for each kind of speed, and how those change from day to day. All of it is worked out again from
// their number, the first meeting (by: [rating, 1 if with a clock, when, which rating]) and your games against them, so nothing else is saved.
// Hidden: what they can really do (a random walk that leans upwards for weaker, younger and newer players) and their form of the day. Shown: the rating, which follows the results of games against others.
// Measured on the ratings of 7,825 Blitz players of Lichess over two years and of 40,000 who play several speeds, see tools/life. The sizes for age come from studies.
import {dice,bell} from './human-style.js';
const DAY=864e5,WALK=55,FORM=27,LAST=21,K=32,PAST=365;
export const lim=(v,a,b)=>Math.min(b,Math.max(a,v));
const at=(x,X,Y)=>{if(x<=X[0])return Y[0];const i=X.findIndex(v=>v>=x);return i<0?Y.at(-1):Y[i-1]+(Y[i]-Y[i-1])*(x-X[i-1])/(X[i]-X[i-1])};
export const RATINGS=['bullet','blitz','rapid','no'];
// points a year: the average of a level, and what age and the years since they started add to it. MEAN is what those two add on average, so that the average stays as measured
export const drift=e=>at(e,[1100,1300,1500,1700],[59,29,7,0]);
export const young=(e,age,years)=>at(age,[8,18,27,40,55,70],[60,40,15,0,-10,-25])*at(e,[1200,2200],[1,.4])+at(years,[0,1,4],[70,40,0])*at(e,[1200,1800],[1,.3]);
const MEAN=e=>at(e,[400,800,1200,1600,2000,2400],[26,26,25,17,10,6]);
// how old they were when they started and when you met. Stronger players mostly started younger and have played for longer
export function born(who,e){const r=dice(who,'age'),z=(e-1400)/350,start=Math.round(lim(15*Math.exp(.5*bell(r)-.2*z),5,60)),years=lim(8*Math.exp(.75*bell(r)+.3*z),Math.max(.3,(e-1000)/250,7-start),80-start);return{start,years,age:start+years}}
// the usual gap between two speeds for a level, and how far people are from it
const GAP={blitz:e=>[at(e,[900,1150,1450,1750,2050,2350],[32,81,66,-8,-85,-146]),at(e,[700,1300,1900,2400],[140,195,140,107])],rapid:e=>[at(e,[900,1150,1450,1750,2050,2350],[127,187,181,144,108,43]),at(e,[700,1300,1900,2400],[114,136,103,90])]};
// games: yours against them, [when, which rating, what it did to theirs]. Gives a line of [when, rating] for each speed, one point a day from the year before you met, the ratings of today (now) and what they can do today (can)
export function life(who,[e,,t,k],games=[],now=Date.now()){t=t>1.6e12&&t<now?t:now;const m=Math.floor(t/DAY),end=Math.floor(now/DAY),r=dice(who,'life'),b=born(who,e),from=m-Math.min(PAST,Math.floor(b.years*365));
 // every speed on the scale of the others. Daily is like Rapid
 const g=[bell(r),bell(r),bell(r)],[p,s]=GAP.blitz(e),[q,v]=GAP.rapid(e),off=[-p-s*g[0],0,q+v*g[1],q+v*g[1]+80*g[2]],o=off[Math.max(0,RATINGS.indexOf(k))],goal=off.map(x=>lim(e+x-o,400,2900));
 // how often they play each speed, on a day
 const often=RATINGS.map((x,i)=>lim(.5*Math.exp(.8*bell(r)),.08,.9)*(x===k?1.3:1)*(i===3?.3:1)),many=2+r()*5;
 let up=0,quick=0,slow=0,f=FORM*bell(r),R=goal.map(()=>bell(r)*50+f),moved=goal.map(()=>0);const line=goal.map(()=>[]),keep=Math.exp(-1/LAST);
 // bullet follows the quick side of their chess, Rapid the slow one and Blitz both, as real ratings do
 const level=()=>[quick,(quick+slow)/1.673,slow,slow].map(v=>v+up),mine=new Map();for(const[at,k,d]of games){const y=Math.floor(at/DAY);mine.set(y,[...(mine.get(y)||[]),[RATINGS.indexOf(k),d]])}
 for(let d=from;d<=end;d++){
  if(d>from){const age=b.age+(d-m)/365,L=lim(e+up+slow,400,2900),x=bell(r),y=bell(r),w=WALK/Math.sqrt(365);up+=(drift(L)+young(L,age,age-b.start)-MEAN(L))/365;quick+=w*x;slow+=w*(.4*x+.917*y);f=f*keep+FORM*Math.sqrt(1-keep*keep)*bell(r)}
  const L=level();for(let i=0;i<4;i++)if(r()<often[i])for(let n=1+(r()*many|0);n--;){const x=(r()-.5)*200,p=v=>1/(1+10**(v/400));R[i]+=K*((r()<p(R[i]-L[i]-f+x)?1:0)-p(x))} // x: how much stronger the other one is
  if(d===m)moved=goal.map((v,i)=>v-R[i]); // on the day you meet the rating is the one you see
  for(const[i,c]of mine.get(d)||[])if(i>=0)R[i]+=c;
  R.forEach((v,i)=>line[i].push([d*DAY,v]))}
 const say=(v,i)=>Math.round(lim(v+moved[i],400,2900)),L=level(),of=f=>Object.fromEntries(RATINGS.map((k,i)=>[k,f(i)]));
 return{line:of(i=>line[i].map(([t,v])=>[t,say(v,i)])),now:of(i=>say(R[i],i)),can:of(i=>say(L[i]+f,i)),start:b.start,age:Math.floor(b.age+(end-m)/365)}}
