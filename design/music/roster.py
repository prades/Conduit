# THE ROSTER'S SONG: the owner's "Rising star" (GarageBand, 110 beats a minute, 8 bars), made a full song. The owner, 2026-12-29: "For the roster music, make it a fuller sing with a mini bass drop and hopeful progression".
#   python roster.py out.wav      48 bars, 105 s, goes round. Nothing is taken from the recording but its notes; every sound is made by syn.py and band.py.
# Theirs: the chords, a step up a bar, C, D minor, E minor, F; the bass on every eighth, on the off beat of the beat's pump (C2, D2, E1, F1); the hook, the chord's fifth and third on sixteenths 7 9 11 13 and a long
# one from 16, G E G E G, A F A F D, G E G E G, A F A F A; the kick on 1, 11, 15, the snare on 5 and 13, its fill in every fourth bar. The agent's: the climb carried on (C Dm Em F G Am), the hopeful chords
# (F G Am C), the hook climbing over them, the drop, the sounds, the order. Draft 3: the drop was dubstep at half time, then future funk; the owner's notes are in ../../docs/MUSIC.md.
from band import *
OUT=sys.argv[1]; S=Song(110,48,.0); i=S.i; put=S.put
V={'C':('C2',['G3','C4','D4','E4']),'Dm':('D2',['F3','A3','C4','E4']),'Em':('E1',['G3','B3','D4','E4']),'F':('F1',['A3','C4','E4','G4']),'G':('G1',['G3','B3','D4','A4']),'Am':('A1',['A3','C4','E4','G4']),'C/E':('E2',['G3','C4','D4','G4'])}
L4=['C','Dm','Em','F']; UP=['C','Dm','Em','F','G','Am','F','G']; HO=['F','G','Am','C/E','F','G','C','C']
CH=['']+L4+L4+L4+HO[:4]+['F','G','Am','G']+['F','F','G','G'] +UP+HO+['F','G','Am','C/E']+L4                  # bar 1 is the first: 1-12 theirs, 13-20 hope, 21-24 the build, 25-32 the drop, 33-44 the big part, 45-48 theirs again, into the start
assert len(CH)==49,len(CH)
HOOK={'C':('G4','E4','G4','E4','G4'),'Dm':('A4','F4','A4','F4','D4'),'Em':('G4','E4','G4','E4','G4'),'F':('A4','F4','A4','F4','A4'),'G':('B4','G4','B4','G4','D5'),'Am':('C5','A4','C5','A4','E5')}; AT=((6,1.8),(8,1.8),(10,1.8),(12,2.6),(15,6))
intro=lambda b:b<=4; verse=lambda b:5<=b<=12; hope=lambda b:13<=b<=20; build=lambda b:21<=b<=24; drop=lambda b:25<=b<=32; big=lambda b:33<=b<=44; out=lambda b:b>=45
# ── drums ──
KK=kick(.24,49,.8,2.0); KD=kick(.40,43,1.0,2.6); CL=[hat(False,q) for q in(1.0,1.07,1.15)]; OP=hat(True,1.1); SN=snare(.8); SB=snare(1.5)
def kk(b,s,v=1.0,x=None): put('kick',i(b,s),KK if x is None else x,v); S.K.append((i(b,s),v))
for b in range(1,49):
    f4=b%4==0
    if verse(b) or hope(b) or out(b):
        w=1 if hope(b) else .8
        for s in(0,10,14): kk(b,s,w*(1 if s==0 else .8))
        for s in((4,12) if not f4 or out(b) else (4,9,10,12)): put('snap',i(b,s),SN,.55*w*(1 if s in(4,12) else .55),-.05); put('snap',i(b,s),snap(w*.8),1,.1)
    if big(b):
        for s in(0,4,8,12): kk(b,s,1)
        if b%2==0: kk(b,14,.6)
        for s in((4,12) if not f4 else (4,9,10,12,14,15)): put('snap',i(b,s),SN,.95*(1 if s in(4,12) else .5),-.05); put('snap',i(b,s),snap(.9),1,.1)
    if build(b) and b<=24:
        if b<23: [kk(b,s,.9) for s in(0,4,8,12)]
        n=(8,8,4,2)[b-21]                                     # the roll: twos, then ones, then halves, stopped a beat before the drop
        for s in np.arange(0,16 if b<24 else 12,{8:4,4:2,2:1}[n]): q=(b-21)*16+s; put('snap',i(b)+int(s*S.st*SR),SN,.18+.5*(q/60)**1.6,0)
    # hats: offbeats open, sixteenths shaken
    if not intro(b) and not drop(b):
        w=.5 if out(b) or 5<=b<=8 else .8 if verse(b) or hope(b) else 1
        for s in range(16):
            if b==24 and s>=12: continue
            put('hat',i(b,s),shake((.14,.16,.32,.16)[s%4]*w,.02),1,-.4)
            if s%2==0: put('hat',i(b,s),CL[rg.integers(3)],(.5 if s%4 else .3)*w*rg.uniform(.85,1.1),.25)
        if hope(b) or big(b): [put('hat',i(b,s),OP,.30 if hope(b) else .42,.2) for s in(2,6,10,14)]
# ── the bass: theirs, an eighth on every eighth ──
def low(b,s,l,m,g=1.0,bite=.3,bus='bass'):
    d=l*S.st; n=int((d+.08)*SR); t=np.arange(n)/SR; f=np.full(n,float(hz(m))); ph=2*np.pi*np.cumsum(f)/SR; x=np.sin(ph)+.35*np.sin(2*ph)+.14*np.sin(3*ph)+bite*filt(saw(f*1.002,.2)+saw(f*.998,.7),180+900*np.exp(-t/.09),1.0); put(bus,i(b,s),np.tanh(x*1.1)*adsr(n,.006,.2,.75,.04,d)*g)
for b in range(1,49):
    r=note(V[CH[b]][0])
    if intro(b):
        if b>=3: low(b,0,15,r,.5,.05)
    elif build(b):
        for s in range(0,16 if b<24 else 12,2): low(b,s,1.7,r,.75,.3+.12*(b-21))
    elif not drop(b):
        for s in range(0,16,2): low(b,s,1.75,r+(12 if big(b) and s in(6,14) else 0),(1 if s%4==2 else .8)*(.75 if out(b) else 1),.42 if big(b) else .3)
n=int(2.0*SR); t=np.arange(n)/SR; f=hz(24+26*np.exp(-t/.20)); fall=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.7)*np.minimum(1,t/.004); put('fall',i(25),np.tanh(fall*1.6),1)
# ── chords ──
def pad(b,l,ns,fc,g=1.0,bus='pad',det=.12,a=.05,r=.3):
    n=int((l*S.st+r*3)*SR); x=np.zeros((2,n)); [x.__iadd__(supersaw(np.full(n,float(hz(note(p)))),det,5,1.0)) for p in ns]; put(bus,i(b),filt(x,fc,.8)*adsr(n,a,1,1,r,l*S.st),g)
for b in range(1,49):
    if drop(b): continue
    ns=V[CH[b]][1]; fc=np.interp(b,[1,4,5,12,13,20,21,24,25,32,33,44,45,48],[500,1000,900,1300,1900,2600,1200,5200,1500,2200,4200,4600,1500,600]); pad(b,16 if b!=24 else 12,ns,fc,.75 if intro(b) or out(b) else 1)
    if big(b):                                               # wide chords on the off beats, with the pump
        for s in(0,3,6,10,13): n=int(.5*SR); t=np.arange(n)/SR; x=sum(supersaw(np.full(n,float(hz(note(p)+12))),.16,7,1.0) for p in ns); put('stab',i(b,s),filt(x,900+4200*np.exp(-t/.16),.8)*adsr(n,.004,.2,.5,.07,.22),1 if s in(0,6) else .8)
    if verse(b) or hope(b) or out(b) or intro(b):            # keys
        for s,l,g in(((0,14,.5),) if intro(b) or out(b) else ((0,5,.55),(6,3,.36),(10,5,.42))):
            for k,p in enumerate(ns): put('keys',i(b,s)+int((k*.010+rg.uniform(0,.005))*SR),ep(note(p),l*S.st,g*rg.uniform(.92,1.05),.85),1)
# ── the hook, on a plucked string of light ──
def pluck(b,s,l,m,g=1.0,br=1.0,p=0.0,bus='pluck'):
    n=int((min(l*S.st,.6)+.5)*SR); t=np.arange(n)/SR; f=float(hz(m)); x=saw(np.full(n,f*1.003),rg.random())+saw(np.full(n,f*.997),rg.random())+.5*np.sin(4*np.pi*f*t); y=filt(x,300+5200*br*np.exp(-t/.09),1.1)*np.exp(-t/(.16+.05*l)); y[-600:]*=np.linspace(1,0,600); put(bus,i(b,s),y*g,1,p)
for b in range(1,49):
    if hope(b) or big(b) or build(b) or drop(b): continue
    h=HOOK[CH[b]]; br=np.interp(b,[1,4,5,12,25,32,45,48],[.25,.6,.7,1,1.1,1.1,.6,.25])
    for q,(s,l) in enumerate(AT):
        for o,g in((0,.9),(12,.55)): pluck(b,s,l,note(h[q])+o,g,br,(-.25,.25,-.2,.2,0)[q])
# ── the voice: breath and a round vowel. The hook climbs with the hopeful chords ──
def sing(b0,ev,lv=1.0,oct=0,bus='sing',bars=8.6):
    n=int(bars*S.bar*SR); m,a=line(S,ev,n,oct,.026,.16); a=smooth(a,co(22),co(140)); f=hz(m); ph=2*np.pi*np.cumsum(f)/SR; br=bw(rg.standard_normal(n),1600,6000)*.07; x=np.sin(ph)+.30*np.sin(2*ph)+.10*np.sin(3*ph); v=saw(f*1.003,.3)+saw(f*.997,.8); v=filt(v,640,3,1)*.9+filt(v,1180,4,1)*.55+filt(v,2700,5,1)*.24; put(bus,i(b0),(np.tanh(x*.7)+v*.45+br)*a*lv)
R=lambda b,a,c,e: [(b*16+6,1.9,a),(b*16+8,1.9,c),(b*16+10,1.9,a),(b*16+12,2.8,c),(b*16+15,6.6,e)]
T1=R(0,'C5','A4','C5')+R(1,'D5','B4','D5')+R(2,'E5','C5','E5')+[(54,1.9,'G5'),(56,2.8,'E5'),(59,2.8,'D5'),(62,7,'C5')]
T2=R(4,'C5','A4','C5')+R(5,'D5','B4','D5')+[(102,1.9,'E5'),(104,1.9,'D5'),(106,1.9,'E5'),(108,2.8,'G5'),(111,13,'G5')]
H1=R(0,'A4','F4','A4')+R(1,'B4','G4','B4')+R(2,'C5','A4','C5')+[(54,1.9,'E5'),(56,2.8,'C5'),(59,2.8,'B4'),(62,7,'G4')]
H2=R(4,'A4','F4','A4')+R(5,'B4','G4','B4')+[(102,1.9,'C5'),(104,1.9,'B4'),(106,1.9,'C5'),(108,2.8,'E5'),(111,13,'E5')]
# the hope part (13 to 20): F G Am C/E twice over in the first four, the build's own chords after: the voice alone, then with its second
HB=[CH[b] for b in range(13,21)]
sing(13,T1,.85,0,'sing',4.7); sing(17,R(0,'C5','A4','C5')+R(1,'D5','B4','D5')+R(2,'E5','C5','E5')+[(54,1.9,'D5'),(56,1.9,'B4'),(58,1.9,'D5'),(60,3.8,'G5')],.95,0,'sing',4.7); sing(17,R(0,'A4','F4','A4')+R(1,'B4','G4','B4')+R(2,'C5','A4','C5')+[(54,1.9,'B4'),(56,1.9,'G4'),(58,1.9,'B4'),(60,3.8,'D5')],.6,0,'sing2',4.7)
sing(33,T1+T2,1.0); sing(33,H1+H2,.7,0,'sing2'); sing(41,T1,1.0,0,'sing',4.9); sing(41,H1,.7,0,'sing2',4.9)
for b0,ev in((13,T1),(33,T1+T2),(41,T1)):
    for s,l,p in ev: put('bell',i(b0+int(s)//16,s%16),bell(note(p)+12,.42,.8),1,-.2)
# a saw lead under the voice in the big part, a third voice of light
def lead(b0,ev,lv,bars): n=int(bars*S.bar*SR); m,a=line(S,ev,n,0,.018,.12); a=smooth(a,co(10),co(120)); put('lead',i(b0),filt(supersaw(hz(m),.12,7,.9),3600*(.55+.45*a),.9)*a*lv)
lead(33,T1+T2,1,8.6); lead(41,T1,1,4.9)
# ── THE DROP: liquid drum and bass (the owner, 2026-12-29: "Maybe just go back to the dub Steppy liquid drum and base I like liquid drum and base"). 165 beats a minute, three to the song's two, so its twelve bars
# fill the song's eight to the sample and it steps in and out on a beat. A rolling break, a deep warm bass that glides, soft keys, the voice in long notes over the climbing chords ──
SC=['C6','D6','E6','G6','A6','C7','G6','E6']; q3=lambda q,s: i(25,(q*16+s)*2/3); X3=lambda ev:[(a*2/3,l*2/3,p) for a,l,p in ev]
LQ=['C','Dm','Em','F','C','Dm','Em','F','F','G','Am','G']; KL=kick(.20,52,.9,1.8); SL=snare(.7); RD=hat(True,.86)
for q in range(12):
    f4=q%4==3; c=LQ[q]; ns=V[c][1]; r=note(V[c][0])
    for s,v in(((0,1),(10,.9)) if q%2==0 else ((0,1),(6,.55),(10,.9))): put('kick',q3(q,s),KL,v); S.K.append((q3(q,s),v))
    for s in(4,12): put('snap',q3(q,s),SL,1,-.04); put('snap',q3(q,s),snap(.8),1,.12)
    for s,v in(((7,.20),(9,.26),(15,.16)) if q%2==0 else ((2,.13),(7,.24),(9,.20),(14,.26))): put('snap',q3(q,s)+int(.004*SR),SL,v,(-.25,.25)[s%2])      # the break's ghosts
    if f4: [put('snap',q3(q,s),SL,.30+.12*k,-.3+.2*k) for k,s in enumerate((13,14,15))]
    for s in range(16):
        put('hat',q3(q,s)+int(rg.uniform(0,.003)*SR),shake((.30,.13,.24,.17)[s%4],.02),1,-.35)
        if s%2==0: put('hat',q3(q,s),CL[rg.integers(3)],(.46 if s%4==0 else .34)*rg.uniform(.85,1.1),.25)
        if q>=4 and s%4==2: put('hat',q3(q,s),RD,.26,.35)
    for s,l,g in((0,5,.5),(7,2.5,.32),(10,5.5,.42)):                       # keys, late and loose
        for k,p in enumerate(ns): put('keysD',q3(q,s)+int((k*.012+rg.uniform(0,.006))*SR),ep(note(p),l*S.st*2/3,g*rg.uniform(.9,1.05),.8),1)
    n=int((16*S.st*2/3+.9)*SR); x=np.zeros((2,n)); [x.__iadd__(supersaw(np.full(n,float(hz(note(p)+o))),.12,5,1.0)*g) for p in ns for o,g in((0,1),(12,.4))]; put('padD',q3(q,0),filt(x,np.interp(q,[0,3,7,11],[1100,1700,2300,3400]),.8)*adsr(n,.06,1,1,.3,16*S.st*2/3),1)
    h=HOOK[c]; [pluck(25,(q*16+s)*2/3,l*2/3,note(h[k])+o,g,.75,(-.25,.25,-.2,.2,0)[k],'pluckD') for k,(s,l) in enumerate(AT) for o,g in((0,.8),(12,.5))]
    for s in range(0,16,1):
        k=q*16+s; f=float(hz(note(SC[(k*3)%8]))); n=int(.24*SR); t=np.arange(n)/SR; put('run',q3(q,s),np.sin(2*np.pi*f*t)*np.exp(-t/.05)*np.minimum(1,t/.0015)*(1 if k%3==0 else .4),1,np.sin(k*.7)*.8)
BL=[]                                                    # the bass: one line, sliding, two or three notes a bar
for q in range(12):
    r=V[LQ[q]][0]; R0=note(r); nm=lambda m:('C','C#','D','D#','E','F','F#','G','G#','A','A#','B')[m%12]+str(m//12-1); f5=nm(R0+7); BL+=[(q*16,5.6,r),(q*16+6,3.7,r),(q*16+10,5.8 if q%2 else 3.6,f5 if q%2==0 else r)]+([(q*16+14,1.9,nm(R0+(5 if LQ[q] in('G','F') else 10 if LQ[q] in('Dm','Em','Am') else 9)))] if q%2==0 else [])
n=int(8.3*S.bar*SR); m,a=line(S,X3(BL),n,0,.030,0); a=smooth(a,co(9),co(45)); t=np.arange(n)/SR; f=hz(m); ph=2*np.pi*np.cumsum(f)/SR; mv=.5-.5*np.cos(2*np.pi*t/(32*S.st*2/3)); re=saw(f*2*1.0045,.1)+saw(f*2*.9955,.6)+.5*saw(f*1.002,.3)
put('subD',i(25),np.tanh((np.sin(ph)+.22*np.sin(2*ph)+.07*np.sin(3*ph))*1.15)*a); put('reese',i(25),filt(re,240+420*mv,.75)*a)
VO=[(0,11.5,'G4'),(12,3.8,'E4'),(16,11.5,'A4'),(28,3.8,'F4'),(32,11.5,'B4'),(44,3.8,'G4'),(48,15,'C5'),(64,11.5,'E5'),(76,3.8,'C5'),(80,11.5,'D5'),(92,3.8,'A4'),(96,11.5,'E5'),(108,3.8,'B4'),(112,15,'C5'),(128,11.5,'A4'),(140,3.8,'C5'),(144,11.5,'B4'),(156,3.8,'D5'),(160,11.5,'C5'),(172,3.8,'E5'),(176,14,'D5')]
sing(25,X3(VO),.95,0,'singD',8.6)
# stars: a run up the scale, quick and far off
for b in range(5,49):
    if build(b) or out(b) or drop(b) or (5<=b<=8): continue
    for s in range(16):
        k=b*16+s; f=float(hz(note(SC[(k*3)%8]))); n=int(.24*SR); t=np.arange(n)/SR; x=np.sin(2*np.pi*f*t+1.1*np.exp(-t/.03)*np.sin(4*np.pi*f*t))*np.exp(-t/.045)*np.minimum(1,t/.0015); put('run',i(b,s),x*(1 if k%3==0 else .45)*(.6 if verse(b) else 1),1,np.sin(k*.7)*.8)
# ── into each part ──
for b,sec,v in((5,1.6,.25),(13,2.0,.35),(33,2.0,.45)): r=riser(sec); put('fx',i(b)-r.shape[1],r,v*.3)
r=riser(4*S.bar-4*S.st); put('fx',i(21),r,.42); c=crash(1.6)[:,::-1]
for b,v in((13,.4),(25,.9),(33,.7)): put('fx',i(b)-c.shape[1],c*np.linspace(0,1,c.shape[1])**2,v*.6)
for b,v in((5,.14),(13,.22),(25,.34),(33,.34),(41,.26)): put('fx',i(b),crash(2.4),v)
n=int(1.0*SR); t=np.arange(n)/SR; 
sing(24,[(12,3.4,'G4')],.8,0,'sing',1.6)                      # the one held note in the breath before the drop
# ── the mix ──
B=S.B; H=reverb_ir(2.4,260,7500,.022); Rm=reverb_ir(.6,300,8000,.008); d3=S.st*3; kd=S.duck(.13); P={}; W=[(13,20),(33,40)]; D=[(25,32)]
P['kick']=fit(bw(B['kick'],32),-18.5,S,W); x=B['snap']; P['snap']=fit(bw(x,170)+conv(x,Rm)*.25+conv(x,H)*.10,-20.5,S,W); P['hat']=fit(bw(B['hat'],4200),-25.5,S,W); P['bass']=fit(bw(B['bass'],30),-18.5,S,W)*(1-.6*kd)
P['subD']=fit(bw(B['subD'],30),-18.5,S,D)*(1-.45*kd); x=bw(B['reese'],120); x=np.stack([x[0],np.roll(x[1],int(.007*SR))]); P['reese']=fit(x+conv(x,Rm)*.1,-22.5,S,D)*(1-.35*kd)
x=B['keysD']; P['keysD']=shelf(fit(bw(x,170)+delay(x,d3*2/3,.3,3,500,4000)*.25+conv(x,H)*.24,-21.5,S,D)*(1-.2*kd),2500,4); x=bw(B['padD'],210); P['padD']=fit(x+conv(x,H)*.3,-24,S,D)*(1-.4*kd); x=bw(B['pluckD'],200); P['pluckD']=fit(x+delay(x,d3*2/3,.42,6,500,5500)*.6+conv(x,H)*.4,-23.5,S,D)
x=B['singD']; x=np.stack([x[0],np.roll(x[1],int(.010*SR))]); P['singD']=fit(x+delay(x,d3*2/3,.38,5,500,4500)*.42+conv(bw(x,300),H)*.5,-19.5,S,D); P['fall']=B['fall']*db(-13)
x=B['keys']; P['keys']=shelf(fit(bw(x,150)+conv(x,Rm)*.10+conv(x,H)*.16,-22.5,S,[(13,20)])*(1-.25*kd),2500,4); x=bw(B['pad'],190); P['pad']=fit(x+conv(x,H)*.22,-24,S,W)*(1-.6*kd); x=bw(B['stab'],230); P['stab']=fit(x+delay(x,d3,.25,3,500,5000)*.25+conv(x,H)*.18,-22.5,S,[(33,44)])*(1-.55*kd)
x=bw(B['pluck'],150); P['pluck']=fit(x+delay(x,d3,.38,5,500,6000)*.5+conv(x,H)*.28,-20,S,[(5,12)])*(1-.2*kd)
x=B['sing']; x=np.stack([x[0],np.roll(x[1],int(.009*SR))]); P['sing']=fit(x+delay(x,d3,.34,5,500,4500)*.40+conv(bw(x,300),H)*.34,-19.5,S,W); x=B['sing2']; x=np.stack([np.roll(x[0],int(.013*SR)),x[1]]); P['sing2']=fit(x+delay(x,d3,.34,4,500,4500)*.35+conv(bw(x,300),H)*.4,-24,S,[(17,20),(33,40)])
x=B['lead']; P['lead']=fit(bw(x,300)+delay(x,d3,.34,4,600,5000)*.35+conv(bw(x,400),H)*.3,-24,S,[(33,40)])*(1-.2*kd); x=B['bell']; P['bell']=fit(x*.8+delay(x,d3,.42,6,700,8000)*.6+conv(x,H)*.4,-27,S,W); x=B['run']; P['run']=fit(x*.7+delay(x,d3,.4,5,1500,9000)*.6+conv(x,H)*.5,-31,S,W)
f=B['fx']; P['fx']=f*db(-11)+conv(f,H)*db(-22)
P={k:(shelf(v,3500,3.5) if k in('pluck','pad','stab','sing','keys') else v) for k,v in P.items()}
P={k:(shelf(peak(v,105,2.5,.8),58,-4,False) if k in('kick','bass','subD','fall') else shelf(v,4000,2.5)) for k,v in P.items()}      # (an iPad's own speaker plays little under 100: the weight moved up to where it does)
if __name__=='__main__': finish(S,P,OUT,-16)
