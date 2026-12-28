# THE UNDERGROUND'S SONG: the owner's "Needs Beginning" (GarageBand, 123 beats a minute, one minute), remixed. The owner, 2026-12-28: "needs beginning might be the underground song [...] both need a
# contemporary mix and needs beginning should be more underground themed"; "I only like the first part of needs beginning"; "I like the part at :17".
#   python underground.py out.wav      48 bars, 93.7 s, goes round. Nothing is taken from the recording but its notes; every sound is made by syn.py and band.py.
# Theirs, from bars 1-16: the bass figure (sixteenths 1 3 7 9 13 15) on B flat, C, A, D; the kick on 1, 7 and 11, gone at the end of every eighth bar; and, some 22 dB down from bar 9 (0:16), the chords F, C, F, B flat
# and a growl, F . F-E . F . F-D . C (0:17 is its F-E): here it is the song's hook. Theirs left out: the lead of bars 17-32.
from band import *
OUT=sys.argv[1]; S=Song(123,48,.17); i=S.i; put=S.put
ROOT=['A#1','C2','A1','D2']; RIFF=((0,1.8,1),(2,2.1,.82),(6,1.8,.95),(8,2.5,.85),(12,1.8,.95),(14,2.0,.8))
CH={'F':['C4','F4','A4','C5'],'C':['G3','C4','E4','G4'],'F2':['C4','F4','A4','C5'],'Bb':['A#3','D4','F4','A4']}; TOPN={'F':['F5','A5'],'C':['E5','G5'],'F2':['A5','C6'],'Bb':['D5','F5']}
STABS=[(0,'F'),(6,'F'),(12,'C'),(24,'C'),(32,'F2'),(38,'F2'),(44,'Bb'),(56,'Bb')]; PADS=[(0,12,'F'),(12,20,'C'),(32,12,'F2'),(44,20,'Bb')]
CALL=[(0,3,'F3'),(12,2.4,'F3'),(14.4,3.0,'E3'),(32,3.2,'F3'),(44,2.6,'F3'),(46.8,2.4,'D3'),(60,3.2,'C3')]
FULL=lambda b: 17<=b<=24 or 33<=b<=44
# ── drums: the owner's kick, tight so the bass is heard under it; a two-step round it that grows ──
KK=kick(.20,46,1.0,2.4); KS=kick(.15,46,.6,2.0); SN=snare(.8); HC=[hat(False,q) for q in(.92,1.0,1.08)]; HO=[hat(True,.97),hat(True,1.05)]
def kk(b,s,v=1.0,soft=False): put('kick',i(b,s),KS if soft else KK,v); S.K.append((i(b,s),v))
for b in range(1,49):
    c=(b-1)%8; last=c==7
    if b<=24 or b>=33:
        kk(b,0); kk(b,6,.8); 
        if not last: kk(b,10,.9)
        if c==6: kk(b,14,.55)
    elif b in(29,30,31): kk(b,0,.55,True)
    if 9<=b<=24 or 33<=b<=46:                       # the snare on 5 and 13; every other bar the owner's later pattern, thrown forward (12 and 15)
        two=(b%2==0) and FULL(b); hits=((4,1),(12,1)) if not two else ((4,1),(11,.8),(14,.7))
        if last: hits=((4,1),)
        for s,v in hits: put('snare',i(b,s),SN,v*(.8 if b<17 else 1),.03); put('snare',i(b,s),rim(.55*v),1,-.15)
        for s in ((3,9),(7,),(5,9,15),(7,13))[b%4]: put('snare',i(b,s),rim(rg.uniform(.16,.24)),1,rg.uniform(-.3,.3))
    if 5<=b<=24 or 33<=b<=48:
        for s in range(16):
            v=(.10,.13,.50,.16)[s%4]*(.55 if b<9 or b>44 else 1); put('hat',i(b,s)+int(rg.normal(0,.0014)*SR),HC[rg.integers(3)],v*rg.uniform(.85,1.1),.3)
        if FULL(b): [put('hat',i(b,s),HO[rg.integers(2)],.24,.18) for s in((2,10) if b%2 else (6,14))]; [put('hat',i(b,s),shake(.30 if s%2 else .16),1,-.45) for s in range(16)]
    for s in ((3,11),(1,9,14),(5,11),(3,8,13,15))[b%4]: put('relay',i(b,s),relay(rg.uniform(.5,1),rg.integers(3)),1,rg.choice([-.75,-.5,.55,.8]))
    if last and b not in(32,48): 
        for q in np.arange(10,16,.5 if b in(16,) else 1): put('snare',i(b,q),rim(.15+.5*((q-10)/6)**1.5),1,rg.uniform(-.4,.4))
for b,s,f,v,p in ((2,10,392,.7,-.6),(4,14,294,.9,.6),(6,10,440,.7,-.5),(8,8,220,1,.4),(12,14,294,.8,.6),(16,8,220,1,-.4),(20,14,392,.7,.6),(24,8,220,1,.3),(25,0,147,1.1,0),(26,10,392,.7,-.6),(27,6,294,.8,.6),(28,14,440,.7,-.5),(29,10,294,.8,.5),(30,6,392,.8,-.6),(31,14,220,1,.4),(32,8,147,1.1,0),(36,14,294,.8,.6),(40,8,220,1,-.4),(44,14,392,.7,.5),(46,10,294,.9,-.6),(48,8,220,1,.3)): put('clank',i(b,s),clank(f,v),1,p)
# ── water: drops in tune, in fives over the fours ──
WD=['A5','D6','F5','C6','A5','F6','D6','E5']; k=0
for q in range(0,48*16,5):
    b,s=q//16+1,q%16; thick=1.0 if b<=8 or 25<=b<=32 or b>=45 else .5
    if rg.random()<(.85 if thick==1 else .5): put('drip',i(b,s),drip(note(WD[k%8]),rg.uniform(.45,1)*thick),1,rg.uniform(-.8,.8))
    k+=1
# ── the bass: a sine under, two rough saws over it, the owner's figure ──
n4=int(S.bar*SR)+SR
for b in range(1,49):
    r=ROOT[(b-1)%4]; quiet=25<=b<=32
    for s,l,v in RIFF:
        d=l*S.st; n=int((d+.10)*SR); t=np.arange(n)/SR; f=np.full(n,float(hz(note(r)))); g=adsr(n,.004,.25,.75,.035,d)
        put('sub',i(b,s),np.tanh((np.sin(2*np.pi*f*t)+.25*np.sin(4*np.pi*f*t))*1.3)*g*v)
        if not quiet or b>=29:
            o=S.curve_v[i(b,s)] if hasattr(S,'curve_v') else None
            q=np.interp(b+s/16,[1,5,9,17,25,29,33,45,49],[.10,.22,.42,.75,.95,.05,.80,1.0,.10]); x=saw(f*2*1.0045,rg.random())+saw(f*2*.9955,rg.random())+.6*np.sign(np.sin(2*np.pi*f*2*t)); fc=170+(260+2300*q)*(.35+.65*np.exp(-t/.13))*v
            y=np.tanh(filt(x,fc,1.7)*(1.1+.9*q))*g*v; put('reese',i(b,s),np.stack([y,np.roll(y,int(.007*SR))])*1.0)
# ── the hook: the growl at 0:17, a saw through a mouth that opens and shuts ──
def call(b0,oct=0,shut=0,ev=CALL):
    n=int(4*S.bar*SR); m,a=line(S,ev,n,oct,.045); f=hz(m); u=np.zeros(n)
    for st0,l,p in ev: j=int(st0*S.st*SR); e=min(n,int((st0+l)*S.st*SR)); u[j:e]=np.linspace(0,1,e-j)
    x=np.tanh((saw(f*1.005,.1)+saw(f*.995,.6)+.7*saw(f*2.003,.3)+.35*np.sign(np.sin(2*np.pi*np.cumsum(f)/SR/2)))*1.8)+.10*bw(rg.standard_normal(n),500,5000); w=np.sin(np.pi*np.clip(u*1.05,0,1))**.7*(1-shut*.6)
    y=filt(x,300+650*w,3.2,1)+.85*filt(x,900+1500*w,4.2,1)+.45*filt(x,2500+700*w,5,1)+.35*filt(x,260,.8); y=np.tanh(y*1.9)*smooth(a,co(4),co(38)); put('call',i(b0),y); return y
for b0,sh in((9,.8),(13,.4),(17,0),(21,0),(29,1),(33,0),(37,0),(41,0)): call(b0,0,sh)
for b0 in(21,37,41): m,a=line(S,CALL,int(4*S.bar*SR),1,.045); x=filt(saw(hz(m),.2)+saw(hz(m)*1.006,.7),1500,1.2)*smooth(a,co(5),co(60)); put('callup',i(b0),x)
for b in(35,39,43,44):                       # the last time round, the growl answers itself: a wobble in its rests
    for s,l,p in (((3,3,'F2'),(8,3,'F2')) if b!=44 else ((0,3,'D2'),(4,3,'D2'),(8,4,'C2'))): n=int(l*S.st*SR); t=np.arange(n)/SR; f=np.full(n,float(hz(note(p)))); w=.5-.5*np.cos(2*np.pi*t/(S.st*4/3)); x=np.tanh((saw(f*2.01,.1)+saw(f*1.99,.6)+saw(f*4,.2)*.5)*1.6); put('wob',i(b,s),np.tanh(filt(x,220+2600*w**1.5,3.2)*1.6)*np.minimum(1,(n-np.arange(n))/600)*np.minimum(1,t/.004))
# ── the owner's chords: struck short and thrown down a tunnel; held in the middle ──
def stab(c,v,cut,oct=0):
    n=int(.42*SR); t=np.arange(n)/SR; x=np.zeros((2,n))
    for p in CH[c]: x+=supersaw(np.full(n,float(hz(note(p)+12*oct))),.16,5,.9)
    y=filt(x,300+cut*np.exp(-t/.075),1.6); return bw(y,260)*np.exp(-t/.11)*np.minimum(1,t/.002)*v
for b0 in range(5,49,4):
    if 25<=b0<33: continue
    cut=np.interp(b0,[5,9,17,33,41,45],[700,1500,2900,3000,3600,1000])
    for s,c in STABS:
        put('stab',i(b0+s//16,s%16),stab(c,1.0 if s%16 in(0,12) else .75,cut))
        for p in TOPN[c]: put('organ',i(b0+s//16,s%16),ep(note(p),.35,.5,.6),.6)
for b0 in(25,29):
    for s,l,c in PADS:
        n=int((l*S.st+1.6)*SR); t=np.arange(n)/SR; x=np.zeros((2,n))
        for p in CH[c]+TOPN[c][:1]: x+=supersaw(np.full(n,float(hz(note(p)))),.15,5,1.0)
        fc=(500 if b0==25 else 900)+(500 if b0==25 else 1700)*np.clip(t/(l*S.st),0,1); put('pad',i(b0+s//16,s%16),filt(x,fc*(1+.15*np.sin(2*np.pi*.3*t)),1.0)*adsr(n,.35,1,1,.5,l*S.st))
SEQ={'F':['F4','C5','A4','F5'],'C':['E4','G4','C5','E5'],'F2':['A4','C5','F5','A5'],'Bb':['D4','F4','A#4','D5']}
for b0 in(29,37,41):                            # the drops turn into a run
    for s,l,c in PADS:
        for e in range(s,s+l):
            v=(1 if e%16 in(0,3,6,8,11,14) else .5); f=float(hz(note(SEQ[c][(e*3)%4]))); n=int(.3*SR); t=np.arange(n)/SR; q=np.interp(b0+e/16,[29,33,37,45],[.1,.8,.4,.8]); x=filt(saw(np.full(n,f*1.003),.2)+saw(np.full(n,f*.997),.7),200+f*.7+3800*q*np.exp(-t/.045)*v,2.2)*np.exp(-t/.07); x[-300:]*=np.linspace(1,0,300); put('run',i(b0+e//16,e%16),x*v,1,(-.55,.55)[e%2])
# ── a tunnel's air, and what leads from one part to the next ──
z=bw(np.stack([rg.standard_normal(S.N) for _ in(0,1)]),70,420); t=np.arange(S.N)/SR; z=z*(1+.5*np.sin(2*np.pi*t/ (S.bar*4)))*.3+bw(np.stack([rg.standard_normal(S.N) for _ in(0,1)]),900,2600)*.05*(1+.8*np.sin(2*np.pi*t/(S.bar*8)+1)); S.B['air']=z
put('fx',i(17),boom(2.6),.8); put('fx',i(33),boom(2.6),.9); put('fx',i(25),boom(3.6),.7); put('fx',i(9),boom(1.8),.45)
for b,sec,v in((9,1.6,.4),(17,2.4,.55),(33,3.8,.8)): r=riser(sec); put('fx',i(b)-r.shape[1],r,v*.35); c=crash(1.8)[:,::-1]; put('fx',i(b)-c.shape[1],c*np.linspace(0,1,c.shape[1])**2,v*.6)
put('fx',i(17),crash(2.4),.30); put('fx',i(33),crash(2.4),.34); put('fx',i(41),crash(2.2),.26)
# ── the mix ──
B=S.B; T=tunnel(3.4); R=reverb_ir(.7,250,6000,.01); d3=S.st*3; kd=S.duck(.10); kl=S.duck(.17,.02); P={}
P['kick']=fit(bw(B['kick'],32),-18.5,S,[(17,23)]); sn=bw(B['snare'],150); P['snare']=fit(sn+conv(sn,R)*.22+conv(bw(sn,500),T)*.10,-21.5,S,[(17,24)]); P['hat']=fit(bw(B['hat'],3500),-26.5,S,[(17,24)])
r=B['relay']; P['relay']=fit(r+conv(r,T)*.35,-32,S,[(1,48)]); c=B['clank']; P['clank']=fit(c*.5+conv(bw(c,200),T)*.9,-31,S,[(1,48)]); d=B['drip']; d=d+delay(d,d3,.45,5,500,6000)*.8; P['drip']=fit(d*.7+conv(d,T)*.75,-30,S,[(1,8)])
P['sub']=fit(bw(bw(B['sub'],28),None,260),-20.5,S,[(17,24)])*(1-.72*kl); P['reese']=fit(bw(B['reese'],95),-20.5,S,[(17,24)])*(1-.45*kd)
c=bw(B['call'],120); P['call']=fit(np.stack([c[0],np.roll(c[1],int(.012*SR))])+delay(bw(c,400),d3,.45,5,500,3000)*.55+conv(bw(c,250),T)*.28,-17.8,S,[(17,24)])*(1-.22*kd)
c=bw(B['callup'],300); P['callup']=fit(c*.6+delay(c,d3,.5,5,600,4000)*.7+conv(c,T)*.5,-27,S,[(37,44)])
s_=B['stab']; s_=s_+delay(s_,d3,.55,7,350,2600)*.9; P['stab']=fit(s_+conv(bw(s_,300),T)*.40,-22,S,[(17,24)])*(1-.45*kd); o=B['organ']; P['organ']=fit(o*.4+delay(o,d3,.5,5,700,4500)*.7+conv(o,T)*.6,-30,S,[(17,24)])*(1-.4*kd)
p=B['pad']; P['pad']=fit(bw(p,180)+conv(bw(p,250),T)*.35,-20.5,S,[(25,32)])*(1-.4*kd); q=bw(B['run'],250); P['run']=fit(q+delay(q,d3,.4,4,600,5000)*.5+conv(q,T)*.18,-26,S,[(37,44)])*(1-.4*kd); w=bw(B['wob'],110); P['wob']=fit(w,-21,S,[(43,44)])*(1-.4*kd)
P['air']=fit(B['air'],-36,S,[(1,48)]); f=B['fx']; P['fx']=f*db(-9)+conv(f,T)*db(-20)
if __name__=='__main__': finish(S,P,OUT,-15.5)
