// A RACCOON AS A 90s ARCADE FIGHTER'S POSTER (the owner, 2027-01-02: "I wanted you to make a racoon with that art style") (the owner, 2027-01-02: "Street fighter art"): node sf.js <out dir>. Inked lines that swell and taper, flat cel paint in two tones with a rim of sunset, a painted beach behind.
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs');
const C={skin:'#f0ab7c',skinS:'#c9735c',skinL:'#ffd9a4',skinI:'#5a2016',hair:'#3b1a63',hairS:'#0d0516',hairL:'#8a45c8',hairI:'#0a0410',band:'#ffc93a',bandS:'#d98a2b',pink:'#f2418f',pinkS:'#b52670',teal:'#1fb5ad',tealS:'#13767f',blue:'#2f74d0',blueS:'#173a80',blueL:'#8fd0ff',ink:'#0c0612'};
// a smooth line through points; [x,y,1] is a corner
const spl=(P,closed)=>{const segs=[];let Q=P.slice();if(closed){let k=Q.findIndex(p=>p[2]);if(k<0){const n=Q.length,o=[];for(let i=0;i<n;i++)o.push(...cat(Q[(i-1+n)%n],Q[i],Q[(i+1)%n],Q[(i+2)%n]));return o;}Q=[...Q.slice(k),...Q.slice(0,k),Q[k]];}let cur=[Q[0]];for(let i=1;i<Q.length;i++){cur.push(Q[i]);if(Q[i][2]&&i<Q.length-1){segs.push(cur);cur=[Q[i]];}}segs.push(cur);const o=[];for(const s of segs)for(let i=0;i<s.length-1;i++)o.push(...cat(s[i-1]||s[i],s[i],s[i+1],s[i+2]||s[i+1]));o.push(Q[Q.length-1]);return o;};
const cat=(a,b,c,d)=>{const o=[];for(let i=0;i<14;i++){const t=i/14,t2=t*t,t3=t2*t;o.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3)));}return o;};
const D=P=>'M'+P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L'),sh=P=>D(spl(P,1))+'Z',F=(P,f,x='')=>`<path d="${typeof P==='string'?P:sh(P)}" fill="${f}" ${x}/>`;
// ink: a line that swells in the middle and dies at its ends (w, how fat; a and b, how much is left at each end)
const ink=(P,w,c,a=.12,b=.12,closed)=>{const S=spl(P,closed),n=S.length,L=[],R=[];let len=[0];for(let i=1;i<n;i++)len.push(len[i-1]+Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1]));const T=len[n-1]||1;for(let i=0;i<n;i++){const p=S[Math.max(0,i-1)],q=S[Math.min(n-1,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],m=Math.hypot(dx,dy)||1,u=len[i]/T,e=closed?.72+.28*Math.sin(u*12.6+1):Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,u))),.55),k=w/2*(closed?e:Math.max(e,u<.5?a:b));L.push([S[i][0]-dy/m*k,S[i][1]+dx/m*k]);R.unshift([S[i][0]+dy/m*k,S[i][1]-dx/m*k]);}return closed?`<path d="${D(L)}Z${D(R)}Z" fill-rule="evenodd" fill="${c}"/>`:`<path d="${D([...L,...R])}Z" fill="${c}"/>`;};
let id=0;const clip=(P,inner)=>{const k='k'+id++;return `<clipPath id="${k}"><path d="${typeof P==='string'?P:sh(P)}"/></clipPath><g clip-path="url(#${k})">${inner}</g>`;};
const ring=(P,w,c)=>{let o=`<path d="${sh(P)}" fill="none" stroke="${c}" stroke-width="${w*.62}" stroke-linejoin="round"/>`,k=P.findIndex(p=>p[2]);if(k<0)return o.replace(/stroke-width="[^"]+"/,`stroke-width="${w*.95}"`);const Q=[...P.slice(k),...P.slice(0,k),P[k]];let cur=[Q[0]];for(let i=1;i<Q.length;i++){cur.push(Q[i]);if(Q[i][2]){if(cur.length>2)o+=ink(cur.map(p=>[p[0],p[1]]),w*1.2,c,.3,.3);cur=[Q[i]];}}return o;};
const part=(P,f,inner,w,c)=>F(P,f)+(inner?clip(P,inner):'')+ring(P,w,c);

// brush spikes: a row of tapering strokes off the edge of a shadow into the light (dx, dy: which way; every stroke its own length)
let sd=3;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const feather=(P,dx,dy,n,w,c)=>{const S=spl(P),o=[];for(let i=0;i<n;i++){const u=(i+.5)/n*(S.length-1),a=S[u|0],b=S[Math.min(S.length-1,(u|0)+1)],k=u%1,x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k,l=(.45+R()*.75),h=w*(.7+R()*.6),tx=b[0]-a[0],ty=b[1]-a[1],m=Math.hypot(tx,ty)||1;o.push(`M${x-tx/m*h} ${y-ty/m*h}Q${x+dx*l*.5} ${y+dy*l*.5-3} ${x+dx*l} ${y+dy*l}Q${x+dx*l*.45+3} ${y+dy*l*.45+4} ${x+tx/m*h} ${y+ty/m*h}Z`);}return `<path d="${o.join('')}" fill="${c}"/>`;};
// ROUND 2 (after the first judging, 2027-01-02): no crest, two round ears, a shorter snout and a wider head, one unbroken black mask with a white brow over it,
// the band's tails flat ribbons with forked ends, a fat ragged tail with wide rings standing clear of his head, three cheek points a side, a closed lopsided smirk,
// shades black with one white slash, no dots on him, one hard shadow tone and spotted black, a heavy outer line
const PAL={K:'#0c0610',FU:'#949ab4',FS:'#5b5d84',FL:'#d3d9ee',CR:'#fff6e6',CS:'#c6b9d6',MK:'#120a1a',EDGE:'#6f7ff5',RIM:'#ffffff',LID:'#3b3358'};
const shp=(d,fill,inner,w)=>`<path d="${d}" fill="${fill}"/>`+(inner?clip(d,inner):'')+`<path d="${d}" fill="none" stroke="${PAL.K}" stroke-width="${w}" stroke-linejoin="round"/>`;
const opn=C=>{const P=[C[0],...C,C[C.length-1]],o=[];for(let i=1;i<P.length-2;i++)for(let k=0;k<12;k++){const t=k/12,a=P[i-1],b=P[i],c=P[i+1],d=P[i+2],f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)]);}o.push(C[C.length-1].slice(0,2));return o;};
const rail=C=>{const S=opn(C),n=S.length,o=[];for(let i=0;i<n;i++){const p=S[Math.max(0,i-1)],q=S[Math.min(n-1,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],m=Math.hypot(dx,dy)||1;o.push([S[i][0],S[i][1],-dy/m,dx/m,dx/m,dy/m]);}return o;};
const pts=A=>A.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');
// a flat ribbon of one width, its end forked
const ribbon=(C,w,a,b,flip)=>{const S=rail(C),L=S.map(p=>[p[0]+p[2]*w/2,p[1]+p[3]*w/2]),Rr=S.map(p=>[p[0]-p[2]*w/2,p[1]-p[3]*w/2]),e=S[S.length-1],d='M'+pts(L)+`L${(e[0]-e[4]*w*.62).toFixed(1)} ${(e[1]-e[5]*w*.62).toFixed(1)}L`+pts(Rr.reverse())+'Z',mid='M'+pts(S);
 return shp(d,a,`<path d="${mid}" fill="none" stroke="${b}" stroke-width="${w*.34}"/><path d="M${pts(S.map(p=>[p[0]-p[2]*w*.36*(flip?-1:1),p[1]-p[3]*w*.36*(flip?-1:1)]))}" fill="none" stroke="rgba(120,40,10,.45)" stroke-width="${w*.3}"/>`,8);};
// the tail: fat, its edge ragged, wide black rings, a black tip
const tail2=(C,wid)=>{const S=rail(C),n=S.length,W=u=>wid*(1-.62*u)*(u>.88?Math.max(.2,Math.sqrt(Math.max(0,1-Math.pow((u-.88)/.12,2)))):1),L=[],Rr=[];
 for(let i=0;i<n;i++){const u=i/(n-1),z=0,h=W(u)/2;L.push([S[i][0]+S[i][2]*(h+z),S[i][1]+S[i][3]*(h+z)]);Rr.push([S[i][0]-S[i][2]*(h+z),S[i][1]-S[i][3]*(h+z)]);}
 const d='M'+pts(L)+'L'+pts(Rr.slice().reverse())+'Z';let in_=`<path d="M${pts(S)}L${pts(L.slice().reverse())}Z" fill="${PAL.FS}"/><path d="M${pts(S)}L${pts(L.slice().reverse())}Z" fill="url(#ht)"/>`;
 for(const u of [.1,.26,.42,.58,.74])in_+=`<path d="M${pts(S.slice(Math.round((u-.035)*(n-1)),Math.round((u+.035)*(n-1))+1))}" fill="none" stroke="${PAL.MK}" stroke-width="${wid*1.5}"/>`;
 in_+=`<path d="M${pts(S.slice(Math.round(.89*(n-1))))}" fill="none" stroke="${PAL.MK}" stroke-width="${wid*1.5}"/>`;
 return shp(d,PAL.FU,in_,9);};
const lens2=P=>{const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cy=P.reduce((a,p)=>a+p[1],0)/P.length,Q=P.map(p=>[cx+(p[0]-cx)*.8,cy+(p[1]-cy)*.72,p[2]]);return part(P,PAL.K,'',11,PAL.K)+F(Q,'#19c2c9')+clip(Q,`<rect x="${cx-200}" y="${cy+4}" width="400" height="200" fill="#f2418f"/><g transform="rotate(-32 ${cx} ${cy})"><rect x="${cx-300}" y="${cy-16}" width="600" height="22" fill="#fff"/><rect x="${cx-300}" y="${cy+18}" width="600" height="7" fill="#fff"/></g>`);};
const lid2=(xi,yi,xo,yo,t0,t1,b0,b1,v)=>{const m0=t0+(b0-t0)*v,m1=t1+(b1-t1)*v,tp=Math.min(t0,t1)-14;return F([[xi-10,yi+2,1],[xi-4,tp,1],[xo+6,tp,1],[xo+10,yo+2,1],[xo-(xo-xi)*.3,m1],[xi+(xo-xi)*.3,m0]],PAL.MK)+ink([[xi-6,yi],[xi+(xo-xi)*.3,m0],[xo-(xo-xi)*.3,m1],[xo+6,yo]],12,PAL.LID,.3,.15);};
const eye2=(w,cx,cy,r,opt)=>{cx+=opt.lx||0;cy+=opt.ly||0;return F(w,'#fff8ea')+clip(w,`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#063a2c"/><circle cx="${cx}" cy="${cy+3}" r="${r*.78}" fill="#1cd690"/><path d="M${cx-r*.6} ${cy+r*.35}A${r*.7} ${r*.7} 0 0 0 ${cx+r*.6} ${cy+r*.35}A${r} ${r} 0 0 1 ${cx-r*.6} ${cy+r*.35}" fill="#d0ffe4"/><ellipse cx="${cx}" cy="${cy}" rx="${r*.30}" ry="${r*.48}" fill="#060208"/><rect x="${cx-r*.52}" y="${cy-r*.42}" width="${r*.34}" height="${r*.34}" fill="#fff"/>`);};
const OUT_=`<defs><pattern id="ht" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="7" cy="7" r="3.8" fill="#120a1a" opacity=".6"/></pattern><filter id="ol" x="-12%" y="-12%" width="124%" height="124%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="a"/><feMorphology in="SourceAlpha" operator="dilate" radius="7"/><feOffset dx="4" dy="5" result="b"/><feMerge result="m"><feMergeNode in="a"/><feMergeNode in="b"/></feMerge><feColorMatrix in="m" values="0 0 0 0 .047  0 0 0 0 .024  0 0 0 0 .063  0 0 0 1 0"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
const crest2=dx=>`<g transform="translate(${dx} 0)">`+[[[500,300,1],[560,120,1],[620,290,1]],[[590,292,1],[680,96,1],[706,294,1]],[[680,300,1],[800,150,1],[780,320,1]]].map((P,i)=>part(P,'#6a44a8',F([[P[1][0],P[1][1],1],[P[2][0],P[2][1],1],[(P[0][0]+P[2][0])/2+14,P[2][1],1]],'#3a1d6e')+F([[P[0][0]+10,P[0][1],1],[P[1][0]-4,P[1][1]+40,1],[P[0][0]+34,P[0][1],1]],i==1?'#ff5c9c':'#9a78e0'),9,PAL.K)).join('')+`</g>`;
const MZ='<g transform="translate(45 0) scale(.93 1)">';
const pick2=(x,y,rot)=>`<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 -7L186 -4L210 0L186 4L0 7Z" fill="#f4dca0" stroke="${PAL.K}" stroke-width="6" stroke-linejoin="round"/><path d="M20 2L170 1" stroke="#c9a05c" stroke-width="2.5"/></g>`;
// his jacket in one piece (the owner, 2027-01-02: "His collar isn't even connected to his body"): the collar stands up behind his neck, the shoulders are one shape, his chest fur sits inside the lapels
const body2=(o,turn)=>{const {K,CR,CS,RIM}=PAL;
 // the collar, up, behind his neck
 o+=part([[250,900,1],[216,742,1],[330,770],[440,800],[440,900,1]],C.pink,F([[250,900,1],[216,742,1],[270,760,1],[300,900,1]],C.teal)+F([[330,770,1],[440,800,1],[440,900,1],[360,900,1]],C.pinkS),8,K)
   +part([[620,900,1],[620,800],[740,760],[852,724,1],[812,900,1]],C.pinkS,F([[790,740,1],[852,724,1],[812,900,1],[770,900,1]],C.tealS)+F([[620,800,1],[720,770,1],[700,900,1],[620,900,1]],'#5c0f3c'),8,K);
 // his shoulders
 const torso=[[40,1060,1],[110,950],[250,880],[390,848],[520,852],[650,848],[790,868],[900,920],[1010,980],[1060,1060,1]];
 o+=part(torso,C.teal,F([[560,800,1],[1100,800,1],[1100,1080,1],[610,1080,1]],C.tealS)+F([[560,800,1],[1100,800,1],[1100,1080,1],[610,1080,1]],'url(#ht)')+F([[40,1060,1],[110,950],[150,930,1],[124,1000,1],[100,1060,1]],RIM)+F([[930,934,1],[1010,980],[1060,1060,1],[1030,1060,1],[990,996,1]],RIM),8,K);
 // his chest fur, inside the jacket
 const rf=[[372,740,1],[330,880,1],[430,872],[520,1040,1],[610,872],[710,880,1],[676,740,1]];
 o+=part(rf,CR,F([[540,800,1],[760,730,1],[760,1000,1],[530,1050,1],[590,900,1]],CS)+F([[360,730,1],[700,730,1],[690,790,1],[600,818,1],[480,812,1],[380,782,1]],'#9c8fbb')+F([[360,730,1],[700,730,1],[690,790,1],[600,818,1],[480,812,1],[380,782,1]],'url(#ht)'),8,K);
 // the lapels, down from the collar, over the fur's edges
 o+=part([[250,884,1],[330,846],[420,900],[506,1060,1],[384,1060,1],[300,966]],C.pink,F([[330,846,1],[420,900],[506,1060,1],[452,1060,1],[372,930]],C.pinkS),8,K)
   +part([[792,868,1],[712,850],[622,900],[540,1060,1],[664,1060,1],[748,966]],C.pinkS,F([[712,850,1],[622,900],[540,1060,1],[590,1060,1],[668,930]],'#5c0f3c'),8,K);
 return o;};
const band2=(o,bd,stripe,kx,ky)=>{const {K,RIM}=PAL;
 o+=ribbon([[kx,ky+16],[kx+70,ky+76],[kx+170,ky+118],[kx+290,ky+112],[kx+400,ky+56],[kx+470,ky+60]],50,C.pink,C.band,1)+ribbon([[kx,ky-8],[kx+90,ky-50],[kx+200,ky-40],[kx+320,ky-86],[kx+430,ky-176],[kx+500,ky-200]],58,C.band,C.pink);
 o+=part(bd,C.band,ink(stripe,25,C.pink,1,1)+F([[kx-140,ky-70,1],[kx+40,ky-50,1],[kx+40,ky+70,1],[kx-90,ky+50,1],[kx-120,ky-10,1]],'rgba(120,40,10,.5)'),9,K)+part([[kx-34,ky-40],[kx+14,ky-46],[kx+34,ky-2],[kx+16,ky+42],[kx-28,ky+44],[kx-48,ky]],C.band,F([[kx-8,ky-52,1],[kx+42,ky-42,1],[kx+42,ky+58,1],[kx-18,ky+58,1],[kx+4,ky+8,1]],'#b85a14')+`<rect x="${kx-30}" y="${ky-30}" width="13" height="13" fill="#fff"/>`,9,K);return o;};
function manT(opt={}){const {K,FU,FS,FL,CR,CS,MK,EDGE,RIM}=PAL;let o='';sd=3;
 o+=`<g transform="rotate(${opt.tail||0} 900 1060)">`+(opt.tailcan?can(1318,586,.8,62):'')+tail2([[930,952],[1004,956],[1076,916],[1120,834],[1122,736],[1172,656],[1256,624]],176)+`</g>`;
 o=body2(o,1);if(opt.crest)o+=crest2(0);
 // ears: round, black inside, a white rim
 const ears=part([[372,336],[356,246],[392,176],[452,184],[484,250],[478,330]],FS,F([[390,330],[380,250],[404,206],[444,212],[462,256],[458,330]],'#4a3f6b'),9,K)+part([[668,330],[670,226],[722,150],[800,158],[834,200,1],[806,216,1],[846,236],[838,340]],FL,F([[692,330],[696,236],[734,184],[790,192],[818,246],[812,340]],'#4a3f6b')+F([[760,150,1],[800,158],[846,236],[838,340,1],[820,240],[790,180]],FS),9,K);o+=ears;
 const head=[[480,276],[404,300],[352,360],[326,430],[292,470,1],[334,500],[330,566],[362,660],[432,732],[522,762],[612,752],[700,738],[790,700],[900,716,1],[848,624],[956,586,1],[862,520],[852,420],[822,340],[760,290],[640,262],[552,262]];
 o+=part(head,FU,
   F([[480,270,1],[404,300],[352,360],[326,430],[262,466,1],[330,500],[330,566],[350,620,1],[372,500,1],[400,400,1],[500,300,1]],FL)+F([[352,360],[326,430],[262,466,1],[330,500,1],[316,466,1],[346,432,1],[372,366,1]],RIM)
  +F([[960,280,1],[770,290,1],[808,400,1],[776,470,1],[812,600,1],[744,704,1],[650,762,1],[960,900,1]],FS)+F([[960,280,1],[770,290,1],[808,400,1],[776,470,1],[812,600,1],[744,704,1],[650,762,1],[960,900,1]],'url(#ht)')
  +F([[500,276,1],[548,268,1],[552,330,1],[540,410,1],[512,440,1],[492,400,1]],FS)
  // the white brow, the mask under it in one piece
  +F([[336,442],[368,408],[430,398],[492,408],[530,414],[582,386],[672,352],[798,382],[872,460,1],[772,418],[662,404],[572,420],[522,432],[480,426],[420,420],[360,430]],CR)+F([[730,374,1],[794,392],[872,460,1],[790,424,1]],CS)
  +F([[330,470],[362,440],[420,432],[480,436],[520,442],[572,430],[662,414],[774,430],[892,528,1],[796,566],[692,596],[592,586],[532,546],[502,524],[442,544],[380,544],[332,512]],MK)
  +ink([[566,432],[662,415],[776,431],[850,486]],6,EDGE,.2,.1)+ink([[364,441],[420,433],[478,437]],5,EDGE,.2,.1)
  // planes: the cheekbone's break, the jaw's corner
  +ink([[712,604],[770,590],[820,566]],6,K,.5,.05)+ink([[640,704],[676,730],[700,742]],6,K,.5,.05)+ink([[840,640],[800,660]],5,K,.5,.05)+ink([[760,720],[736,700]],5,K,.5,.05)
  +F([[850,598,1],[956,586,1],[880,604,1]],RIM)+F([[800,702,1],[900,716,1],[816,720,1]],RIM)+F([[360,410,1],[456,374],[566,360],[694,366],[816,396,1],[816,422,1],[694,388],[566,380],[456,394],[360,432,1]],K),9,K);
 o+=eye2([[560,520,1],[596,492],[660,482],[732,490,1],[700,534],[640,548],[588,542]],642,514,34,opt)+eye2([[390,488,1],[414,462],[454,460],[488,484,1],[460,504],[416,506]],438,484,24,opt);
 const lv=opt.lid==null?.5:opt.lid;o+=lid2(556,522,738,488,478,478,550,550,opt.wink?1:lv)+lid2(490,486,386,490,460,460,504,506,lv)+ink([[750,372],[774,452],[782,524]],13,'#ff9ab6',.6,.2)+ink([[738,404],[782,394]],6,'#ff9ab6',.6,.6)+ink([[748,444],[794,436]],6,'#ff9ab6',.6,.6)+ink([[758,486],[802,480]],6,'#ff9ab6',.6,.6);const m0=o.length;
 if(opt.wink)o+=ink([[590,544],[578,564]],7,PAL.LID)+ink([[640,552],[640,574]],7,PAL.LID)+ink([[692,540],[706,558]],7,PAL.LID);
 // the jaw and the short snout
 const jaw=[[306,640,1],[318,690],[380,732],[470,746],[560,732],[622,684],[630,612,1],[552,664],[460,676],[370,664]];
 o+=part(jaw,CR,F([[430,690,1],[560,676,1],[630,612,1],[622,684],[560,732],[470,746],[420,740,1]],CS),8,K);
 const mz=[[502,518],[430,514],[360,528],[306,554,1],[288,596],[306,642,1],[370,666],[460,678],[552,666],[626,618,1],[608,568],[562,532]];
 o+=part(mz,CR,F([[306,632,1],[370,646,1],[460,658,1],[552,646,1],[616,606,1],[626,618,1],[552,666],[460,678],[370,666],[306,642,1]],CS)+F([[502,512,1],[430,508],[360,522],[312,544,1],[350,552,1],[430,536,1],[504,536,1]],FS)+F([[306,554,1],[290,596],[304,636,1],[316,598,1],[328,562,1]],RIM),9,K);
 o+=part([[282,566],[308,540],[346,544],[356,574],[330,602],[294,602]],K,`<rect x="300" y="552" width="20" height="14" fill="#fff"/>`,6,K);
 if(opt.smirk||opt.grin==null&&!opt.open)o+=ink([[298,632],[330,656],[400,674],[480,678],[560,662],[626,616],[654,582]],14,K,.3,.2)+F([[580,640,1],[600,706,1],[632,614,1]],'#ffb82a')+ring([[580,640,1],[600,706,1],[632,614,1]],5,K)+`<rect x="594" y="636" width="8" height="8" fill="#fff"/>`+ink([[662,560],[688,584],[690,612]],8,K);
 else{const mo=[[300,636,1],[370,662],[460,676],[552,664],[630,612,1],[624,676],[566,728],[462,744],[372,728],[316,690]];o+=F(mo,'#4d0f22')+clip(mo,F([[290,620,1],[370,662],[460,676],[552,664],[640,604,1],[628,644,1],[552,694,1],[460,706,1],[372,690,1],[304,660,1]],'#fffbe8')+F([[318,652,1],[334,708,1],[360,664,1]],'#fffbe8')+F([[566,660,1],[640,604,1],[628,644,1],[580,684,1]],CS)+F([[520,668,1],[556,662,1],[558,696,1],[524,702,1]],'#ffb82a')+F([[400,744,1],[450,716],[540,710],[590,722],[520,752]],'#e2566e')+[[404,672,704],[446,676,708],[486,676,706],[520,668,702],[556,662,696]].map(([x,a,b])=>ink([[x,a],[x+2,b]],5,K,.6,.6)).join(''));
  o+=ink([[288,622],[300,636],[370,662],[460,676],[552,664],[630,612],[656,582]],14,K,.3,.2)+ink([[300,636],[316,690],[372,728],[462,744],[566,728],[624,676],[630,614]],11,K,.3,.3)+ink([[662,560],[688,584],[690,612]],8,K);}
 let wh='';for(const [y,d] of [[604,-26],[624,-4],[644,18]])wh+=ink([[318,y+14],[220,y+d*.6+10],[130,y+d+26]],5,K,.9,.05);
 for(const [x,y] of [[372,606],[396,622],[378,636],[430,620],[452,636]])o+=`<circle cx="${x}" cy="${y}" r="5" fill="${K}"/>`;
 if(opt.pick!=null)o+=pick2(372,672,158+opt.pick)+ink([[350,654],[372,670],[398,676]],9,K);
 o=o.slice(0,m0)+MZ+o.slice(m0)+'</g>';wh=MZ+wh+'</g>';
 o=band2(o,[[372,336,1],[450,300],[560,288],[684,294],[808,322,1],[816,396,1],[694,366],[566,360],[456,374],[360,410,1]],[[356,374],[452,336],[562,323],[690,329],[818,358]],800,344);
 if(opt.sh!=null){const t=opt.sh;o+=`<g transform="translate(${-6*t} ${258*t+4*(1-t)}) rotate(${3*(1-t)} 560 250) translate(560 250) scale(${1.02-.02*t}) translate(-560 -250)">`+ink([[774,216],[840,240],[858,270]],14,K,.6,.3)+ink([[522,240],[536,230],[550,238]],14,K,.6,.6)+lens2([[392,226,1],[526,204,1],[530,288],[440,306],[380,272,1]])+lens2([[544,202,1],[772,180,1],[792,258],[710,306],[562,296,1]])+`</g>`;}
 return OUT_+`<g filter="url(#ol)">${o}</g>`+wh;}
function manF(opt={}){const {K,FU,FS,FL,CR,CS,MK,EDGE,RIM}=PAL;let o='';sd=3;
 o+=`<g transform="rotate(${opt.tail||0} 900 1060)">`+tail2([[920,952],[994,956],[1066,916],[1110,834],[1112,736],[1162,656],[1246,624]],176)+`</g>`;
 o=body2(o,0);if(opt.crest)o+=crest2(-40);
 const ears=part([[300,344],[266,250],[296,166],[372,156],[424,220],[436,304]],FL,F([[314,330],[290,250],[312,194],[366,186],[402,232],[412,304]],'#4a3f6b'),9,K)+part([[740,344],[774,250],[770,214,1],[746,204,1],[752,178,1],[744,166],[668,156],[616,220],[604,304]],FS,F([[726,330],[750,250],[728,194],[674,186],[638,232],[628,304]],'#4a3f6b'),9,K);o+=ears;
 const head=[[520,262],[420,270],[340,320],[296,400],[290,470],[214,512,1],[280,580],[206,668,1],[320,700],[430,770],[520,784],[610,770],[720,700],[834,668,1],[760,580],[826,512,1],[750,470],[744,400],[700,320],[620,270]];
 o+=part(head,FU,
   F([[520,256,1],[420,270],[340,320],[296,400],[290,480],[196,500,1],[270,560],[176,612,1],[282,652],[300,700,1],[330,600,1],[350,460,1],[400,340,1]],FL)+F([[296,400],[290,480],[196,500,1],[270,560],[176,612,1],[262,596,1],[236,560,1],[272,520,1],[250,500,1],[304,470,1]],RIM)
  +F([[900,280,1],[690,300,1],[720,400,1],[700,470,1],[730,600,1],[680,700,1],[600,784,1],[900,900,1]],FS)+F([[900,280,1],[690,300,1],[720,400,1],[700,470,1],[730,600,1],[680,700,1],[600,784,1],[900,900,1]],'url(#ht)')
  +F([[496,264,1],[544,264,1],[548,400,1],[520,452,1],[492,400,1]],FS)
  +F([[506,440],[462,412],[390,402],[306,424],[250,480,1],[318,440],[390,424],[466,432],[512,450]],CR)+F([[534,436],[578,394],[650,372],[740,400],[790,480,1],[722,430],[650,408],[574,422],[528,448]],CR)+F([[690,402,1],[734,418],[790,480,1],[722,436,1]],CS)
  +F([[520,452],[470,440],[390,432],[310,450],[232,524,1],[320,572],[410,592],[480,572],[520,544],[560,572],[630,592],[720,572],[808,524,1],[730,442],[650,420],[570,432]],MK)
  +ink([[312,451],[390,433],[468,440]],6,EDGE,.2,.1)+ink([[572,432],[650,421],[728,443],[780,494]],6,EDGE,.2,.1)
  +ink([[690,600],[740,590],[776,572]],6,K,.5,.05)+ink([[640,740],[672,736],[700,724]],6,K,.5,.05)+ink([[350,600],[306,594]],5,K,.5,.05)
  +F([[770,658,1],[834,668,1],[782,676,1]],RIM)+F([[776,506,1],[826,512,1],[786,520,1]],RIM)+F([[286,408,1],[392,368],[520,354],[664,362],[798,392,1],[798,418,1],[664,384],[520,376],[392,390],[286,430,1]],K),9,K);
 o+=eye2([[566,524,1],[606,498],[668,488],[736,502,1],[700,538],[638,550],[586,544]],650,518,32,opt)+eye2([[474,524,1],[434,498],[372,488],[304,502,1],[340,538],[402,550],[454,544]],390,518,32,opt);
 const lv=opt.lid==null?.5:opt.lid;o+=lid2(560,526,742,500,482,482,552,552,opt.wink?1:lv)+lid2(480,526,298,500,482,482,552,552,Math.min(1,lv+.14))+ink([[702,388],[718,462],[722,524]],13,'#ff9ab6',.6,.2)+ink([[690,416],[732,408]],6,'#ff9ab6',.6,.6)+ink([[698,456],[742,450]],6,'#ff9ab6',.6,.6)+ink([[702,496],[746,492]],6,'#ff9ab6',.6,.6);
 if(opt.wink)o+=ink([[590,548],[578,568]],7,PAL.LID)+ink([[640,556],[640,578]],7,PAL.LID)+ink([[692,546],[706,564]],7,PAL.LID);
 const mz=[[398,612],[440,566],[520,548],[600,566],[642,612],[638,684],[590,740],[520,760],[450,740],[402,684]];
 o+=part(mz,CR,F([[560,552,1],[600,566],[642,612],[638,684],[590,740],[520,760],[500,764,1],[570,700,1],[590,620,1]],CS)+F([[430,740,1],[520,770,1],[610,740,1],[620,780,1],[420,780,1]],K),9,K);
 o+=part([[478,560],[520,546],[562,560],[554,594],[520,608],[486,594]],K,`<rect x="496" y="556" width="20" height="13" fill="#fff"/>`,6,K)+ink([[520,606],[522,664]],8,K,.6,.6);
 if(opt.bite){o+=can(540,706,.92,96)+F([[430,676],[452,736,1],[476,690]],'#fffbe8')+ring([[430,676],[452,736,1],[476,690]],6,K)+F([[596,652],[616,716,1],[640,638]],'#fffbe8')+ring([[596,652],[616,716,1],[640,638]],6,K)+ink([[400,650],[420,664],[470,682],[530,676],[600,650],[650,606],[666,582]],15,K,.25,.25);}
 else if(opt.smirk||!opt.open)o+=ink([[410,660],[440,678],[480,690],[534,686],[600,656],[650,610],[666,584]],14,K,.3,.2)+F([[598,650,1],[616,718,1],[646,626,1]],'#ffb82a')+ring([[598,650,1],[616,718,1],[646,626,1]],5,K)+`<rect x="610" y="646" width="8" height="8" fill="#fff"/>`+ink([[664,566],[690,588],[692,618]],8,K);
 else{const mo=[[414,658,1],[468,676],[526,672],[592,648],[654,600,1],[646,664],[600,724],[526,748],[462,734]];o+=F(mo,'#4d0f22')+clip(mo,F([[404,640,1],[468,676],[526,672],[592,648],[664,588,1],[650,636,1],[592,680,1],[524,704,1],[464,704,1],[422,684,1]],'#fffbe8')+F([[430,678,1],[452,728,1],[474,692,1]],'#fffbe8')+F([[592,652,1],[664,588,1],[654,640,1],[606,682,1]],CS)+F([[526,672,1],[562,660,1],[568,694,1],[532,702,1]],'#ffb82a')+F([[470,750,1],[520,720],[590,720],[604,740],[530,774]],'#e2566e')+[[494,674,704],[526,672,702],[562,660,694],[596,646,678]].map(([x,a,b])=>ink([[x,a],[x+4,b]],5,K,.6,.6)).join(''));
  o+=ink([[394,644],[414,658],[468,676],[526,672],[592,648],[654,600],[672,574]],14,K,.3,.2)+ink([[414,658],[462,734],[526,748],[600,724],[646,664],[654,602]],11,K,.3,.3)+ink([[664,566],[690,588],[692,618]],8,K);}
 let wh='';for(const [y,d] of [[630,-24],[652,0],[674,22]])wh+=ink([[410,y],[300,y+d*.5],[190,y+d+16]],5,K,.9,.05)+ink([[640,y-8],[750,y-20+d*.5],[860,y-10+d]],5,K,.9,.05);
 for(const [x,y] of [[436,630],[456,646],[440,658],[606,622],[624,636],[604,646]])o+=`<circle cx="${x}" cy="${y}" r="5" fill="${K}"/>`;
 if(opt.pick!=null&&!opt.bite)o+=pick2(622,640,16+opt.pick)+ink([[606,626],[626,640],[624,658]],9,K);
 o=band2(o,[[296,330,1],[390,298],[520,284],[654,290],[790,318,1],[798,392,1],[664,362],[520,354],[392,368],[286,408,1]],[[280,368],[392,332],[520,319],[660,325],[802,356]],784,342);
 if(opt.sh!=null){const t=opt.sh;o+=`<g transform="translate(0 ${262*t+4*(1-t)}) rotate(${-2*(1-t)} 520 250) translate(520 250) scale(${1.02-.02*t}) translate(-520 -250)">`+ink([[498,238],[520,228],[542,238]],14,K,.6,.6)+lens2([[314,200,1],[506,218,1],[498,300],[376,310],[302,262,1]])+lens2([[534,218,1],[726,200,1],[738,262,1],[664,310],[542,300]])+`</g>`;}
 return OUT_+`<g filter="url(#ol)">${o}</g>`+wh;}
 const splash=(x,y,s,c,seed)=>{sd=seed;let o='';const n=34,P=[];for(let i=0;i<n;i++){const a=i/n*6.283,r=(i%2?250+R()*120:390+R()*330)*s;P.push([x+Math.cos(a)*r*1.35,y+Math.sin(a)*r*.86,i%2?0:1]);}o+=F(P,c);for(let i=0;i<60;i++){const a=R()*6.283,r=(420+R()*420)*s,q=(3+R()*R()*22)*s;o+=`<ellipse transform="translate(${x+Math.cos(a)*r*1.3} ${y+Math.sin(a)*r*.86}) rotate(${a*57.3})" rx="${q*(1+R()*2.2)}" ry="${q}" fill="${c}"/>`;}return o;};
 // a dry brush dragged across: many bristles
const brush=(P,w,c,seed)=>{sd=seed;let o='';for(let i=0;i<46;i++){const k=(i/45-.5)*w,a=R()*.16,b=1-R()*.34,S=spl(P.map(p=>[p[0]+k*.25,p[1]+k])),n=S.length;o+=ink(S.slice(a*n|0,b*n|0).filter((_,q)=>q%4===0),w/24*(.5+R()*1.5),c,.5,.05);}return o;};
 // HALFTONE: dots on a tilted grid that swell toward the edges, the way a cheap press prints a fade
const half=(pitch,ang,col,rad)=>{let o='';const ca=Math.cos(ang),sa=Math.sin(ang);for(let v=-70;v<70;v++)for(let u=-70;u<70;u++){const x=800+(u*ca-v*sa)*pitch,y=450+(u*sa+v*ca)*pitch;if(x<-20||x>1620||y<-20||y>920)continue;const q=rad(x,y);if(q>.06)o+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(q*pitch*.74).toFixed(1)}"/>`;}return `<g fill="${col}">${o}</g>`;};
const drip=(x,y,l,w,c)=>`<path d="M${x-w} ${y}C${x-w*.5} ${y+l*.5} ${x-w*.45} ${y+l*.8} ${x-w*.9} ${y+l}A${w*.95} ${w*1.2} 0 1 0 ${x+w*.9} ${y+l}C${x+w*.45} ${y+l*.8} ${x+w*.5} ${y+l*.5} ${x+w} ${y}Z" fill="${c}"/>`;
const grime=`<filter id="rough" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="sB" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .05  0 0 0 0 .02  0 0 0 0 .07  7 0 0 0 -4.75"/></filter>
  <filter id="sW" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="3" seed="19"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .93  0 0 0 0 .78  0 9 0 0 -6.5"/></filter>
  <filter id="sS" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".34 .0035" numOctaves="2" seed="31"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .93  0 0 0 0 .78  0 0 11 0 -8.5"/></filter>
  <filter id="sP" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".007" numOctaves="4" seed="3"/><feColorMatrix values="0 0 0 0 .08  0 0 0 0 .03  0 0 0 0 .1  5 0 0 0 -3.5"/></filter>`;
const wear=`<rect width="1600" height="900" filter="url(#sP)" opacity=".4"/><rect width="1600" height="900" filter="url(#sB)" opacity=".8"/><rect width="1600" height="900" filter="url(#sW)" opacity=".6"/><rect width="1600" height="900" filter="url(#sS)" opacity=".55"/>`;

// a RE-FRESH can, inked
function can(x,y,s,rot){const K='#0c0610';return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">`+part([[-62,-104,1],[62,-104,1],[66,104,1],[-66,104,1]],'#e8263c',F([[10,-110],[70,-110],[70,110],[24,110]],'#8a0f2c')+F([[-66,-110],[-40,-110],[-40,110],[-66,110]],'#ff8a7a')+F([[-70,-40],[70,-40],[70,40],[-70,40]],'#fff6e6')+F([[16,-40],[70,-40],[70,40],[28,40]],'#cdb9d9')+`<text y="13" font-family="Dela" font-size="29" text-anchor="middle" fill="#14091c" textLength="118" lengthAdjust="spacingAndGlyphs">RE-FRESH</text>`,12,K)+part([[-62,-104,1],[-50,-126],[50,-126],[62,-104,1]],'#c9d0ea',F([[0,-130],[70,-130],[70,-100],[10,-100]],'#6a6a90'),10,K)+part([[-66,104,1],[66,104,1],[54,122],[-54,122]],'#8d93b0','',10,K)+`</g>`;}

module.exports={chromium,fs,F,ink,part,clip,ring,feather,spl,manF,manT,can,splash,brush,drip,grime,wear,R,seed:v=>{sd=v;},resetId:()=>{id=0;}};

module.exports.tail2=tail2;
