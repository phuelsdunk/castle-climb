// The gear: each game rating gives one item, and the best rating so far gives its metal, so gear is never lost. Here are the names and the steps; how it looks is in art/people3.js.
// S.gp: the best rating of each group, once a game in it is finished.
import {cap} from './explain.js';
const GEAR=[['bullet','sword'],['blitz','shield'],['rapid','cape'],['no','armour']];
// name, colour, from which rating
export const METAL=[['bronze','#a9713c',0],['silver','#b4bcbd',1000],['gold','#d9a833',1400],['diamond','#86d3de',1800]];
// the metal for a best rating: 0 to 3, or -1 without a finished game
export const metal=r=>r?METAL.findLastIndex(m=>r>=m[2]):-1;
export const nameOf=(k,i)=>`${METAL[i][0]} ${GEAR.find(g=>g[0]===k)[1]}`;
// what you have for a group, and the rating for the next metal
export const goal=(k,best)=>{const i=metal(best),n=METAL[i+1];return i<0?`Finish a game to earn the ${GEAR.find(g=>g[0]===k)[1]}`:cap(nameOf(k,i))+(n?`. ${cap(n[0])} at ${n[2]}`:', the highest')};
