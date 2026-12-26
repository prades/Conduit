// node pose.js <spec.json> <out dir> [cell] : the followers' own 3D models (the page of design/evolutions/bake.js as it is now, with stance_forms.js), each view [turn k, time, act, extra] in a cell of a strip
const fs=require('fs'),path=require('path'),D='/home/user/Conduit/design/evolutions/'; const [,,SPEC,OUT,CL,HF]=process.argv; const spec=JSON.parse(fs.readFileSync(SPEC));
let s=fs.readFileSync(D+'bake.js','utf8'); const r=(a,c)=>{ if(s.split(a).length!==2) throw Error(s.split(a).length-1+' x '+a.slice(0,70)); s=s.replace(a,()=>c); };
s=s.replace(/__dirname/g,JSON.stringify(D.slice(0,-1)));
r("  const out = {};\n  const renderer","  const out = {};\n"+(fs.existsSync(__dirname+'/stance_forms.js')?'':'')+"  const renderer");
const last=[...s.matchAll(/\$\{f(\d+)src\}/g)].pop()[0]; r(last+"\n",last+"\n${require('fs').readFileSync("+JSON.stringify(__dirname+'/stance_forms.js')+",'utf8')}\n");
r("sheetCv.width = CELL * 16; sheetCv.height = CELL * 8;","sheetCv.width = CELL * 16; sheetCv.height = CELL;"); r("sheetG.width = CELL * 16; sheetG.height = CELL * 8;","sheetG.width = CELL * 16; sheetG.height = CELL;");
const i=s.indexOf("const NCOL = job.blocks"),j=s.indexOf("\n",i); s=s.slice(0,i)+"const NCOL = job.views.length; sheetCv.width = CELL * NCOL; sheetG.width = CELL * NCOL;"+s.slice(j);
r("const elev = Math.asin(0.5);","const elev = 0.3;");
const a=s.indexOf("    for (let k = 0; k < 8; k++) {"),b=s.indexOf("    if (job.unpremul)"); s=s.slice(0,a)+`    job.views.forEach(([k, t, act, ex], f) => { const th = k * PI / 4; B.g.rotation.y = Math.atan2(Math.cos(th), Math.sin(th)); if (ex) B.update(t, act, ex); else B.update(t, act);
      if (!gMeshes.length) { renderer.render(scene, cam); sg.drawImage(renderer.domElement, f * CELL, 0, CELL, CELL); }
      else { gMeshes.forEach(m => m.visible = false); renderer.render(scene, cam); sg.drawImage(renderer.domElement, f * CELL, 0, CELL, CELL); bMeshes.forEach(m => m.visible = false); gMeshes.forEach(m => m.visible = true); renderer.render(scene, cam); sgG.drawImage(renderer.domElement, f * CELL, 0, CELL, CELL); bMeshes.forEach(m => m.visible = true); } });
`+s.slice(b);
r("renderer.setSize(CELL * 2, CELL * 2, false);","renderer.setSize(CELL, CELL, false); renderer.localClippingEnabled = true;");
// each output is one of the game's own jobs (its colour and light), or that job with a posed form in its place
s=s.replace(/\(async \(\) => \{\n  const OLD_CHROME/,()=>`const __S = ${JSON.stringify(spec)}; const __J = __S.map(q => { const j = JOBS.find(x => x.id === q.of); if (!j) throw Error('no job ' + q.of); const o = Object.assign({}, j, { id: q.id, views: q.views }); delete o.blocks; delete o.consume; if (q.form) o.form = q.form; return o; }); JOBS.length = 0; JOBS.push(...__J);\n(async () => {\n  const OLD_CHROME`);
const T=require('os').tmpdir()+'/_pose_'+process.pid+'.js'; fs.writeFileSync(T,s); const c=require('child_process').spawnSync('node',[T,__dirname+'/three' /* an unpacked three@0.128.0 npm package */,OUT,'',CL||'320',HF||'2'],{stdio:'inherit'}); fs.unlinkSync(T); process.exit(c.status);
