// Materials, opening towers and the home castle. The bigger an opening, the finer its material; the more floors you own, the finer your castle.
// a: light side, b: dark side, r: roof, l: lines
export const MAT=[{k:'Wood',a:'#c98a4b',b:'#96602c',r:'#6b3f1c',l:'#4a2a12'},{k:'Brick',a:'#f0805c',b:'#bf5238',r:'#7d2a35',l:'#5a1a24'},{k:'Stone',a:'#d2c8b6',b:'#a59a86',r:'#4d6478',l:'#4a4236'},
 {k:'Iron',a:'#74859c',b:'#4b5a70',r:'#33405a',l:'#1c2433'},{k:'Bronze',a:'#d9875a',b:'#9a4f30',r:'#3f9482',l:'#4f2415'},{k:'Silver',a:'#e9f0f6',b:'#a9b8c9',r:'#6a5fa8',l:'#414e63'},{k:'Gold',a:'#ffd75e',b:'#e09f22',r:'#a8323e',l:'#6b4200'},{k:'Diamond',a:'#c9f6ff',b:'#76cdea',r:'#4b7fe0',l:'#23508c'}];
// n of total floors built, the rest as a pale outline
export function tower(n,total=3,mat=1){const m=MAT[mat],h=Math.min(11,40/total),w=20+mat*1.5,x=26-w/2,done=n>=total;let s='';
 for(let i=0;i<total;i++){const y=50-(i+1)*h,on=i<n;s+=on?`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${m.a}"/><rect x="${x+w*.68}" y="${y}" width="${w*.32}" height="${h}" fill="${m.b}"/><path d="M${x} ${y}h${w}" stroke="${m.l}" stroke-width="1.200"/>${h>5?`<rect x="${26-w*.12}" y="${y+h*.28}" width="${w*.18}" height="${h*.5}" rx="1.500" fill="${m.l}"/>`:''}`:`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${m.a}" opacity=".2"/><path d="M${x} ${y}h${w}" stroke="${m.a}" stroke-width=".8" opacity=".5"/>`}
 const t=50-total*h;if(done)s+=`<path d="M${x-3} ${t}L26 ${Math.max(1,t-10)}L${x+w+3} ${t}z" fill="${m.r}"/>`;
 if(mat===7){const top=50-n*h,star=(x,y,k,o=1)=>`<path d="M${x} ${y-4*k}l${k} ${3*k} ${3*k} ${k} ${-3*k} ${k} ${-k} ${3*k} ${-k} ${-3*k} ${-3*k} ${-k} ${3*k} ${-k}z" fill="#fff" opacity="${o}"/>`;
  if(n)s+=`<path d="M${x} ${top+(50-top)*.2}l${w*.42} ${(50-top)*.2}l${-w*.42} ${(50-top)*.3}z" fill="#fff" opacity=".6"/>`;
  s+=star(x-4,18,1.3,n?1:.6)+star(x+w+4,30,1.1,n?1:.6)+(n?star(26+w*.2,Math.max(top+4,12),1):'')+(done?star(x+w+3,7,1.4)+star(x+3,42,.9):'')}
 return`<svg viewBox="0 0 52 52" aria-hidden="true">${s}<rect x="6" y="50" width="40" height="2" rx="1" fill="${m.b}"/></svg>`}
export const STEPS=[0,6,15,30,50,80,115,150]; // floors you need for each castle
export const stage=f=>STEPS.filter(x=>x<=f).length-1;
// the castle in the scene behind the home screen, centred on x = 130, standing on y = 216
export function castle(st){const m=MAT[st],G=216,z=st*5/7; // z: how grand the shape is, 0 to 5

 const lines=(x,y,w,h)=>st===0?Array.from({length:w/6|0},(_,i)=>`<path d="M${x+6*(i+1)-1} ${y}v${h}" stroke="${m.b}" stroke-width="1"/>`).join(''):st<3?Array.from({length:h/9|0},(_,i)=>`<path d="M${x+(i%2?2:w*.35)} ${y+9*(i+1)-3}h${w*.25}" stroke="${m.b}" stroke-width="1.500"/>`).join(''):st===7?`<path d="M${x} ${y+h*.3}l${w*.4} ${h*.2}l-${w*.4} ${h*.25}z" fill="#fff" opacity=".6"/>`:'';
 const teeth=(x,w,y)=>{const n=Math.max(3,Math.round(w/14)),u=w/(2*n-1);return Array.from({length:n},(_,i)=>`<rect x="${(x+2*i*u).toFixed(1)}" y="${y-6}" width="${u.toFixed(1)}" height="7" fill="${m.a}"/>`).join('')};
 const tw=(x,w,h,flag)=>{const l=x-w/2,y=G-h;return`<rect x="${l}" y="${y}" width="${w}" height="${h}" fill="${m.a}"/>${lines(l,y,w*.68,h)}<rect x="${l+w*.68}" y="${y}" width="${w*.32}" height="${h}" fill="${m.b}"/><rect x="${x-w*.14}" y="${y+10}" width="${w*.28}" height="13" rx="${w*.14}" fill="${m.l}"/><path d="M${l-5} ${y}L${x} ${y-w*1.15}L${l+w+5} ${y}z" fill="${m.r}"/><path d="M${x} ${y-w*1.15}L${l+w+5} ${y}h-${w*.42}z" fill="#000" opacity=".18"/>${flag?`<path d="M${x} ${y-w*1.15}v-16" stroke="${m.l}" stroke-width="2"/><path d="M${x+1} ${y-w*1.15-16}l17 6-17 6z" fill="#ff5b3e"/>`:''}`};
 const wh=30+z*3,s=[];if(st>4)s.push(tw(46,20,46+z*2),tw(214,20,46+z*2),`<rect x="46" y="${G-28}" width="168" height="28" fill="${m.b}"/>`);if(st>1)s.push(tw(130,34,78+z*7,1));
 s.push(`<rect x="82" y="${G-wh}" width="96" height="${wh}" fill="${m.a}"/>`,lines(96,G-wh,68,wh),teeth(96,68,G-wh),tw(82,26,56+z*6,1),tw(178,26,56+z*6,1),`<path d="M118 ${G}v-14a12 12 0 0124 0v14z" fill="${m.l}"/>`);
 if(st===7)s.push([[70,120],[190,112],[130,84],[108,168],[226,150]].map(([x,y])=>`<path d="M${x} ${y-8}l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff"/>`).join(''));
 return s.join('')}
