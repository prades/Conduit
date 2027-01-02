// THE NO REFUNDS RACCOON, THREE LOOKS (the owner, 2027-01-02: hanging upside down; floating in a bath of soda, the camera right above him; the screen smashed with a soda can). node looks.js <out>
const G=require('./rig2.js'),{chromium,fs,manF,manT,can,brush,drip,grime,wear}=G,OUT=process.argv[2];fs.mkdirSync(OUT,{recursive:true});
const K='#0c0610',W=1000,H=900;
const rnd=s=>()=>(s=s*16807%2147483647)/2147483647;
const halfP=(pitch,ang,col,rad)=>{let o='';const ca=Math.cos(ang),sa=Math.sin(ang);for(let v=-80;v<80;v++)for(let u=-80;u<80;u++){const x=W/2+(u*ca-v*sa)*pitch,y=H/2+(u*sa+v*ca)*pitch;if(x<-20||x>W+20||y<-20||y>H+20)continue;const q=rad(x,y);if(q>.06)o+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(q*pitch*.74).toFixed(1)}"/>`;}return `<g fill="${col}">${o}</g>`;};
const poster=(c,n)=>{const R=rnd(7+n*13),corner=(x,y)=>Math.min(.92,Math.max(0,1.3-Math.hypot((x-W)/(W*.9),(y-H)/(H*.9))*1.3)),glow=(x,y)=>{const d=Math.hypot((x-W*.46)/(W*.52),(y-H*.44)/(H*.5));return d<.8?Math.min(.8,(.8-d)*1.5):0;};
 return `<rect width="${W}" height="${H}" fill="url(#hot)"/>`+halfP(20,.5,c[3],glow)+halfP(24,.5,c[2],corner)+Array.from({length:16},()=>{const y=R()*H,l=W*(.3+R()*.6),x=R()*W*.5-60,w=3+R()*9;return `<path d="M${x} ${y-w}L${x+l} ${y-l*.16}L${x} ${y+w}Z" fill="#0c0612" opacity=".85"/>`;}).join('')
 +`<g transform="translate(0 ${H*.56}) scale(${W/1600}) rotate(-6)">${brush([[20,200],[400,110],[900,170],[1580,60]],210,'#0c0612',5+n)}</g>`+drip(W-90,0,120,7,'#0c0612');};
const panel=(c,acc,bg,fig,over,name)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${grime}<linearGradient id="hot" x1="0" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs>${bg}`
 +`<g style="filter:drop-shadow(8px 7px 0 ${acc})"><g filter="url(#rough)">${fig}</g></g>${over}`+wear.replace(/width="1600" height="900"/g,`width="${W}" height="${H}"`)
 +`<g transform="translate(30 ${H-40}) skewX(-12)" font-family="Dela" font-size="74" letter-spacing="-2"><text fill="#14091c" stroke="#14091c" stroke-width="14" stroke-linejoin="round" transform="translate(5 6)">${name}</text><text fill="#14091c" stroke="#14091c" stroke-width="10" stroke-linejoin="round">${name}</text><text fill="#ffc93a">${name}</text></g><rect x="4" y="4" width="${W-8}" height="${H-8}" fill="none" stroke="#14091c" stroke-width="8"/></svg>`;
const bubble=(x,y,r)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="rgba(255,246,230,.18)" stroke="#fff6e6" stroke-width="${Math.max(2.5,r*.16).toFixed(1)}"/><path d="M${(x-r*.5).toFixed(1)} ${(y-r*.2).toFixed(1)}A${(r*.55).toFixed(1)} ${(r*.55).toFixed(1)} 0 0 1 ${(x-r*.1).toFixed(1)} ${(y-r*.55).toFixed(1)}" fill="none" stroke="#fff" stroke-width="${Math.max(2,r*.14).toFixed(1)}" stroke-linecap="round"/>`;
// 1 HANGS DOWN: by his tail, the band's tails and his ears with the pull of the ground
const hang=()=>{const P=['#74187a','#ff4f9e','#1c0724','#ffb0d8'];
 return panel(P,'#17b6c9',poster(P,3),`<g transform="translate(-130 -300) rotate(187 520 560) scale(.8)">${manF({pick:3,sh:0,wink:1,tail:172,lid:.28})}</g>`,'','HANGS DOWN');};
// 2 SODA BATH: the camera right above him, his face and a little of his shoulders out of the soda, the rest of him sunk in it
const bath=()=>{const R=rnd(41),S1='#ff8f1f',S2='#d9481a',cx=520,cy=540;
 const blob=k=>{let d='';for(let i=0;i<72;i++){const a=i/72*6.283,w=1+.035*Math.sin(5*a+.6)+.025*Math.sin(9*a+2),x=cx+Math.cos(a)*392*w*k,y=cy+Math.sin(a)*430*w*k;d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);}return d+'Z';};
 const tip=k=>`<ellipse cx="1236" cy="640" rx="${86*k}" ry="${74*k}"/>`;
 let bg=`<radialGradient id="soda" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="${S1}"/><stop offset="1" stop-color="${S2}"/></radialGradient><rect width="${W}" height="${H}" fill="url(#soda)"/>`+halfP(22,.5,'#a82c12',(x,y)=>Math.min(.8,Math.max(0,Math.hypot((x-W/2)/(W*.6),(y-H/2)/(H*.6))-.45)*1.5));
 for(let i=0;i<60;i++)bg+=bubble(R()*W,R()*H,5+R()*R()*30);
 let fig=`<g transform="translate(88 40) rotate(-7 520 560) scale(.8)"><mask id="sub" maskUnits="userSpaceOnUse" x="-1500" y="-1500" width="5000" height="5000"><rect x="-1500" y="-1500" width="5000" height="5000" fill="#fff"/><path d="${blob(1)}" fill="#000"/><g fill="#000">${tip(1)}</g></mask>`
  +manF({pick:2,sh:0,lid:.4})
  +`<rect x="-1500" y="-1500" width="5000" height="5000" fill="#f5761a" opacity=".8" mask="url(#sub)"/>`
  // the soda's edge round him: a dark line where he goes under, then rings going out
  +`<path d="${blob(1)}" fill="none" stroke="#7a1d0a" stroke-width="16" opacity=".55"/><path d="${blob(1.03)}" fill="none" stroke="#fff6e6" stroke-width="13" stroke-dasharray="260 40 120 60" stroke-linecap="round"/><path d="${blob(1.12)}" fill="none" stroke="#fff6e6" stroke-width="8" stroke-dasharray="150 110 60 90" stroke-linecap="round" opacity=".85"/><path d="${blob(1.22)}" fill="none" stroke="#fff6e6" stroke-width="5" stroke-dasharray="90 170" stroke-linecap="round" opacity=".6"/>`
  +`<g fill="none" stroke="#fff6e6" stroke-linecap="round"><g stroke-width="10" stroke-dasharray="120 50">${tip(1.1)}</g><g stroke-width="6" stroke-dasharray="60 80" opacity=".8">${tip(1.45)}</g></g>`;
 for(let i=0;i<34;i++){const a=R()*6.283,k=1.02+R()*.12;fig+=`<circle cx="${(cx+Math.cos(a)*392*k).toFixed(1)}" cy="${(cy+Math.sin(a)*430*k).toFixed(1)}" r="${(8+R()*20).toFixed(1)}" fill="#fff6e6" stroke="${K}" stroke-width="4"/>`;}
 for(let i=0;i<26;i++){const x=-200+R()*1500,y=820+R()*340;fig+=bubble(x,y,6+R()*22);}
 fig+=`</g>`;
 // two cans afloat
 const flo=(x,y,s,r)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${can(0,0,1,0)}</g><ellipse cx="${x}" cy="${y+30}" rx="${150*s}" ry="${64*s}" fill="none" stroke="#fff6e6" stroke-width="7" stroke-dasharray="90 60" stroke-linecap="round"/>`;
 fig+=flo(120,170,.62,64)+flo(900,800,.5,-38);
 return panel(['#ff8f1f','#d9481a'],'#7a1d0a',bg,fig,'','SODA BATH');};
// 3 SMASHED IT: the can through the screen between him and you, the glass cracked right across
const smash=()=>{const T=['#10606e','#2fd6c4','#061a28','#9ff3e0'],R=rnd(19),ix=300,iy=500,N=15,rad=[],ang=[];
 for(let i=0;i<N;i++)ang.push(i/N*6.283+R()*.26);
 const at=(i,r)=>[ix+Math.cos(ang[i%N])*r*1.15,iy+Math.sin(ang[i%N])*r],rings=[96,210,360,560,900];
 let cr='',sh='';
 for(let i=0;i<N;i++){let d=`M${ix} ${iy}`,r=0;while(r<1300){r+=40+R()*70;const a=ang[i]+(R()-.5)*.09;d+=`L${(ix+Math.cos(a)*r*1.15).toFixed(1)} ${(iy+Math.sin(a)*r).toFixed(1)}`;}
  cr+=`<path d="${d}" fill="none" stroke="#06202a" stroke-width="9" stroke-linejoin="bevel" transform="translate(4 5)" opacity=".7"/><path d="${d}" fill="none" stroke="#f4fffb" stroke-width="${(3.5+R()*3).toFixed(1)}" stroke-linejoin="bevel"/>`;}
 for(let k=0;k<rings.length-1;k++)for(let i=0;i<N;i++){if(R()<.28)continue;const a=at(i,rings[k]*(.9+R()*.2)),b=at(i+1,rings[k]*(.9+R()*.2));cr+=`<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}" stroke="#f4fffb" stroke-width="${(2.5+R()*2.5).toFixed(1)}"/>`;
  if(R()<.42){const c2=at(i+1,rings[k+1]),d2=at(i,rings[k+1]);sh+=`<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}L${c2[0].toFixed(1)} ${c2[1].toFixed(1)}L${d2[0].toFixed(1)} ${d2[1].toFixed(1)}Z" fill="${R()<.5?'#ffffff':'#9ff3e0'}" opacity="${(.1+R()*.2).toFixed(2)}"/>`;}}
 // the hole, the can in it, bits of glass and soda flying
 let star='';for(let i=0;i<22;i++){const a=i/22*6.283,r=i%2?70:120+R()*70;star+=(i?'L':'M')+(ix+Math.cos(a)*r*1.1).toFixed(1)+' '+(iy+Math.sin(a)*r).toFixed(1);}
 let bits='';for(let i=0;i<26;i++){const a=R()*6.283,r=150+R()*420,x=ix+Math.cos(a)*r*1.1,y=iy+Math.sin(a)*r,s=8+R()*26,t=R()*360;bits+=`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${t.toFixed(0)})" d="M0 ${-s}L${s*.8} ${s*.5}L${-s*.6} ${s*.7}Z" fill="${i%3?'#eafffa':'#ffc93a'}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`;}
 const over=`<rect width="${W}" height="${H}" fill="#9ff3e0" opacity=".07"/>${sh}${cr}<path d="${star}Z" fill="${K}" stroke="#f4fffb" stroke-width="6" stroke-linejoin="round"/>${bits}<g style="filter:drop-shadow(7px 8px 0 ${K})"><g transform="translate(${ix-6} ${iy+6}) rotate(-28) scale(1.5)">${can(0,0,1,0)}</g></g>`
  +`<g transform="translate(${ix+210} ${iy-250}) rotate(-9) skewX(-10)" font-family="Dela" font-size="96" text-anchor="middle"><text fill="${K}" stroke="${K}" stroke-width="26" stroke-linejoin="round" transform="translate(6 8)">KRAK!</text><text fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round">KRAK!</text><text fill="#ffe24a">KRAK!</text></g>`;
 return panel(T,'#f7a82a',poster(T,2),`<g transform="translate(250 60) rotate(7 520 560) scale(.8)">${manT({pick:-4,sh:1,tail:-24})}</g>`,over,'SMASHED IT');};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1.5});const f=fs.readFileSync('/home/user/Conduit/fonts/makers/dela-gothic-one.woff2').toString('base64');let n=0;
 for(const mk of [hang,bath,smash]){n++;G.resetId();await p.setContent(`<style>@font-face{font-family:Dela;src:url(data:font/woff2;base64,${f})}body{margin:0;background:#14091c}</style><div id="s"><span style="font-family:Dela">KRAK! SODA</span></div>`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);await p.evaluate(h=>{document.getElementById('s').innerHTML=h;},mk());await p.waitForTimeout(300);await p.screenshot({path:`${OUT}/${n}.png`});}
 await b.close();})();
