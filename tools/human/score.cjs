// score.cjs engine.js positions.json out part parts seconds: every legal move of each position, scored at depths 1..8 in one search. Goes on where an earlier run stopped
const {spawn}=require('child_process'),fs=require('fs');const [,,eng,src,out,part,parts,secs]=process.argv,P=JSON.parse(fs.readFileSync(src)),D=8;
const w=spawn('node',[eng]);let buf='',hear=()=>{};w.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){hear(buf.slice(0,i));buf=buf.slice(i+1)}});const say=s=>w.stdin.write(s+'\n');
const until=(f)=>new Promise(ok=>{hear=l=>{if(f(l))ok()}});
(async()=>{let r=until(l=>l.startsWith('uciok'));say('uci');await r;say('setoption name MultiPV value 256');const f=out+'.'+part+'.jsonl',had=fs.existsSync(f)?fs.readFileSync(f,'utf8').split('\n').slice(0,-1):[];fs.writeFileSync(f,had.map(l=>l+'\n').join(''));const o=fs.createWriteStream(f,{flags:'a'}),t0=Date.now();let n=0;
for(let i=+part+parts*had.length;i<P.length;i+=+parts){if(Date.now()-t0>secs*1000)break;const s={};r=until(l=>{const m=/^info depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+) .* pv (\S+)/.exec(l);if(m&&!/bound/.test(l)){const v=m[3]==='cp'?+m[4]:(m[4]>0?30000-m[4]:-30000-m[4]);(s[m[5]]||=[])[m[1]-1]=v}return l.startsWith('bestmove')});
 say('ucinewgame');say('position fen '+P[i][0]);say('go depth '+D);await r;o.write(JSON.stringify([i,s])+'\n');n++}
o.end();console.log(part,n,'in',(Date.now()-t0)/1000|0);say('quit')})()
