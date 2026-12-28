const fs=require('fs'),vm=require('vm'),path=require('path'); const ROOT=path.join(__dirname,'..','..');
const { scriptOrder, makeBrowserSandbox } = require(ROOT+'/tests/domstub.js'); process.chdir(ROOT);
(async()=>{ process.on('unhandledRejection',()=>{}); const sb=makeBrowserSandbox({}),c=vm.createContext(sb);
vm.runInContext('location.search="?testchamber&showcase"; Math.random=(function(){let s=20261130;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};})();',c);
for(const r of scriptOrder()){try{vm.runInContext(fs.readFileSync(path.join(ROOT,r),'utf8'),c,{filename:r});}catch(e){}}
for(let i=0;i<20;i++)await new Promise(r=>setImmediate(r));
vm.runInContext('gameState.running=true; unlockedElements=new Set(ELEMENTS.map(e=>e.id)); facilityPlayStart(); canvas.width=1280; canvas.height=860; if(typeof UNIT_BATTLE_UNITS!=="undefined")UNIT_BATTLE_UNITS.on=true;',c);
const out=vm.runInContext(`JSON.stringify((function(){ const S=testChamberTile(_fp.F,SHOWCASE.spot)||[player.x,player.y]; const L=t=>t&&DMG_LABEL[t]?DMG_LABEL[t]:t;
 const out={build:BUILD_VERSION,beats:ELEMENT_BEATS,beaten:ELEMENT_BEATEN_BY,icons:Object.fromEntries(ELEMENTS.map(e=>[e.id,iconSVG(ELEMENT_ICON[e.id]||e.id,e.color)])),els:ELEMENTS.map(e=>({id:e.id,label:e.label,color:e.color,unfound:e.unfound,test:e.test,none:e.none,nocard:e.nocard})),f:[]};
 for(const d of Object.values(EVOLUTIONS)){ if(!d||!d.id||!d.role)continue; try{ const f=_scFollower({element:d.element,role:d.role,evolved:true,level:10,cards:3},S); _sc.subj=f; const got=f.evolved; const I=followerInfo(f), cards=_cbAllCards(f); const fam=dmgSubclass(f), s=EQUIP_SUBCLASSES.find(x=>x.id===fam), T=DMG_FORM[dmgFormId(f)]||{}, row=dmgRow(f)||{};
  const p=FORM_PASSIVES[d.id];
  out.f.push({id:d.id,got,name:d.name,el:d.element,cls:roleLabel(d.role),fam:s?s.label:fam,main:L(dmgFormType(f,"main")),alt:L(T.alt),extra:L(T.extra),T,status:PRIMARY_STATUS[d.id]||null,weak:(row.weak||[]).map(L),resist:(row.resist||[]).map(L),immune:(row.immune||[]).map(L),shot:d.shot||d.hit||null,pace:unitBattleSpeed(f),passive:p||null,ultTypes:(dmgUltTypes(d.id)||[]).map(L),cards:cards.map(x=>({kind:x.kind,id:x.id,name:x.name,fx:x.fx,dtype:L(x.dtype)||null})),att:(I.attacks||[]).map(a=>a&&a.h?a.h+" :: "+(a.note||""):null)});
  const i=followers.indexOf(f); if(i>=0)followers.splice(i,1); actors=actors.filter(a=>a!==f); f.dead=true; }catch(e){ out.f.push({id:d.id,err:String(e)}); } }
 return out; })())`,c);
fs.writeFileSync(path.join(__dirname,'data.json'),out); const o=JSON.parse(out); console.log(o.build,o.f.filter(f=>f.got===f.id).length+' followers'); process.exit(0);
})();
