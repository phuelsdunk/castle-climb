// how often Stockfish's own strength setting (the app's choice from 1320 up) finds the move that was played: uci.cjs engine data part parts seconds
const {spawn}=require('child_process'),fs=require('fs');const [,,eng,d,part,parts,secs]=process.argv,P=JSON.parse(fs.readFileSync(d+'/pos.json')).filter(p=>p[5]&&p[2]>=1320);
const w=spawn('node',[eng]);let buf='',hear=()=>{};w.stdout.on('data',x=>{buf+=x;let i;while((i=buf.indexOf('\n'))>=0){hear(buf.slice(0,i));buf=buf.slice(i+1)}});const say=s=>w.stdin.write(s+'\n');
(async()=>{const T={},t0=Date.now();let o=[];await new Promise(ok=>{hear=l=>l.startsWith('uciok')&&ok();say('uci')});say('setoption name UCI_LimitStrength value true');
for(let i=+part;i<P.length&&Date.now()-t0<secs*1000;i+=+parts){const p=P[i];say('setoption name UCI_Elo value '+p[2]);const b=await new Promise(ok=>{hear=l=>l.startsWith('bestmove')&&ok(l.split(' ')[1]);say('position fen '+p[0]);say('go movetime 250')});const k=Math.min(2400,Math.round(p[2]/200)*200);(T[k]||=[0,0])[1]++;if(b===p[1])T[k][0]++}
console.log(JSON.stringify(T));say('quit')})()
