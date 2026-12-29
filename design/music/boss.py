# THE BIG ROBOTS' BATTLE, from the owner's "Yo" (GarageBand, 159 beats a minute). The owner, 2026-12-29: it "becomes next level robot encounters, the ones above carriers, make the plucks sound quality like a Studio
# quality with a more contemporary richer feel".     python boss.py out.wav      64 bars, 96.6 s, goes round; its four layers (as the battle track's) are in out_parts.npz: mu, dr, sy, so
# THEIRS, read off the recording: A minor 9, C with a ninth, F with a ninth twice; chords on every beat; kick 1, 11, 15, snare 5 and 13, hats on every eighth; and the whole plucked tune, bars 13 to 63, note for note, in
# their order (their hand's small delays set on the grid). THE AGENT'S: every sound, the bass's line (G under the last half of every other fourth bar), the break in the middle, the strings, the choir, the fills.
from plucks import *
OUT=sys.argv[1]; S=Song(159,64,.05); i=S.i; put=S.put; BAR=S.bar; st=S.st
def lead(m,l,v,br,k=''): return piano(m,l*1.25,v*(1.15 if k=='up' else 1),min(1.15,.55+.5*br))       # (up: the octave over the tune, dn: the voice under it; the pedal holds each a little)
def chain(x): return grand(x,st,H)
TUNE={13:'4 C4 6',14:'0 B3 6',15:'0 G4 4,5 A3 6',16:'11 C4 5',17:'4 C5 3,8 C5 3,12 C5 3',18:'0 C5 3,4 C5 3,8 C5 4,12 G4 2,14 A4 5',20:'0 C4 5,8 D4 6',21:'4 C5 3,8 C5 3,12 C5 3',22:'0 C5 3,4 C5 3,8 C5 4,12 B4 2,14 A4 5',24:'0 C4 5,6 D4 5,12 E4 4',
 25:'12 C4 4',26:'0 D4 5,6 E4 6,12 D4 4',27:'0 C4 8',28:'0 A3 8',29:'4 C5 3,8 C5 4,12 C4 4',30:'0 G4 6,6 E4 5,12 D4 4',31:'0 C4 8',32:'4 A3 7,12 B3 4',33:'0 C4 7,12 C5 4',34:'0 C5 4,4 E4 7,12 D4 4',35:'0 G4 9',36:'12 B3 4',37:'4 A4 7,12 G4 5',38:'4 E4 7,12 F4 4',
 39:'4 E4 8',40:'11 C4 5',41:'4 C5 6,12 G4 4',42:'0 A4 6,6 G4 5,12 E4 4',43:'0 D4 5,6 E4 5,12 A4 7',44:'12 D4 4',45:'4 C5 7,12 G4 4',46:'0 A4 6,6 B4 6,13 G4 7',49:'0 C4 4,4 C5 3,8 C5 3,12 C5 3',50:'0 C5 3,4 C5 3,8 C5 4,12 B4 2,14 G4 5',51:'4 A4 8',52:'-.6 B3 .6,0 C4 8',
 53:'4 C5 3,8 C5 3,12 C5 3',54:'0 C5 3,4 C5 3,8 C5 4,12 B4 2,14 B4 5',55:'4 A4 8',56:'5 C4 8',57:'4 G4 7,12 C4 4',58:'0 D4 6,6 G4 8',59:'0 F4 6,6 E4 8',60:'12 C4 4',61:'4 G4 7,12 C4 4',62:'0 G4 6,6 F4 6,12 E4 10'}
TUNE={b:[(float(a),n,float(l)) for a,n,l in(e.split() for e in v.split(','))] for b,v in TUNE.items()}
# CLEANED AND FILLED (the owner, 2026-12-29: "Can you clean up the parts of my lead that were off key and fill it in a few more spots where a proper note would feel more elegant"). Above is what they played; here, what
# changed. Cleaned: a B or a long E held over F, a B or an F over C. Filled, "+": the rests after a phrase, by step or by the chord's own notes, a little softer than theirs.
EDIT={14:'0 D4 5,6 C4 8+',15:'0 G3 5,6 A3 8',16:'8 A3 3+,11 C4 3,14 G4 2+',19:'6 G4 3+,9 F4 6+',20:'0 C4 5,8 D4 5,14 G4 2+',23:'6 C5 3+,9 A4 3+,12 G4 4+',24:'0 C4 5,6 D4 5,12 F4 4',25:'0 E4 8+,12 C4 4',28:'0 A3 7,8 C4 3+,11 D4 2+,13 G4 3+',
 32:'4 A3 7,12 D4 4',33:'0 C4 7,8 E4 4+,12 C5 4',36:'6 C4 3+,9 D4 3+,12 F4 4',38:'4 E4 7,12 G4 4',39:'4 F4 5,10 A4 6+',40:'0 G4 5+,6 A4 4+,11 C4 3',43:'0 D4 5,6 F4 5,12 A4 4',44:'0 G4 5+,6 F4 5+,12 D4 4',46:'0 A4 6,6 C5 6,13 G4 7',
 47:'6 F4 5+,12 G4 4+',48:'0 A4 10+,12 G4 4+',51:'4 A4 7,12 G4 2+,14 F4 2+',52:'0 C4 8,10 D4 3+,13 G4 3+',54:'0 C5 3,4 C5 3,8 C5 4,12 B4 2,14 G4 5',55:'4 A4 7,12 C5 4+',56:'5 C4 5,10 D4 3+,13 F4 3+',57:'0 E4 4+,4 G4 7,12 C4 4',
 59:'0 F4 5,6 A4 5,12 G4 4+',60:'0 G4 5+,6 F4 5+,12 C4 4',62:'0 G4 6,6 F4 6,12 E4 4',63:'0 C4 14+'}
# THE REPEATED NOTE GONE (the owner, the same day: "Perfect. Now get rid of that repeating note in that melody, and replace it with something a bit less repetitive"): the six C's in a row, four times over, are a line that
# climbs, one that comes down, one that climbs higher and one that turns at the top; each still ends as theirs did.
EDIT.update({17:'4 A4 4,8 B4 4,12 C5 4',18:'0 E5 6,6 D5 2,8 C5 4,12 G4 2,14 A4 5',21:'4 E5 4,8 D5 2,10 C5 2,12 B4 4',22:'0 C5 6,6 D5 2,8 C5 4,12 B4 2,14 A4 5',29:'4 C5 4,8 A4 4,12 C4 4',34:'0 D5 4,4 E4 7,12 D4 4',
 49:'0 C4 4,4 A4 4,8 C5 2,10 D5 2,12 E5 4',50:'0 G5 6,6 E5 2,8 D5 4,12 B4 2,14 G4 5',53:'4 E5 4,8 G5 4,12 E5 4',54:'0 D5 4,4 E5 2,6 D5 2,8 C5 4,12 B4 2,14 G4 5'})
PLAYED=TUNE; SOFT={(b,float(e.split()[0])) for b,v in EDIT.items() for e in v.split(',') if e.endswith('+')}
TUNE={**TUNE,**{b:[(float(a),n,float(l)) for a,n,l in(e.rstrip('+').split() for e in v.split(','))] for b,v in EDIT.items()}}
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
    if b in(39,40): [put('sub',i(b,s),subb(r+(2 if b==40 and s>=8 else 0),1.7*st,.6),1) for s in range(0,16,2) if not(b==40 and s>=14)]; continue
    pat=((0,5.4,0,1),(6,1.6,12,.7),(8,1.6,0,.8),(10,3.6,0,1),(14,1.8,7,.8)) if b%2 else ((0,3.4,0,1),(4,1.6,12,.6),(6,3.4,0,.85),(10,2.6,0,1),(13,.9,12,.6),(14,1.8,-2 if q4(b)==2 else 7,.8))
    for s,l,o,v in pat:
        m=r+o+(2 if up and s>=8 else 0); put('sub',i(b,s),subb(m if m<41 else m-12,l*st,v*(.85 if roll(b) else 1)),1)
        g=.5+.045*(b-5) if roll(b) else 1; put('reese',i(b,s),reese(m+12,l*st,v*g,150,(500+75*(b-5)) if roll(b) else 1500 if dropB(b) else 1100,1/(l*st*(1 if l<3 else .66))),1)
# ── chords: theirs on every beat, soft and round; and a wide bed that breathes with the kick ──
for b in range(1,65):
    ns=STAB[q4(b)]; o=interp=np.interp(b,[1,4,5,12,16,17,32,33,38,40,41,60,64],[500,1100,1000,2300,2600,3200,3600,900,1700,5200,4200,4600,900])
    for s in range(0,16,4):
        n=int(.6*SR); t=np.arange(n)/SR; x=sum(supersaw(np.full(n,float(hz(note(p)))),.13,5,.9)+.5*np.sin(2*np.pi*hz(note(p))*t)[None] for p in ns); x=two(x,250+o*np.exp(-t/.10),1.0)*np.exp(-t/.17)*np.minimum(1,t/.003); put('stab',i(b,s),x,(1,.8,.9,.8)[s//4])
        if dropA(b) or dropB(b):
            for k in(3,6,11): 
                if s==0: put('stab',i(b,k),x,.42)
    top=CH[q4(b)][1]; n=int((16*st+.9)*SR); x=np.zeros((2,n)); t=np.arange(n)/SR
    for p in top: x+=supersaw(np.full(n,float(hz(note(p)))),.16,7,1.0)
    if big(b) or brk(b): x+=sum(supersaw(np.full(n,float(hz(note(p)+12))),.20,5,1.0)*.45 for p in top[1:4])
    put('pad',i(b),filt(x,o*.62*(1+.15*np.sin(2*np.pi*.17*(t+b*BAR))),.75)*adsr(n,.09,1,1,.22,16*st),1)
# ── a choir in the middle and the last part, strings that climb over it ──
for b in list(range(33,41))+list(range(49,61)):
    for k,p in enumerate(HI[q4(b)][:3]): put('choir',i(b),voice(note(p)-(12 if brk(b) and k==0 else 0),15.2*st,.8,'ao'[b%2] if brk(b) else 'a',.10,.18),1)
def strings(b0,ev,g=1.0,bus='str'):
    for s,l,p in ev:
        n=int((l*st+.5)*SR); t=np.arange(n)/SR; f=float(hz(note(p)))*(1+.0035*np.sin(2*np.pi*5.6*t+rg.uniform(0,6))*np.clip(t/.3,0,1))
        for o_,v in((0,1),(-12,.6)): put(bus,i(b0,s),filt(supersaw(f*2**(o_/12),.15,7,1.0),5200,.7)*adsr(n,.05,1,1,.12,l*st),v*g)
L1=[(0,24,'E5'),(24,8,'G5'),(32,16,'A5'),(48,8,'G5'),(56,8,'F5')]; L2=[(0,24,'A5'),(24,8,'B5'),(32,16,'C6'),(48,16,'A5')]; L3=[(0,12,'E5'),(12,12,'B5'),(24,8,'D6'),(32,24,'C6'),(56,8,'A5')]
strings(37,L1,.8); strings(41,L1); strings(45,L2); strings(49,L2); strings(53,L3); strings(57,L1)
# a quick run of light over the chords where the tune rests: the danger in it
for b in range(5,65):
    if first(b) or brk(b) and b<37 or tail(b): continue
    a=.55 if 5<=b<=12 else .8; h=HI[q4(b)]; sq=(0,2,3,1,2,3,1,3)
    for s in range(16):
        n=int(.3*SR); t=np.arange(n)/SR; f=np.full(n,float(hz(note(h[sq[s%8]])+(12 if s%8 in(3,7) else 0)))); ac=(1 if s%16 in(0,3,6,10,13) else .45)*rg.uniform(.9,1.06); br=np.interp(b,[5,12,17,32,37,40,41,60],[.2,1,.5,.9,.3,1.3,.8,1.1])
        x=saw(f*1.004,rg.random())+saw(f*.996,rg.random()); x=two(x,300+f[0]*.5+4600*br*ac*np.exp(-t/.05),1.3)*np.exp(-t/.075); x[-300:]*=np.linspace(1,0,300); put('arp',i(b,s),x*ac*a,1,(-.75,.75)[s%2])
# ── THE TUNE, theirs, on the new pluck ──
for b,ev in TUNE.items():
    for s,p,l in ev:
        m=note(p); v=(1.0 if s%4==0 else .9)*rg.uniform(.94,1.03)*(.80 if (b,s) in SOFT else 1); br=.62 if first(b) else .7 if brk(b) else 1.0 if dropA(b) else 1.12; at=i(b,0)+int((s*st+rg.uniform(0,.004))*SR)
        put('tune',at,lead(m,l*st,v,br),1); put('tune',at,lead(m+12,l*st,v*.64,br*1.1,'up'),1)                       # (an octave over it, as their own sound has)
        if dropB(b):                # (the voice under it: the chord's own note, a third or more below)
            c_={note(p)%12 for p in STAB[q4(b)]}; k=m-3
            while k%12 not in c_: k-=1
            l>=3 and put('tune2',at,lead(k,l*st,v*.5,.85,'dn'),1)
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
P['tune']=fit(chain(B['tune']),-17.8,S,W)*(1-.16*kd); P['tune2']=fit(chain(B['tune2']),-24.5,S,[(41,60)])*(1-.25*kd); f=B['fx']; P['fx']=f*db(-10)+conv(f,H)*db(-20)
mid=1-np.clip(smooth(np.sqrt((P['tune']**2).mean(0)),co(6),co(180))/.12,0,1)*.32       # (the chords and strings stand back a little where the tune is)
for k in('stab','pad','str','choir','arp'): b_=bw(P[k],500,4200,1); P[k]=P[k]-b_*(1-mid)
P={k:v*(hole if k!='fx' else 1) for k,v in P.items()}
G=dict(mu=('sub','reese','stab','pad','choir'),dr=('kick','snare','clap','hat','ride','fx'),sy=('arp','str'),so=('tune','tune2'))
if __name__=='__main__':
    y=finish(S,P,OUT,-13)
    for k,v in P.items(): print('%s %.1f'%(k,lufs(v[:,i(17):i(33)])),end=' ')
