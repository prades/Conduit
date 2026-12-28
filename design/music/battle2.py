# THE BATTLE TRACK REMIXED (the owner, 2026-12-28: "I would like to remix the battle music to have better evolving drums and more synth to fill out the boring parts").
# The owner's riffs (RIFF=1), their drums, the arpeggio and the solo as approved; new under and round them: a kick and a kit that grow every four bars, and synth where the riff stands alone.
#   python battle2.py <mix 1 or 2> <name>       1: the drums at one speed all the way; 2: the same till bar 24, then double time to the end. Needs mu2.wav, dr2.wav (layers.py, layers2.py) beside it
#   bars   1-4 in     5-8 lift     9-12 drive     13-16 breakdown     17-20 build (the arpeggio)     21-28 the solo     29-32 the tune, big
import sys,os
MIX=int(sys.argv[1]) if len(sys.argv)>1 else 1; NAME=sys.argv[2] if len(sys.argv)>2 else 'mix%d'%MIX; os.environ['RIFF']='1'; sys.argv=[sys.argv[0],'stems']
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'battle.py')).read().split("if sys.argv[1]=='loop':")[0]); import solo as so
rg=np.random.default_rng(11); N32=b2(32); LEN=N32+int(6*SR); hallS=reverb_ir(1.1,300,8000,.008)
def zero(): return np.zeros((2,LEN))
def at(bar,step): return int(round(((bar-1)*16+step)*st*SR))      # bar 1 is the first; step in sixteenths
def put(y,i,x,g=1.0,p=0.0):
    if x.ndim==1: x=pan(x,p)
    if i<0: x=x[:,-i:]; i=0
    m=min(x.shape[1],LEN-i)
    if m>0: y[:,i:i+m]+=x[:,:m]*g
def wrap(x): o=x[:,:N32].copy(); t=x[:,N32:]; o[:,:t.shape[1]]+=t; return o          # what rings past the end is heard at the start: it is a loop
# ── THE KIT ──
def ghost(k):
    n=int(.16*SR); t=np.arange(n)/SR; y=bw(rng.standard_normal(n),700+150*k,7500)*np.exp(-t/.032)*.8+np.sin(2*np.pi*(205+12*k)*t)*np.exp(-t/.03)*.5; y[-200:]*=np.linspace(1,0,200); return np.tanh(y*1.3)
def shaker(k):
    n=int(.10*SR); t=np.arange(n)/SR; y=bw(rng.standard_normal(n),5200+300*k,13000)*np.minimum(1,t/.011)*np.exp(-np.maximum(0,t-.011)/.020); y[-100:]*=np.linspace(1,0,100); return y
def ride(bell=False):
    n=int(.9*SR); t=np.arange(n)/SR; m=sum(np.sin(2*np.pi*f*t+k*1.3)*np.exp(-t/(.34-.03*k)) for k,f in enumerate((3120,4330,5270,6510,7830,9210)))/4; y=bw(m+.25*rng.standard_normal(n)*np.exp(-t/.10),3600 if not bell else 2400)*(1 if not bell else 1.2); y[-1500:]*=np.linspace(1,0,1500); return y*.55
K1=kick(.17,47,1.15,2.5); K2=kick(.24,44,1.3,3.0); K3=kick(.42,41.2,1.2,2.6); SNB=[snare(1.0),snare(1.15)]; GH=[ghost(k) for k in range(4)]; CH=[hat(False,q) for q in(.94,1.0,1.06,1.12)]; OH=[hat(True,1.0),hat(True,1.07)]; SH=[shaker(k) for k in range(4)]; RD=[ride(),ride(True)]; TM={m:tom(note(m),.30) for m in('E2','G2','B2','D3','E3')}
KICKS=[]; Dk,Ds,Dh,Dt,Dx=zero(),zero(),zero(),zero(),zero()      # kick, snares, hats, toms, crashes and the like
hum=lambda: int(rg.normal(0,.0016)*SR)
def kk(b,s,v=1.0,w=0): put(Dk,at(b,s),(K1,K2,K3)[w],v); KICKS.append((at(b,s),v))
def sn(b,s,v=1.0,k=0): put(Ds,at(b,s)+(0 if v>.6 else hum()),SNB[k],v,.04)
def gh(b,s,v=.3): put(Ds,at(b,s)+hum(),GH[rg.integers(4)],v*rg.uniform(.85,1.15),rg.uniform(-.2,.2))
def ch(b,s,v=.5): put(Dh,at(b,s)+hum(),CH[rg.integers(4)],v*rg.uniform(.88,1.1),.28)
def oh(b,s,v=.4): put(Dh,at(b,s),OH[rg.integers(2)],v,.22)
def sh(b,s,v=.35): put(Dh,at(b,s)+hum(),SH[rg.integers(4)],v*rg.uniform(.85,1.15),-.42)
def rd(b,s,v=.4,bell=0): put(Dh,at(b,s),RD[bell],v,-.25)
def tm(b,s,m,v=.8): put(Dt,at(b,s),TM[m],v,{'E2':.35,'G2':.15,'B2':-.1,'D3':-.3,'E3':-.45}[m])
def cr(b,s,v=.5,sec=2.4): put(Dx,at(b,s),crash(sec),v)
def rev(b,s,v=.4,sec=1.38): c=crash(sec)[:,::-1]*np.linspace(0,1,int(sec*SR))**2; put(Dx,at(b,s)-c.shape[1],c,v)
def roll(b,s0,s1,div,v0,v1,snr=False):
    q=np.arange(s0,s1-1e-6,div)
    for i,s in enumerate(q):
        v=v0+(v1-v0)*(i/max(1,len(q)-1))**1.4
        if snr: sn(b,s,v*rg.uniform(.9,1.05))
        else: gh(b,s,v)
for b in range(1,33):
    c=(b-1)%4
    if b<=4:                                     # IN: a two-step kick, hats on the eighths; each bar one thing more
        kk(b,0); kk(b,10,.82); 
        if b>=3: kk(b,7,.5)
        for s in range(0,16,2): ch(b,s,.42 if s%4 else .26)
        if b>=2: [sh(b,s,.16 if s%2 else .10) for s in range(16)]
        if b==4: gh(4,11,.3); gh(4,13,.35); gh(4,14,.5); gh(4,15,.6); tm(4,14,'D3',.35); tm(4,15,'B2',.45)
    elif b<=8:                                   # LIFT: sixteenths, ghost notes, an open hat to lean on
        kk(b,0); kk(b,10,.9); kk(b,(6,3,6,2)[c],.62)
        for s in range(16): ch(b,s,(.42,.20,.50,.22)[s%4])
        for s in range(16): sh(b,s,.20 if s%2 else .10)
        gh(b,7,.30); gh(b,9,.26); gh(b,15,.32) if c%2 else gh(b,14,.24); oh(b,14 if c%2 else 6,.30)
        if b==8: roll(8,12.5,16,.5,.25,.6); tm(8,12,'E3',.6); tm(8,13,'D3',.6); tm(8,14,'B2',.7); tm(8,15,'G2',.75)
    elif b<=12:                                  # DRIVE: off-beat open hats, the kick doubled, a big snare under the owner's own
        for s,v in ((0,1),(1.5,.55),(10,.95),((3,6,8,6)[c],.7)): kk(b,s,v,1)
        sn(b,4,.55); sn(b,12,.6)
        for s in (2,6,10,14): oh(b,s,.36)
        for s in range(16): ch(b,s,(.38,.24,.18,.26)[s%4]); sh(b,s,.22 if s%2 else .12)
        for s in ((7,9,15),(5,7,9),(7,9,14.5,15),(7,9))[c]: gh(b,s,.32)
        if b in(9,11): cr(b,0,.42)
        if b==12: roll(12,8,16,.5,.12,.55); [tm(12,s,m,v) for s,m,v in((12,'E3',.6),(12.5,'E3',.45),(13,'D3',.7),(13.5,'D3',.5),(14,'B2',.8),(14.5,'G2',.7),(15,'E2',.95))]
    elif b<=16:                                  # BREAKDOWN: the floor drops out, big toms in three-three-two, a shaker, then it winds up again
        kk(b,0,.95,2); 
        for s,m,v in ((0,'E2',.7),(3,'G2',.42),(6,'B2',.52),(8,'E2',.6),(11,'G2',.44),(14,'D3',.5)) if c%2==0 else ((0,'E2',.7),(3,'B2',.45),(6,'G2',.5),(10,'E2',.62),(12,'D3',.4),(13,'B2',.44),(14,'G2',.5),(15,'E2',.55)): tm(b,s,m,v*(.8+.07*c))
        for s in range(16): sh(b,s,(.20,.10,.26,.12)[s%4]*(.7+.12*c))
        if b>=15: [ch(b,s,.24+.05*(s%4==2)) for s in range(0,16,2 if b==15 else 1)]
        if b==16: roll(16,8,16,1,.15,.42); rev(17,0,.5)
    elif b<=20:                                  # BUILD: a kick on every beat, the roll twice as quick each bar, then a hole before the solo
        beats=(0,4,8,12) if b<19 else ((0,2,4,6,8,10,12,14) if b==19 else (0,2,4,6,8,9,10,11))
        for s in beats: kk(b,s,.85 if b<20 else .8)
        if b==17: roll(17,0,16,2,.10,.22,True); [ch(b,s,.28) for s in range(2,16,4)]
        if b==18: roll(18,0,16,1,.12,.30,True); [oh(b,s,.26) for s in range(2,16,4)]
        if b==19: roll(19,0,16,1,.26,.46,True); [oh(b,s,.32) for s in range(2,16,4)]; [sh(b,s,.2) for s in range(16)]
        if b==20: roll(20,0,12,.5,.28,.66,True); [tm(20,s,m,v) for s,m,v in((12,'E3',.75),(12.67,'D3',.8),(13.33,'B2',.9))]; sn(20,14,.0); rev(21,0,.62)
    elif MIX==2 and b>=25:                       # DOUBLE TIME (mix 2): a bar of 87 is two of 174, the snare on the off-beats, a new break every bar; the owner's own hits step back
        last=b==32
        for h in (0,8):
            for s,v in (((0,1),(5,.85)),((0,1),(3.5,.6),(5,.85)),((0,1),(1,.5),(5,.9)),((0,1),(3,.6),(4.5,.55),(5,.85)))[(c+(h>0))%4]:
                if not(last and h): kk(b,h+s,v,1)
            if not(last and h): sn(b,h+2,.82,1); sn(b,h+6,.86,1); [gh(b,h+q,.34) for q in((3.5,4.5,7.5),(1.5,3.5,7),(3.5,4.5,7),(.5,3.5,7.5))[c]]
        for s in np.arange(0,16,.5): ch(b,s,(.40,.17,.30,.19)[int(s*2)%4])
        for s in range(0,16,2): rd(b,s,.40 if s%4==0 else .30,1 if s%8==0 and b>=29 else 0)
        for s in range(16): sh(b,s,.22 if s%2 else .12)
        if c in(0,2): cr(b,0,.55 if c==0 else .4)
        if b==28: roll(28,13,16,.5,.3,.72,True); [tm(28,s,m,v) for s,m,v in((13,'D3',.7),(14,'B2',.8),(15,'G2',.9))]; rev(29,0,.5)
        if last: roll(32,8,16,.5,.16,.66,True); [tm(32,s,m,v) for s,m,v in((8,'E3',.7),(9,'E3',.5),(10,'D3',.7),(11,'D3',.55),(12,'B2',.8),(13,'B2',.6),(14,'G2',.85),(15,'E2',1))]; [kk(32,s,.9,1) for s in(8,12,14)]; rev(33,0,.5)
    elif b<=28:                                  # THE SOLO: the whole kit, a different break every bar; from 25 the ride and more kick
        two=b>24; big=.72
        P=[((0,1),(2.5,.6),(10,1)),((0,1),(3,.6),(7,.65),(10,.95)),((0,1),(1.5,.55),(6,.7),(10,1),(11.5,.5)),((0,1),(3,.65),(8,.7),(10,.9))][c]
        for s,v in P: kk(b,s,v,1)
        if two: kk(b,14 if c%2==0 else 13.5,.6,1)
        sn(b,4,big,1); sn(b,12,big,1)
        for s in ((7,9,15),(5.5,7,9,14.5),(2,7,9,15),(6,7,9,10.5))[c]: gh(b,s,.36)
        for s in range(16): ch(b,s,(.44,.20,.40,.22)[s%4]*(.8 if two else 1))
        for s in range(16): sh(b,s,.20 if s%2 else .12)
        if two: [rd(b,s,.34 if s%4 else .42,1 if s%8==0 else 0) for s in range(0,16,2)]
        else: [oh(b,s,.32) for s in(2,6,10,14)]
        if c==0 or (two and c==2): cr(b,0,.55 if c==0 else .38)
        if b==24: roll(24,13,16,.5,.3,.75,True); tm(24,12,'E3',.7); tm(24,12.5,'D3',.7); tm(24,13,'B2',.8)
        if b==28: roll(28,8,14,.5,.2,.6); [tm(28,s,m,v) for s,m,v in((8,'E3',.7),(9,'E3',.55),(10,'D3',.8),(11,'D3',.6),(12,'B2',.85),(13,'G2',.85),(14,'E2',1),(15,'E2',.9))]; rev(29,0,.5)
    else:                                        # THE TUNE, BIG: a kick on every beat (the owner's first track's own), then a fill that throws it back to bar 1
        for s in (0,4,8,12): kk(b,s,1,1)
        if c in(1,3): kk(b,14,.6,1)
        sn(b,4,.68,1); sn(b,12,.72,1)
        for s in (2,6,10,14): oh(b,s,.40)
        for s in range(16): ch(b,s,(.30,.22,.20,.24)[s%4]); sh(b,s,.24 if s%2 else .14)
        for s in ((7,9),(7,9,15),(5,7,9),())[c]: gh(b,s,.34)
        if c in(0,2): cr(b,0,.55 if c==0 else .4)
        if b==32: roll(32,8,16,.5,.14,.62,True); [tm(32,s,m,v) for s,m,v in((10,'E3',.6),(11,'D3',.65),(12,'B2',.75),(13,'B2',.6),(14,'G2',.85),(15,'E2',1))]; rev(33,0,.5)
put(Dx,at(1,0),crash(2.6),.5); put(Dx,at(21,0),boom(2.6),.75); put(Dx,at(9,0),boom(1.6),.45); put(Dx,at(29,0),boom(2.0),.55); put(Dx,at(13,0),boom(3.0),.6)
put(Dx,at(18,8),riser(at(20,14)/SR-at(18,8)/SR),.17); put(Dx,at(7,8),riser(at(9,0)/SR-at(7,8)/SR),.08); put(Dx,at(31,8),riser(at(33,0)/SR-at(31,8)/SR),.08)
snares=bw(Ds,120); snares=snares+conv(snares,hallS)*.16; toms=Dt+conv(bw(Dt,120),hall)*.20; hats=bw(Dh,3000); kit=(bw(Dk,34)*.84+bw(Dk,1200)*.55)+snares*.95+toms*.80+hats*1.10+Dx*.8
par=np.tanh(comp(Dk*.6+snares+toms*.6,-30,5,3,110)*5)/5; kit=kit+par*.55                                 # a crushed copy underneath: weight without more peaks
# the owner's own drums stay on top all the way, stepped back only in the breakdown
gO=np.ones(LEN); 
for b in range(13,17): gO[at(b,0):at(b+1,0)]=.42
gO[at(17,0):at(20,0)]=.8; gO[at(25,0):at(33,0)]=1 if MIX==1 else .34; gO[at(20,0):at(21,0)]=.55; gO=smooth(gO,co(8),co(60))
# ── THE SYNTH ──
CHD={'E':['E3','B3','D4','G4'],'G':['G3','B3','D4','G4'],'A':['A3','C4','E4','G4'],'B':['B3','E4','F#4','A4']}; TOP={'E':['B4','E5'],'G':['B4','D5'],'A':['C5','E5'],'B':['A4','F#5']}
def chords(b): return {1:[(0,16,'E')],2:[(0,12,'E'),(12,4,'G')],3:[(0,16,'A')],0:[(0,12,'A'),(12,4,'B')]}[b%4]      # the riff's own: E | E, G | A | A, B
def swell(b0,b1,v0,v1): e=np.zeros(LEN); i,j=at(b0,0),at(b1+1,0); e[i:j]=np.linspace(v0,v1,j-i); return e
def pad(b0,b1,c0,c1,top=False,det=.16):
    y=zero()
    for b in range(b0,b1+1):
        for s,l,c in chords(b):
            n=int((l*st+.7)*SR); fc=c0+(c1-c0)*((b-b0+s/16)/(b1-b0+1)); x=np.zeros((2,n))
            for p in CHD[c]+(TOP[c] if top else []): x+=supersaw(np.full(n,float(hz(note(p)))),det,5,.95)
            t=np.arange(n)/SR; put(y,at(b,s),filt(x,fc*(1+.18*np.sin(2*np.pi*.21*(t+b*BAR))),.8)*adsr(n,.05,1.2,.85,.20,l*st)*.10)
    return bw(y,230)
SEQ={'E':['E4','B4','G4','E5','B4','G5','D5','B4'],'G':['G4','D5','B4','G5','D5','B5','G5','D5'],'A':['A4','E5','C5','A5','E5','C6','G5','E5'],'B':['B4','F#5','E5','B5','F#5','A5','F#5','E5']}
def pluck(b0,b1,q0,q1,oct=0):      # sixteenths over the chord, accents in threes; its filter opens from q0 to q1 (0 to 1)
    y=zero(); 
    for b in range(b0,b1+1):
        for s0,l,c in chords(b):
            for s in range(s0,s0+l):
                q=q0+(q1-q0)*(b-b0+s/16)/(b1-b0+1); n=int(.34*SR); t=np.arange(n)/SR; f=np.full(n,float(hz(note(SEQ[c][s%8])+12*oct))); a=(1.0 if s%16 in(0,3,6,8,11,14) else .52)*rg.uniform(.92,1.05)
                x=saw(f*1.003,rng.random())+saw(f*.997,rng.random())+.5*np.sign(np.sin(2*np.pi*f*t)); x=filt(x,260+f[0]*.6+(900+6500*q)*np.exp(-t/(.035+.05*q))*a,1.5)*np.exp(-t/(.07+.05*q)); x[-300:]*=np.linspace(1,0,300); put(y,at(b,s),x*a*.12,1,(-.5,.5)[s%2]*.9)
    y=bw(y,260); return y+delay(y,st*3,.42,5,500,5500)*.55
HOOK=[(0,3,'B4'),(3,3,'D5'),(6,2,'E5'),(8,6,'G5'),(14,2,'F#5'),(16,3,'E5'),(19,3,'D5'),(22,2,'B4'),(24,4,'D5'),(28,4,'B4'),(32,3,'C5'),(35,3,'E5'),(38,2,'G5'),(40,6,'A5'),(46,2,'G5'),(48,3,'E5'),(51,3,'G5'),(54,2,'A5'),(56,4,'B5'),(60,2,'A5'),(62,2,'F#5')]
HOOK2=HOOK[:13]+[(40,3,'A5'),(43,3,'B5'),(46,2,'C6'),(48,6,'A5'),(54,2,'G5'),(56,4,'E5'),(60,4,'F#5')]
SAD=[(0,10,'G5'),(12,4,'F#5'),(16,10,'E5'),(26,2,'D5'),(28,4,'B4'),(32,10,'C5'),(42,2,'D5'),(44,4,'E5'),(48,8,'A5'),(56,4,'G5'),(60,4,'F#5')]
MIN=[4,6,7,9,11,0,2]      # E minor's own notes
def third(m):             # the next note but one of E minor above m
    k=m; c=0
    while c<2:
        k+=1
        if k%12 in MIN: c+=1
    return k
def synthline(ev,b0,up=0,bright=5200,soft=False,harm=False,gap=.93):
    n=int(4*BAR*SR)+SR; m=np.full(n,float(note(ev[0][2])+up)); a=np.zeros(n); fe=np.zeros(n); last=None
    for s,l,p in ev:
        k=note(p); k=(third(k) if harm else k)+up; i=int(s*st*SR); e=int((s+l*gap)*st*SR); m[i:]=k
        if last is not None: q=min(n-i,int(.3*SR)); m[i:i+q]=k+(last-k)*np.exp(-np.arange(q)/SR/(.055 if soft else .012))
        u=np.arange(e-i)/SR; m[i:e]+=np.clip((u-.28)/.35,0,1)*.13*np.sin(2*np.pi*5.4*u); a[i:e]=(.72+.28*np.exp(-u/.16)) if not soft else np.minimum(1,u/.09+.2); fe[i:e]=np.exp(-u/.20); last=k
    a=smooth(a,co(4 if not soft else 30),co(55 if not soft else 180)); f=hz(m)
    if soft: ph=2*np.pi*np.cumsum(f)/SR; x=np.stack([np.sin(ph+.2*np.sin(ph))+.35*filt(saw(f*(1+d),.3),1800,.8) for d in(-.003,.003)])*.55; y=x*a
    else: x=supersaw(f,.12,7,.8,.35); y=np.tanh(filt(x,700+bright*(.45+.55*fe)*a,1.1)*1.25)*a
    o=zero(); put(o,at(b0,0),bw(y,240)); return o
def stab(b0,b1,steps,bright=5200,length=.16):
    y=zero()
    for b in range(b0,b1+1):
        for s in steps[(b-b0)%len(steps)]:
            c=[c for s0,l,c in chords(b) if s0<=s<s0+l][0]; n=int((length+.25)*SR); t=np.arange(n)/SR; x=np.zeros((2,n))
            for p in CHD[c][1:]+TOP[c]: x+=supersaw(np.full(n,float(hz(note(p)))),.18,5,1.0)
            put(y,at(b,s),filt(x,500+bright*np.exp(-t/.09),1.0)*np.exp(-t/length)*np.minimum(1,t/.002)*.12)
    return bw(y,300)
def growl(b0,b1,steps):      # a talking bass in the riff's gaps: two vowels, an octave over the low notes
    y=zero(); root={'E':'E2','G':'G2','A':'A2','B':'B2'}
    for b in range(b0,b1+1):
        for s,l,v in steps[(b-b0)%len(steps)]:
            c=[c for s0,q,c in chords(b) if s0<=s<s0+q][0]; n=int((l*st+.06)*SR); t=np.arange(n)/SR; f=np.full(n,float(hz(note(root[c])))); x=np.tanh((saw(f*1.006,.1)+saw(f*.994,.6)+saw(f*2,.3)*.5)*1.6); w=np.clip(t/(l*st),0,1); w=np.sin(np.pi*w) if v else w
            z=filt(x,330+900*w,4,1)*1.0+filt(x,1100+1500*w,5,1)*.8+filt(x,2700+500*w,6,1)*.4; put(y,at(b,s),np.tanh(z*1.6)*adsr(n,.006,1,1,.03,l*st)*.35,1,0)
    y=bw(y,260); return np.stack([y[0],np.roll(y[1],int(.011*SR))])
S332=[(0,3,6,8,11,14),(0,3,6,8,11,14),(0,3,6,8,11,14),(0,3,6,8,12,14)]
P=[]      # name, the sound, its loudness in the bars it plays (dB beside the riff's), how much the kick pushes it down, its room
def add(nm,y,b0,b1,lv,duck=.5,room=.18): P.append((nm,y,b0,b1,lv,duck,room))
add('pluck in',pluck(1,8,.12,.75),1,8,-6.5,.35,.14)
add('pad in',pad(1,4,500,1500),1,4,-7,.55,.25)
add('hook soft',synthline(HOOK,5,0,2600),5,8,-5,.2,.22); add('pad lift',pad(5,8,1300,2600),5,8,-8.5,.6,.25)
add('hook',synthline(HOOK2,9,0,5200),9,12,-4.5,.2,.2); add('stabs',stab(9,12,S332),9,12,-7,.4,.2); add('growl',growl(9,12,[((12,1.5,0),(14,2,1)),((8,2,1),(10,1.5,0)),((12,1.5,0),(14,2,1)),((8,3,1),)]),9,12,-7.5,.3,.05); add('pad drive',pad(9,12,2200,3200),9,12,-11,.65,.2)
add('pad wide',pad(13,16,900,4200,True,.2),13,16,-5,.45,.4); add('slow tune',synthline(SAD,13,0,0,True),13,16,-4.5,.12,.55); add('pluck low',pluck(13,16,.25,.95),13,16,-8,.25,.3)
add('pad build',pad(17,20,1800,6500,True,.2),17,20,-4.5,.75,.3); add('stabs build',stab(17,20,[(0,6,12),(0,6,12),(0,3,6,8,11,14),(0,2,4,6,8,10)],4200,.12),17,20,-7.5,.3,.25)
add('pad solo',pad(21,28,2400,4200,False,.2),21,28,-9.5,.7,.25); add('stabs solo',stab(21,28,[(0,6,11),(3,8,14),(0,6,11),(0,6,10,12)],3800,.13),21,28,-10,.4,.22)
G=synthline(HOOK2,29,0,6500)+.55*synthline(HOOK2,29,0,5500,False,True)+.42*synthline(HOOK2,29,12,7500); add('the tune big',G,29,32,-3,.22,.24); add('stabs big',stab(29,32,S332,6000),29,32,-7.5,.4,.2); add('pad big',pad(29,32,3000,4600,True,.2),29,32,-8,.7,.25)
kd=np.zeros(LEN)
for i,v in KICKS: n=int(.34*SR); t=np.arange(n)/SR; m=min(n,LEN-i); kd[i:i+m]=np.maximum(kd[i:i+m],(np.minimum(1,t/.003)*np.exp(-t/.095)*min(1,v))[:m])
i0,i1=lambda b:at(b,0),lambda b:at(b+1,0); L0=lufs(MU[:,:N32]); SY=zero()
for nm,y,b0,b1,lv,duck,room in P:
    z=y*(1-duck*kd); z=z+conv(bw(z,300),hall)*room; g=10**((L0+lv-lufs(z[:,i0(b0):i1(b1)]))/20); SY+=z*g
z=so.both()*db(-1.7); SO=zero(); put(SO,at(17,0),z)
g=np.zeros(MU.shape[1]); g[b2(18):b2(20)]=.45; g[b2(20):b2(28)]=1; g=smooth(g,co(60),co(180)); MU=MU-bw(MU,320,4500,2)*(1-db(-6.5))*g      # (the riff stands back for the solo: as approved)
hole=np.ones(LEN); hole[at(20,13.8):at(21,0)-int(.012*SR)]=.12; hole=smooth(hole,co(4),co(6)); SY*=hole       # a hole before the solo: only the arpeggio's last run
m=min(LEN,MU.shape[1]); MU=MU[:,:m]*hole[:m]; low=bw(MU,None,130,2); MU=MU[:,:m]-low[:,:m]*(.62*kd[:m])                       # the kick has the floor to itself for a moment
SY=SY-bw(SY,1500,5200,1)*(.30*np.interp(np.arange(LEN),[at(20,8),at(21,0),at(28,8),at(29,0)],[0,1,1,0]))      # room for the solo
def loop(x): f=int(.008*SR); w=np.linspace(0,1,f); o=x[:,:N32].copy(); o[:,:f]=o[:,:f]*w+x[:,N32:N32+f]*(1-w); return o
KG=db(-3.2); LAY={'mu':loop(MU),'dr':loop(DR)*gO[:N32]*db(1.0)+wrap(kit)*KG,'sy':wrap(SY),'so':wrap(SO)}
if __name__=='__main__':
    for k in LAY: print(k,round(lufs(LAY[k]),1),end='  ')
    tot=sum(LAY.values()); two=np.concatenate([tot,tot,tot[:,:b2(4)]],1); m=master(two,-12.6); y=m[:,N32:2*N32+b2(2)].copy(); e=y.shape[1]; y*=np.clip((e-np.arange(e))/SR/(1.4*BAR),0,1); np.savez_compressed(NAME+'_lay.npz',**{k:v.astype(np.float32) for k,v in LAY.items()})
    sf.write(NAME+'.wav',y.T,SR); print('\nmix',MIX,round(N32/SR,2),'s; loudness',round(lufs(y),1),'peak',round(float(np.abs(y).max()),2))
