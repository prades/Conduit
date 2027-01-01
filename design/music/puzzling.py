# "PUZZLING", a technical duel (the owner, 2027-01-01, with the recording: "more akin to battle tracks"; "a technical"; The Duelists of the Roses' kind of music; "a lot more contemporary have flow [...] a little bit more elements"; "I tried to chop up them so that you could splice them").
#   python puzzling.py rec.wav out.wav        109 a minute, 64 bars, 140.9 s, goes round
# THE OWNER'S, cut out of the recording: the cloudy chords (bars 57-68: C7, C sus, Cm7, Cmaj7), the plucked D G C G (73-76), the bass and its kick (9-16 and 49-56), the hats (5-8). All of it but section B stands on them.
# THE AGENT'S: the plucked line is the puzzle's clock: its D, G and C belong to every chord, so it runs under everything. The tune is struck where their kick is, 3 3 4 3 3; the third piece is the first again with two notes changed (B flat to B, E flat to E), as
# their chords change. Vibes play the gaps the piano leaves: first each alone, then both at once, and the pieces fit (49-56).
from versus import *
IN,OUT=sys.argv[1:3]; S=Song(109,64,0); put,i,st,BAR=S.put,S.i,S.st,S.bar; HIT=(0,3,6,10,13)
rec=sf.read(IN,always_2d=True)[0].T; OFF=.026; LO,MD,HI=split(rec,190,6000)
A_,B_,C_,D_,E_,F_,G_,H_=range(8); sec=lambda b:(b-1)//8        # 1-8 the board; 9 tune; 17 tune and answer; 25 the turn; 33 the thought; 41 the calculation; 49 all the pieces; 57 taken apart
# ── theirs ──
for b in range(1,65,4):
    k=(b-1)//4; q=sec(b)
    if q!=D_: put('chords',i(b),bars(bw(rec,170),BAR,57+4*(k%3),4,OFF,.25))
    put('clock',i(b),bars(rec,BAR,73,4,OFF,.05))
for b in range(1,65,8):
    q=sec(b)
    if q==A_: put('low',i(5),bars(LO,BAR,5,4,OFF)); put('hats',i(5),bars(HI,BAR,5,4,OFF))
    elif q in(B_,C_,F_,G_): put('low',i(b),bars(LO,BAR,9+8*(b//8%2),8,OFF)); [put('hats',i(b+z),bars(HI,BAR,9+z,4,OFF)) for z in(0,4)]
    elif q==D_: put('hats',i(b),bars(HI,BAR,9,8,OFF))
    elif q==E_: put('low',i(37),bars(LO,BAR,53,4,OFF))
    elif q==H_: put('low',i(b),bars(LO,BAR,49,4,OFF)); put('hats',i(b),bars(HI,BAR,9,4,OFF))
# ── the harmony, a bar each ──
CH={'C7':(36,(0,4,7,10),2),'Cm7':(36,(0,3,7,10),5),'CM':(40,(4,7,11,0),2),'Am':(33,(9,0,4,7),11),'Ab':(32,(8,0,3,7),2),'Bb':(34,(10,2,5,7),0),'Gm':(31,(7,10,2,5),9),'Cm':(36,(0,3,7,10),2),'Fm':(29,(5,8,0,3),7),'G':(31,(7,11,2,5),9)}
LOOP='C7 Cm7 CM Am'.split(); TURN='Ab Bb Gm Cm Ab Bb Fm G'.split(); ch=lambda b: TURN[(b-1)%8] if sec(b)==D_ else LOOP[(b-1)%4]
def tones(c,lo,hi,x=False): p=CH[c][1]+((CH[c][2],) if x else ()); return [k for k in range(lo,hi+1) if k%12 in p]
# ── the tune and its missing pieces ──
TA=['0 G5 3,3 E5 3,6 F5 4,10 G5 3,13 A#5 3','0 D#5 3,3 G5 3,6 A#5 4,10 C6 3,13 A#5 3','0 G5 3,3 E5 3,6 F#5 4,10 G5 3,13 B5 3','0 D6 3,3 C6 3,6 B5 4,10 E5 6','0 G5 3,3 E5 3,6 F5 4,10 A#5 3,13 C6 3','0 D#6 3,3 D6 3,6 A#5 4,10 G5 3,13 A#5 3','0 B5 3,3 G5 3,6 E5 4,10 B5 3,13 D6 3','0 E6 3,3 B5 3,6 C6 4,10 G5 6']
VB=['2 C5,5 D5,8 C5,9 D5,12 E5,15 D5','2 C5,5 D5,8 G5,9 F5,12 D#5,15 F5','2 C5,5 D5,8 B4,9 D5,12 E5,15 D5','2 G5,5 E5,8 D5,9 C5,12 B4,13 C5,14 D5,15 E5','2 C5,5 D5,8 C5,9 D5,12 E5,15 G5','2 G5,5 F5,8 D#5,9 F5,12 D#5,15 D5','2 D5,5 C5,8 B4,9 D5,12 G5,15 F#5','2 G5,5 G5,8 E5,9 D5,12 B4,13 C5,14 D5,15 F5']
TD=['0 C6 6,6 A#5 2,8 G5 8','0 D6 6,6 C6 2,8 A#5 4,12 F5 4','0 A#5 6,6 A5 2,8 G5 4,12 D5 4','0 D#5 4,4 F5 4,8 G5 8','0 C6 6,6 D#6 2,8 G6 6,14 F6 2','0 D6 6,6 F6 2,8 D6 4,12 A#5 4','0 C6 6,6 D6 2,8 D#6 4,12 C6 4','0 D6 8,8 B5 4,12 G5 4']
RUN=['G5 E5 C5 E5 F5 G5 A5 A#5 C6 A#5 G5 F5 E5 F5 G5 A#5','C6 A#5 G5 D#5 F5 G5 A#5 C6 D#6 D6 C6 A#5 G5 A#5 C6 D6','E6 D6 B5 G5 F#5 G5 B5 D6 E6 B5 G5 E5 F#5 G5 A5 B5','C6 B5 A5 E5 G5 A5 C6 E6 D6 C6 B5 A5 G5 E5 D5 E5',
 'G5 A#5 C6 E6 D6 C6 A#5 G5 F5 G5 A5 A#5 C6 D6 E6 F6','G6 D#6 C6 G5 F6 D6 A#5 F5 D#6 C6 G5 D#5 D6 A#5 F5 D5','E5 G5 B5 D6 G5 B5 D6 F#6 B5 D6 F#6 G6 F#6 D6 B5 G5','A5 B5 C6 D6 E6 C6 B5 A5 G5 A5 B5 C6 D6 E6 F6 F#6']
def P(bus,b,s,m,l,v,br=1.0,ring=.24): put(bus,i(b,s)+int(rg.uniform(0,.004)*SR),piano(m,l*st,v*rg.uniform(.95,1.04),min(1.15,br),ring))
def pv(Q): return [(float(e[0]),note(e[1]),float(e[2]) if len(e)>2 else 1.3) for e in(x.split() for x in Q.split(','))]
def mallet(m,v): n=int(1.5*SR); t=np.arange(n)/SR; f=float(hz(m)); x=(np.sin(2*np.pi*f*t)*np.exp(-t/.5)+.35*np.sin(2*np.pi*f*3.98*t)*np.exp(-t/.09)+.12*np.sin(2*np.pi*f*9.9*t)*np.exp(-t/.025))*np.minimum(1,t/.0012); return x*(1+.22*np.sin(2*np.pi*5.2*t))*v
def tune(b,Q,v=1.0,oc=True):
    for s,m,l in pv(Q):
        P('tune',b,s,m,l*.98,v*(1 if s in(0,10) else .88),1.05)
        if oc: P('tune',b,s,m-12,l*.95,.6*v,.95)
def vibes(b,Q,v=1.0): [put('vibes',i(b,s),mallet(m,v*(.75+.25*(s in(5,12)))),1,(-.35,.35)[j%2]) for j,(s,m,l) in enumerate(pv(Q))]
for b in range(1,65):
    q=sec(b); k=(b-1)%8; c=ch(b); R=CH[c][0]
    if q==A_ and b>4: [P('tune',b,s,m,l,.5+.06*k,.8) for s,m,l in pv(TA[k])[:2+(k-4)]]                # the first pieces, one more each bar
    if q==B_: tune(b,TA[k])
    if q==C_: tune(b,TA[k]) if k<4 else None; vibes(b,VB[k],.5 if k<4 else 1); k>=4 and tune(b,TA[k],.62,False)
    if q==D_: tune(b,TD[k],.9)
    if q==E_:
        if k<4: vibes(b,VB[k],.75); [P('tune',b,s,m,6,.5,.7,.6) for s,m in((0,tones(c,67,79)[0]),(10,tones(c,67,79)[-1]))]
        else: [P('tune',b,s,m,l,.55+.07*k,.9) for s,m,l in pv(TA[k])]; vibes(b,VB[k],.5)
    if q==F_:
        for s,p in enumerate(RUN[k].split()): P('tune',b,s,note(p),1.25,(1 if s in HIT else .74)*(.9+.02*k),1.05,.08); k>=4 and put('harp',i(b,s),harpsi(note(p)-12,1.1*st,.8),1,.3)
    if q==G_: tune(b,TA[k],1.05); vibes(b,VB[k],.95)
    if q==H_: k<4 and tune(b,TA[k],.85-.1*k,k<2); 4<=k<7 and [P('tune',b,s,m,3,.5-.07*(k-4),.75,.4) for s,m,l in pv(TA[k])[:6-k]]; vibes(b,VB[k],.8-.1*k) if k<6 else 0
    # the left hand, in their rhythm; a harpsichord that turns the chords over in sixteenths
    if q in(B_,C_,G_): [P('left',b,s,m,2.6,.8 if s in(0,10) else .62,.85,.14) for s in HIT for m in tones(c,52,64)[(s%2):(s%2)+2]]
    if q==F_: [P('left',b,s,m,2.2,.8,.85,.12) for s in HIT for m in (tones(c,48,60)[0],tones(c,55,66)[1])]
    if q==D_: T=tones(c,48,70); [P('left',b,s,T[(0,2,4,5,6,5,4,2)[s//2]%len(T)],3.4,.72,.85,.3) for s in range(0,16,2)]
    if q in(C_,D_,G_) or q==A_ and b>6:
        T=tones(c,60,82,True); [put('harp',i(b,s),harpsi(T[(0,2,4,3,5,4,2,1,3,5,6,4,5,3,2,1)[s]%len(T)],1.2*st,(1 if s in HIT else .6)*(.5 if q==A_ else 1)),1,-.35) for s in range(16)]
# ── the drums round their kick ──
KK=kick(.16,54,1.0,2.4); SN=snare(.75); TM={m:tom(m,.28) for m in(41,45,50)}
def K(b,s,v): put('kick',i(b,s),KK,v); S.K.append((i(b,s),v))
def SNR(b,s,v): put('snare',i(b,s),crack(1),.9*v); put('snare',i(b,s),SN,.4*v); put('clap',i(b,s),snap(1),.7*v,.1)
for b in range(1,65):
    q=sec(b); k=(b-1)%8
    if q in(B_,C_,D_,F_,G_) or q==H_ and k<4 or q==E_ and k>=4:
        soft=.6 if q in(E_,H_) else 1
        [K(b,s,v*soft) for s,v in(((0,1),(6,.7),(10,.9)) if b%2 else ((0,1),(3,.6),(10,.9),(13,.7))) if not(k==7 and s>9)]
        if not(q==E_ and k<6): SNR(b,4,.95*soft); k!=7 and SNR(b,12,soft)
        for s,v in(((7,.22),(9,.28),(15,.18)) if b%2 else ((2,.14),(7,.25),(11,.16),(14,.24))): put('snare',i(b,s),crack(v*soft*rg.uniform(.85,1.1)),1,.12)
        if k==7: [put('snare',i(b,s),crack(v),1,p) for s,v,p in((10,.5,-.2),(12,.9,0),(13,.45,.2),(15,.8,.1))]; [put('tom',i(b,s),TM[m],.8,p) for s,m,p in((11,50,-.4),(13,45,0),(14,41,.3))]
        [put('ride',i(b,s),ride(.5 if s in HIT else .26),1,.35) for s in range(0,16,1 if q==G_ else 2)] if q in(C_,D_,F_,G_) else 0
    w={A_:.25+.1*k,E_:.6,H_:.8-.09*k}.get(q,1)
    for s in range(16): put('high',i(b,s),tick((.42,.28,1,.36)[s%4]*w*rg.uniform(.85,1.08),rg.uniform(.97,1.04),(.012,.010,.026,.012)[s%4]),1,.5*np.sin(2*np.pi*(b*16+s)/22))
    if q in(A_,E_,H_): [put('tock',i(b,s),clock(.9 if s%8==0 else .55,s%8==4),1,(-.3,.3)[s//4%2]) for s in range(0,16,4)]
    if b%4==2 and q not in(A_,H_): [put('high',i(b,13)+int(z*.5*st*SR),tick((.3+.09*z)*w,1.06,.010),1,-.5+.2*z) for z in range(6)]
# ── low: a round bass: their notes where they play one, and the gaps between them filled ──
THEIRS={0:((0,2.6,36,1),(3,2.4,38,.85),(6,3.4,31,.95),(10,2.6,48,.8),(13,1.4,43,.7),(15,.9,37,.6)),1:((0,2.6,36,1),(3,2.6,43,.75),(6,3.4,36,.9),(10,2.6,48,.8),(13,2.6,43,.7)),2:((0,2.6,38,1),(3,2.4,40,.9),(6,3.4,35,.95),(10,2.6,40,.8),(13,2.6,47,.7)),3:((0,3.4,33,.8),(4,5.4,33,1),(11,2.4,33,.9),(14,1.6,35,.75))}
for b in range(9,61):
    q=sec(b); k=(b-1)%8; c=ch(b); R=CH[c][0]; R=R if R>=29 else R+12; N=CH[ch(b+1)][0]; N=N if N>=29 else N+12
    if q==E_ and k<4: put('bass',i(b),subb(R,15*st,.6)); continue
    pat=((0,2.6,0,1),(3,2.6,7,.75),(6,3.4,0,.9),(10,2.6,12,.8),(13,1.4,7,.7),(15,.9,None,.7))
    for s,l,o,v in (pat if q==D_ else [(s,l,(33 if b%8==7 and s==6 else m)-R,v) for s,l,m,v in THEIRS[k%4]]): m=(N-1 if N>R else N+1) if o is None else R+o; put('bass',i(b,s),subb(m,l*st,v)); put('growl',i(b,s),reese(m+12,l*st,v,170,{D_:520,F_:700,G_:820}.get(q,560),1/(l*st*(1 if l<3 else .66))))
# ── strings, a soft choir, air ──
for b in range(5,65):
    q=sec(b); c=ch(b); k=(b-1)%8; n=int((16*st+.9)*SR); g={A_:.4,B_:.55,C_:.8,D_:1.1,E_:.55+.08*k,F_:.8,G_:1.1,H_:.8-.1*k}[q]; o={A_:900,E_:1100+300*k,D_:3600,G_:4200,H_:2600-250*k}.get(q,2600); x=sum(supersaw(np.full(n,float(hz(p))),.15,7,1.0) for p in tones(c,55,70,True)); put('pad',i(b),filt(x,np.full(n,float(o)),.75)*adsr(n,.10,1,1,.22,16*st),g)
    if q in(D_,G_): [put('choir',i(b),voice(p,15.2*st,.7,'a',.10,.18)) for p in tones(c,62,75)[:3]]
    if q in(F_,G_):        # short bows on their rhythm
        for s in HIT: n2=int(.34*SR); u=np.arange(n2)/SR; y=sum(supersaw(np.full(n2,float(hz(p))),.12,5,1.0) for p in tones(c,55,68)[:3]); put('bows',i(b,s),filt(y,900+3800*np.exp(-u/.07),.8)*np.minimum(1,u/.008)*np.exp(-u/.09))
for b0 in(17,49): bowed(S,'str',b0,ev('0 16 E4,16 16 D#4,32 16 E4,48 16 C5,64 16 A#4,80 16 C5,96 16 B4,112 16 D5'),.9)
bowed(S,'str',25,ev('0 16 G5,16 16 F5,32 16 D5,48 16 D#5,64 16 G5,80 16 A#5,96 16 G#5,112 16 G5'),1.1); bowed(S,'str',41,ev('0 16 G4,16 16 A#4,32 16 B4,48 16 C5,64 16 E5,80 16 D#5,96 16 D5,112 16 E5'),.7); bowed(S,'str',37,ev('0 16 G4,16 16 A#4,32 16 B4,48 16 E5'),.6)
for b in range(1,65,2): h=tones(ch(b),83,96,True); s=(6,12,4,10)[b//2%4]; put('glass',i(b,s),bell(h[b*5%len(h)],.7,1.1),1,(-.5,.5)[b//2%2])
n=S.N; w=rg.standard_normal((2,n)); t=np.arange(n)/SR/BAR; put('wind',0,np.stack([filt(w[c],1500+800*np.sin(2*np.pi*t/8+c*1.3),2.2) for c in(0,1)])*(.55+.45*np.sin(2*np.pi*t/8-1.6)))
for b,s_,v in((9,2.2,.4),(25,2.2,.35),(41,4.4,.6),(49,2.2,.5)): rush(S,'fx',b,s_,v*.3); suck(S,'fx',b,v*.55); put('fx',i(b),crash(2.4),v); put('fx',i(b),boom(2.2),v*.8)
for b in(17,57): suck(S,'fx',b,.25); put('fx',i(b),crash(2.4),.35)
# ── the mix ──
B=S.B; kd=S.duck(.085); H=reverb_ir(2.4,280,8200,.026); Hl=reverb_ir(5,350,7000,.05); Rm=reverb_ir(.45,250,9000,.006); W=[(9,32),(41,56)]; M={}; cv=S.curve
ca=cv([(1,1.5),(5,1.35),(8.8,1.1),(9,.85),(33,1.3),(36.5,1.2),(41,.8),(49,.85),(57,1.1),(61,1.4),(65,1.5)],120); ck=cv([(1,.9),(8,1),(9,.62),(24.8,.62),(25,.9),(33,1.25),(40.8,1),(41,.6),(56.8,.6),(57,.9),(61,1.2),(65,.9)],120)
x=B['chords']; M['chords']=fit(chorus(shelf(x,3000,2.5),10,3,.2,.35)+conv(x,H)*.25,-21,S,[(9,24),(41,56)])*ca*(1-.35*kd); x=bw(B['clock'],250); M['clock']=fit(shelf(peak(x,2400,3,.8),6000,3)+pingpong(x,st*3,.45,6)*.5+conv(x,H)*.2,-25,S,[(9,64)])*ck
M['low']=fit(B['low'],-21,S,W); x=B['hats']; M['hats']=fit(x+conv(x,Rm)*.2,-29,S,W)
M['kick']=fit(shelf(peak(bw(B['kick'],30),95,2,.9),3500,3),-18.5,S,W); x=B['snare']; M['snare']=fit(shelf(x,5000,2)+conv(x,Rm)*.25+conv(x,H)*.10,-21.5,S,W); x=B['clap']; M['clap']=fit(x+conv(x,Rm)*.4,-29.5,S,W); x=B['tom']; M['tom']=fit(x+conv(x,H)*.2,-31,S,W); M['ride']=fit(bw(B['ride'],3500),-30.5,S,W); x=bw(B['high'],7500); M['high']=fit(x+conv(x,Rm)*.12,-28,S,W); x=B['tock']; M['tock']=fit(x+conv(x,H)*.3,-31,S,[(1,8)])
M['bass']=fit(bw(B['bass'],28,170),-20.5,S,W)*(1-.6*kd); x=bw(B['growl'],120); M['growl']=fit(peak(x,800,3,.7)+conv(bw(x,500),Rm)*.12,-22.5,S,W)*(1-.5*kd)
M['tune']=fit(grand(B['tune'],st,H,.16,.34),-16.8,S,W)*(1-.12*kd); M['left']=fit(grand(B['left'],st,H,.0,.2),-24,S,W)*(1-.25*kd); x=bw(B['harp'],350); M['harp']=fit(x+pingpong(x,st*3,.4,4)*.3+conv(x,H)*.3,-27,S,[(17,32),(45,56)])
x=bw(B['vibes'],250); M['vibes']=fit(chorus(x,8,2,.4,.3)+pingpong(x,st*3,.42,5)*.35+conv(x,H)*.4,-21.5,S,[(21,24),(49,56)])
x=bw(B['pad'],220); M['pad']=fit(chorus(x,11,4,.21,.5)+conv(x,H)*.35,-25,S,W)*(1-.5*kd); x=bw(B['str'],260); M['str']=fit(x+conv(x,H)*.7,-23.5,S,[(17,32),(41,56)])*(1-.22*kd); x=bw(B['bows'],180); M['bows']=fit(x+conv(x,Rm)*.3+conv(x,H)*.2,-27,S,[(41,56)]); x=bw(B['choir'],240); M['choir']=fit(wide(x,11)+conv(x,H)*.7,-26.5,S,[(25,32),(49,56)])
x=bw(B['glass'],500); M['glass']=fit(x+pingpong(x,st*3,.55,8)*.7+conv(x,Hl)*.8,-30,S,W); M['wind']=fit(bw(B['wind'],300),-36,S,W); f=B['fx']; M['fx']=f*db(-12)+conv(f,H)*db(-21)
clear(M,M['tune'],('chords','pad','str','choir','bows','growl','harp'))
if __name__=='__main__': finish(S,M,OUT,-13.5)
