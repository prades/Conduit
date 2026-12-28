# THE ARENA'S SONG AS PLAYED WHILE YOU WALK ABOUT THERE. The owner, 2026-12-28, of arena.py's loud mix: "The third one is really good. It's just too loud. Please keep that melody and everything it just make it to
# where it's more subtle walking around background music."
#   python arena_light.py out.wav      the same 48 bars, chords, hook, anthem, middle and drum figure as arena.py (read from it), on soft sounds: clean guitar strings, a round bass, brushes, a hum; the crowd is down the hall.
import sys,os
_a=sys.argv[:]; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'arena.py')).read().split('# ── a guitar:')[0]); src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'arena.py')).read()
def grab(a,b): j=src.index(a); return src[j:src.index(b,j)]
exec(grab('@nb.njit(cache=True)','def amp(').replace('cache=True','')); exec(grab('def stomp(v):','for b in range(1,49):')); exec(grab('A1=[','def lead(')); exec(grab('SLOW=[','for b0,lv in'))
BANK={}
def clean(ns,sec,mute,seed):          # the same strings with no amplifier: muted ones thud, open ones ring
    r=np.random.default_rng(seed); n=int((sec+.35)*SR); y=np.zeros(n); t=np.arange(n)/SR
    for k,p in enumerate(ns): e=bw(np.concatenate([r.uniform(-1,1,int(.006*SR)),np.zeros(int(.01*SR))]),60,2400 if mute else 3200); y+=np.roll(string(float(hz(note(p)))*2**(r.normal(0,.03)/12),n,.985 if mute else .9975,.40 if mute else .30,e),int(k*(.003 if mute else .011)*SR))*(1,.8,.7)[k]
    y=np.tanh(y*1.6); y=peak(bw(bw(y,75),None,2600 if mute else 3400,2),140,4 if mute else 1,.9); return y*np.where(t<sec,1,np.exp(-(t-sec)/.07))
def gtr(b,s,l,mute,v=1.0):
    c=chd(b,s)
    for side,p in((0,-.6),(1,.6)):
        K=(c[2],round(l,2),mute,side,int(rg.integers(3)))
        if K not in BANK: BANK[K]=clean(c[3],l*S.st,mute,(ord(c[2])*131+int(mute)*17+side*7+K[4]*3+int(l*8))%99991)
        put('gtr',i(b,s)+int(rg.uniform(0,.006)*SR)+side*int(.011*SR),BANK[K]*v,1,p)
for b in range(1,49):
    for s in range(0,16,2):
        q=((b-1)%4)*16+s
        if 17<=b<=24:
            if q in(0,16,24,32,48,56): gtr(b,s,{0:16,16:8,24:8,32:16,48:8,56:8}[q]-.3,False,.95)
        elif 33<=b<=40:
            if q in(0,24,32,56): gtr(b,s,6.5,False,.85)
        else: first=q in(0,24,32,56); gtr(b,s,1.9 if not first else 3.6,not first,(1.0 if s in(0,8) else .74)*(.8 if first else 1))
# ── a brushed kit in the arena's own figure ──
KS=kick(.15,47,.35,1.5); CL=[hat(False,q) for q in(1.0,1.07,1.14)]
def kk(b,s,v=1.0): put('kick',i(b,s),KS,v); S.K.append((i(b,s),v))
def brush(v): n=int(.24*SR); t=np.arange(n)/SR; return (bw(rg.standard_normal(n),900,6000)*np.minimum(1,t/.006)*np.exp(-t/.050)*.8+np.sin(2*np.pi*205*t)*np.exp(-t/.045)*.4)*v
for b in range(1,49):
    c=(b-1)%4; e8=b%8==0; full=9<=b<=16 or 25<=b<=32 or 41<=b<=48
    if full:
        for s,v in((0,1),(6,.7),(7,.4),(8,.85),(14,.7)):
            if not(e8 and s>8): kk(b,s,v)
        for s in(4,12): put('snare',i(b,s),brush(1),1,.05); put('crowd',i(b,s),claps(.5),1)
        for s in range(16): put('hat',i(b,s),shake((.22,.16,.42,.18)[s%4],.022),1,-.35); (put('hat',i(b,s),CL[rg.integers(3)],.20,.3) if s%4==2 else None)
    if 5<=b<=8 or full and b>=25:
        for s in(0,2,8,10): put('crowd',i(b,s),stomp(.8),1)
        if b<9: put('crowd',i(b,4),claps(.8),1); put('crowd',i(b,12),claps(.9),1)
    if 17<=b<=24:
        kk(b,0,.8); kk(b,14,.8)
        for s in(10,13): put('snare',i(b,s),snap(.8),1,.1); put('crowd',i(b,s),claps(1),1)
        for s in range(0,16,2): put('hat',i(b,s),shake(.16 if s%4 else .08,.022),1,-.35)
    if 33<=b<=40:
        for s,v in(((0,1),(7,.6),(10,.8)),((0,1),(3,.5),(11,.8)),((0,1),(6,.6),(10,.8)),((0,1),(5,.5),(7,.5),(14,.7)))[c]: kk(b,s,v)
        put('snare',i(b,8),brush(1.1),1,.05); 
        for s in range(16): put('hat',i(b,s),shake((.12,.10,.34,.12)[s%4],.020),1,-.35)
# ── the bass ──
for b in range(1,49):
    for s in range(0,16,2):
        r=note({'G':'G1','C':'C2','F':'F1'}[chd(b,s)[2]]); q=((b-1)%4)*16+s; lng=17<=b<=24 or 33<=b<=40
        if lng and q not in(0,16,24,32,48,56): continue
        l={0:15.5,16:7.5,24:7.5,32:15.5,48:7.5,56:7.5}[q] if lng else 1.8; n=int((l*S.st+.12)*SR); t=np.arange(n)/SR; f=float(hz(r)); put('sub',i(b,s),(np.sin(2*np.pi*f*t)+.32*np.sin(4*np.pi*f*t)+.10*np.sin(6*np.pi*f*t))*adsr(n,.008,.8 if lng else .2,.5 if lng else .7,.05,l*S.st)*(1 if s in(0,8) else .75))
# ── the hook on a soft key, the anthem sung under the breath, the robots humming ──
for b in range(1,49):
    if 33<=b<=36: continue
    for s in range(0,16,2):
        p=HOOK[(((b-1)%4)*16+s)//2]; m=note(HN[p]); v=(1 if p=='C' else .78)*rg.uniform(.93,1.05)*np.interp(b,[1,9,17,24,25,48],[.75,1,.85,.95,1,1]); put('hook',i(b,s),ep(m,1.7*S.st,.55*v,.9)); put('hook',i(b,s),bell(m,.22*v,.45),1,(-.3,.3)[s%4==0])
        if 29<=b<=32 or 41<=b<=48: put('hookup',i(b,s),bell(m+12,.4*v,.5),1,(.5,-.5)[s%4==0])
def sing(b0,ev,lv=1,oct=0,bus='lead',at=26,rl=150):
    n=int(4.5*S.bar*SR); m,a=line(S,ev,n,oct,.026,.15); a=smooth(a,co(at),co(rl)); f=hz(m); ph=2*np.pi*np.cumsum(f)/SR; br=bw(rg.standard_normal(n),1500,5200)*.06; x=np.sin(ph)+.30*np.sin(2*ph)+.12*np.sin(3*ph); v=filt(supersaw(f,.08,5,.7),900+900*a,.9)
    put(bus,i(b0),(np.tanh(x*.7)[None]*.75+v*.8+br[None])*a*(.82+.18*a)*lv)
for b0,e in((25,A1),(29,A2),(41,A1),(45,A2)): sing(b0,e)
def hum(b0,ev,lv,oct=-1):
    n=int(4.6*S.bar*SR)
    for d,p in((-.08,-.7),(0,0),(.08,.7)): m,a=line(S,ev,n,oct,.05,.18); a=smooth(a,co(90),co(280)); x=saw(hz(m+d),rg.random()); put('hum',i(b0),(filt(x,330,3,1)+.35*filt(x,820,4,1)+.08*filt(x,2300,5,1))*a*lv,1,p)
for b0,lv in((17,1),(21,1),(33,.7),(37,.75)): hum(b0,SLOW,lv); hum(b0,SLOW2,lv*.8)
for b0 in(25,29,41,45): hum(b0,SLOW2,.7)
for b in range(9,49):
    for s0,l,nm,_,v in CHD:
        if ((b-1)%4)*16<=s0<((b-1)%4)*16+16:
            n=int((l*S.st+1.0)*SR); x=np.zeros((2,n)); fc=np.interp(b,[9,16,17,24,25,32,33,40,48],[800,1000,600,1000,1300,1300,600,900,1100])
            for p in v: x+=supersaw(np.full(n,float(hz(note(p)))),.12,5,1.0)
            put('pad',i(b,s0%16),filt(x,fc,.8)*adsr(n,.12,1,1,.3,l*S.st))
# ── the mix ──
B=S.B; H=reverb_ir(2.4,240,5500,.028); BOWL=reverb_ir(2.0,180,2200,.05); R=reverb_ir(.7,250,7000,.01); d3=S.st*3; kd=S.duck(.12); P={}; W=[(25,32)]
P['kick']=fit(bw(B['kick'],34),-24,S,W); x=bw(B['snare'],150); P['snare']=fit(x+conv(x,R)*.3+conv(x,H)*.1,-27.5,S,W); P['hat']=fit(bw(B['hat'],3800),-31,S,W); x=bw(B['crowd'],70); P['crowd']=fit(x*.06+conv(bw(x,None,1600),BOWL),-30,S,[(5,8)])
x=B['gtr']; P['gtr']=fit(x+conv(x,R)*.12+conv(bw(x,250),H)*.14,-21.5,S,W)*S.curve([(1,1.25),(8.9,1.25),(9,1),(49,1)],20); P['sub']=fit(bw(B['sub'],30),-22.5,S,W)*(1-.4*kd)
x=bw(B['hook'],200); P['hook']=fit(x+delay(x,d3,.36,5,400,3600)*.40+conv(x,H)*.22,-21,S,W); x=B['hookup']; P['hookup']=fit(x*.6+delay(x,d3,.42,5,700,5000)*.6+conv(x,H)*.4,-30,S,[(41,48)])
x=bw(B['lead'],220); P['lead']=fit(x+delay(x,d3,.34,5,400,3500)*.38+conv(x,H)*.34,-21.0,S,W); x=bw(B['hum'],140); P['hum']=fit(x*.5+conv(x,H)*.8,-24.5,S,[(17,24)]); x=bw(B['pad'],200); P['pad']=fit(x+conv(x,H)*.2,-26,S,W)*(1-.3*kd)
if __name__=='__main__': finish(S,P,_a[1],-19.5,.65)
