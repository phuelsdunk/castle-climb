// only what the page needs: node cut.mjs films.json > pages/quick/cases.json. Ten of each kind come first, for the player to grade (g: 1): drawn by lot, of the puzzles five solved and five missed
import fs from 'fs';import {timeline} from './quick.mjs';
let s=20270101;const rnd=()=>(s=s*16807%2147483647)/2147483647,left={opening:10,game:10,solved:5,missed:5};
const l=JSON.parse(fs.readFileSync(process.argv[2])).map(o=>({id:o.id,kind:o.kind,...timeline(o,o.quick),x:rnd()})).sort((a,b)=>a.x-b.x).map(({x,...o})=>left[o.kind]-->0?{...o,g:1}:o);
console.log(JSON.stringify([...l.filter(o=>o.g),...l.filter(o=>!o.g)]));
