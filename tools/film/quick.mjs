// the quick film: a few seconds, one or two lines each time. Made from the long one (mistake.mjs, film.mjs), which stays for "Look deeper".
// Parts: {p: [moves played fast, one after the other], back: 1 = first back to the position, t: title, d: text, a: arrows, r: rings, want: a move they threaten, as an arrow}
import {Chess} from '../../chess.js';import {mistake} from './mistake.mjs';import {film} from './film.mjs';import {play} from './ex.mjs';
const LINES=68,join=(...l)=>{let o='';for(const x of l)if(x&&!o.includes(x)&&(!o||(o+' '+x).length<LINES))o=(o+' '+x).trim();return o};
const red=s=>({a:s?.a||[],r:s?.r||[]});
// what was wrong with the move: S up to where the better move begins
export function trouble(S,tip){const cut=S.findIndex(s=>s.back),l=cut<0?S:S.slice(0,cut),p=l.filter(s=>s.m).map(s=>s.m),f=l.find(s=>s.them),last=l.filter(s=>s.m).at(-1),why=l.find((s,i)=>i&&!s.m&&!s.g&&s.t!=='So in the end'&&s.t!=='That lets a chance go'),sum=l.map(s=>/(You (give|lose) .*\.|Nobody won .*)$/.exec(s.d||'')?.[1]).filter(Boolean).at(-1),mate=l.find(s=>/^Checkmate/.test(s.t)),want=l.find(s=>s.pass),again=l.find(s=>/has to move/.test(s.t)&&/gain time|two moves/.test(s.d||''));
 if(!f)return{p,t:why?.t||'Your move',d:why?.d||'',...red(why)};
 if(mate)return{p,t:p.length<3?'That allows checkmate':'You can\'t stop checkmate now',d:p.length<3?'':f.t.replace(/!$/,'')+'.',...red(mate)};
 if(tip==='mate')return{p,t:f.t,d:f.d,...red(f)};
 if(again)return{p:p.slice(0,2),t:f.t,d:again.d.startsWith('It goes')?'It has to go back: two moves for nothing.':'It has to move, and they gain time.',...red(f)};
 if(want)return{p:p.slice(0,2),t:want.d.replace(/^They want/,'Now they want').replace(/^That would attack your (.*) at once\./,'Next they attack your $1 at once').replace(/^That would attack your (\w+), and it can't get away\./,'Next they attack your $1').replace(/^That would be checkmate\.|^Then checkmate comes next\./,'Next they want checkmate').replace(/\.$/,''),d:/get away/.test(want.d)?'It won\'t have a safe square.':'',want:want.g[0],a:[],r:[]};
 if(sum)return{p,t:p.length>2||!f.d?sum.replace(/\.$/,'').replace(/^Nobody won a piece, but your/,'Your'):f.t,d:p.length>2?join(f.t+'.',f.d.replace(/And it's check\.|It gives check\./,'')):join(f.d.replace(/^It gives check\.$/,''),sum),...red(p.length>2?last:f)};
 if(why)return{p:p.slice(0,2),t:why.t==='What is wrong with it?'?'Why it isn\'t so good':why.t,d:why.d.replace(/,\./g,'.'),...red(why)};
 if(['win','hit','plan','missmate'].includes(tip))return{p:p.slice(0,2),t:'That lets a chance go',d:/is gone/.test(f.d)?f.d:'',...red(null)};
 return{p:p.slice(0,2),t:'Not bad, but there was better',d:'',a:[],r:[]}}
export async function quick(E,o){const S=await mistake(E,o),i=S.findIndex(s=>s.back),b=S[i],l=S.slice(i).filter(s=>s.m),won=S.slice(i).map(s=>/(You win .*\.)$/.exec(s.d||'')?.[1]).filter(Boolean).at(-1),mate=S.slice(i).some(s=>/^Checkmate/.test(s.t)),next=S.slice(i).find(s=>s.pass),c=play(new Chess(o.fen),b.m);
 const t=c.san.startsWith('O-O')?'Better: castle':c.captured?`Better: take the ${({p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen'})[c.captured]}`:`Better: this ${({p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'})[c.piece]} move`,d=mate?'It ends in checkmate.':join(won&&l.length>1?won:b.d.replace(/ into the game and watches .* in the centre/,' out, and it watches the centre').replace(/^(It attacks their \w+)\.$/,'$1, and they have to answer.'),next?.d.replace(/^That would/,'Next, you could').replace(/^You want/,'Next, you want'));
 return{long:S,quick:[trouble(S,S.tip),{back:1,p:l.map(s=>s.m),t,d,a:b.a||[],r:[]}]}}
// a puzzle: the solution once more, fast, with the one moment that matters and what it brings
const KEY=/^(Fork|Skewer|Pin|Two threats|Surprise check)/,WHY=/was guarding|opens (the|a) line|makes room|pinned|stops their|was attacking/;
// what the title says already is not said again
const once=S=>{for(const s of S)if(s.d.startsWith(s.t)){const r=s.d.slice(s.t.length);if(/^(,| and| for)/.test(r)){s.t=s.d.replace(/\.$/,'');s.d=''}else s.d=r.replace(/^[.!]? ?/,'')}return S};
export async function quickPuzzle(E,Q,o){const S=await film(Q,o),own=S.map((s,i)=>({s,i})).filter(({s})=>s.m&&!s.them),end=S.at(-1),last=own.at(-1),parts=[],N={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen'};
 const score=({s,i})=>(WHY.test(s.d)?4:0)+(KEY.test(s.t)?3:0)+(/give up|takes a/.test(s.t)?2:0)+(s.d?1:0)-i/20,mate=/^Checkmate/.test(last.s.t),pick=own.filter(x=>!(mate&&x===last)).sort((x,y)=>score(y)-score(x))[0];
 const upto=(a,b)=>S.slice(a,b+1).filter(s=>s.m).map(s=>s.m);let from=0;
 if(pick&&pick.s.d&&(pick!==last||mate)){const{s,i}=pick,g=S[i+1]?.g&&/^What if they don't/.test(S[i+1].t)?S[i+1]:null;parts.push({p:upto(0,i),t:s.t,d:join(s.d==='They can take back.'?'':s.d,g&&`If they don't take: ${g.d[5].toLowerCase()+g.d.slice(6)}`),...red(s)});from=i+1}
 const W=[...(end.won||'')],L=[...(end.lost||'')],w=W.filter(k=>{const i=L.indexOf(k);if(i<0)return true;L.splice(i,1)}),say=l=>l.map(k=>k==='q'?'the queen':'a '+N[k]).reduce((a,x,i,l)=>a+(i?i===l.length-1?' and ':', ':'')+x,''),z=last.s;
 const res=mate?z.d:[w.length?`You win ${say(w)}${L.length?` for ${say(L)}`:''}.`:'',end.more||''].filter(Boolean).join(' ');
 parts.push({p:upto(from,S.length-1),t:z.t,d:join(mate||pick!==last&&/^(You|And)/.test(z.d)===false&&!res?z.d:KEY.test(z.t)?z.d:'',res),...red(z)});
 if(!o.try)return{long:S,quick:once(parts)};
 const g=new Chess(o.fen);play(g,o.mv[0]);const T=await mistake(E,{fen:g.fen(),u:o.try,past:[]},true),q=trouble(T,T.tip);if(!q.d&&/chance|Not bad/.test(q.t))q.d=mate?'There was a checkmate here.':w.length?`You could win ${say(w)}.`:'';parts[0].back=1;return{long:[...T,...S],quick:once([q,...parts])}}
// seconds: 0.6 for each move, then time to read
export const quickTime=S=>S.reduce((a,s)=>a+(s.back?.5:0)+s.p.length*.6+.5+(s.t.length+s.d.length)*.032,0);
