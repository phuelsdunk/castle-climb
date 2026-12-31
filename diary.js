// The diary: every finished game (S.pg, the last 200, and all others from history.js) and every puzzle, day by day. A tap opens it in the explorer.
// S.pp: the puzzles since the diary exists, {i: id, t: time, w: wrong tries [[move number, move]]}. Older ones are only in S.seen, without a date: they come last, under Earlier.
import {Chess} from './chess.js';
import {esc,cap,play} from './explain.js';
import {playedTree} from './analysis.js';
import {SPEEDS,foe,nameRow,times} from './versus.js';
import {thumb} from './thumb.js';
export const dayOf=t=>new Date(t).toLocaleDateString('sv');
import {join} from './history.js';
const plural=(n,w)=>`${n.toLocaleString('en')} ${w}${n===1?'':'s'}`;
const fam=n=>n.split(': ')[0],kindOf=n=>(n.split(': ').slice(1).join(': ')).split(',')[0],band=v=>Math.floor(v/200)*200,range=b=>`${b}–${b+200}`;
const NONE=()=>({show:'all',res:'',opp:null,pz:null,op:''});
const count=(g,p)=>[g||!p?plural(g,'game'):'',p?plural(p,'puzzle'):''].filter(Boolean);
export function diary(x){const{$}=x;let F=NONE(),blocks=[],shown=0,y=0,look=null,old={pg:[],pp:[]},era; // F: the filters. opp, pz: the lowest Elo of a band of 200. op: an opening, or 'opening: variant'
 const games=()=>join(old.pg,x.S().pg,'id'),notes=()=>join(old.pp,x.S().pp,'i');
 function all(){const S=x.S(),BY=x.puzzles(),miss=new Set(S.miss),N=notes(),known=new Set(N.map(o=>o.i));
  return[...games().map(o=>({g:o,t:o.t,elo:o.elo,res:o.s===1?'good':o.s?'draw':'bad'})),...[...N,...Object.keys(S.seen).reverse().filter(i=>!known.has(i)).map(i=>({i,t:0}))].filter(o=>BY[o.i]).map(o=>({p:BY[o.i],w:o.w||[],t:o.t,elo:BY[o.i].r,res:miss.has(o.i)?'bad':'good'}))].sort((a,b)=>b.t-a.t)}
 // a filter that only fits games hides the puzzles, and the other way round
 function fits(o,f=F){const forG=f.opp!==null||f.op,forP=f.pz!==null;if(f.res&&o.res!==f.res)return false;
  if(o.g)return f.show!=='puzzles'&&!(forP&&!forG)&&(f.opp===null||band(o.elo)===f.opp)&&(!f.op||[fam(o.g.n),`${fam(o.g.n)}: ${kindOf(o.g.n)}`].includes(f.op));
  return f.show!=='games'&&!(forG&&!forP)&&(f.pz===null||band(o.elo)===f.pz)}
 const tally=l=>count(l.filter(o=>o.g).length,l.filter(o=>o.p).length);
 const name=d=>d===dayOf(Date.now())?'Today':d===dayOf(new Date().setDate(new Date().getDate()-1))?'Yesterday':new Date(d+'T12:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',...(d.slice(0,4)!==dayOf(Date.now()).slice(0,4)&&{year:'numeric'})});
 function game({g}){const c=new Chess();let m=null;for(const u of g.mv.split(' '))try{m=play(c,u)}catch{break}const p=SPEEDS[g.sp],k=g.s===1?'w':g.s?'e':'l',f=foe(g),how=p.t?`${p.n} ${p.l}`:p.d?cap(p.l):p.n;
  return`<div class="g"><button class="all" data-g="${g.id}" aria-label="${g.s===1?'You won':g.s?'A draw':'You lost'}${f?' against '+f.full:''}, look back at the game"></button>${thumb(c,m,g.side==='b',x.piece)}<span><b>${g.s===1?'You won':g.s?'A draw':'You lost'} <small class="${k}">${g.d<0?'−'+-g.d:'+'+g.d}</small></b><span class="soft two">${esc(g.n||g.why)}</span>${f?`<button class="who1" data-w="${g.id}">${nameRow(f,x,1)}</button><span class="soft">${g.elo} · ${how}</span>`:`<em>${how}, against ${g.elo}</em>`}</span><span class="c">›</span></div>`}
 function puzzle({p,res}){const c=new Chess(p.fen);let m=null;try{m=play(c,p.mv[0])}catch{}const t=x.theme(p),bad=res==='bad';
  return`<button data-p="${p.id}" aria-label="${t}, rated ${p.r}, ${bad?'missed':'solved'}">${thumb(c,m,c.turn()==='b',x.piece)}<b>${t}</b><small><i class="${bad?'no':'ok'}"></i>${p.r}</small></button>`}
 // boards are drawn a few at a time, while you scroll
 function grow(n=9){const l=blocks.slice(shown,shown+n);shown+=l.length;$('dl').insertAdjacentHTML('beforeend',l.map(f=>f()).join(''));$('dend').hidden=shown>=blocks.length}
 function list(from){if(from==='play'&&$('dl').firstChild){scrollTo(0,y);return}if(from==='badges')F=NONE();
  if(era!==x.S().era){era=x.S().era;old={pg:[],pp:[]}} // all progress was erased
  if(from)x.past().then(o=>{const n=old.pg.length+old.pp.length;old=o;if(o.pg.length+o.pp.length!==n&&x.view()==='diary'){list();if($('dflt').open)panel()}},()=>{}); // the save's part shows at once, older days follow below it
  const l=all(),v=l.filter(o=>fits(o)),days=new Map(),was=from?0:shown;for(const o of v){const d=o.t?dayOf(o.t):'';days.has(d)?days.get(d).push(o):days.set(d,[o])}
  blocks=[];for(const[d,q]of days){const g=q.filter(o=>o.g),p=q.filter(o=>o.p);blocks.push(()=>`<div class="dy"><h3>${d?name(d):'Earlier'}</h3><span>${tally(q).join(', ')}</span></div>`);for(const o of g)blocks.push(()=>game(o));for(let i=0;i<p.length;i+=3)blocks.push(()=>`<div class="pz">${p.slice(i,i+3).map(puzzle).join('')}</div>`)}
  const on=tags();$('dfn').textContent=on.length||'';$('df').classList.toggle('on',!!on.length);
  $('dtags').innerHTML=on.map(([k,t])=>`<button data-k="${k}" aria-label="Remove filter: ${esc(t)}">${esc(t)} <s>×</s></button>`).join('')+(on.length?`<p class="soft">${tally(v).join(' and ')}</p>`:'');
  shown=0;$('dl').innerHTML=v.length?'':`<p class="soft none">${!l.length?'Nothing here yet. Your games and puzzles appear here once you have played them.':F.show==='games'&&!l.some(o=>o.g)?'No games yet. Every game you finish from now on is kept here.':'Nothing matches these filters.'}</p>`;grow(Math.max(9,was));
  look??=new IntersectionObserver(e=>{if(e.some(e=>e.isIntersecting)&&x.view()==='diary'&&shown<blocks.length){grow();look.unobserve($('dend'));look.observe($('dend'))}},{rootMargin:'900px'});look.unobserve($('dend'));look.observe($('dend'))}
 const RES=()=>F.show==='games'?[['','Any'],['good','Won'],['bad','Lost'],['draw','Draw']]:F.show==='puzzles'?[['','Any'],['good','Solved'],['bad','Missed']]:[['','Any'],['good','Won or solved'],['bad','Lost or missed']];
 const tags=()=>[F.show!=='all'&&['show',F.show==='games'?'Games':'Puzzles'],F.res&&['res',RES().find(r=>r[0]===F.res)[1]],F.opp!==null&&['opp','Opponent '+range(F.opp)],F.pz!==null&&['pz','Puzzles '+range(F.pz)],F.op&&['op',F.op]].filter(Boolean);
 // ---- the panel
 function panel(){const l=all(),G=l.filter(o=>o.g),P=l.filter(o=>o.p),chips=(k,o,on)=>`<div class="chs">${o.map(([v,t])=>`<button data-f="${k}" data-v="${v}" aria-pressed="${on===v}">${t}</button>`).join('')}</div>`;
  const elo=(k,t,q)=>q.length?`<h3>${t}</h3>${chips(k,[['','Any'],...[...new Set(q.map(o=>band(o.elo)))].sort((a,b)=>a-b).map(b=>[String(b),range(b)])],F[k]===null?'':String(F[k]))}`:'';
  const by=(q,f)=>{const m=new Map();for(const o of q){const n=f(o.g.n);if(n)m.set(n,(m.get(n)||0)+1)}return[...m].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1))},at=F.op&&fam(F.op),line=(v,t,n,c)=>`<button data-f="op" data-v="${esc(v)}" class="${c}" aria-pressed="${F.op===v}"><span>${esc(t)}</span><em>${n}</em></button>`;
  const ops=by(G,fam).map(([n,c])=>line(n,n,c,'')+(n===at?by(G.filter(o=>fam(o.g.n)===n),kindOf).map(([k,c])=>line(`${n}: ${k}`,k,c,'sub')).join(''):'')).join(''),v=tally(l.filter(o=>fits(o)));
  $('dfl').innerHTML=`<h3>Show</h3>${chips('show',[['all','All'],['games','Games'],['puzzles','Puzzles']],F.show)}<h3>Result</h3>${chips('res',RES(),F.res)}${F.show!=='puzzles'?elo('opp','Opponent Elo',G):''}${F.show!=='games'?elo('pz','Puzzle Elo',P):''}${F.show!=='puzzles'&&ops?`<h3>Opening <small>games only</small></h3><div class="op">${ops}</div>`:''}`;
  $('dgo').textContent=l.some(o=>fits(o))?'Show '+v.join(' and '):'Nothing matches'}
 function set(k,v){F[k]=k==='opp'||k==='pz'?v===''?null:+v:k==='op'&&F.op===v?'':v;if(k==='show'){if(v==='puzzles'){F.opp=null;F.op=''}if(v==='games')F.pz=null;if(v!=='games'&&F.res==='draw')F.res=''}}
 $('df').onclick=()=>{panel();$('dflt').showModal(),$('dflt').focus();$('dflt').scrollTop=0};
 $('dflt').onclick=e=>{const b=e.target.closest('button');if(e.target===$('dflt')||b===$('dgo')||b?.matches('.x'))$('dflt').close();else if(b===$('dclr')){F=NONE();panel()}else if(b){const{f,v}=b.dataset;set(f,v);panel();[...$('dfl').querySelectorAll('button')].find(q=>q.dataset.f===f&&q.dataset.v===v)?.focus({preventScroll:true})}};
 $('dflt').onclose=()=>{scrollTo(0,0);list('filter')};
 $('dtags').onclick=e=>{const k=e.target.closest('button')?.dataset.k;if(k){set(k,k==='show'?'all':k==='op'?F.op:'');list('filter')}};
 $('dl').onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return;y=scrollY;
  if(d.w)x.page(games().find(g=>g.id===+d.w));
  else if(d.g){const g=games().find(g=>g.id===+d.g),main=g?.mv.split(' ');if(g)x.analyse({main,at:0,me:g.side,hunt:true,next:foe(g)&&x.again(g),times:times(g),tree:playedTree(main,g.side)})}
  else if(d.p){const o=notes().find(o=>o.i===d.p);x.puzzle(x.puzzles()[d.p],(o?.w||[]).map(([i,u])=>({i,u})))}};
 const today=()=>{const S=x.S(),d=dayOf(Date.now()),n=l=>l.filter(o=>dayOf(o.t)===d).length,g=n(S.pg.slice(-60)),p=n(S.pp.slice(-300));return g||p?'Today: '+[g&&plural(g,'game'),p&&plural(p,'puzzle')].filter(Boolean).join(', '):'All your games and puzzles'};
 return{list,today}}
