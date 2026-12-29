// Friends: bots you like and can play again whenever you want. S.fr: {who: {e: rating now, by: [rating when you met, 1 if you met with a clock], r: [your wins, draws, losses], t: last change, off: 1 once you removed them}}.
// by keeps their name, title and habits the same while their rating moves. Everybody else can say no. Their answers come from their number, so asking again changes nothing until something has happened.
import {dice} from './human-style.js';
export const friend=(S,who)=>{const f=S.fr[who];return f&&!f.off?f:null};
const met=(S,who)=>S.pg.filter(g=>g.who===who);
export const last=(S,who)=>met(S,who).at(-1);
export const score=(S,who)=>friend(S,who)?.r||met(S,who).reduce((r,g)=>(r[g.s===1?0:g.s?1:2]++,r),[0,0,0]);
// a rematch: one in four says no, and may think differently after the next game or tomorrow. Friends always play
export const plays=(S,who,day)=>!!friend(S,who)||dice(who,`again${last(S,who)?.id||0} ${day}`)()>=.25;
// friendship: half say yes, more with every game together
export const likes=(S,who)=>{const n=met(S,who).length;return dice(who,'friend'+n)()<Math.min(.95,.5+.15*Math.max(0,n-1))};
// o: a game against them. Somebody you removed comes back with the rating and score they had
export function befriend(S,o,timed){const was=S.fr[o.who],now=score(S,o.who);S.fr[o.who]={e:was?.e||o.elo,by:was?.by||o.by||[o.elo,+timed],r:now.map((v,i)=>Math.max(v,was?.r[i]||0)),t:Date.now()}}
export function leave(S,who){S.fr[who]={...S.fr[who],off:1,t:Date.now()}}
// after a game: s is 1, .5 or 0 for you, change is what your rating would move by, and theirs moves the other way
export function played(S,who,s,change){const f=friend(S,who);if(!f)return;f.e=Math.min(2900,Math.max(400,f.e-Math.round(change)));f.r[s===1?0:s?1:2]++;f.t=Date.now()}
const one=(l,who,salt)=>l[dice(who,salt)()*l.length|0];
const BUSY=['Not now, I have to feed my horse.','My soup is getting cold. Another time!','The market closes soon, I have to run.','I promised to help in the garden.','My candle is almost burnt down. Good night!','A caravan is waiting for me.','I need to think about that game first.','One game is enough for today.'],SHY=['Let me get to know you first.','Ask me again after another game.','I make friends slowly.','Beat me or lose to me once more, then we\'ll see.'];
export const excuse=(S,who,day)=>one(BUSY,who,`busy${last(S,who)?.id||0} ${day}`),shy=(S,who)=>one(SHY,who,'shy'+met(S,who).length);
