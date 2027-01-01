// LIKE A CHESS PIECE: the creature itself held on the board and dragged: to a spot (a MOVE), onto the egg (an attack); picked or not
module.exports=async({p,b,st,shot,dry,errs,S})=>{
const J=(f,a)=>p.evaluate(f,a);
const info=()=>J(()=>{ const f=_cbSquad().find(u=>u.isFollower); return JSON.stringify({ cmd:circuitTutorialLessonHint(), orders:_cb.orders.map(o=>o.kind), pick:_cbEls.popF&&_cbEls.popF.isFollower?'follower':'you', drag: typeof _cbDrag!=='undefined'&&_cbDrag?_cbDrag.kind:null, say:_cb.say&&_cbF()<_cb.say.until?_cb.say.text:'', want:_ct.lesson&&_ct.lesson.want }); });
const fol=()=>J(()=>{ const f=_cbSquad().find(u=>u.isFollower); return window.__page(f.x,f.y,CARD_BATTLE.pickH||0); });
const egg=()=>J(()=>{ const a=_cb.foes.filter(_cbFoeOk)[0]; return window.__page(a.x,a.y,CARD_BATTLE.pickH||0); });
const spot=()=>J(()=>{ const f=_cbSquad().find(u=>u.isFollower), a=_cb.foes.filter(_cbFoeOk)[0], L=cardBattleWalkSquares(f).slice().sort((p,q)=>Math.hypot(p[0]-a.x,p[1]-a.y)-Math.hypot(q[0]-a.x,q[1]-a.y)); return window.__page(L[0][0],L[0][1]); });
const hold=async(from,to,tag)=>{ await p.mouse.move(from[0],from[1]); await p.mouse.down(); await dry(2); await p.mouse.move(from[0]+14,from[1]-10,{steps:3}); await dry(2); await p.mouse.move(to[0],to[1],{steps:10}); await dry(4); console.log('  '+tag+' held:', await info()); await shot('chess-'+tag); await p.mouse.up(); await dry(8); console.log('  '+tag+' let go:', await info()); };
console.log('round 1, nothing picked:', await info());
await hold(await fol(), await spot(), 'move-unpicked');
let o=JSON.parse(await info()); if(!o.orders.length){ console.log('  -> not taken unpicked (the first lesson wants the tap): tapping it, then the same'); const f=await fol(); await p.mouse.click(f[0],f[1]); await dry(8); console.log('  tapped:', await info()); await hold(await fol(), await spot(), 'move-picked'); }
const end=await J(()=>{ const e=document.querySelector('#cbEnd').getBoundingClientRect(); return [e.left+e.width/2,e.top+e.height/2]; }); await p.mouse.click(end[0],end[1]); await dry(4000,"!cardBattleActive()||(_cb.turn&&_cb.turn.who==='you'&&!_cb.playing&&_cb.round>1)"); await dry(40);
console.log('round 2, nothing picked:', await info());
await hold(await fol(), await egg(), 'attack-unpicked');
o=JSON.parse(await info()); if(!o.orders.length){ const f=await fol(); await p.mouse.click(f[0],f[1]); await dry(8); console.log('  tapped:', await info()); await hold(await fol(), await egg(), 'attack-picked'); }
console.log('ERRS',errs.length,errs.slice(0,3).join(' | ')); await b.close(); };
