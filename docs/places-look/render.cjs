// node render.cjs <colour|sketch> <out.png> <cols> <scale> [keys or land] : one sheet
const {chromium}=require('playwright'),fs=require('fs'),D=__dirname+'/';
const places=JSON.parse(fs.readFileSync(D+'places.json')),spec={};
for(const l of fs.readFileSync(D+'places.txt','utf8').split('\n')){const i=l.indexOf('|');if(i>0)spec[l.slice(0,i).trim()]=l.slice(i+1)}
for(const p of places)spec[p.key]??=spec[p.name];
{const miss=places.filter(p=>!spec[p.key]),used=places.length;if(miss.length)throw Error('no drawing: '+miss.map(p=>p.name));const s=places.map(p=>spec[p.key]);if(new Set(s).size<used)throw Error('two places look the same')}
module.exports={places,spec,async sheet(page,list,mode,cols){
 const src=['kit.js','parts.js','things.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n');
 const rows=Math.ceil(list.length/cols);
 await page.setViewportSize({width:cols*300,height:rows*270});
 await page.setContent(`<body style="margin:0;background:${mode==='sketch'?'#f6f0e0':'#ecdcb6'}"><svg id=s width=${cols*300} height=${rows*270}><defs><filter id="w" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="1" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3.4" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="w2" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="1" seed="19"/><feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="G" yChannelSelector="R"/></filter></defs></svg><script>${src}
 window.go=(l,mode,cols)=>{const e=[];document.getElementById('s').insertAdjacentHTML('beforeend',l.map(([k,s],i)=>{let d='';try{d=draw(k,s,mode)}catch(x){e.push(String(x))}
  const t='<g transform="translate('+i%cols*300+' '+(i/cols|0)*270+') translate(10 9) scale(.935)">';return t+(mode==='sketch'?'<g filter="url(#w)">'+d+'</g><g filter="url(#w2)" opacity=".34" style="mix-blend-mode:multiply">'+d+'</g>':'<g filter="url(#w)">'+d+'</g>')+'</g>'}).join(''));return e}</script>`);
 const e=await page.evaluate(([l,m,c])=>go(l,m,c),[list.map(p=>[p.key,spec[p.key]||'']),mode,cols]);if(e.length)console.log(e.join('\n'));}};
if(require.main===module)(async()=>{const [,,mode,out,cols,sc,...w]=process.argv,b=await chromium.launch(),p=await b.newPage({deviceScaleFactor:+sc});p.on('pageerror',e=>console.log('ERR',e.message));
 const list=places.filter(q=>w.includes(q.key)||w.includes(q.land)||w.includes(q.land+':'+q.kind));await module.exports.sheet(p,list,mode,+cols);await p.screenshot({path:out});console.log(list.length,list.map(q=>q.name).join(', '));await b.close()})();
