// node docs/music/page.mjs <folder>: writes the page without imports, and the instruments next to it, so that it works anywhere
import {cpSync,readFileSync,writeFileSync} from 'node:fs';import assert from 'node:assert/strict';const here=new URL('.',import.meta.url),to=process.argv[2];
const src=f=>readFileSync(new URL(f,here),'utf8').replace(/^import .*$/mg,'').replace(/^export (?=const|function)/mg,'');
// the files have names of their own, so each gets a room of its own
const mods=`const TUNES=(()=>{${src('../../tunes.js')}\nreturn TUNES})(),{board,BAND,HOME,tuneOf,speed}=(()=>{${src('../../band.js')}\nreturn{board,BAND,HOME,tuneOf,speed}})(),{land,recordings,fit}=(()=>{const TUNES=[];${src('../../music.js')}\nreturn{land,recordings,fit}})(),{conductor}=(()=>{${src('../../engine.js')}\nreturn{conductor}})();\n${src('demo.js')}`;
const page=readFileSync(new URL('index.html',here),'utf8'),done=page.replace('../../fredoka.woff2','data:font/woff2;base64,'+readFileSync(new URL('../../fredoka.woff2',here)).toString('base64')).replace(/^import .*recordings.*$/m,()=>mods).replace(/^import .*$/mg,'').replace("'../../band/'","'band/'");assert(!/^import /m.test(done));
cpSync(new URL('../../band',here),to+'/band',{recursive:true});writeFileSync(to+'/index.html',done);
