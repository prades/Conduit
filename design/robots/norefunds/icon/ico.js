// NO REFUNDS' ICON (the owner, 2027-01-02: "a little white silhouette image for no refunds [...] Little icon [...] a square design that [hosts] the no refunds lettering"): node ico.js <out dir>
// one colour, holes cut through (an SVG mask), so every icon works white on anything
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs'),OUT=process.argv[2];fs.mkdirSync(OUT,{recursive:true});
const cat=(a,b,c,d)=>{const o=[];for(let i=0;i<12;i++){const t=i/12,t2=t*t,t3=t2*t;o.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3)));}return o;};
// a closed smooth shape; [x,y,1] is a sharp corner
const sh=P=>{let k=P.findIndex(p=>p[2]),Q=k<0?P:[...P.slice(k),...P.slice(0,k)];const n=Q.length,o=[];for(let i=0;i<n;i++){const a=Q[i],b=Q[(i+1)%n],p=a[2]?a:Q[(i-1+n)%n],q=b[2]?b:Q[(i+2)%n];o.push(...cat(p,a,b,q));}return 'M'+o.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z';};
const mir=P=>P.map(p=>[200-p[0],p[1],p[2]]).reverse();
let id=0;
// icon = solid shapes, minus holes, plus shapes put back inside the holes
const icon=(solid,holes,back=[],lines=[])=>{const k='m'+id++;return `<mask id="${k}"><rect x="-60" y="-60" width="320" height="320" fill="#000"/>${solid.map(P=>`<path d="${typeof P==='string'?P:sh(P)}" fill="#fff"/>`).join('')}${holes.map(P=>`<path d="${typeof P==='string'?P:sh(P)}" fill="#000"/>`).join('')}${lines.map(([d,w])=>`<path d="${d}" fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}${back.map(P=>`<path d="${typeof P==='string'?P:sh(P)}" fill="#fff"/>`).join('')}</mask><rect x="-60" y="-60" width="320" height="320" fill="currentColor" mask="url(#${k})"/>`;};
const ell=(x,y,rx,ry)=>`M${x-rx} ${y}A${rx} ${ry} 0 1 0 ${x+rx} ${y}A${rx} ${ry} 0 1 0 ${x-rx} ${y}Z`;
// the band's knot and two tails, off the right of a head at (x,y)
const tails=(x,y)=>[[[x-4,y-9,1],[x+16,y-20],[x+40,y-44,1],[x+36,y-14],[x+18,y+2],[x-2,y+6,1]],[[x-2,y+2,1],[x+14,y+10],[x+40,y+14,1],[x+26,y+30],[x+6,y+24],[x-6,y+10,1]],ell(x,y,9,10)];
// 1 THE FACE: front on
const mL=[[93,104],[82,84],[56,78],[26,96,1],[48,120],[74,126],[91,118]],eL=[[50,104,1],[60,95],[74,97],[83,108,1],[70,112],[58,111]];
const FACE=()=>icon([[[100,50],[76,50],[60,58],[46,14,1],[28,54],[22,86],[0,98,1],[18,112],[4,132,1],[30,138],[50,162],[76,178],[100,182],[124,178],[150,162],[170,138],[196,132,1],[182,112],[200,98,1],[178,86],[172,54],[154,14,1],[140,58],[124,50]],...tails(176,62)],
 [mL,mir(mL),ell(100,140,13,9)],[eL,mir(eL)],[['M28 66Q100 44 172 62',9],['M100 149V158M78 156Q100 172 126 154',6]]);
// 2 THE TURN: half turned, the snout leading (poses 2 and 7)
const TURN=()=>icon([[[116,44],[98,48],[84,14,1],[72,52],[58,74],[34,84,1],[50,96],[36,112],[8,124],[0,140],[10,152,1],[40,160],[72,174],[102,178],[126,170],[154,182,1],[150,156],[180,156,1],[164,134],[194,122,1],[170,106],[168,70],[176,20,1],[142,48]],...tails(172,66)],
 [[[98,108],[110,88],[136,84],[166,106,1],[140,120],[114,122]],[[90,104],[82,90],[68,90],[58,102,1],[70,112],[86,112]],ell(12,138,10,9)],
 [[[110,108,1],[121,98],[136,98],[144,105,1],[131,114],[118,114]],[[66,103,1],[72,97],[80,99],[83,105,1],[75,108]]],[['M60 72Q112 52 168 66',9],['M20 152Q60 162 96 156Q112 152 118 138',6]]);
// 3 THE MASK: ears, mask, nose and nothing else
const MASK=()=>icon([[[100,92],[72,70],[36,70],[2,98,1],[34,128],[72,132],[100,116],[128,132],[166,128],[198,98,1],[164,70],[128,70]],[[30,58,1],[38,8,1],[78,50,1]],[[170,58,1],[162,8,1],[122,50,1]],ell(100,158,15,11)],
 [[[44,100,1],[56,88],[74,92],[86,108,1],[70,114],[54,112]],[[156,100,1],[144,88],[126,92],[114,108,1],[130,114],[146,112]]],[],[]);
// 4 THE PEEK: up over an edge (pose 4)
const PEEK=()=>icon([[[26,168,1],[2,158,1],[22,142],[18,112],[26,86],[42,66],[36,20,1],[70,48],[100,42],[130,48],[164,20,1],[158,66],[174,86],[182,112],[178,142],[198,158,1],[174,168,1]],...tails(178,76)],
 [[[94,128],[84,108],[58,102],[28,120,1],[48,144],[74,150],[92,142]],[[106,128],[116,108],[142,102],[172,120,1],[152,144],[126,150],[108,142]]],
 [[[50,128,1],[60,120],[74,122],[84,132,1],[70,136],[58,135]],[[150,128,1],[140,120],[126,122],[116,132,1],[130,136],[142,135]]],[['M34 84Q100 60 172 76',9]]);
// 5 THE HANG: upside down off the top (pose 3): the face, turned over, its tail hooked above
const HANG=()=>`<g transform="rotate(180 100 100)">${FACE()}</g>`;
// 6 THE TAIL: ringed, curled
const TAIL=()=>{const k='m'+id++;return `<mask id="${k}"><rect x="-60" y="-60" width="320" height="320" fill="#000"/><path d="M150 186C196 150 206 84 166 44C130 8 66 12 38 54C16 88 30 132 66 144C96 154 124 134 122 106" fill="none" stroke="#fff" stroke-width="44" stroke-linecap="round"/><path d="M150 186C196 150 206 84 166 44C130 8 66 12 38 54C16 88 30 132 66 144C96 154 124 134 122 106" fill="none" stroke="#000" stroke-width="48" stroke-dasharray="15 33" stroke-dashoffset="-30"/></mask><rect x="-60" y="-60" width="320" height="320" fill="currentColor" mask="url(#${k})"/>`;};
const ICONS=[['THE FACE',FACE],['THE TURN',TURN],['THE MASK',MASK],['THE PEEK',PEEK],['THE HANG',HANG],['THE TAIL',TAIL]];
const word=(x,y,s,anchor='middle',stack=1)=>stack?`<g transform="translate(${x} ${y}) skewX(-8)" font-family="Dela" text-anchor="${anchor}" fill="currentColor"><text font-size="${s*1.92}" textLength="${s*2.55}" lengthAdjust="spacingAndGlyphs" x="${anchor==='middle'?0:0}">NO</text><text y="${s*1.08}" font-size="${s}" textLength="${s*5.1}" lengthAdjust="spacingAndGlyphs">REFUNDS</text></g>`:`<g transform="translate(${x} ${y}) skewX(-8)" font-family="Dela" text-anchor="${anchor}" fill="currentColor"><text font-size="${s}">NO REFUNDS</text></g>`;
// the square designs, 400 a side
const SQ=[
 ['A','PEEKS OVER HIS NAME',()=>`<g transform="translate(92 14) scale(1.08)">${PEEK()}</g><rect x="34" y="194" width="332" height="12" fill="currentColor"/>${word(200,300,62)}`.replace('text-anchor="middle" fill="currentColor"><text font-size="119.03999999999999" textLength="158.1"','text-anchor="middle" fill="currentColor"><text font-size="86" textLength="330"')],
 ['B','HANGS ABOVE IT',()=>`<rect x="34" y="20" width="332" height="12" fill="currentColor"/><g transform="translate(104 22) scale(.96)">${HANG()}</g>${word(200,292,54,'middle',0).replace('font-size="54">','font-size="54" textLength="336" lengthAdjust="spacingAndGlyphs">').replace('translate(200 292)','translate(200 290)')}<g transform="translate(200 362) skewX(-8)" font-family="Dela" text-anchor="middle" fill="currentColor"><text font-size="30" textLength="336" lengthAdjust="spacing">ALL SALES FINAL</text></g>`],
 ['C','TURNED, NAME BELOW',()=>`<g transform="translate(96 26) scale(1.04)">${TURN()}</g>${word(200,292,58,'middle',0).replace('font-size="58">','font-size="58" textLength="340" lengthAdjust="spacingAndGlyphs">')}<rect x="30" y="314" width="340" height="10" fill="currentColor"/><g transform="translate(200 366) skewX(-8)" font-family="Dela" text-anchor="middle" fill="currentColor"><text font-size="30" textLength="340" lengthAdjust="spacing">RE-FRESH</text></g>`],
 ['D','MASK IN A STAMP',()=>`<rect x="22" y="22" width="356" height="356" rx="30" fill="none" stroke="currentColor" stroke-width="14"/><g transform="translate(118 44) scale(.82)">${MASK()}</g>${word(200,262,0,'middle',0).replace('font-size="0">','font-size="58" textLength="120" lengthAdjust="spacingAndGlyphs">').replace('NO REFUNDS','NO')}${word(200,338,0,'middle',0).replace('font-size="0">','font-size="58" textLength="296" lengthAdjust="spacingAndGlyphs">').replace('NO REFUNDS','REFUNDS')}`]];
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1600,height:1340},deviceScaleFactor:2});const f=fs.readFileSync('/home/user/Conduit/fonts/makers/dela-gothic-one.woff2').toString('base64'),css=`<style>@font-face{font-family:Dela;src:url(data:font/woff2;base64,${f})}body{margin:0;background:#14091c;font-family:Dela;color:#fff6e6}</style>`;
 const tag=(n,t,x,y,c='#f7a82a')=>`<text x="${x}" y="${y}" font-family="Dela" font-size="22" fill="${c}">${n}  <tspan fill="#8d7fb0">${t}</tspan></text>`;
 let S=`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1340" viewBox="0 0 1600 1340"><rect width="1600" height="1340" fill="#14091c"/><text x="40" y="52" font-family="Dela" font-size="30" fill="#fff6e6">NO REFUNDS: THE LITTLE WHITE ICON</text>`;
 ICONS.forEach(([n,fn],i)=>{const x=40+i*258;S+=`<g transform="translate(${x+14} 92)" color="#fff6e6"><svg width="200" height="200" viewBox="-14 -14 228 228" overflow="visible">${fn()}</svg></g>`+tag(i+1,n,x+14,330)
  +`<g transform="translate(${x+14} 356)"><rect width="64" height="64" rx="14" fill="#e0184e"/><svg x="8" y="8" width="48" height="48" viewBox="-10 -10 220 220" color="#fff">${fn()}</svg><rect x="84" y="14" width="36" height="36" rx="8" fill="#17b6c9"/><svg x="88" y="18" width="28" height="28" viewBox="-10 -10 220 220" color="#fff">${fn()}</svg><svg x="140" y="22" width="20" height="20" viewBox="-10 -10 220 220" color="#fff6e6">${fn()}</svg><rect x="176" y="8" width="48" height="48" rx="10" fill="#fff6e6"/><svg x="182" y="14" width="36" height="36" viewBox="-10 -10 220 220" color="#14091c">${fn()}</svg></g>`;});
 S+=`<text x="40" y="490" font-family="Dela" font-size="30" fill="#fff6e6">IN A SQUARE WITH HIS NAME</text>`;
 const bg=['#14091c','#e0184e','#14091c','#f7a82a'],fg=['#fff6e6','#fff','#fff6e6','#14091c'];
 SQ.forEach(([n,t,fn],i)=>{const x=40+i*388;S+=`<g transform="translate(${x} 520)"><rect width="360" height="360" fill="${bg[i]}" stroke="#3a2a55" stroke-width="2"/><svg width="360" height="360" viewBox="0 0 400 400" color="${fg[i]}">${fn()}</svg></g>`+tag(n,t,x,916);
  S+=`<g transform="translate(${x} 944)"><rect width="150" height="150" fill="${i%2?'#14091c':'#17b6c9'}"/><svg width="150" height="150" viewBox="0 0 400 400" color="#fff">${fn()}</svg><rect x="170" width="84" height="84" fill="#fff6e6"/><svg x="170" width="84" height="84" viewBox="0 0 400 400" color="#14091c">${fn()}</svg></g>`;});
 S+=`<text x="40" y="1150" font-family="Dela" font-size="30" fill="#fff6e6">ON HIS POSTER</text></svg>`;
 await p.setContent(css+S);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:`${OUT}/sheet.png`,clip:{x:0,y:0,width:1600,height:1110}});
 // each alone, white on nothing, for use anywhere
 await p.setViewportSize({width:512,height:512});
 for(const [n,fn] of ICONS){await p.setContent(`<style>body{margin:0;background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="-14 -14 228 228" color="#fff">${fn()}</svg>`);await p.screenshot({path:`${OUT}/icon-${n.toLowerCase().replace(/ /g,'-')}.png`,omitBackground:true});}
 for(const [n,t,fn] of SQ){await p.setContent(css.replace('background:#14091c','background:transparent')+`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 400 400" color="#fff">${fn()}</svg>`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`${OUT}/square-${n}.png`,omitBackground:true});}
 await b.close();})();
