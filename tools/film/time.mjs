// how long a film takes, in seconds: the player (pages/play.js) uses the same numbers
export const read=s=>900+((s.t||'').length+(s.d||'').length+(s.more||'').length)*40;
export const length=s=>s.end?0:s.g?1500+500*[].concat(s.g).length+read(s):s.m?(s.back?700:0)+(s.them?0:450)+500+read(s):s.d?read(s):700;
export const seconds=S=>S.reduce((a,s)=>a+length(s),0)/1000;
