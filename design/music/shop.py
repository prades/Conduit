# THE CARD SHOP'S SONG: the owner's "Thoughts" (GarageBand, 96 beats a minute, one minute), in a contemporary mix. The owner, 2026-12-28: "thoughts will be the song for the shop menu both need a contemporary mix".
#   python shop.py out.wav      40 bars, 100 s, goes round. Nothing is taken from the recording but its notes; every sound is made by syn.py and band.py.
# Theirs: the figure on sixteenths 1 4 7 9 12 15 over D, A, E, G, two chords a bar; the kick on 1, 6, 8 and, every other bar, 11 as well; the snare on 5 and 13; the tune G F# D A, D A G E F#; the run high up from bar 9;
# the second tune of bars 17-20, D E G F#, D A G. The agent's: the chords filled out, the sounds, the second voice, the order.
from band import *
OUT=sys.argv[1]; S=Song(96,40,.20); i=S.i; put=S.put
SEG=[('D','D2',['F#3','A3','C#4','E4']),('A','A1',['E3','A3','C#4','E4']),('E','E2',['G3','B3','D4','F#4']),('G','G1',['G3','B3','D4','F#4'])]      # two a bar, two bars round
seg=lambda b,s: SEG[((b-1)%2)*2+(1 if s>=8 else 0)]; FIG=(0,3,6,8,11,14)
T1=[(0,8.5,'G5','D5'),(8,8.5,'F#5','C#5'),(16,8,'D5','B4'),(24,8,'A4','D4'),(32,8,'D5','A4'),(40,8,'A4','E4'),(48,8,'G4','B3'),(56,6,'E4','B3'),(62,6,'F#4','D4')]
T2=[(0,8,'D4','A3'),(8,8,'E4','C#4'),(16,8,'G4','E4'),(24,8,'F#4','D4'),(32,4,'D4','A3'),(36,6.5,'A4','F#4'),(42.5,20,'G4','D4')]
beatfull=lambda b: 9<=b<=24 or 33<=b<=38
# ── drums ──
KK=kick(.22,50,.8,1.9); CL=[hat(False,q) for q in(1.0,1.08,1.16)]; OP=hat(True,1.1); SN=snare(.6)
def kk(b,s,v=1.0): put('kick',i(b,s),KK,v); S.K.append((i(b,s),v))
for b in range(1,41):
    e=b%2==0; v=.75 if b<9 or b>38 else 1
    if b<=24 or b>=31 or b in(29,30):
        kk(b,0,v); 
        if not(b in(29,30)): kk(b,5,.7*v); kk(b,7,.85*v)
        if e and b not in(24,30): kk(b,10,.75*v)
    if 5<=b<=24 or 29<=b<=38:
        w=.6 if b<9 or 29<=b<=32 else 1
        for s in (4,12): put('snap',i(b,s),snap(w),1,.05); (put('snap',i(b,s),SN,.34*w,-.05) if beatfull(b) else None)
        if b%4==0: put('snap',i(b,14),snap(.35),1,-.4); put('snap',i(b,15),snap(.45),1,.4)
    if b>=3 and not 25<=b<=26:
        w=(.5 if b<9 or b>38 or 25<=b<=32 else 1)
        for s in range(16):
            q=(.62,.20,.42,.26)[s%4]*w*rg.uniform(.85,1.1); put('hat',i(b,s),CL[rg.integers(3)],q,.25)
            put('hat',i(b,s),shake((.12,.18,.30,.18)[s%4]*w,.022),1,-.4)
        if beatfull(b):
            put('hat',i(b,2 if e else 10),OP,.26,.3)
            for r0,d in(((6,1/3),(7,1/3)) if b%4==2 else ((14,.5),(15,.25)) if b%4==0 else ()):           # a rolled hat now and then
                for z in np.arange(r0,r0+1-1e-6,d): put('hat',i(b,0)+int(z*S.st*SR),CL[1],.22+.2*(z-r0),-.3)
# ── the bass: round, a little push on the owner's figure ──
for b in range(1,41):
    calm=25<=b<=28
    for s in FIG:
        c,r,_=seg(b,s); 
        if calm and s not in(0,8): continue
        l=(7 if calm else (2.6,2.6,1.8,2.6,2.6,1.8)[FIG.index(s)]); d=l*S.st; n=int((d+.12)*SR); t=np.arange(n)/SR; m=float(note(r)); slide=2 if s==14 and b%2==0 else 0
        f=hz(m+0*t) if not slide else hz(m+ (2 if c=='G' else 0)*np.clip((t-d*.45)/(d*.4),0,1)); x=np.sin(2*np.pi*np.cumsum(f)/SR+.6*np.exp(-t/.05)*np.sin(2*np.pi*np.cumsum(f)/SR)); x=np.tanh((x+.30*np.sin(4*np.pi*np.cumsum(f)/SR)+.12*np.sin(6*np.pi*np.cumsum(f)/SR))*1.25); put('bass',i(b,s),x*adsr(n,.005,.3,.7,.05,d)*(1 if s in(0,8) else .78))
# ── the keys and the figure ──
for b in range(1,41):
    for h in(0,8):
        c,r,v=seg(b,h); full=beatfull(b)
        for s,l,g in ((h,4.5,.60),(h+3,2,.30),(h+6,2,.38)) if not 25<=b<=28 else ((h,7.5,.55),):
            for k,p in enumerate(v): put('keys',i(b,s)+int((k*.011+rg.uniform(0,.006))*SR),ep(note(p),l*S.st,g*rg.uniform(.92,1.05),.8),1)
    for s in FIG:                             # the owner's plucked figure, root and octave
        c,r,v=seg(b,s); f=float(hz(note(r)+(24 if note(r)<36 else 12)+(0))); q=np.interp(b,[1,9,17,24,25,32,33,40],[.35,.6,.9,.9,.3,1,.8,.35])
        n=int(.42*SR); t=np.arange(n)/SR; x=saw(np.full(n,f*1.003),rg.random())+saw(np.full(n,f*.997),rg.random())+.5*np.sign(np.sin(4*np.pi*f*t)); y=filt(x,220+3400*q*np.exp(-t/.055)*(1 if s in(0,8) else .75),1.3)*np.exp(-t/.14); y[-400:]*=np.linspace(1,0,400); put('pluck',i(b,s),y*(1 if s in(0,8) else .8),1,(-.35,.35,-.2,.35,-.35,.2)[FIG.index(s)])
# ── pads that breathe with the kick ──
for b in range(9,39):
    for h in(0,8):
        c,r,v=seg(b,h); n=int((8*S.st+.9)*SR); t=np.arange(n)/SR; x=np.zeros((2,n)); fc=np.interp(b,[9,16,17,24,25,28,32,33,38],[1100,1700,2300,2800,700,1100,3200,2700,2000])
        for p in v+[('A4','B4','B4','A4')[SEG.index(seg(b,h))]]: x+=supersaw(np.full(n,float(hz(note(p)))),.13,5,1.0)
        put('pad',i(b,h),filt(x,fc,.8)*adsr(n,.06,1,1,.28,8*S.st))
# ── the tunes ──
def sing(b0,ev,voice=0,which=2,lv=1.0,oct=0,bus='sing'):      # breath and a round vowel, sliding a little from note to note
    ev=[(s,l,(e[0] if which==2 else e[1])) for s,l,*e in ev]; n=int(4.6*S.bar*SR); m,a=line(S,ev,n,oct,.028,.16); a=smooth(a,co(26),co(150)); f=hz(m); ph=2*np.pi*np.cumsum(f)/SR; br=bw(rg.standard_normal(n),1600,6000)*.07
    x=np.sin(ph)+.30*np.sin(2*ph)+.10*np.sin(3*ph); v=saw(f*1.003,.3)+saw(f*.997,.8); v=filt(v,620,3,1)*.9+filt(v,1150,4,1)*.55+filt(v,2700,5,1)*.22; put(bus,i(b0),(np.tanh(x*.7)+v*.42+br)*a*(.82+.18*a)*lv)
def ring(b0,ev,oct,lv,dec=.8,bus='bell'):
    for s,l,p,h in ev: put(bus,i(b0+int(s)//16,s%16),bell(note(p)+12*oct,.7*lv,dec),1,-.2); put(bus,i(b0+int(s)//16,s%16)+int(.011*SR),bell(note(p)+12*oct,.35*lv,dec),1,.45)
def warm(b0,ev,lv,cut,oct=0):              # the owner's second tune: a soft saw
    for w,g in((2,1.0),(3,.5)):
        e=[(s,l,(q[0] if w==2 else q[1])) for s,l,*q in ev]; n=int(4.6*S.bar*SR); m,a=line(S,e,n,oct,.022,.10); a=smooth(a,co(14),co(170)); x=supersaw(hz(m),.10,7,.85); put('warm',i(b0),filt(x,cut*(.6+.4*a),1.0)*a*lv*g)
END=T1[4:]                                   # as theirs: the tune comes in on its second half
sing(5,[(s,l,p,h) for s,l,p,h in END],0,2,.8); ring(5,END,1,.45)
for b0,lv in((9,.95),(13,1),(17,1),(21,1)): sing(b0,T1,0,2,lv); ring(b0,T1,1 if b0>=17 else 0,.55 if b0>=17 else .4)
for b0 in(17,21): sing(b0,T1,0,3,.55,0,'sing2')
warm(25,T2,.8,1300); warm(29,T2,1.0,2600); warm(33,T2,1.0,3000,1); ring(29,T2,1,.45); sing(33,T1,0,2,.8); ring(33,T1,1,.45); ring(37,END[:4],1,.4)
# the run high up, theirs from bar 9: down the scale in threes over the fours
RUN=['A6','F#6','E6','D6','B5','A5']
for b in range(9,39):
    if 25<=b<=28: continue
    for s in range(16):
        k=(b*16+s); g=(1 if k%3==0 else .5)*(.6 if 29<=b<=32 else 1); f=float(hz(note(RUN[k%6]))); n=int(.26*SR); t=np.arange(n)/SR; x=(np.sin(2*np.pi*f*t+1.2*np.exp(-t/.03)*np.sin(4*np.pi*f*t)))*np.exp(-t/.05)*np.minimum(1,t/.0015); put('run',i(b,s),x*g,1,np.sin(k*.7)*.8)
# ── the shop: the till, and a robot humming to itself ──
def till(b,s,v=1.0):
    put('till',i(b,s),relay(.8,1),v,.2); put('till',i(b,s)+int(.05*SR),bell(note('D7'),.5,.35)+0,v,.35); put('till',i(b,s)+int(.115*SR),bell(note('A7'),.55,.5),v,.35)
for b,s in((1,0),(9,0),(17,0),(25,0),(33,0)): till(b,s)
def chirp(b,s,seq,v=.5):
    for k,p in enumerate(seq): n=int(.055*SR); t=np.arange(n)/SR; f=float(hz(note(p)))*(1+.04*np.sin(2*np.pi*38*t)); x=filt(np.sign(np.sin(2*np.pi*np.cumsum(f*np.ones(n))/SR))*.6,3200,.9)*np.exp(-t/.03); x[-80:]*=np.linspace(1,0,80); put('chirp',i(b,s)+int(k*.062*SR),x*v,1,.6)
for b,s,q in((4,13,['D6','A6','F#6']),(8,10,['E6','G6','B6','D7']),(12,13,['A6','F#6','D6']),(16,9,['D6','F#6','A6','D7','A6']),(20,13,['B6','G6','E6']),(24,9,['E6','F#6','G6','A6','B6','D7']),(28,13,['D6','E6','A6']),(36,13,['A6','F#6','D6']),(40,10,['E6','G6','B6','D7'])): chirp(b,s,q)
for b,sec,v in((9,1.8,.35),(17,2.0,.4),(33,4.0,.6)): r=riser(sec); put('fx',i(b)-r.shape[1],r,v*.3); c=crash(1.6)[:,::-1]; put('fx',i(b)-c.shape[1],c*np.linspace(0,1,c.shape[1])**2,v*.6)
put('fx',i(9),crash(2.0),.2); put('fx',i(17),crash(2.2),.26); put('fx',i(33),crash(2.4),.28)
# ── the mix ──
B=S.B; H=reverb_ir(2.2,260,7000,.022); R=reverb_ir(.6,300,8000,.008); d3=S.st*3; kd=S.duck(.12); P={}; W=[(9,24)]
P['kick']=fit(bw(B['kick'],34),-19,S,W); s_=B['snap']; P['snap']=fit(bw(s_,180)+conv(s_,R)*.25+conv(s_,H)*.08,-21.5,S,W); P['hat']=fit(bw(B['hat'],4200),-24.5,S,W); P['bass']=fit(bw(B['bass'],32),-20,S,W)*(1-.55*kd)
k=B['keys']; P['keys']=fit(bw(k,140)+conv(k,R)*.10+conv(k,H)*.14,-21.5,S,W)*(1-.22*kd); P['keys']=shelf(peak(P['keys'],320,-2.5,.8),2500,5); p=bw(B['pluck'],110); P['pluck']=fit(p+delay(p,d3,.32,3,500,4000)*.35+conv(p,R)*.12,-23,S,W)*(1-.3*kd)
q=bw(B['pad'],220); P['pad']=fit(q+conv(q,H)*.2,-24.5,S,W)*(1-.62*kd); x=B['sing']; x=np.stack([x[0],np.roll(x[1],int(.009*SR))]); P['sing']=fit(x+delay(x,d3,.34,5,500,4500)*.42+conv(bw(x,300),H)*.32,-19,S,W)
x=B['sing2']; x=np.stack([np.roll(x[0],int(.013*SR)),x[1]]); P['sing2']=fit(x+delay(x,d3,.34,5,500,4500)*.4+conv(bw(x,300),H)*.4,-25,S,[(17,24)]); x=B['bell']; P['bell']=fit(x*.8+delay(x,d3,.45,6,700,7000)*.6+conv(x,H)*.4,-25.5,S,W)
x=bw(B['warm'],160); P['warm']=fit(x+delay(x,d3,.36,5,400,3800)*.45+conv(bw(x,250),H)*.35,-19.8,S,[(25,36)])*(1-.2*kd); x=B['run']; P['run']=fit(x*.7+delay(x,d3,.4,5,1500,9000)*.6+conv(x,H)*.5,-29,S,W)
x=B['till']; P['till']=fit(x+conv(x,H)*.35,-29,S,[(1,1),(9,9),(17,17)]); x=B['chirp']; P['chirp']=fit(x+delay(x,d3,.4,4,800,6000)*.5+conv(x,H)*.3,-33,S,[(1,24)]); f=B['fx']; P['fx']=f*db(-11)+conv(f,H)*db(-22)
P={k:(shelf(v,3000,4) if k in('sing','pluck','pad','warm','bell') else v) for k,v in P.items()}
if __name__=='__main__': finish(S,P,OUT,-16)
