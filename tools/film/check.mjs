// checks films by script: node check.mjs films.json ... Every move is legal, every sum fits the moves that were shown, every 'win', 'lose' and 'can't take back' holds on the board, no text is too long and no film too slow
import fs from 'fs';import {Chess} from '../../chess.js';import {seconds} from './time.mjs';import {tally} from './mistake.mjs';
const put=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}),turn=f=>{const p=f.split(' ');p[1]=p[1]==='w'?'b':'w';p[3]='-';return p.join(' ')};let bad=0,n=0;const T=[];
for(const f of process.argv.slice(2))for(const o of JSON.parse(fs.readFileSync(f))){n++;const no=(k,t)=>{bad++;console.log(f.split('/').pop(),o.id,k+1,t)},base=new Chess(o.fen);if(o.mv)put(base,o.mv[0]);const me=base.turn();let h=new Chess(base.fen()),l=[];
 o.s.forEach((s,k)=>{if(s.back){h=new Chess(base.fen());l=[]}try{if(s.m){const m=put(h,s.m);l.push(m);if(!s.them!==(m.color===me))no(k,'wrong side')}else if(s.g){const q=new Chess(s.pass?turn(h.fen()):h.fen());for(const u of [].concat(s.g))put(q,u)}}catch(e){no(k,e.message)}
  const t=`${s.t} ${s.d||''}`,sum=/You (?:give|lose|win) ((?:a|the|two|three|four|five) [^.,:]*)\.$/.exec(s.d||'');if(sum&&!o.mv){const x=tally(l,me),say=(x.gave&&x.got?`You give ${x.gave} for ${x.got}.`:x.gave?`You lose ${x.gave}.`:`You win ${x.got}.`);if(!t.includes(say))no(k,`says "${s.d}", the moves say "${say}"`)}
  if(/[Nn]othing (of yours )?can take back/.test(t)&&s.m&&h.moves({verbose:true}).some(y=>y.to===s.m.slice(2,4)))no(k,'something can take back');if(/Checkmate!?$|That's checkmate/.test(t)&&s.m&&!h.isCheckmate())no(k,'no checkmate');
  if(/gives? check|It's check\b|And it's check\./.test(t)&&s.m&&!/checkmate/.test(t)&&!h.inCheck())no(k,'no check');
  for(const[a,b]of(s.a||[]))if(s.m&&/attacks/.test(t)&&h.get(a)&&h.get(b)&&!h.attackers(b,h.get(a).color).includes(a))no(k,`${a} doesn't attack ${b}`);
  if(s.t.length>40||(s.d||'').length>88)no(k,`too long: ${s.t} | ${s.d}`)});
 const z=seconds(o.s);T.push(z);if(z>30)no(0,`${z.toFixed(0)} seconds`)}
T.sort((a,b)=>a-b);console.log(n,'films,',bad,'faults. Seconds: half under',T[n>>1].toFixed(0)+',',T.filter(t=>t<20).length,'under 20, longest',T.at(-1).toFixed(0));process.exit(0);
