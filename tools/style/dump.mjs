// features of the scored positions: X.f32, M.json
import fs from 'fs';const [,,app,d]=process.argv;const {Chess}=await import(app+'/chess.js'),{features,FEATS}=await import(app+'/human.js');
const P=JSON.parse(fs.readFileSync(d+'/pos.json')),part=+process.argv[4],M=[];const fx=fs.openSync(`${d}/X.${part}.f32`,'w');let bad=0,buf=[];
const flush=()=>{if(buf.length)fs.writeSync(fx,Buffer.concat(buf));buf=[]};
for(const line of fs.readFileSync(`${d}/s.${part}.jsonl`,'utf8').split('\n')){if(!line)continue;let r;try{r=JSON.parse(line)}catch{continue}const[i,s]=r,[fen,u,elo,last,mine,half,ply,gi,sec,pid,side,after]=P[i];
 const l=features(new Chess(fen),s,last,mine),j=l.findIndex(o=>o.u===u);if(j<0||l.length<2){bad++;continue}
 const f=Float32Array.from(l.flatMap(o=>o.x));buf.push(Buffer.from(f.buffer));M.push([l.length,j,elo,half,ply,gi,sec,pid,side,i,sec-after]);if(buf.length>2000)flush()}
flush();fs.writeFileSync(`${d}/M.${part}.json`,JSON.stringify({M,F:FEATS}));console.log(part,M.length,'positions, dropped',bad)
