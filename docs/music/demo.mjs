// node docs/music/demo.mjs: writes demo.js for the page: three games that Stockfish plays on from known openings, with the moment they leave our book, one puzzle for every theme and the drawings of the pieces
import {spawn} from 'node:child_process';import {readFileSync,writeFileSync} from 'node:fs';import {Chess} from '../../chess.js';import {step} from '../../pieces.js';import {LIST} from '../../pieces-data.js';import {THEMES} from '../../land-data.js';import {TUNES} from './band.js';
const root=new URL('../../',import.meta.url),START=[['A Sicilian game','e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6'],['A French game','e2e4 e7e6 d2d4 d7d5 e4e5'],["A King's Indian game",'d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4']];
const board=ch=>ch.board().flat().map(p=>p?p.color==='w'?p.type.toUpperCase():p.type:'.').join(''),left=ch=>ch.board().flat().filter(p=>p&&!'pk'.includes(p.type)).length;
const tunes=LIST.flat().filter(([n])=>TUNES[n]).map(([n,s])=>[n,s]);
async function play([name,s]){const w=spawn('node',[new URL('stockfish-19-lite-single.js',root).pathname]);let hear=()=>{},buf='';w.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){hear(buf.slice(0,i).trim());buf=buf.slice(i+1)}});w.stdin.write('uci\nsetoption name MultiPV value 5\n');
 const think=fen=>new Promise(ok=>{const l={};hear=t=>{const m=/ multipv (\d+) score cp (-?\d+) .* pv (\S+)/.exec(t);if(m)l[m[1]]=[+m[2],m[3]];if(t.startsWith('bestmove'))ok([Object.values(l),t.split(' ')[1]])};w.stdin.write(`position fen ${fen}\ngo depth 9\n`)});
 const ch=new Chess(),plan=s.split(' '),steps=[{b:board(ch),t:null,s:0}];let id=0,tune=null,end=0;
 while(!ch.isGameOver()&&end<8&&steps.length<140){let u=plan.shift();if(!u){const[l,best]=await think(ch.fen());const top=l[0]?.[0];u=l.find(([v,m])=>v>top-35&&ch.get(m.slice(2,4)))?.[1]??best} // it likes to trade, so that the game comes to an endgame
  const m=ch.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});id=id<0?-1:step(id,u);const line=ch.history({verbose:true}).map(q=>q.lan).join(' ');for(const[n,p]of tunes)if(p===line)tune=n;
  const st=left(ch)<=4?2:id<0?1:0;if(st===2)end++;steps.push({b:board(ch),m:m.from+m.to,n:m.san,t:tune,s:st})}
 w.kill();return{name,steps}}
const games=await Promise.all(START.map(play)),all=Array.from({length:9},(_,r)=>JSON.parse(readFileSync(new URL(`puzzles/land-${r}.json`,root))).filter(p=>p[3]>900&&p[3]<1700)).flat(),puzzles={};
for(const[n,,tags]of THEMES){const own=tags.split(' '),others=THEMES.filter(t=>t[0]!==n).flatMap(t=>t[2].split(' ')),l=all.filter(p=>p[4].split(' ').some(t=>own.includes(t))).sort((a,b)=>a[4].split(' ').filter(t=>others.includes(t)).length-b[4].split(' ').filter(t=>others.includes(t)).length||a[2].length-b[2].length),p=l[0],ch=new Chess(p[1]),flip=ch.turn()==='w',steps=[];
 for(const u of p[2].split(' ')){const m=ch.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});steps.push({b:board(ch),m:m.from+m.to,n:m.san,t:n,s:0})}puzzles[n]={flip,steps}}
const src=readFileSync(new URL('app.js',root),'utf8'),SH=Function('return '+/const SH=(\{[\s\S]*?'\});/.exec(src)[1])();
writeFileSync(new URL('demo.js',import.meta.url),`// made by demo.mjs. b: the board from a8 to h1, m: the move, n: its name, t: the tune, s: the stage\nexport const SH=${JSON.stringify(SH)};\nexport const GAMES=${JSON.stringify(games)};\nexport const PUZZLES=${JSON.stringify(puzzles)};\n`);
for(const g of games){let o='';console.log(g.name,g.steps.length-1,'moves:',g.steps.map((q,i)=>{const k=q.t+q.s;if(k===o)return'';o=k;return`${i} ${q.n??''} ${q.t} ${q.s}`}).filter(Boolean).join(' | '))}
console.log(Object.entries(puzzles).map(([n,p])=>`${n}: ${p.steps.map(q=>q.n).join(' ')}`).join('\n'));process.exit()
