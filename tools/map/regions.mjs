// Which openings lie in which land and which of them share positions, from the opening book: node regions.mjs writes data/regions.json for docs/opening-map/app.mjs
// p: [land, the place its road comes from, the moves from there]. l: two places of a continent that share positions by other moves, and how often that was played
import fs from 'fs';import * as B from '../../book.js';import * as M from '../../pieces.js';import{LIST}from'../../pieces-data.js';import{Chess}from'../../chess.js';import{REGIONS,LANDS,NEAR}from'../../land-data.js';
const ps=LIST.flatMap((_,k)=>M.pieces(k)),at=new Map(ps.map((p,i)=>[p.id,i])),up=ps.map(p=>p.id?at.get(M.home(B.parent(p.id))):-1),W={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
const top=i=>REGIONS.findIndex(g=>g.tops.includes(i)||g.hub===i),reg=i=>{while(top(i)<0)i=NEAR[i]??up[i];return top(i)};
const p=ps.map((q,i)=>{const r=reg(i),g=REGIONS[r],h=LANDS[g.on].hub;if(h===i)return[r,-1,[]];const a=NEAR[i]??(g.hub===i?h:g.tops.includes(i)?g.hub:up[i]),o=ps[a].path,c=new Chess();if(!o.every((m,j)=>m===q.path[j]))return[r,a,[]];
 return[r,a,q.path.map(m=>{const v=c.move({from:m.slice(0,2),to:m.slice(2,4)});return v.san.startsWith('O')?'castle':`${W[v.piece]} ${v.captured?'takes':'to'} ${v.to}`}).slice(o.length)]});
const H=new Int32Array(B.N),P={};for(let i=1;i<B.N;i++)H[i]=at.has(i)?i:H[B.parent(i)];
const anc=i=>{const o=[];while(i>=0){o.push(i);i=p[i][1]}return o};
for(let i=0;i<B.N;i++)for(const e of B.kids(i))if(B.parent(e.to)!==i&&H[e.to]!==H[i]){const a=at.get(H[i]),b=at.get(H[e.to]);if(REGIONS[p[a][0]].on!==REGIONS[p[b][0]].on||anc(a).includes(b)||anc(b).includes(a))continue;const k=Math.min(a,b)+','+Math.max(a,b);P[k]=(P[k]||0)+e.n}
const l=Object.entries(P).map(([k,n])=>[...k.split(',').map(Number),n]).filter(o=>o[2]).sort((a,b)=>b[2]-a[2]);
fs.writeFileSync(new URL('data/regions.json',import.meta.url),JSON.stringify({key:ps.map(q=>q.key),p,l}));console.log(REGIONS.map((g,r)=>`${g.name} ${p.filter(q=>q[0]===r).length}`).join(', '));
