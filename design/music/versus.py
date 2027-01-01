# What puzzling.py and unstoppable.py share (the owner's two battle recordings, 2027-01-01): a tight kit, a harpsichord, strings, an organ, cutting a recording in three by pitch
from plucks import *
def crack(v): n=int(.3*SR); t=np.arange(n)/SR; x=np.sin(2*np.pi*np.cumsum(219+160*np.exp(-t/.009))/SR)*np.exp(-t/.07)+.55*bw(rg.standard_normal(n),1800,9500)*np.exp(-t/.075)+.4*bw(rg.standard_normal(n),350,900)*np.exp(-t/.03); return np.tanh(x*1.9)*v
def ride(v): n=int(.5*SR); t=np.arange(n)/SR; m=sum(np.sin(2*np.pi*f*t+k) for k,f in enumerate((3120,4310,5270,6890,8130)))/5; return (bw(m+rg.standard_normal(n)*.35,4200)*np.exp(-t/.16)+.4*np.sin(2*np.pi*3400*t)*np.exp(-t/.02))*v
def tick(v,tone=1.0,dec=.014): n=int(.09*SR); t=np.arange(n)/SR; m=sum(np.sin(2*np.pi*f*tone*t+k) for k,f in enumerate((7900,9250,10700,12100,13900)))/5; y=bw(m*.55+rg.standard_normal(n)*.55,8800,None,2)*np.minimum(1,t/.0006)*np.exp(-t/dec); y[-100:]*=np.linspace(1,0,100); return y*v
def clock(v,hi): n=int(.09*SR); t=np.arange(n)/SR; f=(2350,1760)[hi]; return (np.sin(2*np.pi*f*t)*np.exp(-t/.007)+.5*np.sin(2*np.pi*f*2.71*t)*np.exp(-t/.004)+.5*bw(rg.standard_normal(n),2500,9000)*np.exp(-t/.002))*v
@nb.njit(cache=True)
def _ks(f,n,loss,b,x0):
    N=44100.0/f-b; k=int(N); fr=N-k; y=np.zeros(n); m=x0.size
    for j in range(n):
        v=x0[j] if j<m else 0.0
        if j>k+2: a=y[j-k]*(1-fr)+y[j-k-1]*fr; c=y[j-k-1]*(1-fr)+y[j-k-2]*fr; v+=loss*((1-b)*a+b*c)
        y[j]=v
    return y
def harpsi(m,l,v=1.0):         # two strings plucked by a quill, one an octave up, damped as the key is let go
    n=int((l+.25)*SR); t=np.arange(n)/SR; o=np.zeros(n)
    for d,g in((0,1),(12,.5)): e=bw(np.concatenate([rg.uniform(-1,1,int(.003*SR)),np.zeros(200)]),300,11000); o+=_ks(float(hz(m+d+rg.normal(0,.02))),n,.9975,.18,e)*g
    k=int(l*SR); o[k:]*=np.exp(-(t[k:]-t[k])/.05); return o*v
def bowed(s,bus,b0,E,g=1.0,oc=0,br=5200,a=.05,oct=((0,1),(12,.35),(-12,.4))):
    for st0,l,p in E:
        n=int((l*s.st+.5)*SR); t=np.arange(n)/SR; f=float(hz(note(p)+12*oc))*(1+.0035*np.sin(2*np.pi*5.5*t+rg.uniform(0,6))*np.clip(t/.3,0,1))
        for o,v in oct: s.put(bus,s.i(b0,st0),filt(supersaw(f*2**(o/12),.15,7,1.0),br,.7)*adsr(n,a,1,1,.12,l*s.st),v*g)
def organ(m,l,v):              # pipes: eight stops, a breath as each opens, a slow beat between two ranks
    n=int((l+.5)*SR); t=np.arange(n)/SR; f=float(hz(m)); x=np.zeros((2,n))
    for h,a in((.5,.5),(1,1),(1.5,.25),(2,.75),(3,.42),(4,.45),(6,.2),(8,.22)):
        if f*h<12000: x+=np.stack([np.sin(2*np.pi*f*h*1.0009*t+h),np.sin(2*np.pi*f*h*.9991*t+2*h)])*a
    return (x+bw(rg.standard_normal((2,n)),1500,6000)*.25*np.exp(-t/.05))*adsr(n,.035,1,1,.10,l)*v*.35
def ev(Q): return [(float(a),float(l),n) for a,l,n in (e.split() for e in Q.split(','))]
def split(x,lo,hi):            # the lows, the middle, the highs: added up they are the recording again
    a=sosfiltfilt(butter(4,lo,'low',fs=SR,output='sos'),x,axis=-1); c=sosfiltfilt(butter(4,hi,'high',fs=SR,output='sos'),x,axis=-1); return a,x-a-c,c
def bars(x,bar,a,n,off=0.0,tail=0.0):       # bars a..a+n-1 of a recording, its cut ends softened
    i=int(round(((a-1)*bar+off)*SR)); m=int((n*bar+tail)*SR); y=x[:,max(0,i):i+m].copy()
    if i<0: y=np.pad(y,((0,0),(-i,0)))
    k=int(.006*SR); y[:,:k]*=np.linspace(0,1,k); q=max(k,int(tail*SR)); y[:,-q:]*=np.linspace(1,0,q); return y
def rush(s,bus,b,sec,v): r=riser(sec); s.put(bus,s.i(b)-r.shape[1],r,v)
def suck(s,bus,b,v): c=crash(1.5)[:,::-1]; s.put(bus,s.i(b)-c.shape[1],c*np.linspace(0,1,c.shape[1])**2,v)
def clear(M,lead,names,amt=.34,ref=.12):      # the others step back in the middle while the tune is heard
    d=np.clip(smooth(np.sqrt((lead**2).mean(0)),co(6),co(180))/ref,0,1)*amt
    for k in names: M[k]=M[k]-bw(M[k],500,4500,1)*d
