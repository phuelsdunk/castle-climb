// node sheet.cjs out.png [width] : the whole mockup as one picture, after trying every button. Needs Playwright
const {chromium}=require('playwright'),{serve}=require('../places-look/3d/sheet.cjs'),assert=require('assert');
(async()=>{const[out,w=1180]=process.argv.slice(2),s=await serve(),b=await chromium.launch(),p=await b.newPage({viewport:{width:+w,height:900},deviceScaleFactor:2}),bad=[];p.on('pageerror',e=>bad.push(e.message));p.on('response',r=>r.status()>399&&!/favicon/.test(r.url())&&bad.push(r.url()));
 await p.goto(`http://localhost:${s.address().port}/docs/pieces-look/index.html`);await p.waitForSelector('#three .bd');
 for(const[k,n]of[['wood','Mahogany'],['clear','Marble'],['soft','Walnut']]){await p.click(`[data-k=${k}]`);assert.equal(await p.textContent('#nm'),n)}
 for(let i=0;i<24;i++)await p.click('#next');assert.match(await p.textContent('#mv'),/Rd8#/);for(let i=0;i<10;i++)await p.click('#back');
 assert.equal(await p.evaluate(()=>new Set([...document.querySelectorAll('#three i')].map(e=>getComputedStyle(e).backgroundColor)).size),9,'a board without its colours');
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'wider than the screen');assert.deepEqual(bad,[]);
 await p.screenshot({path:out,fullPage:true});await b.close();s.close()})();
