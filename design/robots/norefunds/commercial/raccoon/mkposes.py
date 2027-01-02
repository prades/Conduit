a=open('rac2.js').read(); b=open('rac3.js').read()
helpers=b[:b.index("function man(){")]
mF=a[a.index("function man(){"):a.index("// the machine, drawn")].replace("function man(){","function manF(opt={}){",1)
mT=b[b.index("function man(){"):b.index("// the machine, drawn")].replace("function man(){","function manT(opt={}){",1)
def rep(s,x,y):
    assert x in s,x[:60]; return s.replace(x,y,1)
# the can in his tail goes in before the tail

endF=r''' const LID='#c9b8ea';
 if(opt.lids)o+=F([[556,528],[604,490],[668,480],[746,498],[704,516],[640,520],[588,528]],MK)+ink([[560,528],[608,520],[668,514],[740,500]],12,LID,.2,.1)+F([[302,528],[346,496],[406,494],[456,530],[410,524],[352,524]],MK)+ink([[308,526],[352,522],[408,522],[450,530]],11,LID,.2,.1);
 if(opt.wink)o+=F([[554,528],[604,488],[668,478],[748,496],[708,548],[638,560],[578,552]],MK)+ink([[566,520],[620,548],[690,540],[738,504]],14,LID,.15,.15)+ink([[580,540],[566,560]],7,LID)+ink([[630,552],[628,574]],7,LID)+ink([[690,544],[704,564]],7,LID);
 if(opt.smirk)o+=F([[404,648],[468,664],[520,654],[586,634],[656,588],[652,668],[604,732],[524,760],[452,742],[410,690]],CR)+F([[560,660],[652,600],[648,668],[604,732],[524,760],[560,720]],CS)+F([[598,648],[614,700,1],[634,630]],'#fffbe8')+ring([[598,648],[614,700,1],[634,630]],6,K)+ink([[394,644],[414,658],[468,672],[520,662],[586,642],[650,598],[672,574]],17,K,.25,.25)+ink([[470,722],[524,734],[580,716]],8,CS);
 if(opt.bite)o+=can(540,706,.92,96)+F([[430,676],[452,736,1],[476,690]],'#fffbe8')+ring([[430,676],[452,736,1],[476,690]],6,K)+F([[596,652],[616,716,1],[640,638]],'#fffbe8')+ring([[596,652],[616,716,1],[640,638]],6,K)+ink([[394,644],[414,658],[468,672],[520,662],[586,642],[650,598],[672,574]],17,K,.25,.25);
 return o;}
'''
endT=r''' const LID='#c9b8ea';
 if(opt.lids)o+=F([[526,520],[572,482],[638,468],[726,462],[694,502],[632,508],[572,518]],MK)+ink([[530,520],[576,512],[636,504],[716,474]],12,LID,.2,.1);
 if(opt.wink)o+=F([[524,520],[572,480],[638,466],[728,462],[694,532],[620,550],[558,544]],MK)+ink([[538,514],[598,544],[668,532],[716,484]],14,LID,.15,.15)+ink([[560,534],[546,554]],7,LID)+ink([[612,548],[610,570]],7,LID)+ink([[672,536],[686,556]],7,LID);
 if(opt.can)o+=can(352,424,.86,-7)+ink([[262,552],[330,536],[420,524]],12,K,.3,.3);
 if(opt.smirk)o+=F([[246,640],[330,662],[440,684],[540,678],[646,628],[642,706],[570,764],[452,784],[346,760],[280,706]],CR)+F([[440,720],[560,704],[646,640],[640,740],[560,790],[450,800]],CS)+F([[296,664],[314,724,1],[344,680]],'#fffbe8')+ring([[296,664],[314,724,1],[344,680]],6,K)+ink([[238,626],[258,644],[330,670],[440,692],[540,686],[640,638],[668,606]],17,K,.25,.25)+ink([[380,760],[450,776],[540,764]],8,CS);
 return o;}
'''
i=mF.rindex(" return o;}"); mF=mF[:i]+endF; i=mT.rindex(" return o;}"); mT=mT[:i]+endT
g=lambda s,x,y:s[s.index(x):s.index(y)]
tools=g(a," const splash=(",' const dots=')+g(a," // HALFTONE"," const edge=")
main=r'''
// a RE-FRESH can, inked
function can(x,y,s,rot){const K='#0c0610';return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">`+part([[-62,-104,1],[62,-104,1],[66,104,1],[-66,104,1]],'#e8263c',F([[10,-110],[70,-110],[70,110],[24,110]],'#8a0f2c')+F([[-66,-110],[-40,-110],[-40,110],[-66,110]],'#ff8a7a')+F([[-70,-40],[70,-40],[70,40],[-70,40]],'#fff6e6')+F([[16,-40],[70,-40],[70,40],[28,40]],'#cdb9d9')+`<text y="13" font-family="Dela" font-size="29" text-anchor="middle" fill="#14091c" textLength="118" lengthAdjust="spacingAndGlyphs">RE-FRESH</text>`,12,K)+part([[-62,-104,1],[-50,-126],[50,-126],[62,-104,1]],'#c9d0ea',F([[0,-130],[70,-130],[70,-100],[10,-100]],'#6a6a90'),10,K)+part([[-66,104,1],[66,104,1],[54,122],[-54,122]],'#8d93b0','',10,K)+`</g>`;}
const POSES=[
 ['THE LOOK',()=>manT(),'translate(-40 40) rotate(5 520 560) scale(.80)',['#ffe9a0','#f7a82a','#d8401a','#6a1020'],'#e0184e'],
 ['LEANS IN',()=>manT({lids:1}),'translate(1010 150) scale(-1.02 1.02) rotate(-14 520 560)',['#c8fff0','#2fc7b7','#14707c','#0c2a44'],'#f7a82a'],
 ['UPSIDE DOWN',()=>manF({wink:1}),'translate(780 890) rotate(180) scale(.7)',['#ffd0e8','#f2418f','#a01860','#3a0a3c'],'#17b6c9'],
 ['THE PEEK',()=>manF({lids:1}),'translate(-70 270) rotate(-4 520 560) scale(.9)',['#fff6b0','#ffd21f','#f08a1c','#7a2a10'],'#e0184e'],
 ['THE WINK',()=>manF({wink:1}),'translate(-30 60) rotate(9 520 560) scale(.80)',['#e6d6ff','#8a5cd0','#4a2a90','#1a0d3c'],'#f7a82a'],
 ['HAVE ONE',()=>manT({can:1,smirk:1,lids:1}),'translate(-70 170) rotate(-10 520 560) scale(.76)',['#ffe9a0','#f7a82a','#d8401a','#6a1020'],'#17b6c9'],
 ['DOWN HIS NOSE',()=>manT({lids:1,smirk:1}),'translate(880 -30) scale(-.86 .86) rotate(22 520 560)',['#d8ffb0','#7ad83a','#2a8a3a','#0c3a2a'],'#e0184e'],
 ['IN YOUR FACE',()=>manF(),'translate(-420 -380) scale(1.5)',['#ffd0d0','#f2462c','#a0181c','#3a0a14'],'#ffd21f'],
 ['THE SMIRK',()=>manF({smirk:1,lids:1}),'translate(850 60) scale(-.8 .8) rotate(8 520 560)',['#c8f0ff','#3a9ae0','#1a4a9a','#0c1a4a'],'#f2418f'],
 ['MINE',()=>manF({bite:1}),'translate(-40 50) rotate(-7 520 560) scale(.82)',['#ffe9a0','#f7a82a','#d8401a','#6a1020'],'#e0184e']];
(async()=>{const bw=await chromium.launch(),p=await bw.newPage({viewport:{width:800,height:900},deviceScaleFactor:1});const f=fs.readFileSync('/home/user/Conduit/fonts/makers/dela-gothic-one.woff2').toString('base64');
 const only=process.argv[3]?process.argv[3].split(',').map(Number):null;
 for(let n=0;n<POSES.length;n++){if(only&&!only.includes(n+1))continue;const [name,draw,tf,c,acc]=POSES[n];id=0;
  const edge=(x,y)=>{const d=Math.hypot((x-400)/400,(y-450)/450);return Math.min(.92,Math.max(0,(d-.6)*1.3));};
  const halfP=(pitch,ang,col,rad)=>{let o='';const ca=Math.cos(ang),sa=Math.sin(ang);for(let v=-50;v<50;v++)for(let u=-50;u<50;u++){const x=400+(u*ca-v*sa)*pitch,y=450+(u*sa+v*ca)*pitch;if(x<-20||x>820||y<-20||y>920)continue;const q=rad(x,y);if(q>.06)o+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(q*pitch*.74).toFixed(1)}"/>`;}return `<g fill="${col}">${o}</g>`;};
  const S=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 900" width="800" height="900"><defs>${grime}<radialGradient id="hot" cx=".5" cy=".48" r=".75"><stop offset="0" stop-color="${c[0]}"/><stop offset=".32" stop-color="${c[1]}"/><stop offset=".7" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[3]}"/></radialGradient></defs><rect width="800" height="900" fill="url(#hot)"/>`
   +Array.from({length:22},(_,i)=>{const a=i/22*6.283+n+(i*7%5)*.03,w=.012+((i*37)%11)*.005;return `<path d="M${400+Math.cos(a)*230} ${440+Math.sin(a)*230}L${400+Math.cos(a-w)*900} ${440+Math.sin(a-w)*900}L${400+Math.cos(a+w)*900} ${440+Math.sin(a+w)*900}Z" fill="#fff" opacity=".3"/>`;}).join('')
   +halfP(24,.5,acc,(x,y)=>edge(x+12,y+9)*.8)+halfP(24,.5,'#14091c',(x,y)=>edge(x,y))
   +`<g transform="translate(400 450) rotate(${n*37}) scale(.5) translate(-780 -460)">${splash(780,460,.78,'#0c0612',11+n)}</g>`+halfP(14,.5,c[1],(x,y)=>{const d=Math.hypot((x-400)/330,(y-450)/300);return d<.98&&d>.5?(d-.5)*1.9:0;})
   +`<g transform="translate(0 ${n%2?560:130}) scale(.5)">${brush([[20,200],[400,80+n*9],[900,160],[1580,40]],190,'#0c0612',5+n)}</g><g transform="translate(0 ${n%2?90:610}) scale(.5)">${brush([[60,120],[500,200],[1100,120],[1560,210]],80,acc,13+n)}</g>`
   +drip(60+n*13,0,120+n*17%90,6,'#0c0612')+drip(720-n*11,0,90+n*29%120,7,'#0c0612')
   +`<g style="filter:drop-shadow(12px 10px 0 ${acc}) drop-shadow(-5px -4px 0 #14091c)"><g filter="url(#rough)"><g transform="${tf}">${draw()}</g></g></g>`
   +wear.replace(/width="1600" height="900"/g,'width="800" height="900"')
   +`<g transform="translate(22 22) skewX(-8)"><rect width="${64+name.length*25.5}" height="62" fill="#14091c"/><rect x="-5" y="-5" width="62" height="72" fill="${acc}" stroke="#14091c" stroke-width="6"/><text x="26" y="47" font-family="Dela" font-size="40" text-anchor="middle" fill="#14091c">${n+1}</text><text x="72" y="44" font-family="Dela" font-size="30" fill="#fff6e6">${name}</text></g><rect x="4" y="4" width="792" height="892" fill="none" stroke="#14091c" stroke-width="8"/></svg>`;
  await p.setContent(`<style>@font-face{font-family:Dela;src:url(data:font/woff2;base64,${f})}body{margin:0;background:#14091c}</style>${S}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);await p.screenshot({path:`${OUT}/${String(n+1).padStart(2,'0')}.png`});}
 await bw.close();})();
'''
open('poses.js','w').write(helpers+mF+"\n"+mT+"\n"+tools.replace("\n const ","\nconst ")+main)
