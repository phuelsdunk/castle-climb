// Friends: bots you like and can play again whenever you want. S.fr: {who: {by: how you met, g: your games, r: [your wins, draws, losses], t: last change, off: 1 once you removed them, e: the rating then, for versions before 9}}.
// by: [rating, 1 if with a clock, when, which rating, the place where you met], g: [when, which rating, what it did to theirs]. Their life (life.js) follows from these, and name, title and habits stay as they were when you met.
// Everybody else can say no. Their answers come from their number, so asking again changes nothing until something has happened.
import {dice} from './human-style.js';
import {life} from './life.js';
import {SPEEDS} from './versus.js';
export const friend=(S,who)=>{const f=S.fr[who];return f&&!f.off?f:null};
const met=(S,who)=>S.pg.filter(g=>g.who===who);
// how you met the person of a game (before version 9 a game didn't say when), and all your games with them
export function root(S,o){const b=S.fr[o.who]?.by||o.by;if(b?.length>3)return b;const a=met(S,o.who)[0]||o;return[b?.[0]||a.elo,b?b[1]:+!!SPEEDS[a.sp].t,a.id,SPEEDS[a.sp].k,...a.pl?[a.pl]:[]]}
export const games=(S,who)=>[...new Map([...(S.fr[who]?.g||[]),...met(S,who).map(g=>[g.t,SPEEDS[g.sp].k,-g.d])].map(g=>[g[0],g])).values()].sort((a,b)=>a[0]-b[0]);
// their life up to now, kept until the next day or the next game
const kept=new Map();
export function lives(S,o,now=Date.now()){const by=root(S,o),g=games(S,o.who),key=[by,g.length,g.at(-1)?.[0],now/864e5|0].join();if(kept.get(o.who)?.key!==key)kept.set(o.who,{key,...life(o.who,by,g,now)});return kept.get(o.who)}
export const last=(S,who)=>met(S,who).at(-1);
export const score=(S,who)=>friend(S,who)?.r||met(S,who).reduce((r,g)=>(r[g.s===1?0:g.s?1:2]++,r),[0,0,0]);
// a rematch: one in four says no, and may think differently after the next game or tomorrow. Friends always play
export const plays=(S,who,day)=>!!friend(S,who)||dice(who,`again${last(S,who)?.id||0} ${day}`)()>=.25;
// friendship: half say yes, more with every game together
export const likes=(S,who)=>{const n=met(S,who).length;return dice(who,'friend'+n)()<Math.min(.95,.5+.15*Math.max(0,n-1))};
// o: a game against them. Somebody you removed comes back with the rating and score they had
export function befriend(S,o){const was=S.fr[o.who],now=score(S,o.who),by=root(S,o);S.fr[o.who]={e:by[0],by,g:games(S,o.who),r:now.map((v,i)=>Math.max(v,was?.r[i]||0)),t:Date.now()}}
export function leave(S,who){S.fr[who]={...S.fr[who],off:1,t:Date.now()}}
// after a game: s is 1, .5 or 0 for you. Your rating moved by change, and theirs moves the other way
export function played(S,who,s,t,k,change){const f=friend(S,who);if(!f)return;f.g=[...games(S,who),[t,k,-change]];f.r[s===1?0:s?1:2]++;f.t=Date.now()}
const one=(l,who,salt)=>l[dice(who,salt)()*l.length|0];
const BUSY=['Not now, I have to feed my horse.','My soup is getting cold. Another time!','The market closes soon, I have to run.','I promised to help in the garden.','My candle is almost burnt down. Good night!','A caravan is waiting for me.','I need to think about that game first.','One game is enough for today.'],SHY=['Let me get to know you first.','Ask me again after another game.','I make friends slowly.','Beat me or lose to me once more, then we\'ll see.'];
export const excuse=(S,who,day)=>one(BUSY,who,`busy${last(S,who)?.id||0} ${day}`),shy=(S,who)=>one(SHY,who,'shy'+met(S,who).length);
