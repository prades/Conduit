# A swift arpeggio into a brittle synth solo, over the battle track (the owner, 2026-12-28). Steps are sixteenths of a bar at 87; written in E minor over its own bass: E | E, G | A | A, B
import numpy as np, numba as nb
from scipy.signal import resample_poly
from syn import *
BAR=240/87; st=BAR/16
@nb.njit(cache=True)
def sync(f,ratio,n4):      # a saw torn back to its start before it is done: thin and glassy (4x, then brought down)
    o=np.empty(n4); p=0.0; q=0.0
    for i in range(n4):
        d=f[i>>2]/176400.0; p+=d; q+=d*ratio[i>>2]
        if p>=1: p-=1; q=p*ratio[i>>2]
        if q>=1: q-=np.floor(q)
        o[i]=(2*q-1)*(1-p*.55)
    return o
def brittle(f,ratio,a,crack=1.0):
    n=f.size; x=resample_poly(sync(f,ratio,n*4),1,4)[:n]; ph=2*np.pi*np.cumsum(f)/SR; x=x*.62+.30*np.sin(ph)+.16*np.sign(np.sin(ph*2))*.6
    k=np.arange(n)//4*4; h=x[k]; q=np.round(h*9)/9; x=x*(1-.42*crack)+q*.42*crack                    # a few bits, a low rate: the cracks
    y=x*a; y=bw(y,430,None,2); y=peak(y,3000,3,.8); y=shelf(y,4500,4.5); return np.tanh(y*1.5)/1.5
SOLO=[ # step, length, note, bent from
(0,3.5,'E6','D6'),(3.5,.5,'D6',0),(4,1,'B5',0),(5,.5,'G5',0),(5.5,.5,'A5',0),(6,2,'B5',0),(8,.5,'E5',0),(8.5,.5,'G5',0),(9,.5,'A5',0),(9.5,.5,'B5',0),(10,.5,'D6',0),(10.5,.5,'B5',0),(11,.5,'A5',0),(11.5,.5,'G5',0),(12,1,'A5',0),(13,.5,'G5',0),(13.5,.5,'E5',0),(14,.5,'D5',0),(14.5,1.5,'E5',0),
(17,.5,'B4',0),(17.5,.5,'D5',0),(18,.5,'E5',0),(18.5,.5,'G5',0),(19,.5,'F#5',0),(19.5,.5,'E5',0),(20,1,'G5',0),(21,1,'A5',0),(22,2,'B5','A5'),(24,.5,'B5',0),(24.5,.5,'C6',0),(25,.5,'D6',0),(25.5,.5,'B5',0),(26,.5,'C6',0),(26.5,.5,'D6',0),(27,.5,'E6',0),(27.5,.5,'C6',0),(28,1,'D6',0),(29,.5,'B5',0),(29.5,.5,'G5',0),(30,1,'B5',0),(31,1,'D6',0),
(32,3,'E6','D6'),(35,.5,'D6',0),(35.5,.5,'C6',0),(36,1,'A5',0),(37,.5,'C6',0),(37.5,.5,'D6',0),(38,1,'E6',0),(39,1,'G6',0),(40,2,'A6','G6'),(42,.5,'G6',0),(42.5,.5,'E6',0),(43,.5,'D6',0),(43.5,.5,'C6',0),(44,.5,'D6',0),(44.5,.5,'C6',0),(45,.5,'A5',0),(45.5,.5,'G5',0),(46,2,'A5',0),
(48,.5,'E6',0),(48.5,.5,'E6',0),(49,.5,'D6',0),(49.5,.5,'C6',0),(50,.5,'D6',0),(50.5,.5,'D6',0),(51,.5,'C6',0),(51.5,.5,'A5',0),(52,.5,'C6',0),(52.5,.5,'C6',0),(53,.5,'A5',0),(53.5,.5,'G5',0),(54,.5,'A5',0),(54.5,.5,'C6',0),(55,.5,'D6',0),(55.5,.5,'E6',0),(56,.5,'E6',0),(56.5,.5,'D6',0),(57,.5,'C6',0),(57.5,.5,'B5',0),(58,.5,'A5',0),(58.5,.5,'G5',0),(59,.5,'F#5',0),(59.5,.5,'E5',0),(60,1,'F#5',0),(61,1,'A5',0),(62,1,'B5',0),(63,1,'D#6',0),
# the owner's first tune, taken up by the solo: E ... A G | E ... B A G
(64,6,'E6','G6'),(72,.5,'B5',0),(72.5,.5,'D6',0),(73,.5,'E6',0),(73.5,.5,'G6',0),(74,.5,'F#6',0),(74.5,.5,'D6',0),(75,.5,'E6',0),(75.5,1,'B5',0),
(80,.5,'G5',0),(80.5,.5,'A5',0),(81,.5,'B5',0),(81.5,.5,'D6',0),(82,.5,'E6',0),(82.5,.5,'D6',0),(83,.5,'B5',0),(83.5,.5,'A5',0),(84,.5,'G5',0),(84.5,.5,'B5',0),(85,.5,'D6',0),(85.5,.5,'G6',0),(86,1,'F#6',0),(87,1,'E6',0),(88,4,'A6','G6'),(92,4,'G6',0),
(96,5,'E6','G6'),(102,.5,'C6',0),(102.5,.5,'E6',0),(103,.5,'A6',0),(103.5,.5,'E6',0),(104,.5,'C6',0),(104.5,.5,'E6',0),(105,.5,'A6',0),(105.5,.5,'C7',0),(106,.5,'A6',0),(106.5,.5,'E6',0),(107,.5,'C6',0),(107.5,.5,'A5',0),(108,1,'B5',0),(109,1,'C6',0),(110,2,'D6',0),
(112,8,'B6','A6'),(120,4,'A6',0),(124,2,'G6',0),(126,1,'F#6',0),(127,1,'D#6',0),(128,7,'E6',0)]
def solo():
    n=int(138*st*SR); m=np.full(n,float(note('E6'))); a=np.zeros(n); r=np.full(n,1.7); last=None; rg=np.random.default_rng(3)
    for s,l,p,fr in SOLO:
        i=int(s*st*SR); e=min(n,int((s+l*(.94 if l>=1 else .86))*st*SR)); k=note(p); q=min(n-i,int(.5*SR)); t=np.arange(q)/SR; m[i:]=k
        if fr: b=.085 if l<4 else .11; m[i:i+q]=k+(note(fr)-k)*(1/(1+np.exp((t-b)/.018)))
        elif last is not None: m[i:i+q]=k+(last-k)*np.exp(-t/.0045)
        u=np.arange(e-i)/SR; vib=np.clip((u-.20)/.25,0,1)*.22*np.sin(2*np.pi*6.3*u); m[i:e]+=vib; acc=1.0 if s%2==0 else .86
        a[i:e]=acc*((.60 if l>=1 else .25)+.55*np.exp(-u/.10)); r[i:e]=1.55+2.3*np.exp(-u/.07)+(.35*np.sin(2*np.pi*.9*u) if l>=3 else 0)
        if l>=4:       # a long note does not hold: it splinters
            j=i+int(l*.52*st*SR); w=int(st*SR/3); c=0
            while j+w<e: a[j+int(w*.60):j+w]*=.12; r[j:j+w]+=.5+.45*c; c+=1; j+=w
        last=k
    x=brittle(hz(m),r,smooth(a,co(1.2),co(16))); return np.stack([x,x])
def arpeggio():
    n=int(4*BAR*SR)+SR; o=np.zeros((2,n)); C={'E':['E4','G4','B4','D5','E5','G5','B5','D6'],'G':['G4','B4','D5','F#5','G5','B5','D6','F#6'],'A':['A4','C5','E5','G5','A5','C6','E6','G6'],'B':['B4','D#5','F#5','A5','B5','D#6','F#6','A6']}
    ev=[]; 
    for ch,s0,s1 in(('E',0,28),('G',28,32),('A',32,56)):
        up=C[ch]+C[ch][-2:0:-1]; 
        for i in range(int((s1-s0)*2)): ev.append((s0+i*.5,.5,up[i%len(up)]))
    for i in range(12): ev.append((56+i/3,1/3,(C['A']*2)[i%8]))            # quicker as it nears the top
    run=C['B'][:4]+C['B'][1:5]+C['B'][2:6]; ev+=[(60+i/3,1/3,p) for i,p in enumerate(run)]
    for s,l,p in ev:
        q=s/64; d=int((l*st*1.7)*SR); t=np.arange(d)/SR; f=np.full(d,float(hz(note(p)))); x=brittle(f,1.3+(.9+2.2*q)*np.exp(-t/.028),np.exp(-t/(.045+.05*q))*np.minimum(1,t/.0008),.5+.5*q); x[-64:]*=np.linspace(1,0,64); i=int(s*st*SR); g=(.24+.76*q**1.25)*(1 if s%2==0 else .78); lp=filt(x,900+9000*q**1.1,.9) if q<.8 else x; o[:,i:i+d]+=pan(lp*g,.75*np.sin(s*1.7)*(1-.5*q))[:,:n-i]
    return o
def both():        # from the arpeggio's first note, 13 bars and what rings after
    n=int(14*BAR*SR); y=np.zeros((2,n)); A=arpeggio(); Z=solo(); y[:,:A.shape[1]]+=A*.52; i=int(4*BAR*SR); m=min(Z.shape[1],n-i); y[:,i:i+m]+=Z[:,:m]*.62
    hall=reverb_ir(2.4,500,8000,.02); wet=delay(y,st*3,.36,5,600,6500); L=delay(y,st*2,.28,4,700,6000); pp=np.stack([wet[0]*.9+L[1]*.2,wet[1]*.35+L[0]*.75]); return y+pp*.42+conv(bw(y,500),hall)*.17
