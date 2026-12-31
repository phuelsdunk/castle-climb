// node docs/music/page.mjs <file>: writes the page in one file, without imports, so that it works anywhere
import {readFileSync,writeFileSync} from 'node:fs';import assert from 'node:assert/strict';const here=new URL('.',import.meta.url);
const src=f=>readFileSync(new URL(f,here),'utf8').replace(/^import .*$/mg,'').replace(/^export (?=const|function)/mg,'');
// the files have names of their own, so each gets a room of its own
const mods=`const TUNES=(()=>{${src('../../tunes.js')}\nreturn TUNES})(),{bar,tuneOf,soft,speed}=(()=>{${src('../../band.js')}\nreturn{bar,tuneOf,soft,speed}})(),{tone}=(()=>{const TUNES=[];${src('../../music.js')}\nreturn{tone}})();\n${src('demo.js')}`;
const page=readFileSync(new URL('index.html',here),'utf8'),done=page.replace('../../fredoka.woff2','data:font/woff2;base64,'+readFileSync(new URL('../../fredoka.woff2',here)).toString('base64')).replace(/^import .*tone.*$/m,()=>mods).replace(/^import .*$/mg,'');assert(!/^import /m.test(done));writeFileSync(process.argv[2],done)
