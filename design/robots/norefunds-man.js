// NO REFUNDS' ADVERT MAN (docs/FACILITY-CIRCUIT.md §0, "HE SELLS CANS: RE-FRESH"): a 1980s fitness star, one model in three pictures, CHEERS, DRINKING and THIRSTY. Drafts, nothing in the game loads this file.
// He is a made-up person, a clay-like model drawn by a ray marcher (WebGL2); three versions to pick from, THE CHAMP, THE COACH and THE CAPTAIN. Every colour, name and slogan here is the agent's.
// normanRender(T-less) : (gl canvas, version 0..2, pose 0..2, label canvas) -> draws him over nothing (alpha), for the adverts in norefunds-drafts.js.
const NR_MEN = [
  { id: 'champ', skin: '#e2a076', hair: '#e6b454', j1: '#ff3f9a', j2: '#16c7c0', j3: '#fff3c8', band: '#ffe14a', band2: '#ff3f9a', tee: '#ffffff', lip: '#b4574e', brow: '#a8752c' },
  { id: 'coach', skin: '#7d4a2e', hair: '#22150f', j1: '#8ee51f', j2: '#6a2be0', j3: '#14121c', band: '#ffffff', band2: '#8ee51f', tee: '#ff7a1a', lip: '#6d2f2a', brow: '#160d09' },
  { id: 'captain', skin: '#c98a5c', hair: '#3a2416', j1: '#ff6a13', j2: '#1f49e6', j3: '#ffffff', band: '#1f49e6', band2: '#ffffff', tee: '#ffd83a', lip: '#94453a', brow: '#2c1a0f' },
];
// joints: s = shoulder, e = elbow, h = the hand; `can` the can's middle and the way its top points; `head` pivot, pitch, yaw, roll; `look` where the eyes point; `lid` how far shut, `brow` the slant (inner end down is angry)
const NR_POSES = [
  { id: 'cheers', head: [[0, 1.17, 0.02], -0.04, 0.10, -0.09], can: [[0.50, 1.20, 0.86], [-0.10, 1, 0.12]], canE: [0.84, 0.40, 0.30], canS: [0.52, 0.82, -0.08], fist: [-0.60, 0.66, 0.50], fistE: [-0.80, 0.22, 0.05], fistS: [-0.52, 0.82, -0.08], fistU: [0.05, 1, 0.1], thumb: 1, look: [0.012, 0.0], lid: 0.10, wink: 1, brow: -0.12, browY: 0.012, mouth: 0, drop: 0 },
  { id: 'drinking', head: [[0.10, 1.15, -0.04], -0.34, -0.92, 0.04], can: null, canE: [-1.06, 0.78, 0.44], canS: [-0.50, 0.86, -0.06], fist: [0.74, 1.42, 0.16], fistE: [0.92, 0.86, 0.12], fistS: [0.52, 0.86, -0.08], fistU: [-1, 0.25, 0.25], thumb: 0, look: [0, 0], lid: 1, brow: -0.16, browY: 0.016, mouth: 1, drop: 0 },
  { id: 'thirsty', head: [[-0.04, 1.10, 0.20], 0.13, 0.06, 0.07], can: [[0.56, 1.30, 0.62], [0.16, -1, 0.05]], canE: [0.88, 0.62, 0.10], canS: [0.54, 0.84, -0.06], fist: [-0.62, 0.74, 0.62], fistE: [-0.86, 0.24, 0.10], fistS: [-0.54, 0.84, -0.06], fistU: [0.5, 1, 0.1], thumb: 0, look: [0.0, 0.004], lid: 0.2, brow: 0.55, browY: -0.024, mouth: 2, drop: 1 },
];
const NR_FRAG = `#version 300 es
precision highp float; out vec4 O; uniform vec2 uRes; uniform vec2 uOff; uniform int uMan, uMouth; uniform vec3 uSkin, uHair, uJ1, uJ2, uJ3, uBand, uBand2, uTee, uLip, uBrow;
uniform vec3 uHP; uniform mat3 uHR; uniform vec3 uCP, uCA, uCS, uCE, uCW, uFP, uFE, uFS, uFU; uniform float uThumb, uLid, uWink, uBrowT, uBrowY, uDrop; uniform vec2 uLook; uniform sampler2D uLabel; uniform float uFlush;
const vec3 CAM = vec3(0., 1.17, 4.9); const float CR = .158, CH = .262;
float el(vec3 p, vec3 r){ float k0 = length(p/r), k1 = length(p/(r*r)); return k0*(k0-1.)/max(k1,1e-4); }
float cap(vec3 p, vec3 a, vec3 b, float r1, float r2){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(r1,r2,h); }
float rb(vec3 p, vec3 b, float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float sm(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float sx(float a,float b,float k){ return -sm(-a,-b,k); }
float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noi(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
// the mouth's cut, in the head's own space
float mouthCut(vec3 h){ float x=h.x; if(uMouth==0){ vec3 q=h-vec3(0.,.092+1.75*x*x,.36); return el(q,vec3(.172,.070,.17)); }
  if(uMouth==1) return el(h-vec3(0.,.115,.40),vec3(.055,.034,.08));
  vec3 q=h-vec3(0.,.112-1.5*x*x,.36); return rb(q,vec3(.158,.074,.17),.045); }
float skinD(vec3 h){ float ax=abs(h.x); vec3 m=vec3(ax,h.yz);
  float d=el(h-vec3(0.,.45,-.01),vec3(.325,.385,.355)); d=sm(d,el(h-vec3(0.,.27,.10),vec3(.262,.30,.268)),.12);
  float jw = uMan==2 ? .205 : uMan==1 ? .165 : .18; d=sm(d,rb(h-vec3(0.,.075,.115),vec3(jw,.095,.165),.08),.13);
  d=sm(d,length(h-vec3(0.,-.005,.27))-(uMan==2?.082:.066),.07); if(uMan==2) d=sx(d,-(cap(h,vec3(0.,-.03,.37),vec3(0.,.03,.37),.012,.012)),.04);
  float grin = uMouth==2 ? .3 : 1.; d=sm(d,length(m-vec3(.178,.235,.255))-.072*(1.+.18*grin),.09);
  d=sm(d,cap(m,vec3(.05,.505,.325),vec3(.20,.50,.262),.042,.036),.06);
  float ns = uMan==1 ? 1.15 : 1.; float n=cap(h,vec3(0.,.42,.365),vec3(0.,.275,.43),.034,.052*ns); n=sm(n,length(m-vec3(.046*ns,.252,.405))-.036*ns,.035); d=sm(d,n,.05);
  d=sm(d,el(m-vec3(.325,.325,-.03),vec3(.045,.095,.07)),.03);
  if(uMouth!=1){ float x=h.x; vec3 c = uMouth==0 ? vec3(0.,.092+1.75*x*x,.33) : vec3(0.,.112-1.5*x*x,.33); d=sm(d,el(h-c,vec3(.190,.090,.072)),.05); }
  else d=sm(d,el(h-vec3(0.,.12,.36),vec3(.070,.055,.045)),.05);
  d=sx(d,-mouthCut(h),.015); if(uMouth==1) d=sx(d,-cap(m,vec3(.070,.122,.375),vec3(.150,.176,.330),.010,.014),.03);
  // the eyes' sockets and lids
  vec3 e=m-vec3(.118,.405,.283); d=sx(d,-(length(e)-.082),.03); float lid=length(e)-.0845; float lidv=h.x<0.?max(uLid,uWink):uLid; float cut=mix(.05,-.075,lidv)+(uBrowT>.3?-.55*(e.x*-1.):0.)-.8*e.x*e.x*4.*(1.-lidv);
  float up=max(lid,-(e.y-cut)); d=min(d,up); float lo=max(lid,e.y+(uMouth==2?.034:uMouth==0?.044-2.6*e.x*e.x:.046)); d=min(d,lo); return d; }
float hairD(vec3 h){ float d; float a=atan(h.x,h.z+.02);
  if(uMan==0){ d=el(h-vec3(0.,.735,-.03),vec3(.385,.235,.375)); d=sm(d,el(vec3(abs(h.x),h.yz)-vec3(.335,.50,-.10),vec3(.105,.27,.18)),.08); d=sm(d,el(h-vec3(0.,.20,-.30),vec3(.40,.50,.17)),.12); d=sm(d,el(vec3(abs(h.x),h.yz)-vec3(.36,.02,-.22),vec3(.15,.24,.13)),.10);
    d=sm(d,el(h-vec3(-.10,.80,.20),vec3(.27,.13,.20)),.08); d+=.013*sin(a*24.+h.y*13.+sin(h.y*9.)*1.5)+.007*sin(a*53.-h.y*22.); }
  else if(uMan==1){ d=el(h-vec3(0.,.66,-.09),vec3(.53,.44,.44)); d=sm(d,el(h-vec3(0.,.33,-.20),vec3(.49,.36,.30)),.12); vec3 q=h*17.; d+=.026*(sin(q.x+sin(q.y*.7))*sin(q.y)*sin(q.z+1.3))+.012*sin(q.x*2.1)*sin(q.y*2.3+1.)*sin(q.z*2.); 
    d=sx(d,-el(h-vec3(0.,.22,.42),vec3(.325,.42,.42)),.05); }
  else { vec3 q=h-vec3(0.,.765,-.03); float w=1.+.30*q.y; d=rb(vec3(q.x/w,q.y-.10*q.z,q.z/w),vec3(.305,.165,.315),.07)*.9; d=sm(d,el(h-vec3(0.,.62,-.03),vec3(.335,.20,.355)),.06); float s=el(h-vec3(0.,.45,-.03),vec3(.342,.40,.365)); s=max(s,-(h.y-.20-.55*max(h.z+.02,0.)*3.)); s=max(s,h.z-.15+.0*h.y); d=sm(d,s,.05); d+=.005*sin(a*70.)*smoothstep(.62,.72,h.y)+.006*(noi(h*vec3(60.,18.,60.))-.5); }
  return d; }
float bandD(vec3 h){ vec2 q=vec2(h.x/.332,(h.z+.005)/.358); float r=length(q); float d=(r-1.)*.34; float y=h.y-.612-.05*h.z; vec2 w=abs(vec2(d,y))-vec2(.018,.040); return length(max(w,0.))+min(max(w.x,w.y),0.)-.012+.002*sin(y*260.); }
float stacheD(vec3 h){ if(uMan==2) return 9.; float T=uMan==0?1.:.62; float ax=abs(h.x); float y=.205-.0*ax; vec3 a=vec3(.012,.206,.422), b=vec3(.10,.186+(uMouth==0?.020:0.),.380), c=uMan==0?vec3(.158,.125+(uMouth==0?.055:0.),.318):vec3(.130,.170+(uMouth==0?.040:0.),.348); vec3 m=vec3(ax,h.yz); float d=sm(cap(m,a,b,.028*T,.030*T),cap(m,b,c,.030*T,.010),.03); return d+.004*sin(h.x*130.+h.y*40.); }
float browD(vec3 h){ float s=abs(h.x); vec3 a=vec3(.040,.497+uBrowY-uBrowT*.07,.384), b=vec3(.115,.520+uBrowY-abs(uBrowT)*.0,.364), c=vec3(.198,.498+uBrowY+uBrowT*.045,.302); vec3 m=vec3(s,h.yz); return sm(cap(m,a,b,.022,.024),cap(m,b,c,.024,.012),.02)+.003*sin(h.x*150.); }
float teethD(vec3 h){ if(uMouth==1) return 9.; float x=h.x; if(uMouth==0){ vec3 q=h-vec3(0.,.140+1.55*x*x,.372-1.6*x*x); float d=rb(q,vec3(.160,.036,.03),.016); return max(d,mouthCut(h)-.0); }
  vec3 q=h-vec3(0.,.112-1.5*x*x,.372-1.5*x*x); float up=rb(q-vec3(0.,.035,0.),vec3(.142,.031,.03),.014), lo=rb(q+vec3(0.,.034,0.),vec3(.132,.029,.028),.014); return max(min(up,lo),mouthCut(h)); }
vec3 canL(vec3 p, out vec3 W, out vec3 V){ vec3 q=p-uCP; W=normalize(uCW-uCA*dot(uCW,uCA)); V=cross(uCA,W); return vec3(dot(q,W),dot(q,uCA),dot(q,V)); }
float canD(vec3 p){ vec3 W,V; vec3 c=canL(p,W,V); float r=length(c.xz), y=c.y; float nar=smoothstep(CH-.055,CH,abs(y))*.028; vec2 w=vec2(r-(CR-nar),abs(y)-CH); float d=length(max(w+.008,0.))+min(max(w.x,w.y),0.)-.008; d=max(d,-(max(r-(CR-.045),CH-.012-y))); return d*.95; }
float gripD(vec3 p){ vec3 W,V; vec3 c=canL(p,W,V); float r=length(c.xz); float hand = uCS.x>0. ? 1. : -1.; float f=atan(c.z*hand,c.x); float d=9.; float inv = uCA.y<0.&&uMouth==2 ? -1. : 1.;
  for(int i=0;i<4;i++){ float y=(-.150+.066*float(i))*inv; float g=clamp(f,.55,2.55-.12*abs(float(i)-1.5)); vec3 q=vec3(cos(g),0.,sin(g)*hand)*(CR+.026); q.y=y+.012*sin(g*2.); d=sm(d,length(c-q)-(i==0?.030:.0345),.012); }
  float g=clamp(f,-1.75,-.45); d=sm(d,cap(c,vec3(CR+.06,-.045*inv,0.),vec3(CR+.15,uMouth==2?.05:-.05,0.),.072,.066),.03); vec3 t=vec3(cos(g),0.,sin(g)*hand)*(CR+.03); t.y=(.045+.05*(-g-.45))*inv; d=sm(d,length(c-t)-mix(.045,.036,clamp(-g-.5,0.,1.)),.02);
  d=sm(d,el(c-vec3(CR+.055,-.045*inv,0.),vec3(.062,.125,.105)),.05); return d; }
vec3 wristC(){ vec3 W=normalize(uCW-uCA*dot(uCW,uCA)); return uCP+W*(CR+.13)-uCA*(uMouth==2?-.05:.05); }
float fistD(vec3 p){ vec3 F=normalize(uFP-uFE), U=normalize(uFU-F*dot(uFU,F)), S=cross(F,U); if(S.z<0.) S=-S; vec3 q=p-uFP; vec3 l=vec3(dot(q,F),dot(q,U),dot(q,S)); float d=rb(l,vec3(.105,.105,.075),.06);
  for(int i=0;i<4;i++){ float y=-.078+.052*float(i); d=sm(d,cap(l,vec3(.085,y,.02),vec3(.035,y,.082),.034,.032),.012); d=sm(d,cap(l,vec3(.035,y,.082),vec3(-.045,y,.078),.032,.030),.01); }
  if(uThumb>.5){ d=sm(d,cap(l,vec3(-.04,.07,.03),vec3(-.055,.17,.035),.045,.04),.04); d=sm(d,cap(l,vec3(-.055,.17,.035),vec3(-.085,.255,.03),.038,.036),.02); } else d=sm(d,cap(l,vec3(-.05,.07,.06),vec3(.05,.085,.105),.042,.034),.02);
  return d; }
float folds(vec3 p){ return .012*sin(p.y*21.+sin(p.x*9.)*2.+p.z*6.)+.016*(noi(p*7.)-.5); }
float jackD(vec3 p){ float d=el(p-vec3(0.,.58,-.06),vec3(.55,.46,.31)); d=sm(d,el(p-vec3(0.,.0,-.06),vec3(.45,.70,.28)),.18); vec3 m=vec3(abs(p.x),p.yz); d=sm(d,cap(m,vec3(.12,.93,-.08),vec3(.46,.84,-.08),.13,.15),.12);
  // the collar, standing, open in front
  vec3 c=p-vec3(0.,1.01,-.03); float R=length(c.xz*vec2(1.,.95)); float col=max(abs(R-.245-.12*c.y)-.022,abs(c.y+.12*c.z)-.085); float op=.10+.8*max(-c.y+.05,0.); col=sx(col,-(max(abs(c.x)-(.15-.35*c.y),-c.z)),.03); d=sm(d,col-.012,.03);
  // open at the neck
  d=sx(d,-max(max(abs(p.x)-max((p.y-.62)*.42,0.),-p.z),.60-p.y),.02); return d+folds(p)*.8; }
float armD(vec3 p, vec3 s, vec3 e, vec3 h){ vec3 f=normalize(h-e); vec3 w=h-f*.10; float d=cap(p,s,e,.158,.128); d=sm(d,cap(p,e,w,.130,.112),.06); return d+folds(p*1.1)*.9; }
float cuffD(vec3 p, vec3 e, vec3 h){ vec3 f=normalize(h-e), q=p-(h-f*.075); float y=dot(q,f); float r=length(q-f*y); vec2 w=vec2(r-.088,abs(y)-.045); return length(max(w+.02,0.))+min(max(w.x,w.y),0.)-.02+.0025*sin(y*230.); }
float dropsD(vec3 h){ float d=9.; vec3 m=h; d=min(d,el(m-vec3(-.205,.30,.325),vec3(.013,.020,.011))); d=min(d,el(m-vec3(.235,.33,.285),vec3(.012,.019,.011))); d=min(d,el(m-vec3(.10,.515,.372),vec3(.010,.013,.009))); d=min(d,el(m-vec3(-.245,.20,.265),vec3(.011,.017,.01))); d=min(d,el(m-vec3(-.03,.525,.372),vec3(.009,.012,.009)));
  if(uDrop>.5){ d=min(d,el(m-vec3(.215,.215,.30),vec3(.015,.025,.012))); d=min(d,el(m-vec3(-.16,.50,.335),vec3(.013,.021,.011))); d=min(d,el(m-vec3(.265,.43,.20),vec3(.013,.02,.011))); d=min(d,el(m-vec3(-.275,.40,.19),vec3(.013,.02,.011))); } return d; }
vec2 mn(vec2 a, vec2 b){ return a.x<b.x?a:b; }
vec2 map(vec3 p){ vec2 r=vec2(9.,0.); vec3 h=uHR*(p-uHP); float hb=length(h-vec3(0.,.42,0.))-.80;
  if(hb<.12){ r=mn(r,vec2(skinD(h),1.)); r=mn(r,vec2(hairD(h)*.75,2.)); r=mn(r,vec2(bandD(h),3.)); r=mn(r,vec2(browD(h),4.)); r=mn(r,vec2(stacheD(h),5.)); r=mn(r,vec2(teethD(h),6.)); vec3 e=vec3(abs(h.x),h.yz)-vec3(.118,.405,.283); r=mn(r,vec2(length(e)-.078,7.)); r=mn(r,vec2(dropsD(h),8.)); } else r.x=min(r.x,hb);
  float nk=cap(p,vec3(0.,.86,-.07),mix(vec3(0.,1.20,-.03),uHP,.7)+vec3(0.,.02,-.03),.175,.165); if(hb<.12&&r.y==1.) r.x=sm(r.x,nk,.06); else r=mn(r,vec2(nk,1.));
  r=mn(r,vec2(el(p-vec3(0.,.66,-.03),vec3(.40,.36,.245)),9.)); r=mn(r,vec2(jackD(p)*.8,10.));
  vec3 cw=wristC(); r=mn(r,vec2(armD(p,uCS,uCE,cw)*.8,11.)); r=mn(r,vec2(cuffD(p,uCE,cw),13.)); r=mn(r,vec2(armD(p,uFS,uFE,uFP)*.8,12.)); r=mn(r,vec2(cuffD(p,uFE,uFP),13.));
  float cb=length(p-uCP)-.42; if(cb<.1){ r=mn(r,vec2(canD(p),14.)); r=mn(r,vec2(gripD(p),15.)); } else r.x=min(r.x,cb);
  float fb=length(p-uFP)-.36; if(fb<.1) r=mn(r,vec2(fistD(p),15.)); else r.x=min(r.x,fb);
  if(uDrop>.5){ vec3 q=p-(uCP+uCA*(CH+.13)); r=mn(r,vec2(sm(length(q)-.028,cap(q,vec3(0.),vec3(0.,.075,0.),.02,.002),.02),8.)); }
  return r; }
vec3 nrm(vec3 p){ vec2 e=vec2(1.,-1.)*.0011; return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x); }
float shadow(vec3 o, vec3 d){ float r=1., t=.03; for(int i=0;i<26;i++){ float h=map(o+d*t).x; r=min(r,9.*h/t); t+=clamp(h,.02,.14); if(r<.01||t>2.2) break; } return clamp(r,0.,1.); }
float occ(vec3 p, vec3 n){ float a=0., s=1.; for(int i=1;i<=5;i++){ float h=.045*float(i); a+=(h-map(p+n*h).x)*s; s*=.72; } return clamp(1.-1.5*a,0.,1.); }
float zig(float x){ return abs(fract(x)-.5)*2.; }
vec3 jacket(vec3 p, float t, float side, bool arm){ vec3 c;
  if(uMan==0){ if(!arm){ float y=p.y-.60+.55*abs(p.x); c=y>.05?uJ2:y>.0?uJ3:uJ1; float y2=p.y-.42+.55*abs(p.x); if(y2>.0&&y2<.035) c=uJ3; } else { c=t<.50?uJ2:t<.56?uJ3:t<.62?uJ1:t<.66?uJ3:uJ1; } }
  else if(uMan==1){ if(!arm){ float y=p.x+.35*(p.y-.5)+.03*0.; c=y>.0?uJ1:uJ2; float z=p.y-.52-.10*zig(p.x*4.); if(z>0.&&z<.07) c=uJ3; } else { c=side>0.?uJ2:uJ1; if(t>.44&&t<.52||t>.60&&t<.64) c=uJ3; } }
  else { if(!arm){ float z=p.y-.34-.55*p.x*0.-.42*p.x-.09*(zig(p.x*3.2)); c=z>.20?uJ2:z>.15?uJ3:z>.0?uJ1:z>-.05?uJ3:uJ2; } else { c=t<.42?uJ2:t<.47?uJ3:uJ1; } }
  return c; }
void main(){ vec2 uv=((gl_FragCoord.xy+uOff)*2.-uRes)/uRes.y; vec3 rd=normalize(vec3(uv*1.13,-4.9)); vec3 ro=CAM; float t=3., m=0.; bool hit=false; for(int i=0;i<150;i++){ vec2 r=map(ro+rd*t); if(r.x<.0011){ m=r.y; hit=true; break; } t+=r.x*.86; if(t>6.6) break; }
  if(!hit){ O=vec4(0.); return; }
  vec3 p=ro+rd*t, n=nrm(p), h=uHR*(p-uHP), c=vec3(1.); float gloss=24., spec=.25, sss=0., rimk=1.;
  if(m<1.5){ c=uSkin; sss=1.; spec=.38; gloss=30.; float mc=mouthCut(h); if(h.y>-.2&&h.z>.0){ if(mc<.006) { c=vec3(.16,.02,.03); if(uMouth==0&&h.y<.066+1.2*h.x*h.x) c=vec3(.75,.18,.20); spec=.1; sss=0.; } else if(mc<.015) c=mix(uSkin,uLip,.75); }
    vec3 e=vec3(abs(h.x),h.yz)-vec3(.118,.405,.283); if((h.x<0.?max(uLid,uWink):uLid)>.9&&length(e)<.094&&abs(e.y-.018+7.*e.x*e.x)<.0095&&abs(e.x)<.066) { c=uBrow*.5; sss=0.; } 
    c=mix(c,c*vec3(1.12,.62,.55),(.35+uFlush*.55)*smoothstep(.13,.03,length(vec3(abs(h.x),h.yz)-vec3(.19,.24,.27)))); c=mix(c,c*vec3(1.1,.66,.58),uFlush*.45*step(-.15,h.y)*smoothstep(-.1,.3,h.y)); if(uMan!=1) c=mix(c,c*.80,.55*smoothstep(.12,.02,h.y-.0)*step(-.1,h.y)*smoothstep(.0,.15,h.z)*step(.012,mc)); }
  else if(m<2.5){ c=uHair; spec=.5; gloss=16.; float a=atan(h.x,h.z+.02); c*=.80+.30*(uMan==1?noi(h*30.):noi(vec3(a*22.,h.y*5.,h.z*4.))); if(uMan==1) spec=.22; if(uMan==0) c=mix(c,vec3(1.,.90,.62),.35*smoothstep(.7,.95,h.y)); }
  else if(m<3.5){ float y=h.y-.612-.05*h.z; c=abs(y)<.013?uBand2:uBand; spec=.05; }
  else if(m<5.5){ c=m<4.5?uBrow:uHair*.82; spec=.25; }
  else if(m<6.5){ c=vec3(.98,.97,.93); float g=abs(fract(h.x*17.+.5)-.5); c*=mix(.80,1.,smoothstep(.0,.07,g)); spec=.9; gloss=70.; if(uMouth==2&&abs(h.y-(.112-1.5*h.x*h.x))<.006) c=vec3(.25,.1,.08); }
  else if(m<7.5){ vec2 q=vec2(h.x-sign(h.x)*.112,h.y-.405)-uLook; float r=length(q); c=vec3(.98,.97,.95); if(r<.040) c=uMan==0?vec3(.16,.50,.86):uMan==1?vec3(.36,.19,.08):vec3(.18,.52,.30); if(r<.040&&r>.034) c*=.4; if(r<.020) c=vec3(.02); if(length(q-vec2(-.012,.014))<.0085) c=vec3(3.); if(uMouth==2&&r>.041) c=mix(c,vec3(1.,.62,.58),.35); spec=1.; gloss=90.; }
  else if(m<8.5){ c=length(h-vec3(0.,.4,0.))<.6?mix(uSkin,vec3(.9,.97,1.),.45):vec3(.62,.84,1.); spec=2.4; gloss=80.; }
  else if(m<9.5){ c=uTee; spec=.08; }
  else if(m<10.5){ c=jacket(p,0.,0.,false); spec=.42; gloss=22.; if(p.z>.0&&abs(p.x)<.017&&p.y<.66){ c=vec3(.86,.88,.92)*(.55+.45*step(.5,fract(p.y*34.))); spec=1.; } if(p.y>.93) c=uMan==1?uJ3:uJ2; }
  else if(m<12.5){ bool ca=m<11.5; vec3 s=ca?uCS:uFS, e=ca?uCE:uFE, w=ca?wristC():uFP; float l1=length(e-s), l2=length(w-e); float a=clamp(dot(p-s,e-s)/(l1*l1),0.,1.), b=clamp(dot(p-e,w-e)/(l2*l2),0.,1.); float tt = b>0.01 ? .5+.5*b : .5*a; c=jacket(p,tt,s.x,true); spec=.42; gloss=22.; }
  else if(m<13.5){ c=uMan==1?uJ3:uBand; spec=.05; }
  else if(m<14.5){ vec3 q=p-uCP; float y=dot(q,uCA); vec3 Cd=normalize(CAM-uCP); Cd=normalize(Cd-uCA*dot(Cd,uCA)); vec3 Sd=cross(uCA,Cd); float r=length(q-uCA*y); float a=atan(dot(q,Sd),dot(q,Cd)); if(abs(y)<CH-.026&&r>CR-.05){ c=texture(uLabel,vec2(.5+a/6.28318,.5+y/(2.*(CH-.026)))).rgb; c=pow(c,vec3(2.2)); spec=.9; gloss=46.; } else { c=vec3(.78,.81,.85); spec=1.6; gloss=30.; if(y>CH-.03&&r<CR-.05) c=length(q-uCA*y-Sd*.0-Cd*.03)<.035?vec3(.04):vec3(.62,.65,.70); } }
  else { c=uSkin; sss=1.; spec=.35; gloss=30.; }
  bool lin = m>13.5&&m<14.5 || m>5.5&&m<9. || m<1.5 && false; if(!(m>5.5&&m<8.6)&&!(m>13.5&&m<14.5)) {}
  vec3 L=normalize(vec3(-.55,.95,1.15)), F=normalize(vec3(.8,.15,.9)), V=-rd; float ao=occ(p,n), sh=shadow(p+n*.012,L); float nl=dot(n,L), wrap=max((nl+.28*sss)/(1.+.28*sss),0.);
  vec3 sum=vec3(0.); vec3 key=vec3(1.0,.95,.88)*2.35*wrap*mix(vec3(sh),vec3(1.),sss*vec3(.18,.05,.03)); vec3 amb=mix(vec3(.30,.20,.36),vec3(.62,.66,.86),n.y*.5+.5)*.80*ao; vec3 fil=vec3(1.,.62,.72)*.42*max(dot(n,F),0.)*ao; sum=c*(key+amb+fil);
  vec3 H=normalize(L+V); sum+=spec*pow(max(dot(n,H),0.),gloss)*sh*vec3(1.,.97,.92)*1.1; vec3 H2=normalize(F+V); sum+=spec*.35*pow(max(dot(n,H2),0.),gloss*.7)*vec3(1.,.8,.9);
  float fr=pow(1.-max(dot(n,V),0.),3.); sum+=fr*ao*(n.x>0.?vec3(.16,.75,1.):vec3(1.,.22,.72))*.95*smoothstep(-.3,.5,abs(n.x)); 
  sum*=.62; sum=(sum*(2.51*sum+.03))/(sum*(2.43*sum+.59)+.14); O=vec4(pow(clamp(sum,0.,1.),vec3(1./2.2)),1.); }`;
function nrRot(pitch, yaw, roll) {   // world -> head space, column order for WebGL
  const [cp, sp, cy, sy, cr, sr] = [Math.cos(pitch), Math.sin(pitch), Math.cos(yaw), Math.sin(yaw), Math.cos(roll), Math.sin(roll)], mul = (A, B) => A.map((r, i) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
  const Rx = [[1, 0, 0], [0, cp, -sp], [0, sp, cp]], Ry = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], Rz = [[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]]; return mul(Ry, mul(Rx, Rz)); }   // head -> world
function nrMan(version, pose, label, W, H) {   // -> a canvas with him on nothing
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false }), M = NR_MEN[version], P = NR_POSES[pose];
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, NR_FRAG)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), v3 = (n, v) => gl.uniform3f(U(n), ...v), f1 = (n, v) => gl.uniform1f(U(n), v), col = (n, h) => { const c = [1, 3, 5].map(i => Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2)); v3(n, c); }, sub = (p, q) => p.map((x, i) => x - q[i]), norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  const R = nrRot(P.head[1], P.head[2], P.head[3]), hp = P.head[0], toW = v => R.map((r, i) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2] + hp[i]); gl.uniformMatrix3fv(U('uHR'), false, [R[0][0], R[0][1], R[0][2], R[1][0], R[1][1], R[1][2], R[2][0], R[2][1], R[2][2]]);   // (its transpose, by columns: world -> head)
  let can = P.can; if (!can) { const mo = toW([0, 0.105, 0.435]), d = norm(sub(toW([0, 0.42, 1.10]), toW([0, 0.105, 0.435]))), u = toW([0, 1, 0]).map((x, i) => x - hp[i]); can = [mo.map((x, i) => x + d[i] * 0.258 + u[i] * 0.062), d.map(x => -x)];   /* (its lower rim on his lip) */ }
  gl.uniform2f(U('uRes'), W, H); gl.uniform2f(U('uOff'), 0, 0); gl.uniform1i(U('uMan'), version); gl.uniform1i(U('uMouth'), P.mouth); for (const [n, k] of [['uSkin', 'skin'], ['uHair', 'hair'], ['uJ1', 'j1'], ['uJ2', 'j2'], ['uJ3', 'j3'], ['uBand', 'band'], ['uBand2', 'band2'], ['uTee', 'tee'], ['uLip', 'lip'], ['uBrow', 'brow']]) col(n, M[k]);
  v3('uHP', hp); v3('uCP', can[0]); v3('uCA', norm(can[1])); v3('uCS', P.canS); v3('uCE', P.canE); v3('uCW', sub(P.canE, can[0])); v3('uFP', P.fist); v3('uFE', P.fistE); v3('uFS', P.fistS); v3('uFU', P.fistU); f1('uThumb', P.thumb); f1('uLid', P.lid); f1('uWink', P.wink || 0); f1('uBrowT', P.brow); f1('uBrowY', P.browY); f1('uDrop', P.drop); f1('uFlush', P.id === 'thirsty' ? 1 : 0); gl.uniform2f(U('uLook'), ...P.look);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, label); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.viewport(0, 0, W, H); gl.enable(gl.SCISSOR_TEST); const S = 64; for (let y = 0; y < H; y += S) { gl.scissor(0, y, W, S); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); } const px = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return cv; }
if (typeof module !== 'undefined') module.exports = { NR_MEN, NR_POSES };
