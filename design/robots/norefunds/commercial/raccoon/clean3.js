// the raccoon off his poster: plain, and as a black shape, for judging. node clean.js <out.png> 
const G=require('./rig2.js'),{chromium,fs,manF,manT}=G;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:2000,height:1000},deviceScaleFactor:1});
 const fig=(x,fn,fl)=>`<g transform="translate(${x-10} 24) scale(.38)" ${fl?'style="filter:brightness(0)"':''}>${fn()}</g>`;G.resetId();
 const A=()=>manT({pick:0,sh:0}),B=()=>manF({pick:0,sh:0}),C=()=>manT({pick:-6,sh:1}),D=()=>manF({pick:0,sh:0,open:1,lid:.3});
 const S=`<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="1000" viewBox="0 0 2000 1000"><rect width="2000" height="1000" fill="#d9d4cf"/>${fig(0,A)}${fig(500,B)}${fig(1000,C)}${fig(1500,D)}<g transform="translate(0 500)">${fig(0,A,1)}${fig(500,B,1)}${fig(1000,C,1)}${fig(1500,D,1)}</g><g transform="translate(20 960)">${[64,40,24].map((w,i)=>`<g transform="translate(${i*90} ${-w})"><svg width="${w}" height="${w}" viewBox="0 100 1100 1000">${A()}</svg></g>`).join('')}</g></svg>`;
 await p.setContent(`<style>body{margin:0}</style>${S}`);await p.waitForTimeout(200);await p.screenshot({path:process.argv[2]});await b.close();})();
