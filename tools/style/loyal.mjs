// do invented people keep to their openings like the real players? loyal.mjs APP DIR (games.json): real, style and average side by side. Used to set loyal and odd in human-style.js
import fs from 'fs';const R=process.argv[2]+'/',{person}=await import(R+'human-style.js'),H=await import(R+'human.js'),D=await import(R+'human-book.js'),{Chess}=await import(R+'chess.js');
const T=H.table(D.HABITS),G=JSON.parse(fs.readFileSync(process.argv[3]+'/games.json'));
const draw=h=>{const l=Object.entries(h);let r=Math.random()*l.reduce((a,[,c])=>a+c,0);for(const[u,c]of l)if((r-=c)<=0)return u;return l[0]?.[0]};
const sim=l=>{const c={};l.forEach(x=>c[x]=(c[x]||0)+1);const n=l.length;return Object.values(c).reduce((a,v)=>a+v*(v-1),0)/(n*(n-1))};
const res={};const memo=new Map();const hb=(c,k,e)=>{const q=k+e;if(!memo.has(q))memo.set(q,H.habits(T,c,e));return memo.get(q)};
for(const[p,g]of Object.entries(G)){const e=g.reduce((a,x)=>a+x[1],0)/g.length,b=e<1100?0:e<1500?1:e<1900?2:e<2300?3:4,er=Math.round(e/50)*50,me=person(Math.random()*2**32>>>0,e);
 const wh=g.filter(x=>x[0]===0).slice(0,40);if(wh.length<15)continue;const real=wh.map(x=>x[3].split(' '));
 const play=w=>wh.map(()=>{const c=new Chess(),l=[];for(let i=0;i<6;i++){const k=c.fen(),h=hb(c,k,er);if(!Object.keys(h).length)break;const u=draw(i%2===0&&w?w.taste(h,i):h);const m=c.move({from:u.slice(0,2),to:u.slice(2,4)});l.push(m.san)}return l});
 const own=l=>[sim(l.map(m=>m[0])),sim(l.map(m=>[m[0],m[2],m[4]].join()))],e4=l=>{const s=l.filter(m=>m[0]==='e4').length/l.length;return[s,s>.9||s<.1?1:0]};
 const bl=g.filter(x=>x[0]===1&&x[3].startsWith('e4')).slice(0,30).map(x=>x[3].split(' ')[1]);const c1=new Chess();c1.move('e4');const hb1=hb(c1,c1.fen(),er),rep=w=>bl.map(()=>draw(w?w.taste(hb1,1):hb1));if(bl.length>=10){const f=(l,m)=>{const s=l.filter(x=>x===m).length/l.length;return s>.9||s<.1?1:0};(res.k||=[]).push([sim(bl),sim(rep(me)),f(bl,'c5'),f(rep(me),'c7c5')])}
 const r=[real,play(me),play(null)].flatMap(l=>[...own(l),...e4(l)]);(res[b]||=[]).push(r)}
{const k=res.k;delete res.k;console.log('Black against e4: same reply, nearly always or never c5: real, style, real, style',[0,1,2,3].map(i=>(k.reduce((a,r)=>a+r[i],0)/k.length).toFixed(2)).join(' '))}
for(const b in res)console.log(['<1100','-1500','-1900','-2300','2300+'][b],res[b].length,['real','style','average'].map((n,i)=>n+' '+[0,1,2,3].map(j=>(res[b].reduce((a,r)=>a+r[i*4+j],0)/res[b].length).toFixed(2)).join(' ')).join(' | '));console.log('columns: same first move, same first three, share e4, nearly always or never e4')
