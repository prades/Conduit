// the rubble in GRAVEL's way, pressed and held with a real pointer in the players' game
const {chromium}=require('playwright');const S=__dirname;(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1180,height:820},deviceScaleFactor:1,hasTouch:false});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('file:///home/user/Conduit/game.html?dev&hexfloor&engine=3d&battles=cards&instinct&uniform&tutorial=skip'); await p.waitForFunction(()=>typeof STARTUP!=='undefined'&&STARTUP.state==='done'&&typeof VIEW3D!=='undefined'&&(VIEW3D.state==='ready'||VIEW3D.state==='failed'),null,{timeout:120000});
const Z=+(process.env.Z||1);
const at=await p.evaluate((Z)=>{ gameState.running=true; if(typeof dialogueClear==='function') dialogueClear(); const R=_fp.F.rubble.find(q=>q.id==='rubble_ug_east'); player.x=player.targetX=player.visualX=R.work[0]-1; player.y=player.targetY=player.visualY=R.work[1]; player.fpPath=null;
  followers.forEach((f,i)=>{ f.x=f.targetX=R.work[0]-1.5; f.y=f.targetY=R.work[1]+(i?1:0); f.fpPath=null; f.role=i===0?'camper':'brawler'; f.element=i===0?'fire':'core'; }); if(followers[0]) followers[0]._abReadyAt=frame; if(Z!==1) view3dZoomTo(Z);
  const V=VIEW3D.view; V.dry(true); for(let i=0;i<60;i++) render(); V.dry(false); render();
  const s=V.screenNow(R.at[0],R.at[1],(typeof facilityHeightAt==='function'?0:0)), c=document.getElementById('gameCanvas')||canvas, r=c.getBoundingClientRect(); const lift=typeof _fpLiftAt==='function'?_fpLiftAt(R.at[0],R.at[1]):null;
  const t=_techScr(R.at[0],R.at[1]); return {scr3d:s, scr2d:[t.x,t.y+TILE_H-14], rect:[r.left,r.top,r.width,r.height], cw:[canvas.width,canvas.height], fol:followers.map(f=>f.element+':'+f.role).join(), ab:(techAbilityOf(followers[0])||{}).id, zoom:VIEW3D.zoom}; },Z);
console.log(JSON.stringify(at));
await p.screenshot({path:S+'/p0.png'});
// the heap on the page: the 2D point the game's own press test uses, as the page shows it
const px=at.rect[0]+at.scr2d[0]*at.rect[2]/at.cw[0], py=at.rect[1]+at.scr2d[1]*at.rect[3]/at.cw[1]; const tx=+(process.env.PX||px), ty=+(process.env.PY||py); console.log('press at', Math.round(tx), Math.round(ty));
await p.evaluate(()=>{ followers[0]._abReadyAt=frame; }); await p.mouse.move(tx,ty); await p.mouse.down(); await p.waitForTimeout(900); const mid=await p.evaluate(()=>JSON.stringify({mode:commandMode, pend:commandPendingTap, tech:!!commandTechTarget, sel:selectedRadialAction})); console.log('held', mid); await p.screenshot({path:S+'/p1.png'});
await p.mouse.move(tx,ty-40,{steps:4}); await p.mouse.move(tx,ty-90,{steps:6}); await p.waitForTimeout(200); const mid2=await p.evaluate(()=>JSON.stringify({mode:commandMode, tech:!!commandTechTarget, sel:selectedRadialAction})); console.log('dragged up', mid2); await p.screenshot({path:S+'/p2.png'}); await p.mouse.up(); await p.waitForTimeout(300);
const after=await p.evaluate(()=>{ const R=_fp.F.rubble.find(q=>q.id==='rubble_ug_east'); const said=floatingTexts.map(t=>t.text).slice(-4); let n=0; const V=VIEW3D.view; V.dry(true); for(let i=0;i<1500&&!techRubbleOpen(R);i++){ render(); n++; } V.dry(false); render(); const G=circuitRobots().find(q=>q.id==='gravel'); const path=facilityPath(player.x,player.y,G.x,G.y);
  return JSON.stringify({said, drilling:followers.some(f=>f._drill), frames:n, open:techRubbleOpen(R), state:facilityPropState(R.solid), way:!!path&&path.length, shown: V.props? V.props(R.solid):null}); }); console.log('after', after);
await p.waitForTimeout(400); await p.screenshot({path:S+'/p3.png'}); console.log('ERRS',errs.length,errs.slice(0,2).join(' | ')); await b.close();})();
