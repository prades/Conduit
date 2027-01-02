// where the start's time goes: the page's script profiled from the first byte to the game ready, then read by function
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:1180,height:820},deviceScaleFactor:1}); const p=await ctx.newPage(); const c=await ctx.newCDPSession(p);
await p.addInitScript(()=>{ let f; window.__t={}; Object.defineProperty(window,'__view3d',{configurable:true,get(){return f;},set(v){ f=function(){ const t=performance.now(); try{ return v.apply(this,arguments); } finally { window.__t.view=performance.now()-t; } }; }}); });
await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval',{interval:500}); await c.send('Profiler.start'); const t0=Date.now();
await p.goto('file:///home/user/Conduit/game.html?dev&hexfloor&engine=3d&battles=cards&instinct&uniform&tutorial=skip'); await p.waitForFunction(()=>typeof STARTUP!=='undefined'&&STARTUP.state==='done'&&typeof VIEW3D!=='undefined'&&(VIEW3D.state==='ready'||VIEW3D.state==='failed'),null,{timeout:180000});
const wall=Date.now()-t0; const {profile}=await c.send('Profiler.stop'); const view=await p.evaluate(()=>Math.round(window.__t.view||0));
const nodes=new Map(profile.nodes.map(n=>[n.id,n])), dt=profile.timeDeltas, self=new Map(); let total=0; profile.samples.forEach((id,i)=>{ const d=(dt[i]||0)/1000; self.set(id,(self.get(id)||0)+d); total+=d; });
const parent=new Map(); for(const n of profile.nodes) for(const ch of (n.children||[])) parent.set(ch,n.id);
const name=n=>{ const f=n.callFrame; return (f.functionName||'(anonymous)')+' @'+(f.url.split('/').pop().split('?')[0]||'')+':'+(f.lineNumber+1); };
const bySelf=new Map(), byTotal=new Map(); for(const [id,t] of self){ const n=nodes.get(id); const k=name(n); bySelf.set(k,(bySelf.get(k)||0)+t); const seen=new Set(); for(let q=id;q!==undefined;q=parent.get(q)){ const kk=name(nodes.get(q)); if(seen.has(kk)) continue; seen.add(kk); byTotal.set(kk,(byTotal.get(kk)||0)+t); } }
const top=(m,n)=>[...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,v])=>String(Math.round(v)).padStart(6)+' ms  '+k);
console.log('wall '+wall+' ms to ready; the 3D view built in '+view+' ms; script time sampled '+Math.round(total)+' ms');
console.log('\nBY ITSELF (time inside the function alone):\n'+top(bySelf,22).join('\n'));
const want=/view3d\.js|three\.min\.js/; console.log('\nWITH WHAT IT CALLS (the view and three.js):\n'+[...byTotal.entries()].filter(([k])=>want.test(k)).sort((a,b)=>b[1]-a[1]).slice(0,40).map(([k,v])=>String(Math.round(v)).padStart(6)+' ms  '+k).join('\n'));
fs.writeFileSync(__dirname+'/profile.json', JSON.stringify({wall,view,total,bySelf:[...bySelf.entries()].sort((a,b)=>b[1]-a[1]).slice(0,80),byTotal:[...byTotal.entries()].sort((a,b)=>b[1]-a[1]).slice(0,200)})); await b.close();})();
