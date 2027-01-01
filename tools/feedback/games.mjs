// The real games behind the moments: node tools/feedback/games.mjs [month], from the open database of Lichess (CC0). Without names.
// Only the first few MB of a month are read. games.json: [speed, moves, 'w' 'b' or 'd': who won, 'mate' 'time' 'quit' or 'draw', seconds left for White and Black]
import fs from 'node:fs';
import {execSync} from 'node:child_process';
import {Chess} from '../../chess.js';
const month=process.argv[2]||'2024-01',MOST={mate:330,time:170,quit:130,draw:120},n={mate:0,time:0,quit:0,draw:0},out=[];
const pgn=execSync(`curl -s -r 0-24000000 https://database.lichess.org/standard/lichess_db_standard_rated_${month}.pgn.zst | zstd -dc 2>/dev/null || true`,{maxBuffer:2**30,shell:'/bin/bash'}).toString();
for(const g of pgn.split('\n\n[Event ')){
 const h=k=>new RegExp(`\\[${k} "([^"]*)"`).exec(g)?.[1],[t,inc]=(h('TimeControl')||'').split('+').map(Number),elo=[+h('WhiteElo'),+h('BlackElo')],res={'1-0':'w','0-1':'b','1/2-1/2':'d'}[h('Result')];
 if(!t||!res||elo.some(e=>!(e>=800&&e<=2100))||!/%clk/.test(g))continue;
 const text=g.slice(g.lastIndexOf(']\n')+2),clocks=[...text.matchAll(/%clk (\d+):(\d+):(\d+)/g)].map(m=>m[1]*3600+m[2]*60+ +m[3]),san=text.replace(/\{[^}]*\}/g,'').replace(/\d+\.+/g,'').split(/\s+/).filter(s=>/^[a-hKQRBNO]/.test(s));
 if(san.length<8)continue;
 const how=h('Termination')==='Time forfeit'?res==='d'?'draw':'time':san.at(-1).endsWith('#')?'mate':res==='d'?'draw':'quit';if(n[how]>=MOST[how])continue;
 const c=new Chess(),mv=[];try{for(const s of san){const m=c.move(s);mv.push(m.from+m.to+(m.promotion||''))}}catch{continue}
 if(how==='draw'&&(!c.isDraw()||h('Termination')==='Time forfeit'))continue; // a draw by agreement can't happen in the app
 const total=t+40*inc,l=[clocks.at(-2),clocks.at(-1)];if(san.length%2)l.reverse(); // White, Black
 n[how]++;out.push([total<180?'bullet':total<600?'blitz':'rapid',mv.join(' '),res,how,...l]);if(Object.keys(n).every(k=>n[k]>=MOST[k]))break}
fs.writeFileSync(new URL('games.json',import.meta.url),'[\n'+out.map(g=>JSON.stringify(g)).join(',\n')+'\n]\n');console.log(n);
