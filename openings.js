// Stockfish's verdict on a move, "Fix opening mistakes", and the way into the explorer.
import {Chess} from './chess.js';
import * as fish from './fish.js';
import {explain,spoken,play as put} from './explain.js';
let B=null;const book=async()=>B??=await import('./book.js');
export const LIMIT=5.5; // points of winning chance a move of your own may cost, about 0.6 pawns in an equal position. The explorer says "not the best" from here too
const pick=a=>a[Math.random()*a.length|0];

// what a move costs, by Stockfish: {cost, cp, text, best, better, reply}, or {blind} where it can't run. at: from this cost on it is a mistake. reply: the answer to explain it with
export async function weigh(fen,u,past,at,reply){let a=await fish.sure(fen,900),b=a&&await fish.sure(fen,900,u);if(!b)return{blind:true,cost:0,text:''};
 const price=()=>fish.chance(Math.max(a.cp,b.cp))-fish.chance(b.cp);if(Math.abs(price()-at)<3){a=await fish.sure(fen,2500,undefined,22,16)||a;b=await fish.sure(fen,2500,u,22,16)||b} // a close call gets a longer look
 const cost=price(),o={cost,cp:Math.max(a.cp,b.cp)-b.cp,best:a.best,text:'',better:''};try{const c=new Chess(fen);put(c,u);const end=c.isGameOver(),z=end?null:await fish.sure(c.fen(),1000,reply)||await fish.sure(c.fen(),1000),e=explain(Chess,fen,u,a,z,{past,bad:cost>=at,seed:past.length});o.text=e.text;o.reply=z?.pv[0]?.slice(0,4);
  if(a.best&&a.best!==u)o.better=spoken(put(new Chess(fen),a.best))}catch{}return o}

export function openings(x){ // x: what app.js lends: $, S(), G(), save, say, acts, begin, sync, last, mark, clr, snd, gain, tick, badges, confetti, pop, piece, face, show, view, toast
 const{$}=x;
 // a few lines have a famous name and are still bad: they don't count as good book moves
 const weak=(g,e)=>{const s=g.ch.turn()==='w'?1:-1;return fish.chance(s*B.evalOf(g.id))-fish.chance(s*B.evalOf(e.to))>=10};
 const next=g=>B.kids(g.id).filter(e=>!weak(g,e));
 const san=(g,u)=>{const m=g.ch.move({from:u.slice(0,2),to:u.slice(2,4),promotion:'q'});g.ch.undo();return m.san};
 const live=g=>g===x.G();

 function setup(o,me){const g=x.begin(new Chess(),me,o);Object.assign(g,{me,id:0,mv:[],name:''});return g}
 function push(g,u){const e=B.kids(g.id).find(e=>e.m===u),m=g.ch.move({from:u.slice(0,2),to:u.slice(2,4),promotion:'q'});g.mv.push(u);g.id=e?e.to:-1;g.name=B.nameOf(g.id)||g.name;return m}
 function replay(g,l){for(const u of l)g.lastM=push(g,u);x.sync();if(g.lastM)x.last(g.lastM)}
 // is the move sound? null: yes. Otherwise what it costs and what was better
 async function judge(g,u){if(B.kids(g.id).some(e=>e.m===u&&!weak(g,e)))return null;const fen=g.ch.fen();let a=await fish.sure(fen,900),b=a&&await fish.sure(fen,900,u);g.blind=!b;if(!b)return null; // no engine, no verdict
  const price=()=>fish.chance(Math.max(a.cp,b.cp))-fish.chance(b.cp);if(price()>=LIMIT-1.5&&price()<LIMIT+6){a=await fish.sure(fen,2500,undefined,22,16)||a;b=await fish.sure(fen,2500,u,22,16)||b} // a close call gets a longer look
  const top=Math.max(a.cp,b.cp),cost=price();if(cost<LIMIT)return null;
  let text='',word='',seen=[];try{const v=g.ch.moves({square:u.slice(0,2),verbose:true}).some(m=>m.to===u.slice(2)&&m.promotion)?u+'q':u,c=new Chess(fen);put(c,v);const after=c.isGameOver()?null:await fish.sure(c.fen(),1000);if(after||c.isGameOver()){const e=explain(Chess,fen,v,a,after,{past:g.mv,bad:true,seed:g.mv.length});text=e.text;word={Blunder:'a blunder',Mistake:'a mistake'}[e.verdict]||'not good enough';seen=after?[[fen,a],[c.fen(),after]]:[[fen,a]]}}catch{}
  return{cost,cp:top-b.cp,best:a.best?.slice(0,4),text,word,seen}}
 function move(f,t){const g=x.G(),u=f+t;if(!g.on)return;g.on=false;fixed(g,u,san(g,u))}

 /* mistakes to fix: find a good move in a position that was lost before */
 async function fix(){try{await book()}catch{return x.toast('The opening book didn\'t load. Reopen the game to try again.')}fish.start();const S=x.S(),o=pick(S.om);if(!o){x.show('openings');x.toast('No opening mistakes left');return}
  const g=setup({op:true,fix:o},o.w);replay(g,o.m);g.on=true;$('hud').hidden=true;$('pt').textContent='Fix opening mistakes';$('pr').textContent=`${S.om.length} left`;
  x.say('You slipped here. What\'s better?',g.name);x.acts(['Show answer',()=>{answer(g);x.acts(['Next',fix,1])}],['Explore',()=>explore(g.mv)])}
 async function answer(g){g.on=false;const l=next(g).slice(0,4);if(l.length){x.draw(l.map(e=>[e.m,'#ffce4a']));x.say('Any of these','Book: '+l.map(e=>san(g,e.m)).join(', ')+'. This one stays on your list.');return}
  const a=await fish.ask(g.ch.fen(),700);if(!live(g))return;if(a?.best){x.draw([[a.best,'#ffce4a']]);x.say(san(g,a.best.slice(0,4)),'Stockfish\'s pick. This one stays on your list.')}else x.say('No answer here','Stockfish can\'t run in this view.')}
 async function fixed(g,u,name){const S=x.S();x.mark('sel',u.slice(0,2),u.slice(2));x.say('Hmm, '+name+'…','Checking it.');const bad=await judge(g,u);if(!live(g))return;x.clr('sel');
  if(bad){x.snd.bad();x.shake();x.say(`${name} isn't it`,bad.text?bad.text+' Try another.':bad.cp?`It costs about ${(bad.cp/100).toFixed(1)} pawns. Try another.`:'That isn\'t in the book. Try another.','sad');g.on=true;return}
  const m=push(g,u);x.sync(m);x.last(m);x.mark('good',u.slice(2));S.om=S.om.filter(o=>o.m.join()!==g.fix.m.join());S.of++;x.tick();x.snd.good();$('pr').textContent=`${S.om.length} left`;x.say('That\'s the one!',`+5 XP. ${name} is ${g.id<0?'sound':'a book move'}.`);x.acts(['Next',fix,1]);x.gain(5);x.badges();x.save()}

 /* the explorer, from a position in an opening */
 const explore=mv=>x.analyse({main:mv.slice(),at:mv.length,me:x.flipped()?'b':'w',next:['Next mistake',fix]});
 $('oex').onclick=async()=>{await book();x.analyse({main:[],at:0,me:'w'})};
 return{move,fix}}
