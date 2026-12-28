// when real games leave the app's opening book, by rating: exit.mjs app games
import fs from 'fs';const [,,app,src]=process.argv;const {Chess}=await import(app+'/chess.js'),B=await import(app+'/book.js');
const T={},lines=fs.readFileSync(src,'utf8').split('\n');const per={};let i=0;
for(const l of lines){if(!l||i++%5)continue;const[e,m]=l.split('|'),el=e.split(' ').map(Number),a=Math.min(2400,Math.max(400,Math.round((el[0]+el[1])/400)*200));if(Math.abs(el[0]-el[1])>200||(per[a]=(per[a]||0)+1)>500)continue;
 const c=new Chess();let id=0,n=0;for(const s of m.split(' ')){let v;try{v=c.move(s)}catch{break}const k=B.kids(id).find(e=>e.m===v.from+v.to);if(!k)break;id=k.to;n++}(T[a]||=[]).push(n)}
for(const a in T){const t=T[a].sort((x,y)=>x-y);const q=f=>t[t.length*f|0];console.log(a,'games',t.length,'half-moves in the book: 10%',q(.1),' median',q(.5),' 90%',q(.9),' | app now:',6+Math.ceil(a/150))}
