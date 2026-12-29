# Instruments made from nothing but arithmetic (no samples): saws, filters, drums, reverb, a master
import numpy as np, numba as nb
from scipy.signal import fftconvolve, butter, sosfilt, sosfiltfilt
SR=44100; rng=np.random.default_rng(7)
def hz(m): return 440.0*2**((np.asarray(m,float)-69)/12)
def note(s):
    N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}; a=1; k=N[s[0]]
    if s[1]=='#': k+=1; a=2
    return 12*(int(s[a:])+1)+k
@nb.njit(cache=True)
def saw(f,ph):
    o=np.empty(f.size); p=ph
    for i in range(f.size):
        d=f[i]/44100.0; v=2*p-1
        if p<d: t=p/d; v-=t+t-t*t-1
        elif p>1-d: t=(p-1)/d; v-=t*t+t+t+1
        o[i]=v; p+=d
        if p>=1: p-=1
    return o
@nb.njit(cache=True)
def svf(x,fc,q,mode):     # a filter whose cutoff may move: 0 low, 1 band, 2 high
    o=np.empty(x.size); a=0.0; b=0.0; k=1.0/q
    for i in range(x.size):
        g=np.tan(np.pi*min(fc[i],20000.0)/44100.0); h=1/(1+g*(g+k)); v3=x[i]-b; v1=h*(a+g*v3); v2=b+g*v1; a=2*v1-a; b=2*v2-b
        o[i]=v2 if mode==0 else (v1 if mode==1 else x[i]-k*v1-v2)
    return o
@nb.njit(cache=True)
def smooth(x,up,dn):
    o=np.empty(x.size); y=x[0]
    for i in range(x.size):
        c=up if x[i]>y else dn; y+=(x[i]-y)*c; o[i]=y
    return o
def co(ms): return 1-np.exp(-1/(SR*ms/1000))
def bw(x,lo=None,hi=None,o=2):
    if lo and hi: s=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif lo: s=butter(o,lo,'high',fs=SR,output='sos')
    else: s=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x,axis=-1)
def adsr(n,a,d,s,r,hold):    # seconds; hold: when the key is let go
    t=np.arange(n)/SR; e=np.where(t<a,t/max(a,1e-4),s+(1-s)*np.exp(-(t-a)/max(d,1e-4))); h=min(hold,n/SR); rel=np.exp(-np.maximum(0,t-h)/max(r,1e-4)); return e*rel
def pan(x,p): a=(p+1)*np.pi/4; return np.stack([x*np.cos(a),x*np.sin(a)])*1.414
def supersaw(f,det=.12,voices=7,wide=.9,sub=0):
    out=np.zeros((2,f.size)); d=np.linspace(-1,1,voices)
    for i,v in enumerate(d): out+=pan(saw(f*2**(v*det/12),rng.random()),(v*wide)*(1 if i%2 else -1))*(1 if abs(v)>.01 else 1.2)
    out/=voices**.5*1.3
    if sub: out+=sub*saw(f/2,rng.random())
    return out
def filt(x,fc,q=.8,mode=0):
    fc=np.broadcast_to(np.asarray(fc,float),(x.shape[-1],)).copy()
    return svf(x,fc,q,mode) if x.ndim==1 else np.stack([svf(c.copy(),fc,q,mode) for c in x])
def reverb_ir(sec,lo=250,hi=7000,pre=.018):
    n=int(sec*1.3*SR); t=np.arange(n)/SR; x=rng.standard_normal((2,n)); a=bw(x,lo,hi); b=bw(x,lo,2200); e=np.exp(-6.9*t/sec); eb=np.exp(-6.9*t/(sec*.55))
    ir=b*e*.8+a*eb; ir*=np.minimum(1,t/.012); ir=np.pad(ir,((0,0),(int(pre*SR),0))); return ir/np.sqrt((ir**2).sum(1,keepdims=True))
def conv(x,ir): return np.stack([fftconvolve(x[c],ir[c])[:x.shape[1]] for c in(0,1)])
def delay(x,t,fb=.42,n=6,lo=350,hi=4500):
    o=np.zeros_like(x); y=x; d=int(t*SR)
    for i in range(1,n+1):
        y=bw(y[::-1],lo,hi,1)*fb**(1 if i>1 else .5); k=d*i
        if k>=x.shape[1]: break
        o[:,k:]+=y[:,:x.shape[1]-k]
    return o
# ── drums ──
def kick(tail=.32,f0=48.0,punch=1.0,drive=2.2):
    n=int((tail*2.2)*SR); t=np.arange(n)/SR; f=f0+150*np.exp(-t/.018)+420*np.exp(-t/.0035); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/tail)**1.3
    c=bw(rng.standard_normal(n),2500,9000)*np.exp(-t/.0035)*.5*punch; y=np.tanh((x+c*.35)*drive)/np.tanh(drive); y[-600:]*=np.linspace(1,0,600); return y
def snare(big=1.0):
    n=int(.55*SR); t=np.arange(n)/SR; body=np.sin(2*np.pi*np.cumsum(185+130*np.exp(-t/.012))/SR)*np.exp(-t/.085); body+=.5*np.sin(2*np.pi*np.cumsum(330+90*np.exp(-t/.01))/SR)*np.exp(-t/.05)
    nz=bw(rng.standard_normal(n),900,11000)*np.exp(-t/(.10*big))*.55; clap=np.zeros(n)
    for k,d in enumerate((0,.011,.021)): i=int(d*SR); clap[i:]+=bw(rng.standard_normal(n-i),1100,6500)*np.exp(-t[:n-i]/(.007 if k<2 else .07))*.45
    y=np.tanh((body*.9+nz+clap)*1.6)*.8; y[-500:]*=np.linspace(1,0,500); return y
def hat(op=False,tone=1.0):
    n=int((.32 if op else .07)*SR); t=np.arange(n)/SR; m=sum(np.sign(np.sin(2*np.pi*f*tone*t+k)) for k,f in enumerate((2053,3047,4159,5401,6163,7307)))/6
    y=bw(m*.6+rng.standard_normal(n)*.5,7200,None,3)*np.exp(-t/(.095 if op else .018)); y[-100:]*=np.linspace(1,0,100); return y
def tom(m,tail=.28):
    n=int(.9*SR); t=np.arange(n)/SR; f=hz(m)*(1+.9*np.exp(-t/.02)); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/tail)+.35*bw(rng.standard_normal(n),200,2400)*np.exp(-t/.03); y=np.tanh(x*1.8)*.8; y[-800:]*=np.linspace(1,0,800); return y
def crash(sec=2.6):
    n=int(sec*SR); t=np.arange(n)/SR; x=rng.standard_normal((2,n)); y=bw(x,3800,None,2)*np.exp(-t/(sec*.24))+.4*bw(x,900,4500)*np.exp(-t/(sec*.1)); return y*np.minimum(1,t/.002)*.5
def riser(sec):
    n=int(sec*SR); t=np.linspace(0,1,n); x=rng.standard_normal((2,n)); y=np.stack([filt(c,300*(30**t),1.6,1) for c in x])*t**2.2
    s=saw(hz(40+24*t**1.6),0)*t**3*.18; return y*.9+filt(s,600+6000*t**2)[None]
def boom(sec=3.2):
    n=int(sec*SR); t=np.arange(n)/SR; x=np.sin(2*np.pi*np.cumsum(33+75*np.exp(-t/.07))/SR)*np.exp(-t/(sec*.26)); nz=bw(rng.standard_normal((2,n)),60,900)*np.exp(-t/.25)*.5; y=np.tanh((x[None]+nz)*1.8)*.8; y[:,-2000:]*=np.linspace(1,0,2000); return y
# ── the master ──
@nb.njit(cache=True)
def _lim(pk,look,rel):
    n=pk.size; g=np.ones(n); cur=1.0
    for i in range(n):
        m=1.0; 
        for j in range(i,min(n,i+look),4):
            if pk[j]<m: m=pk[j]
        cur=m if m<cur else cur+(m-cur)*rel; g[i]=cur
    return g
def limiter(x,ceil=.89,look=.003,rel=90):
    pk=np.minimum(1,ceil/np.maximum(1e-9,np.abs(x).max(0))); g=_lim(pk,int(look*SR),co(rel)); k=int(look*SR)//2; g=np.convolve(np.pad(g,(k,k),mode='edge'),np.ones(2*k+1)/(2*k+1),'valid'); return np.clip(x*g,-ceil,ceil)
def comp(x,thr=-18,ratio=2,a=15,r=160,knee=True):
    l=20*np.log10(np.sqrt(smooth((x**2).mean(0),co(a),co(r)))+1e-9); over=np.maximum(0,l-thr); return x*10**(-(over*(1-1/ratio))/20)
def shelf(x,f,db,high=True):
    b=bw(x,f,None,1) if high else bw(x,None,f,1); return x+b*(10**(db/20)-1)
def peak(x,f,db,q=1.0):
    w=f/q; return x+bw(x,max(20,f-w/2),f+w/2,1)*(10**(db/20)-1)
def lufs(x):       # BS.1770 (gated)
    from scipy.signal import lfilter
    y=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x,axis=-1); y=lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],y,axis=-1)   # (48 kHz's numbers: near enough at 44.1)
    b=int(.4*SR); h=b//4; z=np.array([(y[:,i:i+b]**2).mean(1).sum() for i in range(0,y.shape[1]-b,h)]); L=-.691+10*np.log10(z+1e-12); z1=z[L>-70]; t=-.691+10*np.log10(z1.mean())-10; return -.691+10*np.log10(z[(L>-70)&(L>t)].mean())
def master(x,target=-14.0,ceil=.86):
    x=bw(x,28); x=x*10**((-16-lufs(x))/20); x=comp(x,-13,1.6,25,150); g=10**((target-lufs(x))/20); x=x*g
    for _ in range(3): y=limiter(np.tanh(x*.9)/.9,ceil); d=target-lufs(y); x=x*10**(d/20)
    return limiter(np.tanh(x*.9)/.9,ceil)
