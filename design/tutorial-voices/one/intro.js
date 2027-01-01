// the pops as clear pictures: node ov.js <part> <of>
const L=require('./lib.js'),fs=require('fs'),{spawn}=require('child_process');const E=JSON.parse(fs.readFileSync('ev.json')),[P,N]=process.argv.slice(2,4).map(Number);
(async()=>{fs.mkdirSync('ov',{recursive:true});const {p,end}=await L.open('hosts.html');const todo=E.map((e,i)=>[i,e]).sort((a,b)=>(b[1].t1-b[1].t0)-(a[1].t1-a[1].t0));
 // the long introduction in N parts, the pops shared out
 const jobs=[];const n0=Math.ceil(E[0].t1*30),c=Math.ceil(n0/N);jobs.push([0,P*c,Math.min(n0,(P+1)*c)]);todo.filter(x=>x[0]).forEach(([i,e],k)=>{const r=Math.floor(k/N)%2?N-1-k%N:k%N;if(r===P)jobs.push([i,0,Math.ceil((e.t1-e.t0)*30)])});
 for(const [i,a,b] of jobs){const f='ov/'+String(i).padStart(2,'0')+(i?'':'-'+P)+'.mkv';if(fs.existsSync(f))continue;const intro=!i,ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v',intro?'mjpeg':'png','-i','-','-c','copy','tmp'+P+'.mkv'],{stdio:['pipe','inherit','inherit']});const t0=Date.now();
  for(let k=a;k<b;k++){const d=await p.evaluate(([E,i,ty])=>{frame(E,i,null);return o.toDataURL(ty,.95).split(',')[1]},[E[i],k,intro?'image/jpeg':'image/png']);if(!ff.stdin.write(Buffer.from(d,'base64')))await new Promise(r=>ff.stdin.once('drain',r))}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));fs.renameSync('tmp'+P+'.mkv',f);console.log(i,b-a,Math.round((Date.now()-t0)/(b-a))+'ms')}
 await end();console.log('done')})()
