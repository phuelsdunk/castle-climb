// A rating over time, for you (Me) and for the people you play (their page): a button for each speed and for how far back it looks, and a tap on the line tells the day.
const DAY=864e5,NAMES={bullet:'Bullet',blitz:'Blitz',rapid:'Rapid',no:'Daily'},SPAN=[['Week',7],['Month',30],['3 months',91],['Year',365],['All',1e5]],W=330,H=150,R=W-48;
let span=2; // the same for every graph, until the app is opened again
const day=(t,y)=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',...(y&&{year:'numeric'}),timeZone:y==='utc'?'UTC':undefined});
// the points from there on, with the rating you came in with at the start. Many points: only the last one of each stretch
export function cut(l,from,to){const i=l.findIndex(p=>p[0]>=from),b=i<0?l.slice(-1):l.slice(i),p=[...(i&&l.length?[[from,l.at(i<0?-1:i-1)[1]]]:[]),...(i<0?[]:b)];if(p.length<=95)return p;
 const w=(to-from)/60,o=new Map();for(const q of p.slice(1))o.set((q[0]-from)/w|0,q);return[p[0],...o.values()]}
// three lines at round numbers that hold everything
export function rungs(l){const a=Math.min(...l),b=Math.max(...l);for(const s of[10,20,25,50,100,150,200,250,300,400,500,1000]){const u=Math.min(s,50),lo=Math.floor(a/u)*u;if(lo+2*s>=b)return[lo,lo+s,lo+2*s]}return[0,1500,3000]}
// lines: {speed: [[when, rating], ...]} up to now, mine: {speed: [when, ...]}, your games against them, k: the speed to begin with, utc: the days are those of life.js
export function graph(el,{lines,mine,k,utc},now=Date.now()){let tap=null;
 const chip=(l,on,a)=>l.map(([v,t,off])=>`<button data-${a}="${v}" aria-pressed="${v===on}"${off?' disabled':''}>${t}</button>`).join('');
 function draw(){const all=lines[k]||[],first=all[0]?.[0]??now,from=Math.max(first,now-SPAN[span][1]*DAY),p=cut(all,from,now),last=all.at(-1)?.[1];if(p.length&&p.at(-1)[0]<now)p.push([now,last]);
  const top=`<div class="sp">${chip(Object.keys(NAMES).map(n=>[n,NAMES[n]]),k,'k')}</div>`;if(!p.length){el.innerHTML=top+`<div class="cd">Finish a ${NAMES[k]} game${k==='no'?', or one with no clock,':''} and your rating appears here.</div>`;return}
  const y=rungs(p.map(q=>q[1])),X=t=>(6+(R-6)*(t-from)/Math.max(1,now-from)).toFixed(1),Y=v=>(10+(y[2]-v)/(y[2]-y[0])*(H-34)).toFixed(1),d=last-p[0][1],q=tap===null?null:p.reduce((a,b)=>Math.abs(X(b[0])-tap)<Math.abs(X(a[0])-tap)?b:a),dot=(t,v,c)=>`<circle cx="${X(t)}" cy="${Y(v)}" r="4.500" class="${c}"/>`;
  const seen=(mine?.[k]||[]).filter(t=>t>=from),on=t=>p.reduce((a,b)=>Math.abs(b[0]-t)<Math.abs(a[0]-t)?b:a);
  el.innerHTML=top+`<div class="cd"><p class="hd2"><b>${q?q[1]:last}</b> <span class="soft">${q?'on '+day(q[0],utc?'utc':1):d>0?`▲ ${d} up`:d<0?`▼ ${-d} down`:'no change'}</span>${seen.length?'<span class="soft yo">your games</span>':''}</p>
<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${NAMES[k]} rating: ${p[0][1]} on ${day(from)}, ${last} today">${y.map(v=>`<path class="ln" d="M6 ${Y(v)}H${R}"/><text x="${W-2}" y="${+Y(v)+4}" text-anchor="end">${v}</text>`).join('')}<path class="rl" d="M${p.map(q=>X(q[0])+' '+Y(q[1])).join('L')}"/>${q?`<path class="at" d="M${X(q[0])} 8V${H-24}"/>`:''}${seen.map(t=>dot(...on(t),'my')).join('')}${dot(now,last,'nw')}${q?dot(...q,'my'):''}<text x="6" y="${H-3}">${day(from,now-from>330*DAY)}</text><text x="${R}" y="${H-3}" text-anchor="end">Today</text></svg><div class="wn">${chip(SPAN.map(([t],i)=>[i,t]),span,'w')}</div></div>`}
 el.onclick=e=>{const b=e.target.closest('button'),s=e.target.closest('svg');if(b){const a=b.dataset;if(a.k)k=a.k;else span=+a.w;tap=null;draw();el.querySelector(a.k?`[data-k="${k}"]`:`[data-w="${span}"]`)?.focus({preventScroll:true})}else if(s){const r=s.getBoundingClientRect();tap=(e.clientX-r.left)/r.width*W;draw()}};
 draw()}
