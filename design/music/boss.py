# THE BIG ROBOTS' BATTLE, from the owner's "Yo" (GarageBand, 159 beats a minute). The owner, 2026-12-29: it "becomes next level robot encounters, the ones above carriers, make the plucks sound quality like a Studio
# quality with a more contemporary richer feel".     python boss.py out.wav      64 bars, 96.6 s, goes round; its four layers (as the battle track's) are in out_parts.npz: mu, dr, sy, so
# THEIRS, read off the recording: A minor 9, C with a ninth, F with a ninth twice; chords on every beat; kick 1, 11, 15, snare 5 and 13, hats on every eighth; and the whole plucked tune, bars 13 to 63, note for note, in
# their order (their hand's small delays set on the grid). THE AGENT'S: every sound, the bass's line (G under the last half of every other fourth bar), the break in the middle, the strings, the choir, the fills.
from plucks import *
OUT=sys.argv[1]; S=Song(159,64,0); SWG=.34
def i(b,s=0): q,r=divmod(s,4); return S.i(b,q*4+r+SWG*(r/2 if r<2 else (4-r)/2))       # THE SWING, the whole band's: each off-beat eighth late, 58 to 42; the sixteenths beside it move half as far
put=S.put; BAR=S.bar; st=S.st
def lead(m,l,v,br): return piano(m,l*(1.05 if l<=2 else 1.2),v,min(1.15,.5+.5*br),.13 if l<=2 else .30)       # (a passing note is let go at once, a long one rings)
def chain(x): return grand(x,st,H)
TUNE={13:'4 C4 6',14:'0 B3 6',15:'0 G4 4,5 A3 6',16:'11 C4 5',17:'4 C5 3,8 C5 3,12 C5 3',18:'0 C5 3,4 C5 3,8 C5 4,12 G4 2,14 A4 5',20:'0 C4 5,8 D4 6',21:'4 C5 3,8 C5 3,12 C5 3',22:'0 C5 3,4 C5 3,8 C5 4,12 B4 2,14 A4 5',24:'0 C4 5,6 D4 5,12 E4 4',
 25:'12 C4 4',26:'0 D4 5,6 E4 6,12 D4 4',27:'0 C4 8',28:'0 A3 8',29:'4 C5 3,8 C5 4,12 C4 4',30:'0 G4 6,6 E4 5,12 D4 4',31:'0 C4 8',32:'4 A3 7,12 B3 4',33:'0 C4 7,12 C5 4',34:'0 C5 4,4 E4 7,12 D4 4',35:'0 G4 9',36:'12 B3 4',37:'4 A4 7,12 G4 5',38:'4 E4 7,12 F4 4',
 39:'4 E4 8',40:'11 C4 5',41:'4 C5 6,12 G4 4',42:'0 A4 6,6 G4 5,12 E4 4',43:'0 D4 5,6 E4 5,12 A4 7',44:'12 D4 4',45:'4 C5 7,12 G4 4',46:'0 A4 6,6 B4 6,13 G4 7',49:'0 C4 4,4 C5 3,8 C5 3,12 C5 3',50:'0 C5 3,4 C5 3,8 C5 4,12 B4 2,14 G4 5',51:'4 A4 8',52:'-.6 B3 .6,0 C4 8',
 53:'4 C5 3,8 C5 3,12 C5 3',54:'0 C5 3,4 C5 3,8 C5 4,12 B4 2,14 B4 5',55:'4 A4 8',56:'5 C4 8',57:'4 G4 7,12 C4 4',58:'0 D4 6,6 G4 8',59:'0 F4 6,6 E4 8',60:'12 C4 4',61:'4 G4 7,12 C4 4',62:'0 G4 6,6 F4 6,12 E4 10'}
TUNE={b:[(float(a),n,float(l)) for a,n,l in(e.split() for e in v.split(','))] for b,v in TUNE.items()}
# AS IT IS PLAYED NOW. The owner, 2026-12-29, of draft 3: "clean up the parts of my lead that were off key and fill it in a few more spots"; of draft 4: "Perfect. Now get rid of that repeating note in that melody"; of draft 5:
# "doesn't feel like it steps quite well enough, the melody. Make sure it follows proper like swing and contemporary style", "The hook the piano in general". So: no phrase begins on the first beat; it comes in off the beat, steps to
# its long note, and the next bar's note arrives an eighth early and is held over the line; the hook (17, 21, 49, 53) is one rhythm, each time to another height; theirs are the phrases' order, most of their turns and ends.
PLAYED=TUNE; FLOW={13:'2 B3 2,4 C4 6,12 D4 2,14 E4 6',14:'6 D4 4,10 C4 4,14 G3 6',15:'4 A3 6,12 C4 2,14 F4 6',16:'4 D4 2,6 C4 5,12 G4 4',
 17:'2 A4 2,4 B4 2,6 C5 6,12 B4 2,14 E5 6',18:'4 D5 2,6 C5 4,10 A4 2,12 G4 2,14 A4 6',19:'8 F4 2,10 G4 2,12 A4 2,14 C5 6',20:'4 A4 2,6 G4 6',21:'2 A4 2,4 B4 2,6 C5 6,12 D5 2,14 G5 6',22:'4 E5 2,6 D5 4,10 C5 2,12 B4 2,14 A4 6',23:'8 A4 2,10 C5 2,12 D5 2,14 C5 6',24:'4 A4 2,6 G4 4,10 F4 2,12 G4 2,14 E4 7',
 25:'10 A3 2,12 C4 2,14 D4 6',26:'6 E4 5,12 D4 2,14 C4 7',27:'8 F4 2,10 G4 2,12 A4 2,14 G4 4',28:'2 F4 5,8 C4 2,10 D4 2,12 F4 2,14 G4 3',29:'2 A4 2,4 C5 5,10 B4 2,12 A4 2,14 G4 6',30:'6 E4 4,10 D4 4,14 C4 8',31:'10 C4 2,12 D4 2,14 F4 6',32:'6 D4 6,14 C4 7',
 33:'6 C4 2,8 E4 2,10 G4 2,12 C5 7',34:'4 D5 2,6 C5 4,10 G4 2,12 E4 2,14 G4 8',35:'8 F4 2,10 A4 2,12 C5 5',36:'2 A4 2,4 G4 5,10 F4 2,12 G4 2,14 A4 7',37:'6 C5 2,8 A4 4,12 G4 2,14 E4 6',38:'4 D4 2,6 E4 4,10 G4 6',39:'2 F4 2,4 A4 6,10 G4 2,12 A4 4',40:'0 F4 3,3 G4 3,6 A4 3,9 C5 3,12 D5 2',
 41:'2 B4 2,4 C5 6,10 A4 2,12 G4 2,14 A4 7',42:'6 G4 4,10 E4 4,14 F4 6',43:'4 A4 2,6 C5 4,10 A4 2,12 G4 2,14 A4 7',44:'6 G4 2,8 F4 4,12 D4 2,14 E4 4',45:'2 B4 2,4 C5 6,10 B4 2,12 A4 2,14 G4 6',46:'4 A4 2,6 C5 4,10 D5 2,12 C5 2,14 A4 7',47:'8 F4 2,10 A4 2,12 C5 2,14 D5 7',48:'6 C5 2,8 A4 4,12 G4 5',
 49:'2 A4 2,4 C5 2,6 E5 6,12 D5 2,14 G5 6',50:'4 E5 2,6 D5 4,10 C5 2,12 B4 2,14 G4 4',51:'2 A4 6,8 C5 2,10 A4 2,12 G4 2,14 F4 6',52:'4 G4 2,6 A4 5,12 C5 2,14 D5 4',53:'2 D5 2,4 E5 2,6 G5 6,12 E5 2,14 D5 6',54:'4 E5 2,6 D5 2,8 C5 4,12 B4 2,14 A4 7',55:'6 G4 2,8 A4 4,12 C5 2,14 D5 6',56:'4 C5 2,6 A4 4,10 G4 2,12 F4 2,14 E4 6',
 57:'4 G4 7,12 C4 2,14 D4 6',58:'6 G4 7,14 A4 6',59:'4 G4 2,6 F4 5,12 G4 2,14 A4 6',60:'4 G4 2,6 F4 5,12 D4 2,14 C4 6',61:'4 G4 5,10 E4 2,12 C4 2,14 G4 6',62:'4 F4 2,6 E4 7,14 C4 16'}
# THE SOLO, bars 33 to 48 (the owner, 2026-12-29: "I like the music in [Duelists of the Roses], the piano solos [in] that are epic"): their way of playing only, no tune of theirs: a left hand that rolls, octaves, falling and
# climbing runs in sixteenths, and an E major at the end of each half, which wants to go home. It opens on the hook, and leans on the same C D E and C B A as the rest. (a number alone after a note: its length; 1 if none)
SOLO={33:'2 A4 2,4 B4 2,6 C5 6,12 B4 2,14 E5 8',34:'6 G5 2,8 E5,9 D5,10 C5,11 B4,12 G4 2,14 A4 7',35:'6 F4,7 A4,8 C5,9 F5,10 A5 4,14 G5 6',36:'4 F5 2,6 E5 2,8 C5 2,10 A4 2,12 C5 2,14 E5 6',
 37:'4 A5,5 G5,6 E5,7 C5,8 G5,9 E5,10 C5,11 A4,12 E5,13 C5,14 A4,15 E4',38:'0 G4,1 C5,2 D5,3 E5,4 C5,5 D5,6 E5,7 G5,8 D5,9 E5,10 G5,11 C6,12 B5 2,14 G5 4',39:'2 A5 2,4 G5,5 F5,6 E5,7 C5,8 F5,9 E5,10 C5,11 A4,12 C5,13 E5,14 F5,15 A5',40:'0 C6 3,3 A5 3,6 F5 2,8 E5,9 G#5,10 B5,11 D6,12 E6 2',
 41:'0 A5 3,3 G5 3,6 E5 2,8 C5,9 D5,10 E5,11 G5,12 A5 2,14 C6 6',42:'4 B5 2,6 G5 2,8 E5,9 G5,10 E5,11 D5,12 C5 2,14 A5 6',43:'4 G5 2,6 F5 2,8 C5,9 F5,10 A5,11 C6,12 A5,13 F5,14 C6 6',44:'4 A5 2,6 G5,7 F5,8 E5,9 D5,10 C5,11 A4,12 C5,13 E5,14 A5 6',
 45:'4 C6 2,6 B5 2,8 A5,9 E5,10 A5,11 B5,12 C6,13 B5,14 E6 6',46:'4 D6 2,6 C6 2,8 G5,9 E5,10 D5,11 C5,12 E5,13 G5,14 A5 6',47:'4 C6,5 A5,6 F5,7 C5,8 A5,9 F5,10 C5,11 A4,12 F5,13 C5,14 A4,15 F4',48:'0 A4,1 C5,2 F5,3 A5,4 C6 4,8 E5,9 G#5,10 B5,11 E6,12 D6 2,14 B5 2'}
FLOW.update(SOLO); LEFT=[None,'A2 E3 A3 C4 E4 C4 A3 E3','C3 G3 C4 E4 G4 E4 C4 G3','F2 C3 F3 A3 C4 A3 F3 C3','F2 C3 F3 A3 C4 A3 F3 C3']; LEFTE='E3 B3 E4 G#4'
TUNE={b:[(float(e[0]),e[1],float(e[2]) if len(e)>2 else 1.0) for e in(x.split() for x in v.split(','))] for b,v in FLOW.items()}
solo=lambda b:33<=b<=48; dom=lambda b,s:b in(40,48) and s>=8      # (dom: the half bar of E major)
CH=[None,('A1',['A3','C4','E4','G4','B4']),('C2',['G3','C4','D4','E4','G4']),('F1',['A3','C4','E4','F4','G4']),('F1',['A3','C4','F4','G4'])]; STAB=[None,['E3','A3','B3'],['G3','C4','D4'],['C4','F3','G3'],['C4','F3','G3']]; HI=[None,['E4','A4','B4','C5'],['G4','C5','D5','E5'],['F4','G4','C5','E5'],['F4','G4','A4','C5']]
q4=lambda b:(b-1)%4+1; turn=lambda b:b%8==0
P1,P2=(1,4),(5,12); intro=lambda b:b<=4; roll=lambda b:5<=b<=12; first=lambda b:13<=b<=16; dropA=lambda b:17<=b<=32; brk=lambda b:33<=b<=40; dropB=lambda b:41<=b<=60; tail=lambda b:b>=61
big=lambda b:dropA(b) or dropB(b) or tail(b)
# ── drums: theirs, played on a bigger kit, with the ghosts of a break under them ──
KK=[kick(.17,52,1.1,2.6),kick(.14,54,.9,2.2)]; SN=[snare(.75),snare(.9)]; CL=[hat(False,q) for q in(.96,1.03,1.1,1.16)]; OP=hat(True,1.05)
def crack(v): n=int(.3*SR); t=np.arange(n)/SR; x=np.sin(2*np.pi*np.cumsum(205+160*np.exp(-t/.009))/SR)*np.exp(-t/.07)+.55*bw(rg.standard_normal(n),1800,9500)*np.exp(-t/.075)+.4*bw(rg.standard_normal(n),350,900)*np.exp(-t/.03); return np.tanh(x*1.9)*v
def ride(v): n=int(.5*SR); t=np.arange(n)/SR; m=sum(np.sin(2*np.pi*f*t+k) for k,f in enumerate((3120,4310,5270,6890,8130)))/5; return (bw(m+rg.standard_normal(n)*.35,4200)*np.exp(-t/.16)+.4*np.sin(2*np.pi*3400*t)*np.exp(-t/.02))*v
def K(b,s,v=1.0): put('kick',i(b,s),KK[0 if v>.85 else 1],v); S.K.append((i(b,s),v))
for b in range(1,65):
    half=33<=b<=38; f8=turn(b) and not intro(b)
    if intro(b): K(b,0,.6); (b>1) and K(b,10,.45)
    elif half: K(b,0,.9); b%2==0 and K(b,10,.6)
    elif b in(39,40): [K(b,s,.55+.03*s/2+.1*(b-39)) for s in range(0,16,4 if b==39 else 2)]
    else: [K(b,s,v) for s,v in((0,1),(10,.95),(14,.8)) if not(f8 and s==14)]
    if not intro(b) and b not in(39,40):
        for s in((8,) if half else (4,12)): put('snare',i(b,s),crack(1),.95); put('snare',i(b,s),SN[1],.42,-.06); put('clap',i(b,s),snap(1),.8,.12)
        if not half:
            for s,v in((7,.20),(9,.26),(15,.16)) if b%2 else ((2,.12),(7,.24),(9,.2),(11,.13)): put('snare',i(b,s),crack(v*rg.uniform(.85,1.1)),1,.1)
        if f8 and not half: [put('snare',i(b,s),crack(v),1,p) for s,v,p in((10,.45,-.2),(13,.55,.2),(14,.7,-.1),(15,.85,.1))]
    if b in(39,40): [put('snare',i(b,s),crack(.14+.42*((b-39)*16+s)/32),1,(-.15,.15)[k%2]) for k,s in enumerate(np.arange(0,16,2 if b==39 else 1)) if not(b==40 and s>=14)]
    w=.35 if intro(b) else .4 if half else .75 if roll(b) or first(b) else 1.0 if big(b) else .6
    if b!=40:
        for s in range(16):
            if s%2==0: put('hat',i(b,s),CL[rg.integers(4)],(1,.72)[s%4//2]*w*rg.uniform(.85,1.08)*.8,.22)
            put('hat',i(b,s),shake((.20,.12,.30,.14)[s%4]*w,.02),1,-.42)
        if big(b) or roll(b) and b>8: [put('hat',i(b,s),OP,.30,.12) for s in(6,)]
        if dropB(b) or 25<=b<=32: [put('ride',i(b,s),ride(.34 if s%4 else .5),1,.35) for s in(range(0,16,2))]
# ── low: a clean floor, and a growl over it that turns with the bar ──
def root(b): return note(CH[q4(b)][0])
for b in range(1,65):
    r=root(b); up=q4(b)==4 and b%8==0 and not intro(b)
    if intro(b): put('sub',i(b),subb(r,15*st,.55),1); continue
    if 33<=b<=38: put('sub',i(b),subb(r,15*st,.75),1); b>34 and put('reese',i(b),reese(r+12,15.4*st,.5,110,420+60*(b-34),1/(2*BAR)),1); continue
    if b in(39,40): [put('sub',i(b,s),subb(r+(-1 if b==40 and s>=8 else 0),1.7*st,.6),1) for s in range(0,16,2) if not(b==40 and s>=14)]; continue
    pat=((0,5.4,0,1),(6,1.6,12,.7),(8,1.6,0,.8),(10,3.6,0,1),(14,1.8,7,.8)) if b%2 else ((0,3.4,0,1),(4,1.6,12,.6),(6,3.4,0,.85),(10,2.6,0,1),(13,.9,12,.6),(14,1.8,-2 if q4(b)==2 else 7,.8))
    for s,l,o,v in pat:
        m=r+o+((-1 if b==48 else 2) if up and s>=8 else 0); put('sub',i(b,s),subb(m if m<41 else m-12,l*st,v*(.85 if roll(b) else 1)),1)
        g=.5+.045*(b-5) if roll(b) else 1; put('reese',i(b,s),reese(m+12,l*st,v*g,150,(500+75*(b-5)) if roll(b) else 1500 if dropB(b) else 1100,1/(l*st*(1 if l<3 else .66))),1)
# ── chords: theirs on every beat, soft and round; and a wide bed that breathes with the kick ──
for b in range(1,65):
    ns=STAB[q4(b)]; o=interp=np.interp(b,[1,4,5,12,16,17,32,33,38,40,41,60,64],[500,1100,1000,2300,2600,3200,3600,900,1700,5200,4200,4600,900])
    for s in range(0,16,4):
        n=int(.6*SR); t=np.arange(n)/SR; ns=['E3','G#3','B3'] if dom(b,s) else STAB[q4(b)]; x=sum(supersaw(np.full(n,float(hz(note(p)))),.13,5,.9)+.5*np.sin(2*np.pi*hz(note(p))*t)[None] for p in ns); x=two(x,250+o*np.exp(-t/.10),1.0)*np.exp(-t/.17)*np.minimum(1,t/.003); put('stab',i(b,s),x,(1,.8,.9,.8)[s//4])
        if dropA(b) or dropB(b):
            for k in(3,6,11): 
                if s==0: put('stab',i(b,k),x,.42)
    for s0,ln,top in(((0,8,CH[q4(b)][1]),(8,8,['G#3','B3','D4','E4','G#4'])) if b in(40,48) else((0,16,CH[q4(b)][1]),)):
        n=int((ln*st+.9)*SR); x=np.zeros((2,n)); t=np.arange(n)/SR
        for p in top: x+=supersaw(np.full(n,float(hz(note(p)))),.16,7,1.0)
        if big(b) or brk(b): x+=sum(supersaw(np.full(n,float(hz(note(p)+12))),.20,5,1.0)*.45 for p in top[1:4])
        put('pad',i(b,s0),filt(x,o*.62*(1+.15*np.sin(2*np.pi*.17*(t+b*BAR))),.75)*adsr(n,.09,1,1,.22,ln*st),1)
# ── a choir in the middle and the last part, strings that climb over it ──
for b in list(range(33,41))+list(range(49,61)):
    for k,p in enumerate(HI[q4(b)][:3]): put('choir',i(b),voice(note(p)-(12 if brk(b) and k==0 else 0),(7.4 if b==40 else 15.2)*st,.8,'ao'[b%2] if brk(b) else 'a',.10,.18),1)
def strings(b0,ev,g=1.0,bus='str'):
    for s,l,p in ev:
        n=int((l*st+.5)*SR); t=np.arange(n)/SR; f=float(hz(note(p)))*(1+.0035*np.sin(2*np.pi*5.6*t+rg.uniform(0,6))*np.clip(t/.3,0,1))
        for o_,v in((0,1),(-12,.6)): put(bus,i(b0,s),filt(supersaw(f*2**(o_/12),.15,7,1.0),5200,.7)*adsr(n,.05,1,1,.12,l*st),v*g)
L1=[(0,24,'E5'),(24,8,'G5'),(32,16,'A5'),(48,8,'G5'),(56,8,'F5')]; L2=[(0,24,'A5'),(24,8,'B5'),(32,16,'C6'),(48,16,'A5')]; L3=[(0,12,'E5'),(12,12,'B5'),(24,8,'D6'),(32,24,'C6'),(56,8,'A5')]
strings(37,[(0,24,'E5'),(24,8,'G5'),(32,16,'A5'),(48,8,'A5'),(56,6,'G#5')],.6); strings(41,[(0,16,'A4'),(16,16,'G4'),(32,32,'A4')],.6); strings(45,[(0,16,'C5'),(16,16,'G4'),(32,24,'A4'),(56,8,'G#4')],.6); strings(49,L2); strings(53,L3); strings(57,L1)
# a quick run of light over the chords where the tune rests: the danger in it
for b in range(5,65):
    if first(b) or solo(b) or tail(b): continue
    a=.55 if 5<=b<=12 else .8; h=HI[q4(b)]; sq=(0,2,3,1,2,3,1,3)
    for s in range(16):
        n=int(.3*SR); t=np.arange(n)/SR; f=np.full(n,float(hz(note(h[sq[s%8]])+(12 if s%8 in(3,7) else 0)))); ac=(1 if s%16 in(0,3,6,10,13) else .45)*rg.uniform(.9,1.06); br=np.interp(b,[5,12,17,32,37,40,41,60],[.2,1,.5,.9,.3,1.3,.8,1.1])
        x=saw(f*1.004,rg.random())+saw(f*.996,rg.random()); x=two(x,300+f[0]*.5+4600*br*ac*np.exp(-t/.05),1.3)*np.exp(-t/.075); x[-300:]*=np.linspace(1,0,300); put('arp',i(b,s),x*ac*a,1,(-.75,.75)[s%2])
# ── THE TUNE, on the piano, as a player would: the held notes leaned on, the ones between them light, all a hair behind the beat; under a held note, two of the chord's own, rolled ──
for b,ev in TUNE.items():
    for j_,(s,p,l) in enumerate(ev):
        m=note(p); far=s+l>16 and s>=12; hold=l>=4; run=l<2; at=i(b,s)+int((rg.uniform(.001,.006) if run else rg.uniform(.004,.013))*SR); br=.62 if first(b) else .85 if brk(b) else 1.0 if dropA(b) else 1.12
        v=(.70+.10*(s%4==0)+.012*(m-76) if run else 1.0 if hold else .92 if solo(b) else .80 if s%4==0 else .72)*rg.uniform(.94,1.04); put('tune',at,lead(m,l*st*(1.6 if run else 1),v,br),1)
        if solo(b): (not run) and put('tune',at+int(.004*SR),lead(m-12,l*st,v*.62,br),1)               # (the solo in octaves, the runs alone)
        else: put('tune',at+int(.004*SR),lead(m+12,l*st,v*((.60 if dropB(b) else .50) if hold else .24),br),1)
        if hold and m>=note('E5') and not solo(b): put('tune',at-int(.052*SR),lead(m-2,.05,v*.36,br),1)                  # (the top notes are slid into)
        if hold:
            c_=[note(q)%12 for q in STAB[q4(b%64+1 if far else b)]]; k=m-3; got=0
            while got<2:
                if k%12 in c_: put('tune2',at+int((.014+.013*got)*SR),lead(k,l*st,v*(.5,.42)[got],br*.8),1); got+=1; k-=2
                k-=1
    if solo(b):                # the left hand
        for k,p in enumerate(LEFT[q4(b)].split()):
            if b in(40,48) and k>=4: p=LEFTE.split()[k-4]
            if b==40 and k==7: continue
            m=note(p); m+=12 if b>=41 and m<48 else 0; put('left',i(b,2*k)+int(.006*SR),piano(m,2.2*st,(.86 if k%4==0 else .66)*rg.uniform(.94,1.04),.8,.35),1)
# ── into each part ──
for b,sec,v in((5,1.4,.22),(13,1.5,.25),(17,2.8,.5),(41,5.6,.6),(49,1.4,.3)): r=riser(sec); put('fx',i(b)-r.shape[1],r,v*.32)
c=crash(1.5)[:,::-1]
for b,v in((17,.5),(33,.5),(41,.7),(49,.4),(1+64,.0)): put('fx',i(b)-c.shape[1],c*np.linspace(0,1,c.shape[1])**2,v*.6)
for b,v in((5,.25),(17,.55),(25,.3),(33,.4),(41,.6),(49,.5),(57,.3)): put('fx',i(b),crash(2.6),v)
for b,v in((17,.8),(33,.7),(41,1)): put('fx',i(b),boom(2.4),v*.8)
# ── the mix ──
B=S.B; H=reverb_ir(2.6,280,8200,.028); Rm=reverb_ir(.45,250,9000,.006); kd=S.duck(.085); W=[(17,32),(41,60)]; P={}
hole=np.ones(S.N); hole[i(40,14):i(41)-int(.010*SR)]=.05; hole=smooth(hole,co(4),co(4))
P['kick']=fit(shelf(peak(bw(B['kick'],30),95,2,.9),3500,3),-17.0,S,W); x=B['snare']; P['snare']=fit(shelf(x,5000,2)+conv(x,Rm)*.22+conv(x,H)*.06,-17.8,S,W); x=B['clap']; P['clap']=fit(x+conv(x,Rm)*.4,-25,S,W); P['hat']=fit(bw(B['hat'],3800),-24.5,S,W); P['ride']=fit(bw(B['ride'],3500),-30,S,[(41,60)])
P['sub']=fit(bw(B['sub'],26,150),-19,S,W)*(1-.75*kd); x=bw(B['reese'],105); P['reese']=fit(peak(x,900,3.5,.7)+conv(bw(x,500),Rm)*.12,-20.5,S,W)*(1-.6*kd)
x=bw(B['stab'],170); P['stab']=fit(chorus(x,7,1.2,.4,.25)+pingpong(x,st*3,.3,3)*.22+conv(x,H)*.14,-21.8,S,W)*(1-.4*kd); x=bw(B['pad'],210); P['pad']=fit(shelf(x,2500,2)+conv(x,H)*.25,-22.3,S,W)*(1-.55*kd)
x=bw(B['choir'],240); P['choir']=fit(wide(x,11)+conv(x,H)*.7,-24.5,S,[(49,60)])*(1-.3*kd); x=bw(B['str'],260); P['str']=fit(x+pingpong(x,st*3,.3,3)*.2+conv(x,H)*.45,-22.8,S,[(41,60)])*(1-.3*kd)
x=bw(B['arp'],320); P['arp']=fit(x+pingpong(x,st*3,.45,6)*.6+conv(x,H)*.2,-24.5,S,W)*(1-.35*kd)
P['tune']=fit(chain(B['tune']),-17.8,S,W)*(1-.16*kd); P['tune2']=fit(chain(B['tune2']),-24,S,W)*(1-.25*kd); P['left']=fit(chain(B['left']),-22.5,S,[(33,48)])*(1-.2*kd); f=B['fx']; P['fx']=f*db(-10)+conv(f,H)*db(-20)
mid=1-np.clip(smooth(np.sqrt((P['tune']**2).mean(0)),co(6),co(180))/.12,0,1)*.32       # (the chords and strings stand back a little where the tune is)
for k in('stab','pad','str','choir','arp'): b_=bw(P[k],500,4200,1); P[k]=P[k]-b_*(1-mid)
P={k:v*(hole if k!='fx' else 1) for k,v in P.items()}
G=dict(mu=('sub','reese','stab','pad','choir'),dr=('kick','snare','clap','hat','ride','fx'),sy=('arp','str'),so=('tune','tune2','left'))
if __name__=='__main__':
    y=finish(S,P,OUT,-13)
    for k,v in P.items(): print('%s %.1f'%(k,lufs(v[:,i(17):i(33)])),end=' ')
