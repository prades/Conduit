// the update notice in a real browser: the game asks for dist/build.json, a newer name brings the plate, a tap saves and loads the page again
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1180,height:820},deviceScaleFactor:2}); let served='2027-01-09z', asks=0, pageLoads=0;
await p.route('**/dist/build.json*', r=>{ asks++; r.fulfill({status:200, contentType:'application/json', body:JSON.stringify({build:served})+'\n'}); });
p.on('framenavigated', f=>{ if(f===p.mainFrame()) pageLoads++; });
const ready=()=>p.waitForFunction(()=>typeof STARTUP!=='undefined'&&STARTUP.state==='done'&&typeof VIEW3D!=='undefined'&&(VIEW3D.state==='ready'||VIEW3D.state==='failed'),null,{timeout:180000});
await p.goto('http://127.0.0.1:8732/game.html?dev&hexfloor&engine=3d&battles=cards&instinct&uniform&tutorial=skip'); await ready();
const st=()=>p.evaluate(()=>{ const e=document.getElementById('updateNote'); return { on: updateCheckOn(), found:_upd.found, el: !!e, shown: !!e && getComputedStyle(e).display!=='none', text: e?e.innerText.replace(/\n/g,' / '):null, box: e?(r=>[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)])(e.getBoundingClientRect()):null }; });
console.log('off the web (http):', JSON.stringify(await st()), 'asks', asks);
await p.evaluate(()=>{ gameState.running=true; for(let i=0;i<20;i++) render(); }); const found=await p.evaluate(()=>updateCheckNow()); console.log('asked by hand:', found, 'asks', asks, JSON.stringify(await st()));
await p.evaluate(()=>{ for(let i=0;i<3;i++) render(); }); await p.waitForTimeout(400); await p.screenshot({path:__dirname+'/update-note.png'});
// the title screen too
const t=await b.newPage({viewport:{width:1180,height:820},deviceScaleFactor:1}); await t.route('**/dist/build.json*', r=>r.fulfill({status:200, contentType:'application/json', body:'{"build":"2027-01-09z"}'})); await t.goto('http://127.0.0.1:8732/game.html?dev&hexfloor&engine=3d&battles=cards&instinct&uniform'); await t.waitForFunction(()=>typeof STARTUP!=='undefined'&&STARTUP.state==='done',null,{timeout:180000}).catch(()=>{}); await t.waitForTimeout(1500); await t.evaluate(()=>updateCheckNow()); await t.waitForTimeout(500); await t.screenshot({path:__dirname+'/update-title.png'}); await t.close();
// in a battle: hidden
const inB=await p.evaluate(()=>{ const was=cardBattleActive; window.cardBattleActive=()=>true; cardBattleActive=()=>true; updateShow(); const e=document.getElementById('updateNote'), h=getComputedStyle(e).display; cardBattleActive=was; updateShow(); return [h, getComputedStyle(e).display]; }); console.log('in a battle / after:', JSON.stringify(inB));
// the same build: nothing
served=await p.evaluate(()=>BUILD_VERSION); console.log('the same build read:', await p.evaluate(()=>updateCheckNow()), JSON.stringify(await st()));
served='2027-01-09z'; await p.evaluate(()=>updateCheckNow()); const before=pageLoads; const saved0=await p.evaluate(()=>localStorage.getItem(FS.key)?localStorage.getItem(FS.key).length:0);
await p.click('#updateNote'); await p.waitForTimeout(300); await ready(); await p.waitForTimeout(500);
console.log('after the tap: page loaded again', pageLoads-before, 'time(s); tried', await p.evaluate(()=>sessionStorage.getItem(UPDATE_CHECK.triedKey)), '; save kept', await p.evaluate(()=>localStorage.getItem(FS.key)?localStorage.getItem(FS.key).length:0), '(was', saved0+')');
console.log('the same name read again after the tap (no circle):', await p.evaluate(()=>updateCheckNow()), JSON.stringify(await st()));
served='2027-01-10a'; console.log('a later build still shows:', await p.evaluate(()=>updateCheckNow()), JSON.stringify(await st()));
await b.close();})();
