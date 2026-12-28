// NO REFUNDS, THE CARTOON MASCOT ON HIS SCREEN (docs/FACILITY-CIRCUIT.md §0, "HE SELLS CANS: RE-FRESH"). The owner, 2026-12-28: "Maybe you can make it like a cartoony looking mascot".
// Three mascots to pick from, each in the owner's three pictures (CHEERS, DRINKING, THIRSTY), each still the 1980s fitness star: a headband, neon, sweat not earned. Drafts, nothing in the game loads this file.
// Drawn by a ray marcher (WebGL2) in flat cartoon colours with an ink line; the names of the drafts, the colours and the sizes are the agent's.
const NM_KINDS = [
  { id: 'champ', pivot: [0, 0.90, 0], faceY: 0.385, faceZ: 0.45, sh: [0.25, 0.80, 0], pal: { head: '#ffd2a6', hair: '#2a1d33', band: '#ffe14a', band2: '#ff3f9a', j1: '#ff4aa0', j2: '#18cfc6', j3: '#fff7dc', pants: '#18cfc6', shoe: '#ffffff', hand: '#ffd2a6', belly: '#ffffff', brow: '#2a1d33', ear: '#ffd2a6' } },
  { id: 'can', pivot: [0, 0.36, 0], faceY: 0.70, faceZ: 0.49, sh: [0.47, 0.86, 0], pal: { head: '#ff7a1f', hair: '#ffd9ee', band: '#ffe14a', band2: '#ff3f9a', j1: '#ffffff', j2: '#ffffff', j3: '#16c7c0', pants: '#16c7c0', shoe: '#ff3f9a', hand: '#ffffff', belly: '#ffe9c9', brow: '#4a1a10', ear: '#dfe6ee' } },
  { id: 'tanuki', pivot: [0, 0.92, 0], faceY: 0.36, faceZ: 0.44, sh: [0.27, 0.80, 0], pal: { head: '#b5824f', hair: '#5a3a2a', band: '#ffffff', band2: '#2f6bff', j1: '#2f6bff', j2: '#8ee51f', j3: '#ffffff', pants: '#2f6bff', shoe: '#ffe14a', hand: '#5a3a2a', belly: '#ffe9c4', brow: '#3a241a', ear: '#5a3a2a' } },
];
const NM_POSES = [
  { id: 'cheers', head: [0, 0.10, -0.10], can: [[0.63, 1.13, 0.60], [-0.12, 1, 0.10]], grip: [1, 0, -0.35], canE: [0.80, 0.56, 0.16], fist: [-0.68, 0.84, 0.46], fistE: [-0.58, 0.62, -0.06], fistU: [0.10, 1, 0.25], thumb: 1, feet: [[-0.25, 0.08, 0.05], [0.25, 0.08, 0.02]], knee: 0.02, mouth: 0, eye: 0, brow: [-0.10, 0.028] },
  { id: 'drinking', head: [-0.20, -0.52, 0.07], can: null, canE: [-0.80, 0.86, 0.34], fist: [0.36, 0.50, 0.16], fistE: [0.70, 0.62, 0.02], fistU: [0.2, 0.3, 1], thumb: 0, feet: [[-0.25, 0.08, 0.05], [0.25, 0.08, 0.02]], knee: 0, mouth: 1, eye: 1, brow: [-0.14, 0.0] },
  { id: 'thirsty', head: [0.14, 0.05, 0.08], can: [[0.72, 1.32, 0.58], [-0.36, -1, 0.10]], grip: [1, 0, -0.35], canE: [0.86, 0.56, 0.14], fist: [-0.66, 0.98, 0.46], fistE: [-0.64, 0.52, 0.14], fistU: [0.35, 1, 0.1], thumb: 0, feet: [[-0.31, 0.08, 0.06], [0.31, 0.08, 0.04]], knee: 0.10, mouth: 2, eye: 2, brow: [0.55, -0.02] },
];
const NM_FRAG = `#version 300 es
precision highp float; out vec4 O; uniform vec2 uRes; uniform int uK, uMouth, uEye, uPass; uniform vec3 uP[13]; uniform vec3 uHP; uniform mat3 uHR; uniform vec3 uCP, uCA, uCE, uCW, uFP, uFE, uFU, uSR, uSL, uCS, uFS, uF0, uF1; uniform float uHand, uDropW, uOffX, uThumb, uKnee, uDrop, uFY, uFZ; uniform vec2 uBrow; uniform sampler2D uLabel, uBody;
const float CR=.150, CH=.245; const vec3 CAM=vec3(0.,1.05,9.);
float el(vec3 p, vec3 r){ float k0=length(p/r), k1=length(p/(r*r)); return k0*(k0-1.)/max(k1,1e-4); }
float cap(vec3 p, vec3 a, vec3 b, float r1, float r2){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(r1,r2,h); }
float rb(vec3 p, vec3 b, float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float cyl(vec3 p, float r, float h, float k){ vec2 w=vec2(length(p.xz)-r,abs(p.y)-h)+k; return length(max(w,0.))+min(max(w.x,w.y),0.)-k; }
float sm(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float sx(float a,float b,float k){ return -sm(-a,-b,k); }
// a hose: a bent tube from a over the joint e to b
float hose(vec3 p, vec3 a, vec3 e, vec3 b, float r){ vec3 A=a, C=b, B=e; float d=9.; vec3 o=A; for(int i=1;i<=11;i++){ float t=float(i)/11.; vec3 q=mix(mix(A,B,t),mix(B,C,t),t); d=min(d,cap(p,o,q,r,r)); o=q; } return d; }
float headD(vec3 h){ float d;
  if(uK==0){ d=el(h-vec3(0.,.47,0.),vec3(.455,.44,.42)); d=sm(d,el(h-vec3(0.,.27,.05),vec3(.40,.27,.35)),.14); if(uMouth==1){ d=sm(d,length(vec3(abs(h.x),h.yz)-vec3(.23,.26,.26))-.125,.14); } return d; }
  if(uK==1){ d=cyl(h-vec3(0.,.62,0.),.48,.57,.07); return d; }
  d=el(h-vec3(0.,.42,0.),vec3(.50,.40,.41)); d=sm(d,el(vec3(abs(h.x),h.yz)-vec3(.34,.27,.02),vec3(.22,.17,.24)),.10); if(uMouth==1) d=sm(d,length(vec3(abs(h.x),h.yz)-vec3(.25,.24,.25))-.12,.08); return d; }
float earD(vec3 h){ vec3 m=vec3(abs(h.x),h.yz); if(uK==0) return el(m-vec3(.455,.40,-.02),vec3(.07,.10,.06)); if(uK==1) return 9.; return sx(el(m-vec3(.37,.80,-.05),vec3(.145,.155,.075)),-el(m-vec3(.37,.80,.05),vec3(.085,.095,.06)),.01); }
float hairD(vec3 h){ if(uK==0){ // a big swept 1980s head of hair: a quiff to one side, full sides and a tail of hair at the neck
    float d=el(h-vec3(0.,.80,-.05),vec3(.47,.24,.42)); d=sm(d,el(h-vec3(-.16,.93,.16),vec3(.30,.18,.24)),.07); d=sm(d,el(h-vec3(.20,.90,.14),vec3(.24,.16,.22)),.05); d=sm(d,el(h-vec3(-.36,.97,.10),vec3(.17,.13,.16)),.04); d=sm(d,el(vec3(abs(h.x),h.yz)-vec3(.42,.52,-.13),vec3(.115,.30,.20)),.07); d=sm(d,el(h-vec3(0.,.35,-.30),vec3(.44,.46,.17)),.10);
    vec3 m=vec3(abs(h.x),h.yz); for(int i=0;i<3;i++){ float f=float(i); d=sm(d,cap(m,vec3(.36-.12*f,.12,-.28),vec3(.50-.16*f,-.12-.02*f,-.22),.11,.012),.05); } return d; }
  if(uK==1){ // the foam it wears for its 1980s hair
    float d=el(h-vec3(0.,1.20,0.),vec3(.43,.15,.40)); d=sm(d,length(h-vec3(-.27,1.36,.14))-.22,.05); d=sm(d,length(h-vec3(.03,1.35,.12))-.21,.05); d=sm(d,length(h-vec3(.28,1.27,.10))-.16,.05); d=sm(d,length(h-vec3(-.36,1.55,.12))-.17,.05); d=sm(d,length(h-vec3(-.13,1.53,.08))-.16,.05); d=sm(d,length(h-vec3(-.53,1.62,.12))-.10,.04); d=sm(d,length(h-vec3(-.40,1.22,.10))-.13,.04); d=sm(d,length(h-vec3(.41,1.20,.06))-.12,.04); d=sm(d,length(h-vec3(0.,1.30,-.20))-.24,.06); d=sm(d,cap(h,vec3(.33,1.15,.33),vec3(.335,.96,.385),.075,.055),.05); return d; }
  // the tanuki's cheek fur, dark tufts
  vec3 m=vec3(abs(h.x),h.yz); float d=9.; for(int i=0;i<3;i++){ float f=float(i); d=min(d,cap(m,vec3(.42,.33-.085*f,-.02),vec3(.625-.045*f,.35-.135*f,-.03),.07,.008)); } return d; }
float tabD(vec3 h){ return 9.; vec3 q=h-vec3(0.,1.165,.04); float d=el(q-vec3(0.,.035,.0),vec3(.12,.016,.17)); d=max(d,-cyl(q-vec3(0.,.03,-.07),.045,.06,.005)); return d; }
float bandY(){ return uK==0?.742:uK==1?1.055:.60; }
float bandD(vec3 h){ float y=h.y-bandY(); vec2 rr=uK==0?vec2(.425,.392):uK==1?vec2(.486,.486):vec2(.445,.375); float r=length(h.xz/rr); vec2 w=abs(vec2((r-1.)*rr.x,y))-vec2(.022,.052); float d=length(max(w,0.))+min(max(w.x,w.y),0.)-.014;
  // its knot's two tails, at the side
  vec3 k=vec3(uK==1?.49:.44,bandY(),-.05); d=min(d,cap(h,k,k+vec3(.17,-.03,-.06),.03,.045)); d=min(d,cap(h,k,k+vec3(.13,-.17,-.06),.03,.045)); return d; }
float browD(vec3 h){ float s=abs(h.x), w=uK==0?1.15:1.; float y=uFY+.215+uBrow.y; float zz=uFZ-(uK==1?.035:.04); vec3 a=vec3(.075,y-uBrow.x*.10,zz+.02), b=vec3(.175,y+.02,zz-.02), c=vec3(.265,y+uBrow.x*.06-.012,zz-.10); vec3 m=vec3(s,h.yz); return sm(cap(m,a,b,.030*w,.034*w),cap(m,b,c,.034*w,.014),.02); }
float noseD(vec3 h){ if(uK==0) return el(h-vec3(0.,uFY-.015,uFZ-.03),vec3(.052,.046,.05)); if(uK==1) return 9.; return el(h-vec3(0.,uFY-.012,uFZ+.075),vec3(.066,.044,.04)); }
float muzD(vec3 h){ if(uK!=2) return 9.; return el(h-vec3(0.,uFY-.095,uFZ-.10),vec3(.215,.145,.17)); }
vec3 canL(vec3 p, out vec3 W, out vec3 V){ vec3 q=p-uCP; W=normalize(uCW-uCA*dot(uCW,uCA)); V=cross(uCA,W); return vec3(dot(q,W),dot(q,uCA),dot(q,V)); }
float canD(vec3 p){ vec3 W,V; vec3 c=canL(p,W,V); float r=length(c.xz), y=c.y; float nar=smoothstep(CH-.045,CH,abs(y))*.024; vec2 w=vec2(r-(CR-nar),abs(y)-CH); float d=length(max(w+.008,0.))+min(max(w.x,w.y),0.)-.008; return max(d,-(max(r-(CR-.04),CH-.012-y)))*.95; }
vec3 wristC(){ vec3 W=normalize(uCW-uCA*dot(uCW,uCA)); return uMouth==1 ? uCP+W*(CR+.15)-uCA*.10 : uCP+W*(CR+.10)-vec3(0.,1.,0.)*uDropW; }
// a cartoon hand round the can: three fat fingers and a thumb
float gripD(vec3 p){ vec3 W,V; vec3 c=canL(p,W,V); float hand=uHand; float f=atan(c.z*hand,c.x), d=9., inv=uCA.y<0.&&uMouth==2?-1.:1.;
  for(int i=0;i<3;i++){ float y=(-.180+.082*float(i))*inv; float g=clamp(f,.5,2.35-.12*abs(float(i)-1.)); vec3 q=vec3(cos(g),0.,sin(g)*hand)*(CR+.028); q.y=y; d=sm(d,length(c-q)-.045,.012); }
  float g=clamp(f,-1.7,-.4); vec3 t=vec3(cos(g),0.,sin(g)*hand)*(CR+.034); t.y=(-.02+.04*(-g-.4))*inv; d=sm(d,length(c-t)-.050,.02); d=sm(d,el(c-vec3(CR+.06,-.09*inv,0.),vec3(.085,.135,.12)),.05); if(uMouth!=1) d=sm(d,cap(p,uCP+W*(CR+.065)-uCA*.10*inv,wristC(),.085,.075),.05); return d; }
float fistD(vec3 p){ vec3 F=normalize(uFP-uFE), U=normalize(uFU-F*dot(uFU,F)), S=cross(F,U); if(S.z<0.) S=-S; vec3 q=p-uFP; vec3 l=vec3(dot(q,F),dot(q,U),dot(q,S)); float d=rb(l,vec3(.115,.115,.085),.075);
  for(int i=0;i<3;i++){ float y=-.078+.074*float(i); d=sm(d,cap(l,vec3(.085,y,.03),vec3(-.035,y,.098),.046,.044),.010); }
  if(uThumb>.5){ d=sm(d,cap(l,vec3(-.045,.08,.03),vec3(-.045,.20,.05),.058,.054),.04); d=sm(d,cap(l,vec3(-.045,.20,.05),vec3(-.060,.30,.045),.052,.050),.02); } else d=sm(d,cap(l,vec3(-.05,.085,.06),vec3(.05,.10,.115),.052,.044),.02); return d; }
float torsoD(vec3 p){ if(uK==1) return 9.; vec3 r=uK==0?vec3(.30,.33,.23):vec3(.385,.36,.33); float d=el(p-vec3(0.,.60,0.),r); if(uK==0) d=sm(d,cap(p,vec3(-.17,.80,0.),vec3(.17,.80,0.),.115,.115),.12); return d; }
float bellyD(vec3 p){ if(uK==1) return 9.; vec3 r=uK==0?vec3(.262,.30,.21):vec3(.372,.35,.335); return el(p-vec3(0.,.60,uK==0?.012:.012),r); }
float jackD(vec3 p){ float d=torsoD(p); if(d>8.) return d; d-=.016; float open=uK==0?max((p.y-.70)*.75,0.):.055+.62*max(p.y-.42,0.)-.9*max(p.y-.72,0.); d=max(d,-(max(abs(p.x)-open,-p.z)))
  ; d=max(d,.36-p.y); if(uK==0) d=sm(d,max(abs(length(p.xz)-.20)-.03,abs(p.y-.90)-.045)-.012,.03); return d; }
float shoeD(vec3 p, vec3 f, float s){ vec3 q=p-f; q.xz=mat2(cos(s),-sin(s),sin(s),cos(s))*q.xz; float d=el(q-vec3(0.,.0,.07),vec3(.125,.095,.20)); d=sm(d,el(q-vec3(0.,.05,-.03),vec3(.10,.10,.11)),.05); return max(d,-(q.y+.07)); }
float tailD(vec3 p){ if(uK!=2) return 9.; float d=cap(p,vec3(.24,.42,-.28),vec3(.50,.46,-.34),.10,.17); d=sm(d,cap(p,vec3(.50,.46,-.34),vec3(.70,.66,-.34),.17,.12),.08); return sm(d,cap(p,vec3(.70,.66,-.34),vec3(.76,.84,-.34),.12,.03),.06); }
float leafD(vec3 h){ if(uK!=2) return 9.; vec3 q=h-vec3(-.06,.735,.36); float a=.45; q.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xy; float w=.085*(1.-pow(abs(q.y)/.15,1.6)); vec2 e=vec2(abs(q.x)-max(w,0.),abs(q.y)-.15); return max(max(e.x*.8,e.y),abs(q.z+.3*q.x*q.x)-.012)-.006; }
float beadD(vec3 h){ float d=9.; if(uK==1){ d=min(d,el(h-vec3(-.40,.90,.28),vec3(.030,.042,.02))); d=min(d,el(h-vec3(.40,.88,.285),vec3(.026,.036,.02))); d=min(d,el(h-vec3(-.43,.44,.225),vec3(.026,.036,.02))); d=min(d,el(h-vec3(.42,.40,.24),vec3(.032,.046,.02))); d=min(d,el(h-vec3(-.36,.14,.32),vec3(.022,.030,.018))); d=min(d,el(h-vec3(.34,.13,.34),vec3(.022,.030,.018))); return d; }
  vec3 c=uK==0?vec3(.395,.46,.20):vec3(.43,.47,.17); d=el(h-c,vec3(.032,.050,.026)); d=min(d,cap(h,c+vec3(0.,.03,0.),c+vec3(.0,.085,-.01),.018,.003)); vec3 c2=vec3(-c.x+.02,c.y-.10,c.z+.03); d=min(d,el(h-c2,vec3(.026,.040,.022))); return d; }
vec2 mn(vec2 a, vec2 b){ return a.x<b.x?a:b; }
vec2 map(vec3 p){ vec2 r=vec2(9.,0.); vec3 h=uHR*(p-uHP); r=mn(r,vec2(headD(h),1.)); r=mn(r,vec2(hairD(h)*.9,2.)); r=mn(r,vec2(bandD(h)*.9,3.)); r=mn(r,vec2(browD(h),4.)); r=mn(r,vec2(earD(h),5.)); r=mn(r,vec2(noseD(h),6.)); r=mn(r,vec2(muzD(h),17.)); r=mn(r,vec2(leafD(h)*.8,18.)); r=mn(r,vec2(tabD(h),20.)); r=mn(r,vec2(beadD(h),15.));
  r=mn(r,vec2(bellyD(p),16.)); r=mn(r,vec2(jackD(p),7.)); r=mn(r,vec2(tailD(p),19.));
  if(uK!=1){ float pn=max(torsoD(p)-.010,p.y-.405); vec3 h0=vec3(-.14,.36,0.), h1=vec3(.14,.36,0.); pn=sm(pn,hose(p,h0,mix(h0,uF0,.5)+vec3(-uKnee,0.,uKnee),uF0+vec3(0.,.10,-.02),.105),.05); pn=sm(pn,hose(p,h1,mix(h1,uF1,.5)+vec3(uKnee,0.,uKnee),uF1+vec3(0.,.10,-.02),.105),.05); r=mn(r,vec2(pn,13.)); }
  else { vec3 h0=vec3(-.19,.40,0.), h1=vec3(.19,.40,0.); float pn=min(hose(p,h0,mix(h0,uF0,.5)+vec3(-uKnee,0.,uKnee),uF0+vec3(0.,.12,-.02),.055),hose(p,h1,mix(h1,uF1,.5)+vec3(uKnee,0.,uKnee),uF1+vec3(0.,.12,-.02),.055)); r=mn(r,vec2(pn,8.)); r=mn(r,vec2(min(cap(p,uF0+vec3(0.,.12,-.02),uF0+vec3(0.,.17,-.02),.075,.072),cap(p,uF1+vec3(0.,.12,-.02),uF1+vec3(0.,.17,-.02),.075,.072)),13.)); }
  r=mn(r,vec2(min(shoeD(p,uF0,.42),shoeD(p,uF1,-.42)),14.));
  vec3 cw=wristC(); float ar=uK==1?.055:uK==0?.092:.100; r=mn(r,vec2(min(hose(p,uCS,uCE,cw,ar),hose(p,uFS,uFE,uFP,ar)),8.));
  vec3 cd=normalize(cw-uCE), fd=normalize(uFP-uFE); float cr=uK==1?.078:.108; r=mn(r,vec2(min(cap(p,cw-cd*.09,cw-cd*.02,cr,cr),cap(p,uFP-fd*.17,uFP-fd*.10,cr,cr)),9.));
  r=mn(r,vec2(min(gripD(p),fistD(p)),10.)); r=mn(r,vec2(canD(p),11.));
  if(uDrop>.5){ vec3 q=p-(uCP+uCA*(CH+.02)-vec3(0.,.13,0.)); r=mn(r,vec2(sm(length(q)-.036,cap(q,vec3(0.),vec3(0.,.10,0.),.026,.003),.02),15.)); }
  return r; }
vec3 nrm(vec3 p){ vec2 e=vec2(1.,-1.)*.0013; return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x); }
float shadow(vec3 o, vec3 d){ float t=.05; for(int i=0;i<22;i++){ float h=map(o+d*t).x; if(h<.004) return 0.; t+=clamp(h,.03,.16); if(t>1.8) break; } return 1.; }
float e2(vec2 p, vec2 r){ float k0=length(p/r), k1=length(p/(r*r)); return k0*(k0-1.)/max(k1,1e-4); }
float s2(vec2 p, vec2 a, vec2 b, float r){ vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
// the face, painted on: eyes, mouth, cheeks. q is from the face's middle
vec3 face(vec3 c, vec2 q, vec3 ink){ float ax=abs(q.x); vec2 m=vec2(ax,q.y);
  if(uK==2){ float pt=e2(m-vec2(.185,.085),vec2(.150,.125)); if(pt<0.) c=uP[1]; if(e2(m-vec2(.0,.23),vec2(.05,.12))<0.) c=uP[10]; }
  float bl=e2(m-vec2(uK==1?.275:.30,-.055),vec2(.062,.040)); if(bl<0.) c=uK==2?mix(c,vec3(1.,.42,.38),.55):mix(c,vec3(1.,.30,.36),uK==1?.75:.55);
  vec2 ec=vec2(uK==2?.175:.165,.085), ep=m-ec; vec3 lash=uK==2?vec3(1.,.95,.85):ink;
  bool wink = uEye==0&&q.x<0.;
  if(uEye==1||wink){ float yy=ep.y+7.5*ep.x*ep.x-.035; if(abs(ep.x)<.078&&abs(yy)<.0185) c=lash; }
  else { float w=e2(ep,vec2(.082,.108)); float cut=uEye==2?ep.y-(.030+.62*ep.x):-1.; if(w<0.){ c=vec3(1.); vec2 lk=vec2(q.x-sign(q.x)*ec.x,q.y-ec.y)-vec2(uEye==2?-sign(q.x)*.018:.010,uEye==2?-.022:.0); float pr=uEye==2?.032:.058; if(e2(lk,vec2(pr,pr*1.35))<0.) c=ink; if(uEye!=2&&length(lk-vec2(.020,.036))<.020) c=vec3(1.); if(uEye!=2&&length(lk+vec2(.018,.036))<.010) c=vec3(1.); if(cut>0.) c=uK==2?uP[1]:uK==1?uP[0]:uP[0]*vec3(.98,.86,.80); if(abs(cut)<.013) c=ink; } if(abs(w)<.0095&&cut<.013) c=ink; if(uK==2&&w>0.&&w<.0095) c=ink; }
  return c; }
vec4 mouth(vec2 q, vec3 ink){ // -> colour and whether it is mouth; q from the mouth's middle
  float s=uK==2?.86:1.; q/=s; float ax=abs(q.x);
  if(uMouth==0){ float top=q.y-(.045+1.0*q.x*q.x), bow=e2(q-vec2(0.,.045),vec2(.185,.175)); float d=max(top,bow); if(d>.012) { float cr=s2(vec2(ax,q.y),vec2(.186,.072),vec2(.205,.098),.0085); return cr<0.?vec4(ink,1.):vec4(0.); } if(d>-.004) return vec4(ink,1.); if(top>-.058) return vec4(top>-.052?vec3(1.):ink,1.); if(e2(q-vec2(0.,-.115),vec2(.105,.062))<0.) return vec4(1.,.42,.46,1.); return vec4(.45,.05,.12,1.); }
  if(uMouth==1){ float c=abs(q.y-.012-2.2*(ax-.13)*(ax-.13)-.0); if(ax>.10&&ax<.225&&abs(q.y-(.0+3.6*(ax-.10)*(ax-.10)*4.*.35))<.010) return vec4(ink,1.); return e2(q,vec2(.07,.055))<0.?vec4(.45,.05,.12,1.):vec4(0.); }
  float w=.0+1.15*q.x*q.x; vec2 b=vec2(ax,q.y+w); vec2 k=abs(b-vec2(0.,.0))-vec2(.150,.062)+.035; float d=length(max(k,0.))+min(max(k.x,k.y),0.)-.035; if(d>.012) return vec4(0.); if(d>-.004) return vec4(ink,1.); float g=abs(fract(q.x*13.+.5)-.5)/13.; if(g<.0052||abs(b.y)<.0062) return vec4(ink,1.); return vec4(1.); }
void main(){ vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y; vec3 ro=CAM, rd=normalize(vec3(uv*1.24+vec2(uOffX,0.),-9.)); float t=7.6, m=0.; bool hit=false; for(int i=0;i<140;i++){ vec2 r=map(ro+rd*t); if(r.x<.0013){ m=r.y; hit=true; break; } t+=r.x*.88; if(t>10.4) break; } if(!hit){ O=vec4(0.); return; }
  vec3 p=ro+rd*t, n=nrm(p), h=uHR*(p-uHP), hn=uHR*n; if(uPass==1){ float id=m; if(m==7.||m==8.) id=8.; O=vec4(id/32.,n.x*.5+.5,n.y*.5+.5,clamp((t-7.6)/2.8,0.,1.)*.98+.02); return; }
  vec3 ink=vec3(.10,.05,.16), c=vec3(1.); float sp=0.; // the palette: 0 head 1 hair 2 band 3 band2 4 j1 5 j2 6 j3 7 pants 8 shoe 9 hand 10 belly 11 brow 12 ear
  if(m==1.){ c=uP[0]; if(uK==1){ float a=atan(h.x,h.z); float y=h.y-.62; c=texture(uBody,vec2(.5+a/6.28318,.5+y/1.14)).rgb; sp=1.; float fo=e2(vec2(h.x,h.y-uFY-.005),vec2(.385,.285)); if(h.z>0.&&fo<0.) c=uP[10]; if(h.z>0.&&abs(fo)<.010) c=ink; if(abs(y)>.525) c=vec3(.80,.85,.91); } 
    if(h.z>0.){ c=face(c,vec2(h.x,h.y-uFY),ink); if(uK!=2){ vec4 o=mouth(vec2(h.x,h.y-uFY+(uK==1?.135:.135)),ink); if(o.a>.5) c=o.rgb; } } }
  else if(m==17.){ c=uP[10]; vec4 o=mouth(vec2(h.x,h.y-uFY+.150),ink); if(o.a>.5) c=o.rgb; else if(uMouth!=2&&abs(h.x)<.007&&h.y-uFY<-.03&&h.y-uFY>-.12) c=ink; }
  else if(m==2.){ c=uP[1]; sp=uK==2||h.y<.90?0.:1.; if(uK==1){ sp=0.; vec2 g=vec2(h.x*7.,h.y*7.); vec2 id=floor(g), f=fract(g)-.5; float hh=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5); float rr=.10+.22*hh; float dd=length(f-vec2(hh-.5,fract(hh*7.)-.5)*.3); if(dd<rr&&hh>.35) c=vec3(1.); if(abs(dd-rr)<.045&&hh>.35) c=vec3(1.,.66,.85); } } else if(m==3.){ float y=h.y-bandY(); c=abs(y)<.020&&length(h.xz)<.53?uP[3]:uP[2]; } else if(m==4.) c=uP[11]; else if(m==5.) c=uK==2&&h.z>.0?uP[0]:uP[12]; else if(m==6.){ c=uK==0?uP[0]*vec3(1.,.84,.78):ink; sp=uK==0?0.:1.; }
  else if(m==7.){ c=uP[4]; if(uK==0){ float y=p.y-.66+.55*abs(p.x); c=y>.05?uP[5]:y>.0?uP[6]:uP[4]; if(p.z>0.&&abs(p.x)<.012) c=ink; if(p.y>.86) c=uP[4]; } else { float y=p.y-.60-.10*abs(fract(p.x*3.5)-.5)*2.; if(y>0.&&y<.07) c=uP[6]; else if(y>=.07) c=uP[5]; } sp=.6; }
  else if(m==8.){ if(uK==1) c=vec3(.99,.98,1.); else { bool ca=dot(p-uCP,p-uCP)<dot(p-uFP,p-uFP); vec3 s=ca?uCS:uFS, w=ca?wristC():uFP; float a=dot(p-s,w-s)/dot(w-s,w-s); c=uK==0?(a<.30?uP[5]:a<.38?uP[6]:uP[4]):(a<.34?uP[5]:a<.44?uP[6]:uP[4]); sp=.6; } if(uK==1) c=vec3(.13,.09,.20); }
  else if(m==9.) c=uK==1?uP[3]:uP[2]; else if(m==10.){ c=uP[9]; }
  else if(m==11.){ vec3 q=p-uCP; float y=dot(q,uCA); vec3 Cd=normalize(CAM-uCP); Cd=normalize(Cd-uCA*dot(Cd,uCA)); vec3 Sd=cross(uCA,Cd); float r=length(q-uCA*y), a=atan(dot(q,Sd),dot(q,Cd)); if(abs(y)<CH-.024&&r>CR-.05) c=texture(uLabel,vec2(.5+a/6.28318,.5+y/(2.*(CH-.024)))).rgb; else { c=vec3(.84,.88,.93); if(y>CH-.03&&r<CR-.04) c=length(q-uCA*y-Cd*.03)<.034?ink:vec3(.66,.71,.78); } sp=1.; }
  else if(m==13.){ c=uP[7]; if(uK!=1&&abs(abs(p.x)-.36)<.0) c=uP[6]; } else if(m==14.){ c=uP[8]; if(p.y<.052) c=uK==0?uP[3]:vec3(1.); if(uK==0&&p.y>.075&&abs(fract((p.z+p.y)*9.)-.5)<.12&&p.z>-.02&&p.z<.13) c=uP[5]; sp=.6; }
  else if(m==15.){ c=vec3(.62,.88,1.); sp=1.; } else if(m==16.) c=uP[10]; else if(m==18.){ c=vec3(.30,.78,.26); } else if(m==19.){ float a=(p.x-.24)*1.0+(p.y-.42)*.9; c=fract(a*3.4)<.42?uP[1]:uP[0]; } else if(m==20.) { c=vec3(.72,.77,.84); sp=1.; }
  vec3 L=normalize(vec3(-.62,.95,.95)), V=-rd; float nl=dot(n,L); float lit=smoothstep(.02,.06,nl)*shadow(p+n*.02,L); if(m==1.&&uK!=1||m==17.||m==6.) lit=smoothstep(-.10,-.06,nl);   // (no shadow thrown on the face: a clean cartoon)
  vec3 sh=c*vec3(.70,.58,.78); vec3 col=mix(sh,c,lit); vec3 H=normalize(L+V); if(sp>0.&&lit>.5) col=mix(col,vec3(1.),smoothstep(.965,.972,dot(n,H))*.75*sp); float rim=smoothstep(.62,.66,1.-dot(n,V))*step(.15,n.x)*(1.-lit); col=mix(col,c*1.05+.10,rim*.6); O=vec4(clamp(col,0.,1.),1.); }`;
const nmRot = (pitch, yaw, roll) => { const c = Math.cos, s = Math.sin, mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((v, x, k) => v + x * B[k][j], 0))); return mul([[c(yaw), 0, s(yaw)], [0, 1, 0], [-s(yaw), 0, c(yaw)]], mul([[1, 0, 0], [0, c(pitch), -s(pitch)], [0, s(pitch), c(pitch)]], [[c(roll), -s(roll), 0], [s(roll), c(roll), 0], [0, 0, 1]])); };
// (kind 0..2, pose 0..2, the label's canvas, size) -> a canvas with the mascot on nothing, its ink line drawn
function nmMascot(kind, pose, label, W, H, body) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false }), K = NM_KINDS[kind], P = NM_POSES[pose];
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, NM_FRAG)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), v3 = (n, v) => gl.uniform3f(U(n), ...v), f1 = (n, v) => gl.uniform1f(U(n), v), i1 = (n, v) => gl.uniform1i(U(n), v), sub = (p, q) => p.map((x, i) => x - q[i]), norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  gl.uniform3fv(U('uP'), ['head', 'hair', 'band', 'band2', 'j1', 'j2', 'j3', 'pants', 'shoe', 'hand', 'belly', 'brow', 'ear'].flatMap(k => [1, 3, 5].map(i => parseInt(K.pal[k].substr(i, 2), 16) / 255)));
  const k1 = kind === 1, hd = k1 ? [P.head[0] * 0.55, P.head[1] * 0.8, P.head[2] * 0.8] : P.head, R = nmRot(...hd), hp = K.pivot.slice(); if (pose === 2 && !k1) { hp[1] -= 0.04; hp[2] += 0.08; } const toW = v => R.map((r, i) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2] + hp[i]);
  gl.uniformMatrix3fv(U('uHR'), false, [R[0][0], R[0][1], R[0][2], R[1][0], R[1][1], R[1][2], R[2][0], R[2][1], R[2][2]]);
  const out = k1 ? 1.18 : kind === 2 ? 1.06 : 1, side = (v) => [v[0] * (Math.abs(v[0]) > 0.3 ? out : 1), v[1], v[2]]; let can = P.can && [side(P.can[0]), P.can[1]]; if (k1 && can) can[0][0] = Math.min(can[0][0], 0.80);
  if (!can) { const mo = toW([0, K.faceY - 0.13, K.faceZ + (kind === 2 ? 0.05 : -0.03)]), d = norm(sub(toW([0, K.faceY + 0.16, 1.3]), toW([0, K.faceY - 0.13, K.faceZ]))), u = toW([0, 1, 0]).map((x, i) => x - hp[i]); can = [mo.map((x, i) => x + d[i] * 0.20 + u[i] * 0.03), d.map(x => -x)]; }
  const s0 = K.sh, sR = k1 ? toW([s0[0], s0[1] - hp[1], 0]) : s0, sL = k1 ? toW([-s0[0], s0[1] - hp[1], 0]) : [-s0[0], s0[1], s0[2]], canE = side(P.canE), fist = side(P.fist), fistE = side(P.fistE), left = canE[0] < 0; if (kind === 2 && pose === 1) { fist[0] = 0.42; fist[2] = 0.20; } if (k1 && pose === 1) { fist[0] = 0.50; fist[1] = 0.58; fist[2] = 0.14; fistE[0] = 0.86; fistE[1] = 0.70; canE[0] = -0.92; }
  gl.uniform2f(U('uRes'), W, H); i1('uK', kind); i1('uMouth', P.mouth); i1('uEye', P.eye); v3('uHP', hp); v3('uCP', can[0]); v3('uCA', norm(can[1])); v3('uCS', left ? sL : sR); v3('uFS', left ? sR : sL); v3('uCE', canE); const gw = P.grip || sub(canE, can[0]), A0 = norm(can[1]), W0 = norm(gw.map((x, i) => x - A0[i] * (gw[0] * A0[0] + gw[1] * A0[1] + gw[2] * A0[2]))), Vz = A0[0] * W0[1] - A0[1] * W0[0]; v3('uCW', gw); f1('uHand', P.grip ? Math.sign(Vz) || 1 : left ? -1 : 1); f1('uDropW', 0.19); v3('uFP', fist); v3('uFE', fistE); v3('uFU', P.fistU); f1('uOffX', (pose === 1 ? 0 : 0.03) + (k1 && pose !== 1 ? 0.03 : 0)); f1('uThumb', P.thumb); f1('uDrop', pose === 2 ? 1 : 0); v3('uF0', P.feet[0]); v3('uF1', P.feet[1]); f1('uKnee', P.knee); f1('uFY', K.faceY); f1('uFZ', K.faceZ); gl.uniform2f(U('uBrow'), ...P.brow);
  [label, body || label].forEach((c, u) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); i1(u ? 'uBody' : 'uLabel', u); });
  gl.viewport(0, 0, W, H); gl.enable(gl.SCISSOR_TEST); const draw = pass => { i1('uPass', pass); for (let y = 0; y < H; y += 64) { gl.scissor(0, y, W, 64); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); } const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
  const C = draw(0), G = draw(1), out2 = document.createElement('canvas'); out2.width = W; out2.height = H; const g = out2.getContext('2d'), im = g.createImageData(W, H), D = im.data, w1 = Math.max(1, Math.round(W * 0.0030)), w2 = Math.max(2, Math.round(W * 0.0062)), ring = r => { const L = []; for (let i = 0; i < 12; i++) L.push([Math.round(Math.cos(i * Math.PI / 6) * r), Math.round(Math.sin(i * Math.PI / 6) * r)]); return L; }, r1 = ring(w1), r2 = ring(w2);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, o = ((H - 1 - y) * W + x) * 4, id = G[i], dz = G[i + 3]; let ink = 0, cr = 0;
    for (const [dx, dy] of r2) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = (Y * W + X) * 4; if ((G[j] === 0) !== (id === 0)) { ink = 1; break; } }
    if (!ink && id) for (const [dx, dy] of r1) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = (Y * W + X) * 4; if (!G[j]) continue; if (Math.abs(G[j] - id) > 3 || Math.abs(G[j + 3] - dz) > 7) { ink = 1; break; } if (id !== 8 * 8 && Math.abs(G[j + 1] - G[i + 1]) + Math.abs(G[j + 2] - G[i + 2]) > (id === 80 ? 84 : 110)) cr++; } if (cr > (id === 88 ? 6 : 3)) ink = 1;
    if (ink) { D[o] = 26; D[o + 1] = 13; D[o + 2] = 40; D[o + 3] = 255; } else { D[o] = C[i]; D[o + 1] = C[i + 1]; D[o + 2] = C[i + 2]; D[o + 3] = C[i + 3]; } }
  g.putImageData(im, 0, 0); return out2; }
if (typeof module !== 'undefined') module.exports = { NM_KINDS, NM_POSES };
