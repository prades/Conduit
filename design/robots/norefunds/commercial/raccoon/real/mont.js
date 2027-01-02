// (since "If possible, 3-D like effects too": this draws only the far backdrop, 21 plates, and the four fruit-slice pictures the 3D slices wear. node mont.js <plate dir> <tex dir>)
// THE FRUIT MONTAGE BEHIND NO REFUNDS (the owner, 2027-01-02: "the background pops into like a fruity soda, soda, flavor, montage explosion, sort of vibe"): 21 pictures, 12 a second, three cuts. node mont.js <out dir>
const PLATE=1;const {chromium}=require('playwright'),fs=require('fs'),OUT=process.argv[2],TEXD=process.argv[3],W=768,H=480,N=21,K='#1a0a12',CX=384,CY=250;fs.mkdirSync(OUT,{recursive:true});
const rnd=s=>()=>(s=s*16807%2147483647)/2147483647;
const slice=(x,y,r,rot,rind,flesh,pale)=>{let o=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})"><circle r="${r}" fill="${rind}" stroke="${K}" stroke-width="${Math.max(3,r*.07)}"/><circle r="${r*.86}" fill="${pale}"/>`;for(let i=0;i<8;i++){const a=i*Math.PI/4+.12,b=a+Math.PI/4-.24,q=r*.78;o+=`<path d="M${Math.cos((a+b)/2)*r*.1} ${Math.sin((a+b)/2)*r*.1}L${Math.cos(a)*q} ${Math.sin(a)*q}A${q} ${q} 0 0 1 ${Math.cos(b)*q} ${Math.sin(b)*q}Z" fill="${flesh}"/>`;}return o+`<circle r="${r*.07}" fill="${pale}"/><path d="M${-r*.55} ${-r*.45}A${r*.72} ${r*.72} 0 0 1 ${-r*.1} ${-r*.7}" fill="none" stroke="#fff" stroke-width="${r*.08}" stroke-linecap="round" opacity=".8"/></g>`;};
const FR={o:['#f07a12','#ffa92e','#ffe9b8'],l:['#3c9a2a','#9fdc3a','#eef9b0'],y:['#e8b818','#ffe14a','#fff6c0'],p:['#d8345a','#ff7a90','#ffe0dc']};
const fruit=(k,x,y,r,rot)=>slice(x,y,r,rot,...FR[k]);
const cherry=(x,y,s,rot)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-22 10Q-10 -50 26 -62M24 14Q20 -30 26 -62" fill="none" stroke="#2f6a1e" stroke-width="7" stroke-linecap="round"/><circle cx="-24" cy="26" r="26" fill="#d2143c" stroke="${K}" stroke-width="6"/><circle cx="26" cy="30" r="26" fill="#e8204a" stroke="${K}" stroke-width="6"/><circle cx="-33" cy="17" r="7" fill="#fff" opacity=".8"/><circle cx="17" cy="21" r="7" fill="#fff" opacity=".8"/></g>`;
const rays=(n,rot,c,op)=>{let o='';for(let i=0;i<n;i++){const a=i/n*6.283+rot,w=6.283/n*.5;o+=`<path d="M${CX} ${CY}L${CX+Math.cos(a)*900} ${CY+Math.sin(a)*900}L${CX+Math.cos(a+w)*900} ${CY+Math.sin(a+w)*900}Z"/>`;}return `<g fill="${c}" opacity="${op}">${o}</g>`;};
const splat=(r,seed,c,sw=7)=>{const R=rnd(seed);let d='';const n=22;for(let i=0;i<n;i++){const a=i/n*6.283,q=r*(i%2?.62+R()*.1:.95+R()*.35);d+=(i?'L':'M')+(CX+Math.cos(a)*q*1.25).toFixed(1)+' '+(CY+Math.sin(a)*q).toFixed(1);}return `<path d="${d}Z" fill="${c}" stroke="${K}" stroke-width="${sw}" stroke-linejoin="round"/>`;};
const drop=(x,y,s,a,c)=>`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a*57.3+90).toFixed(0)}) scale(${s.toFixed(2)})" d="M0 -26Q16 0 14 12A14 14 0 1 1 -14 12Q-16 0 0 -26Z" fill="${c}" stroke="${K}" stroke-width="${(4/s).toFixed(1)}"/>`;
const bub=(x,y,r)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="${Math.max(2,r*.16).toFixed(1)}"/><circle cx="${(x-r*.35).toFixed(1)}" cy="${(y-r*.35).toFixed(1)}" r="${(r*.18).toFixed(1)}" fill="#fff"/>`;
const star=(x,y,s,c='#fff')=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 -40Q5 -5 40 0Q5 5 0 40Q-5 5 -40 0Q-5 -5 0 -40Z" fill="${c}" stroke="${K}" stroke-width="${(5/s).toFixed(1)}" stroke-linejoin="round"/>`;
const half=(c,op,f)=>{let o='';for(let y=0;y<H+16;y+=16)for(let x=(y/16%2)*8;x<W+16;x+=16){const q=f(x,y);if(q>.08)o+=`<circle cx="${x}" cy="${y}" r="${(q*7).toFixed(1)}"/>`;}return `<g fill="${c}" opacity="${op}">${o}</g>`;};
const grad=(id,a,b,c)=>`<radialGradient id="${id}" cx="${CX/W}" cy="${CY/H}" r=".8"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
function cut1(u,f){const R=rnd(7);let o=`<defs>${grad('g','#fff3a8','#ffa21f','#e2411a')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>`+rays(18,u*.5,'#fff6c8',.5)+rays(9,-u*.35+.2,'#ff6a1a',.35)+half('#c2300e',.5,(x,y)=>Math.min(1,Math.max(0,Math.hypot((x-CX)/W,(y-CY)/H)*2.4-.55)));
 if(PLATE)return o;
 o+=splat(120+u*150,3,'#fff6e0')+splat(84+u*120,5,'#ffb52e');
 for(let i=0;i<16;i++){const a=i/16*6.283+R(),d=90+u*(250+R()*240);o+=drop(CX+Math.cos(a)*d*1.3,CY+Math.sin(a)*d,.7+R()*.9,a,i%3?'#ff9a1f':'#fff6e0');}
 const S=[[-2.6,1.25,'o'],[-.5,1.1,'o'],[.55,1.2,'y'],[2.5,1.0,'o'],[3.6,1.15,'l'],[1.5,.8,'o'],[-1.55,.85,'y']];
 for(const [a,sc,k] of S){const d=150+u*190;o+=fruit(k,CX+Math.cos(a)*d*1.35,CY+Math.sin(a)*d,(34+u*38)*sc,a*40+u*160);}
 return o+star(120+u*-40,90,.5+u*.3)+star(660+u*30,110,.4+u*.3,'#fff6c8')+star(600,400+u*20,.35+u*.2);}
function cut2(u,f){const R=rnd(11);let o=`<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd040"/><stop offset="1" stop-color="#ee5a14"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/>`;
 for(let i=-4;i<12;i++){const x=i*120+u*90;o+=`<path d="M${x} ${H}L${x+60} ${H}L${x+60+H*.7} 0L${x+H*.7} 0Z" fill="#fff3b0" opacity=".3"/>`;}
 o+=half('#c2300e',.45,(x,y)=>Math.max(0,1-y/200));if(PLATE)return o;
 const top=H*(.78-u*.34);let d=`M0 ${H}L0 ${top}`;for(let x=0;x<=W;x+=48)d+=`Q${x+24} ${top+(x/48%2?-36:30)*(1-u*.3)} ${x+48} ${top+Math.sin(x*.02+u*6)*14}`;o+=`<path d="${d}L${W} ${H}Z" fill="#ff9a1f" stroke="${K}" stroke-width="7"/><path d="${d}L${W} ${H}Z" fill="#ffc24a" transform="translate(0 38)"/>`;
 for(let x=10;x<W;x+=34){const r=12+R()*16;o+=`<circle cx="${x+R()*14}" cy="${(top+Math.sin(x*.02+u*6)*14-4+R()*12).toFixed(1)}" r="${r.toFixed(1)}" fill="#fff6e6" stroke="${K}" stroke-width="4"/>`;}
 for(let i=0;i<34;i++){const x=R()*W,y0=H+40-R()*260,r=5+R()*R()*22;o+=bub(x+Math.sin(u*6+i)*8,y0-u*(200+R()*160),r);}
 const S=[[90,120,'l',46],[660,90,'y',40],[200,330,'p',36],[560,360,'l',34],[380,60,'o',30]];
 for(const [x,y,k,r] of S)o+=fruit(k,x+(x<CX?-1:1)*u*40,y-u*50,r*(1+u*.25),u*200+x);
 return o+cherry(690,250-u*40,1.1,-20+u*40)+cherry(70,240-u*50,.8,25-u*40)+star(300,150-u*30,.4)+star(520,200-u*20,.45,'#fff6c8');}
function cut3(u,f){const R=rnd(23);let o=`<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a0f1e"/><stop offset=".6" stop-color="#e2411a"/><stop offset="1" stop-color="#ffb52e"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/>`+rays(14,u*.3,'#ffcf4a',.22)+half('#4a0710',.5,(x,y)=>Math.max(0,1-y/260));if(PLATE)return o;
 const flame=(base,amp,col,ph,n)=>{let d=`M-20 ${H+20}`;for(let i=0;i<=n;i++){const x=-20+i*(W+40)/n,pk=base-amp*(.55+.45*Math.sin(i*2.1+ph+u*5))*(i%2?1:.45);d+=`Q${x-(W+40)/n*.5+Math.sin(i+u*7)*16} ${pk+amp*.5} ${x} ${pk}`;}return `<path d="${d}L${W+20} ${H+20}Z" fill="${col}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;};
 o+=flame(250-u*70,230,'#c2200e',0,9)+flame(330-u*60,210,'#ff6a1a',1.3,11)+flame(410-u*50,170,'#ffb52e',2.4,13)+flame(470-u*40,110,'#fff0a0',3.1,15);
 for(let i=0;i<30;i++){const x=R()*W,y=H-R()*H*1.1-u*120,r=3+R()*6;o+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${i%2?'#fff0a0':'#ffb52e'}" stroke="${K}" stroke-width="2.5"/>`;}
 const S=[[110,300,'o',44],[650,280,'o',50],[250,120,'o',30],[540,110,'y',32],[700,430,'o',34],[60,100,'p',28]];
 for(const [x,y,k,r] of S)o+=fruit(k,x+Math.sin(u*5+x)*12,y-u*90,r*(1+u*.2),u*220+y);
 return o+star(380,70-u*20,.5,'#fff6c8')+star(160,200-u*40,.4)+star(620,190-u*30,.42);}
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1});
 for(let f=0;f<N;f++){const c=Math.min(2,Math.floor(f/7)),u=(f-c*7)/6,body=[cut1,cut2,cut3][c](u,f),pop=f%7===0?`<rect width="${W}" height="${H}" fill="#fff" opacity="${f?'.45':'.8'}"/>`:'';
  await p.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block">${body}${pop}</svg></body>`);await p.screenshot({path:`${OUT}/${String(f).padStart(2,'0')}.png`});}
 for(const k in FR){await p.setViewportSize({width:512,height:512});await p.setContent(`<body style="margin:0;background:${FR[k][0]}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" width="512" height="512" style="display:block">${slice(0,0,99,0,...FR[k]).replace(/stroke="#1a0a12" stroke-width="[0-9.]+"/,'')}</svg></body>`);await p.screenshot({path:`${TEXD}/slice_${k}.png`});}
 await b.close();})();
