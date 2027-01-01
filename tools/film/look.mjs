// for graders: node look.mjs "FEN" [moves like e2e4 ...] shows the board after the moves, who attacks what, and Stockfish's three best lines
import {Chess} from './chess.js';import {spawn} from 'child_process';
const [,,fen,...mv]=process.argv,g=new Chess(fen);for(const u of mv)g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const V={p:1,n:3,b:3,r:5,q:9,k:0},all=g.board().flat().filter(Boolean),sum=c=>all.filter(q=>q.color===c).reduce((a,q)=>a+V[q.type],0);
console.log(g.ascii());console.log(g.turn()==='w'?'White to move':'Black to move','| points White',sum('w'),'Black',sum('b'),g.inCheck()?'| in check':'',g.isCheckmate()?'| CHECKMATE':'',g.fen());
console.log('attacked pieces (attackers / guards):',all.map(q=>{const o=q.color==='w'?'b':'w',a=g.attackers(q.square,o),d=g.attackers(q.square,q.color);return a.length?`${q.color}${q.type.toUpperCase()}${q.square}(${a.join(' ')} / ${d.join(' ')||'none'})`:''}).filter(Boolean).join(', '));
if(!g.isGameOver()){const p=spawn('/usr/games/stockfish'),L={};let b='';p.stdout.on('data',d=>{b+=d;if(!b.includes('bestmove'))return;p.kill();for(const l of b.split('\n')){const m=/ multipv (\d) score (cp|mate) (-?\d+).* pv (.+)/.exec(l);if(m)L[m[1]]=m}
 for(const m of Object.values(L)){const h=new Chess(g.fen()),s=[];for(const u of m[4].split(' ').slice(0,10))s.push(h.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san);console.log((m[2]==='mate'?'mate '+m[3]:(m[3]/100).toFixed(2))+' for the side to move:',s.join(' '))}b=''});p.stdin.write(`setoption name MultiPV value 3\nposition fen ${g.fen()}\ngo depth 17\n`)}
