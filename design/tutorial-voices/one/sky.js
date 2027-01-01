// loops of the living scenes: node sky.js <key,...> <frames>
const fs=require('fs'),{chromium}=require('/opt/node22/lib/node_modules/playwright');const ks=process.argv[2].split(','),N=+process.argv[3];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('console',m=>console.log(m.text()));await p.setContent('<body></body>');await p.addScriptTag({content:fs.readFileSync('../../wt-main/js/cardsky.js','utf8')+';window.K=CARD_SKY;K.force=true;'});
console.log(await p.evaluate(()=>K.keys.join()+' '+K.W+'x'+K.H));
for(const k of ks){const t0=Date.now();fs.mkdirSync('sc/'+k,{recursive:true});await p.evaluate(k=>{window.cv=K.canvas(k);cv.width=800;cv.height=450;},k);
for(let i=0;i<N;i++){const d=await p.evaluate(i=>{const q=(i%45)/30,h=q<.5?Math.pow(1-q/.5,2):0;K.draw(4+i/30,h*.8,'strike',0);return cv.toDataURL('image/jpeg',.9)},i);fs.writeFileSync(`sc/${k}/${String(i).padStart(3,'0')}.jpg`,Buffer.from(d.slice(23),'base64'));}console.log(k,(Date.now()-t0)/N+'ms');}
await b.close()})()
