# THE UNDERGROUND'S SONG: the owner's "Needs Beginning" (GarageBand, 123 beats a minute, one minute) as background music, with its melody completed. The owner, 2026-12-28: "needs beginning might be the
# underground song [...] should be more underground themed"; "I only like the first part of needs beginning"; "I like the part at :17"; of a first, loud mix: "way too loud for an underground setting it needs to be
# like kind of in the background"; of the soft one: "I really feel like it's holding back the melody. It's just one melody and it never breaks into that next riff. Can you complete it?"
#   python underground.py out.wav      48 bars, 93.7 s, goes round. Nothing is taken from the recording but its notes; every sound is made by syn.py and band.py.
# Theirs, from bars 1-16: the bass figure (sixteenths 1 3 7 9 13 15) on B flat, C, A, D; the kick on 1, 7 and 11, gone at the end of every eighth bar; and, some 22 dB down from bar 9 (0:16), the chords F, C, F, B flat
# and a growl, F . F-E . F . F-D . C (0:17 is its F-E). Theirs left out: the lead of bars 17-32 ("only the first part").
# WRITTEN HERE, to complete it (the agent's, to approve): ANS, the growl's answer, four bars that climb and come home; and RIFF B, the next riff, on D minor, B flat, F, C, in the bass figure's own rhythm.
#   bars 1-8 the growl and its answer | 9-16 THE NEXT RIFF (0:16) | 17-24 growl and answer again, fuller | 25-40 the next riff twice, the second time in two voices | 41-48 only water, bells and the tune, and round
from band import *
OUT=sys.argv[1]; NB=48; S=Song(123,NB,.12); i=S.i; put=S.put
RIFF=((0,1.8,1),(2,2.1,.7),(6,1.8,.9),(8,2.5,.72),(12,1.8,.85),(14,2.0,.62)); isB=lambda b: 9<=b<=16 or 25<=b<=40
ROOTA=['A#1','C2','A1','D2']; ROOTB=['D2','A#1','F2','C2']; STEPB=['C2','C2','E2','C2']      # (the next riff's bass takes a step towards the next chord on its last note)
PADA=[(0,12,['A#2','F3','A3','C4']),(12,20,['C3','G3','C4','E4']),(32,12,['A2','F3','A3','C4']),(44,20,['D3','F3','A#3','D4'])]; PADB=[(0,16,['D3','A3','C4','F4']),(16,16,['A#2','F3','A#3','D4']),(32,16,['F3','A3','C4','E4']),(48,16,['C3','G3','C4','E4'])]
TOPA=[(0,'F5'),(6,'A5'),(12,'E5'),(24,'G5'),(32,'A5'),(38,'C6'),(44,'D5'),(56,'F5')]
CALL=[(0,4,'F3'),(12,2.6,'F3'),(14.6,5,'E3'),(32,4,'F3'),(44,2.8,'F3'),(46.8,5,'D3'),(60,3.6,'C3')]
ANS=[(0,4,'F3'),(8,2,'F3'),(12,2.6,'G3'),(14.6,6.4,'A3'),(22,7,'G3'),(32,4,'A3'),(38,4,'C4'),(44,2.8,'A#3'),(46.8,5.6,'A3'),(54,3.4,'G3'),(58,5.6,'F3')]
B1=[(0,2,'A4'),(2,4,'D5'),(6,2,'C5'),(8,4,'A4'),(12,2,'F4'),(14,2,'G4'),(16,6,'A4'),(24,2,'G4'),(26,2,'F4'),(28,4,'D4'),(32,2,'A4'),(34,4,'C5'),(38,2,'A4'),(40,4,'G4'),(44,2,'F4'),(46,2,'E4'),(48,7,'G4'),(56,3,'E4'),(60,2,'C4'),(62,2,'E4')]
B2=[(0,2,'A4'),(2,4,'D5'),(6,2,'C5'),(8,4,'A4'),(12,2,'C5'),(14,2,'D5'),(16,6,'F5'),(24,3,'D5'),(28,4,'C5'),(32,2,'A4'),(34,4,'C5'),(38,2,'D5'),(40,4,'C5'),(44,4,'A4'),(48,6,'G4'),(54,2,'A4'),(56,3,'G4'),(60,4,'E4')]
UNDER={'A4':'F4','D5':'A4','C5':'A4','F4':'D4','G4':'E4','E4':'C4','D4':'A#3','F5':'A#4','C4':'G3'}      # (the second voice)
LOWB=[(0,14,'D3'),(16,14,'F3'),(32,14,'C3'),(48,14,'E3'),(64,14,'F3'),(80,14,'D3'),(96,14,'A3'),(112,14,'G3')]
# ── the pulse: a round bass, and the same figure knocked on a pipe an octave up, wrapped in cloth ──
for b in range(1,NB+1):
    q4=(b-1)%4
    for s,l,v in RIFF:
        if 41<=b<=48 and s not in(0,6): continue
        r=note((STEPB if s==14 else ROOTB)[q4] if isB(b) else ROOTA[q4]); d=(l if not 41<=b<=48 else 5)*S.st; n=int((d+.16)*SR); t=np.arange(n)/SR; f=float(hz(r)); g=adsr(n,.010,.30,.6,.06,d); put('sub',i(b,s),(np.sin(2*np.pi*f*t)+.20*np.sin(4*np.pi*f*t)+.07*np.sin(6*np.pi*f*t))*g*v)
        n=int(.7*SR); t=np.arange(n)/SR; f2=f*2; q=np.interp(b,[1,9,17,25,40,41,48,49],[.7,1.1,.8,1.15,1.15,.5,.5,.7]); x=np.sin(2*np.pi*f2*t)*np.exp(-t/.20)+.42*q*np.sin(2*np.pi*f2*2*t)*np.exp(-t/.10)+.16*q*np.sin(2*np.pi*f2*3.93*t)*np.exp(-t/.045)+.05*np.sin(2*np.pi*f2*8.1*t)*np.exp(-t/.02); put('knock',i(b,s)+int(rg.normal(0,.0012)*SR),x*np.minimum(1,t/.003)*v*rg.uniform(.9,1.06)*(.6 if 41<=b<=48 else 1),1,(-.18,.18)[s%4==0])
    c=(b-1)%8                                # a heartbeat, not a kick
    if 3<=b<=40:
        for s,v in((0,1),(6,.62),(10,.75)):
            if c==7 and s==10: continue
            n=int(.34*SR); t=np.arange(n)/SR; put('beat',i(b,s),np.sin(2*np.pi*np.cumsum(46+34*np.exp(-t/.03))/SR)*np.exp(-t/.095)*np.minimum(1,t/.004)*v); S.K.append((i(b,s),v))
    busy=isB(b) or 17<=b<=24
    for s in range(0,16):                    # relays, ticking over
        if s in((2,6,10,14) if b%2 else (2,7,10,13)): put('relay',i(b,s),relay(rg.uniform(.35,.8),rg.integers(3)),1,rg.choice([-.7,-.35,.4,.75]))
        if busy: put('relay',i(b,s),shake((.05,.16,.30,.16)[s%4],.016,4800),1,.3)
    if busy and c!=7: put('rim',i(b,4),rim(.4),1,-.1); put('rim',i(b,12),rim(.5),1,.1)
# ── the chords, held, opening and shutting slowly: the owner's, then the next riff's ──
for b0 in range(1,NB+1,4):
    for s,l,ns in(PADB if isB(b0) else PADA):
        n=int((l*S.st+2.2)*SR); t=np.arange(n)/SR; x=np.zeros((2,n)); fc=np.interp(b0,[1,5,9,13,17,25,33,37,41,45],[480,620,1000,1050,760,1100,1300,1250,430,560])
        for p in ns: x+=supersaw(np.full(n,float(hz(note(p)))),.11,5,1.0)
        put('pad',i(b0+s//16,s%16),filt(x,fc*(1+.22*np.sin(2*np.pi*.11*(t+b0*1.7+s*S.st))),.7)*adsr(n,.35,1,1,.8,l*S.st))
    if not isB(b0):
        for s,p in TOPA:                     # their top notes, small and glassy
            if b0 in(1,) and s%12: continue
            put('glass',i(b0+s//16,s%16),bell(note(p),.4,.9),1,rg.uniform(-.6,.6))
# ── THE TUNE: the horn a long way down (0:17's growl), and near it a soft key an octave up, so that an iPad's speakers say it too ──
def horn(b0,ev,lv=1,bars=4.4,bus='call'):
    n=int(bars*S.bar*SR); m,a=line(S,ev,n,0,.07,.10); a=smooth(a,co(60),co(240)); f=hz(m); x=saw(f*1.003,.1)+saw(f*.997,.6)+.5*np.sin(2*np.pi*np.cumsum(f)/SR); y=filt(x,300+640*a,1.6)+.5*filt(x,820,3,1)*a; put(bus,i(b0),np.tanh(y*.9)*a*lv)
def key(b0,ev,oct=12,lv=1,bus='key',pn=0):
    for s,l,p in ev: s0=int(s//16); q=s-16*s0; j=i(b0+s0,int(q))+int((q%1)*S.st*SR); put(bus,j,ep(note(p)+oct,max(l,2)*S.st+.25,.6*lv*(1 if s%16 in(0,2) else .85)*rg.uniform(.94,1.05),.7),1,pn); put(bus,j,bell(note(p)+oct,.10*lv,.5),1,-pn if pn else .2)
for b0,h,k in((1,.8,.8),(17,1,1),(41,.45,.9)): horn(b0,CALL,h); key(b0,CALL,12,k)
for b0,h,k in((5,.95,1),(21,1,1),(45,.55,.95)): horn(b0,ANS,h); key(b0,ANS,12,k)
for b0,e,lv in((9,B1,.97),(13,B2,1),(25,B1,1),(29,B2,1.02),(33,B1,1.02),(37,B2,1.05)):
    key(b0,e,0,lv,'riff')
    if b0>=33: key(b0,[(s,l,'E4' if p=='A4' and 32<=s<48 else UNDER[p]) for s,l,p in e],0,.6,'riff2',.5)
def breath(b0,ev,lv):        # the riff sung under its breath, down the tunnel with the horn
    n=int(4.5*S.bar*SR); m,a=line(S,ev,n,0,.03,.12); a=smooth(a,co(30),co(160)); f=hz(m); ph=2*np.pi*np.cumsum(f)/SR; put('air2',i(b0),(np.sin(ph)+.25*np.sin(2*ph)+.3*filt(saw(f,.2),900+700*a,.8))*a*lv)
for b0,e,lv in((9,B1,.6),(13,B2,.8),(25,B1,.8),(29,B2,.9),(33,B1,1),(37,B2,1)): breath(b0,e,lv)
for b0,lv in((9,.7),(25,.8),(33,1)): horn(b0,LOWB,lv,8.4)
# ── water, and a pipe struck now and then ──
WD=['A5','D6','F5','C6','A5','F6','D6','E5']; k=0
for q in range(0,NB*16,5):
    if rg.random()<(.40 if isB(q//16+1) else .62): put('drip',i(q//16+1,q%16),drip(note(WD[k%8]),rg.uniform(.35,1)),1,rg.uniform(-.85,.85))
    k+=1
for b,s,f,p in((4,14,294,.6),(8,8,220,.4),(16,14,294,.6),(24,8,392,-.4),(32,14,294,.6),(40,8,147,0),(44,14,440,-.5),(48,8,220,-.4)): put('clank',i(b,s),bw(clank(f,.8,.8),None,1800),1,p)
z=bw(np.stack([rg.standard_normal(S.N) for _ in(0,1)]),70,380); t=np.arange(S.N)/SR; S.B['air']=z*(1+.5*np.sin(2*np.pi*t/(S.bar*8)))+bw(np.stack([rg.standard_normal(S.N) for _ in(0,1)]),700,2200)*.10*(1+.8*np.sin(2*np.pi*t/(S.bar*16)+1))
# ── the mix ──
B=S.B; T=tunnel(4.2); d3=S.st*3; kd=S.duck(.16); P={}; W=[(17,24)]
P['sub']=fit(bw(B['sub'],30),-21.5,S,W)*(1-.35*kd); x=bw(B['knock'],90); P['knock']=fit(x*.8+delay(x,d3,.38,5,250,1800)*.5+conv(x,T)*.30,-22,S,W); P['beat']=fit(B['beat'],-24.5,S,W)
x=bw(B['pad'],130); P['pad']=fit(x*.7+conv(x,T)*.35,-23,S,W)*(1-.22*kd); x=B['glass']; P['glass']=fit(x*.25+delay(x,d3,.5,6,600,3500)*.7+conv(x,T)*.7,-31.5,S,W); x=bw(B['call'],120); P['call']=fit(x*.5+delay(x,d3,.38,5,250,1500)*.35+conv(x,T)*.6,-22.5,S,W)
def echo(x,dry,dl,tn): return x*dry+delay(x,d3,.36,5,350,2800)*dl+conv(x,T)*tn
P['key']=fit(echo(bw(B['key'],180),.8,.42,.45),-22,S,W); P['riff']=fit(echo(bw(B['riff'],180),.85,.38,.38),-20.3,S,[(25,32)]); P['riff2']=fit(echo(bw(B['riff2'],180),.6,.4,.5),-26.5,S,[(33,40)]); P['air2']=fit(echo(bw(B['air2'],220),.4,.4,.75),-24.5,S,[(25,32)])
x=B['drip']; x=x+delay(x,d3,.42,5,500,5000)*.7; P['drip']=fit(x*.45+conv(x,T)*.8,-30.5,S,[(1,NB)]); x=B['relay']; P['relay']=fit(x*.6+conv(x,T)*.5,-36,S,[(1,NB)]); x=B['rim']; P['rim']=fit(x*.15+conv(bw(x,300,2800),T)*1.0,-32,S,W); x=B['clank']; P['clank']=fit(x*.2+conv(bw(x,150),T)*1.0,-35,S,[(1,NB)]); P['air']=fit(B['air'],-36,S,[(1,NB)])
if __name__=='__main__': finish(S,P,OUT,-20,.6)
