// quick films as scenes for sheet.mjs, so that the grader sees what the player sees: node shown.mjs films.json with-stockfish-lines.json > out.json
import fs from 'fs';import {timeline} from './quick.mjs';
const read=i=>JSON.parse(fs.readFileSync(process.argv[i])),sf=new Map(read(3).map(o=>[o.id,o.sf]));
console.log(JSON.stringify(read(2).map(o=>{const t=timeline(o,o.quick);return{...o,quick:undefined,sf:sf.get(o.id),s:t.steps.flatMap(x=>x.p.map((m,i)=>({m,...(x.k&&!i&&{back:1}),t:t.say,...(i===x.p.length-1&&{a:[...x.a,...x.w],r:x.r})})))}})));
