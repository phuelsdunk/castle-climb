// every place can be reached, and every climb and side quest can be played with the marked moves
import fs from 'fs';const{Chess}=await import('../../chess.js');const B=JSON.parse(fs.readFileSync('data/book.json'));let n=0;
const src=fs.readFileSync('map.js','utf8'),ed=[...src.matchAll(/\[([^\[\]]*)\]\.map\(e=>\[\.\.\.e\.split\(' '\),'(.)'\]\)/g)].flatMap(m=>[...m[1].matchAll(/'([^']+)'/g)].map(x=>x[1].split(' ')));
const seen=new Set(['0']),q=['0'];for(const i of q)for(const e of ed)if(e.includes(i)){const j=e[0]===i?e[1]:e[0];if(!seen.has(j)){seen.add(j);q.push(j)}}
console.log('roads and passages',ed.length,'reached',seen.size,'of',new Set(ed.flat()).size);
const D={};ed.flat().forEach(i=>D[i]=(D[i]||0)+1);console.log('dead ends:',Object.keys(D).filter(i=>D[i]<2).join()||'none','most ways:',Math.max(...Object.values(D)));
for(const i in B.fen){const go=(c,t,d)=>{for(const m in t||{}){const k=new Chess(c.fen());k.move({from:m.slice(0,2),to:m.slice(2,4),promotion:'q'});n++;go(k,t[m][1],d+1)}};if(!Object.keys(B.bk[i]||{}).length)console.log('no moves',i);go(new Chess(B.fen[i]),B.bk[i],0)}
for(const k in B.q){const c=new Chess(B.q[k][1]);B.q[k][2].split(' ').forEach(m=>c.move({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]}))}console.log(n,'book moves legal, side quests legal');
