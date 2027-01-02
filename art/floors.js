// The floors of the stops, one for each step: new, 1 of 3, 2 of 3, done, gold. Flat tiles [corners, colour, weight of the ink line (0: none), height], x to the right and y towards you. 2D and 3D both draw this list
const R=62,IN=51;
let s=1;const rnd=()=>(s=s*16807%2147483647)/2147483647,j=a=>(rnd()-.5)*2*a,pick=a=>a[Math.floor(rnd()*a.length)],T=Math.PI*2,P=(t,r)=>[Math.cos(t)*r,Math.sin(t)*r];
const ring=(r,n=26,a=.9)=>Array.from({length:n},(_,i)=>P(i/n*T+.1,r+j(a)));
// keeps what lies inside a rounded floor
const clip=(q,r=IN-.5,n=26)=>{for(let i=0;i<n&&q.length;i++){const t=(i+.5)/n*T,[a,b]=P(t,1),d=p=>p[0]*a+p[1]*b-r,o=[];q.forEach((p,k)=>{const e=q[(k+1)%q.length],u=d(p),v=d(e);if(u<=0)o.push(p);if(u<0&&v>0||u>0&&v<0){const f=u/(u-v);o.push([p[0]+(e[0]-p[0])*f,p[1]+(e[1]-p[1])*f])}});q=o}return q};
const area=q=>Math.abs(q.reduce((a,p,i)=>{const e=q[(i+1)%q.length];return a+p[0]*e[1]-e[0]*p[1]},0)/2);
const mix=(c,d,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-f)+parseInt(d.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('');
// light from the left, shade on the right, as in all drawings
const lit=(q,c)=>{const x=q.reduce((a,p)=>a+p[0],0)/q.length,y=q.reduce((a,p)=>a+p[1],0)/q.length;return x-y*.3>20?mix(c,'#3b2a1b',.13):x+y*.6<-28?mix(c,'#fff6dd',.2):c};
const star=(n,r,q,a,b,w,h)=>Array.from({length:n},(_,i)=>{const t=i/n*T-T/4,g=T/n/2;return[[[[0,0],P(t,r),P(t-g,q)],a,w,h],[[[0,0],P(t,r),P(t+g,q)],b,w,h]]}).flat();
const FLOORS=[
 /* Plain stone */ {rim:'#b9ab90',side:'#8f8168',ground:'#a89a80',d:()=>[[-60,-60,-1.6,-3],[1.6,-60,60,2],[-60,0,-2,60],[1.2,5,60,60]].map(([a,b,c,d])=>[[[a,b],[c,b],[c,d],[a,d]],pick(['#f1eadb','#e9e0cd','#ede5d4']),1,1])},
 /* Terracotta */ {rim:'#a9583a',side:'#7c3d29',ground:'#ecd7bb',d:()=>{const o=[],r=20;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const cx=(x+(y&1)/2)*r*1.86,cy=y*r*1.61;o.push([Array.from({length:6},(_,i)=>{const p=P(i/6*T+T/12,r);return[cx+p[0]+j(.6),cy+p[1]+j(.6)]}),pick(['#c8754c','#b9643f','#d3855a','#c26b48']),1,1])}return o}},
 /* Oak parquet */ {rim:'#7a4a28',side:'#55321c',ground:'#6b4022',d:()=>{const o=[],w=15,L=45,t=p=>p.map(([u,v])=>[(u-v)*.7071,(u+v)*.7071]),q=(x,y,a,b)=>t([[x+.4,y+.4],[x+a-.4,y+.4],[x+a-.4,y+b-.4],[x+.4,y+b-.4]]);for(let a=-9;a<=9;a++)for(let b=-3;b<=3;b++){const x=a*w+b*L,y=a*w-b*L;o.push([q(x,y,L,w),pick(['#c08a4e','#b98246','#cd9a5e']),.9,1],[q(x,y+w,w,L),pick(['#9c6434','#a56c38','#91592d']),.9,1])}return o}},
 /* Marble and brass */ {rim:'#f4eee0',side:'#b5ab97',ground:'#e0b04a',gw:1,d:()=>[[ring(47,26,.3),'#2f5c43',1,1,1],[[[-44,8],[-20,16],[2,40],[-4,42],[-24,20],[-44,13]],'#6f9a7c',0,1.4],[[[12,-45],[22,-22],[46,-10],[45,-14],[26,-26],[18,-44]],'#6f9a7c',0,1.4],...star(8,43,17,'#fbf6ea','#cfc3ab',1,2),[ring(7.5,14,.2),'#e9c266',1,3,1]]},
 /* Golden mosaic */ {rim:'#dba73a',side:'#a8741f',ground:'#8d5d1c',d:()=>{const o=[];[[43.5,14,7],[28,10,7.2],[11.5,5,8]].forEach(([r,n,h],k)=>{for(let i=0;i<n;i++){const a=i/n*T+k*.35,g=T/n*.47;o.push([[[a-g,r-h],[a-g,r+h],[a,r+h],[a+g,r+h],[a+g,r-h],[a,r-h]].map(([t,u])=>P(t,u+j(.4))),k?pick(['#e9bd52','#f3d27a','#dfae42']):pick(['#33598a','#3f6a9c','#2b4c78']),.8,1])}});o.push([[[-25,17],[-32,-13],[-15,0],[0,-25],[15,0],[32,-13],[25,17]],'#fdf0c0',1.7,2,1]);return o}}
];
export const tiles=k=>{const f=FLOORS[k];s=(k+1)*7919+13;const out=ring(R),inn=ring(IN,26,.5);return{...f,out,inn,t:f.d().map(([q,c,w,h])=>[clip(q),c,w,h]).filter(t=>t[0].length>2&&area(t[0])>7).map(([q,c,w,h])=>[q,lit(q,c),w,h])}};
