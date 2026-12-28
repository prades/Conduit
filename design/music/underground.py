# THE UNDERGROUND'S SONG: the owner's "Needs Beginning" (GarageBand, 123 beats a minute, one minute) as background music. The owner, 2026-12-28: "needs beginning might be the underground song [...] should be
# more underground themed"; "I only like the first part of needs beginning"; "I like the part at :17"; of a first, loud mix: "way too loud for an underground setting it needs to be like kind of in the background".
#   python underground.py out.wav      48 bars, 93.7 s, goes round. Nothing is taken from the recording but its notes; every sound is made by syn.py and band.py.
# Theirs, from bars 1-16: the bass figure (sixteenths 1 3 7 9 13 15) on B flat, C, A, D; the kick on 1, 7 and 11, gone at the end of every eighth bar; and, some 22 dB down from bar 9 (0:16), the chords F, C, F, B flat
# and a growl, F . F-E . F . F-D . C (0:17 is its F-E). Here the figure is a soft pulse, the chords are held in the dark, the growl is a horn far down a tunnel. Theirs left out: the lead of bars 17-32.
from band import *
OUT=sys.argv[1]; S=Song(123,48,.12); i=S.i; put=S.put
ROOT=['A#1','C2','A1','D2']; RIFF=((0,1.8,1),(2,2.1,.7),(6,1.8,.9),(8,2.5,.72),(12,1.8,.85),(14,2.0,.62))
PADS=[(0,12,['A#2','F3','A3','C4']),(12,20,['C3','G3','C4','E4']),(32,12,['A2','F3','A3','C4']),(44,20,['D3','F3','A#3','D4'])]; TOPN=[(0,'F5'),(6,'A5'),(12,'E5'),(24,'G5'),(32,'A5'),(38,'C6'),(44,'D5'),(56,'F5')]
CALL=[(0,4,'F3'),(12,2.6,'F3'),(14.6,5,'E3'),(32,4,'F3'),(44,2.8,'F3'),(46.8,5,'D3'),(60,3.6,'C3')]
# ── the pulse: a round bass, and the same figure knocked on a pipe an octave up, wrapped in cloth ──
for b in range(1,49):
    r=note(ROOT[(b-1)%4])
    for s,l,v in RIFF:
        d=l*S.st; n=int((d+.16)*SR); t=np.arange(n)/SR; f=float(hz(r)); g=adsr(n,.010,.30,.6,.06,d); put('sub',i(b,s),(np.sin(2*np.pi*f*t)+.20*np.sin(4*np.pi*f*t)+.07*np.sin(6*np.pi*f*t))*g*v)
        n=int(.7*SR); t=np.arange(n)/SR; f2=f*2; q=np.interp(b,[1,17,25,33,49],[.7,1.1,.6,1.1,.7]); x=np.sin(2*np.pi*f2*t)*np.exp(-t/.20)+.42*q*np.sin(2*np.pi*f2*2*t)*np.exp(-t/.10)+.16*q*np.sin(2*np.pi*f2*3.93*t)*np.exp(-t/.045)+.05*np.sin(2*np.pi*f2*8.1*t)*np.exp(-t/.02); put('knock',i(b,s)+int(rg.normal(0,.0012)*SR),x*np.minimum(1,t/.003)*v*rg.uniform(.9,1.06),1,(-.18,.18)[s%4==0])
    c=(b-1)%8                                # a heartbeat, not a kick
    if 5<=b<=24 or 33<=b<=48:
        for s,v in((0,1),(6,.62),(10,.75)):
            if c==7 and s==10: continue
            n=int(.34*SR); t=np.arange(n)/SR; put('beat',i(b,s),np.sin(2*np.pi*np.cumsum(46+34*np.exp(-t/.03))/SR)*np.exp(-t/.095)*np.minimum(1,t/.004)*v); S.K.append((i(b,s),v))
    for s in range(0,16):                    # relays, ticking over
        if s in((2,6,10,14) if b%2 else (2,7,10,13)) : put('relay',i(b,s),relay(rg.uniform(.35,.8),rg.integers(3)),1,rg.choice([-.7,-.35,.4,.75]))
        if (17<=b<=24 or 33<=b<=44): put('relay',i(b,s),shake((.05,.16,.30,.16)[s%4],.016,4800),1,.3)
    if (17<=b<=24 or 33<=b<=44) and c!=7: put('rim',i(b,4),rim(.4),1,-.1); put('rim',i(b,12),rim(.5),1,.1)
# ── the owner's chords, held, opening and shutting slowly ──
for b0 in range(1,49,4):
    for s,l,ns in PADS:
        n=int((l*S.st+2.2)*SR); t=np.arange(n)/SR; x=np.zeros((2,n)); fc=np.interp(b0,[1,9,17,25,33,41,45],[420,620,900,520,980,760,440])
        for p in ns: x+=supersaw(np.full(n,float(hz(note(p)))),.11,5,1.0)
        put('pad',i(b0+s//16,s%16),filt(x,fc*(1+.22*np.sin(2*np.pi*.11*(t+b0*1.7+s*S.st))),.7)*adsr(n,.45,1,1,.8,l*S.st))
    for s,p in TOPN:                         # their top notes, small and glassy
        if b0 in(1,25) and s%12: continue
        put('glass',i(b0+s//16,s%16),bell(note(p),.4,.9),1,rg.uniform(-.6,.6))
# ── 0:17: the growl, a horn a long way down ──
for b0 in(9,13,21,29,33,41):
    n=int(4.4*S.bar*SR); m,a=line(S,CALL,n,0,.07,.10); a=smooth(a,co(70),co(260)); f=hz(m); x=saw(f*1.003,.1)+saw(f*.997,.6)+.5*np.sin(2*np.pi*np.cumsum(f)/SR); y=filt(x,260+520*a,1.6)+.5*filt(x,780,3,1)*a; put('call',i(b0),np.tanh(y*.9)*a)
# ── water, and a pipe struck now and then ──
WD=['A5','D6','F5','C6','A5','F6','D6','E5']; k=0
for q in range(0,48*16,5):
    if rg.random()<.62: put('drip',i(q//16+1,q%16),drip(note(WD[k%8]),rg.uniform(.35,1)),1,rg.uniform(-.85,.85))
    k+=1
for b,s,f,p in((4,14,294,.6),(8,8,220,.4),(12,14,294,.6),(16,8,220,-.4),(20,14,392,.6),(26,10,392,-.6),(28,14,440,-.5),(32,8,147,0),(36,14,294,.6),(40,8,220,-.4),(46,10,294,-.6)): put('clank',i(b,s),bw(clank(f,.8,.8),None,1800),1,p)
z=bw(np.stack([rg.standard_normal(S.N) for _ in(0,1)]),70,380); t=np.arange(S.N)/SR; S.B['air']=z*(1+.5*np.sin(2*np.pi*t/(S.bar*8)))+bw(np.stack([rg.standard_normal(S.N) for _ in(0,1)]),700,2200)*.10*(1+.8*np.sin(2*np.pi*t/(S.bar*12)+1))
# ── the mix: nothing in front ──
B=S.B; T=tunnel(4.2); d3=S.st*3; kd=S.duck(.16); P={}; W=[(17,24)]
P['sub']=fit(bw(B['sub'],30),-20.5,S,W)*(1-.35*kd); x=bw(B['knock'],90); P['knock']=fit(x*.8+delay(x,d3,.38,5,250,1800)*.5+conv(x,T)*.30,-19.5,S,W); P['beat']=fit(B['beat'],-24,S,W)
x=bw(B['pad'],130); P['pad']=fit(x*.7+conv(x,T)*.35,-21.5,S,W)*(1-.22*kd); x=B['glass']; P['glass']=fit(x*.25+delay(x,d3,.5,6,600,3500)*.7+conv(x,T)*.7,-29.5,S,W); x=bw(B['call'],120); P['call']=fit(x*.35+delay(x,d3,.42,5,250,1500)*.45+conv(x,T)*.75,-22.5,S,[(21,24),(33,36)])
x=B['drip']; x=x+delay(x,d3,.42,5,500,5000)*.7; P['drip']=fit(x*.45+conv(x,T)*.8,-29.5,S,[(1,48)]); x=B['relay']; P['relay']=fit(x*.6+conv(x,T)*.5,-36,S,[(1,48)]); x=B['rim']; P['rim']=fit(x*.15+conv(bw(x,300,2800),T)*1.0,-32,S,W); x=B['clank']; P['clank']=fit(x*.2+conv(bw(x,150),T)*1.0,-34,S,[(1,48)]); P['air']=fit(B['air'],-35,S,[(1,48)])
if __name__=='__main__': finish(S,P,OUT,-20.5,.6)
