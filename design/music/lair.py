# THE UNDERGROUND'S SONG: the owner's "Lair" (GarageBand, 86 beats a minute, 8 bars), made over for the game: an outlaw robots' fight club under the lab. The owner, 2026-12-28: "Ok forget the underground track. I have
# another" ("Needs Beginning", underground.py, is not used); "Make it sweeter"; of that mix (sung, strings, warm chords: this file's first version): "It's kind of sounds like a love song now let's make it to where it
# just your ideas to make it match the games vibe". For the place, of the songs before: "kind of in the background", "too flittery", "more recognizable".
#   python lair.py out.wav      32 bars, 89.3 s, goes round. Nothing is taken from the recording but its notes; every sound is made by syn.py and band.py.
# Theirs: the bass B, F# G, B F#, G, A; the long notes F# E D B, one a bar, struck now by a rough synth in a robot's step (sixteenths 1 4 7 11 13); the small pairs an octave apart that answer them; the kick on 1, 6, 8
# and, every other bar, 11; the snare on 5 and 13; the clicks on 8 and 16. WRITTEN HERE (the agent's, to approve): THE RIFF, a low guitar creeping B D E F, E D B, the F the odd one out; the bare fifths under it all; every sound.
#   bars 1-4 the tune, low | 5-8 the beat | 9-16 THE RIFF | 17-24 the tune, rougher, over the riff's guitar held low | 25-28 the riff far down the tunnel | 29-32 the riff, all of it, and round. One tune at a time.
import numba as nb
from band import *
OUT=sys.argv[1]; NB=32; S=Song(86,NB,.18,9); i=S.i; put=S.put; far=lambda b: 25<=b<=28; riff=lambda b: 9<=b<=16 or b>=29
TUNE=['F#4','E4','D4','B3']; STEP=((0,1.0),(3,.62),(6,.8),(10,.66),(12,.74))
PAIR=[(1,'F#5'),(2,'F#4'),(15,'F#5'),(16,'F#4'),(30,'F#5'),(31,'F#4'),(46,'E5'),(47,'E4')]
BASS=[(0,12,'B1'),(12,2,'F#1'),(14,14,'G1'),(28,2,'B1'),(30,20,'F#1'),(50,8,'G1'),(58,6,'A1')]
CH=[(0,14,['B2','F#3']),(14,16,['G2','D3']),(30,20,['F#2','C#3']),(50,8,['G2','D3']),(58,6,['A2','E3'])]
RIFF=[(0,2.6,'B2'),(3,2.6,'D3'),(6,1.8,'E3'),(8,1.8,'F3'),(10,1.8,'E3'),(12,3.6,'D3'),(16,5.4,'B2'),(22,1.8,'A2'),(24,7.4,'B2'),(32,2.6,'F#3'),(35,2.6,'F#3'),(38,1.8,'E3'),(40,1.8,'D3'),(42,1.8,'E3'),(44,3.6,'D3'),(48,5.4,'B2'),(54,1.8,'A2'),(56,7.4,'B2')]
@nb.njit(cache=True)
def string(f,n,loss,b,x0):
    N=44100.0/f-b; k=int(N); fr=N-k; y=np.zeros(n); m=x0.size
    for j in range(n):
        v=x0[j] if j<m else 0.0
        if j>k+2: a=y[j-k]*(1-fr)+y[j-k-1]*fr; c=y[j-k-1]*(1-fr)+y[j-k-2]*fr; v+=loss*((1-b)*a+b*c)
        y[j]=v
    return y
# ── the beat: half time, dusty, a pipe struck under the snare ──
KK=kick(.22,47,.7,2.0); SN=bw(snare(.7),140,5600); CL=[hat(False,q) for q in(.96,1.0,1.05)]; OP=hat(True,.95)
for b in range(1,NB+1):
    if b<=4 or far(b): put('kick',i(b,0),KK,.75); S.K.append((i(b,0),.75))
    else:
        for s,v in((0,1),(5,.66),(7,.82))+(((10,.7),) if b%2==0 else ()): put('kick',i(b,s),KK,v); S.K.append((i(b,s),v))
        for s in(4,12): put('snare',i(b,s),SN,1,.03); put('pipe',i(b,s),clank(311 if s==4 else 294,.8,.10),1,.25)
        for s in range(0,16,2): put('hat',i(b,s),CL[rg.integers(3)],(.34,.62)[s%4==2]*rg.uniform(.9,1.08),.28)
        if b%2==0: put('hat',i(b,14),OP,.30,-.25)
        if b in(8,16,24): [put('tom',i(b,s),tom(m,.22),v,p) for s,m,v,p in((13,43,.7,-.4),(14,40,.8,0),(15,35,1,.4))]
    for s in(7,15): put('click',i(b,s),relay(.9,s%2+rg.integers(2)),1,(-.55,.55)[s==15])
# ── the bass: theirs, with a growl that opens and shuts in threes ──
for b0 in range(1,NB+1,4):
    n=int(4.3*S.bar*SR); t=np.arange(n)/SR; m,a=line(S,BASS,n,0,.030,0); a=smooth(a,co(8),co(80)); f=hz(m); ph=2*np.pi*np.cumsum(f)/SR; g=np.ones(n); w=np.zeros(n)
    for s,l,p in BASS: j=int(s*S.st*SR); u=np.arange(min(n-j,int(l*S.st*SR)))/SR; g[j:j+u.size]=.60+.40*np.exp(-u/.5); w[j:j+u.size]=np.exp(-u/.20)
    lfo=.5-.5*np.cos(2*np.pi*t/(3*S.st)); x=saw(f*1.004,.1)+saw(f*.996,.55); q=np.interp(b0,[1,5,9,13,17,21,25,29],[.45,.8,.30,.35,1.0,1.15,.2,.35]); put('growl',i(b0),np.tanh(filt(x,130+(520*w+260*lfo)*q,2.0)*1.5)*a*g); put('sub',i(b0),(np.sin(ph)+.22*np.sin(2*ph))*a*g)
# ── bare fifths, low and dark, like a generator two rooms away; one short chord thrown into the echo ──
for b0 in range(1,NB+1,4):
    for s,l,ns in CH:
        n=int((l*S.st+1.4)*SR); t=np.arange(n)/SR; x=np.zeros((2,n)); fc=np.interp(b0,[1,9,17,25,29],[380,300,560,280,320])
        for p in ns: x+=supersaw(np.full(n,float(hz(note(p)))),.16,5,1.0)
        put('drone',i(b0+s//16,s%16),filt(x,fc*(1+.25*np.sin(2*np.pi*.17*(t+s*S.st+b0))),1.1)*adsr(n,.20,1,1,.45,l*S.st))
for b in range(5,NB+1,2):
    if riff(b): continue
    n=int(.5*SR); t=np.arange(n)/SR; x=sum(saw(np.full(n,float(hz(note(p)))*d),rg.random()) for p in(('B3','D4','F#4') if b%4==1 else ('A3','D4','F#4')) for d in(.997,1.003)); put('stab',i(b,10),filt(x,300+1500*np.exp(-t/.06),1.4)*np.exp(-t/.10)*np.minimum(1,t/.003))
# ── THE TUNE, theirs, in a robot's step ──
def robot(b,p,q,oct=0,lv=1,bus='tune'):
    f=float(hz(note(p)+oct))
    for s,v in STEP:
        l=2.3 if s else 2.6; n=int((l*S.st+.10)*SR); t=np.arange(n)/SR; fr=f*(1-.03*np.exp(-t/.012)); x=saw(fr*1.002,.2)+.8*np.sign(np.sin(2*np.pi*np.cumsum(fr*.998)/SR))*.6+.5*np.sin(np.pi*np.cumsum(fr)/SR); put(bus,i(b,s),np.tanh(filt(x,380+2300*q*v*np.exp(-t/.11),2.2)*1.3)*adsr(n,.004,.25,.55,.05,l*S.st)*v*lv,1,(-.08,.08)[s in(3,10)])
for b in range(1,NB+1):
    if not riff(b) and not far(b): robot(b,TUNE[(b-1)%4],np.interp(b,[1,4,5,8,17,24],[.35,.5,.7,.8,1.0,1.25]))
    if b>=29: robot(b,TUNE[(b-1)%4],.5,0,.6,'tune2')
# ── THE RIFF: a guitar where nothing else plays (B3 to F#4), its own low octave under it ──
BANK={}
def pluck(p,sec,seed):
    r=np.random.default_rng(seed); n=int((sec+.3)*SR); t=np.arange(n)/SR; e=bw(np.concatenate([r.uniform(-1,1,int(.005*SR)),np.zeros(int(.01*SR))]),90,4200); y=string(float(hz(p)),n,.9965,.26,e); y=np.tanh(y*4.0)*.7+y*.8; y=peak(bw(bw(y,95),None,2700,2),340,3,.8); return y*np.where(t<sec,1,np.exp(-(t-sec)/.045))
def guitar(b0,ev,bus='gtr',lv=1):
    for s,l,p in ev:
        for o,g in((12,1),(0,.55)):
            K=(p,round(l,1),o,int(rg.integers(2)))
            if K not in BANK: BANK[K]=pluck(note(p)+o,l*S.st,(note(p)*31+int(l*10)*7+o+K[3]*977)%99991)
            put(bus,i(b0+int(s)//16,s%16),BANK[K]*g*(1 if s%8==0 else .86)*lv,1,(.18,-.12)[o>0])
for b0 in(9,13,29): guitar(b0,RIFF)
guitar(25,RIFF,'gfar')
for b0 in(17,21): guitar(b0,[(0,12,'B2'),(14,13,'G2'),(30,18,'F#2'),(50,7,'G2'),(58,5,'A2')],'glow')
# ── the small pairs: cold glass ──
def glass(m,v): n=int(1.6*SR); t=np.arange(n)/SR; f=float(hz(m)); return (np.sin(2*np.pi*f*t)*np.exp(-t/.40)+.45*np.sin(2*np.pi*f*2.76*t)*np.exp(-t/.12)+.20*np.sin(2*np.pi*f*5.4*t)*np.exp(-t/.05))*np.minimum(1,t/.0012)*v
for b0 in range(1,NB+1,4):
    for s,p in PAIR: put('glass',i(b0+s//16,s%16),glass(note(p),.8 if s in(2,16,31,47) else 1),1,.35 if s in(2,16,31,47) else -.35)
for b,sec,v in((9,1.3,.5),(17,1.3,.4),(29,2.2,.7)): c=crash(sec)[:,::-1]; put('fx',i(b)-c.shape[1],bw(c,None,5000)*np.linspace(0,1,c.shape[1])**2,v)
z=bw(np.stack([rg.standard_normal(S.N) for _ in(0,1)]),55,240); t=np.arange(S.N)/SR; S.B['air']=z*(1+.4*np.sin(2*np.pi*t/(S.bar*8)))
# ── the mix ──
B=S.B; T=tunnel(3.0); R=reverb_ir(.8,260,5200,.012); d3=S.st*3; kd=S.duck(.13); P={}; W=[(9,16)]; A=[(17,24)]
P['kick']=fit(bw(B['kick'],32),-23,S,W); x=B['snare']; P['snare']=fit(x+conv(x,R)*.22+conv(x,T)*.10,-25.5,S,W); P['pipe']=fit(B['pipe']*.4+conv(bw(B['pipe'],200,3500),T)*.8,-33,S,W); P['hat']=fit(bw(B['hat'],4500,11000),-34,S,W); P['tom']=fit(B['tom']+conv(B['tom'],T)*.3,-27,S,[(8,8),(16,16)]); x=B['click']; P['click']=fit(x*.6+conv(x,T)*.5,-37,S,W)
P['sub']=fit(bw(B['sub'],30),-22.5,S,W)*(1-.5*kd); P['growl']=fit(bw(B['growl'],70,2600),-23.5,S,A)*(1-.35*kd)*S.curve([(1,1),(8.9,1),(9.1,.62),(16.9,.62),(17.1,1),(24.9,1),(25.1,.62),(33,.62)],30); x=bw(B['drone'],90); P['drone']=fit(x+conv(x,R)*.2,-27,S,W)*(1-.35*kd); x=B['stab']; P['stab']=fit(x*.5+delay(x,d3,.46,5,350,1900)*.8+conv(x,T)*.3,-29.5,S,[(5,8),(17,24)])
x=bw(B['tune'],150); P['tune']=fit(x+delay(x,d3*2,.22,2,400,2200)*.25+conv(x,R)*.16+conv(x,T)*.06,-20.3,S,A); x=bw(B['tune2'],220); P['tune2']=fit(x*.8+conv(x,T)*.3,-28,S,[(29,32)])
x=bw(B['gtr'],80); P['gtr']=fit(x+conv(x,R)*.18+conv(bw(x,250),T)*.10,-19.2,S,W); x=B['gfar']; P['gfar']=fit(x*.22+conv(bw(x,140,2600),T),-22.5,S,[(25,28)]); x=bw(B['glow'],80); P['glow']=fit(x+conv(x,R)*.15,-26,S,A)
x=B['glass']; P['glass']=fit(x*.55+delay(x,d3,.34,3,700,3600)*.35+conv(x,T)*.6,-28,S,W); P['fx']=B['fx']*db(-20)+conv(B['fx'],T)*db(-30); P['air']=fit(B['air'],-39,S,[(1,NB)])
if __name__=='__main__': finish(S,P,OUT,-19.3,.62)
