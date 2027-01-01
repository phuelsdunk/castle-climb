// only what the page needs: node cut.mjs films.json > pages/quick/cases.json
import fs from 'fs';import {Chess} from '../../chess.js';
console.log(JSON.stringify(JSON.parse(fs.readFileSync(process.argv[2])).map(o=>{const g=new Chess(o.fen),u=o.mv?.[0];if(u)g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});return{id:o.id,kind:o.kind,start:g.fen(),q:o.quick}})));
