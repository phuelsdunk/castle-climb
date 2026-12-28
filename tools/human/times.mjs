// do games with these thinking times look like real ones? times.mjs app data games.speed start+increment: how much is left after so many moves, and how many games end on time
import fs from 'fs';const [,,app,d,src,tc]=process.argv;const {think}=await import(app+'/human.js'),T=JSON.parse(fs.readFileSync(`${d}/think.${tc}.json`)),[st,inc]=tc.split('+').map(Number),Q=[10,20,30,40,60],R=Q.map(()=>[]),M=Q.map(()=>[]);let n=0,f=0,mf=0;
for(const l of fs.readFileSync(src,'utf8').split('\n')){const[e,m,c,t,z]=l.split('|');if(t!==tc)continue;if(++n>4000)break;const C=c.split(' ').map(Number),len=C.length;if(z==='1'&&C[len-2]<Math.max(10,st*.1))f++;
 Q.forEach((q,i)=>{if(C[2*q]!=null)R[i].push(C[2*q])});
 const L=[st,st];for(let p=2;p<len+1;p++){const s=think(T,L[p%2],st,p);if(s===null){mf++;break}L[p%2]=Math.max(.05,L[p%2]-s+inc);const i=Q.indexOf(p/2);if(i>=0)M[i].push(L[0])}}
const med=a=>a.length?a.sort((x,y)=>x-y)[a.length>>1].toFixed(0):'-';console.log(tc.padEnd(7),'seconds left after',Q.join('/'),'moves: people',R.map(med).join('/'),' opponent',M.map(med).join('/'),' | lost on time: people',(100*f/(n-1)).toFixed(0)+'%',' opponent',(100*mf/(n-1)).toFixed(0)+'%')
