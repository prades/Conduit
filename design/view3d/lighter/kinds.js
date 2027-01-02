// the triangles of each kind of thing that stands in a room, counted by building its model once
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1180,height:820},deviceScaleFactor:1});
const fs=require('fs'); await p.route('**/dist/view3d.js*', route=>{ const body=fs.readFileSync('/home/user/Conduit/dist/view3d.js','utf8').replace('PROPS = {};','PROPS = (window.PROPS = {});'); route.fulfill({status:200, contentType:'application/javascript', body}); });
await p.goto('http://127.0.0.1:8731/game.html?dev&hexfloor&engine=3d&battles=cards&instinct&uniform&tutorial=skip'); await p.waitForFunction(()=>typeof STARTUP!=='undefined'&&STARTUP.state==='done'&&typeof VIEW3D!=='undefined'&&(VIEW3D.state==='ready'||VIEW3D.state==='failed'),null,{timeout:180000});
const r=await p.evaluate((room)=>{ const V=VIEW3D.view, W=V.world, out={props: typeof PROPS}; const H=W.rooms[room]; const s0=H.rec.solids[0]; out.keys=Object.keys(s0); out.fams=typeof PROPS==='object'?Object.keys(PROPS).slice(0,60):null;
  const tri=o=>{ const g=o.geometry; if(!o.isMesh||!g) return 0; const n=g.index?g.index.count:(g.attributes.position?g.attributes.position.count:0); return (n/3)*(o.isInstancedMesh?o.count:1); };
  if(typeof PROPS==='object'){ const acc={}; for(const s of H.rec.solids){ const fam=s.fam&&PROPS[s.fam]; if(!fam) { acc['(no model) '+s.kind]=acc['(no model) '+s.kind]||[0,0,0]; acc['(no model) '+s.kind][0]++; continue; } const k=s.kind+(s.variant&&s.variant!==s.kind?' '+s.variant:''); if(!acc[k]){ let n=0; try{ const B=fam.build(s.variant); B.g.traverse(o=>{ n+=tri(o); }); }catch(e){ n=-1; } acc[k]=[0,Math.round(n),0]; } acc[k][0]++; acc[k][2]=acc[k][0]*acc[k][1]; }
    out.list=Object.entries(acc).map(([k,v])=>[k,v[0],v[1],v[2]]).sort((a,b)=>b[3]-a[3]).slice(0,24); out.sum=Object.values(acc).reduce((a,v)=>a+v[2],0); }
  return JSON.stringify(out); }, process.env.ROOM||'lab_hallway');
const o=JSON.parse(r); console.log('PROPS is', o.props, '; a solid has', (o.keys||[]).join(',')); if(o.list){ console.log('sum of the models:', o.sum); for(const l of o.list) console.log('  ', String(l[3]).padStart(7), ' =', String(l[1]).padStart(3), 'x', String(l[2]).padStart(6), ' ', l[0]); }
await b.close();})();
