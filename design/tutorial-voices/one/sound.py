# the whole sound with the blows and pops under the voices -> one.wav ; places.json: where each card moment goes, in the new film's time
import json,numpy as np,soundfile as sf
from scipy.signal import butter,lfilter
P=json.load(open('../film/page.json')); CH=json.load(open('../film/src/chapters.json')); E=json.load(open('ev2.json')); SR=44100; y,_=sf.read('../film/all.wav'); R=np.random.default_rng(3)
def nt(t):                     # the first film's second -> the new film's
    for p,c in zip(P[1:],CH):
        if c['t']<=t<c['t']+c['d']: v=t-c['t']; return p['start']+v+sum(h[2] for h in p['holds'] if h[0]<=v+1e-6)
M=[('00setup',96.7),('01action',223.9),('02team',229.4),('03reso',233.8),('04pull',531.9),('05fire',553.75),('06elec',565.25),('07ice',574.9),('08core',583.7),('09toxic',591.65),('10rock',598.5),('11water',604.75),('12bloom',614.3),('13ground',619.4),('14flux',623.8),('15metal',629.9),('16soak',647.75),('17linger',707.3)]
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(t/a,1)*np.exp(-np.maximum(t-a,0)/d)
def swish(l,f0,f1,g):          # noise through a moving band
    n=int(l*SR); x=R.standard_normal(n); o=np.zeros(n); q=256; z=None
    for i in range(0,n,q):
        f=f0*(f1/f0)**(i/n); b,a=butter(2,[f*.6/(SR/2),min(.95,f*1.5/(SR/2))],'band'); z=np.zeros(4) if z is None else z; o[i:i+q],z=lfilter(b,a,x[i:i+q],zi=z)
    return o*np.sin(np.pi*np.linspace(0,1,n))**1.3*g
def thump(f,l,g): n=int(l*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*(f*t+f*1.6*.05*(1-np.exp(-t/.05))))*env(n,.003,l/4)*g
def crack(l,g): n=int(l*SR); b,a=butter(2,[900/(SR/2),6500/(SR/2)],'band'); return lfilter(b,a,R.standard_normal(n))*env(n,.001,l/5)*g
def spark(f,g): n=int(.5*SR); t=np.arange(n)/SR; return sum(np.sin(2*np.pi*f*k*t)/k for k in (1,2.01,3.02))*env(n,.002,.11)*g
def put(t,x,pan=0): a=int(t*SR); x=x[:max(0,len(y)-a)]; y[a:a+len(x),0]+=x*(1-pan*.5); y[a:a+len(x),1]+=x*(1+pan*.5)
pl=[]
for n,t in M:
    a=nt(t); f=round(a*30)
    for e in E:                # never over the two of them
        if e['t0']-2.7<f/30<e['t1']: print('meets a chat',n,round(f/30,2),round(e['t0'],2),round(e['t1'],2)); f=int(np.ceil((e['t1']-.05)*30)) if f/30>e['t0'] else f
    pl.append([n,f]); a=f/30; put(a-.1,swish(.38,500,3800,.22)); put(a+.43,thump(64,.5,.3)); put(a+.43,crack(.25,.11)); put(a+.45,spark(1318,.018)); put(a+1.82,swish(.42,900,5200,.2)); put(a+2.2,thump(52,.6,.34)); put(a+2.2,crack(.35,.13))
for e in E:
    f=e['t0']
    if e['kind']=='intro': put(.25,swish(.45,400,2600,.2),-.2); put(.6,spark(988,.02)); A=[l for l in e['L'] if l[0]=='h'][0][2]-.3; put(A-.05,swish(.35,500,4200,.25),.3); put(A+.2,thump(58,.6,.36)); put(A+.2,crack(.3,.12)); put(e['t1']-.35,swish(.5,700,5200,.2)); continue
    for w in 'lh':                         # she steps in softly, she may be talking; he lands
        for a,b in e[w]: pan=.35 if w=='h' else -.35; u=1 if w=='h' else .5; put(a,swish(.26,600,3000,.13*u),pan); put(a+.2,thump(78 if w=='h' else 120,.3,.17 if w=='h' else .05),pan); put(a+.2,spark(659 if w=='h' else 1175,.012*u),pan); put(b-.34,swish(.3,2600,700,.08*u),pan)
y=np.tanh(y*1.02)*.96; sf.write('one.wav',y,SR); json.dump(pl,open('places.json','w')); print(pl,round(len(y)/SR,2),round(float(np.abs(y).max()),2))
