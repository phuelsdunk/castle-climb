import fs from 'fs';const R=new URL('../../../',import.meta.url).pathname;process.chdir(new URL('.',import.meta.url).pathname);const B=await import(R+'book.js'),M=await import(R+'pieces.js'),{LIST}=await import(R+'pieces-data.js'),{Chess}=await import(R+'chess.js');
const D=JSON.parse(fs.readFileSync('regions.json')),S=D.p.map((p,i)=>p[1]===1?i:-1).filter(i=>i>=0),ps=LIST.flatMap((_,k)=>M.pieces(k));
const l=D.l.filter(o=>S.includes(o[0])&&S.includes(o[1]));console.log(l.length);for(const i of S)console.log(i,D.p[i][0].replace('Sicilian','S'),l.filter(o=>o[0]===i||o[1]===i).slice(0,9).map(o=>(o[0]===i?o[1]:o[0])+':'+o[2]).join(' '));
console.log('rare',l.filter(o=>o[2]<100&&o[2]>10).map(o=>o.join('-')).join(' '));
// short lines to play on from each place: the three most usual moves, three of your own long
const c=new Chess(),grow=(id,d)=>{if(!d)return 0;const k=B.kids(id),t=k.reduce((a,e)=>a+e.n,0),q=M.yours(id).filter(e=>e.n>=t*.04||e===k[0]).slice(0,d%2?3:4);if(!q.length)return 0;return Object.fromEntries(q.map(e=>[e.m,[e.n,grow(e.to,d-1)]]))};
const bk=Object.fromEntries(S.map(i=>[i,grow(ps[i].id,5)])),fen={};for(const i of S){const g=new Chess();for(const m of ps[i].path)g.move({from:m.slice(0,2),to:m.slice(2,4)});fen[i]=g.fen()}
const pz=JSON.parse(fs.readFileSync(R+'puzzles.json')),pick=(t,lo,hi,n)=>pz.filter(p=>p[4].split(' ').includes(t)&&!p[4].includes('endgame')&&p[3]>lo&&p[3]<hi&&p[2].split(' ').length===n)[7];
const q={fork:pick('fork',800,1000,4),mateIn2:pick('mateIn2',800,1000,4),trappedPiece:pick('trappedPiece',900,1300,4),hangingPiece:pick('hangingPiece',700,1100,4),mateIn1:pick('mateIn1',600,800,2)};
console.log(Object.entries(q).map(([k,p])=>k+' '+p.join('|')).join('\n'));
fs.writeFileSync('book.json',JSON.stringify({bk,fen,q,l,v:Object.fromEntries(S.map(i=>[i,D.p[i][6]]))}));console.log(fs.statSync('book.json').size);
