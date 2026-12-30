// how new numbers for the opponent differ from the ones in the app: compare.mjs FOLDER (with human-book.js, human-fast.js or human-style.js)
import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
const app=new URL('../',import.meta.url),dir=process.argv[2],url=f=>pathToFileURL(path.resolve(dir,f)).href;
const flat=o=>typeof o==='object'?Object.values(o).flatMap(flat):[o];
const say=(name,a,b)=>{const x=flat(a),y=flat(b),same=x.filter((v,i)=>v===y[i]).length;console.log(name.padEnd(16),same===x.length&&x.length===y.length?`the same (${x.length} numbers)`:`${same} of ${x.length} the same, ${y.length} new, biggest difference ${Math.max(...x.map((v,i)=>Math.abs(v-y[i])||0)).toFixed(3)}`)};
const rows=s=>new Set(s.split(' ')),style=f=>JSON.parse(/^const STYLE=(.*);$/m.exec(fs.readFileSync(f,'utf8'))[1]);
if(fs.existsSync(dir+'/human-book.js')){const a=await import(new URL('human-book.js',app)),b=await import(url('human-book.js')),A=rows(a.HABITS),B=rows(b.HABITS);
 console.log('opening table   ',a.HABITS===b.HABITS?`the same (${A.size} positions)`:`${[...A].filter(r=>B.has(r)).length} of ${A.size} positions the same, ${B.size} new`);say('weights rapid',a.WEIGHTS,b.WEIGHTS)}
if(fs.existsSync(dir+'/human-fast.js')){const a=await import(new URL('human-fast.js',app)),b=await import(url('human-fast.js'));for(const k in a.WEIGHTS)say('weights '+k,a.WEIGHTS[k],b.WEIGHTS[k]);for(const k in a.TIMES)say('times '+k,a.TIMES[k],b.TIMES[k])}
// The 10 directions of a style can be turned without changing anybody, so they are compared by what they do together: how much players differ in each feature, and which features go together
if(fs.existsSync(dir+'/human-style.js')){const a=style(new URL('human-style.js',app)),b=style(dir+'/human-style.js'),S=s=>s.L.map((r,i)=>s.L.map((q,j)=>r.reduce((t,v,k)=>t+v*q[k],0)*s.sd[i]*s.sd[j])),A=S(a),B=S(b);
 const X=flat(A),Y=flat(B),d=(x,y)=>x.reduce((t,v,i)=>t+v*y[i],0);console.log('style: alike',(d(X,Y)/Math.sqrt(d(X,X)*d(Y,Y))).toFixed(3),'(1 is the same), spread',(A.reduce((t,r,i)=>t+B[i][i],0)/A.reduce((t,r,i)=>t+r[i],0)).toFixed(2),'times the app');
 console.log('TRUST app',...[new URL('human-style.js',app),dir+'/human-style.js'].flatMap((f,i)=>[i?' new':'',/^const TRUST=(.*);$/m.exec(fs.readFileSync(f,'utf8'))[1]].filter(Boolean)));
 const at=(c,e)=>{const z=(e-1400)/600;return c[0]+c[1]*z+c[2]*z*z},E=[800,1400,2000];console.log('at',E.join(', '));for(const[n,f]of[['size',s=>E.map(e=>at(s.size,e).toFixed(2))],['loyalty, 4 parts of the opening',s=>s.loyal.map(l=>E.map(e=>Math.exp(at(l,e)).toFixed(2)).join(' ')).join(' | ')],['own',s=>s.own]])console.log(' ',n,'app',String(f(a)),' new',String(f(b)))}
