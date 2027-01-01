// Counts every sentence about a finished game on the moment it is for and on the opposite one: node tools/feedback/opposite.mjs
// A won game is also looked at as if it had been lost, with everything else the same, and the other way round. A sentence that fits both says little.
import fs from 'node:fs';
import {Chess} from '../../chess.js';
import {story,gameFacts} from '../../feedback.js';
const own={},other={},n={own:0,other:0};let x=7;const r=()=>(x=x*16807%2147483647)/2147483647;
const plain=t=>t.replace(/\d+/g,'#').replace(/#s\b/g,'#').replace(/moves?|points?|seconds?/g,w=>w.replace(/s$/,''));
for(const[,mv,res,how]of JSON.parse(fs.readFileSync(new URL('games.json',import.meta.url)))){if(res==='d')continue;const c=new Chess();for(const u of mv.split(' '))c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});const l=c.history({verbose:true}),now=1200,best=1200+r()*130|0,above=(r()-r())*100|0;
 for(const me of['w','b']){const real=res===me?1:0,last=Array.from({length:4},()=>+(r()<.5));for(const s of[1,0]){const box=s===real?'own':'other';n[box]+=.5;for(const t of new Set(gameFacts({s,mate:how==='mate',name:'NN',above,m:Math.ceil(l.length/2),now,old:now,best,last:[...last,s],t:story(l,me,s)}).map(plain))){const k=`${s?'win ':'loss'} ${t}`;(s===real?own:other)[k]=((s===real?own:other)[k]||0)+1}}}}
console.log('own moment  opposite');for(const k of[...new Set([...Object.keys(own),...Object.keys(other)])].sort())console.log(`${String(Math.round(100*(own[k]||0)/n.own)).padStart(8)}% ${String(Math.round(100*(other[k]||0)/n.other)).padStart(8)}%  ${k}`);
