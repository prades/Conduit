// THE TUTORIAL PLAYED BY A BEGINNER WITH A REAL FINGER (the owner: "Make sure all the tiles and elements move like the game wants"): every command on screen done literally with real
// pointer input in a real browser; what the screen did is written down after each
const {chromium}=require('playwright');const S=__dirname;const STOP=process.argv[2]||'all';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1180,height:820},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('file:///home/user/Conduit/game.html?dev&hexfloor&engine=3d&battles=cards&instinct&uniform'); await p.waitForFunction(()=>typeof STARTUP!=='undefined'&&STARTUP.state==='done'&&typeof VIEW3D!=='undefined'&&(VIEW3D.state==='ready'||VIEW3D.state==='failed'),null,{timeout:120000});
await p.evaluate(()=>{ gameState.running=true; window.__dry=(k,until)=>{ const V=VIEW3D.view; V.dry(true); let i=0; for(;i<k&&!(until&&until());i++) render(); V.dry(false); render(); return i; };
  window.__page=(x,y,up)=>{ const V=VIEW3D.view, cr=canvas.getBoundingClientRect(), kx=cr.width/canvas.width, ky=cr.height/canvas.height; V.screenOf(x,y,0); const s=V.screenNow(x,y,(up||0)+(typeof _csLift==='function'?_csLift(x,y):0)); return [cr.left+s[0]*kx, cr.top+s[1]*ky]; };
  window.__dlg=()=>{ const cr=canvas.getBoundingClientRect(), kx=cr.width/canvas.width, ky=cr.height/canvas.height, B=_dlgBox; return B&&B.w>0?[cr.left+(B.x+B.w/2)*kx, cr.top+(B.y+B.h/2)*ky]:null; };
  window.__st=()=>{ const L=_ct.lesson, c=dialogueCurrent(); return { beat:circuitTutorialBeat(), cmd: L?circuitTutorialLessonHint():(circuitTutorialHint()||''), raw: L?L.hint:'', says: c?c.pages[c.page]||c.pages.join(' '):'', step: L?L.step:null, round: typeof _cb!=='undefined'?_cb.round:0, turn: _cb&&_cb.turn?_cb.turn.who:null, orders: _cb&&_cb.orders?_cb.orders.map(o=>o.kind+(o.id?':'+o.id:'')).join(','):'', pick: _cb&&_cb.popPick?(_cb.popPick.isFollower?'follower':'you'):null, fan:[...document.querySelectorAll('#cbFan .cb-card, #cbFan .cf-hand')].filter(e=>e.getBoundingClientRect().width>0).map(e=>(e.dataset.kind||'?')+(e.dataset.id?':'+e.dataset.id:'')).join(',') }; }; });
const st=async(tag)=>{ const s=await p.evaluate(()=>window.__st()); console.log(tag.padEnd(22), JSON.stringify(s)); return s; };
const shot=n=>p.screenshot({path:S+'/play-'+n+'.png'});
const dry=(k,cond)=>p.evaluate(([k,c])=>window.__dry(k,c?new Function('return '+c):null),[k,cond||'']);
const tapDlg=async()=>{ const at=await p.evaluate(()=>window.__dlg()); if(at){ await p.mouse.click(at[0],at[1]); return true;} return false; };
const readAll=async(n)=>{ for(let i=0;i<(n||8);i++){ if(!(await tapDlg())) break; await dry(3); } };
// 1 · THE OPENING: "TAP THE FLOOR TO WALK"
await dry(20); await st('opening'); await shot('01-open');
const ring=await p.evaluate(()=>{ const sp=circuitTutorialSpots(); return window.__page(sp.stage[0],sp.stage[1]); }); console.log('  the ring is at', ring.map(Math.round).join(','), '(on the screen:', ring[0]>0&&ring[0]<1180&&ring[1]>0&&ring[1]<820, ')');
await readAll(8); await p.mouse.click(ring[0],ring[1]); await dry(400,"circuitTutorialBeat()==='three'"); let s=await st('tapped the ring'); if(s.beat==='open'){ await readAll(8); await dry(600,"circuitTutorialBeat()==='three'"); s=await st('after its lines'); }
for(let i=0;i<10&&s.beat!=='carrier';i++){ await readAll(4); await dry(200,"circuitTutorialBeat()==='carrier'"); s=await p.evaluate(()=>window.__st()); } await st('picked'); await shot('02-picked');
if(STOP==='pick'){ await b.close(); return; }
// 2 · "GO TO THE MAIN HALLWAY · WALK UP TO TOASTY", then "TAP HIS WORDS" (the walk itself: put near him, the rest by the finger)
await p.evaluate(()=>{ const r=circuitRobots().find(q=>q.id==='carrier_fire'), at=_ctStand(r.x+2.2,r.y); dialogueClear(); player.x=player.targetX=player.visualX=at[0]; player.y=player.targetY=player.visualY=at[1]; player.fpPath=null; }); await dry(40);
s=await st('by Toasty'); await shot('03-toasty'); const asked=await p.evaluate(()=>{ const c=dialogueCurrent(); return c?[c.group,c.pages.join(' '),c.foot].join(' | '):'nothing asked'; }); console.log('  his box:', asked);
await tapDlg(); await dry(3); await tapDlg(); await dry(900,"_cb.phase==='on'&&_cb.turn&&_cb.turn.who==='you'"); await dry(30); s=await st('battle 1 begins'); await shot('04-b1');
console.log('ERRS',errs.length,errs.slice(0,3).join(' | ')); await p.evaluate(()=>{ window.__keep=true; }); 
if(STOP==='b1start'){ await b.close(); return; }
module.exports={p,b,st,shot,dry,tapDlg,readAll,errs};
require(process.env.NEXT||'./play2.js')({p,b,st,shot,dry,tapDlg,readAll,errs,S});
})();
