// node new.cjs folder : the mockup as pictures: all.png, each set large, and phone.png in the size of a phone. Needs Playwright
const {chromium}=require('playwright'),{serve}=require('../places-look/3d/sheet.cjs'),assert=require('assert');
(async()=>{const o=process.argv[2],s=await serve(),b=await chromium.launch(),u=`http://localhost:${s.address().port}/docs/pieces-look/new.html`,bad=[];
 const open=async(w,d)=>{const p=await b.newPage({viewport:{width:w,height:900},deviceScaleFactor:d});p.on('pageerror',e=>bad.push(e.message));await p.goto(u);await p.waitForFunction('window.ready');return p};
 const p=await open(1240,2);assert(!/NaN|undefined/.test(await p.innerHTML('body')));await p.locator('#boards').screenshot({path:o+'/boards.png'});
 for(const k of['walnut','mahogany','marble'])await p.locator('#s-'+k).screenshot({path:`${o}/${k}.png`});
 const q=await open(390+0,1);await q.addStyleTag({content:'body{padding:0}'});await q.locator('#boards').screenshot({path:o+'/phone.png'});
 assert.deepEqual(bad,[]);await b.close();s.close()})();
