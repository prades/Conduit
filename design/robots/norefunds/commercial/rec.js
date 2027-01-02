// real hits for the commercial. node rec.js <name> <form> <element> <role> <kind> <gap> <frames> <victim,el,role> z0 p0 t0 l0 z1 p1 t1 l1
const B=require('./bt.js'),fs=require('fs');const [name,form,el,role,kind,gap,n,vic,...cam]=process.argv.slice(2),c=cam.map(Number),V=vic.split(',');
(async()=>{const t=await B.open({rob:'carrier_ice',hud:false,W:1280,H:720,warm:6,sq:[[form,el,role],['tidestrider','water','sniper'],['igloo','ice','camper']],foes:[V,['rimestar','ice','sniper']]});
await t.p.addStyleTag({content:'#cavernCanvas{opacity:0!important}'});
console.log(await t.ev(([form,el,role,gap,c])=>{const base=cardBattleCam;window.CAM=null;cardBattleCam=function(v){const r=base(v);if(!r||!CAM)return r;const L=_cb.lay;return {k:1,x:CAM.x,y:CAM.y,pitch:CAM.p*Math.PI/180,yaw:r.yaw,zoom:CAM.z,dir:(L?_cbCamDir(L):r.dir)+CAM.t*Math.PI/180,side:true};};
 step(900,()=>mine());const SQ=_cbSquad(),A=SQ.find(u=>u.evolved===form),D=_cb.foes[0];window.DOER=A;window.TGT=D;
 const place=(u,h)=>{_cb.slots.set(u,{x:h[0],y:h[1]});u.x=u.visualX=h[0];u.y=u.visualY=h[1];if('targetX' in u){u.targetX=h[0];u.targetY=h[1];}};
 const L=_cb.lay,ux=L.ux,uy=L.uy,cc=cardHex(_cb.cx,_cb.cy),a=cardHex(cc[0]-ux*Math.ceil(gap/2),cc[1]-uy*Math.ceil(gap/2)),b=cardHex(a[0]+ux*gap,a[1]+uy*gap);place(A,a);place(D,b);
 SQ.filter(u=>u!==A).forEach((u,i)=>place(u,cardHex(a[0]-ux*3-uy*(i?2:-2),a[1]-uy*3+ux*(i?2:-2))));_cb.foes.slice(1).forEach((u,i)=>place(u,cardHex(b[0]+ux*2-uy*(i?-2:2),b[1]+uy*2+ux*(i?-2:2))));
 for(const u of SQ.concat(_cb.foes))u.health=u.maxHealth=300;D.health=90;planOn=()=>false;cardSetupRefuse=()=>false;_cbCurrent=()=>DOER;step(50);window.Q0=[A.x,A.y,D.x,D.y];
 window.camAt=k=>{const e=k*k*(3-2*k),m=(i)=>c[i]+(c[i+4]-c[i])*e,l=m(3);CAM={x:Q0[0]+(Q0[2]-Q0[0])*l,y:Q0[1]+(Q0[3]-Q0[1])*l,z:m(0),p:m(1),t:m(2)};};camAt(0);for(let i=0;i<4;i++)draw();return [A.evolved,D.evolved||D.element,Q0.map(v=>+v.toFixed(1))].join();},[form,el,role,+gap,c]));
const dir='clips/'+name;fs.mkdirSync(dir,{recursive:true});let ok,t0=Date.now();
for(let i=0;i<+n;i++){const r=await t.ev(([i,n,kind])=>{if(i===4){_cb.acted.clear();_cb.cd.clear();if(_cb.charge)_cb.charge.clear();DOER.ultimateCharge=100;_cb.en.on.set(DOER,Array(7).fill(DOER.element));const c=_cbAllCards(DOER).find(c=>c.kind===kind);window.OK=!!c&&cardBattlePlay(DOER,c.kind,c.kind==='move'?c.id:null,TGT,true);}camAt(i/(n-1));step(1);draw();return window.OK;},[i,+n,kind]);ok=r;await t.p.screenshot({path:dir+'/'+String(i).padStart(4,'0')+'.jpg',type:'jpeg',quality:92});}
console.log(name,'played',ok,Math.round((Date.now()-t0)/n)+'ms a frame');await t.b.close();})().catch(e=>{console.log('THREW',e.message.slice(0,600));process.exit(1)});
