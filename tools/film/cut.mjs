// only what the page needs: node cut.mjs films.json > pages/quick/cases.json
import fs from 'fs';import {timeline} from './quick.mjs';
console.log(JSON.stringify(JSON.parse(fs.readFileSync(process.argv[2])).map(o=>({id:o.id,kind:o.kind,...timeline(o,o.quick)}))));
