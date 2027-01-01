// Rating: Glicko-1, an Elo that also tracks how unsure it is (rd). Puzzle ratings come from Lichess.
export const BACK=3; // days until a missed puzzle that was solved in the repair shop comes back
export const PLACE=10, MIN=400, MAX=2900;
const Q=Math.log(10)/400, PRD=70, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const g=1/Math.sqrt(1+3*(Q*PRD/Math.PI)**2);
export const chance=(r,p)=>1/(1+10**(-g*(r-p)/400));
// streak: how many results in a row went this same way before this one. A long one means the rating is off.
export const START=400;
export function update(r,rd,p,win,streak=0){
 if(streak>=3)rd=Math.max(rd,Math.min(280,streak*(win?30:35)));
 const e=chance(r,p),info=(Q*g)**2*e*(1-e),v=1/(1/rd**2+info);
 return{r:Math.round(clamp(r+Q*v*g*((win?1:0)-e),MIN,MAX)),rd:Math.max(50,Math.sqrt(v))}}
// a break makes the rating less certain again
export const rest=(rd,days)=>Math.min(250,Math.sqrt(rd*rd+Math.max(0,days)*12**2));
// the first puzzles move the rating in big steps, so that a strong player gets there quickly
export const settling=(n,rd)=>n<PLACE?Math.max(rd,180):rd;
// while the level is being found, unnoticed: how much harder the next puzzle is after a row of good ones. s: n (rated so far), hot (good ones in a row)
export const jump=s=>s.n<PLACE?100*Math.min(4,s.hot):0;
