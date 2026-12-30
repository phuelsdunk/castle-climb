import fs from 'fs';const R=new URL('../../../',import.meta.url).pathname;process.chdir(new URL('.',import.meta.url).pathname);const{LIST}=await import(R+'pieces-data.js'),{Chess}=await import(R+'chess.js');
const N={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
const t={k:{}};for(const[i,[n,s]]of LIST.flat().entries()){const p=s.split(' ');if(p[0]!=='e2e4'||p[1]!=='c7c5')continue;let x=t;for(const m of p)x=x.k[m]??={k:{}};x.i=i}
const out=[],names={};const go=(x,path,up,first)=>{let l=Object.entries(x.k);while(l.length===1&&x.i===undefined){path=[...path,l[0][0]];first??=path.length;x=l[0][1];l=Object.entries(x.k)}
 const c=new Chess();let w='';path.forEach((m,j)=>{const o=c.move({from:m.slice(0,2),to:m.slice(2,4)});if(j+1===first)w=`${o.color==='w'?'White':'Black'}: ${N[o.piece]} to ${o.to}`});const last=path.at(-1);
 const id=x.i??'F'+out.filter(o=>typeof o.id==='string').length;out.push({id,up,w,fen:c.fen().split(' ')[0],hi:[last.slice(0,2),last.slice(2,4)]});l.forEach(([m,y])=>go(y,[...path,m],id,path.length+1))};go(t,[],null,1);
console.log(out.map(o=>`${o.id}<-${o.up} ${o.w}`).join('\n'));
fs.writeFileSync('moves.json',JSON.stringify(out));
