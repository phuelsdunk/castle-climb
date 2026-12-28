import fs from 'fs';const [,,app,d]=process.argv;const {Chess}=await import(app+'/chess.js'),{features,FEATS}=await import(app+'/human.js'),{choose}=await import('./old-opponent.mjs');
const P=JSON.parse(fs.readFileSync(d+'/pos.json')),X=[],M=[];let bad=0;
for(let k=0;k<4;k++)for(const line of fs.readFileSync(`${d}/s.${k}.jsonl`,'utf8').split('\n')){if(!line)continue;let r;try{r=JSON.parse(line)}catch{continue}const[i,s]=r,[fen,u,elo,last,mine,test,ply,,sec]=P[i];
 const l=features(new Chess(fen),s,last,mine),j=l.findIndex(o=>o.u===u);if(j<0||l.length<2){bad++;continue}
 let base=-1;if(process.argv[4]==='old'&&test&&elo<1320){const all=l.map(o=>({cp:Math.max(-3000,Math.min(3000,s[o.u][5]??s[o.u].at(-1))),pv:[o.u]})).sort((a,b)=>b.cp-a.cp).slice(0,24);let h=0;for(let q=0;q<400;q++)if(choose(all,Math.max(400,elo))===u)h++;base=h/400}
 X.push(Float32Array.from(l.flatMap(o=>o.x)));M.push([l.length,j,elo,test,ply,base,i,sec])}
fs.writeFileSync(d+'/X.f32',Buffer.concat(X.map(a=>Buffer.from(a.buffer))));fs.writeFileSync(d+'/M.json',JSON.stringify({M,F:FEATS}));console.log(M.length,'positions',X.reduce((a,x)=>a+x.length,0)/FEATS.length,'moves, dropped',bad)
