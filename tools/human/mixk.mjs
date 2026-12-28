// does mixing in counted games help, and how much should they weigh? On held-out positions with known games
import fs from 'fs';const [,,app,d]=process.argv;const {Chess}=await import(app+'/chess.js'),{features,chances,habits,table,mix}=await import(app+'/human.js'),{HABITS}=await import(app+'/human-book.js');
const T=table(HABITS),W=JSON.parse(fs.readFileSync(d+'/W.json')),P=JSON.parse(fs.readFileSync(d+'/pos.json')),K=[1e9,64,32,16,8,4,2],R=K.map(()=>[0,0]);let n=0,by=0;
for(let k=0;k<4;k++)for(const line of fs.readFileSync(`${d}/s.${k}.jsonl`,'utf8').split('\n')){let r;try{r=JSON.parse(line)}catch{continue}const[i,s]=r,[fen,u,elo,last,mine,test]=P[i];if(!test)continue;const ch=new Chess(fen),h=habits(T,ch,elo);if(!Object.keys(h).length)continue;
 const l=chances(features(ch,s,last,mine),elo,W);if(!l.some(o=>o.u===u))continue;n++;K.forEach((k,j)=>{const p=mix(l,h,k).find(o=>o.u===u).p;R[j][0]+=p;R[j][1]+=Math.log(p)})}
console.log(n,'opening positions');K.forEach((k,j)=>console.log('mix',k,'chance',(R[j][0]/n).toFixed(3),'log',(R[j][1]/n).toFixed(3)));
