// how long the 3D view takes to build, and how the world's triangles split between the ground floor and The Underground
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1180,height:820},deviceScaleFactor:1});
await p.addInitScript(()=>{ let f; window.__t={}; Object.defineProperty(window,'__view3d',{configurable:true,get(){return f;},set(v){ f=function(){ const t=performance.now(); try{ return v.apply(this,arguments); } finally { window.__t.view=performance.now()-t; } }; }}); });
await p.goto('file:///home/user/Conduit/game.html?dev&hexfloor&engine=3d&battles=cards&instinct&uniform&tutorial=skip'); await p.waitForFunction(()=>typeof STARTUP!=='undefined'&&STARTUP.state==='done'&&typeof VIEW3D!=='undefined'&&(VIEW3D.state==='ready'||VIEW3D.state==='failed'),null,{timeout:180000});
const r=await p.evaluate(()=>{ const V=VIEW3D.view, W=V.world, out={view:Math.round(window.__t.view||0)};
  const tri=o=>{ const g=o.geometry; if(!o.isMesh||!g) return 0; const n=g.index?g.index.count:(g.attributes.position?g.attributes.position.count:0); return (n/3)*(o.isInstancedMesh?o.count:1); };
  const sum=g=>{ let n=0,m=0; g.traverse(o=>{ if(o.isMesh){ n+=tri(o); m++; } }); return [n,m]; };
  const S={ground:[0,0,0],under:[0,0,0]}; for(const id of W.order){ const [n,m]=sum(W.rooms[id].g), k=/^sd_/.test(id)?'under':'ground'; S[k][0]+=n; S[k][1]+=m; S[k][2]++; }
  let gr=[0,0,0]; for(const G of W.groups){ const [n,m]=sum(G.g); gr[0]+=n; gr[1]+=m; gr[2]++; } const all=sum(V.core.scene);
  out.rooms={ground:S.ground.map(Math.round), under:S.under.map(Math.round)}; out.wallGroups=gr.map(Math.round); out.scene=all.map(Math.round);
  // the Main Hallway's meshes: each one's triangles, its colour, and the kinds of thing that stand in the room
  const H=W.rooms.lab_hallway, ms=[]; H.g.traverse(o=>{ if(!o.isMesh) return; const m=[].concat(o.material)[0]||{}; let vis=true; for(let q=o;q;q=q.parent) if(!q.visible){ vis=false; break; } ms.push([Math.round(tri(o)), m.color?('#'+m.color.getHexString()):'', m.vertexColors?'vc':'', m.type||'', vis?'':'hidden', o.layers.mask]); }); ms.sort((a,b)=>b[0]-a[0]); out.hall=ms.slice(0,16); out.hallN=ms.length;
  const kinds={}; for(const s2 of (H.rec.solids||H.rec.props||[])){ const k=s2.kind+(s2.variant?':'+s2.variant:''); kinds[k]=(kinds[k]||0)+1; } out.hallKinds=Object.entries(kinds).sort((a,b)=>b[1]-a[1]).slice(0,30); out.recKeys=Object.keys(H.rec);
  const top=W.order.map(id=>[id,Math.round(sum(W.rooms[id].g)[0])]).sort((a,b)=>b[1]-a[1]).slice(0,10); out.top=top; return JSON.stringify(out); });
console.log(r); await b.close();})();
