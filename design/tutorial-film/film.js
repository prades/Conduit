// the film's shots in a real battle. node film.js <take>
const B=require('./bt.js'),C=require('./cam.js'),fs=require('fs');const take=process.argv[2];
const R={embercowl:['fire','sniper'],quillstone:['fire','brawler'],thunderhead:['electric','sniper'],maw:['ice','brawler'],hammerslug:['core','camper'],hornshell:['core','sniper'],rotshard:['toxic','sniper'],capstone:['rock','sniper'],hydrastone:['water','brawler'],shrub:['blossom','sniper'],dustjaw:['ground','brawler'],voidstar:['flux','sniper'],deadweight:['metal','brawler'],igloo:['ice','camper'],tidestrider:['water','sniper'],jellyram:['core','brawler'],mimic:['flux','brawler'],rimestar:['ice','sniper'],grindstone:['rock','brawler'],coralcrab:['blossom','camper'],silverhood:['metal','sniper'],blightspider:['toxic','camper'],seeper:['toxic','brawler'],sundew:['blossom','brawler'],gooproxy:['flux','camper'],hovershell:['electric','camper']};
const F=n=>[n,...R[n]];
// play: who (form) does what to the first enemy, at frame `at`; cam: from, to (zoom, pitch, turn, lean: 0 on the doer, 1 on the target)
const ULT=(n,o={})=>({name:'u-'+n,form:n,play:'ult',gap:o.gap||2,n:+process.env.N||o.n||135,at:o.at||20,cam:o.cam||[[2.5,26,-24,.35],[3.1,18,14,.55]]});
const T={
 ua:{rob:'carrier_ice',foes:['maw','rimestar'],shots:[ULT('embercowl'),ULT('hydrastone',{gap:1}),ULT('shrub')]},
 ub:{rob:'carrier_ice',foes:['quillstone','embercowl'],shots:[ULT('thunderhead'),ULT('rimestar'),ULT('blightspider'),ULT('igloo'),ULT('maw',{gap:1})]},
 uc:{rob:'carrier_ice',foes:['quillstone','hovershell'],shots:[ULT('voidstar'),ULT('capstone'),ULT('dustjaw',{gap:1}),ULT('hammerslug',{gap:1}),ULT('deadweight',{gap:1})]},
 wide:{rob:'carrier_ice',foes:['maw','rimestar'],shots:[{name:'w-orbit',n:300,cam:[[1.25,40,-30,'c'],[1.75,24,30,'c']],calm:true},{name:'w-top',n:150,cam:[[1.35,68,0,'c'],[1.5,58,14,'c']],calm:true},{name:'w-close',n:210,cam:[[4.2,12,-34,'s'],[4.9,9,18,'s']],calm:true}]},
 mv:{rob:'carrier_ice',foes:['quillstone','mimic'],shots:[{name:'r-move',form:'hydrastone',play:'walk',gap:2,n:130,at:22,cam:[[2.4,24,-20,.3],[2.8,17,10,.3]]}]},
 roles:{rob:'carrier_ice',foes:['mimic','gooproxy'],shots:[{name:'r-brawler',form:'quillstone',play:'basic',gap:1,n:100,at:25,cam:[[3.4,20,-28,.4],[4.0,13,4,.6]]},{name:'r-mage',form:'tidestrider',play:'basic',gap:3,n:120,at:25,cam:[[2.5,22,24,.3],[2.9,15,-10,.6]]},{name:'r-tech',form:'igloo',play:'move',gap:2,n:150,at:25,cam:[[2.7,26,-20,.4],[3.1,18,16,.5]]},{name:'r-block',form:'jellyram',play:'basic',gap:1,foeplays:true,block:true,n:110,at:25,cam:[[3.4,16,26,.4],[3.9,11,-6,.3]]}]},
};
(async()=>{const K=T[take],t=await B.open({rob:K.rob,hud:false,W:1600,H:900,warm:14,sq:[F(K.shots[0].form||'quillstone'),F('tidestrider'),F('igloo')],foes:K.foes.map(F)});await C.on(t);
await t.p.addStyleTag({content:'html.calm #cavernCanvas{opacity:0!important}'});
for(const s of K.shots){if(process.argv[3]&&s.name!==process.argv[3])continue;
 const r=await t.ev(([s,F0])=>{document.documentElement.classList.toggle('calm',!!s.calm);step(900,()=>mine());const A=SQ()[0],D=FO()[0];for(const u of SQ().concat(FO())){u.health=u.maxHealth=300;u.poisonUntil=0;u.burning=u.soaked=u.stunned=u.poisoned=u.slowed=0;}
  if(F0){form(A,F0);A.health=A.maxHealth=300;
   const c=cardHex(_cb.cx,_cb.cy),L=_cb.lay;let d=c;const mine0=cardHex(A.x,A.y);/* the doer one hex to its own side of the middle, the target `gap` hexes from it toward the enemy */
   const ux=L.ux,uy=L.uy,a=cardHex(c[0]-ux*Math.ceil(s.gap/2),c[1]-uy*Math.ceil(s.gap/2)),b=cardHex(a[0]+ux*s.gap,a[1]+uy*s.gap);place(A,a);place(D,b);face(A,D);face(D,A);
   const O=SQ().slice(1),E=FO().slice(1);O.forEach((u,i)=>{const h=cardHex(a[0]-ux*2+(-uy)*(i?2:-2),a[1]-uy*2+ux*(i?2:-2));place(u,h);face(u,D);});E.forEach((u,i)=>{const h=cardHex(b[0]+ux+(-uy)*(i?-2:2),b[1]+uy+ux*(i?-2:2));place(u,h);face(u,A);});}
  planOn=()=>false;cardSetupRefuse=()=>false;_cbCurrent=()=>DOER;window.S0=s;window.DOER=A;window.TGT=D;step(60);
  window.camAt=(i)=>{const k=i/(s.n-1),c=mix({z:s.cam[0][0],p:s.cam[0][1],t:s.cam[0][2]},{z:s.cam[1][0],p:s.cam[1][1],t:s.cam[1][2]},k*0.9+0.05),l0=s.cam[0][3],l1=s.cam[1][3];let m;if(l0==='c')m=[_cb.cx,_cb.cy];else if(l0==='s')m=mid(...SQ());else{const l=l0+(l1-l0)*ease(k);if(!window.LK||window.LKn!==s.name){window.LK=[DOER.x,DOER.y,TGT.x,TGT.y];window.LKn=s.name;}const q=window.LK;m=[q[0]+(q[2]-q[0])*l,q[1]+(q[3]-q[1])*l];}CAM={x:m[0],y:m[1],zoom:c.z,pitch:c.p,turn:c.t};};
  camAt(0);for(let i=0;i<6;i++)draw();return [A.evolved,D.evolved,_cb.cx,_cb.cy].join();},[s,s.form?F(s.form):null]);
 const t0=Date.now();fs.rmSync('clips/'+s.name,{recursive:true,force:true});fs.mkdirSync('clips/'+s.name,{recursive:true});let ok='';
 for(let i=0;i<s.n;i++){ok=await t.ev(([i,s])=>{if(s.play&&i===s.at){_cb.acted.clear();_cb.cd.clear();if(_cb.charge)_cb.charge.clear();DOER.ultimateCharge=100;const c=_cbAllCards(DOER).find(c=>c.kind===s.play);if(s.play==='walk'){const L=_cb.lay,h=cardHex(DOER.x-L.uy*s.gap-L.ux,DOER.y+L.ux*s.gap-L.uy);_cb.acted.clear();window.OK=cardBattlePlay(DOER,'walk',null,{x:h[0],y:h[1],tile:true},true);window.WH=[h,_cb.phase];}else _cb.en.on.set(DOER,Array(6).fill(DOER.element));_cb.acted.clear();window.OK=!!c&&cardBattlePlay(DOER,c.kind,c.kind==='move'?c.id:null,TGT,true);}camAt(i);step(1);draw();return window.OK;},[i,s]);await t.p.screenshot({path:`clips/${s.name}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:94});}
 console.log(s.name,r,'played',ok,Math.round((Date.now()-t0)/s.n)+'ms a frame');await t.ev(()=>{window.OK='';CAM=null;});}
await t.b.close();})().catch(e=>{console.log('THREW',e.message.slice(0,400));process.exit(1)});
