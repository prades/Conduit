# THE CASINO'S SONG, INSIDE OUT (the owner, 2026-12-29, with a recording, "word"). Draft 1 (a funk riff, a kit of its own) refused: "Ok dont use Lenny krabitz as a ref [...] Look study dream pop/ shoe gaze I have the perfect setup go back
# to my song"; "Music [theory] tempo, the airy static"; and still "No vocals".
#   python casino.py rec.wav out.wav        120 a minute, 56 bars, 112 s, goes round      (rec.wav: from its first sound, 28 bars, played through twice, always in front)
# THE OWNER'S: the song: the whole recording, its drums, its tempo, its chords, D E A G, each struck on the "and" after the beat. No drum is added and no chord changed.
# STUDIED (dream pop, shoegaze): the drums stay steady and plain; the blur is the song's own guitars through fuzz into a reverb that runs backwards; chords strummed with a hand always leaning on the guitar's arm; high strings left ringing; it grows
# by getting wider and thicker, not by more parts; the bass alone says where the harmony is.
# THE THEORY: A, E and F# belong to all four chords, so they ring from end to end and each chord opens as it passes under them: D(add9), E(sus4 add9), A(6), G(maj7 6). The tune over them only steps, F# E D C# B, and lands on the third or the
# seventh. Everything added moves at half the speed of theirs, in long breaths of four bars, so the song's own beat floats.
import sys
from plucks import *
from scipy.ndimage import median_filter
from scipy import signal
IN,OUT=sys.argv[1:3]; S=Song(120,56,0,tail=9); st=S.st; i=S.i; put=S.put; rg=np.random.default_rng(31); t=np.arange(S.N)/SR
# ── theirs, twice through ──
rec=sf.read(IN,always_2d=True)[0].T; L=S.L//2; X=np.zeros((2,S.N))
for k in range(2): y=rec[:,:L].copy(); y[:,-300:]*=np.linspace(1,0,300); X[:,k*L:k*L+y.shape[1]]+=y
# its ringing part without its drums: what lasts in time against what does not
def ringing(x):
    o=[]
    for c in x: f,_,Z=signal.stft(c,SR,nperseg=4096,noverlap=3072); A=np.abs(Z); h=median_filter(A,(1,31)); p=median_filter(A,(31,1)); o.append(signal.istft(Z*(h**2/(h**2+(1.6*p)**2+1e-12)),SR,nperseg=4096,noverlap=3072)[1][:x.shape[1]])
    return np.stack([np.pad(q,(0,x.shape[1]-q.size)) for q in o])
one=np.zeros((2,L+2*SR)); one[:,:min(L,rec.shape[1])]=rec[:,:L]; RG=ringing(one); RING=np.zeros((2,S.N))
for k in range(2): m=min(RG.shape[1],S.N-k*L); RING[:,k*L:k*L+m]+=RG[:,:m]
# ── the room: a reverb that runs backwards (it swells, and stops), a long one, and the arm of the guitar: a pitch that always leans ──
def back(sec,lo,hi,seed): r=np.random.default_rng(seed); n=int(sec*SR); u=np.arange(n)/n; y=bw(r.standard_normal((2,n)),lo,hi)*(u**2.4)*np.minimum(1,(1-u)/.05); return y/np.sqrt((y**2).sum())
def arm(x,cents,rate,ph=0.0):      # both ears lean, not together
    n=x.shape[1]; u=np.arange(n)/SR; d=cents/1200*np.log(2)/(2*np.pi*rate); j=np.arange(n,dtype=float)
    return np.stack([np.interp(j-(d*(1+np.sin(2*np.pi*rate*u+ph+c*1.3))+.004)*SR,j,x[c],left=0) for c in(0,1)])
def octave(x,w=2646):              # the same, an octave up: two reading heads that run at twice the speed and take turns
    n=x.shape[1]; j=np.arange(n,dtype=float); o=np.zeros_like(x)
    for h in(0,.5): p=((j/w+h)%1); src=j-(1-p)*w; o+=np.stack([np.interp(src,j,q,left=0) for q in x])*np.sin(np.pi*p)**2
    return o
def grit(x,d): x=x*db(-16-lufs(x)); return np.tanh(x*d)*.7+.3*np.tanh(x*d*.35)
H1=back(1.1,180,4200,5); H2=reverb_ir(6.5,300,8200,.04); H3=reverb_ir(2.4,350,9000,.02)
g=grit(bw(RING,140,3400),5); w=conv(g,H1); w=arm(w,24,.5); WASH=chorus(w,14,5,.23,.6)
SHIM=conv(octave(bw(RING,350,2600)),H2); SHIM=arm(SHIM,10,.31,1.1)
# ── two guitars, one an ear: the four chords with the three ringing strings on top, strummed slowly up and down, fuzz, the arm, then backwards into the room ──
@nb.njit(cache=True)
def string(f,n,loss,b,x0):
    N=44100.0/f-b; k=int(N); fr=N-k; y=np.zeros(n); m=x0.size
    for j in range(n):
        v=x0[j] if j<m else 0.0
        if j>k+2: a=y[j-k]*(1-fr)+y[j-k-1]*fr; c=y[j-k-1]*(1-fr)+y[j-k-2]*fr; v+=loss*((1-b)*a+b*c)
        y[j]=v
    return y
def pick(m,sec,b,hi,r): n=int(sec*SR); e=bw(np.concatenate([r.uniform(-1,1,int(.007*SR)),np.zeros(int(.01*SR))]),130,hi); return string(float(hz(m)),n,.9992,b,e)
VO={'D':'D3 A3 D4 F#4 A4 E5','E':'E3 B3 E4 F#4 A4 E5','A':'A2 E3 C#4 F#4 A4 E5','G':'G2 D3 B3 F#4 A4 E5'}; PUSH=[(2,'D'),(30,'E'),(34,'A'),(50,'G')]
at=lambda q: [c for s,c in PUSH if s<=q][-1] if q>=2 else 'G'
STR={}
def strum(c,up,ear):
    k=(c,up,ear,int(rg.integers(2)))
    if k not in STR:
        r=np.random.default_rng(abs(hash(k))%9973); n=int(1.9*SR); x=np.zeros(n); ms=[note(p) for p in VO[c].split()]
        for z,m in enumerate(ms[::-1] if up else ms):
            y=pick(m+r.normal(0,.035),1.9,.36,3600,r); j=int(z*.011*SR); x[j:]+=y[:n-j]*(1 if not up else .8)
        STR[k]=x*np.minimum(1,(n-np.arange(n))/(.4*SR))
    return STR[k]
for b in range(1,57):
    for s in(2,6,10,14):
        q=((b-1)%4)*16+s; c=at(q); push=q in(2,30,34,50)
        for ear,p in((0,-.9),(1,.9)): put('gtr',i(b,s)+int(rg.uniform(0,.012)*SR)+ear*int(.013*SR),strum(c,s in(6,14) and not push,ear),1 if push else .62,p)
G=S.B['gtr']; e=grit(bw(G,90,2600),7); e=bw(e,120,2900); GL=arm(e,38,.5,.4)*.35+arm(conv(e,H1),46,.5)*1.0; GL=chorus(GL,12,4.5,.19,.5)
# ── the three ringing strings, picked very softly, an echo of a beat and a half ──
for b in range(1,57):
    for s,m,p in((0,'A4',-.5),(3,'E5',.5),(6,'F#5',-.2),(10,'E5',.6),(13,'A5',-.6)) if b%2 else ((2,'F#5',.4),(6,'E5',-.5),(9,'A4',.2),(12,'A5',.6)):
        put('ring',i(b,s)+int(rg.uniform(0,.01)*SR),pick(note(m),2.4,.40,5200,rg)*np.minimum(1,(int(2.4*SR)-np.arange(int(2.4*SR)))/(.5*SR)),rg.uniform(.7,1),p)
# ── the tune: one string held with a bow of electricity, no pick, sliding; long notes, all of them steps ──
def ev(Q): return [(float(a),float(l),n) for a,l,n in (e.split() for e in Q.split(','))]
T1=ev('2 26 F#5,30 4 E5,34 16 C#5,50 14 D5,66 16 F#5,82 12 A5,94 4 F#5,98 16 E5,114 8 D5,122 6 B4'); T2=ev('2 16 A5,18 16 F#5,34 16 A5,50 14 B5,66 14 A5,80 14 F#5,94 4 E5,98 10 E5,108 6 F#5,114 14 D5')
def bow(b0,E,oc,g):
    n=int((8*16*st+1.2)*SR); m,a=line(S,E,n,oc,.09,.13); u=np.arange(n)/SR; f=hz(m+.04*np.sin(2*np.pi*.5*u)); e=smooth(a,co(260),co(420)); x=saw(f,.1)+.7*saw(f*1.003,.6)+.6*np.sin(2*np.pi*np.cumsum(f)/SR); put('bow',i(b0),np.tanh(filt(x,500+1700*e,.8)*1.5)*e,g)
bow(13,T1,0,.9); bow(21,T2,0,1); bow(33,T1,0,.9); bow(41,T2,0,1); bow(41,T1,1,.3)
# ── a deep note under their low string, nothing more, walking up to the next chord ──
for b in range(1,57,4):
    for s,l,m in((2,27,'D2'),(30,4,'E2'),(34,14,'A1'),(48,2,'G#1'),(50,12,'G1'),(62,4,'C#2')): n=int((l*st+.12)*SR); u=np.arange(n)/SR; f=float(hz(note(m))); put('deep',i(b,s),np.tanh((np.sin(2*np.pi*f*u)+.25*np.sin(4*np.pi*f*u))*1.1)*adsr(n,.05,1,1,.07,l*st))
# ── the air: static as breath: it draws in over two bars, lets go over two, fuller as each chord comes; a few grains of dust ──
nz=np.random.default_rng(9).standard_normal((2,S.N)); pk=np.stack([sum(bw(q,None,f,1)*a for f,a in((900,3.2),(3500,1.6),(12000,1))) for q in nz]); br=.5-.5*np.cos(2*np.pi*(t/(4*S.bar)-.02)); br=.35+.65*br**1.5; fc=2600+5200*br
AIR=np.stack([filt(bw(q,900,13000),fc*(1+.12*c),.9,1) for c,q in enumerate(pk)])*br; AIR=AIR+np.roll(AIR[::-1],int(.021*SR),1)*.5
k=rg.integers(0,S.N,int(S.N/SR*9)); D=np.zeros((2,S.N)); D[rg.integers(0,2,k.size),k]=rg.normal(0,1,k.size)*rg.pareto(2.5,k.size).clip(0,4); D=bw(D,1500,9000); D=D+conv(D,H3)*.6
# ── how it grows: layers let in and let go like breath, theirs never under them ──
BL=[(21,28),(41,48)]; c=S.curve
wv=c([(1,.35),(5,.55),(12.5,.7),(13,.8),(21,1),(28.5,1),(29,.6),(32,.7),(33,.9),(41,1.12),(49,1.1),(53,.8),(57,.35)],500); gv=c([(1,0),(8.5,0),(12.8,.35),(13,.6),(20.5,.75),(21,1),(28.6,1),(29.6,.12),(32.5,.3),(33,.75),(41,1.1),(48.8,1.1),(52,.5),(56,0),(57,0)],250)
rv=c([(1,.5),(5,1),(28,1),(29,1.25),(33,1),(49,1),(57,.6)],400); sv=c([(1,.2),(9,.5),(21,1),(29,1.2),(33,.8),(41,1.15),(49,1.2),(57,.3)],500); av=c([(1,.98),(5,.8),(13,.62),(28,.62),(29,1.5),(32.5,1.1),(33,.6),(48,.6),(53,.9),(57,.98)],400)
M={}
halo=conv(bw(X,1800,9000),H3); M['rec']=fit(X,-17.6,S,[(5,28)]); M['halo']=fit(halo,-30,S,[(5,28)])
M['wash']=fit(bw(WASH,150),-24,S,BL)*wv; M['shim']=fit(bw(SHIM,600),-30,S,BL)*sv; M['gtr']=fit(peak(bw(GL,170),420,-3,.8),-22.8,S,BL)*gv
y=chorus(bw(S.B['ring'],300),9,3,.3,.5); y=y+pingpong(y,st*6,.55,8,400,5200)*.8; M['ring']=fit(y*.6+conv(y,H2)*.7,-28,S,BL)*rv
y=S.B['bow']; y=y+pingpong(y,st*6,.5,6,300,3800)*.45; y=arm(y*.5+conv(y,H1)*.45+conv(bw(y,250),H2)*.7,14,.5); M['bow']=fit(y,-24.3,S,BL)
M['deep']=fit(S.B['deep'],-27,S,BL)*c([(1,0),(5,.4),(13,.9),(28.8,1),(29.2,.3),(33,1),(49,1),(57,0)],200)
M['air']=fit(AIR,-30.5,S,BL)*av/.62; M['dust']=fit(D,-40,S,BL)*av/.62
if __name__=='__main__': finish(S,M,OUT,-16,.84)
