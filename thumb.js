// A small board for lists. ch: the position, m: the last move, flip: seen by Black
export function thumb(ch,m,flip,piece){const b=ch.board();let h='';
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){const r=flip?7-y:y,l=flip?7-x:x,q=b[r][l],n='abcdefgh'[l]+(8-r);h+=`<i class="${(r+l)%2?'d':''}${m&&(m.from===n||m.to===n)?' l':''}">${q?piece(q.type,q.color):''}</i>`}
 return`<span class="mb" aria-hidden="true">${h}</span>`}
