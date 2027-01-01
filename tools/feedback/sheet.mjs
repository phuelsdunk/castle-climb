// The sheet for the grader and the count: node tools/feedback/sheet.mjs make <sheet.md> <key.json> <moments.json> [more.json]
// It mixes the moments of all files and doesn't say which file one comes from; key.json does.
// node tools/feedback/sheet.mjs count <key.json> <grades.json>, with grades as {"1":["good","why"], ...}
import fs from 'node:fs';
const [what,...a]=process.argv.slice(2),read=f=>JSON.parse(fs.readFileSync(f));
if(what==='make'){const[sheet,key,...files]=a,l=files.flatMap(f=>read(f).map(m=>({...m,file:f.split('/').pop()})));let h=files.join().length*7919+l.length;const r=()=>(h=Math.imul(h^h>>>15,0x2c1b3c6d)+0x9e3779b9|0,(h>>>0)/2**32);
 for(let i=l.length;i-->1;){const j=r()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}
 fs.writeFileSync(key,JSON.stringify(Object.fromEntries(l.map((m,i)=>[i+1,[m.file,m.id,m.kind]])))+'\n');
 fs.writeFileSync(sheet,l.map((m,i)=>{const s=m.screen,on=[s.banner&&`Banner: ${s.banner}`,s.title&&`Title: ${s.title}`,s.text&&`Text: ${s.text}`,s.popup&&`Pop-up: ${s.popup}`,...s.toasts.map(t=>`Short note at the top: ${t}`)].filter(Boolean);
  return`## ${i+1}\n\nFacts\n${m.facts.map(f=>'- '+f).join('\n')}\n\nOn screen\n${(on.length?on:['(nothing is said)']).map(f=>'- '+f).join('\n')}${s.buttons.length?`\n- Buttons: ${s.buttons.join(' | ')}`:''}\n`}).join('\n'))}
else{const[k,g]=a.map(read),n={};for(const i in k){const[f,,kind]=k[i],v=g[i]?.[0];if(!['good','unclear','wrong'].includes(v))throw Error('No grade for '+i);for(const t of['all '+f,f+' '+kind]){n[t]??={good:0,unclear:0,wrong:0};n[t][v]++}}
 for(const t of Object.keys(n).sort()){const v=n[t],s=v.good+v.unclear+v.wrong;console.log(t.padEnd(34),`good ${v.good} unclear ${v.unclear} wrong ${v.wrong}  (${Math.round(100*v.good/s)}% good)`)}}
