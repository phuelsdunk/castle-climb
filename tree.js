// The apple tree on Home. Its size: on how many of the last 7 days at least DAY puzzles were done (S.pd). Its apples: today's three.
export const DAY=3;
export const dayOf=t=>new Date(t).toLocaleDateString('sv');
// the days on which enough puzzles were done, from the diary. S.pd keeps them, because the diary moves a puzzle to the day it was last solved
export const puzzleDays=pp=>{const n={};for(const o of pp){const d=dayOf(o.t);n[d]=(n[d]||0)+1}return Object.fromEntries(Object.entries(n).filter(([,c])=>c>=DAY).map(([d])=>[d,1]))};
// 0 to 7. day(-1) is the date of yesterday. Today counts once it is done, so the tree never shrinks because you haven't played yet
export const size=(pd,day)=>{const from=pd[day(0)]?0:1;return[0,1,2,3,4,5,6].filter(i=>pd[day(-from-i)]).length};

const A='#a5cc58',B='#74a53f',L='#4c7a2c',H='#d5ea96',K=[0,.42,.48,.54,.6,.65,.7,.76]; // light, dark, lines, shine; how big each size is
const shade=w=>`<ellipse cx="3" rx="${w}" ry="${w*.2}" fill="#1f7263"/>`;
const SPROUT=shade(11)+`<path d="M-1.500 0h3v-15h-3z" fill="#6b3f1c"/><path d="M0-12Q-13-11-14-23-2-23 0-12z" fill="${A}"/><path d="M0-12Q13-11 14-23 2-23 0-12z" fill="${B}"/><path d="M-2-14L-10-20M2-14L10-20" stroke="${L}" opacity=".6"/>`;
const TRUNK='<path d="M-10 0Q-5-4-5-14L-3.500-46H3.500L5-14Q5-4 10 0z" fill="#7a4a22"/><path d="M0 0V-46H3.500L5-14Q5-4 10 0z" fill="#4f2f14"/><path d="M-1-24L-19-44M1-20L19-46" stroke="#6b3f1c" stroke-width="4"/><path d="M-2.500-6v-11M-1.500-22v-8M2-9v-9" stroke="#3a2010" opacity=".6"/>';
// the crown as circles, where its apples hang, and the shine on the left
const SMALL=[[[-10,-56,17],[10,-56,17],[0,-67,18]],[[-15,-53],[-3,-71],[14,-58]],'M-24.500-57a14.500 14.500 0 0 1 7-11.500M-14.500-71a15 15 0 0 1 9-11'];
const BIG=[[[-25,-49,15],[25,-49,15],[-15,-66,17],[15,-66,17],[0,-74,16],[0,-50,18]],[[-24,-46],[-3,-67],[19,-50]],'M-37.500-50a12.500 12.500 0 0 1 8.700-11M-29.500-67a14.500 14.500 0 0 1 10-13M-13.500-75a13.500 13.500 0 0 1 9.400-12'];
let LEAVES='';for(let y=-94,q=0;y<-28;y+=9,q++)LEAVES+=`M${-45-q%2*4.5} ${y}`+'q4.500 4 9 0'.repeat(11);
const apple=(x,y,r,ripe)=>ripe?`<path d="M${x} ${y-r}q.5-3 2.500-3.500" stroke="#4a2a12" stroke-width="1.400" fill="none"/><circle cx="${x}" cy="${y}" r="${r}" fill="#e8402f"/><path d="M${x} ${y-r}a${r} ${r} 0 0 1 0 ${2*r}z" fill="#b52a28"/><circle cx="${x-1.6}" cy="${y-1.8}" r="1.300" fill="#ffd0c0"/>`
 :`<circle cx="${x}" cy="${y}" r="${r-1.3}" fill="${L}"/><circle cx="${x-1.2}" cy="${y-1.3}" r="1" fill="${H}"/>`;
// n: its size, ripe: how many of today's three are done. A sprout shows its apples on the grass
export function tree(n,ripe){let s=SPROUT;
 if(!n)s+=[[-19,-3],[20,-4],[28,0]].slice(0,ripe).map(([x,y])=>apple(x,y,3.6,1)).join('');
 else{const k=K[n],[C,F,shine]=n<3?SMALL:BIG,r=+(3.3+1.76/k).toFixed(1);
  s=shade(12+k*17)+`<g transform="scale(${k})">${TRUNK}<clipPath id="crown">${C.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</clipPath><g clip-path="url(#crown)"><path d="M-60-110h120v90h-120z" fill="${A}"/><path d="M0-110h60v90H0z" fill="${B}"/><path d="${LEAVES}" stroke="${L}" stroke-width="1.300" fill="none" opacity=".45"/></g><path d="${shine}" stroke="${H}" stroke-width="2.600" fill="none" stroke-linecap="round" opacity=".9"/>${F.map(([x,y],i)=>apple(x,y,r,i<ripe)).join('')}</g>`}
 return`<svg viewBox="-34 -78 68 86" aria-hidden="true">${s}</svg>`}
