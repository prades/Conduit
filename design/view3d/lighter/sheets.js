// which prop sheets the 3D game asks for by itself, walking about (with the up-front loading off)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1180,height:820},deviceScaleFactor:1}); const reqs=[]; p.on('request',r=>{ const u=r.url(); if(/img\/props\//.test(u)) reqs.push(u.split('/').pop().split('?')[0]); });
await p.goto('file:///home/user/Conduit/game.html?dev&hexfloor&engine=3d&battles=cards&instinct&uniform&tutorial=skip'); await p.waitForFunction(()=>typeof STARTUP!=='undefined'&&STARTUP.state==='done'&&typeof VIEW3D!=='undefined'&&(VIEW3D.state==='ready'||VIEW3D.state==='failed'),null,{timeout:180000});
console.log('at the start:', JSON.stringify(reqs), '| preloaded flag:', await p.evaluate(()=>window.__propsPreloaded));
const rooms=await p.evaluate(()=>_fp.F.rooms.filter(r=>r&&r.bb).map(r=>r.id));
for(const id of rooms){ await p.evaluate((id)=>{ const r=_fp.F.rooms.find(q=>q.id===id), cx=(r.bb[0]+r.bb[2])/2, cy=(r.bb[1]+r.bb[3])/2; let at=null; for(let d=0;d<10&&!at;d+=0.5) for(let a=0;a<6.28;a+=0.5){ const q=[cx+Math.cos(a)*d,cy+Math.sin(a)*d]; if(facilityStandOk(q[0],q[1])){ at=q; break; } } if(!at) return; gameState.running=true; player.x=player.targetX=player.visualX=at[0]; player.y=player.targetY=player.visualY=at[1]; player.fpPath=null; const V=VIEW3D.view; V.dry(true); for(let i=0;i<4;i++) render(); V.dry(false); render(); }, id); }
await p.waitForTimeout(800); console.log('after every room ('+rooms.length+'):', JSON.stringify([...new Set(reqs)]));
await p.evaluate(()=>{ try{ if(typeof invPanelToggle==='function') invPanelToggle(); else if(typeof invOpen==='function') invOpen(); }catch(e){} for(let i=0;i<4;i++) render(); }); await p.waitForTimeout(500); console.log('after the pack opened:', JSON.stringify([...new Set(reqs)]));
await b.close();})();
