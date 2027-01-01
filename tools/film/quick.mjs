// the quick film: a few seconds, one or two lines each time. Made from the long one (mistake.mjs, film.mjs), which stays for "Look deeper".
// Parts: {p: [moves played fast, one after the other], back: 1 = first back to the position, t: title, d: text, a: arrows, r: rings, want: a move they threaten, as an arrow}
import {Chess} from '../../chess.js';import {mistake} from './mistake.mjs';import {film} from './film.mjs';import {play,targets,safeMoves,atHome,material,VAL,NAME} from './ex.mjs';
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
// sentences that a grader found too thin or beside the point: another reason is tried first
const THIN=/^(Now they want|You could have taken first|Two of their pawns|Their \w+ takes|Better|There was something|It was time to (put|attack)|(Two|Three|Four) of your|Your \w+ reaches)|was safe where/;
// reasons read from the board: true by looking, and checked against the better move. a: Stockfish's line for it, r: their answer
function seen({fen,u,past=[]},a,r,say){const was=new Chess(fen),me=was.turn(),opp=me==='w'?'b':'w',mid=new Chess(fen),m=play(mid,u),good=new Chess(fen),b=play(good,a.u),N=t=>NAME[t],nr=+fen.split(' ')[5];if(!r?.pv?.[0]||r.mate||a.mate>0)return null;
 const end=new Chess(mid.fen()),f=play(end,r.pv[0]),thin=THIN.test(say),gain=b.captured?VAL[b.captured]:0,free=gain&&!good.attackers(b.to,opp).length,pay=a.cp/100>=material(was,me)+gain-1; // pay: the gain lasts, by Stockfish's word
 const g=new Chess();let back=null;try{for(const x of past)back=play(g,x)}catch{back=null}
 if(gain&&back?.captured&&back.to===b.to&&!(m.captured&&m.to===b.to)&&(gain>2||thin))return`You didn't take back their ${N(b.captured)}.`;
 if(free&&pay&&!(m.captured&&VAL[m.captured]>=gain)&&(gain>2||thin))return`Nothing guards their ${N(b.captured)}. You could take it.`;
 if(gain-VAL[b.piece]>1&&pay&&!(VAL[m.captured]>=gain))return`You could take their ${N(b.captured)} with your ${N(b.piece)}.`;
 if(!thin)return null;
 const again=new Chess(good.fen());let same=null;try{same=play(again,r.pv[0])}catch{}
 const cheap=(x,t,p)=>x.attackers(t.square,me).length===0||VAL[p]<VAL[t.type],hit=!f.captured&&!mid.inCheck()?targets(end,f.to,me).filter(t=>t.type!=='p'&&t.type!=='k'&&cheap(end,t,f.piece)).sort((x,y)=>VAL[y.type]-VAL[x.type])[0]:null;
 if(hit&&!(same&&targets(again,f.to,me).some(t=>t.type===hit.type&&cheap(again,t,f.piece))))return safeMoves(end,hit.square)?`Their ${N(f.piece)} chases your ${N(hit.type)}, and they gain time.`:`Their ${N(f.piece)} attacks your ${N(hit.type)}, and it can't get away.`;
 if(f.captured&&!end.moves({verbose:true}).some(x=>x.to===f.to)&&f.to!==m.to&&!(same&&same.captured))return`They take your ${N(f.captured)}, and you can't take back.`;
 if(nr<=12&&m.captured&&f.captured&&f.to===m.to&&f.piece==='q'&&!end.attackers(f.to,me).length)return'The trade brings their queen into the game.';
 const out=x=>atHome(x,me),d=out(mid)<out(was),home=me==='w'?'1':'8',centre=x=>x.piece==='p'&&/[de][45]/.test(x.to),fresh=b.from[1]===home&&'nb'.includes(b.piece);
 if(m.piece==='p'&&b.piece==='b'&&!new Chess(mid.fen().replace(/ [wb] .*/,` ${me} - - 0 1`)).moves({verbose:true}).some(x=>x.from===b.from&&x.to===b.to))return'This pawn shuts in your bishop.';
 if(nr<=12&&!m.captured&&!f.captured){
  if(m.piece==='q'&&b.piece!=='q'&&nr<=8)return'Your queen comes out too early.';
  if('nb'.includes(m.piece)&&m.from[1]!==home&&(fresh||b.san.startsWith('O-O')||b.piece==='p')&&!was.attackers(m.from,opp).length)return`Your ${N(m.piece)} moves again, and ${out(mid)>1?'your other pieces wait':'another piece waits'} at home.`;
  const two=[f,(()=>{try{const x=new Chess(end.fen());play(x,r.pv[1]);return play(x,r.pv[2])}catch{}})()].find(x=>x&&centre(x));if(two&&!centre(m)&&centre(b))return'You let their pawns take the centre first.'}
 if(nr<=12&&m.piece==='b'&&m.captured==='n'&&f.to===m.to&&!b.captured&&!d)return'You trade your bishop for a knight without need.';
 if(/^Better: bring/.test(say)&&d||/was safe where|reaches more/.test(say))return'There was something better.';
 return null}
export async function quick(E,o){const S=await mistake(E,o),i=S.findIndex(s=>s.back),b=S[i],l=S.slice(i).filter(s=>s.m),won=S.slice(i).map(s=>/(You win .*\.)$/.exec(s.d||'')?.[1]).filter(Boolean).at(-1),mate=S.slice(i).some(s=>/^Checkmate/.test(s.t)),next=S.slice(i).find(s=>s.pass),c=play(new Chess(o.fen),b.m);
 const t=c.san.startsWith('O-O')?'Better: castle':c.captured?`Better: take the ${({p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen'})[c.captured]}`:`Better: this ${({p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'})[c.piece]} move`,d=mate?'It ends in checkmate.':join(won&&l.length>1?won:b.d.replace(/ into the game and watches .* in the centre/,' out, and it watches the centre').replace(/^(It attacks their \w+)\.$/,'$1, and they have to answer.'),next?.d.replace(/^That would/,'Next, you could').replace(/^You want/,'Next, you want'));
 const q=[trouble(S,S.tip),{back:1,p:l.map(s=>s.m),t,d,a:b.a||[],r:[]}],say=sayBad(...q);q[0].say=S.best&&seen(o,S.best,S.answer,say)||say;return{long:S,quick:q}}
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
// a loop (the player's wish): the mistake with their answer, then the same board again with the good move. A solved puzzle loops its solution
// And one short sentence that stays from the start to the end: nobody can read and watch at the same time.
// {start, say, steps: [{k: 'bad' or 'good', each from the start again, p: moves, a, r, w: a move they threaten}]}
const first=d=>/^[^.!?]*[.!?]/.exec(d||'')?.[0]||d||'',dot=t=>/[.!?]$/.test(t)?t:t+'.',EMPTY=/^(Why it isn't|What the pawn|Count the|That lets a chance|Not bad)/;
// the one sentence after a mistake: why, or else what it costs, or else what the better move does. It names the piece, because nothing stands above it
const REASON=/in danger|nothing guards|can take back|twice|times,|has to|safe square|standing in the way|was guarding|worth more|best square|can do less|taken first|^Your \w+ and \w+\.$/;
export function sayBad(bad,good){const L=`${dot(bad.t)} ${bad.d||''}`.match(/[^.!?]+[.!?]/g).map(x=>x.trim()),X=/(?:takes|attacks) your (\w+)/.exec(L.join(' '))?.[1],who=/Their \w+/.exec(L.join(' '))?.[0],P=/this (\w+) move/.exec(good.t)?.[1],take=/take the (\w+)/.exec(good.t)?.[1],g=first(good.d),d=(L.find(x=>REASON.test(x)&&!/is now in danger|your \w+ is in danger/.test(x))||first(bad.d)).replace(/^Your (\w+) and (\w+)\.$/,`${who} attacks your $1 and $2 at once.`).replace(/was guarding it/,`was guarding your ${X}`).replace(/^It was in danger, and nothing guards it/,`Nothing guards your ${X}`).replace(/^It was already in danger/,`Your ${X} was already in danger`).replace(/^Nothing of yours can take back/,`They take your ${X}, and you can't take back`).replace(/^They attack it/,`They attack your ${X}`).replace(/^Two of their pawns stand side by side there/,'Two of their pawns hold the centre side by side').replace(/^It has no/,`Your ${X} has no`).replace(/^Your pawn was guarding your pawn/,'Your pawn was guarding the other one').replace(/^It has to/,`Your ${X} has to`).replace(/^It won't/,`Your ${X} won't`).replace(/^It takes the best square of your knight.*/,'This pawn takes the best square of your knight.').replace(/^(Your \w+ can do less from) (\w+).*/,'$1 there.').replace(/less from there/,'less there');
 const win=/[Yy]ou win (.*?)\.?$/.exec(good.d||'')?.[1],better=win?`You could win ${win}.`:take?/^(It takes the piece|Your)/.test(g)?g.replace(/^(Your \w+) keeps guarding your (\w+).*/,'$1 was guarding that $2.').replace(/^(Your \w+) stays where it is safe.*/,'$1 was safe where it stood.').replace(/^It takes the piece that/,`Better: take the ${take} that`):`Better: take the ${take}.`:!g?'There was something better.':/^Your/.test(g)||!P?g.replace(/^(Your \w+) keeps guarding your (\w+).*/,'$1 was guarding that $2.').replace(/^(Your \w+) stays where it is safe.*/,'$1 was safe where it stood.'):g.replace(/^It gives check/,`Better: the ${P} can give check`).replace(/^It /,`Better: the ${P} `).replace(/, and they have to answer/,'').replace(/^Better: the (\w+) brings your \1 (\w+( the game)?).*/,'Better: bring your $1 $2.').replace(/^(Better: the .*?) and (brings|keeps|clears) .*/,'$1.').replace(', and it watches the centre','');
 if(/checkmate/i.test(bad.t))return dot(bad.t);if(EMPTY.test(bad.t))return d&&!/is gone/.test(d)&&!/^(Their|It gives check|And)/.test(d)?d:better;
 return d&&!/undefined/.test(d)&&(/ at once\.$/.test(d)||!/^(Their|It gives check|And|You (lose|give))/.test(d))?d:/^Their \w+ (attacks your \w+|gives check)\.$/.test(L[1])&&/^You (lose|give)/.test(L[0])&&(L[1]+L[0]).length<64?L[1].replace('.',', and y')+L[0].slice(1):dot(bad.t)}
// and after a puzzle: the trick, or else what it brings
export function sayGood(l){const k=l[0],z=l.at(-1),win=[z.t,z.d].map(x=>/You win [^.]*/.exec(x||'')?.[0]).find(Boolean),trick=/^(Fork|Skewer|Pin|Two threats|Surprise check)/.exec(k.t)?.[0],who=/^Your \w+/.exec(k.t)?.[0]||(k.p.length<2?'Your first move':'This move'),d=first(k.d).replace(/^It (?!')/,who+' ');if(trick)return`${trick}! ${d}`;if(WHY.test(k.d))return d;
 return/^Checkmate/.test(z.t)?l.length>1&&/stuck|pinned/.test(z.d)?first(z.d):l.length>1?'Every move forces the king into checkmate.':'Checkmate! '+first(z.d):win?win.length>55?'You win more than you give.':dot(win):d||dot(z.t)}
const ar=(u,k)=>[u.slice(0,2),u.slice(2,4),k];
export function timeline(o,q){const g=new Chess(o.fen);if(o.mv)play(g,o.mv[0]);const rest=({want,p,a,r})=>({p,a,r,w:want?[ar(want,'r')]:[]});
 if(o.mv){const s=q.map(rest);if(!o.try)return{start:g.fen(),say:sayGood(q),steps:s};const[t,...l]=s;return{start:g.fen(),say:sayGood(q.slice(1)),steps:[{k:'bad',...t,p:t.p.slice(0,2),a:[],r:[]},{k:'good',p:l.flatMap(x=>x.p),a:l.at(-1).a,r:l.at(-1).r,w:[]}]}}
 const[bad,good]=q,x=rest(bad);return{start:g.fen(),say:bad.say||sayBad(bad,good),steps:[{k:'bad',...x},{k:'good',p:good.p,a:good.a,r:[],w:[]}]}}
// seconds: 0.6 for each move, then time to read
export const quickTime=S=>S.reduce((a,s)=>a+(s.back?.5:0)+s.p.length*.6+.5+(s.t.length+s.d.length)*.032,0);
