# "WATERFALL", the vending machine's song, helped along (the owner, 2026-12-29: "make it sound like a little more Poppy and more like Japanese city pop and hip-hop Lofi"). Their recording plays all the
# way through, under everything (its lowest notes handed to a bass guitar that plays the same ones); round it: an electric piano, bass, clipped guitar, strings, a soft brass, a hook in the room their chords leave.
#   python waterfall.py rec.wav out.wav      (rec.wav: 60 bars at 80, from its first sample)
from band import *
from scipy.signal import lfilter
s=Song(80,60,swing=.10,tail=6); W=s.st; r=np.random.default_rng(80)
CH=[('A#1','Bbmaj9',('D4','F4','A4','C5'),None),('F1','Fmaj9',('E4','G4','A4','C5'),('C2',('E4','G4','A4','D5'))),('G1','Gm9',('A#3','F4','A4','D5'),('A#1',('F4','A4','C5','D5'))),('F1','Fmaj9',('E4','G4','A4','C5'),('A1',('E4','G4','C5','D5')))]
def ch(b): return CH[(b-1)%4]
N=note
def inn(b,*R): return any(a<=b<=z for a,z in R)
# ── the parts ──
def lead(m,l,v,sc=0):
    n=int((l+.35)*SR); t=np.arange(n)/SR; f0=float(hz(m)); vb=np.clip((t-.22)/.3,0,1)*.13*np.sin(2*np.pi*5.2*t); f=f0*2**((vb-.35*np.exp(-t/.018))/12)
    x=.5*saw(f*1.0018,.1)+.5*saw(f*.9982,.6)+.55*np.sin(2*np.pi*np.cumsum(f)/SR); x=filt(x,900+f0*1.7+2600*v*np.exp(-t/.16),.75); return x*adsr(n,.014,.25,.72,.09,l)*v
def tine(m,l,v):           # the glassy electric piano of 1983: two bent sines, a bell on the strike
    n=int((l+1.3)*SR); t=np.arange(n)/SR; f=float(hz(m)); a=np.sin(2*np.pi*f*t+(.9*v*np.exp(-t/.5)+.1)*np.sin(2*np.pi*f*1.002*t)); b=np.sin(2*np.pi*f*.9985*t+1.1*v*np.exp(-t/.05)*np.sin(2*np.pi*f*14*t)); e=np.minimum(1,t/.002)*np.exp(-t/1.5); k=int(l*SR); e[k:]*=np.exp(-(t[k:]-t[k])/.12); return (a+.7*b)*e*v
def bassn(m,l,v,pop=0):
    n=int((l+.09)*SR); t=np.arange(n)/SR; f=hz(m)*(1+.012*np.exp(-t/.012)); x=.62*saw(f,.2)+.75*np.sin(2*np.pi*np.cumsum(f)/SR); x=filt(x,(260 if not pop else 700)+(1100+2600*pop)*v*np.exp(-t/(.07 if not pop else .05)),1.1); c=bw(r.standard_normal(n),1400,5200)*np.exp(-t/.004)*(.10+.5*pop); return np.tanh((x+c)*1.3)*adsr(n,.003,.35,.7 if not pop else .25,.045,l)*v
def gtr(m,l,v):            # a string plucked and damped
    n=int((l+.12)*SR); f=float(hz(m)); p=int(SR/f); ex=np.zeros(n); ex[:p]=bw(r.standard_normal(p*3),300,5200)[p:p*2]; a=np.zeros(p+2); a[0]=1; a[p]=-.5*.994; a[p+1]=-.5*.994; y=lfilter([1],a,ex); t=np.arange(n)/SR; return y/(np.abs(y).max()+1e-9)*np.where(t<l,1,np.exp(-(t-l)/.018))*v
def brass(m,l,v):
    n=int((l+.2)*SR); t=np.arange(n)/SR; f=np.full(n,float(hz(m)))*2**(-.25*np.exp(-t/.03)/12); x=supersaw(f,.10,5,.6); return filt(x,350+3300*v*np.minimum(1,t/.045)*np.exp(-t/.4),.9)*adsr(n,.02,.3,.6,.08,l)*v
def hat(v,op=0): n=int((.32 if op else .07)*SR); t=np.arange(n)/SR; return bw(r.standard_normal(n),7000,14500)*np.exp(-t/(.10 if op else .016))*np.minimum(1,t/.001)*v
def tom(m,v): n=int(.5*SR); t=np.arange(n)/SR; f=float(hz(m))*(1+.9*np.exp(-t/.05)); return np.tanh((np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.16)+.12*bw(r.standard_normal(n),500,5000)*np.exp(-t/.05))*1.5)*v
def lofik(): k=kick(.17,50,.4,1.7); return bw(k,None,3200)
def lofis(): a=snare(.8); return bw(a,150,6200)*.9
K=lofik(); SN=lofis(); SP=[snap(1) for _ in range(3)]
hum=lambda a=.006: int(r.normal(0,a)*SR)
for b in range(1,61):
    root,_,v,h2=ch(b); g=(b-5)%8; quiet=b<5; brk=inn(b,(37,44)); chor=inn(b,(21,36),(45,58)); last=b>58; R=N(root); nx=ch(b+1 if b<60 else 1); R2=N(h2[0]) if h2 else R; v2=h2[1] if h2 else v
    # the electric piano: a chord as the bar opens, two short ones, the turn they play on the fourth beat
    hits=[(0,5.5,.8,v),(6,1.2,.42,v),(10,1.0,.36,v),(12,3.4,.66,v2)] if not quiet else [(0,11,.55,v),(12,4,.42,v2)]
    if brk: hits=[(0,5,.8,v),(5,.8,.35,v),(7,3.5,.55,v),(12,3.4,.62,v2)]
    if b in (36,60): hits=[(h[0],h[1],h[2],('D4','G4','A4','C5')) if h[0]<12 else h for h in hits]      # (the hook comes home to F there: no seventh against it)
    for st,l,vel,V in hits:
        for j,p in enumerate(V): s.put('ep',s.i(b,st)+int(j*.007*SR)+hum(.003),ep(N(p),l*W,vel*(1 if j else .85),.75),1,(j-1.5)*.12)
    if quiet: continue
    # the bass guitar: their notes, with the octave popped between
    if not last:
        pat=[(0,2.6,R,.95,0),(3,.8,R,.5,0),(6,.7,R+12,.6,1),(8,1.6,R,.75,0),(10,.8,R+7,.6,0),(12,1.7,R2,.9,0),(14,.6,R2+12,.55,1),(15,.8,N(nx[0])+(1 if N(nx[0])<R2 else -1),.6,0)] if chor else [(0,4.2,R,.9,0),(7,.8,R,.5,0),(8,2.4,R+7 if g%2 else R,.65,0),(12,2.6,R2,.85,0)]
        for st,l,p,vel,po in pat: s.put('bass',s.i(b,st),bassn(p,l*W,vel,po))
    else: s.put('bass',s.i(b,0),bassn(R,6*W,.7))
    # the beat: dusty and a hair late, never busy
    if not last:
        for st,a in ([(0,1),(7,.55),(10,.8)] if not brk else [(0,.9),(10,.6)]): i=s.i(b,st); s.put('kick',i,K,a); s.K.append((i,a))
        for st in (4,12): s.put('snare',s.i(b,st)+int(.011*SR),SN,.9 if not brk else .6); s.put('snare',s.i(b,st)+int(.004*SR),SP[b%3],.55 if chor else .25)
        if chor and b%2==0: s.put('snare',s.i(b,15),SN,.16)
        for k in range(0,16,1 if chor else 2): s.put('hat',s.i(b,k)+hum(.0025),hat((.5 if k%4==2 else .3 if k%2==0 else .13)*(1 if not brk else .6)),1,.25)
        if chor: s.put('hat',s.i(b,14),hat(.32,1),1,.25)
    # the clipped guitar, sixteenths with holes in them
    if inn(b,(13,36),(45,58)):
        for st,vel in ((2,.5),(3,.28),(5,.42),(7,.55),(9,.3),(11,.5),(13,.34),(14,.5)):
            V=v if st<12 else v2
            for j,p in enumerate(V[1:]): s.put('gtr',s.i(b,st)+int(j*.004*SR),gtr(N(p)+(12 if j==0 else 0),(.55 if st!=7 else 1.4)*W,vel),1,-.55)
    if chor:
        for j,p in enumerate(v):      # strings, high and still
            n=int(16.6*W*SR); t=np.arange(n)/SR; x=supersaw(np.full(n,float(hz(N(p)+(12 if j<2 else 0)))),.13,5,1); s.put('str',s.i(b),bw(x,350,3800)*adsr(n,.35,1,.9,.4,15.4*W),.5)
        if b%4 in (0,2):
            for st,l in ((8,.7),(10,2.2)) if b%4==0 else ((10,1.4),):
                for j,p in enumerate(v[1:]): s.put('brass',s.i(b,st),brass(N(p),l*W,.6),1,(j-1)*.3)
# THE HOOK, in the gap their chords leave: [(step, length, note)] over eight bars
H1=[(2,2,'A5'),(4,2,'C6'),(6,3,'D6'),(9,1,'C6'),(10,2,'A5'),(12,3.6,'F5'),(16,3.6,'G5'),(20,2,'A5'),(22,2,'G5'),(24,3.8,'E5'),(28,2,'C5'),(30,2,'E5'),
    (32,3,'F5'),(35,1,'G5'),(36,2,'A5'),(38,3,'A#5'),(41,1,'A5'),(42,2,'F5'),(44,3.6,'D5'),(48,3,'E5'),(51,1,'F5'),(52,2,'G5'),(54,5,'C6'),(60,2,'G5'),(62,2,'A5')]
H2=[(66,2,'A5'),(68,2,'C6'),(70,3,'D6'),(73,1,'F6'),(74,2,'D6'),(76,3.8,'C6'),(80,3,'A5'),(83,1,'G5'),(84,2,'A5'),(86,2,'C6'),(88,3.8,'G5'),(92,2,'E5'),(94,2,'G5'),
    (96,3,'A#5'),(99,1,'A5'),(100,2,'G5'),(102,2,'F5'),(104,2,'D5'),(106,2,'F5'),(108,3.8,'A5')]
E1=[(112,6,'G5'),(120,2,'E5'),(122,2,'G5'),(124,2,'A5'),(126,2,'C6')]; E2=[(112,3,'G5'),(115,1,'A5'),(116,7,'F5')]
def play(bus,b,ev,f,v,oct=0,p=0,third=False):
    sc=[N(k) for k in ('F4','G4','A4','A#4','C5','D5','E5')]; dia=sorted({q+12*o for q in sc for o in range(-1,3)})
    for st,l,k in ev:
        m=N(k)+12*oct; m=dia[dia.index(m)-2] if third else m; s.put(bus,s.i(b,st)+int(.006*SR),f(m,l*W*.95,v*(1 if st%4==0 or l>2 else .85)),1,p)
for b,e,full in ((21,E1,0),(29,E2,1),(45,E1,1),(53,E2,2)):
    ev=H1+H2+e
    play('lead',b,ev,lead,.8); play('tine',b,ev,tine,.5,0,.2)
    if full: play('lead2',b,ev[len(H1):] if full==1 else ev,lead,.55,0,-.35,True)
    if full==2: play('bell',b,ev,lambda m,l,v: bell(m,v,.5),.35,1,.3)
# what answers their chords before the hook, and the piano alone in the middle
VS=[(4,2,'C5'),(6,2,'D5'),(8,4,'F5'),(22,2,'G5'),(24,1.5,'E5'),(26,3,'C5'),(36,2,'D5'),(38,2,'F5'),(40,4,'A5'),(54,2,'G5'),(56,2,'E5'),(58,4,'D5')]
play('tine',5,[e for e in VS if e[0]>20],tine,.42,0,.2); play('tine',13,VS,tine,.5,0,.2); play('tine',17,VS[:9]+[(52,2,'E5'),(54,2,'G5'),(56,2,'A5'),(58,2,'C6'),(60,3.5,'D6')],tine,.55,0,.2)
BR=[(2,1,'F5'),(3,1,'G5'),(4,3,'A5'),(8,1,'C6'),(9,1,'A5'),(10,3,'G5'),(18,2,'E5'),(20,2,'G5'),(22,4,'C5'),(34,1,'D5'),(35,1,'F5'),(36,2,'A5'),(38,3,'C6'),(42,1.5,'A#5'),(44,4,'A5'),(50,2,'G5'),(52,1,'A5'),(53,1,'G5'),(54,2,'E5'),(56,4,'C5'),
    (66,1,'F5'),(67,1,'A5'),(68,3,'D6'),(72,1,'C6'),(73,1,'A5'),(74,4,'F5'),(82,2,'G5'),(84,2,'A5'),(86,5,'E5'),(98,1,'F5'),(99,1,'G5'),(100,2,'A#5'),(102,2,'A5'),(104,4,'D5'),(114,2,'C5'),(116,2,'E5'),(118,2,'G5'),(120,2,'A5'),(122,2,'C6'),(124,3.5,'E6')]
play('solo',37,BR,lambda m,l,v: ep(m,l,v,1.1),.75)
for b in (20,44): [s.put('fill',s.i(b,k),tom(m,v),1,p) for k,m,v,p in ((12,57,.6,-.4),(13,57,.4,-.2),(14,52,.65,.1),(15,45,.8,.4))]
for b in (13,21,37,45): [s.put('spark',s.i(b,-6+j),bell(N(p)+12,.3*(j+3)/8,.6),1,-.6+.24*j) for j,p in enumerate(('F4','A4','C5','E5','G5','C6'))]
for b in (5,21,29,45,53): n=int(1.9*SR); t=np.arange(n)/SR; s.put('crash',s.i(b),pan(bw(r.standard_normal(n),4200,13000)*np.exp(-t/.5),0),.5)
# ── the tape, the room, the mix ──
def tape(x,d=.0011): t=np.arange(x.shape[1]); w=(d*np.sin(2*np.pi*.55*t/SR)+d*.25*np.sin(2*np.pi*5.7*t/SR)+d*1.4)*SR; return np.stack([np.interp(t-w,t,c) for c in x])
def chorus(x,d=.004): t=np.arange(x.shape[1]); return np.stack([.7*c+.6*np.interp(t-(d+.0022*np.sin(2*np.pi*.7*t/SR+q))*SR,t,c) for c,q in zip(x,(0,2.2))])
B=s.B; rec,_=sf.read(sys.argv[1],always_2d=True); rec=rec.T; X=np.zeros((2,s.N)); X[:,:s.L]=rec[:,:s.L]; X[:,s.L:]=rec[:,:s.N-s.L]*0
full=[(21,36)]; low=bw(X,None,125); low=bw(low,None,125); keep=s.curve([(1,1),(4.9,1),(5,.32),(58.9,.32),(59,.8),(61,1)]); X=X-low+low*keep; X=X+.9*bw(X,2600,9000)      # (its bottom to the bass guitar; a little more light on top)
dk=s.duck(.10); D=lambda a: 1-a*dk
hall=reverb_ir(1.9,300,6500); P={}
def send(x,g): return conv(x,hall)*g
P['rec']=fit(X,-20.0,s,full)*D(.12)
op=s.curve([(1,2.0),(4.8,2.0),(5,1),(59,1),(61,2)]); P['rec']*=op; P['ep']=op*fit(chorus(tape(B['ep'])),-26.2,s,full)*D(.22); P['bass']=fit(B['bass'],-23.0,s,full)*D(.35); P['kick']=fit(B['kick'],-25,s,full); P['snare']=fit(B['snare'],-28.5,s,full); P['hat']=fit(B['hat'],-34,s,full)
P['gtr']=fit(chorus(bw(B['gtr'],320,5200),.006),-31.5,s,full); P['str']=fit(tape(B['str']),-33,s,full)*D(.3); P['brass']=fit(B['brass'],-34,s,full)
ld=fit(chorus(B['lead'],.005),-23.3,s,full); P['lead']=ld; P['tine']=fit(chorus(B['tine']),-28,s,full); P['lead2']=fit(B['lead2'],-30.5,s,[(33,36)]); P['bell']=fit(B['bell'],-33,s,[(53,60)]); P['solo']=fit(chorus(tape(B['solo'])),-24.5,s,[(37,44)])
P['fill']=B['fill']*.13; P['spark']=B['spark']*.10; P['crash']=B['crash']*.05
P['echo']=delay(P['lead']+P['solo']*.8+P['tine']*.6,W*3,.36,5)*.55; P['room']=fit(conv(P['lead']*.8+P['tine']+P['solo']+P['snare']*.6+P['ep']*.5+P['str']+P['brass']+P['spark']*2+P['gtr']*.6,hall),-31.5,s,full)
n=s.N; cr=np.zeros(n); q=r.integers(0,n,int(n/SR*9)); cr[q]=r.normal(0,1,q.size)*r.random(q.size)**3; P['dust']=pan(bw(cr,900,7000)*.45+bw(r.standard_normal(n),500,5000)*.004,.1)
if __name__=='__main__': P={k:shelf(v,4500,2.0) for k,v in P.items()}; finish(s,P,sys.argv[2],-18.5)
