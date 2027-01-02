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
// 2 THE TURN, polished (the owner's pick, square C): a shorter snout, a bigger mask, the notch in his ear, his crest
const TURN=()=>icon([[[102,52],[84,14,1],[70,54],[56,76],[38,84,1],[50,97],[40,111],[23,122],[12,136],[18,153,1],[44,163],[70,175],[98,181],[122,173],[152,188,1],[146,161],[182,161,1],[163,139],[198,124,1],[171,108],[169,72],[178,20,1],[167,28,1],[163,43,1],[153,36,1],[140,52],[126,28,1],[117,52]],...tails(173,66)],
 [[[96,112],[108,88],[140,80],[180,104,1],[150,129],[114,131]],[[90,108],[82,90],[66,88],[53,102,1],[67,117],[86,117]],ell(17,138,11,10)],
 [[[110,113,1],[122,101],[140,99],[151,106,1],[135,118],[120,119]],[[64,104,1],[71,97],[80,99],[84,106,1],[75,110]]],[['M60 73Q112 50 169 64',9],['M28 156Q66 168 100 161Q119 156 125 140',6.5]]);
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
// THE LOGO: the owner's square C
const LOGO=()=>`<g transform="translate(90 18) scale(1.1)">${TURN()}</g><g transform="translate(200 296) skewX(-8)" font-family="Dela" text-anchor="middle" fill="currentColor"><text font-size="59" textLength="344" lengthAdjust="spacingAndGlyphs">NO REFUNDS</text></g><path d="M30 316H374L370 328H26Z" fill="currentColor"/><g transform="translate(200 368) skewX(-8)" font-family="Dela" fill="currentColor">${'RE-FRESH'.split('').map((c,i)=>`<text x="${-149+i*42.6}" font-size="31" text-anchor="middle">${c}</text>`).join('')}</g>`;
// the same lying down, for a strip
const WIDE=()=>`<g transform="translate(6 6) scale(.74)">${TURN()}</g><g transform="translate(176 84) skewX(-8)" font-family="Dela" fill="currentColor"><text font-size="58" textLength="380" lengthAdjust="spacingAndGlyphs">NO REFUNDS</text></g><path d="M170 100H562L559 110H167Z" fill="currentColor"/><g transform="translate(176 142) skewX(-8)" font-family="Dela" fill="currentColor">${'RE-FRESH'.split('').map((c,i)=>`<text x="${16+i*50}" font-size="27" text-anchor="middle">${c}</text>`).join('')}</g>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1600,height:1000},deviceScaleFactor:2});const f=fs.readFileSync('/home/user/Conduit/fonts/makers/dela-gothic-one.woff2').toString('base64'),css=`<style>@font-face{font-family:Dela;src:url(data:font/woff2;base64,${f})}body{margin:0;background:#14091c;font-family:Dela;color:#fff6e6}</style>`;
 const sq=(x,y,w,bg,fg,r=0)=>`<g transform="translate(${x} ${y})"><rect width="${w}" height="${w}" rx="${r}" fill="${bg}"/><svg width="${w}" height="${w}" viewBox="-14 -14 428 428" color="${fg}">${LOGO()}</svg></g>`;
 const ic=(x,y,w,bg,fg,r)=>`<g transform="translate(${x} ${y})"><rect width="${w}" height="${w}" rx="${r}" fill="${bg}"/><svg width="${w}" height="${w}" viewBox="-26 -26 252 252" color="${fg}">${TURN()}</svg></g>`;
 const lab=(t,x,y)=>`<text x="${x}" y="${y}" font-family="Dela" font-size="20" fill="#8d7fb0">${t}</text>`;
 let S=`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000"><rect width="1600" height="1000" fill="#14091c"/><text x="40" y="52" font-family="Dela" font-size="30" fill="#fff6e6">NO REFUNDS: THE LOGO</text>`
  +`<rect x="40" y="80" width="600" height="600" fill="#1d1030" stroke="#3a2a55" stroke-width="2"/><svg x="40" y="80" width="600" height="600" viewBox="-14 -14 428 428" color="#fff6e6">${LOGO()}</svg>`
  +sq(680,80,290,'#e0184e','#fff')+sq(990,80,290,'#17b6c9','#fff')+sq(1300,80,260,'#f7a82a','#14091c')
  +sq(680,390,290,'#fff6e6','#14091c')+sq(990,390,290,'#14091c','#f7a82a')+`<rect x="990" y="390" width="290" height="290" fill="none" stroke="#3a2a55" stroke-width="2"/>`
  +lab('SMALL',1300,372)+sq(1300,390,120,'#1d1030','#fff6e6')+sq(1436,390,72,'#1d1030','#fff6e6')+sq(1522,390,40,'#1d1030','#fff6e6')
  +lab('THE ICON ALONE',1300,548)+ic(1300,562,96,'#e0184e','#fff',22)+ic(1410,562,64,'#17b6c9','#fff',15)+ic(1488,562,40,'#fff6e6','#14091c',10)+ic(1540,562,24,'#1d1030','#fff6e6',6)
  +lab('LYING DOWN, FOR A STRIP',40,726)+`<rect x="40" y="740" width="640" height="190" fill="#1d1030" stroke="#3a2a55" stroke-width="2"/><svg x="56" y="756" width="600" height="160" viewBox="0 0 580 160" color="#fff6e6">${WIDE()}</svg><rect x="700" y="740" width="420" height="124" fill="#e0184e"/><svg x="712" y="750" width="396" height="106" viewBox="0 0 580 160" color="#fff">${WIDE()}</svg></svg>`;
 await p.setContent(css+S);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:`${OUT}/logo-sheet.png`});
 const alone=async(name,w,h,vb,body)=>{await p.setViewportSize({width:w,height:h});await p.setContent(css.replace('background:#14091c','background:transparent')+`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" color="#fff">${body}</svg>`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`${OUT}/${name}.png`,omitBackground:true});fs.writeFileSync(`${OUT}/${name}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" color="#fff">${body}</svg>`);};
 await alone('norefunds-logo-white',512,512,'-14 -14 428 428',LOGO());await alone('norefunds-icon-white',512,512,'-26 -26 252 252',TURN());await alone('norefunds-logo-wide-white',1160,320,'0 0 580 160',WIDE());
 await b.close();})();
