# THE STUDIO PLUCK, and what boss.py ("Yo") and jump.py ("Jump") share. The owner, 2026-12-29: "make the plucks sound quality like a Studio quality with a more contemporary richer feel".
# One note is five sounds: a detuned stack whose filter shuts in two steps (the body), the first four partials as in the owner's own recording (the wood), a glass strike (one sine bending another), a click, and an
# octave under it. No two notes alike: each one's filter, tuning and place differ a little, as a hand's do.
from band import *
import numba as nb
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
# THE MODULAR LEAD. The owner, 2026-12-29, of the first drafts: "I would change that to a more like edgy crisp maybe modular type", "Talking about the lead". One voice as a modular rack patches it: a triangle bent back on
# itself by a folder (its folds open on the strike and close), a second oscillator forced to restart by the first, a little ring of metal, all through a low-pass gate, which shuts tone and loudness together. Each
# note takes a random voltage of its own (tuning, folds, gate), so no two bite alike. Dry and in the middle: its room is its echo.
def over(fn,n,k=4):      # worked out four times finer, so the folds do not ring false
    from scipy.signal import resample_poly
    return resample_poly(fn(np.arange(n*k)/(SR*k)),1,k)[:n]
def patch(m,l,v=1.0,br=1.0,bite=1.0,low=.3):
    n=int((min(l,1.0)+.75)*SR); f=float(hz(float(m)+rg.uniform(-.02,.02))); r1,r2=rg.uniform(.82,1.2,2); hi=np.clip(700/f,.45,1.15)
    def osc(T):
        p=f*(T+.0011*(1-np.exp(-T/.004))*2); tri=2/np.pi*np.arcsin(np.sin(2*np.pi*p)); g=.9+(4.6*bite*br*r1*hi)*np.exp(-T/.055)+1.1*br*hi*np.exp(-T/.32); fold=np.sin(np.pi/2*g*(tri+.13))
        ratio=1.5+1.6*br*r2*hi*np.exp(-T/.07); syn=2*((p%1)*ratio%1)-1; ring=np.sin(2*np.pi*f*3.52*T)*np.sin(2*np.pi*p)*np.exp(-T/.03); return fold*.8+syn*.34*(.35+.65*np.exp(-T/.12))+ring*.45*bite
    x=over(osc,n); t=np.arange(n)/SR; hold=np.clip(l,.12,.5)
    gate=np.minimum(1,t/.0007)*(.62*np.exp(-t/.075)+.38*np.exp(-t/(.16+.45*hold))); k=int(max(.10,l)*SR)
    if k<n: gate[k:]*=np.exp(-(t[k:]-t[k])/.05)
    fc=np.clip(180+f*.8+(9800*br*r2*(.6+.4*v))*gate**1.35,0,15500); y=filt(filt(x,fc,.7),fc,1.7)*gate**.75
    y=y+low*np.sin(2*np.pi*f*t)*gate+.22*bite*bw(rg.standard_normal(n),3500,12000)*np.exp(-t/.0022); y[-500:]*=np.linspace(1,0,500); y=np.tanh(y*1.7)/1.25; w=.10*rg.uniform(-1,1); return pan(y,w)*v
def rack(x,st,H,ec=.34,hall=.12):      # its chain: a hard short press, edge, a tape's echo in eighths and a half, a small hall
    x=bw(x,120); x=comp(x*db(-14-lufs(x)),-16,3,14,80); x=np.tanh(x*1.7)/1.55; x=shelf(peak(peak(x,380,-2.5,.9),3200,2.8,.8),7000,4)
    e=pingpong(np.tanh(x*1.4),st*3,.40,5,600,4200)*ec; h=conv(bw(x+e*.5,500),H)*hall; return x+under(e,x,.65)+under(h,x,.5,300)
# THE PIANO. The owner, 2026-12-29, of the modular lead on "Yo": "for the second song needs to sound more light and hopeful", "Tune to a piano". Made, as every sound here: each string's partials a little sharp of true
# (they are stiff), three strings a note a hair apart, struck an eighth of the way along by a hammer that is brighter the harder it falls, dying fast and then slowly; the knock of the key; the wooden board round it.
@nb.njit(cache=True,fastmath=True)
def _strings(n,W,P,A,Lp,Rp,D1,D2):         # every partial of every string: a turning point, dying at two speeds
    y=np.zeros((2,n))
    for q in range(W.size):
        c=np.cos(W[q]); s=np.sin(W[q]); x=np.cos(P[q]); z=np.sin(P[q]); a=.72*A[q]; b=.28*A[q]; l=Lp[q]; r=Rp[q]; d1=D1[q]; d2=D2[q]
        for k in range(n): v=z*(a+b); y[0,k]+=v*l; y[1,k]+=v*r; x,z=x*c-z*s,z*c+x*s; a*=d1; b*=d2
    return y
def piano(m,l,v=1.0,br=1.0,ring=.30):
    m=float(m); f0=float(hz(m)); n=int((min(l,2.2)+.35+3.2*ring)*SR); t=np.arange(n)/SR; B=.00038*2**((m-60)/10); T=3.4*2**(-(m-60)/17); hard=(.45+.55*v)*br; key=np.clip((m-66)/40,-.5,.5); R=[]
    for h in range(1,46):
        f=f0*h*np.sqrt(1+B*h*h)
        if f>11500: break
        a=abs(np.sin(np.pi*h*.122))**.8*h**-.55*np.exp(-f/(1500+3300*hard))*(1.0 if h>1 else 1.25); tau=T/(1+.16*h+.012*h*h)
        for k,c in enumerate((-.55,.08,.6)): p=key*.7+(-.35,.0,.35)[k]*(1 if h%2 else -1); R.append((2*np.pi*f*2**(c/1200)/SR,rg.uniform(-.5,.5),a,np.cos((p+1)*np.pi/4),np.sin((p+1)*np.pi/4),np.exp(-1/(tau*.28*SR)),np.exp(-1/(tau*SR))))
    y=_strings(n,*[np.array(q) for q in zip(*R)])
    y*=np.minimum(1,t/(.0012+.0016*(1-hard)))*.30; nz=rg.standard_normal(n); y+=(bw(nz,90,420)*np.exp(-t/.022)*.20+bw(nz,1400,5200)*np.exp(-t/.0035)*.16*hard)[None]
    k=int(l*SR)
    if k<n: y[:,k:]*=np.exp(-(t[k:]-t[k])/ring)
    y[:,-1500:]*=np.linspace(1,0,1500); return y*v
def grand(x,st,H,ec=.20,hall=.30):       # its chain: the board, a gentle press, air on top, a quiet echo, a bright hall
    x=bw(x,85); Bd=reverb_ir(.28,120,5200,.0015); x=x+conv(x,Bd)*.22; x=comp(x*db(-15-lufs(x)),-15,2.0,14,160); x=shelf(peak(peak(x,300,-2.5,.8),2800,2.0,.7),6500,4.0)
    e=pingpong(x,st*3,.38,4,500,6500)*ec; h=conv(bw(x+e*.5,350),H)*hall; return x+under(e,x,.5)+under(h,x,.35,300)
