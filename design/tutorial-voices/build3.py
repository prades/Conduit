import json,re,html,sys,shutil
R='/home/user/Conduit/'; r=open(R+'view3d/robot.js').read(); i=r.index('function view3dToasty(T, acc) {'); j=r.index('\n}\n',i)+3
c=open(R+'design/evolutions/forms-core.js').read(); a=c.index('function cbox('); b=c.index('\n}',a)+2 if '\n}' in c[a:a+2500] else c.index('\n',a)
open('toast/page/two.js','w').write('var T=THREE;\n'+open(R+'view3d/hulamesh.js').read()+'\n'+open(R+'view3d/hulabot.js').read()+'\n'+c[a:b]+'\n'+r[i:j]); shutil.copy(R+'vendor/three.min.js','toast/page/three.min.js')
from jokes2 import J
seg=json.load(open('toast/intro.json')); E=html.escape
talk=lambda q:''.join(f'<p class="{w}"><b>{"Toasty" if w=="h" else "Out of Office"}</b>{E(t)}</p>' for w,t in q)
H=''.join(f'<section><h2>{n+2}. {E(c)}</h2>'+''.join(f'<div class="x"><p class="a">{E(a)}</p>{talk(q)}</div>' for a,q in b)+'</section>' for n,(c,b) in enumerate(J))
open('toast/page/index.html','w').write('''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Out of Office and Toasty</title>
<meta name="claude:search" content="A test scene for the remade Conduit tutorial film, hosted by two of the game's robots: Out of Office, a gentle hula hologram, and Toasty, a fiery toaster who wants a burning inferno. Play the spoken introduction with both characters live in 3D, then read their draft lines for every chapter. Also: co-hosts, banter script, character voices.">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Saira:ital,wght@0,500;0,700;1,800&display=swap">
<style>:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#150f1d;color:#fdf6ff;font:500 19px/1.4 Saira,"Avenir Next",system-ui,sans-serif}main{max-width:780px;margin:0 auto;padding:26px 16px 64px}
#stage{position:relative;height:min(68vh,620px);background:#1b1326;overflow:hidden}canvas{display:block;width:100%;height:100%}#go{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);min-height:58px;padding:0 30px;border:0;border-radius:14px;background:#ffb03a;color:#211302;font:700 22px Saira,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}#go:focus-visible{outline:3px solid #fff;outline-offset:3px}#go.on{left:auto;right:16px;bottom:16px;transform:none;min-height:46px;padding:0 18px;font-size:17px;background:#4a3a5c;color:#fff}
#say{position:absolute;left:0;right:0;bottom:74px;margin:0 auto;padding:0 18px;max-width:820px;text-align:center;font-size:clamp(21px,3vw,30px);line-height:1.22;font-weight:700;text-shadow:0 2px 0 #150f1d,0 0 12px #150f1d}#say b{display:block;font-size:16px}#say.h b{color:#ffb03a}#say.l b{color:#ff9fd0}
h1{font-size:clamp(34px,6vw,50px);line-height:1.04;font-weight:800;font-style:italic;margin:0 0 10px;text-wrap:balance}.cap{margin:0;color:#cfc0dd}
h2{font-size:26px;line-height:1.1;font-weight:800;font-style:italic;margin:44px 0 14px}.x{display:grid;gap:8px;margin:0 0 26px}p{margin:0}.a{color:#b9a9c9;font-size:17px}.a::before{content:"\\2026"}
.x .h,.x .l{padding:10px 16px;border-radius:14px;max-width:88%;justify-self:start}.x .h{background:#6b3410;justify-self:end}.x .l{background:#5c2347}.x b{display:block;font-size:14px;color:#f0dfe9}</style></head><body>
<div id="stage"><canvas id="c"></canvas><div id="say" aria-live="off"></div><button id="go">Play the introduction</button></div>
<main><h1>Out of Office and Toasty</h1><p class="cap">Their lines for the rest of the film. The grey words are what she has just said.</p>'''+H+'''</main>
<script src="three.min.js"></script><script src="two.js"></script><script>{
const S='''+json.dumps(seg)+''',$=i=>document.getElementById(i),a=new Audio('intro.mp3'),say=$('say'),T=THREE;a.preload='auto';let now=null;
$('go').onclick=()=>{if(a.paused){if(a.ended)a.currentTime=0;a.play().catch(()=>{say.textContent='It did not start. Tap once more.'})}else a.pause()};
const lab=()=>{$('go').textContent=a.paused?(a.ended?'Play it again':a.currentTime?'Carry on':'Play the introduction'):'Pause';$('go').className=a.paused?'':'on';say.style.visibility=a.paused?'hidden':''};['playing','pause','ended'].forEach(e=>a.addEventListener(e,lab));
const line=()=>{if(a.paused){now=null;return}const t=a.currentTime,q=S.filter(s=>t>=s[2]-.05).pop();now=q&&t<q[3]?q:null;const k=q?q[2]:-1;if(q&&say.dataset.k!==String(k)){say.dataset.k=k;say.className=q[0];const b=document.createElement('b');b.textContent=q[0]==='h'?'Toasty':'Out of Office';say.replaceChildren(b,q[1])}};
try{const cv=$('c'),R=new T.WebGLRenderer({canvas:cv,antialias:true});R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.1;R.setPixelRatio(Math.min(2,devicePixelRatio||1));
const sc=new T.Scene();sc.background=new T.Color('#4a2f63').convertSRGBToLinear();sc.add(new T.HemisphereLight(0xffe9f6,0x2a1a30,.75));const key=new T.DirectionalLight(0xfff0e6,1.3);key.position.set(-2,5,3.5);sc.add(key);
const fl=new T.Mesh(new T.CircleGeometry(1.75,6),new T.MeshStandardMaterial({color:new T.Color('#3a2a4c').convertSRGBToLinear(),roughness:.6}));fl.rotation.x=-Math.PI/2;sc.add(fl);
const glowAt=(c,x)=>{const l=new T.PointLight(c,0,2.6);l.position.set(x,1,1.1);sc.add(l);return l},lp=glowAt(0xff7ac0,-.5),lo=glowAt(0xff9a30,.62);
const A=view3dHula(T),B=view3dToasty(T,'#ff7a26');A.holder.position.set(-.5,0,0);A.holder.rotation.y=.22;B.holder.position.set(.62,0,.12);B.setFull(1);A.setFull(3);B.holder.traverse(o=>{if(o.geometry&&o.geometry.type==='SphereGeometry')o.visible=false});sc.add(A.holder,B.holder);if(A.light&&A.light.uL)A.light.uL.value=330;
const cam=new T.PerspectiveCamera(26,1,.1,30);let f=0,last=0,hk=0,lk=0;
const size=()=>{const w=cv.clientWidth,h=cv.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;const d=w/h>1?4.1:4.1/Math.max(.55,w/h)*.95;cam.position.set(.05,1.0,d);cam.lookAt(.05,.47,0);cam.updateProjectionMatrix()};size();addEventListener('resize',size);
let seen=true;new IntersectionObserver(e=>{seen=e[0].isIntersecting}).observe(cv);
const draw=t=>{requestAnimationFrame(draw);line();if(!seen||document.hidden)return;f+=Math.min(4,last?(t-last)/16.67:1);last=t;const F=Math.round(f),h=now&&now[0]==='h',l=now&&now[0]==='l';hk+=((h?1:0)-hk)*.18;lk+=((l?1:0)-lk)*.12;
globalThis.__TOASTY_GESTURE=h?(/inferno|hell|burn|Fire|Same/.test(now[1])?'timer':'ready'):a.paused?null:'blank';A.tick(F,0,null);B.tick(F);
B.holder.scale.setScalar(1+.05*hk*Math.abs(Math.sin(f*.33)));B.holder.rotation.y=-.42+.34*hk+(l?0:0);B.holder.position.y=.05*hk*Math.abs(Math.sin(f*.21));lo.intensity=.35+1.5*hk;lp.intensity=.35+1.3*lk;R.render(sc,cam)};requestAnimationFrame(draw)}catch(e){$('stage').style.height='260px';setInterval(line,80);console.error(e)}
}</script></body></html>''')
