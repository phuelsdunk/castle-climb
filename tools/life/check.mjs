// do the lives of life.js move like real ratings? Prints the same numbers for both. Real ones: an.py and speeds.py
import {life,born,young,RATINGS} from '../../life.js';
const N=3000,now=Date.UTC(2026,0,1),H=[1,3,7,14,30,60,120,180,270,360],REAL=[41,46,57,65,72,77,86,90,93,98],sd=l=>Math.sqrt(l.reduce((a,v)=>a+v*v,0)/l.length),mean=l=>l.reduce((a,v)=>a+v,0)/l.length;
const cor=(a,b)=>{const A=mean(a),B=mean(b),c=(x,X,y,Y)=>x.reduce((s,v,i)=>s+(v-X)*(y[i]-Y),0);return c(a,A,b,B)/Math.sqrt(c(a,A,a,A)*c(b,B,b,B))};
const T0=Date.now(),L=Array.from({length:N},(_,i)=>{const e=900+i%12*100;return{e,...life(i*7919,[e,1,now-400*864e5,'blitz'],[],now)}});console.log('one life takes',((Date.now()-T0)/N).toFixed(2),'ms');
const after=L.map(l=>Object.fromEntries(RATINGS.map(k=>[k,l.line[k].slice(-400).map(p=>p[1])])));
console.log('days between   ',H.join('  '));console.log('real           ',REAL.join('  '));console.log('spread of change',H.map(h=>Math.round(sd(after.flatMap(l=>[5,15,30].map(i=>l.blitz[i+h]-l.blitz[i]))))).join('  '));
for(const[a,b]of[[900,1100],[1200,1300],[1400,1500],[1600,1700],[1800,2000]])console.log(a,'to',b,': a year on average',Math.round(mean(L.map((l,i)=>[l.e,after[i].blitz[360]-after[i].blitz[0]]).filter(p=>p[0]>=a&&p[0]<=b).map(p=>p[1]))));
const month=(l,k,m)=>mean(l[k].slice(m*30,m*30+30));for(const[a,b]of[['bullet','blitz'],['blitz','rapid'],['bullet','rapid']]){const d=k=>after.map(l=>month(l,k,6)-month(l,k,1)),x=d(a),y=d(b);console.log(a,b,'five months: alike',cor(x,y).toFixed(2),' ratings alike',cor(L.map(l=>l.now[a]),L.map(l=>l.now[b])).toFixed(2),' median gap',Math.round(L.map(l=>l.now[b]-l.now[a]).sort((p,q)=>p-q)[N/2]))}
console.log('what they can do against the rating, spread',Math.round(sd(L.map(l=>l.can.blitz-l.now.blitz))),'mean',Math.round(mean(L.map(l=>l.can.blitz-l.now.blitz))));
// MEAN of life.js: what age adds on average. The spread is why WALK is lower than in fit.py: age already sets people apart
const age=[400,800,1200,1600,2000,2400].map(e=>{const y=Array.from({length:20000},(_,i)=>{const b=born(i*7919,e);return young(e,b.age,b.years)}),m=mean(y);return[m,sd(y.map(v=>v-m))]});
console.log('age adds on average (MEAN)',age.map(a=>Math.round(a[0])).join(' '),' spread',age.map(a=>Math.round(a[1])).join(' '));
