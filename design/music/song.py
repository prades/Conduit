import sys, numpy as np, soundfile as sf
from syn import *
BPM=float(sys.argv[1]); OUT=sys.argv[2]; st=60/BPM/4; BAR=16*st; BARS=48; N=int((BARS*BAR+5)*SR)
db=lambda d:10**(d/20)
B={k:np.zeros((2,N)) for k in('drum','kick','bass','sub','pad','arp','pluck','lead','soft','choir','stab','fx')}
def add(bus,t,x,g=0.0):
    i=int(t*SR); x=np.stack([x,x]) if x.ndim==1 else x; n=min(x.shape[1],N-i)
    if n>0: B[bus][:,i:i+n]+=x[:,:n]*db(g)
# ── the tune, as written in the owner's track (sixteenths, four bars) ──
A_=[(0,14,'E5','G#5'),(24,4,'A5',0),(28,4,'G#5',0),(32,12,'E5','G#5'),(48,8,'B5',0),(56,4,'A5',0),(60,4,'G#5',0)]
B_=[(0,3,'E5',0),(4,3,'E5',0),(8,3,'E5',0),(12,2,'A5',0),(14,2,'E5','A4'),(16,3,'A5',0),(20,3,'F#5',0),(24,3,'E5',0),(28,2,'B4',0),(30,2,'B5','B4'),(32,3,'E5',0),(36,3,'E5',0),(40,3,'E5',0),(44,2,'A5',0),(46,2,'E5','A4'),(48,3,'A5',0),(52,3,'F#5',0),(56,3,'E5',0),(60,2,'B4',0),(62,2,'B5','B4')]
PL=[['E5','A4','E4','A4','E5','G#5','E5','G#4'],['E5','A4','E4','A4',None,'E5','E5','E5']]
CH=[('E',['E3','B3','E4','F#4']),('A',['E3','A3','C#4','G#4']),('C#',['G#3','C#4','E4','B4']),('AB',['A3','C#4','E4','B4'])]
ROOT={'E':'E1','A':'A1','C#':'C#2'}
def root(b,s=0,calm=False):
    c=CH[b%4][0] if not calm else ('E','A')[b%2]
    return ('B1' if s>=8 else 'A1') if c=='AB' else ROOT[c]
def line(seq,b0,reps,up=0,glide=.045,gate=1.0):      # one unbroken line: its pitch slides, its loudness breathes
    n=int(reps*64*st*SR)+SR; m=np.zeros(n); a=np.zeros(n); last=note(seq[0][2])
    for r in range(reps):
        for s,l,p,fr in seq:
            i=int((r*64+s)*st*SR); e=int((r*64+s+l*gate)*st*SR); k=note(p)+up; m[i:]=k; src=(note(fr)+up) if fr else last; q=int((.11 if fr else glide)*SR*3); q=min(q,n-i); tt=np.arange(q)/SR; m[i:i+q]=k+(src-k)*np.exp(-tt/((.11 if fr else glide)*.5)); a[i:e]=1; last=k
            u=np.arange(max(0,e-i))/SR; vib=np.clip((u-.28)/.3,0,1)*.13*np.sin(2*np.pi*5.4*u); m[i:e]+=vib
            d=int(.004*SR); a[max(0,i-d):i]*=.25
    return hz(m),smooth(a,co(7),co(70)),b0*BAR
def lead(seq,b0,reps,g,up=0,bright=5200,bus='lead',det=.13,sub=.45):
    f,a,t=line(seq,b0,reps,up); x=supersaw(f,det,7,.75,sub); x=np.tanh(filt(x,700+bright*(a**.6),.9)*1.3)*a; add(bus,t,bw(x,190),g)
def pluck1(m,acc=1.0,br=1.0):       # the bell of the original: hollow (odd harmonics), a drop of pitch as it is struck
    n=int(.55*SR); t=np.arange(n)/SR; f=hz(m)*(1+.55*np.exp(-t/.006)); ph=2*np.pi*np.cumsum(f)/SR; x=np.sin(ph)*np.exp(-t/.20)+.42*br*np.sin(3*ph)*np.exp(-t/.11)+.16*br*np.sin(5*ph)*np.exp(-t/.05)+.10*np.sin(2*ph)*np.exp(-t/.09); x[-400:]*=np.linspace(1,0,400); return x*acc
def pluck(b0,b1,g,br=1.0,alt=True):
    for b in range(b0,b1):
        for i,p in enumerate(PL[b%2]):
            if p: add('pluck',b*BAR+i*2*st,pan(pluck1(note(p),1 if i%4==0 else .78,br),(-.55 if i%2 else .55) if alt else 0),g)
ARPS={}
def arp(b0,b1,g,c0,c1,calm=False,oct=False):          # the rolling three notes (E B E / A E A), the cutoff opening from c0 to c1
    for b in range(b0,b1):
        for s in range(16):
            r=note(root(b,s,calm))+24; m=r+(0,7,12)[s%3]+(12 if oct and s%6>=3 else 0); q=(b-b0+s/16)/(b1-b0); fc=c0*(c1/c0)**q; key=(m,int(fc/60),s%4==0)
            if key not in ARPS:
                n=int(.26*SR); t=np.arange(n)/SR; x=saw(np.full(n,hz(m)*1.003),.1)+saw(np.full(n,hz(m)*.997),.6)+.5*np.sign(np.sin(2*np.pi*hz(m)*t)); x=svf(x,fc*(.35+1.9*np.exp(-t/.045)),1.5,0)*np.exp(-t/.10)*(1.0 if s%4==0 else .72); x[-300:]*=np.linspace(1,0,300); ARPS[key]=x*.4
            add('arp',b*BAR+s*st,pan(ARPS[key],(-.7,.0,.7)[s%3]),g)
def pad(b0,b1,g,c0,c1,calm=False,bus='pad'):
    for b in range(b0,b1):
        ns=CH[b%4][1] if not calm else (['E3','B3','E4','F#4'],['E3','A3','E4','G#4'])[b%2]; n=int((BAR+.9)*SR); x=np.zeros((2,n))
        for p in ns: x+=supersaw(np.full(n,float(hz(note(p)))),.16,5,1.0)
        q0=(b-b0)/(b1-b0); q1=(b+1-b0)/(b1-b0); fc=np.linspace(c0*(c1/c0)**q0,c0*(c1/c0)**q1,n); x=filt(x,fc,.7)*adsr(n,.25,1,1,.35,BAR); add(bus,b*BAR,bw(x,150)*.3,g)
def choir(b0,b1,g):
    for b in range(b0,b1):
        n=int((BAR+.8)*SR); t=np.arange(n)/SR; x=np.zeros((2,n))
        for p in CH[b%4][1]+['E5' if b%4 in(0,2) else 'C#5']:
            for v in range(4): x+=pan(saw(hz(note(p))*(1+.004*(v-1.5))*(1+.006*np.sin(2*np.pi*(4.6+.4*v)*t+v)),rng.random()),(-.9,.9,-.4,.4)[v])
        y=sum(filt(x,fc,q,1)*a for fc,q,a in((640,5,1.0),(1080,7,.75),(2500,8,.35),(3300,8,.2))); add('choir',b*BAR,bw(y,260)*adsr(n,.16,1,1,.3,BAR)*.026,g)
def bass(b0,b1,g,pat,open_=1.0,calm=False):
    for b in range(b0,b1):
        for s,l in pat:
            m=note(root(b,s,calm)); n=int((l*st+.05)*SR); t=np.arange(n)/SR; f=np.full(n,float(hz(m+12))); x=saw(f*1.006,rng.random())+saw(f*.994,rng.random())+.8*saw(f*.5,rng.random()); e=adsr(n,.003,.16,.55,.018,l*st)
            y=svf(x,(140+open_*1500*np.exp(-t/.11)+open_*420*(1+np.sin(2*np.pi*t/(3*st)))/2),1.6,0); y=np.tanh(y*1.7)*e; w=np.stack([svf(np.tanh(saw(f*2*(1.004 if c else .996),rng.random())*1.2),900+1700*open_*np.exp(-t/.09),2.2,1) for c in(0,1)])*e*.5; add('bass',b*BAR+s*st,bw(np.stack([y,y])*.62+w,75),g)
            su=np.sin(2*np.pi*np.cumsum(np.full(n,float(hz(m if m>=28 else m+12))))/SR); add('sub',b*BAR+s*st,su*adsr(n,.006,.4,.8,.03,l*st),g+1)
def stab(b,s,g,l=10):     # the low brass that says something big has come
    n=int((l*st+.5)*SR); t=np.arange(n)/SR; r=note(root(b,s)); x=np.zeros((2,n))
    for m in(r+12,r+19,r+24): x+=supersaw(hz(m)*(1-.03*np.exp(-t/.05)),.2,5,.9)
    y=filt(x,220+2600*np.exp(-t/.35)*np.minimum(1,t/.03),1.0); add('stab',b*BAR+s*st,bw(np.tanh(y*.9)*adsr(n,.012,.5,.35,.3,l*st),70)*.6,g)
KT=[]; Kk=kick(.26,47,1.0,2.4); Kh=kick(.34,46,1.2,4.2); Sn=snare(1.0); Sb=snare(1.7); Hc=[hat(False,x) for x in(1,1.05,.96)]; Ho=hat(True)
def K(b,s,hard=False,g=0,duck=1.0): add('kick',b*BAR+s*st,Kh if hard else Kk,g); KT.append((b*BAR+s*st,duck))
def drums(b,style):
    if style=='heart': K(b,0,g=-9,duck=.35); K(b,3,g=-14,duck=.2)
    if style=='half':       # half time: heavy, room between the blows
        for s in((0,3,10) if b%2==0 else (0,6,10,13)): K(b,s,g=0 if s in(0,10) else -3)
        add('drum',b*BAR+8*st,Sb,-1); add('drum',b*BAR+15*st,Sn,-17)
        for s in range(16): add('drum',b*BAR+s*st,pan(Hc[s%3],.3 if s%2 else -.15),(-21 if s%4==0 else -25 if s%2==0 else -30))
        add('drum',b*BAR+14*st,pan(Ho,.35),-26)
    if style in('drive','hard'):   # four to the floor, the snare on 2 and 4: the original's own beat
        for s in(0,4,8,12): K(b,s,style=='hard')
        if style=='hard' and b%2: K(b,14,True,-4,.6)
        for s in(4,12): add('drum',b*BAR+s*st,Sn,-2 if style=='drive' else 0)
        for s in range(16): add('drum',b*BAR+s*st,pan(Hc[s%3],.35 if s%2 else -.2),(-22 if s%2==0 else -27))
        for s in(2,6,10,14): add('drum',b*BAR+s*st,pan(Ho,.25),-22)
def toms(b,s0,g=-3):
    for i,s in enumerate(range(s0,16)): add('drum',b*BAR+s*st,pan(tom((50,50,45,45,40,40,35,35)[min(7,(i*8)//max(1,16-s0))]),(-.5,.5)[i%2]),g-(0 if i%2==0 else 4))
def roll(b0,nb,g0=-26,g1=-7):
    n=nb*16
    for i in range(n):
        if i<n/2 and i%2: continue
        add('drum',b0*BAR+i*st,Sn[:int(.16*SR)]*np.linspace(1,0,int(.16*SR)),g0+(g1-g0)*i/n)
def rise(b1,nb,g=-14): x=riser(nb*BAR); add('fx',b1*BAR-nb*BAR,x,g)
def hit(b,g=-4,cr=True):
    add('fx',b*BAR,boom(),g)
    if cr: add('fx',b*BAR,crash(),g-11)
def suck(b,l=1.0,g=-12): y=crash(l)[:,::-1]*np.linspace(0,1,int(l*SR))**2; add('fx',b*BAR-l,y,g)
G=[(0,2.6),(3,2.6),(6,1.7),(8,2.6),(11,2.6),(14,1.8)]; D=[(2,1.7),(6,1.7),(10,1.7),(14,1.7),(0,1),(4,1),(8,1),(12,1)]
# ── CALM ──
hit(0,-12,False); pad(0,4,-8,420,900,True); pluck(0,4,-13,.6); arp(2,4,-20,260,420,True)
pad(4,8,-8,700,1800,True); pluck(4,8,-12,.9); arp(4,8,-15,420,2400,True); lead(A_,4,1,-15,0,1300,'soft',.09,.2)
for b in(4,5,6,7): drums(b,'heart')
bass(6,8,-13,[(s,1.4) for s in range(0,16,2)],.25,True); rise(8,2,-15); roll(7,1,-28,-11); toms(7,10,-7); suck(8,1.2,-10)
# ── BATTLE: half time, then driving ──
hit(8,-3)
for b in range(8,16): drums(b,'half')
bass(8,16,-6,G,.75); arp(8,16,-13,900,1700); lead(A_,8,2,-9); pad(8,16,-14,800,1300)
for b in(8,12): stab(b,0,-8)
stab(11,8,-11,7); stab(15,8,-9,7); toms(11,12,-6); toms(15,8,-4); suck(16,1.0,-11); rise(16,1,-17)
hit(16,-7)
for b in range(16,24): drums(b,'drive')
bass(16,24,-6,D,.9); arp(16,24,-11,1500,2800); lead(B_,16,2,-9); pluck(16,24,-15,1); pad(16,24,-13,1200,1700); toms(19,12,-6); toms(23,12,-5); roll(23,1,-24,-12); suck(24,1.0,-12)
# ── BREATH ──
hit(24,-6); pad(24,28,-7,1500,900,False); pluck(24,28,-11,1); lead(A_,24,1,-13,0,1600,'soft',.09,.2); arp(26,28,-16,500,2600)
for b in(25,26,27): drums(b,'heart')
rise(28,2,-12); roll(26,2,-30,-8); toms(27,8,-4); suck(28,1.4,-8)
# ── ULTIMATE ──
hit(28,-1)
for b in range(28,36): drums(b,'half')
for b in range(28,36): add('drum',b*BAR,pan(crash(1.6)[0],0),-26) if b%2==0 else None
bass(28,36,-5,G,1.1); arp(28,36,-11,1800,3000,False,True); lead(A_,28,2,-8); lead(A_,28,2,-16,12,6500); choir(28,36,-9); pad(28,36,-13,1600,2400)
for b in(28,30,32,34): stab(b,0,-7)
stab(31,8,-9,7); stab(35,8,-8,7); toms(31,8,-5); toms(35,8,-3); suck(36,1.0,-10); rise(36,1,-16)
hit(36,-3)
for b in range(36,44): drums(b,'hard')
bass(36,44,-5,D,1.15); arp(36,44,-10,2400,3600,False,True); lead(B_,36,2,-7.5); lead(B_,36,2,-15,12,7000); lead(A_,36,2,-15,-12,3000,'lead',.1,.2); choir(36,44,-9); pluck(36,44,-14,1.2); pad(36,44,-12,2000,2600)
stab(36,0,-7); stab(40,0,-7); toms(39,12,-5); toms(43,8,-4); suck(44,1.0,-11)
# ── BACK TO CALM (the same as it began: it can go round) ──
hit(44,-4); pad(44,48,-8,1400,420,True); pluck(44,48,-12,.7); arp(44,46,-17,900,300,True)
f,a,t=line([(0,26,'E5','G#5')],44,1); x=supersaw(f,.09,7,.75,.2); add('soft',t,np.tanh(filt(x,300+1300*a,.9))*a,-14)
# ── the mix ──
k=np.zeros(N)                                             # everything ducks under the kick
for t,d in KT:
    i=int(t*SR); n=int(.24*SR); u=np.arange(n)/SR; e=d*np.where(u<.006,u/.006,np.exp(-np.maximum(0,u-.035)/.060)); e=e[:max(0,N-i)]; k[i:i+e.size]=np.maximum(k[i:i+e.size],e)
duck=lambda x,q:x*(1-q*k)
R=conv; big=reverb_ir(2.8,260,7500); room=reverb_ir(.75,300,6500,.006); hall=reverb_ir(4.2,220,5200,.03); d3=st*3
lead_=duck(B['lead'],.30); lead_=lead_+delay(lead_,d3,.38,5)*.55+R(bw(lead_,300),big)*.20
soft=duck(B['soft'],.2); soft=soft+delay(soft,d3,.5,6)*.8+R(soft,hall)*.55
pl=duck(B['pluck'],.25); pl=pl+delay(pl[::-1],d3,.45,6)*.7+R(pl,hall)*.34
ar=duck(B['arp'],.55); ar=ar+delay(ar,st*2,.3,3)*.25+R(ar,big)*.10
pa=duck(B['pad'],.62); pa=pa+R(pa,hall)*.30; ch=duck(B['choir'],.4); ch=ch+R(ch,hall)*.45; sb=duck(B['stab'],.35); sb=sb+R(sb,big)*.25
dr=B['drum']; dr=np.tanh(dr*1.15); dr=dr+R(bw(dr,250),room)*.20+R(bw(dr,500),big)*.055; ki=B['kick']; ki=ki+R(bw(ki,200),room)*.06
ba=duck(B['bass'],.75); su=duck(B['sub'],.9); su=bw(su,None,130); fx=B['fx']+R(B['fx'],hall)*.18
if len(sys.argv)>3:
    for nm,x in dict(kick=ki,drum=dr,bass=ba,sub=su,pad=pa,arp=ar,pluck=pl,lead=lead_,soft=soft,choir=ch,stab=sb,fx=fx).items():
        i,j=int(8*BAR*SR),int(24*BAR*SR); i2,j2=int(28*BAR*SR),int(44*BAR*SR); L=lambda q:round(20*np.log10(np.sqrt((q**2).mean())+1e-9),1); print('%6s battle %6s ultimate %6s calm %6s'%(nm,L(x[:,i:j]),L(x[:,i2:j2]),L(x[:,:int(8*BAR*SR)])))

cal=np.zeros(N); ts=np.arange(N)/SR/BAR; cal[(ts<8)|((ts>=24)&(ts<28))|(ts>=44)]=1; cal=smooth(cal,co(120),co(120)); down=1-cal*(1-db(-3.2))      # the calm parts sit under the fight, so the fight arrives
pa=peak(pa,480,-4.5,1.0); pl=peak(pl,520,-3,1.2); soft=peak(soft,600,-2,1.2)
mus=(lead_*db(-.5)+soft*db(2)+pl*db(4)+ar*db(6)+pa*db(4)+ch*db(1)+sb*db(8))*down; mus=peak(mus,320,-1.5,1.2); mix=ki*.56+dr*1.05+ba*.95+su*.42+mus*1.0+fx*.8
mix=peak(mix,260,-1.2,1.0); mix=peak(mix,2800,.6,1.0);  lo=bw(mix,None,110); mix=mix-lo+lo.mean(0,keepdims=True)
y=master(mix,-13.5); y[:,-int(1.2*SR):]*=np.linspace(1,0,int(1.2*SR)); sf.write(OUT,y.T,SR,subtype='PCM_16'); print(OUT,round(y.shape[1]/SR,1),'s',round(lufs(y),1),'LUFS peak',round(float(np.abs(y).max()),2))
