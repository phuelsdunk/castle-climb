// The gear your piece wears on Home. Puzzles decide the piece, each game rating gives one item, and the best rating so far gives its metal, so gear is never lost.
// S.gp: the best rating of each group, once a game in it is finished. The pieces on the board stay plain.
export const GEAR=[['bullet','sword'],['blitz','shield'],['rapid','cape'],['no','armour']];
const METAL=[['bronze','#c98a4b','#e9b983',0],['silver','#b4c2cc','#eef4f7',1000],['gold','#ffce4a','#fff0b8',1400],['diamond','#7fdcef','#e4fbff',1800]];
// the metal for a best rating: 0 to 3, or -1 without a finished game
export const metal=r=>r?METAL.findLastIndex(m=>r>=m[3]):-1;
export const nameOf=(k,i)=>`${METAL[i][0]} ${GEAR.find(g=>g[0]===k)[1]}`;
const st='stroke="#3a2430" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"',f=x=>x.toFixed(1);
// for each piece: neck (height, half width), the hand with the sword (x, y, angle), the shield (moved by x, y)
const AT={p:[20.5,6,14.5,30.5,20,-5,.5],n:[29.6,9,12,33.5,46,-3,2.5],b:[26.6,6.6,14.5,32,24,-3.5,2.5],r:[28.2,7,14,32,26,-2.5,3],q:[30,9.6,11.5,32.5,34,-1.6,3],k:[29.8,9,11.5,32.5,34,-1.8,3]};
const sword=(t,[,c,l])=>{const[,,x,y,a]=AT[t];return`<g transform="translate(${x} ${y}) rotate(-${a})"><path d="M-1.100-3h2.200v6.200h-2.200z" fill="#6b4a2a" ${st}/><path d="M-2.100-4.800v-16.700l2.100-3.600 2.100 3.600v16.700z" fill="${c}" ${st}/><path d="M0-21.500v16" stroke="${l}" stroke-width="1.300"/><path d="M-4.600-5h9.200v2.500h-9.200z" fill="#8b2b42" ${st}/></g><circle cx="${x}" cy="${y}" r="2.500" fill="#fffaf0" ${st}/>`};
const shield=(t,[,c,l])=>`<g transform="translate(${AT[t][5]} ${AT[t][6]})"><path d="M29.500 23.500q6 0 7.300-2.300 1.200 2.300 7.200 2.300.6 11-7.200 14.800-7.900-3.900-7.300-14.800z" fill="${c}" ${st}/><path d="M36.800 25v10M32.200 29.200h9.200" stroke="${l}" stroke-width="2.100" fill="none"/></g>`;
const cape=(t,[,c,l])=>{const[y,w]=AT[t],x=22.5;return`<path d="M${f(x-w)} ${y-2}Q3.500 ${y+1} 3 41Q22.500 45.500 42 41Q41.500 ${y+1} ${f(x+w)} ${y-2}z" fill="${c}" ${st}/><path d="M4.200 39.300Q22.500 43.800 40.800 39.300" stroke="${l}" stroke-width="1.500" fill="none"/>`};
const armour=(t,[,c,l])=>{const[y,w]=AT[t],W=t==='p'?9:10,h=35.5-y;return`<path d="M${f(22.5-w)} ${y}q${w} 2.800 ${2*w} 0q.6 ${f(h*.7)} ${f(W-w+1)} ${f(h)}h-${2*W+2}q${f(W-w+.4)}-${f(h*.3)} ${f(W-w+1)}-${f(h)}z" fill="${c}" ${st}/><path d="M22.500 ${f(y+2.3)}V34.900" stroke="${l}" stroke-width="1.700"/><rect x="9.500" y="35.500" width="26" height="6" rx="3" fill="${c}" stroke="#3a2430" stroke-width="1.700"/><path d="M13 37.600h19" stroke="${l}" stroke-width="1.500" stroke-linecap="round"/>`};
// svg: the plain piece from app.js, t: which piece, best: S.gp. The box is wider, so that sword and shield fit
export function dress(svg,t,best={}){const m=k=>METAL[metal(best[k])],on=(k,d)=>m(k)?d(t,m(k)):'';
 return svg.replace('viewBox="0 0 45 45"','viewBox="-6.5 -7 53 53"').replace('<g fill',on('rapid',cape)+'<g fill').replace(/<\/svg>$/,on('no',armour)+on('blitz',shield)+on('bullet',sword)+'</svg>')}
export const worn=(best={})=>GEAR.filter(([k])=>best[k]).map(([k])=>nameOf(k,metal(best[k])));
// one item by itself, for lists. i: its metal
const cloak=(t,[,c,l])=>`<path d="M13 6Q7 20 4 34Q9 37.500 14.500 34.500Q20 38 25.500 34.500Q31 37.500 36 34Q33 20 27 6Q20 10 13 6z" fill="${c}" stroke="#3a2430" stroke-width="1.800" stroke-linejoin="round"/><path d="M15.500 13Q13.500 24 14.500 32M24.500 13Q26.500 24 25.500 32" stroke="${l}" stroke-width="1.700" fill="none" stroke-linecap="round"/><circle cx="20" cy="8.500" r="2.500" fill="#8b2b42" stroke="#3a2430" stroke-width="1.300"/>`;
const ONE={bullet:[sword,'-3 2 25 33'],blitz:[shield,'22 20 22 21'],rapid:[cloak,'1 2 38 37'],no:[armour,'8 19 29 25']};
export const item=(k,i)=>`<svg viewBox="${ONE[k][1]}" aria-hidden="true">${ONE[k][0]('p',METAL[Math.max(i,0)])}</svg>`;
// what you have for a group, and the rating for the next metal
export const goal=(k,best)=>{const i=metal(best),n=METAL[i+1],up=s=>s[0].toUpperCase()+s.slice(1);return i<0?`Finish a game to earn the ${GEAR.find(g=>g[0]===k)[1]}`:up(nameOf(k,i))+(n?`. ${up(n[0])} at ${n[3]}`:', the highest')};
