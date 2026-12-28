// A game against an opponent of about your strength. It plays what real players of that rating play: counted games in the opening (human-book.js),
// then chances from Stockfish's scores (human.js). Among usual moves it leans a little towards openings you have not built or met yet.
import {Chess} from './chess.js';
import * as fish from './fish.js';
import {play} from './explain.js';
import {climbs} from './climb.js';
import {treeOf} from './analysis.js';
import {features,chances,habits,mix,table} from './human.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),fam=n=>n.split(': ')[0],lim=(v,a,b)=>Math.min(b,Math.max(a,v));
export function versus(x){let B=null,H=null,W=null;const{$}=x,live=g=>g===x.G();
 const level=()=>{const S=x.S();return S.gr||Math.round(lim((S.r||900)-250,400,2600))}; // game ratings run lower than puzzle ratings
 async function start(){try{B??=await import('./book.js')}catch{}try{const m=await import('./human-book.js');H??=table(m.HABITS);W=m.WEIGHTS}catch{}fish.start();const S=x.S();
  if(!S.game)S.game={mv:[],side:S.gn%2?'b':'w',elo:Math.round(level()/50)*50};x.save();const o=S.game;
  const g=x.begin(new Chess(),o.side,{vs:true,me0:o.side,elo:o.elo,mv:[],id:0,name:''});let m=null;for(const u of o.mv){try{m=push(g,u)}catch{break}}
  x.sync();if(m)x.last(m);$('pt').textContent='Play Stockfish';$('pr').textContent=`About ${g.elo}`;$('hud').hidden=true;buttons();turn(g)}
 let sure=0;const buttons=()=>x.acts(['Give up',()=>{const g=x.G();if(!sure){sure=1;$('act').firstChild.textContent='Tap again to give up';setTimeout(()=>{sure=0;if(live(g)&&!g.done)$('act').firstChild.textContent='Give up'},3000);return}sure=0;end(g,0,'You gave up')}]);
 function push(g,u){const e=B&&g.id>=0&&B.kids(g.id).find(e=>e.m===u.slice(0,4)),m=play(g.ch,u);g.mv.push(u);g.id=e?e.to:-1;if(e)g.name=B.nameOf(e.to)||g.name;return m}
 // how well you know what a book move leads to: floors built there, on the way there, and games met there
 function known(g,e){const S=x.S(),n=B.nameOf(e.to)||g.name,line=[...g.mv,e.m].join();let k=n?(S.op[n]||0)+(S.op[fam(n)]||0)+(S.gk[fam(n)]||0)*.4+climbs(S,fam(n))*.5:0;
  for(const t in S.op)if(t&&S.op[t]&&B.names.some(z=>z===t||z.startsWith(t+',')||z.startsWith(t+':'))&&B.pathTo(B.rootOf(t)).join().startsWith(line))k+=S.op[t]*.5;return k}
 // the chance of each move, or null where Stockfish can't run and no game is known. Where many games are known they are enough
 async function odds(g){const h=H?habits(H,g.ch,g.elo):{},n=Object.values(h).reduce((a,b)=>a+b,0);if(n>=300)return Object.entries(h).map(([u,c])=>({u,p:c/n}));
  const s=W&&await fish.depths(g.ch.fen());if(!s)return n?Object.entries(h).map(([u,c])=>({u,p:c/n})):null;return mix(chances(features(g.ch,s,g.mv.at(-1),g.mv.at(-2)),g.elo,W),h)}
 async function choose(g){const l=await odds(g);if(!l?.length)return null;const k=B&&g.id>=0?B.kids(g.id):[];
  const w=l.map(o=>{const e=o.p>=.08&&k.find(e=>e.m===o.u);return o.p/(e?1+.25*Math.min(4,known(g,e)):1)});let r=Math.random()*w.reduce((a,b)=>a+b,0),i=0;while(i<l.length-1&&(r-=w[i])>0)i++;return l[i].u}
 async function turn(g){if(g.ch.isGameOver())return over(g);
  const mine=g.ch.turn()===g.me0;x.say(mine?`Your move as ${g.me0==='w'?'White':'Black'}`:'They\'re thinking…','');if(mine){g.on=true;return}
  g.on=false;const t=Date.now(),u=await choose(g);await wait(Math.max(0,550-(Date.now()-t)));if(!live(g)||g.done)return;
  if(!u){x.say('No opponent here','Stockfish can\'t run in this view. Your game is kept.','sad');return}
  after(g,push(g,u))}
 function after(g,m){x.sync(m);x.last(m);x.snd.move();x.S().game={mv:g.mv.slice(),side:g.me0,elo:g.elo};x.save();turn(g)}
 function move(u){const g=x.G();if(!g.on)return;g.on=false;after(g,push(g,u))}
 function over(g){const c=g.ch;if(c.isCheckmate())return end(g,c.turn()===g.me0?0:1,'Checkmate');end(g,.5,c.isStalemate()?'Stalemate':c.isThreefoldRepetition()?'The same position came three times':c.isInsufficientMaterial()?'Too few pieces left to win':'Fifty quiet moves')}
 function end(g,s,why){g.on=false;g.done=true;const S=x.S(),old=level(),k=S.gn<10?48:24;S.gr=Math.round(lim(old+k*(s-1/(1+10**((g.elo-old)/400))),400,2900));S.gn++;s===1?S.gw++:s?S.gd++:S.gl++;S.game=null;
  const f=g.name&&fam(g.name);if(f)S.gk[f]=(S.gk[f]||0)+1;const xp=g.mv.length<10&&!s?0:s===1?40:s?20:8;x.tick();s?x.snd.good():x.snd.bad();
  x.say(s===1?'You win!':s?'A draw':'You lose',`${why}. Game rating ${S.gr} (${S.gr>=old?'+':''}${S.gr-old})${xp?`, +${xp} XP`:''}.`,s?1:'sad');
  const main=g.mv.slice(),again=['Play again',start];x.acts(['Explore',()=>x.analyse({main,at:0,me:g.me0,next:again,tree:treeOf([{path:main,tag:i=>[1,'no',(i%2?'b':'w')===g.me0?'You played':'They played']}])})],['Play again',start,1]);
  x.gain(xp);if(s===1)x.confetti();x.badges();x.save()}
 return{start,move,level}}
