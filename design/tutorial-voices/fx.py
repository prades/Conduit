import numpy as np, librosa, hashlib, sys, os, subprocess
from scipy import signal as sg
from cast import C,LADY0
SR=44100; rng=np.random.default_rng(7); os.makedirs('out',exist_ok=True)
def load(n): a=np.load(f'raw/{n}.npy').astype(float); return librosa.resample(a,orig_sr=24000,target_sr=SR)
def rms(x): e=np.abs(x); m=e>0.02*e.max(); return np.sqrt(np.mean(x[m]**2))+1e-9
def lvl(x,db): return x*(10**(db/20)/rms(x))
def down(x,st):                       # a bigger (or smaller) throat: pitch and size together
    r=2**(-st/12); return librosa.resample(x,orig_sr=SR,target_sr=int(SR*r)) if abs(st)>.01 else x
def bq(x,t,f,o=2): return sg.sosfilt(sg.butter(o,f,t,fs=SR,output='sos'),x)
def env(x,ms=18): w=int(SR*ms/1000); return np.sqrt(np.convolve(x*x,np.ones(w)/w,'same'))
def noise(n): return rng.standard_normal(n)
def ir(sec,lp,pre=.02):
    n=int(SR*sec); t=np.arange(n)/SR; h=noise(n)*np.exp(-6.9*t/sec); dark=bq(h,'low',lp*.45); m=np.clip(t/sec*2,0,1); h=bq(h,'low',lp)*(1-m)+dark*m; h=np.r_[np.zeros(int(SR*pre)),h]; return h/np.sqrt((h*h).sum())
IR={'hall':ir(2.6,6500,.028),'cave':ir(4.2,3600,.05),'room':ir(.7,7000,.01)}
def verb(x,wet,k='hall'): y=np.r_[x,np.zeros(int(SR*2.2))]; w=sg.fftconvolve(y,IR[k])[:len(y)]; w=bq(w,'high',180); return y+wet*w*(rms(x)/(rms(w)+1e-9))*.9
def add(y,x,at,g=1.):
    i=int(at*SR); n=i+len(x); y=y if len(y)>=n else np.r_[y,np.zeros(n-len(y))]; y[i:n]+=x*g; return y
def glass(x,amt,chord):               # the words ring a set of glasses tuned to a chord
    ex=bq(x,'high',500)+.15*noise(len(x))*env(x); y=np.zeros(len(x))
    for i,f in enumerate(chord):
        for h,g in ((1,1),(2.76,.5),(5.4,.22)):
            if f*h<12000: b,a=sg.iirpeak(f*h,90+30*i,fs=SR); y+=g*sg.lfilter(b,a,ex)
    return x+amt*y*(rms(x)/(rms(y)+1e-9))
def bell(f,sec,g=1.,bright=1.):
    t=np.arange(int(SR*sec))/SR; return g*sum(a*np.sin(2*np.pi*f*h*t+p)*np.exp(-t*d/sec*5) for h,a,d,p in ((1,1,1,0),(2.0,.35,1.5,1),(2.76,.5*bright,2,.4),(5.4,.28*bright,3.2,2),(8.93,.14*bright,4.5,1.2)))
def boom(sec=1.6,f0=88,f1=31): t=np.arange(int(SR*sec))/SR; f=f1+(f0-f1)*np.exp(-t*9); return np.tanh(1.8*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*3.2))+.25*bq(noise(len(t)),'low',300)*np.exp(-t*6)*3
def rocks(sec,rate,seed=1):           # stones knocking and grinding
    r=np.random.default_rng(seed); y=np.zeros(int(SR*sec))
    for _ in range(int(sec*rate)):
        i=int(r.uniform(0,sec*.96)*SR); f=r.uniform(160,1500); n=int(SR*r.uniform(.03,.11)); n=min(n,len(y)-i); t=np.arange(n)/SR; y[i:i+n]+=r.uniform(.2,1)**2*(np.sin(2*np.pi*f*t)*.6+r.standard_normal(n)*.5)*np.exp(-t*r.uniform(45,120))
    g=bq(r.standard_normal(len(y)),'band',(70,420)); g*=1+.9*np.clip(bq(r.standard_normal(len(y)),'low',14)*14,-1,2); return bq(y,'low',3600)+.22*g
def crackle(n,rate,lo=900): y=(rng.random(n)<rate/SR)*rng.uniform(-1,1,n)*6; return bq(y,'high',lo)
CH={'ringmaster':(523.25,659.25,783.99,1046.5),'host':(311.13,466.16,587.33,783.99),'ancient':(220,329.63,440,493.88),'diva':(587.33,739.99,880,1174.66),'storm':(440,622.25,932.33),'choir':(261.63,329.63,392,523.25,783.99),'shard':(196,233.08,293.66)}
def enter(k):                         # what comes in before its first word: (sound, seconds until the words)
    if k=='fanfare':
        y=np.zeros(1); saw=lambda f,s:bq(sum(np.sin(2*np.pi*f*h*np.arange(int(SR*s))/SR)/h for h in range(1,12)),'low',2600)*np.minimum(1,np.arange(int(SR*s))/SR/.015)*np.exp(-np.arange(int(SR*s))/SR*3.2)
        for i,(t,f) in enumerate(((0,(392,)),(.11,(392,)),(.22,(392,)),(.34,(523.25,659.25,783.99)))): 
            for q in f: y=add(y,saw(q,.16 if i<3 else .95),t,.34)
        return add(add(y,boom(1.2),.34,.5),bell(2093,1.4),.36,.12),.72
    if k=='rocks': return add(rocks(1.1,34,3)*1.5,boom(1.3,70,27),.05,.9),1.3
    if k=='chime': return add(add(bell(622.25,1.8),bell(932.33,1.8),.13),bell(1174.66,2.2),.27,1)*.34,.62
    if k=='wind': n=int(SR*2.2); w=bq(noise(n),'band',(260,900))*np.hanning(n)*3; return add(w,bell(220,2.4),.45,.35),1.0
    if k=='bell': b=sum(bell(f,1.1,g) for f,g in ((1180,1),(1630,.7),(2210,.4))); return add(add(b*.33,b*.33,.19),b*.4,.38),.8
    if k=='eruption': n=int(SR*1.5); r=bq(noise(n),'low',240)*np.minimum(1,np.arange(n)/SR/.5)**2*np.exp(-np.maximum(0,np.arange(n)/SR-.55)*3)*6; return add(add(r,boom(1.7,110,26),.5,1.15),rocks(.6,40,9),.45,.6),1.3
    if k=='sparkle': y=np.zeros(1); [y:=add(y,bell(f,1.3,.2),.05*i) for i,f in enumerate((1174.66,1479.98,1760,2349.3,2959.96,3520))]; return y,.5
    if k=='zap':
        n=int(SR*.42); t=np.arange(n)/SR; z=sg.sawtooth(2*np.pi*np.cumsum(1900*np.exp(-t*9)+110)/SR)*np.exp(-t*7)*(.5+.5*np.sign(np.sin(2*np.pi*57*t))); return add(z*.55+crackle(n,500)*.35*np.exp(-t*5),boom(.6,140,50),0,.4),.42
    if k=='choir': n=int(SR*1.9); t=np.arange(n)/SR; w=sum(np.sin(2*np.pi*f*t*(1+d)+3*np.sin(2*np.pi*4.7*t)*.02*f/200)/(1+i*.4) for i,f in enumerate((261.63,329.63,392,523.25)) for d in (-.003,0,.004)); return bq(w,'band',(250,2600))*np.sin(np.pi*np.clip(t/1.9,0,1))**1.3*.17,.8
def voice(c,name):
    x=lvl(down(load(name),c['st']),-20); k=c['k']
    if c.get('choir'):                # the same words, sung by throats of different sizes, a hair apart
        b=x.copy()
        for st,g,dl in ((5,.5,.009),(-5,.6,.014),(9,.22,.019),(-.35,.45,.022)): x=add(x,lvl(librosa.effects.pitch_shift(b,sr=SR,n_steps=st),-20),dl,g)
    if c['sub']: s=librosa.effects.pitch_shift(x,sr=SR,n_steps=-12,n_fft=4096); x=x+c['sub']*bq(s,'low',420)*1.5
    if c['grav']: n=len(x); m=np.clip(.5+bq(noise(n),'band',(24,62))*7,0,1.4); x=x*(1-c['grav'])+c['grav']*x*m*1.25; x=x+c['grav']*.16*bq(noise(n),'band',(300,1800))*env(x)*3
    if c.get('drive'): d=c['drive']; h=lvl(x,-9); x=(1-d)*x+d*lvl(bq(np.tanh(3.2*h)+.25*np.tanh(8*h**2),'low',5200),-20)
    if c.get('whisper'): S=librosa.stft(x,n_fft=1024,hop_length=256); w=librosa.istft(np.abs(S)*np.exp(2j*np.pi*rng.random(S.shape)),hop_length=256,length=len(x)); x=x+c['whisper']*bq(w,'high',900)*1.3
    if c.get('pa'): p=bq(bq(x,'high',330,3),'low',3600,3); p=lvl(np.tanh(5*p/(np.abs(p).max()+1e-9)),-20); x=(1-c['pa'])*x+c['pa']*p
    if c.get('zap'): n=len(x); t=np.arange(n)/SR; z=c['zap']; rm=x*np.sin(2*np.pi*73*t); x=x*(1-.1*z)+rm*.2*z+crackle(n,70)*env(x)*.5*z
    if c['glass']: x=glass(x,c['glass'],CH[k])
    if c.get('rock'): x=add(x,lvl(rocks(len(x)/SR,7,len(name)+5),-34+6*c['rock']),0)
    if c.get('lava'): x=x+c['lava']*(crackle(len(x),38,400)*.05+.03*bq(noise(len(x)),'low',150)*4)
    x=lvl(x,-18)
    if c.get('slap'): x=add(x,bq(x,'low',2600),.17,c['slap']); x=add(x,bq(x,'low',1800),.34,c['slap']*.45)
    return verb(x,c['hall'],'cave' if k in('ancient','shard') else 'hall')
def lady(n): return verb(lvl(load(n),-19.5),.05,'room')
def dry(n): return len(load(n))/SR
def build(c):
    y=np.zeros(1); l0=lady('lady0'); t0=dry('lady0')-.06; cut=int(t0*SR); l0=l0[:cut]; l0[-int(.02*SR):]*=np.linspace(1,0,int(.02*SR)); y=add(y,l0,.15)
    e,w=enter(c['enter']); y=add(y,verb(lvl(e,-19),.3),.15+t0-.03); t=.15+t0+w; seg=[]
    for i,(who,txt) in enumerate(c['L']):
        n=f"{c['k']}{i}"
        if who=='l': x=lady(n); d=dry(n); t+=.28
        elif who=='1': x=verb(glass(lvl(down(load(n),2),-20),.15,CH['choir']),.25); d=dry(n)*2**(-2/12); t+=.2
        elif who=='s': x=verb(glass(lvl(down(load(n),4.5),-20),.10,(1567.98,2093)),.06,'room'); d=dry(n)*2**(-4.5/12); t+=.75 if i==1 else .22
        else: x=voice(c,n); d=dry(n)*2**(-c['st']/12); t+=.25 if i else 0
        y=add(y,x,t); seg.append((who,txt,round(t,2),round(t+d,2))); t+=d
    y=y[:int((t+1.9)*SR)]; f=int(.9*SR); y[-f:]*=np.linspace(1,0,f)**1.5; y=np.tanh(y*1.1/max(1e-9,np.percentile(np.abs(y),99.97)))*.9
    import soundfile as sf; w=f"out/{c['k']}.wav"; sf.write(w,y,SR); i=C.index(c)+1
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar','44100','-b:a','128k',f"out/{i:02d}-{c['k']}.mp3"],check=True); import json; json.dump(dict(k=c['k'],n=c['n'],d=c['d'],f=f'{i:02d}-'+c['k']+'.mp3',s=[['l',LADY0.replace('...',''),.15,round(.15+t0,2)]]+[list(q) for q in seg]),open(f"out/{c['k']}.json",'w')); print(c['k'],flush=True)
if __name__=='__main__':
    p,n=int(sys.argv[1]),int(sys.argv[2])
    for c in C[p::n]: build(c)
