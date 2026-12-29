# THE STUDIO PLUCK, and what boss.py ("Yo") and jump.py ("Jump") share. The owner, 2026-12-29: "make the plucks sound quality like a Studio quality with a more contemporary richer feel".
# One note is five sounds: a detuned stack whose filter shuts in two steps (the body), the first four partials as in the owner's own recording (the wood), a glass strike (one sine bending another), a click, and an
# octave under it. No two notes alike: each one's filter, tuning and place differ a little, as a hand's do.
from band import *
def two(x,fc,q): return filt(filt(x,fc,.62),fc,q)       # a steeper filter: two, one after the other
def rich(m,l,v=1.0,br=1.0,sub=.32,wood=.55,glass=.5):
    m=float(m)+rg.uniform(-.012,.012); n=int((min(l,1.1)+1.5)*SR); t=np.arange(n)/SR; f=float(hz(m)); v2=.55+.45*v; F=np.full(n,f)
    x=supersaw(F,.17,7,.95)+.5*supersaw(F*2,.10,5,.7); fc=np.clip(240+f*1.1+(5600*br*v2)*np.exp(-t/.028)+(2100*br*v2)*np.exp(-t/.21)+320*br*np.exp(-t/.8),0,15000); x=two(x,fc*rg.uniform(.95,1.05),1.05)*(.75*np.exp(-t/.20)+.25*np.exp(-t/(.42+.35*l)))
    w=sum(a*np.sin(2*np.pi*f*k*t+rg.uniform(0,6))*np.exp(-t/d) for k,a,d in((1,1,.62),(2,.62,.40),(3,.34,.24),(4,.20,.16),(6,.07,.07)))*np.minimum(1,t/.0015)
    g=np.sin(2*np.pi*f*2*t+(2.6*v2*np.exp(-t/.035)+.25*np.exp(-t/.3))*np.sin(2*np.pi*f*7.01*t))*np.exp(-t/.13)*np.minimum(1,t/.0008)
    c=bw(rg.standard_normal(n),2600,9500)*np.exp(-t/.0045); o=np.sin(np.pi*f*t+.35*np.sin(np.pi*f*t))*np.exp(-t/.34)*np.minimum(1,t/.004)
    y=x*.62+np.stack([w*wood*(1+.10*np.sin(2*np.pi*.9*t)),w*wood*(1-.10*np.sin(2*np.pi*.9*t))])+np.stack([g*.9,np.roll(g,int(.0007*SR))])*.34*glass+(c*.16*v2+o*sub)[None]
    k=int(max(.10,l)*SR)
    if k<n: y[:,k:]*=np.exp(-(t[k:]-t[k])/.16)
    y[:,-900:]*=np.linspace(1,0,900); return np.tanh(y*.8)*v
def chorus(x,ms=9,dep=2.2,rate=.55,mix=.4):       # two moving copies, one an ear
    n=x.shape[1]; t=np.arange(n)/SR; i=np.arange(n); o=x.copy()
    for c,(r,ph) in enumerate(((rate,0),(rate*1.13,2.1))): d=(ms+dep*np.sin(2*np.pi*r*t+ph))*SR/1000; p=np.clip(i-d,0,n-1); o[c]+=mix*np.interp(p,i,x[1-c])
    return o
def pingpong(x,t,fb=.42,n=6,lo=350,hi=5200):
    m=x.mean(0); o=np.zeros_like(x); d=int(t*SR); y=m
    for k in range(1,n+1):
        y=bw(y,lo,hi*(.93**k),1)*(fb if k>1 else .6)
        if d*k>=x.shape[1]: break
        o[k%2,d*k:]+=y[:x.shape[1]-d*k]; o[1-k%2,d*k:]+=.22*y[:x.shape[1]-d*k]
    return o
def under(wet,dry,depth=.6,rel=220):        # the echo and the hall step back while the note itself is struck
    e=np.sqrt(smooth((dry**2).mean(0),co(4),co(rel))); e=np.minimum(1,e/(np.percentile(e[e>1e-6],90) if (e>1e-6).any() else 1)); return wet*(1-depth*e)
def studio(x,st,H,ec=.5,hall=.34,warm=1.0):       # a pluck part's whole chain: press, warmth, width, air, then its echo and hall
    x=bw(x,95); x=comp(x*db(-14-lufs(x)),-15,2.4,9,120); x=np.tanh(x*1.25*warm)/1.25; x=shelf(peak(peak(x,330,-2.2,.9),2600,1.6,.8),8000,3.2); x=chorus(x,8,1.6,.5,.30)
    e=pingpong(x,st*3,.44,6)*ec; h=conv(bw(x+e*.5,320),H)*hall; return x+under(e,x,.55)+under(h,x,.5,300)
def voice(m,l,v,vow='a',a=.02,r=.12,n0=.35):          # a sung vowel, for chops and a choir
    n=int((l+r*4)*SR); t=np.arange(n)/SR; f=float(hz(m))*(1+.0045*np.sin(2*np.pi*5.3*t)*np.clip((t-.18)/.2,0,1)); f=f*(1-.05*np.exp(-t/.03)); x=np.zeros((2,n))
    for k in range(4): x+=pan(saw(f*(1+.0035*(k-1.5)),rg.random()),(-.7,.7,-.25,.25)[k])
    x+=bw(rg.standard_normal((2,n)),2000,8000)*.10; V={'a':((760,5,1),(1180,6,.7),(2700,8,.35)),'o':((480,5,1),(860,6,.6),(2500,8,.2)),'e':((520,5,1),(1850,7,.6),(2600,8,.4)),'u':((340,4,1),(760,6,.35),(2300,8,.1))}[vow]
    return sum(filt(x,fc,q,1)*g for fc,q,g in V)*adsr(n,a,1,1,r,l)*v*.5
def reese(m,l,v,lo,hi,rate,det=.22):     # a deep bass of two saws beating, its filter turning
    n=int((l+.09)*SR); t=np.arange(n)/SR; f=np.full(n,float(hz(m))); x=np.stack([saw(f*2**(det/12*.5),.1)+saw(f*2**(-det/12*.5),.6)+.5*saw(f*2*1.002,.3),saw(f*2**(det/12*.42),.4)+saw(f*2**(-det/12*.55),.9)+.5*saw(f*2*.998,.7)])
    x=np.tanh(x*.9); fc=lo+(hi-lo)*(.5-.5*np.cos(2*np.pi*rate*t)); x=two(x,fc,1.5); return np.tanh(x*1.3)*adsr(n,.006,1,1,.03,l)*v
def subb(m,l,v): n=int((l+.10)*SR); t=np.arange(n)/SR; f=float(hz(m)); x=np.sin(2*np.pi*f*t)+.22*np.sin(4*np.pi*f*t)+.07*np.sin(6*np.pi*f*t); return np.tanh(x*1.15)*adsr(n,.005,1,1,.035,l)*v
def wide(x,ms): return np.stack([x[0],np.roll(x[1],int(ms*SR/1000))])
