// node docs/music/render.mjs <folder>: checks the tunes, writes the samples as endless loops (WAV) and one page that works by itself. What rings on after the last bar is laid over the first one, so nothing is cut
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';import assert from 'node:assert/strict';import {tone} from '../../music.js';import {bar,TUNES,speed,soft,HOME} from './band.js';
const RATE=32000,out=process.argv[2],here=new URL('.',import.meta.url),BLOWN=['flute','vielle','horn','drone'];
for(const[n,t]of Object.entries(TUNES)){assert.equal(t.bars.length,16);t.bars.forEach((b,i)=>assert.equal(b.reduce((a,q)=>a+q[1],0),t.beats,`${n}, bar ${i+1}`));
 const root=TUNES[t.family];assert.deepEqual([t.bars[0],t.bars[1],t.bars[7]],[root.bars[0],root.bars[1],root.bars[7]],n);
 for(const stage of[0,1,2])for(const left of[null,40,5])for(const diff of[-300,0,300])for(let k=0;k<64;k++){const b=bar(k,{tune:n,stage,left,diff});
  assert(b.notes.filter(o=>o.i==='drone').every(o=>o.t===0&&o.d>b.sec),'the drone never stops');for(const o of b.notes)assert(o.p>=HOME-24&&o.p<=HOME+36&&o.v>0&&o.t<b.sec&&(o.i!=='drone'||o.d<3.95),`${n} ${stage} ${JSON.stringify(o)}`)}}
assert(speed(null)===1&&speed(300)===1&&speed(0)<1.34);
const have={},sample=(i,p)=>{const q=i==='drum'?p:Math.round(p/3)*3;return[have[i+q]??=soft(i,tone(i,q)),2**((p-q)/12)]};
// the hall: a few echoes that die away
const hall=(x,o)=>{for(const d of[.0297,.0371,.0411,.0437]){const n=d*RATE|0,g=10**(-3*d/1.5),b=new Float32Array(n);let l=0;for(let r=0;r<2;r++)for(let i=0;i<x.length;i++){const y=b[i%n];l+=.55*(y-l);b[i%n]=x[i]+l*g;if(r)o[i]+=y*.045}}};
export function render(bars){const n=Math.round(bars.reduce((a,b)=>a+b.sec,0)*RATE),dry=new Float32Array(n);let at=0;
 for(const b of bars){for(const o of b.notes){const[s,r]=sample(o.i,o.p),blown=BLOWN.includes(o.i),len=Math.min(s.length/r-2,(blown?o.d:o.d+1.2)*RATE)|0,fade=(o.i==='drone'?.6:blown?.12:.3)*RATE,from=Math.round((at+o.t)*RATE);
   for(let i=0;i<len;i++){const x=i*r,j=x|0;dry[(from+i)%n]+=o.v*Math.min(1,(len-i)/fade)*(s[j]+(s[j+1]-s[j])*(x-j))}}at+=b.sec}
 const wet=dry.slice();hall(dry,wet);return wet}
const wav=x=>{const b=Buffer.alloc(44+x.length*2);b.write('RIFF');b.writeUInt32LE(36+x.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(RATE,24);b.writeUInt32LE(RATE*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(x.length*2,40);x.forEach((v,i)=>b.writeInt16LE(Math.round(v*32767),44+i*2));return b};
const seq=l=>{let k=0;return l.flatMap(([n,s])=>Array.from({length:n},()=>bar(k++,s)))};
const SHOW={
 '1-sicilian-family':['Sicilian Defense','Sicilian with d6','Sicilian: Najdorf','Sicilian: Closed'].map(tune=>[16,{tune,stage:0}]),
 '2-sicilian-whole-game':[[16,{tune:'Sicilian Defense'}],[16,{tune:'Sicilian: Najdorf'}],[32,{tune:'Sicilian: Najdorf',stage:1}],[16,{tune:'Sicilian: Najdorf',stage:2}]],
 '3-clock-running-down':[[16,{tune:'Sicilian: Najdorf',stage:1,left:60}],...[50,40,30,20,12].map(left=>[8,{tune:'Sicilian: Najdorf',stage:1,left}]),[8,{tune:'Sicilian: Najdorf',stage:1,left:8}]],
 '4-french-family':['French Defense','French: Advance'].map(tune=>[16,{tune,stage:0}]),
 '5-kings-indian-family':["King's Indian setups","King's Indian with e4"].map(tune=>[16,{tune,stage:0}]),
 '6-puzzles-two-at-once':['Fork','Discovered attack'].map(tune=>[16,{tune}]),
 '7-puzzles-on-one-line':['Pin','Skewer'].map(tune=>[16,{tune}]),
 '8-puzzles-hunt-for-the-king':['Quick checkmate','Checkmate pattern'].map(tune=>[16,{tune}]),
 '9-fork-easy-normal-hard':[-300,0,300].map(diff=>[16,{tune:'Fork',diff}])};
if(out){mkdirSync(out,{recursive:true});
 for(const[n,l]of Object.entries(SHOW)){const x=render(seq(l)),w=RATE*.1|0;let peak=0,sum=0,quiet=9,step=0;for(let i=0;i<x.length;i++){peak=Math.max(peak,Math.abs(x[i]));sum+=x[i]*x[i];if(i)step=Math.max(step,Math.abs(x[i]-x[i-1]))}
  for(let i=0;i<x.length;i+=w){let s=0;for(let j=0;j<w;j++)s+=x[(i+j)%x.length]**2;quiet=Math.min(quiet,Math.sqrt(s/w))}
  const g=.8/peak,seam=Math.abs(x[0]-x.at(-1));assert(seam<=step,'a click where the loop closes');assert(quiet>.01,'a hole');
  console.log(n,`${(x.length/RATE).toFixed(1)} s, peak ${peak.toFixed(2)}, loud ${Math.sqrt(sum/x.length).toFixed(3)}, quietest tenth ${quiet.toFixed(3)}, seam ${seam.toFixed(4)} of ${step.toFixed(4)}`);writeFileSync(`${out}/${n}.wav`,wav(x.map(v=>v*g)))}
 // one page without imports, for a phone
 const src=f=>readFileSync(new URL(f,here),'utf8').replace(/^import .*$/mg,'').replace(/^export (?=const|function)/mg,'');
 // both files have names of their own, so each gets a room of its own
 const mods=`const {tone}=(()=>{const TUNES=[];${src('../../music.js')}\nreturn{tone}})(),{bar,TUNES,soft,speed}=(()=>{${src('band.js')}\nreturn{bar,TUNES,soft,speed}})();\n${src('demo.js')}`;
 const page=readFileSync(new URL('index.html',here),'utf8'),done=page.replace('../../fredoka.woff2','data:font/woff2;base64,'+readFileSync(new URL('../../fredoka.woff2',here)).toString('base64')).replace(/^import .*tone.*$/m,()=>mods).replace(/^import .*$/mg,'');assert(!/^import /m.test(done));writeFileSync(`${out}/listen.html`,done)}
console.log('The tunes are fine');
