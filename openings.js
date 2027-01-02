// Stockfish's verdict on a move, "Fix opening mistakes" and "Fix game mistakes", and the way into the explorer.
import {Chess} from './chess.js';
import * as fish from './fish.js';
import {library} from './pack.js';
import {explain,skipped,answered,spoken,play as put} from './explain.js';
import {playedTree} from './analysis.js';
let B=null;const book=async()=>B??=(await library()).book;
export const LIMIT=5.5; // points of winning chance a move of your own may cost, about 0.6 pawns in an equal position. The explorer says "not the best" from here too
export const NOBOOK='The opening book didn\'t load. Reopen the game to try again.';
const pick=a=>a[Math.random()*a.length|0];

// what a move costs, by Stockfish: {cost, cp, text, best, better, reply}, or {blind} where it can't run. at: from this cost on it is a mistake. reply: the answer to explain it with
export async function weigh(fen,u,past,at,reply){let a=await fish.sure(fen,900),b=a&&await fish.sure(fen,900,u);if(!b)return{blind:true,cost:0,text:''};
 const price=()=>fish.chance(Math.max(a.cp,b.cp))-fish.chance(b.cp);if(Math.abs(price()-at)<3){a=await fish.sure(fen,2500,undefined,22,16)||a;b=await fish.sure(fen,2500,u,22,16)||b} // a close call gets a longer look
 const cost=price(),o={cost,cp:Math.max(a.cp,b.cp)-b.cp,best:a.best,text:'',better:''};if(cost<at)return o;try{const c=new Chess(fen);put(c,u);const end=c.isGameOver(),z=end?null:await fish.sure(c.fen(),1000,reply)||await fish.sure(c.fen(),1000),ask=s=>s?fish.ask(s,250,undefined,12):null,how={past,bad:true,seed:past.length,good:await fish.many(fen,4,250),threat:await ask(skipped(Chess,fen))};let e=explain(Chess,fen,u,a,z,how);if(z&&e.thin)e=explain(Chess,fen,u,a,z,{...how,next:await ask(answered(Chess,c.fen(),z))});o.text=e.text;o.reply=z?.pv[0]?.slice(0,4);
  if(a.best&&a.best!==u)o.better=spoken(put(new Chess(fen),a.best))}catch{}return o}

export function openings(x){ // x: what app.js lends: $, S(), G(), save, say, acts, begin, sync, last, mark, clr, snd, gain, tick, show, toast, draw, analyse
 const{$}=x;
 // a few lines have a famous name and are still bad: they don't count as good book moves
 const weak=(g,e)=>{const s=g.ch.turn()==='w'?1:-1;return fish.chance(s*B.evalOf(g.id))-fish.chance(s*B.evalOf(e.to))>=10};
 const next=g=>B.kids(g.id).filter(e=>!weak(g,e));
 const san=(g,u)=>{const m=g.ch.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});g.ch.undo();return m.san};
 const live=g=>g===x.G();

 function setup(o,me){const g=x.begin(new Chess(),me,o,{onMove:move});Object.assign(g,{me,id:0,mv:[],name:''});return g}
 function push(g,u){const e=B.kids(g.id).find(e=>e.m===u.slice(0,4)),m=g.ch.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});g.mv.push(u);g.id=e?e.to:-1;g.name=B.nameOf(g.id)||g.name;return m}
 function replay(g,l){for(const u of l)g.lastM=push(g,u);x.sync();if(g.lastM)x.last(g.lastM)}
 // is the move sound? null: yes. Otherwise what it costs and what was better
 async function judge(g,u){if(!g.fix.game&&B.kids(g.id).some(e=>e.m===u.slice(0,4)&&!weak(g,e)))return null;const w=await weigh(g.ch.fen(),u,g.mv,LIMIT);return w.blind||w.cost<LIMIT?null:w} // no engine, no verdict
 function move(u){const g=x.G();if(!g.on)return;g.on=false;fixed(g,u,san(g,u))}

 /* mistakes to fix: find a good move in a position that was lost before */
 async function fix(){try{await book()}catch{return x.toast(NOBOOK)}fish.start();const S=x.S(),o=pick(S.om);if(!o){x.show('openings');x.toast('No opening mistakes left');return}
  const g=pose({w:o.w,m:o.m,title:'Fix opening mistakes',count:()=>`${x.S().om.length} left`,clear(){const S=x.S();S.om=S.om.filter(l=>l.m.join()!==o.m.join());S.of++},next:[['Next',fix,1]],explore:()=>explore(g.mv)});x.say('You slipped here. What\'s better?',g.name)}
 // l: mistakes from your games, [{o: the finished game, i: how many moves were played before it, who: the opponent, times}]. end: the buttons after the last one, next: the button in the explorer then
 // Any sound move is right here, also when the book has another one
 async function games(l,end,next,k=0){try{await book()}catch{return x.toast(NOBOOK)}fish.start();const{o,i,who,times}=l[k],main=o.mv.split(' '),more=k+1<l.length,on=()=>games(l,end,next,k+1);
  pose({game:true,w:o.side,m:main.slice(0,i),title:'Fix game mistakes',count:()=>`${k+1} of ${l.length}`,clear(){const g=x.S().pg.find(g=>g.id===o.id);if(g?.fx)g.fx=g.fx.filter(n=>n!==i)},next:more?[['Next',on,1]]:end,
   explore:()=>x.analyse({main,at:i,me:o.side,hunt:true,times,next:more?['Next mistake',on]:next,tree:playedTree(main,o.side)})});x.say('Your move. What\'s better?',`Move ${(i>>1)+1} of your game with ${who}`)}
 // one mistake on the board. clear() takes it off its list
 function pose(o){const g=setup({fix:o},o.w);replay(g,o.m);g.on=true;$('hud').hidden=true;$('pt').textContent=o.title;$('pr').textContent=o.count();x.acts(['Show answer',()=>{answer(g);x.acts(...o.next)}],['Explore',o.explore]);return g}
 async function answer(g){g.on=false;const l=g.fix.game?[]:next(g).slice(0,4);if(l.length){x.draw(l.map(e=>[e.m,'#cf9d35']));x.say('Any of these','Book: '+l.map(e=>san(g,e.m)).join(', ')+'. This one stays on your list.');return}
  const a=await fish.ask(g.ch.fen(),700);if(!live(g))return;if(a?.best){x.draw([[a.best,'#cf9d35']]);x.say(san(g,a.best.slice(0,4)),'The fortune teller\'s pick. This one stays on your list.')}else x.say('No answer here','The fortune teller can\'t be reached here.')}
 async function fixed(g,u,name){x.mark('sel',u.slice(0,2),u.slice(2,4));x.say('Hmm, '+name+'…','Checking it.');const bad=await judge(g,u);if(!live(g))return;x.clr('sel');
  if(bad){x.snd.bad();x.say(bad.text||bad.cp?'Good try, but there\'s better':`${name} isn't it`,bad.text?bad.text+' Try another.':bad.cp?`It costs about ${(bad.cp/100).toFixed(1)} pawns. Try another.`:'That isn\'t in the book. Try another.','think');g.on=true;return}
  const m=push(g,u);x.sync(m);x.last(m);x.snd.move(m);x.mark('good',u.slice(2,4));g.fix.clear();x.tick();x.snd.good();$('pr').textContent=g.fix.count();x.say('That\'s the one!',`${name} is ${g.id<0?'a sound move':'a move from the opening book'}.`);x.acts(...g.fix.next);x.gain(5);x.save()}

 /* the explorer, from a position in an opening */
 const explore=mv=>x.analyse({main:mv.slice(),at:mv.length,me:x.G().me,back:'opening',next:['Next mistake',fix]});
 const see=async()=>{try{await book()}catch{return x.toast(NOBOOK)}x.analyse({main:[],at:0,me:'w'})};
 return{fix,see,games}}
