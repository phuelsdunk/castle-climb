// The land of the app from the plan: land/N.json and land/all.json of the repository, from land/N.json here, network.json and sea.js. terrain.mjs runs it at its end
// Every road says what opens it (order() in map.js): c: it lies behind that many further crossings, l: a round trip, e: it opens from both ends, s: a side road, 1 to a building, 2 to a tunnel or magic gate
import fs from 'fs';
import {LANDS,REGIONS,TRICKS,WORLD} from '../../land-data.js';
import {order} from '../../map.js';
import {SIZE,AT,LANES} from './land/sea.js';
const read=f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url))),write=(f,o)=>fs.writeFileSync(new URL('../../land/'+f+'.json',import.meta.url),JSON.stringify(o)),net=read('network.json'),D=read('../../tools/map/data/regions.json');
if(''+WORLD!==''+SIZE||LANDS.some((l,n)=>''+l.at!==''+AT[n]))throw Error(`Put into land-data.js: WORLD=${JSON.stringify(SIZE)}, at: ${JSON.stringify(AT)}`);
const kind=Object.fromEntries(net.places.map(p=>[p.id,p])),name=Object.fromEntries(net.places.map((p,i)=>[p.id,p.kind==='opening'?String(i):p.kind==='crossing'?'J'+i:p.id])),all={lands:[],lanes:[],doors:{}};
const even=(l,n)=>{const s=[0];for(let i=1;i<l.length;i++)s.push(s[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));let j=1;return Array.from({length:n},(_,k)=>{const t=s.at(-1)*k/(n-1);while(j<l.length-1&&s[j]<t)j++;const u=(t-s[j-1])/((s[j]-s[j-1])||1);return[0,1].map(z=>Math.round(l[j-1][z]+(l[j][z]-l[j-1][z])*u))})};
LANDS.forEach((L,n)=>{const w=read(`land/${n}.json`),rule=new Map(net.roads.map(r=>[name[r.a]+'>'+name[r.b],r])),level=i=>+i>=0||i in TRICKS;
 w.ways=w.ways.map(({a,b,pts})=>{const r=rule.get(a+'>'+b),q=r?.kind;return{a,b,...(r?.crossings&&{c:r.crossings}),...(q==='loop'&&{l:1}),...(!r||kind[r.b].kind==='game'?{s:1}:q==='passage'?{s:2}:q==='either'&&{e:1}),pts}});
 w.in=Object.fromEntries(Object.entries(w.in).filter(([i])=>level(i)));w.key=Object.fromEntries(Object.keys(w.in).map(i=>[i,D.key[i]??i]));
 // of the three buildings of a land the one that is reached first becomes Today's three, the next the repair shop, the last Rush
 const{home}=order(w),after=i=>{let k=0;for(let j=i;j in home;){j=w.ways[home[j]].a;if(+j>=0)k++}return k},to={};
 for(const r of new Set(Object.values(w.in)))[0,6,2].map(k=>'S'+r+k).sort((a,b)=>after(a)-after(b)).forEach((i,n)=>to[i]='S'+r+[0,6,2][n]);
 w.at=Object.fromEntries(Object.entries(w.at).map(([i,p])=>[to[i]??i,p]));for(const e of w.ways)e.b=to[e.b]??e.b;
 // the moves that lead from an opening to the next, for the arrows: only where no other opening lies between them
 const nb={};for(const e of w.ways){(nb[e.a]??=[]).push(e.b);(nb[e.b]??=[]).push(e.a)}
 w.links=Object.keys(w.in).flatMap(b=>{const[,a,words]=D.p[b]||[];if(!(a in w.in)||!words?.length)return[];const from={[a]:null},q=[String(a)];for(const i of q){if(i===b){const r=[];for(let j=b;j!==null;j=from[j])r.unshift(j);return[{a:String(a),b,w:words,r}]}if(i!==String(a)&&+i>=0)continue;for(const j of nb[i])if(!(j in from)){from[j]=i;q.push(j)}}return[]});
 for(const k of['steps','dry','falls','off','coast','grass','patches'])delete w[k];
 all.lands[n]={w:w.w,h:w.h,mid:w.lands.map(l=>[l[0],...l[2]]),hub:w.at[L.hub],in:Object.fromEntries(Object.entries(w.key).map(([i,k])=>[k,w.in[i]]))};delete w.lands;write(n,w)});
[[0,1],[0,2],[1,2]].forEach(([a,b],i)=>all.lanes.push({a,b,pts:even(LANES[i],61)}));
// tunnels and magic gates: where each comes out. n: its island, r: its land
for(const{mouths}of net.passages)mouths.forEach((m,i)=>all.doors[m]={to:mouths[1-i],n:LANDS.findIndex(l=>l.name===kind[m].island),r:REGIONS.findIndex(r=>r.name===kind[m].land)});
write('all',all);console.log('land/ is ready. Now: node tools/map/bake.cjs');
