// The colours of the ground of the 3D map, as one drawing: bake.cjs makes pictures of it. Only for the tools, not part of the app
import {ASSETS} from '../../land.js';
const n1=v=>+v.toFixed(1);
const sub=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y)||1;return[x/d,y/d]};
const curve=l=>{let d=`M${l[0]}`;for(let i=1;i<l.length-1;i++)d+=`Q${l[i]} ${+((l[i][0]+l[i+1][0])/2).toFixed(1)} ${+((l[i][1]+l[i+1][1])/2).toFixed(1)}`;return d+`L${l.at(-1)}`};
// a band along a line, with soft bends. wide: half its width at each point
const band=(l,wide,flat=.88)=>{const a=[],b=[];l.forEach((p,i)=>{const[dx,dy]=sub(l[Math.max(0,i-1)],l[Math.min(l.length-1,i+1)]),w=wide(p,i);a.push([n1(p[0]-dy*w),n1(p[1]+dx*w*flat)]);b.unshift([n1(p[0]+dy*w),n1(p[1]-dx*w*flat)])});return curve(a)+curve(b).replace('M','L')+'z'};
const put=(id,x,y,k=1)=>`<g transform="translate(${x|0} ${y|0}) scale(${k.toFixed(2)})">${ASSETS[id].svg()}</g>`;
// the colours of a land, from its hue, and of the cliffs of a continent
const paint=h=>({g:`hsl(${h} 48% 44%)`,l:[[h-6,40,50],[h-15,43,58],[h-31,45,69]].map(([h,s,l])=>[`hsl(${h} ${s}% ${l}%)`,`hsl(${h} ${s+20}% ${l+17}%)`,`hsl(${h+8} ${s+6}% ${l-16}%)`])});
// what is painted on the ground of a continent, everything else is a model. w: land/0.json, regs: REGIONS
export const ground=(w,regs)=>{const P=w.lands.map(l=>paint(regs[l[0]].hue)),
  // the same shape in the colour of every land on it
  tint=(id,f)=>P.map((p,i)=>`<use href="#${id}" fill="${f(p)}"${i?` clip-path="url(#mpland${i})"`:''}/>`).join('');
 // half the width of a river: a brook at its spring, wide at the sea
 const wet=(r,x,l=r.p)=>band(l,(p,i)=>{const n=r.p.length,t=i/n;return 7+9*Math.min(1,t*1.5)+x+(r.sea?Math.max(0,i-n+5)*3:0)},.92);
 return`<defs><path id="mpcoast" d="${w.coast}"/><path id="mpgrass" d="${w.grass}"/>${w.levels.map((l,i)=>`<path id="mplv${i}" d="${l[0]}"/>`).join('')}<clipPath id="mpisle"><path d="${w.coast}"/></clipPath>${w.lands.map((l,i)=>`<clipPath id="mpland${i}"><path d="${l[1]}"/></clipPath>`).join('')}</defs>
 <use href="#mpcoast" fill="#f0dca0"/>${tint('mpgrass',p=>p.g)}
 <g clip-path="url(#mpisle)">${w.levels.map((_,i)=>`${tint('mplv'+i,p=>p.l[i][0])}`).join('')}<path d="${w.patches[0]}" fill="#d9f59a" opacity=".16"/><path d="${w.patches[1]}" fill="#0b6b6b" opacity=".13"/><path d="${w.patches[2]}" fill="#ffd45e" opacity=".22"/>
 ${w.levels.map((l,i)=>`<use href="#mplv${i}" y="5" fill="none" stroke="#0b3f3c" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 13" opacity=".3"/><use href="#mplv${i}" fill="none" stroke="#f4ffd8" stroke-width="4" opacity=".55"/>`).join('')}
 </g>${w.rivers.map(r=>`<ellipse cx="${r.p[0][0]}" cy="${r.p[0][1]}" rx="30" ry="15" fill="#1f6f6c"/>`).join('')}<g fill="#1f6f6c" clip-path="url(#mpisle)" transform="translate(0 -2)">${w.rivers.map(r=>`<path d="${wet(r,3.5,r.sea?r.p.slice(0,-5):r.p)}"/>`).join('')}</g>${w.rivers.map(r=>`<ellipse cx="${r.p[0][0]}" cy="${r.p[0][1]+2}" rx="26" ry="12" fill="#4fb3c0"/>`).join('')}${w.rivers.map((r,i)=>{const[a,b]=[r.p.at(-5),r.p.at(-1)];return`${r.sea?`<linearGradient id="mprv${i}" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"><stop stop-color="#4fb3c0"/><stop offset="1" stop-color="#5cc4c4" stop-opacity="0"/></linearGradient>`:''}<path d="${wet(r,0)}" transform="translate(0 2)" fill="${r.sea?`url(#mprv${i})`:'#4fb3c0'}"/>`}).join('')}${w.rivers.map(r=>`<path d="${curve(r.sea?r.p.slice(0,-4):r.p)}" fill="none" stroke="#d6f3f5" stroke-width="3" stroke-dasharray="16 44" stroke-linecap="round" opacity=".8"/>`).join('')}<g clip-path="url(#mpisle)">${w.lands.length>1?w.lands.map(l=>`<path d="${l[1]}" fill="none" stroke="#fff6d0" stroke-width="7" stroke-dasharray="26 16" stroke-linecap="round" opacity=".6"/>`).join(''):''}</g>
<use href="#mpcoast" fill="none" stroke="#f0dca0" stroke-width="22"/>${(w.A.filter(m=>ASSETS[m[2]].flat&&m[2]!=='wheat').map(m=>put(m[2],m[0],m[1],1)).join('')+w.f.map(([x,y,c])=>c?`<path d="M${x} ${y}l4-9 4 9zM${x+8} ${y}l4-12 5 12z" fill="#1f7d6c" opacity=".7"/>`:`<circle cx="${x}" cy="${y}" r="3.500" fill="#fff"/><circle cx="${x+7}" cy="${y+4}" r="3" fill="#ffce4a"/>`).join(''))}`};
