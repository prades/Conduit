# THE ARENA'S SONG: the owner's "Getting out" (GarageBand, 100 beats a minute, 77 seconds), in a contemporary mix. The owner, 2026-12-28: "For the arena".
#   python arena.py out.wav      48 bars, 115.2 s, goes round. Nothing is taken from the recording but its notes; every sound is made by syn.py and band.py.
# Theirs: the chords in eighths, G for a bar and a half, C for half, F for a bar and a half, C for half; the hook over them, C B G, three eighths over a beat of four; the kick on 1 7 8 9 15, the snare on 5 and 13;
# the middle, the chords left ringing, two claps and a kick (11, 14, 15). The agent's: the guitars and every other sound, the stomps, the choir of robots, the anthem of bars 25-32 and 41-48, the half-time part, the order.
from band import *; import numba as nb
OUT=sys.argv[1]; S=Song(100,48,.04); i=S.i; put=S.put
CHD=[(0,24,'G',['G2','D3','G3'],['G3','B3','D4','G4']),(24,8,'C',['C3','G3','C4'],['G3','C4','E4','G4']),(32,24,'F',['F2','C3','F3'],['F3','A3','C4','F4']),(56,8,'C',['C3','G3','C4'],['G3','C4','E4','G4'])]
HOOK='CBGCBGCBGCBGDGCGCBGCBGCBGCBGCBGC'; HN={'C':'C5','B':'B4','G':'G4','D':'D5'}
def chd(b,s): q=((b-1)%4)*16+s; return [c for c in CHD if c[0]<=q<c[0]+c[1]][0]
FULL=lambda b: 9<=b<=16 or 25<=b<=32 or 41<=b<=48
# ── a guitar: a string plucked, three strings into one hot amplifier, a cabinet ──
@nb.njit(cache=True)
def string(f,n,loss,b,x0):
    N=44100.0/f-b; k=int(N); fr=N-k; y=np.zeros(n); m=x0.size
    for j in range(n):
        v=x0[j] if j<m else 0.0
        if j>k+2: a=y[j-k]*(1-fr)+y[j-k-1]*fr; c=y[j-k-1]*(1-fr)+y[j-k-2]*fr; v+=loss*((1-b)*a+b*c)
        y[j]=v
    return y
def amp(x,mute,drive=26):
    x=bw(x,55,1500,1) if mute else bw(x,110,None,1); y=np.tanh(x*drive)+(.10 if mute else .25)*np.tanh(x*drive*3+.3); y=bw(bw(y,70),None,3600 if mute else 4700,4); y=peak(y,480,-4,.9); y=peak(y,1500,2.5,1.0); y=peak(y,2900,-1 if mute else 4,.9); return peak(y,135,7,.9) if mute else y
def chug(ns,sec,mute,seed):
    r=np.random.default_rng(seed); n=int((sec+.05)*SR); x=np.zeros(n)
    for k,p in enumerate(ns): e=bw(np.concatenate([r.uniform(-1,1,int(.006*SR)),np.zeros(int(.01*SR))]),200 if not mute else 55,5200 if not mute else 2900)*(1 if not mute else 2.2); x+=np.roll(string(float(hz(note(p)))*2**(r.normal(0,.045)/12),n,.982 if mute else .9988,.42 if mute else .22,e),int(k*.0018*SR))*(1,.85,.7)[k]
    y=amp(x,mute); g=np.minimum(1,(n-np.arange(n))/(.02*SR)); return y*g
BANK={}
def gtr(b,s,l,mute,v=1.0):
    c=chd(b,s); 
    for side,p in((0,-.92),(1,.92)):
        q=rg.integers(3); K=(c[2],round(l,2),mute,side,q)
        if K not in BANK: BANK[K]=chug(c[3],l*S.st,mute,hash((c[2],mute,side,int(q),int(l*8)))%99991)
        put('gtr',i(b,s)+int(rg.uniform(0,.005)*SR)+side*int(.009*SR),BANK[K]*v,1,p)
for b in range(1,49):
    for s in range(0,16,2):
        if 17<=b<=24:                        # left ringing, as theirs
            q=((b-1)%4)*16+s
            if q in(0,16,24,32,48,56): gtr(b,s,{0:16,16:8,24:8,32:16,48:8,56:8}[q]-.3,False,.95)
        elif 33<=b<=40:
            q=((b-1)%4)*16+s
            if q in(0,24,32,56): gtr(b,s,5.5,False,.9)
        else:
            first=s==chd(b,s)[0]%16 and ((b-1)%4)*16+s in(0,24,32,56); open_=FULL(b) and (first or s in(6,14)); gtr(b,s,1.9,not open_,(1.0 if s in(0,8) or open_ else .8))
            if FULL(b) and s in(6,): gtr(b,7,.95,True,.7)
# ── drums: the owner's kick and snare, a stadium under them ──
KK=kick(.26,47,1.2,2.9); SN=snare(1.3); HO=[hat(True,.96),hat(True,1.04)]; HC=[hat(False,q) for q in(.95,1.0,1.06)]; TM={m:tom(note(m),.34) for m in('E2','G2','B2','D3')}
def kk(b,s,v=1.0): put('kick',i(b,s),KK,v); S.K.append((i(b,s),v))
def stomp(v):
    n=int(.5*SR); t=np.arange(n)/SR; x=np.zeros((2,n))
    for z in range(7): j=int(abs(rg.normal(0,.010))*SR); q=np.sin(2*np.pi*np.cumsum(58+70*np.exp(-t/.02))/SR)*np.exp(-t/.10)+bw(rg.standard_normal(n),90,900)*np.exp(-t/.035)*.7; x[:,j:]+=pan(q[:n-j],rg.uniform(-.9,.9))*.4
    return np.tanh(x)*v
def claps(v):
    n=int(.35*SR); t=np.arange(n)/SR; x=np.zeros((2,n))
    for z in range(9): j=int(abs(rg.normal(0,.011))*SR); f=rg.uniform(900,1700); x[:,j:]+=pan((bw(rg.standard_normal(n),f*.7,f*3)*np.exp(-t/.022))[:n-j],rg.uniform(-1,1))*.5
    return np.tanh(x*1.3)*v
for b in range(1,49):
    c=(b-1)%4; e8=b%8==0
    if 5<=b<=8:                              # stomp, stomp, clap
        for s in(0,2): put('crowd',i(b,s),stomp(.8+.05*b),1)
        put('crowd',i(b,4),claps(.8),1); [put('crowd',i(b,s),stomp(.8+.05*b),1) for s in(8,10)]; put('crowd',i(b,12),claps(.9),1)
        if b==8: [put('snare',i(b,s),SN,.12+.06*(s-8)) for s in range(8,16)]
    if FULL(b):
        for s,v in((0,1),(6,.8),(7,.55),(8,.95),(14,.85)):
            if not(e8 and s>8): kk(b,s,v)
        for s in(4,12): put('snare',i(b,s),SN,1,.03); put('crowd',i(b,s),claps(.65),1)
        for s in range(0,16,2): put('hat',i(b,s),HO[rg.integers(2)],(.42 if s%4==0 else .27),.3)
        for s in range(1,16,2): put('hat',i(b,s),HC[rg.integers(3)],.18,.3)
        if b%2==1 and b%4==1: put('fx',i(b),crash(2.6),.5)
        if e8:
            for s,m,v in((10,'D3',.7),(11,'D3',.55),(12,'B2',.8),(13,'B2',.6),(14,'G2',.9),(15,'E2',1)): put('tom',i(b,s),TM[m],v,{'D3':-.4,'B2':-.1,'G2':.2,'E2':.4}[m])
    if 17<=b<=24:                            # theirs: two claps and a kick
        kk(b,0,.9); kk(b,14,.9); put('crowd',i(b,0),stomp(.9),1)
        for s in(10,13): put('crowd',i(b,s),claps(1),1)
        if b>=21: [put('hat',i(b,s),HC[rg.integers(3)],.14+.05*(b-21),.3) for s in range(0,16,2 if b<23 else 1)]
        if b==24: [put('snare',i(b,s),SN,.10+.07*k) for k,s in enumerate(np.arange(8,16,.75))]
    if 33<=b<=40:                            # half time: one snare a bar, hats that roll
        for s,v in(((0,1),(7,.7),(10,.9)),((0,1),(3,.6),(11,.85)),((0,1),(6,.7),(10,.9)),((0,1),(5,.6),(7,.6),(14,.8)))[c]: kk(b,s,v)
        put('snare',i(b,8),SN,1.05,.03); put('crowd',i(b,8),claps(.7),1)
        for s in range(0,16,1): put('hat',i(b,s),HC[rg.integers(3)],(.42 if s%4==2 else .30 if s%2==0 else .14),.25)
        for z in (np.arange(6,8,1/3) if c==1 else np.arange(12,16,.5) if c==3 else ()): put('hat',i(b,0)+int(z*S.st*SR),HC[1],.30,-.3)
        if b==40: [put('tom',i(b,s),TM[m],v) for s,m,v in((9,'D3',.6),(10,'D3',.6),(11,'B2',.7),(12,'B2',.75),(13,'G2',.85),(14,'G2',.9),(15,'E2',1))]
# ── the bass: a sine and a rough saw ──
for b in range(1,49):
    for s in range(0,16,2):
        r=note({'G':'G1','C':'C2','F':'F1'}[chd(b,s)[2]]); q=((b-1)%4)*16+s
        if 17<=b<=24 or 33<=b<=40:
            if q not in(0,16,24,32,48,56): continue
            l={0:15.5,16:7.5,24:7.5,32:15.5,48:7.5,56:7.5}[q]
        else: l=1.85
        n=int((l*S.st+.08)*SR); t=np.arange(n)/SR; f=float(hz(r)); g=adsr(n,.004,.9 if l>4 else .2,.5 if l>4 else .8,.03,l*S.st); put('sub',i(b,s),np.tanh((np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*1.5)*g)
        x=saw(np.full(n,f*2.006),rg.random())+saw(np.full(n,f*1.994),rg.random()); put('grit',i(b,s),np.tanh(filt(x,300+1500*np.exp(-t/.09),1.4)*2.2)*g)
# ── the hook: C B G, three over four ──
def hookline(b0,b1,q0,q1,oct,bus,l=1.7,echo=False):
    for b in range(b0,b1+1):
        for s in range(0,16,2):
            p=HOOK[(((b-1)%4)*16+s)//2]; q=q0+(q1-q0)*((b-b0)+s/16)/(b1-b0+1); n=int((l*S.st+.18)*SR); t=np.arange(n)/SR; f=np.full(n,float(hz(note(HN[p])+12*oct))); x=supersaw(f,.10,5,.7)+.4*np.sign(np.sin(2*np.pi*f*t)); y=filt(x,500+6500*q*(.35+.65*np.exp(-t/.10)),1.2)*np.minimum(1,t/.002)*np.exp(-np.maximum(0,t-l*S.st)/.04)*np.exp(-t/.35); put(bus,i(b,s),y*(1 if p=='C' else .82))
hookline(1,8,.08,.45,0,'hook'); hookline(9,16,.6,.8,0,'hook'); hookline(17,24,.15,.6,0,'hook',1.4); hookline(25,32,.8,.9,0,'hook'); hookline(37,40,.25,.6,0,'hook',1.0); hookline(41,48,.85,1,0,'hook')
hookline(13,16,.5,.7,1,'hookup'); hookline(29,32,.6,.8,1,'hookup'); hookline(41,48,.6,.9,1,'hookup')
# ── the anthem, and the robots who sing it ──
A1=[(0,6,'G4'),(6,6,'B4'),(12,12,'D5'),(24,6,'E5'),(30,2,'D5'),(32,6,'C5'),(38,6,'F5'),(44,12,'A5'),(56,4,'G5'),(60,4,'E5')]
A2=A1[:3]+[(24,4,'E5'),(28,4,'G5'),(32,6,'A5'),(38,6,'C6'),(44,8,'A5'),(52,4,'G5'),(56,8,'G5')]
def lead(b0,ev,oct=0,lv=1): n=int(4.4*S.bar*SR); m,a=line(S,ev,n,oct,.016,.14); a=smooth(a,co(6),co(90)); x=supersaw(hz(m),.13,7,.85,.3); put('lead',i(b0),np.tanh(filt(x,900+5200*(.4+.6*a),1.1)*1.3)*a*lv)
for b0,e in((25,A1),(29,A2),(41,A1),(45,A2)): lead(b0,e)
def choir(b0,ev,lv,oct=-1,vo=(480,820,2500)):
    n=int(4.6*S.bar*SR); 
    for d,p in((-.09,-.7),(.0,0),(.08,.7),(.03,-.3),(-.04,.4)):
        m,a=line(S,ev,n,oct,.05,.20); a=smooth(a,co(70),co(240)); x=saw(hz(m+d),rg.random()); y=filt(x,vo[0],4,1)+.6*filt(x,vo[1],5,1)+.25*filt(x,vo[2],6,1); put('choir',i(b0),y*a*lv,1,p)
SLOW=[(0,12,'D5'),(12,12,'B4'),(24,8,'C5'),(32,12,'C5'),(44,12,'A4'),(56,8,'G4')]; SLOW2=[(0,24,'G4'),(24,8,'G4'),(32,24,'F4'),(56,8,'E4')]
for b0,lv in((17,.8),(21,1),(33,.55),(37,.6)): choir(b0,SLOW,lv); choir(b0,SLOW2,lv*.8)
for b0,e in((25,A1),(29,A2),(41,A1),(45,A2)): choir(b0,e,.8); choir(b0,SLOW2,.6)
def hey(b,s,v=1):
    n=int(.34*SR); t=np.arange(n)/SR
    for k in range(6): f=float(hz(note(('G3','G3','D3','D4','G3','B3')[k])))*(1.06-.10*np.minimum(1,t/.16))*(1+rg.normal(0,.006)); x=saw(f,rg.random())+.5*bw(rg.standard_normal(n),600,5000); w=np.minimum(1,t/.10); y=sum(a*filt(x,q0+(q1-q0)*w,5,1) for q0,q1,a in((560,420,1),(1500,2000,.8),(2500,2800,.4))); j=int(abs(rg.normal(0,.009))*SR); put('hey',i(b,s)+j,np.tanh(y*1.5)*np.minimum(1,t/.012)*np.exp(-np.maximum(0,t-.14)/.05)*v,1,rg.uniform(-.9,.9))
for b in list(range(5,9))+list(range(25,33))+list(range(41,48)): 
    if b%2==0: hey(b,14 if b<9 else 10,.8)
for b in(17,19,21,23): hey(b,13,.7)
# ── held chords and what leads in ──
for b in range(9,49):
    for s0,l,nm,_,v in CHD:
        if ((b-1)%4)*16<=s0<((b-1)%4)*16+16:
            n=int((l*S.st+.8)*SR); t=np.arange(n)/SR; x=np.zeros((2,n)); fc=np.interp(b,[9,16,17,24,25,32,33,40,41,48],[2200,3000,700,3000,3400,3800,900,2600,3800,4200])
            for p in v: x+=supersaw(np.full(n,float(hz(note(p)))),.15,5,1.0)
            put('pad',i(b,s0%16),filt(x,fc,.8)*adsr(n,.03,1,1,.2,l*S.st))
def braam(b,s,r,v): n=int(2.2*SR); t=np.arange(n)/SR; x=sum(saw(np.full(n,float(hz(note(r)))*k*(1+d)),rg.random()) for k in(1,2) for d in(-.005,0,.006)); y=np.tanh(filt(x,180+2400*np.minimum(1,t/.12)*np.exp(-t/.7),1.2)*1.6)*np.minimum(1,t/.02)*np.exp(-t/.8); put('fx',i(b,s),y*v)
for b in(17,33): braam(b,0,'G1',.8); put('fx',i(b),boom(3.2),.8)
for b in(9,25,41): put('fx',i(b),boom(2.2),.6); put('fx',i(b),crash(3.0),.4)
for b,sec,v in((9,2.4,.5),(17,1.4,.3),(25,4.8,.8),(41,3.6,.7)): r=riser(sec); put('fx',i(b)-r.shape[1],r,v*.35); c=crash(1.8)[:,::-1]; put('fx',i(b)-c.shape[1],c*np.linspace(0,1,c.shape[1])**2,v*.6)
c=crash(1.8)[:,::-1]; put('fx',i(49)-c.shape[1],c*np.linspace(0,1,c.shape[1])**2,.25)
# ── the mix ──
B=S.B; H=reverb_ir(2.6,220,6500,.030); BOWL=reverb_ir(1.5,200,5500,.022); R=reverb_ir(.8,250,8000,.01); d3=S.st*3; kd=S.duck(.10); kl=S.duck(.15); P={}; W=[(25,32)]
P['kick']=fit(bw(B['kick'],32),-17.8,S,W); s_=bw(B['snare'],140); P['snare']=fit(s_+conv(s_,BOWL)*.28,-19.5,S,W); P['tom']=fit(B['tom']+conv(B['tom'],BOWL)*.3,-20,S,[(16,16)]); c=bw(B['crowd'],60); P['crowd']=fit(c+conv(c,BOWL)*.55,-21.5,S,[(5,8)]); P['hat']=fit(bw(B['hat'],4000),-24.5,S,W)
g=B['gtr']; P['gtr']=fit(g+conv(bw(g,300),R)*.08,-17.8,S,W)*(1-.18*kd)*S.curve([(1,1.5),(5,1.35),(8.9,1.35),(9,1),(16.9,1),(17,1.15),(24.9,1.15),(25,1),(49,1)],20); P['sub']=fit(bw(bw(B['sub'],28),None,240),-21,S,W)*(1-.7*kl); P['grit']=fit(bw(B['grit'],90),-25,S,W)*(1-.4*kd)
x=bw(B['hook'],240); P['hook']=fit(x+delay(x,d3,.34,5,500,5000)*.40+conv(x,H)*.14,-21,S,W)*S.curve([(1,.7),(8.9,.95),(9,1.1),(17,1.1),(25,1),(33,.9),(41,1),(47,1),(49,.7)]); x=bw(B['hookup'],400); P['hookup']=fit(x+delay(x,d3,.4,5,700,6000)*.5+conv(x,H)*.25,-25.5,S,[(41,48)])
x=bw(B['lead'],260); P['lead']=fit(x+delay(x,d3,.32,4,500,4500)*.32+conv(x,H)*.22,-18.3,S,W)*(1-.12*kd); x=bw(B['choir'],170); P['choir']=fit(x*.7+conv(x,H)*.65,-23,S,W)*S.curve([(1,1),(16.9,1),(17,1.35),(24.9,1.35),(25,1),(49,1)]); x=bw(B['hey'],180); P['hey']=fit(x+conv(x,BOWL)*.6,-23,S,W)
x=bw(B['pad'],230); P['pad']=fit(x+conv(x,H)*.12,-25.5,S,W)*(1-.5*kd); f=B['fx']; P['fx']=f*db(-9)+conv(f,H)*db(-20)
P={k:(shelf(v,3000,2) if k in('gtr','hook') else v) for k,v in P.items()}
if __name__=='__main__': finish(S,P,OUT,-14.5)
