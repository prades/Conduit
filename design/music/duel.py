# THE BIG ROBOTS' BATTLE, written anew. The owner, 2026-12-29, of boss.py's sixth draft: "Not the right vibe, I think it could work but you'll need to really cook, and remove my lead"; before it: "the piano solos [...] are
# epic" (The Duelists of the Roses: that way of playing, no tune of theirs).     python duel.py out.wav      159 a minute, 68 bars, 102.6 s, goes round; layers as boss.py's
# THE OPENING (the owner, the same day, of the fight as the game plays it: "It starts fluttering in with that lead too fast [...] I like that that high hat ticks have that tick for a few seconds"): four bars of the hat's
# ticks alone, bars -3 to 0; then the piano, three notes a bar, six, and the whole figure only from bar 5.
# THE GLITCH AND THE AIR (the owner, the same day: "thought we had more of that glitchy drum and bass, like high speed, like atmospheric effect in the song, but it doesn't sound like there's much of that anymore"): a break of
# our own, cut in sixteenths and put back in another order (CUT), turned round, stuttered, pitched; grains, wind and pianos played backwards behind it; the whole band caught in a loop for a moment, or stopped like a tape.
# THE OWNER'S: the drums' pattern and the A minor, C, F it stands on. THE AGENT'S: everything else. Straight, not swung. The plan: a toccata figure whose top notes fall 3 3 2 (1-8, and home again 57-64); THEME A, proud, in
# A minor closing on E major (9-16, with strings 17-24, whole 49-56); THEME B, hopeful, in C (25-32); a cadenza of sweeps round the fifths, the drums at half (33-40); the solo, the same round at full speed (41-48).
from plucks import *
OUT=sys.argv[1]; TICK=4; S=Song(159,64+TICK,0); i=lambda b,s=0:S.i(b+TICK,s); fit0=fit; fit=lambda x,t,s,w:fit0(x,t,s,[(a+TICK,b+TICK) for a,b in w]); put=S.put; BAR=S.bar; st=S.st
Q={'Am':(33,[9,0,4],11),'C':(36,[0,4,7],2),'F':(29,[5,9,0],7),'E':(28,[4,8,11],2),'Dm':(38,[2,5,9],4),'G':(31,[7,11,2],9),'Em':(28,[4,7,11],6),'B0':(35,[11,2,5],9)}      # bass, the chord, a colour note for the pad
PLAN='Am C F E Am C F E | Am C F E Am C Dm E | Am C F E Am C F G | F G Em Am F G C E | Am Dm G C F B0 E E | Am Dm G C F Dm E E | Am C F E Am C Dm E | Am C F E Am C F E'.replace('|',' ').split(); ch=lambda b:PLAN[(b-1)%64]
sec=lambda b:(b-1)//8; RIFF,A1,A2,BB,CAD,SOLO,A3,END=range(8)
def tones(c,lo,hi,extra=False): p=Q[c][1]+([Q[c][2]] if extra else []); return [k for k in range(lo,hi+1) if k%12 in p]
def ev(t): return [(float(e[0]),note(e[1]),float(e[2]) if len(e)>2 else 1.0) for e in(x.split() for x in t.split(','))]
# ── what the piano's right hand plays ──
TOP={'Am':'A5 B5 C6 B5 A5 E5','C':'G5 C6 D6 E6 D6 C6','F':'A5 C6 D6 C6 A5 F5','E':'G#5 B5 D6 B5 G#5 E5'}; FIL={'Am':('A4','C5'),'C':('G4','C5'),'F':('A4','C5'),'E':('G#4','B4')}; ACC=(0,3,6,8,11,14)
TA=['0 E5 3,3 A5 3,6 B5 2,8 C6 6,14 B5 2','0 G5 6,6 E5 2,8 G5 3,11 A5 3,14 G5 2','0 F5 3,3 A5 3,6 C6 2,8 A5 6,14 F5 2','0 G#5 6,6 E5 2,8 B5 8','0 E5 3,3 A5 3,6 B5 2,8 C6 3,11 D6 3,14 E6 2','0 D6 3,3 C6 3,6 G5 2,8 E6 6,14 D6 2','0 D6 3,3 A5 3,6 F5 2,8 D6 3,11 C6 3,14 A5 2','0 B5 6,6 G#5 2,8 E5 2,10 G#5 2,12 B5 2,14 D6 2']
TB=['0 A5 8,8 C6 4,12 A5 4','0 B5 6,6 A5 2,8 G5 4,12 D5 4','0 G5 8,8 B5 4,12 G5 4','0 A5 6,6 G5 2,8 E5 6,14 G5 2','0 A5 4,4 C6 4,8 F6 6,14 E6 2','0 D6 6,6 B5 2,8 G5 4,12 B5 4','0 C6 6,6 D6 2,8 E6 6,14 D6 2','0 B5 8,8 G#5 2,10 B5 2,12 D6 2,14 E6 2']
def run(t): return [(float(k),note(p),1.0) for k,p in enumerate(t.split())]
SO=[run('A5 E5 C5 E5 A5 B5 C6 A5 E6 C6 A5 C6 E6 D6 C6 B5'),run('A5 F5 D5 F5 A5 B5 C6 A5 D6 A5 F5 A5 D6 C6 B5 A5'),run('G5 D5 B4 D5 G5 A5 B5 G5 D6 B5 G5 B5 D6 C6 B5 A5'),run('G5 E5 C5 E5 G5 A5 B5 C6 E6 C6 G5 C6 E6 D6 C6 B5'),
 ev('0 C6 3,3 A5 3,6 F5 2,8 A5,9 B5,10 C6,11 D6,12 C6,13 B5,14 A5,15 G5'),ev('0 D6 3,3 A5 3,6 F5 2,8 F5,9 G5,10 A5,11 B5,12 C6,13 B5,14 A5,15 F5'),ev('0 B5 3,3 G#5 3,6 E5 2,8 G#5,9 B5,10 D6,11 F6,12 E6,13 D6,14 B5,15 G#5'),ev('0 E5,1 F5,2 G#5,3 A5,4 B5,5 C6,6 D6,7 E6,8 F6 2,10 E6 2,12 D6 2,14 B5 2')]
SW=['A5 4 C6','F5 4 D6','G5 4 B5','G5 4 E6','A5 4 C6','F5 4 D6','E5 4 B5']      # the cadenza: the note a sweep climbs to, and the one it is answered by
def P(bus,b,s,m,l,v,br=1.0,ring=.28,late=.004): put(bus,i(b,s)+int(rg.uniform(0,late)*SR),piano(m,l*st,v*rg.uniform(.95,1.04),min(1.15,br),ring),1)
def tune(b,e,oct=True,v=1.0,br=1.05,chord=False):
    for s,m,l in e:
        r=l<2; w=v*(.74+.13*(s%4==0)+.010*(m-76) if r else 1.0 if l>=3 else .86); P('tune',b,s,m,l*(1.7 if r else 1.08),w,br,.10 if r else .22)
        if oct and not r: P('tune',b,s,m-12,l*1.05,w*.72,br,.2)
        if chord and l>=3: [P('tune2',b,s,k,l,.55*v,br*.9) for k in tones(ch(b),m-9,m-3)[-2:]]
for b in range(1,65):
    c=ch(b); k8=(b-1)%8; q=sec(b); t=np.arange(16)
    if q in(RIFF,END):
        tp=TOP[c].split(); tp=['C6','D6','E6','F6','E6','C6'] if k8==6 else tp; lv=(.42,.48,.54,.60,.66,.76,.86,.96)[k8] if q==RIFF else 1.0-.05*max(0,k8-3)
        now=(0,6,11) if b<=2 else ACC
        for s in range(16):
            if b<=4 and s not in now: continue
            if s in ACC: j=ACC.index(s); P('tune',b,s,note(tp[j]),5 if b<=2 else 3 if b<=4 else 2.2,(1.0 if s in(0,8) else .9)*lv,.7+.35*lv,.14); q==END and k8<4 and P('tune',b,s,note(tp[j])-12,1.6,.5*lv,.9,.12)
            else: P('tune',b,s,note(FIL[c][s%2]),1.2,.50*lv,.8,.08)
    elif q==A1: tune(b,ev(TA[k8]),chord=True)
    elif q in(A2,A3): e=TA[k8]; e='0 A5 3,3 C6 3,6 A5 2,8 F6 3,11 E6 3,14 C6 2' if q==A2 and k8==6 else '0 D6 3,3 B5 3,6 G5 2,8 G5 2,10 A5 2,12 B5 2,14 G5 2' if q==A2 and k8==7 else e; tune(b,ev(e),v=1.0,br=1.1,chord=True)
    elif q==BB: tune(b,ev(TB[k8]),v=.95,br=.95,chord=True)
    elif q==SOLO: tune(b,SO[k8],br=1.1)
    elif q==CAD:
        if k8<7:
            up=tones(c,Q[c][0]+12,Q[c][0]+52)[:9]; a,_,z=SW[k8].split(); a=note(a); z=note(z); line=[Q[c][0]+12]+[x for x in tones(c,Q[c][0]+13,a-1)]; line=line[:1]+line[-7:]        # eight notes up into the first note, and six down from it, up to the second
            for s,m in enumerate(line): P('left' if m<57 else 'tune',b,s,m,3.2,.5+.045*s,.85,.35)
            P('tune',b,8,a,5,1.0,1.0,.5); P('tune',b,8,a+12 if a<76 else a-12,5,.6,1.0,.5)
            dn=[x for x in tones(c,a-14,z-1) if x<z][-3:]; [P('tune',b,9.5+.75*j,m,2,.55+.05*j,.9,.2) for j,m in enumerate(dn)]; P('tune',b,12,z,4,.95,1.05,.4); P('tune',b,12,z-12,4,.6,1.0,.4)
            if k8==6: pass
        else:                 # the last bar: E's own scale from the bottom to the top
            sc=[x for x in range(52,90) if x%12 in(4,5,8,9,11,0,2)]
            for j,m in enumerate(sc[-21:]): P('tune',b,j*14/21,m,1.6,.55+.022*j,.9+.01*j,.10)
    # the left hand: broken chords under the themes, a gallop under the solo and the figure
    lo=Q[c][0]+12; lo=lo+12 if lo<40 else lo
    if q in(A1,A2,A3): [P('left',b,s,m,2.4,v,.9,.2) for s,o,v in((0,0,1),(3,7,.7),(6,12,.75),(8,0,.95),(11,7,.7),(14,12,.75)) for m in((lo+o,) if o else (lo,lo+12))] if c!='B0' else 0
    if q in(BB,A3):
        T=tones(c,57,74); T=T[:5]; [P('inner',b,s,T[(0,1,2,3,4,3,2,1)[s%8]%len(T)],1.6,.62+.12*(s%4==0),.75,.16) for s in range(16)]
    if q==BB: [P('left',b,s,m,7,.9,.8,.4) for s,m in((0,lo),(0,lo+7),(8,lo+12),(8,lo+7))]
    if q==SOLO: [P('left',b,s,m,1.8,.95 if s%8==0 else .7,.9,.14) for s in range(0,16,2) for m in((lo,) if s%4==0 else tones(c,lo+3,lo+16)[:2])]
    if q in(RIFF,END): [P('left',b,s,m,l,(.55+.05*k8 if q==RIFF else .95),.85,.3) for s,l in(((0,15),) if b<=2 else ((0,8),(8,8)) if b<=4 else ((0,6),(6,2),(8,6),(14,2))) for m in(lo,lo-12 if lo-12>=33 else lo+7)]
# ── drums: the owner's pattern, on the bigger kit ──
KK=[kick(.17,52,1.1,2.6),kick(.14,54,.9,2.2)]; SN=snare(.9); CL=[hat(False,x) for x in(.96,1.03,1.1,1.16)]; OP=hat(True,1.05)
def crack(v): n=int(.3*SR); t=np.arange(n)/SR; x=np.sin(2*np.pi*np.cumsum(219+160*np.exp(-t/.009))/SR)*np.exp(-t/.07)+.55*bw(rg.standard_normal(n),1800,9500)*np.exp(-t/.075)+.4*bw(rg.standard_normal(n),350,900)*np.exp(-t/.03); return np.tanh(x*1.9)*v
def ride(v): n=int(.5*SR); t=np.arange(n)/SR; m=sum(np.sin(2*np.pi*f*t+k) for k,f in enumerate((3120,4310,5270,6890,8130)))/5; return (bw(m+rg.standard_normal(n)*.35,4200)*np.exp(-t/.16)+.4*np.sin(2*np.pi*3400*t)*np.exp(-t/.02))*v
TM={m:tom(m,.34) for m in(38,41,45,50)}
def K(b,s,v=1.0): put('kick',i(b,s),KK[0 if v>.85 else 1],v); S.K.append((i(b,s),v))
def SNR(b,s,v): put('snare',i(b,s),crack(1),.95*v); put('snare',i(b,s),SN,.42*v,-.06); put('clap',i(b,s),snap(1),.8*v,.12)
for b in range(1,65):
    q=sec(b); k8=(b-1)%8; f8=k8==7
    if b<=4: pass
    elif q==RIFF:
        K(b,0,.7); b>6 and K(b,10,.55)
        if b==8: [put('snare',i(b,s),crack(.12+.045*s),1,(-.15,.15)[int(s)%2]) for s in range(0,14)]; [put('tom',i(b,s),TM[m],v,p) for s,m,v,p in((8,50,.6,-.4),(10,45,.7,0),(12,41,.9,.3))]
    elif q==CAD:
        if k8<6: K(b,0,.9); SNR(b,8,.75); k8%2 and K(b,14,.55); [put('tom',i(b,s),TM[m],.55,p) for s,m,p in((11,45,-.3),(13,41,.3))] if k8%2 else 0
        elif k8==6: [K(b,s,.6+.02*s) for s in(0,4,8,12)]; [put('snare',i(b,s),crack(.12+.02*s),1,(-.15,.15)[s//2%2]) for s in range(0,16,2)]
        else: [K(b,s,.75) for s in range(0,14,2)]; [put('snare',i(b,s),crack(.3+.03*s),1,(-.15,.15)[s%2]) for s in range(14)]
    else:
        [K(b,s,v) for s,v in((0,1),(10,.95),(14,.8)) if not(f8 and s==14)]; q in(SOLO,A3) and k8%2 and K(b,6,.7); SNR(b,4,1); SNR(b,12,1)
        for s,v in((7,.20),(9,.26),(15,.16)) if b%2 else ((2,.12),(7,.24),(9,.2),(11,.13)): put('snare',i(b,s),crack(v*rg.uniform(.85,1.1)),1,.1)
        if f8: [put('snare',i(b,s),crack(v),1,p) for s,v,p in((10,.45,-.2),(13,.55,.2),(14,.7,-.1),(15,.85,.1))]; [put('tom',i(b,s),TM[m],.8,p) for s,m,p in((10,50,-.4),(11,50,-.4),(13,45,0),(14,41,.3),(15,38,.4))]
    w={RIFF:1.25,CAD:.35,BB:.8}.get(q,1.0)
    if b!=40:
        for s in range(16):
            if s%2==0: put('hat',i(b,s),CL[rg.integers(4)],(1,.72)[s%4//2]*w*rg.uniform(.85,1.08)*.8,.22)
            put('hat',i(b,s),shake((.20,.12,.30,.14)[s%4]*w,.02),1,-.42)
        if q in(A2,BB,SOLO,A3,END): [put('ride',i(b,s),ride(.34 if s%4 else .5),1,.35) for s in range(0,16,2)]
for b in range(1-TICK,1):      # the ticks: the hat's eighths, a hair louder each bar, an open one at the end of every second; the sixteenths beside it only from the third
    for s in range(16):
        if s%2==0: put('hat',i(b,s),CL[rg.integers(4)],(1,.62,.82,.62)[s%8//2]*(.80+.05*(b+3))*rg.uniform(.9,1.05)*1.45,.22)
        if b>=-1: put('hat',i(b,s),shake((.26,.15,.38,.18)[s%4],.02),1,-.42)
    if b%2==0: put('hat',i(b,14),OP,.30,.12)
# ── the break: two bars of a small, hard kit in a room, worn a little, then cut ──
d16=int(st*SR); BRK=np.zeros((2,32*d16+SR)); k_=kick(.085,64,1.2,2.8)
def hit_(s,x,g,p=0): j=int(s*st*SR); y=pan(x,p)*g; m=min(y.shape[1],BRK.shape[1]-j); BRK[:,j:j+m]+=y[:,:m]
def tight(v): n=int(.22*SR); t=np.arange(n)/SR; x=np.sin(2*np.pi*np.cumsum(262+210*np.exp(-t/.007))/SR)*np.exp(-t/.042)+.75*bw(rg.standard_normal(n),1500,10500)*np.exp(-t/.052)+.35*bw(rg.standard_normal(n),500,1300)*np.exp(-t/.02); return np.tanh(x*2.2)*v
for o,KS,SS in((0,(0,2,10,11),((4,1),(7,.34),(9,.42),(12,1),(15,.36))),(16,(0,2,10),((4,1),(7,.36),(9,.40),(14,1),(15,.30)))):
    [hit_(o+a,k_,.85 if a in(0,10) else .6) for a in KS]; [hit_(o+a,tight(v),.9,.08) for a,v in SS]; [hit_(o+a,ride(.55 if a%4==0 else .34),.8,.25) for a in range(0,16,2)]; [hit_(o+a,CL[a%4],.30,-.2) for a in range(1,16,2)]
BRK=BRK+conv(BRK,reverb_ir(.32,300,9000,.003))[:,:BRK.shape[1]]*.30; w_=np.repeat(BRK[:,::2],2,1)[:,:BRK.shape[1]]; BRK=np.tanh((BRK*.55+np.round(w_*48)/48*.45)*2.0)       # (half of it at half the rate and few steps: the grit)
def cut(k,op):       # one slice, a sixteenth long: r backwards, s four quick repeats, t three, u and d another pitch
    x=BRK[:,k*d16:(k+1)*d16+int(.004*SR)].copy()
    if 'u' in op or 'd' in op: q=2**((5 if 'u' in op else -5)/12); g=np.arange(d16)*q; x=np.stack([np.interp(g,np.arange(d16*2),BRK[c,k*d16:k*d16+d16*2]) for c in(0,1)])
    if 'r' in op: x=x[:,::-1].copy()
    if 's' in op or 't' in op: m=4 if 's' in op else 3; g=d16//m; y=x[:,:g]*np.minimum(1,(g-np.arange(g))/80); x=np.concatenate([y*(.62+.38*j/(m-1)) for j in range(m)],1)
    f=np.ones(x.shape[1]); f[:40]=np.linspace(0,1,40); f[-160:]=np.linspace(1,0,160); return x*f
CUT=['0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15','0 1 2 3 4 5 2 7 4 9 10 11 12 13 10 15','16 17 26 3 4 7 6 7 0 25 10 4 12 13 14 15s','0 1 2 4 4 5 10 7 4r 9 10 11 12 7 12u 15','0 1 2 3 4 4s 4t 4 10 11 4r 4r 4s 4s 4u 4s','0 0 2 3 4 5 6 4 0s 9 10 10 12 4r 30 12t','0 - 0 - 4 - 4s 4s 10 4 10 4d 4t 4t 4u 4s','16 17 18 3 20 23 25 7 10 4d 10 11 30 31 12r 4s']
ORD={RIFF:'00010124',A1:'01230214',A2:'12351726',BB:'01210135',CAD:'--------',SOLO:'53725176',A3:'13572356',END:'12351726'}
for b in range(1,65):
    o=ORD[sec(b)][(b-1)%8]
    if o=='-': continue
    for s,e in enumerate(CUT[int(o)].split()):
        if e=='-': continue
        k=int(e.rstrip('rstud')); put('brk',i(b,s),cut(k,e[len(str(k)):]),(0,0,.25,.4,.5,.6,.75,.9)[b-1] if sec(b)==RIFF else 1.0)
for b,s0,s1 in((-2,13,16),(0,8,16)):      # the ticks catch, once or twice, before the piano
    for j,s in enumerate(np.arange(s0,s1,.25 if b else .5 )): put('brk',i(b,0)+int(s*st*SR),CL[(j//2)%4][:int(.03*SR)],.16+.012*j,(-.6,.6)[j%2])
for b,s0,s1,k in((34,14,16,4),(36,12,16,12),(37,6,8,4),(38,10,16,20)):      # the cadenza: the break heard only in snatches, far off
    for j,s in enumerate(np.arange(s0,s1,.5)): put('dub',i(b,0)+int(s*st*SR),cut(k,'sut'[j%3]),.26+.03*j,1)
for b in range(4,65,4):
    if sec(b) not in(RIFF,CAD): put('dub',i(b,12),cut(12,''),.9)
# ── the air ──
Hl=reverb_ir(5.5,350,7000,.05)
def grain(m,sec_,v): n=int(sec_*SR); t=np.arange(n)/SR; f=float(hz(m)); return (np.sin(2*np.pi*f*t)+.5*np.sin(4.01*np.pi*f*t)+.25*saw(np.full(n,f),rg.random()))*np.hanning(n)*v
for b in range(1,65):
    h=tones(ch(b),67,91,True); q=sec(b); N_={CAD:34,RIFF:16+2*((b-1)%8),BB:26}.get(q,20)
    for j in range(N_): s=rg.uniform(0,16); m=int(rg.choice(h)); g=rg.uniform(.05,.24); [put('atm',i(b,0)+int((s+z*.5)*st*SR),grain(m+(12 if z==2 else 0),g,rg.uniform(.3,1)*(.8**z)),1,rg.uniform(-1,1)) for z in range(int(rg.choice([1,1,1,3,4])))]
n=S.N; w=rg.standard_normal((2,n)); t=np.arange(n)/SR/BAR; put('wind',0,np.stack([filt(w[c],1500+800*np.sin(2*np.pi*t/8+c*1.3)+450*np.sin(2*np.pi*t/3.0+c),2.2) for c in(0,1)])*(.55+.45*np.sin(2*np.pi*t/8-1.6)))
def back(b,v,bus='atm'):        # a piano chord played backwards, ending on the bar
    x=np.zeros((2,int(3.2*SR)))
    for k,m in enumerate(tones(ch(b),57,84)): y=piano(m,2.5,.8,.9,.6); m_=min(y.shape[1],x.shape[1]); x[:,:m_]+=y[:,:m_]
    x=x+conv(x,Hl)[:,:x.shape[1]]*1.2; x=x[:,::-1]*np.linspace(0,1,x.shape[1])**1.4; put(bus,i(b)-x.shape[1],x,v)
back(1,.16,'pad'); [back(b,.5) for b in(9,17,25,33,37,41,49,57)]
# ── low ──
for b in range(1,65):
    r=Q[ch(b)][0]; r=r-12 if r>36 else r; q=sec(b); k8=(b-1)%8
    if b<=4: put('sub',i(b),subb(r if r>=28 else r+12,15*st,.4),1); continue
    if q==CAD and k8<6: put('sub',i(b),subb(r if r>=28 else r+12,15*st,.8),1); put('reese',i(b),reese(r+12 if r>=28 else r+24,15.4*st,.5,110,380+60*k8,1/(2*BAR)),1); continue
    if b in(39,40) or b==8: [put('sub',i(b,s),subb(28,1.7*st,.6),1) for s in range(0,16,2) if not(b in(8,40) and s>=14)]; continue
    for s,l,o,v in ((0,5.4,0,1),(6,1.6,12,.7),(8,1.6,0,.8),(10,3.6,0,1),(14,1.8,7,.8)) if b%2 else ((0,3.4,0,1),(4,1.6,12,.6),(6,3.4,0,.85),(10,2.6,0,1),(13,.9,12,.6),(14,1.8,7,.8)):
        r_=r if r>=28 else r+12; m=r_+o; put('sub',i(b,s),subb(m if m<41 else m-12,l*st,v*(.8 if q==RIFF else 1)),1); put('reese',i(b,s),reese(m+12,l*st,v*(.5 if q==RIFF else 1),150,{RIFF:600,BB:900,SOLO:1300,A3:1500}.get(q,1150),1/(l*st*(1 if l<3 else .66))),1)
n=int(4*BAR*SR); t=np.arange(n)/SR; x=sum(supersaw(np.full(n,float(hz(p))),.14,7,1.0) for p in(45,52,57)); put('pad',i(-1),filt(x,220+520*(t/t[-1])**1.5,.8)*(t/t[-1])**1.6*np.minimum(1,(t[-1]-t)/.4),.8)      # (a low chord, coming from far off under the last ticks and the first notes)
# ── strings: a wide bed; short bows that drive; a counter-tune; and the choir ──
for b in range(1,65):
    c=ch(b); q=sec(b); k8=(b-1)%8; n=int((16*st+.9)*SR); t=np.arange(n)/SR; x=np.zeros((2,n)); o={RIFF:700+230*k8,A1:2800,A2:3200,BB:3600,CAD:900+260*k8,SOLO:3300,A3:4300,END:3600-330*k8}[q]
    for p in tones(c,55,71,True)+([k+12 for k in tones(c,60,71)] if q not in(RIFF,A1) else []): x+=supersaw(np.full(n,float(hz(p))),.16,7,1.0)*(1 if p<72 else .45)
    L=13.6 if b==40 else 16; put('pad',i(b),filt(x,o*.62*(1+.15*np.sin(2*np.pi*.17*(t+b*BAR))),.75)*adsr(n,.09,1,1,.22 if L==16 else .03,L*st),1)
    if q in(A1,A2,SOLO,A3,END) or q==RIFF and b>4 or b in(39,40):      # short bows, eighths, the accents 3 3 2
        v={RIFF:.45+.1*(k8-4),A1:.8,CAD:.7}.get(q,1.0)
        for s in range(0,14 if b==40 else 16):
            if s%2 and s not in ACC: continue
            ac=1.0 if s in ACC else .5; n2=int(.32*SR); u=np.arange(n2)/SR; y=sum(supersaw(np.full(n2,float(hz(p))),.12,5,1.0) for p in tones(c,52,66)[:3]); put('bows',i(b,s),(filt(y,900+3800*ac*np.exp(-u/.07),.8)+.05*bw(rg.standard_normal((2,n2)),2500,8000))*np.minimum(1,u/.008)*np.exp(-u/.085),ac*v)
def strings(b0,e,g=1.0):
    for s,l,p in e:
        n=int((l*st+.5)*SR); t=np.arange(n)/SR; f=float(hz(note(p)))*(1+.0035*np.sin(2*np.pi*5.6*t+rg.uniform(0,6))*np.clip(t/.3,0,1))
        for o_,v in((0,1),(12,.38),(-12,.45)): put('str',i(b0,s),filt(supersaw(f*2**(o_/12),.15,7,1.0),5600,.7)*adsr(n,.05,1,1,.12,l*st),v*g)
CA=[(0,16,'A4'),(16,14,'C5'),(30,2,'B4'),(32,16,'A4'),(48,16,'G#4'),(64,8,'A4'),(72,8,'B4'),(80,16,'C5')]; CB=[(0,16,'F5'),(16,16,'D5'),(32,16,'E5'),(48,16,'C5'),(64,16,'A5'),(80,16,'G5'),(96,16,'G5'),(112,16,'G#5')]
strings(17,CA+[(96,16,'F5'),(112,16,'D5')]); strings(25,CB,1.0); strings(33,[(0,32,'E4'),(32,32,'G4'),(64,16,'A4'),(80,16,'D5'),(96,30,'E5')],.7); strings(41,[(0,16,'E5'),(16,16,'F5'),(32,16,'D5'),(48,16,'E5'),(64,16,'C5'),(80,16,'D5'),(96,16,'E5'),(112,16,'G#5')],.65)
strings(49,CA+[(96,8,'F5'),(104,8,'A5'),(112,16,'G#5')],1.15); strings(57,[(0,16,'E5'),(16,16,'G5'),(32,16,'F5'),(48,16,'E5')],1.0); strings(61,[(0,16,'E5'),(16,16,'E5'),(32,16,'C5'),(48,15,'B4')],.6)
for b in range(1,65):
    q=sec(b)
    if q in(BB,CAD,A3,END) and b<=62: [put('choir',i(b),voice(p,(13.4 if b==40 else 15.2)*st,.8,'ao'[b%2] if q==CAD else 'a',.10,.18),1) for p in tones(ch(b),64,76)[:3]]
# a run of light over the hopeful part and the end: the modern gloss
for b in range(5,65):
    q=sec(b)
    if q==CAD: continue
    lv_=.35+.12*(b-5) if b<=8 else .8 if q in(A1,SOLO) else 1
    h=tones(ch(b),64,80,True)
    for s in range(16):
        n=int(.3*SR); t=np.arange(n)/SR; f=np.full(n,float(hz(h[(0,2,4,1,3,5,2,4)[s%8]%len(h)]))); ac=(1 if s in ACC else .45)*rg.uniform(.9,1.06); x=saw(f*1.004,rg.random())+saw(f*.996,rg.random()); x=two(x,300+f[0]*.5+4600*ac*np.exp(-t/.05),1.3)*np.exp(-t/.075); x[-300:]*=np.linspace(1,0,300); put('arp',i(b,s),x*ac*lv_,1,(-.75,.75)[s%2])
# ── into each part ──
for b,sc,v in((5,1.4,.15),(9,2.8,.5),(17,1.4,.25),(25,1.4,.3),(41,4.2,.6),(49,1.4,.4)): r=riser(sc); put('fx',i(b)-r.shape[1],r,v*.32)
c_=crash(1.5)[:,::-1]
for b,v in((9,.5),(25,.4),(33,.5),(41,.7),(49,.5)): put('fx',i(b)-c_.shape[1],c_*np.linspace(0,1,c_.shape[1])**2,v*.6)
for b,v in((9,.6),(17,.45),(25,.5),(33,.45),(41,.6),(45,.25),(49,.65),(57,.45)): put('fx',i(b),crash(2.6),v)
for b,v in((9,.9),(33,.8),(41,1),(49,.7)): put('fx',i(b),boom(2.4),v*.8)
# ── the mix ──
B=S.B; Hl=reverb_ir(5.5,350,7000,.05); H=reverb_ir(2.6,280,8200,.028); Rm=reverb_ir(.45,250,9000,.006); kd=S.duck(.085); W=[(9,32),(41,56)]; M={}; mono=lambda x:fit(x,0,S,W)
hole=np.ones(S.N)
for b in(8,40): hole[i(b,14):i(b+1)-int(.010*SR)]=.06
hole=smooth(hole,co(4),co(4))
M['kick']=fit(shelf(peak(bw(B['kick'],30),95,2,.9),3500,3),-17.3,S,W); x=B['snare']; M['snare']=fit(shelf(x,5000,2)+conv(x,Rm)*.22+conv(x,H)*.06,-20,S,W); x=B['clap']; M['clap']=fit(x+conv(x,Rm)*.4,-27.5,S,W); M['hat']=fit(bw(B['hat'],3800),-25.5,S,W); M['ride']=fit(bw(B['ride'],3500),-30,S,W); x=B['tom']; M['tom']=fit(x+conv(x,H)*.2,-26,S,W)
x=bw(B['brk'],120); x=x*db(-14-lufs(x[:,i(9):i(33)])); x=comp(x,-16,3,3,70); hp=S.curve([(0,2600),(5,2200),(9.6,900),(12.4,300),(12.9,130),(80,130)],25); lo_=np.stack([filt(c,hp,.7,2) if False else c-filt(c,hp,.7) for c in x]); M['brk']=fit(shelf(peak(lo_,240,2,.8),6000,2.5),-16.9,S,W)*(1-.25*kd)
x=bw(B['dub'],350,6500); M['dub']=fit(x*.4+pingpong(x,st*3,.62,9)+conv(x,Hl)*.5,-27,S,W); x=bw(B['atm'],380); M['atm']=fit(x*.5+pingpong(x,st*3,.5,6)*.6+conv(x,Hl)*.9,-22.6,S,W)*(1-.45*kd); M['wind']=fit(bw(B['wind'],300),-33,S,W)*(1-.4*kd)
M['sub']=fit(bw(B['sub'],26,150),-19.3,S,W)*(1-.75*kd); x=bw(B['reese'],105); M['reese']=fit(peak(x,900,3,.7)+conv(bw(x,500),Rm)*.12,-20.6,S,W)*(1-.6*kd)
x=bw(B['pad'],210); M['pad']=fit(shelf(x,2500,2)+conv(x,H)*.25,-24,S,W)*(1-.5*kd); x=bw(B['bows'],180); M['bows']=fit(x+conv(x,Rm)*.3+conv(x,H)*.22,-24.8,S,W)*(1-.3*kd)
x=bw(B['choir'],240); M['choir']=fit(wide(x,11)+conv(x,H)*.7,-24.5,S,[(25,32),(49,56)])*(1-.3*kd); x=bw(B['str'],260); M['str']=fit(x+conv(x,H)*.45,-23.5,S,W)*(1-.25*kd); x=bw(B['arp'],320); M['arp']=fit(x+pingpong(x,st*3,.45,6)*.5+conv(x,H)*.2,-25.5,S,[(25,32),(49,56)])*(1-.35*kd)
M['tune']=fit(grand(B['tune'],st,H,.12,.26),-16.6,S,W)*(1-.14*kd); M['tune2']=fit(grand(B['tune2'],st,H,.0,.3),-23,S,W)*(1-.2*kd); M['left']=fit(grand(B['left'],st,H,.0,.2),-21.5,S,W)*(1-.25*kd); M['inner']=fit(grand(B['inner'],st,H,.1,.25),-25.5,S,[(25,32),(49,56)])*(1-.2*kd); f=B['fx']; M['fx']=f*db(-10)+conv(f,H)*db(-20)
mid=1-np.clip(smooth(np.sqrt((M['tune']**2).mean(0)),co(6),co(180))/.12,0,1)*.36
for k in('pad','str','choir','arp','bows','reese'): b_=bw(M[k],500,4500,1); M[k]=M[k]-b_*(1-mid)
M={k:v*(hole if k!='fx' else 1) for k,v in M.items()}
def caught(x,b,s0,s1,div):       # the last sixteenth (or part of one) of everything, over and over
    a=i(b,s0); z=i(b,s1); g=int(st*div*SR); f=np.ones(g); f[:60]=np.linspace(0,1,60); f[-90:]=np.linspace(1,0,90); y=x[:,a:a+g]*f; r=int(np.ceil((z-a)/g)); x[:,a:z]=np.concatenate([y*(1-.25*j/r) for j in range(r)],1)[:,:z-a]
def tape(x,b,s0,s1):              # a tape stopped by hand
    a=i(b,s0); z=i(b,s1); u=np.arange(z-a)/(z-a); p=a+(z-a)*(u-u*u/2); x[:,a:z]=np.stack([np.interp(p,np.arange(a,z),c[a:z]) for c in x])*(1-u**5)
for k in M:
    if k in('fx','atm','wind','dub'): continue
    M[k]=M[k].copy(); caught(M[k],16,14,16,.5); caught(M[k],24,12,14,1); caught(M[k],24,14,16,.5); tape(M[k],32,11,16); caught(M[k],44,14,16,.5); caught(M[k],48,12,14,1); caught(M[k],48,14,15,.5); caught(M[k],48,15,16,.25); caught(M[k],56,14,16,.5)
G=dict(mu=('sub','reese','pad','bows','choir','wind'),dr=('kick','snare','clap','hat','ride','tom','fx','brk','dub'),sy=('arp','str'),so=('tune','tune2','left','inner','atm'))
if __name__=='__main__':        # (nothing rings past the end into the ticks: a fight begins on them, and must not begin on the last one's echo)
    e=np.ones(S.L); k=int(.45*SR); e[-k:]=np.linspace(1,0,k)**.7; M={n:v[:,:S.L]*(1 if n in('hat','brk') else e) for n,v in M.items()}; S.wrap=lambda x:x; finish(S,M,OUT,-13)
