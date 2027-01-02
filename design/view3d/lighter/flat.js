// the 2D frame (a plain address off the web) still fetches the prop sheets up front
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1180,height:820}}); const reqs=[]; p.on('request',r=>{ const u=r.url(); if(/img\/props\//.test(u)) reqs.push(u.split('/').pop().split('?')[0]); });
await p.goto('file:///home/user/Conduit/game.html?dev&tutorial=skip'); await p.waitForFunction(()=>typeof STARTUP!=='undefined'&&STARTUP.state==='done',null,{timeout:120000}); await p.waitForTimeout(500);
console.log('2D frame: preloaded flag', await p.evaluate(()=>window.__propsPreloaded), '; links in the page', await p.evaluate(()=>document.head.querySelectorAll('link[rel=preload][as=image]').length), '; sheets fetched', new Set(reqs).size); await b.close();})();
