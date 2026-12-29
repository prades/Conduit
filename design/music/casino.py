# THE CASINO'S SONG, CARRIED ON (the owner, 2026-12-29, with a recording, "word": "This needs a fluid static rock vibe to fit the rocky casino"; "Carry the feel of the song into its next logical steps"; "Lenny Kravitz style with the
# dream pop feel"; "No vocals"). A way of playing, no tune of anyone's.
#   python casino.py rec.wav out.wav        120 a minute, 64 bars, 128 s, goes round      (rec.wav: from its first sound, 28 bars)
# THE OWNER'S: the whole recording: D for two bars, a quick E, A, G, each struck on the "and" after the beat (sixteenths 2, 30, 34, 50 of 64), its drums, the small bright notes over them.
# THE AGENT'S, the next steps: (1-8) theirs, tuned in through radio static; (9-16) a fuzz riff on their pushes, dry drums under theirs; (17-24) the riff whole, and a sliding guitar's tune; (25-32) THE LIFT: their chords seen from below, B minor
# seven, G, F sharp minor, E minor under the same recording, clean guitars in deep water; (33-40) theirs under water, the guitar alone, static; (41-48) the riff builds again; (49-56) the lift with the drums whole; (57-64) riff, solo, and out.
# No voice anywhere. Fluid: a phaser, a chorus, notes that slide. Static: a radio between stations, some of it cut to the sixteenths as a shaker.
import sys
from plucks import *
IN,OUT=sys.argv[1:3]; S=Song(120,64,.05,tail=7); st=S.st; i=S.i; put=S.put; rg=np.random.default_rng(88); r0=np.random.default_rng(3)
IN_=lambda b,*R: any(a<=b<=c for a,c in R)
RIFF=lambda b: IN_(b,(9,24),(41,48),(57,63)); LIFT=lambda b: IN_(b,(25,32),(49,56)); FULL=lambda b: IN_(b,(17,32),(45,63)); UNDER=lambda b: 33<=b<=40
def ev(L): return [(k,float(a),float(l),n) for k,t in enumerate(L) for a,n,l in (e.split() for e in t.split(','))]
# ── a guitar string, a fuzz box, a small amplifier ──
@nb.njit(cache=True)
def string(f,n,loss,b,x0):
    N=44100.0/f-b; k=int(N); fr=N-k; y=np.zeros(n); m=x0.size
    for j in range(n):
        v=x0[j] if j<m else 0.0
        if j>k+2: a=y[j-k]*(1-fr)+y[j-k-1]*fr; c=y[j-k-1]*(1-fr)+y[j-k-2]*fr; v+=loss*((1-b)*a+b*c)
        y[j]=v
    return y
def pickd(m,n,loss,b,hi,r): e=bw(np.concatenate([r.uniform(-1,1,int(.005*SR)),np.zeros(int(.01*SR))]),120,hi); return string(float(hz(m+r.normal(0,.03))),n,loss,b,e)
def fuzz(x,d): y=np.tanh(x*d)+.35*np.tanh(x*d*2.4+.35); y=bw(bw(y,75),None,4300,3); return peak(peak(peak(y,420,-3,.9),950,3,.9),2700,3.5,.9)
MEM={}
def riffnote(m,l,k):       # the note, its fifth now and then, and its octave through the same box: the octave is what makes it snarl
    q=int(rg.integers(2)); K=(m,l,k,q)
    if K not in MEM:
        r=np.random.default_rng(abs(hash(K))%99991); n=int((l*st+.06)*SR); x=pickd(m,n,.9965,.3,3800,r)+.55*pickd(m+12,n,.996,.25,4600,r); t=np.arange(n)/SR; y=fuzz(x,24)*np.minimum(1,(n-np.arange(n))/(.03*SR)); MEM[K]=y
    return MEM[K]
RF=ev(['2 D2 2.6,5 D2 .9,6 F#2 1.8,8 A2 1.8,10 C3 .9,11 B2 .9,12 A2 1.4,14 D3 1.8','0 C3 1.6,2 A2 2.4,6 D2 .8,7 D2 .8,8 F#2 1.6,10 G2 .9,11 F#2 .9,12 D2 1.6,14 E2 2.9',
        '2 A2 2.6,5 A2 .9,6 C#3 1.8,8 E3 1.8,10 D3 .9,11 C#3 .9,12 A2 1.6,14 A2 .8,15 G#2 .8','0 A2 1.2,2 G2 2.6,5 G2 .9,6 B2 1.8,8 D3 1.8,10 F3 .9,11 D3 .9,12 B2 .9,13 G2 .8,14 C3 .8,15 C#3 .8'])
bassl=[]
def bassn(b,s,l,m,v=1.0):
    n=int((l*st+.05)*SR); t=np.arange(n)/SR; K=('b',m,l)
    if K not in MEM: r=np.random.default_rng(m*7); x=pickd(m,n,.9982,.42,2600,r); x=np.tanh(x*7)*.55+np.sin(2*np.pi*float(hz(m))*t)*.6*np.exp(-t/1.2); MEM[K]=bw(x,None,2300)*np.minimum(1,t/.002)*np.minimum(1,(n-np.arange(n))/(.035*SR))
    put('bass',i(b,s),MEM[K],v)
for b in range(1,65):
    for k,s,l,p in RF:
        if k!=(b-1)%4 or not RIFF(b): continue
        m=note(p); early=IN_(b,(9,12),(41,42)); v=1 if s in(2,6,8,14) else .82
        if early and s not in(2,5,6,14): continue
        if FULL(b):
            for side,w in((0,-.8),(1,.8)): put('riff',i(b,s)+side*int(.011*SR)+int(rg.uniform(0,.004)*SR),riffnote(m,l,side),v,w)
        else: put('small',i(b,s),riffnote(m,l,0),v,-.25)
        bassn(b,s,l,m if m>=33 else m+12,v) if m<=52 else None
    if LIFT(b):
        r=note(('B1','G1','F#1','E1')[(b-1)%4]); r+=12 if r<28 else 0; [bassn(b,s,l,r+o,v) for s,l,o,v in((2,3.6,0,1),(6,1.6,0,.7),(8,1.8,12,.8),(11,1.6,7,.7),(14,1.8,12,.8))]
# ── the clean guitars: their chords' notes, plucked round and round, then into deep water ──
UP={'D':'A3 D4 F#4 A4 C#5 F#5','A':'A3 C#4 E4 A4 B4 E5','G':'G3 B3 D4 A4 B4 D5','Bm':'B3 D4 F#4 A4 C#5 F#5','Gm7':'B3 D4 F#4 A4 D5 F#5','F#m':'A3 C#4 E4 A4 C#5 E5','Em':'B3 D4 F#4 G4 B4 F#5'}
def clean(m,l,v): r=np.random.default_rng(int(rg.integers(4))*100+m); n=int((l+1.6)*SR); t=np.arange(n)/SR; x=pickd(m,n,.9989,.38,5200,r); return np.tanh(x*2.2)*.6*np.exp(-t/1.5)*np.minimum(1,(n-np.arange(n))/(.2*SR))*v
for b in range(5,65):
    k=(b-1)%4; c=('Bm','Gm7','F#m','Em')[k] if LIFT(b) else ('D','D','A','G')[k]; h=[note(p) for p in UP[c].split()]; g=.5 if b<9 else .6 if RIFF(b) else 1
    if b>62: continue
    pat=(0,3,1,4,2,5,3,4) if LIFT(b) or UNDER(b) or b<9 else (None,5,None,4,None,None,3,4)
    for z,q in enumerate(pat):
        if q is None: continue
        put('clean',i(b,2*z),clean(h[q],2*st,g*(1 if z in(1,4) else .75)),1,(-.55,.5)[z%2])
        if LIFT(b) or UNDER(b): put('shim',i(b,2*z),clean(h[q]+12,2*st,g*.8),1,(.7,-.7)[z%2])
# the swells: chords with no pick in them, let in slowly by the volume knob
def swell(b,ms,L,g):
    n=int((L*st+.8)*SR); t=np.arange(n)/SR; e=adsr(n,.55,1,1,.5,L*st)
    for q,m in enumerate(ms): f=np.full(n,float(hz(m)))*2**(.12*np.sin(2*np.pi*.7*t+q)/12); put('swell',i(b),np.tanh(filt(supersaw(f,.10,4,.9),900+900*np.sin(np.pi*np.clip(t/(L*st),0,1)),.7)*1.6)*e,g)
for b in range(17,63):
    if LIFT(b) or UNDER(b): c=(('Bm','Gm7','F#m','Em') if LIFT(b) else ('D','D','A','G'))[(b-1)%4]; swell(b,[note(p) for p in UP[c].split()][:4],16,1 if LIFT(b) else .8)
# ── the lead: one long string, slid from note to note, the arm of the guitar leaning on it ──
TA=ev(['0 A4 6,6 B4 2,8 D5 6,14 E5 2','0 F#5 9,10 E5 2,12 D5 4','0 E5 4,4 C#5 4,8 E5 6,14 D5 2','0 B4 6,6 D5 2,8 A4 8','0 A4 4,4 D5 4,8 F#5 6,14 A5 2','0 B5 6,6 A5 2,8 F#5 8','0 E5 3,3 F#5 3,6 E5 2,8 C#5 8','0 D5 6,6 B4 2,8 D5 4,12 E5 4'])
TB=ev(['0 D5 6,6 C#5 2,8 F#5 8','0 A5 10,10 F#5 2,12 D5 4','0 E5 6,6 C#5 2,8 A4 8','0 B4 4,4 D5 4,8 F#5 8','0 D5 4,4 F#5 4,8 B5 8','0 A5 6,6 B5 2,8 D6 8','0 C#6 6,6 A5 2,8 E5 8','0 G5 4,4 F#5 4,8 E5 4,12 C#5 4'])
SO=ev(['2 D5 1,3 E5 1,4 F#5 2,6 A5 4,10 B5 1,11 A5 1,12 F#5 2,14 E5 2','0 F#5 3,3 E5 1,4 D5 2,6 B4 2,8 D5 1,9 E5 1,10 F#5 1,11 A5 1,12 B5 4','0 C#6 6,6 B5 1,7 A5 1,8 E5 2,10 F#5 1,11 E5 1,12 C#5 2,14 E5 2','0 D5 2,2 B4 2,4 D5 1,5 E5 1,6 G5 2,8 B5 6,14 C6 2',
       '0 D6 8,8 C6 1,9 A5 1,10 C6 1,11 A5 1,12 F#5 2,14 A5 2','0 B5 2,2 D6 4,6 E6 2,8 D6 4,12 B5 2,14 A5 2','0 C#6 4,4 E6 8,12 C#6 2,14 A5 2'])
def lead(bus,b0,E,bars,oct,fz,br,glide,g):
    n=int((bars*16*st+.6)*SR); m,a=line(S,[(k*16+s,l*.97,p) for k,s,l,p in E if k<bars],n,oct,glide,.16); t=np.arange(n)/SR; m=m+.05*np.sin(2*np.pi*.9*t)
    f=hz(m); x=saw(f,.2)+.8*saw(f*1.004,.6)+.35*saw(f*.5,.1); e=smooth(a,co(16),co(140)); x=filt(x,np.clip(500+br*e,0,9000),.9)
    if fz: x=fuzz(x,5)*.8
    put(bus,i(b0),x*e,g)
lead('lead',17,TA,8,0,True,3200,.045,1); lead('lead',25,TB,8,0,False,2600,.07,1.05); lead('alone',33,TA,8,0,False,1700,.10,1); lead('lead',49,TB,8,0,True,3000,.06,1); lead('lead',57,SO,7,0,True,4300,.035,1.1); lead('lead',49,TB,8,1,False,2400,.06,.35)
# ── the kit: a small dead room, felt on the snare; it sits inside theirs ──
KK=kick(.16,50,.9,2.2); SN=snare(.95); HC=[hat(False,q) for q in(.96,1.0,1.05)]; HO=hat(True,1.0); TM={m:tom(note(m),.22) for m in('D3','A2','F#2','D2')}
def tamb(v): n=int(.12*SR); t=np.arange(n)/SR; return (bw(rg.standard_normal(n),6500)*.6+sum(np.sin(2*np.pi*f*t+q) for q,f in enumerate((6900,8300,9700,11800)))*.12)*np.minimum(1,t/.001)*np.exp(-t/.032)*v
def kk(b,s,v=1): put('kick',i(b,s),KK,v); S.K.append((i(b,s),v))
def fillr(b): [put('tom',i(b,s),TM[m],v,p) for s,m,v,p in((8,'D3',.8,-.4),(9,'D3',.5,-.4),(10,'A2',.85,-.1),(11,'A2',.55,-.1),(12,'F#2',.9,.2),(13,'F#2',.6,.2),(14,'D2',1,.4),(15,'D2',.8,.4))]
for b in range(5,64):
    c=(b-1)%4; big=FULL(b); last=b%8==0
    if b<9: [put('hat',i(b,s),HC[rg.integers(3)],.12+.03*(b-5),.25) for s in range(0,16,2)]; continue
    if UNDER(b):
        if b>=37: kk(b,0,.6); [put('hat',i(b,s),HC[0],.05+.03*(b-37),.25) for s in range(0,16,2)]
        if b==40: [put('snare',i(b,s),SN,.08+.05*z) for z,s in enumerate(range(4,16))]
        continue
    for s,v in(((0,1),(2,.7),(7,.55),(8,.95),(10,.75)) if RIFF(b) else ((0,1),(6,.6),(8,.9),(11,.5))): kk(b,s,v) if not(last and s>8) else None
    for s in(4,12): put('snare',i(b,s),SN,1 if big else .8,.02) if not(last and s==12 and big) else None
    for s,v in((3,.10),(7,.16),(9,.13),(15,.18)): put('ghost',i(b,s),SN*.6,v,.05)
    for s in range(16):
        if s%2==0: put('hat',i(b,s),HO if s==14 and big else HC[rg.integers(3)],(.34 if s%4==0 else .24)*(1 if big else .8),.25)
        if big: put('tamb',i(b,s),tamb((.20,.09,.34,.12)[s%4]*rg.uniform(.85,1.1)),1,-.4)
    if last and big: fillr(b)
for b in(17,25,41,49,57): put('fx',i(b),crash(2.6),.9)
for b,l in((17,1),(25,1),(41,2),(49,1)): z=riser(l*S.bar); put('fx',i(b)-z.shape[1],z,.35)
# ── static: a radio between stations ──
n=S.N; t=np.arange(n)/SR; nz=rg.standard_normal((2,n)); fc=1500*2**(1.5*np.sin(2*np.pi*t/9.7)+.6*np.sin(2*np.pi*t/2.3)); hiss=np.stack([filt(nz[c],fc*(1+.1*c),1.6,1) for c in(0,1)])
cr=np.zeros((2,n)); k=rg.integers(0,n,int(n/SR*26)); cr[rg.integers(0,2,k.size),k]=rg.normal(0,1,k.size)*rg.pareto(2.2,k.size).clip(0,6); cr=bw(cr,900,9000)
wh=np.sin(2*np.pi*np.cumsum(900+700*np.sin(2*np.pi*t/7.1)+350*np.sin(2*np.pi*t/1.9))/SR)*np.maximum(0,np.sin(2*np.pi*t/5.3))**6      # the whistle as it passes one
far=S.curve([(1,1),(3,.75),(5,.25),(9,.12),(16,.12),(16.9,.7),(17,.06),(24,.06),(24.9,.5),(25,.10),(32,.12),(33,.55),(36,.35),(39,.5),(40.9,1),(41,.12),(48.9,.6),(49,.08),(62,.08),(63,.4),(65,1)],25)
air=(hiss*.5+cr*1.6+wh*.05)*far
gate=np.zeros(n)
for b in range(9,63):
    if UNDER(b): continue
    for s in range(16): a=i(b,s); m=int(st*.45*SR); gate[a:a+m]=(.9,.25,.55,.35,.15,.3,1,.3)[s%8]
cut=bw(hiss,1800,9500)*smooth(gate,co(1.2),co(9))
# ── fluid: a phaser, four notches that drift ──
@nb.njit(cache=True)
def phs(x,c,fb):
    z=np.zeros(4); y=np.zeros(x.size); last=0.0
    for j in range(x.size):
        v=x[j]+fb*last
        for q in range(4): o=-c[j]*v+z[q]; z[q]=v+c[j]*o; v=o
        last=v; y[j]=x[j]+v
    return y*.6
def phase(x,rate,fb=.35): t=np.arange(x.shape[1])/SR; return np.stack([phs(x[c],(lambda w:(1-w)/(1+w))(np.tan(np.pi*600*2**(1.5*np.sin(2*np.pi*rate*t+c*.9))/SR)),fb) for c in(0,1)])
# ── the mix ──
B=S.B; kd=S.duck(.10); H=reverb_ir(.7,300,6500,.008); HL=reverb_ir(5.5,320,7500,.03); M={}; ALL=[(17,24),(57,62)]; LI=[(25,32),(49,56)]
rec=sf.read(IN,always_2d=True)[0].T; one=28*S.bar*SR
def piece(a,c,at): f=int(.004*SR); y=rec[:,int((a-1)*S.bar*SR):int(c*S.bar*SR)].copy(); y[:,:f]*=np.linspace(0,1,f); y[:,-f:]*=np.linspace(1,0,f); X[:,i(at):i(at)+y.shape[1]]+=y
X=np.zeros((2,S.N)); piece(1,28,1); piece(21,24,29); X[:,i(29)-int(.6*S.bar*SR):i(29)]*=1; piece(5,28,33) if False else piece(5,12,33); piece(5,24,41); piece(25,28,61)
low=S.curve([(1,1),(8.98,1),(9,.55),(24.98,.55),(25,0),(32.98,0),(33,.8),(40.98,.8),(41,.55),(48.98,.55),(49,0),(56.98,0),(57,.55),(62.9,.55),(63,1),(65,1)],12)     # (their low strings step back where the riff or the lift's bass has the floor)
lo=bw(X,None,190,2); hi=X-lo; X=hi+lo*low
fc=S.curve([(1,1400),(3,2600),(4.9,16000),(32.9,16000),(33,520),(37,800),(40.5,4500),(41,16000),(64,16000),(64.6,3000),(65,1400)],40); wet=np.stack([filt(q,fc,.8) for q in X]); sel=S.curve([(1,1),(4.8,1),(5,0),(32.9,0),(33,1),(40.9,1),(41,0),(63.9,0),(64.2,1),(65,1)],20); X=X*(1-sel)+wet*sel
M['rec']=fit(X,-19,S,[(5,8)])*S.curve([(1,1.25),(8.9,1.25),(9.1,1),(65,1)])*(1-.10*kd)
y=B['riff']; y=comp(y*db(-14-lufs(y)),-15,3,6,90); M['riff']=fit(phase(y,.17,.25)*.45+y*.7+conv(y,H)*.14,-20.3,S,ALL); y=B['small']; y=bw(y,220,3300); M['small']=fit(y+conv(y,H)*.25,-22,S,[(13,16)])
y=B['bass']; y=comp(y*db(-14-lufs(y)),-16,3.5,8,120); M['bass']=fit(bw(y,38),-21,S,ALL+LI)*(1-.38*kd)
y=chorus(phase(bw(B['clean'],180),.11,.45),12,4.5,.33,.6); y=y+pingpong(y,st*3,.45,6)*.5; M['clean']=fit(y*.8+conv(y,HL)*.7,-23.5,S,LI)
y=chorus(bw(B['shim'],500),14,5,.25,.7); M['shim']=fit(y*.12+conv(y,HL),-27.5,S,LI)*(1-.2*kd)
y=chorus(phase(bw(B['swell'],170,5200),.09,.4),13,5,.21,.6); M['swell']=fit(y*.6+conv(y,HL)*.8,-25,S,LI)*(1-.3*kd)
y=B['lead']; y=y+pingpong(y,st*3,.40,6)*.45; M['lead']=fit(y+conv(bw(y,300),HL)*.55,-21.2,S,ALL); y=chorus(phase(B['alone'],.13,.4),12,4,.3,.6); y=y+pingpong(y,st*6,.5,6)*.55; M['alone']=fit(y*.7+conv(y,HL)*.9,-21.8,S,[(33,40)])
M['kick']=fit(B['kick'],-22.5,S,ALL); y=B['snare']; M['snare']=fit(np.tanh((y+conv(y,H)*.35)*1.3),-23.5,S,ALL); y=B['ghost']; M['ghost']=fit(bw(y,200,7000),-33,S,ALL); M['hat']=fit(B['hat'],-30.5,S,ALL); M['tamb']=fit(B['tamb'],-32.5,S,ALL); y=B['tom']; M['tom']=fit(y+conv(y,H)*.3,-22.5,S,[(24,24)])
M['fx']=fit(B['fx']+conv(B['fx'],HL)*.3,-31,S,ALL+LI); M['air']=fit(air,-27.5,S,[(1,3),(39,40)]); M['cut']=fit(cut,-34,S,ALL)
if __name__=='__main__': finish(S,M,OUT,-15,.86)
