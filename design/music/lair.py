# THE UNDERGROUND'S SONG: the owner's "Lair" (GarageBand, 86 beats a minute, 8 bars), made sweeter. The owner, 2026-12-28: "Ok forget the underground track. I have another" ("Needs Beginning", underground.py, is not
# used), then "Make it sweeter"; for the place, of the song before: "it needs to be like kind of in the background", "too flittery", "I want it to be more recognizable".
#   python lair.py out.wav      32 bars, 89.3 s, goes round. Nothing is taken from the recording but its notes; every sound is made by syn.py and band.py.
# Theirs, every note of it, four bars round: the long notes F# E D B, one a bar; the small pairs an octave apart that answer them (sixteenths 2 3, 16 17, 31 32, 47 48); the bass B, F# G, B F#, G, A; the kick on 1, 6, 8
# and, every other bar, 11 (their second half's); the snare on 5 and 13. WRITTEN HERE, to sweeten it (the agent's, to approve): the chords the bass and the tune ask for filled in (B minor, G, D, G, A), warm; a string line
# over the last half (A B A G A) that climbs as the tune comes down; every sound.
#   bars 1-4 the tune, the bells, the bass | 5-8 a soft beat | 9-16 the keys | 17-24 the strings | 25-28 no beat, the tune and the strings | 29-32 the beat again, and round
from band import *
OUT=sys.argv[1]; NB=32; S=Song(86,NB,.06,9); i=S.i; put=S.put; full=lambda b: 17<=b<=24 or b>=29; calm=lambda b: b<=4 or 25<=b<=28
TUNE=[(0,15.6,'F#4'),(16,15.6,'E4'),(32,15.6,'D4'),(48,15.4,'B3')]
PAIR=[(1,'F#5'),(2,'F#4'),(15,'F#5'),(16,'F#4'),(30,'F#5'),(31,'F#4'),(46,'E5'),(47,'E4')]
BASS=[(0,12,'B1'),(12,2,'F#1'),(14,14,'G1'),(28,2,'B1'),(30,20,'F#1'),(50,8,'G1'),(58,6,'A1')]
CH=[(0,14,['B2','F#3','A3','D4']),(14,16,['G2','D3','F#3','B3']),(30,20,['F#2','D3','A3','D4']),(50,8,['G2','D3','G3','B3']),(58,6,['A2','E3','A3','C#4'])]
STR=[(0,15,'A4'),(15,16,'B4'),(31,19,'A4'),(50,8,'G4'),(58,6.4,'A4')]
# ── the beat, soft: a round kick, fingers snapped in the tunnel, a shaker under the breath ──
KK=kick(.24,48,.35,1.4)
for b in range(1,NB+1):
    if calm(b): put('kick',i(b,0),KK,.7); S.K.append((i(b,0),.7)); continue
    for s,v in((0,1),(5,.62),(7,.8))+(((10,.62),) if b%2==0 else ()): put('kick',i(b,s),KK,v); S.K.append((i(b,s),v))
    for s in(4,12): put('snap',i(b,s),snap(.8 if s==12 else .7),1,.06)
    if b>=9:
        for s in(2,6,10,14): put('shake',i(b,s),shake(.5 if s%8==6 else .35,.030,5200),1,-.3)
# ── the bass: theirs, sliding a little from note to note as theirs does; its octave warm over it, so that an iPad's speakers say it ──
for b0 in range(1,NB+1,4):
    n=int(4.3*S.bar*SR); m,a=line(S,BASS,n,0,.035,0); a=smooth(a,co(12),co(90)); f=hz(m); ph=2*np.pi*np.cumsum(f)/SR; g=np.ones(n)
    for s,l,p in BASS: j=int(s*S.st*SR); u=np.arange(min(n-j,int(l*S.st*SR)))/SR; g[j:j+u.size]=.62+.38*np.exp(-u/.55)
    put('bass',i(b0),np.tanh((np.sin(ph+.35*np.sin(ph))+.42*np.sin(2*ph)+.16*np.sin(3*ph)+.05*np.sin(4*ph))*1.1)*a*g)
# ── the chords: a warm pad all through, soft keys from bar 9 ──
for b0 in range(1,NB+1,4):
    for s,l,ns in CH:
        n=int((l*S.st+2.0)*SR); x=np.zeros((2,n)); fc=np.interp(b0,[1,5,9,17,25,29],[700,800,950,1500,900,1300])
        for p in ns: x+=supersaw(np.full(n,float(hz(note(p)))),.09,5,1.0)
        put('pad',i(b0+s//16,s%16),filt(x,np.full(n,float(fc)),.6)*adsr(n,.30,1,1,.7,l*S.st))
        if 9<=b0<=24 or b0==29:
            for k,p in enumerate(ns[1:]): put('keys',i(b0+s//16,s%16)+int(k*.028*SR),ep(note(p)+(12 if note(p)<54 else 0),min(l,12)*S.st,.55*rg.uniform(.93,1.05),.55),1)
# ── THE TUNE: four long notes, sung, with their octave over them as in the recording ──
def sing(b0,ev,lv=1,oct=0,bus='sing'):
    n=int(4.6*S.bar*SR); m,a=line(S,ev,n,oct,.05,.14); a=smooth(a,co(75),co(260)); f=hz(m); ph=2*np.pi*np.cumsum(f)/SR; br=bw(rg.standard_normal(n),1500,5200)*.05
    x=np.sin(ph)+.32*np.sin(2*ph)+.10*np.sin(3*ph); v=saw(f*1.003,.3)+saw(f*.997,.8); v=filt(v,560,3,1)*.9+filt(v,1050,4,1)*.5+filt(v,2600,5,1)*.16; put(bus,i(b0),(np.tanh(x*.7)+v*.42+br)*a*(.84+.16*a)*lv)
def bow(b0,ev,lv,bus='str'):                 # strings: many soft saws, a slow bow
    n=int(4.6*S.bar*SR); m,a=line(S,ev,n,0,.045,.13); a=smooth(a,co(230),co(420)); x=supersaw(hz(m),.12,7,.95); put(bus,i(b0),filt(bw(x,240),1500+1500*a,.6)*a*lv)
for b0 in range(1,NB+1,4): sing(b0,TUNE,.92 if b0==1 else 1); sing(b0,TUNE,.5 if b0<17 else .7,12,'sing8')
for b0,lv in((17,.9),(21,1),(25,1),(29,.95)): bow(b0,STR,lv)
# ── the small pairs ──
for b0 in range(1,NB+1,4):
    for s,p in PAIR:
        m=note(p)+(12 if b0 in(21,29) and s in(30,46) else 0); v=(.85 if s in(2,16,31,47) else 1)*(.55 if b0 in(21,29) and s in(30,46) else 1); put('bell',i(b0+s//16,s%16),bell(m,.55*v,1.1),1,.28 if s in(2,16,31,47) else -.28); put('bell',i(b0+s//16,s%16),ep(m,3.5*S.st,.40*v,.7))
z=bw(np.stack([rg.standard_normal(S.N) for _ in(0,1)]),60,260); t=np.arange(S.N)/SR; S.B['air']=z*(1+.4*np.sin(2*np.pi*t/(S.bar*8)))
# ── the mix ──
B=S.B; H=reverb_ir(3.2,220,5200,.03); T=tunnel(3.4); R=reverb_ir(.7,300,7000,.01); d3=S.st*3; kd=S.duck(.14); P={}; W=[(9,16)]; F=[(17,24)]
P['kick']=fit(bw(B['kick'],32),-25,S,W); x=bw(B['snap'],180,7000); P['snap']=fit(x*.55+conv(x,R)*.25+conv(x,T)*.35,-28.5,S,W); P['shake']=fit(B['shake'],-37,S,W); P['bass']=fit(bw(B['bass'],30),-20.8,S,W)*(1-.35*kd)
x=bw(B['pad'],130); P['pad']=fit(x+conv(x,H)*.25,-23.2,S,W)*(1-.28*kd); x=bw(B['keys'],140); P['keys']=fit(x+conv(x,H)*.22,-25,S,W)*(1-.12*kd)
x=bw(B['sing'],160); x=np.stack([x[0],np.roll(x[1],int(.009*SR))]); P['sing']=fit(x+conv(x,H)*.34,-19.8,S,W); x=bw(B['sing8'],300); x=np.stack([np.roll(x[0],int(.013*SR)),x[1]]); P['sing8']=fit(x*.7+conv(x,H)*.6,-29.5,S,W); P['str']=fit(B['str']*.8+conv(B['str'],H)*.4,-24.5,S,F)
x=B['bell']; P['bell']=fit(x*.85+delay(x,d3,.34,3,600,4200)*.42+conv(x,H)*.4,-24.5,S,W); P['air']=fit(B['air'],-40,S,[(1,NB)])
P={k:(shelf(v,3200,2.5) if k in('sing','bell','str') else v) for k,v in P.items()}
if __name__=='__main__': finish(S,P,OUT,-19.3,.62)
