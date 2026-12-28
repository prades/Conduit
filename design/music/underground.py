# THE UNDERGROUND'S SONG: the owner's "Needs Beginning" (GarageBand, 123 beats a minute, one minute) as background music, one plain tune. The owner, 2026-12-28: "needs beginning might be the underground song [...]
# should be more underground themed"; "I only like the first part of needs beginning"; "I like the part at :17"; "it needs to be like kind of in the background"; "it never breaks into that next riff. Can you complete
# it?"; of the version before this: "It's too flittery, and the noises, the liquid noises in the back, I don't like those too much. I like the idea of it, but the sound itself is bad, and the melody's like all
# over the place. I want it to be more recognizable."
#   python underground.py out.wav      48 bars, 93.7 s, goes round. Nothing is taken from the recording but its notes; every sound is made by syn.py and band.py.
# Theirs, from bars 1-16: the bass figure (sixteenths 1 3 7 9 13 15) on B flat, C, A, D, the chords F, C, F, B flat, and the phrase of 0:17, F . F-E . F . F-D . C. Theirs left out: the lead of bars 17-32.
# WRITTEN HERE (the agent's, to approve): the phrase's second ending, up to A; and THE NEXT RIFF on D minor, B flat, F, C: A, G, F falling to D, the same three notes every two bars.
#   bars 1-8 the phrase twice | 9-16 THE NEXT RIFF (0:16) | 17-24 the phrase | 25-32 the riff | 33-40 the bass and the water, the phrase far off | 41-48 the riff in two voices, and round
# ONE VOICE plays the tune from end to end. No bells, no echoes in time, no ticking: what moves is the bass and the tune.
from band import *
OUT=sys.argv[1]; NB=48; S=Song(123,NB,.12); i=S.i; put=S.put
RIFF=((0,1.8,1),(2,2.1,.62),(6,1.8,.85),(8,2.5,.66),(12,1.8,.8),(14,2.0,.55)); isB=lambda b: 9<=b<=16 or 25<=b<=32 or b>=41; quiet=lambda b: 33<=b<=40
ROOTA=['A#1','C2','A1','D2']; ROOTB=['D2','A#1','F2','C2']
PADA=[(0,12,['A#2','F3','A3','C4']),(12,20,['C3','G3','C4','E4']),(32,12,['A2','F3','A3','C4']),(44,20,['D3','F3','A#3','D4'])]; PADA2=PADA[:3]+[(44,20,['D3','F3','A3','D4'])]
PADB=[(0,16,['D3','F3','A3','D4']),(16,16,['A#2','F3','A#3','D4']),(32,16,['F3','A3','C4','F4']),(48,16,['C3','G3','C4','E4'])]
CALL=[(0,9,'F4'),(12,2,'F4'),(14,13,'E4'),(32,9,'F4'),(44,2,'F4'),(46,12,'D4'),(60,4,'C4')]
CALL2=[(0,9,'F4'),(12,2,'F4'),(14,13,'E4'),(32,9,'F4'),(44,2,'F4'),(46,10,'G4'),(58,6,'A4')]
HOOK=[(0,8,'A4'),(8,4,'G4'),(12,4,'F4'),(16,11,'D4'),(28,4,'F4'),(32,8,'A4'),(40,4,'G4'),(44,4,'F4'),(48,13,'G4')]
HOOK2=[(0,8,'A4'),(8,4,'G4'),(12,4,'F4'),(16,8,'D5'),(24,8,'C5'),(32,8,'A4'),(40,4,'G4'),(44,4,'F4'),(48,8,'G4'),(56,7,'E4')]
UNDER={'A4':'F4','G4':'E4','F4':'D4','D4':'A#3','D5':'A#4','C5':'A4','E4':'C4'}
# ── the bass: the owner's figure, round and soft; a breath of its octave, so that an iPad's speakers say it ──
for b in range(1,NB+1):
    r=note((ROOTB if isB(b) else ROOTA)[(b-1)%4])
    for s,l,v in RIFF:
        if quiet(b) and s in(2,8,14): continue
        d=(l+(1.6 if quiet(b) else .3))*S.st; n=int((d+.2)*SR); t=np.arange(n)/SR; f=float(hz(r)); x=np.sin(2*np.pi*f*t)+.34*np.sin(4*np.pi*f*t)+.13*np.sin(6*np.pi*f*t)*np.exp(-t/.12)+.05*np.sin(8*np.pi*f*t)*np.exp(-t/.06); put('bass',i(b,s),x*adsr(n,.016,.35,.55,.09,d)*v)
    for s,v in(((0,1),(6,.6)) if not quiet(b) and b>4 else ((0,.8),) if b<=4 else ()):      # a heartbeat, and in the riff one low knock a bar, down the tunnel
        n=int(.4*SR); t=np.arange(n)/SR; put('beat',i(b,s),np.sin(2*np.pi*np.cumsum(45+30*np.exp(-t/.035))/SR)*np.exp(-t/.11)*np.minimum(1,t/.006)*v); S.K.append((i(b,s),v))
    if isB(b) or 17<=b<=24: n=int(.3*SR); t=np.arange(n)/SR; put('knock',i(b,8),(np.sin(2*np.pi*170*t)*np.exp(-t/.05)+.35*np.sin(2*np.pi*263*t)*np.exp(-t/.03)+bw(rg.standard_normal(n),300,1400)*np.exp(-t/.02)*.25)*np.minimum(1,t/.004))
# ── the chords, held ──
for b0 in range(1,NB+1,4):
    for s,l,ns in(PADB if isB(b0) else PADA2 if b0 in(5,21,37) else PADA):
        n=int((l*S.st+1.8)*SR); t=np.arange(n)/SR; x=np.zeros((2,n)); fc=np.interp(b0,[1,9,17,25,33,41,45],[430,640,520,700,380,760,700])
        for p in ns: x+=supersaw(np.full(n,float(hz(note(p)))),.07,5,1.0)
        put('pad',i(b0+s//16,s%16),filt(x,np.full(n,float(fc)),.6)*adsr(n,.40,1,1,.7,l*S.st))
# ── THE TUNE: one voice, a soft muted horn, its octave under it ──
def voice(b0,ev,lv=1,bus='tune',bars=4.6,oct=0):
    n=int(bars*S.bar*SR); m,a=line(S,ev,n,oct,.030,.10); a=smooth(a,co(38),co(210)); f=hz(m); ph=2*np.pi*np.cumsum(f)/SR
    y=filt(saw(f*1.0018,.1)+saw(f*.9982,.6),420+1150*a**1.5,.75)*.62+.55*np.sin(ph)+.16*np.sin(2*ph); y=y+.30*np.sin(ph/2); put(bus,i(b0),np.tanh(y*.75)*a*(.86+.14*a)*lv)
for b0,e,lv in((1,CALL,.92),(5,CALL2,.96),(9,HOOK,1),(13,HOOK2,1),(17,CALL,.96),(21,CALL2,1),(25,HOOK,1.03),(29,HOOK2,1.03),(41,HOOK,1.03),(45,HOOK2,1.05)): voice(b0,e,lv)
for b0,e in((33,CALL),(37,CALL2)): voice(b0,e,1,'far')
for b0,e in((41,HOOK),(45,HOOK2)): voice(b0,[(s,l,UNDER[p]) for s,l,p in e],1,'under')
# ── water: a drop is a bubble shut under the surface. Its size alone sets its note and how fast it dies, and its note bends up as it closes; not tuned, not in time, now and then ──
def bubble(r,v): f=3.0/r; d=.13/r+.0072*r**-1.5; n=int(min(.35,7/d)*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*f*(t+.5*.10*d*t*t))*np.exp(-d*t)*np.minimum(1,t/.0006)*v
at=1.7
while at<S.N/SR-1.0:
    j=int(at*SR); p=rg.uniform(-.7,.7); v=rg.uniform(.45,1); r=rg.uniform(.0036,.0062); put('drop',j,bw(rg.standard_normal(int(.004*SR)),500,3000)*v*.10,1,p); put('drop',j+int(rg.uniform(.010,.022)*SR),bubble(r,v),1,p)
    if rg.random()<.4: put('drop',j+int(rg.uniform(.09,.17)*SR),bubble(r*rg.uniform(.62,.8),v*.4),1,p)
    at+=rg.uniform(2.6,5.2)
z=bw(np.stack([rg.standard_normal(S.N) for _ in(0,1)]),60,260); t=np.arange(S.N)/SR; S.B['air']=z*(1+.4*np.sin(2*np.pi*t/(S.bar*8)))
# ── the mix: the tune over everything, everything else under it ──
B=S.B; T=tunnel(4.2); R=reverb_ir(2.2,220,3800,.03); kd=S.duck(.10); P={}; W=[(25,32)]
P['bass']=fit(bw(B['bass'],30),-22.5,S,W)*(1-.25*kd); P['beat']=fit(B['beat'],-26,S,W); x=B['knock']; P['knock']=fit(x*.2+conv(bw(x,120,1800),T),-31,S,W); x=bw(B['pad'],120); P['pad']=fit(x*.8+conv(x,R)*.25,-24.5,S,W)*(1-.12*kd)
P['tune']=fit(bw(B['tune'],110),-18.6,S,W); x=P['tune']; P['tune']=x*.88+conv(x,R)*.20+conv(x,T)*.12
x=bw(B['far'],140,1500); P['far']=fit(x*.3+conv(x,T),-23.5,S,[(33,40)]); x=bw(B['under'],140); P['under']=fit(x*.85+conv(x,R)*.3,-25,S,[(41,48)])
x=B['drop']; P['drop']=fit(x*.30+conv(bw(x,None,2600),T)*.9,-35,S,[(1,NB)]); P['air']=fit(B['air'],-38,S,[(1,NB)])
if __name__=='__main__': finish(S,P,OUT,-20.3,.6)
