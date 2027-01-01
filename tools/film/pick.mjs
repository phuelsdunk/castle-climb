// which cases go where. The number in an id decides, so nobody has to choose: ends in 0: the final check, ends in 1: to build with, the rest: the rounds, 100 each in the order of the file
// Puzzles go by their place in the file: the last 100 are the final check, because every second one is a missed puzzle and both belong in it (places that end in 0 would all be solved ones)
// node pick.mjs cases.jsonl dev|final|0..6
import fs from 'fs';const [,,f,w]=process.argv,l=fs.readFileSync(f,'utf8').trim().split('\n').map((s,i)=>{const o=JSON.parse(s);return{s,d:!o.mv?+o.id.slice(1)%10:i>=900?0:i%10||1}});
const r=w==='final'?l.filter(o=>o.d===0).slice(0,100):w==='dev'?l.filter(o=>o.d===1):l.filter(o=>o.d>1).slice(w*100,w*100+100);console.log(r.map(o=>o.s).join('\n'));
