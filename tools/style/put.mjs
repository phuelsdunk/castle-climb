// puts style.json and loyal.json into a copy of human-style.js: put.mjs APP DIR OUT. The fitted loyalty is too weak (loyal.mjs shows it), so it counts a quarter, and odd is 4%
import fs from 'fs';const [,,app,d,out]=process.argv,J=f=>JSON.parse(fs.readFileSync(`${d}/${f}.json`)),{trust,...s}=J('style'),l=J('loyal');
const STYLE={...s,loyal:l.loyal.map(([a,...r])=>[+(a+Math.log(.25)).toFixed(3),...r]),own:l.own,odd:.04};
let n=0;const t=fs.readFileSync(app+'/human-style.js','utf8').replace(/^const STYLE=.*$/m,()=>(n++,`const STYLE=${JSON.stringify(STYLE)};`)).replace(/^const TRUST=.*$/m,()=>(n++,`const TRUST=${trust};`));
if(n!==2)throw Error('STYLE or TRUST not found in human-style.js');fs.writeFileSync(out+'/human-style.js',t);
