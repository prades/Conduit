s=open('poses.js').read(); s=s[:s.index("const POSES=[")]
def r(a,b,n=1):
    global s
    assert s.count(a)>=n,(s.count(a),a[:70])
    s=s.replace(a,b) if n>1 else s.replace(a,b,1)
# eyes that can look about (both rigs)
r("const eye=(w,cx,cy,r,top)=>F(w,'#fff8ea')","const eye=(w,cx0,cy0,r,top)=>{const cx=cx0+(opt.lx||0),cy=cy0+(opt.ly||0);return F(w,'#fff8ea')",2)
r("+ink(top,13,MV,.2,.1);\n","+ink(top,13,MV,.2,.1);};\n",2)
# the turned rig's tail swings from its root, and can carry a can
r(" o+=part(tl,FU,[[[1040,930]"," o+=`<g transform=\"rotate(${opt.tail||0} 700 1040)\">`+(opt.tailcan?can(948,470,.8,16):'')+part(tl,FU,[[[1040,930]")
r("'rgba(20,10,50,.6)'),14,K);\n // shoulders turned away","'rgba(20,10,50,.6)'),14,K)+`</g>`;\n // shoulders turned away")
common=r''' const lidF=(xi,yi,xo,yo,t0,t1,b0,b1,v)=>{const m0=t0+(b0-t0)*v,m1=t1+(b1-t1)*v,tp=Math.min(t0,t1)-12;return F([[xi-10,yi+2,1],[xi-4,tp,1],[xo+6,tp,1],[xo+10,yo+2,1],[xo-(xo-xi)*.3,m1],[xi+(xo-xi)*.3,m0]],MK)+ink([[xi-6,yi],[xi+(xo-xi)*.3,m0],[xo-(xo-xi)*.3,m1],[xo+6,yo]],11,LID,.2,.1);};
 const lens=(P)=>part(P,'#14091c',F(P.map(p=>[p[0],p[1]+50]),'#3a1d6e')+`<g transform="rotate(-24 ${P[0][0]} ${P[0][1]})"><rect x="${P[0][0]-300}" y="${P[0][1]+2}" width="700" height="13" fill="#f2418f"/><rect x="${P[0][0]-300}" y="${P[0][1]+24}" width="700" height="6" fill="#17b6c9"/></g>`,11,K);
'''
front=common+r''' // the smooth hustler's things: lids half down, shades pushed up into his crest (sh: 0 up, 1 down over his eyes), a toothpick
 if(opt.lid||opt.wink)o+=lidF(560,526,742,500,494,486,548,540,opt.wink?1:opt.lid)+(opt.lid?lidF(452,530,308,528,498,500,550,552,opt.lid):'');
 if(opt.wink)o+=ink([[580,546],[566,566]],7,LID)+ink([[632,556],[630,578]],7,LID)+ink([[692,546],[706,566]],7,LID);
 if(opt.smirk)o+=F([[404,648],[468,664],[520,654],[586,634],[656,588],[652,668],[604,732],[524,760],[452,742],[410,690]],CR)+F([[560,660],[652,600],[648,668],[604,732],[524,760],[560,720]],CS)+F([[598,648],[614,700,1],[634,630]],'#fffbe8')+ring([[598,648],[614,700,1],[634,630]],6,K)+ink([[394,644],[414,658],[468,672],[520,662],[586,642],[650,598],[672,574]],17,K,.25,.25)+ink([[470,722],[524,734],[580,716]],8,CS);
 if(opt.bite)o+=can(540,706,.92,96)+F([[430,676],[452,736,1],[476,690]],'#fffbe8')+ring([[430,676],[452,736,1],[476,690]],6,K)+F([[596,652],[616,716,1],[640,638]],'#fffbe8')+ring([[596,652],[616,716,1],[640,638]],6,K)+ink([[394,644],[414,658],[468,672],[520,662],[586,642],[650,598],[672,574]],17,K,.25,.25);
 if(opt.pick!=null&&!opt.bite)o+=`<g transform="translate(606 652) rotate(${12+opt.pick})"><path d="M0 -7L176 -4L198 0L176 4L0 7Z" fill="#f4dca0" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M20 2L160 1" stroke="#c9a05c" stroke-width="2.5"/></g>`+ink([[596,628],[618,642],[616,660]],9,K);
 if(opt.sh!=null){const t=opt.sh;o+=`<g transform="translate(0 ${262*t}) rotate(${-3*(1-t)} 520 250)">`+ink([[498,238],[520,230],[542,238]],13,K,.6,.6)+lens([[322,204,1],[504,220,1],[496,298],[380,306],[312,262,1]])+lens([[536,220,1],[718,204,1],[728,262,1],[660,306],[544,298]])+ink([[332,220],[420,222],[496,230]],5,'#8a5cd0',.3,.3)+ink([[544,230],[620,222],[708,220]],5,'#8a5cd0',.3,.3)+`</g>`;}
 return o;}
'''
turned=common+r''' if(opt.lid||opt.wink)o+=lidF(532,516,720,470,486,474,538,524,opt.wink?1:opt.lid)+(opt.lid?lidF(478,504,372,500,472,474,520,520,opt.lid):'');
 if(opt.wink)o+=ink([[560,536],[546,556]],7,LID)+ink([[612,548],[610,570]],7,LID)+ink([[672,536],[686,556]],7,LID);
 if(opt.smirk)o+=F([[246,640],[330,662],[440,684],[540,678],[646,628],[642,706],[570,764],[452,784],[346,760],[280,706]],CR)+F([[440,720],[560,704],[646,640],[640,740],[560,790],[450,800]],CS)+F([[296,664],[314,724,1],[344,680]],'#fffbe8')+ring([[296,664],[314,724,1],[344,680]],6,K)+ink([[238,626],[258,644],[330,670],[440,692],[540,686],[640,638],[668,606]],17,K,.25,.25)+ink([[380,760],[450,776],[540,764]],8,CS);
 if(opt.can)o+=can(352,424,.86,-7)+ink([[262,552],[330,536],[420,524]],12,K,.3,.3);
 if(opt.pick!=null)o+=`<g transform="translate(372 690) rotate(${158+opt.pick})"><path d="M0 -7L176 -4L198 0L176 4L0 7Z" fill="#f4dca0" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M20 2L160 1" stroke="#c9a05c" stroke-width="2.5"/></g>`+ink([[352,670],[372,688],[396,694]],9,K);
 if(opt.sh!=null){const t=opt.sh;o+=`<g transform="translate(${-8*t} ${258*t}) rotate(${4*(1-t)} 560 250)">`+ink([[762,214],[836,238],[852,266]],13,K,.6,.3)+ink([[520,238],[532,230],[544,236]],13,K,.6,.6)+lens([[386,228,1],[524,208,1],[528,282],[440,298],[376,268,1]])+lens([[538,206,1],[766,186,1],[784,256],[706,298],[558,290,1]])+ink([[396,240],[460,228],[516,222]],5,'#8a5cd0',.3,.3)+ink([[546,218],[650,206],[756,202]],5,'#8a5cd0',.3,.3)+`</g>`;}
 return o;}
'''
i=s.index(" const LID='#c9b8ea';"); j=s.index(" return o;}",i)+len(" return o;}")
s=s[:i]+" const LID='#c9b8ea';\n"+front[:-1]+s[j:]
i=s.index(" const LID='#c9b8ea';",i+500); j=s.index(" return o;}",i)+len(" return o;}")
s=s[:i]+" const LID='#c9b8ea';\n"+turned[:-1]+s[j:]
s=s.replace("const {chromium}=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs'),OUT=process.argv[2];fs.mkdirSync(OUT,{recursive:true});","const {chromium}=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs');")
s+="\nmodule.exports={chromium,fs,F,ink,part,clip,ring,feather,spl,manF,manT,can,splash,brush,drip,grime,wear,R,seed:v=>{sd=v;},resetId:()=>{id=0;}};\n"
open('rig.js','w').write(s)
