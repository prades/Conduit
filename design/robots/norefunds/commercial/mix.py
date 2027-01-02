import numpy as np,soundfile as sf,json,subprocess,librosa
SR=44100; J=json.load(open('at.json')); AT,END=J['AT'],J['END']; N=int(SR*END); V=np.zeros((N,2)); X=np.zeros((N,2)); rng=np.random.default_rng(4)
def put(B,x,t,g=1,pan=0):
    i=int(t*SR); x=x[:max(0,N-i)]; B[i:i+len(x),0]+=x*g*min(1,1-pan); B[i:i+len(x),1]+=x*g*min(1,1+pan)
T=lambda d:np.arange(int(d*SR))/SR
def lp(x,f):
    S=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(S/(1+(q/f)**4),len(x))
def boom(d=.9,f=46,n=.7): t=T(d); return (np.sin(2*np.pi*(f*t+ (150/22)*(1-np.exp(-22*t))))*np.exp(-5*t)+lp(rng.standard_normal(len(t)),1600)*np.exp(-16*t)*2*n+rng.standard_normal(len(t))*np.exp(-60*t)*.5)*.8
def metal(d=1.3): t=T(d); return sum(np.sin(2*np.pi*f*t)*np.exp(-k*t) for f,k in [(212,4),(347,5),(561,6),(893,7),(1420,9),(2310,12)])*.16
def whoosh(d=.35): t=T(d); e=np.sin(np.pi*t/d)**2; return (lp(rng.standard_normal(len(t)),2600)-lp(rng.standard_normal(len(t)),500)*.5)*e*.5
def glass(d=.7):
    o=np.zeros(int(d*SR))
    for i in range(26):
        t=T(.16); f=rng.uniform(2600,8200); x=np.sin(2*np.pi*f*t)*np.exp(-34*t)*rng.uniform(.03,.11); j=int(rng.uniform(0,.5)**1.6*SR); m=min(len(x),len(o)-j); o[j:j+m]+=x[:m]
    return o
def ding(f=1980,d=.9): t=T(d); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.5*t)+.25*np.sin(2*np.pi*f*2.76*t))*np.exp(-6*t)*.22
def chirp(d=.55): t=T(d); f=700+650*np.sin(np.pi*t/d); return np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.10*np.minimum(1,(d-t)*12)
def pop(): t=T(.12); return np.sin(2*np.pi*(260*t+900*t*t*4))*np.exp(-22*t)*.5
for i,a in enumerate(AT):
    x,sr=sf.read(f'v/{i}m.wav'); x=x if x.ndim==1 else x[:,0]; put(V,x,a,1.0)
put(X,whoosh(.4),.1,.9); put(X,pop(),.62,.8); put(X,whoosh(.3),1.36,.7); put(X,whoosh(.26),4.3,1.1,-.3); put(X,boom(1.3),4.56,1.25); put(X,metal(1.6),4.57,.9,-.3); put(X,glass(),4.6,1.2); put(X,ding(1760),5.28,.5)
for t,g in [(6.06,1.0),(7.42,1.1),(9.34,1.35)]: put(X,whoosh(.26),t-.24,.9); put(X,boom(1.0,42+8*(t<7)),t,g); put(X,glass(.5),t+.03,.5)
put(X,metal(.9),7.43,.5); put(X,pop(),8.22,.8); put(X,whoosh(.35),10.1,.9); t=T(1.95); put(X,(lp(rng.standard_normal(len(t)),900)*.35+(rng.random(len(t))>.9994)*.8)*np.minimum(1,t*6),10.12,.28)
put(X,chirp(),13.45,1.0,.5); put(X,whoosh(.4),14.0,1); put(X,ding(1400),14.35,.45); put(X,boom(1.2),17.98,1.2); put(X,metal(1.2),17.99,.7); put(X,ding(2093),18.45,.8); put(X,ding(2637),18.55,.8)
# his own song, stopped dead for "Don't ask."
m=np.concatenate([librosa.load(f'/home/user/Conduit/audio/vend-{i:02d}.mp3',sr=SR,mono=False)[0].T[:int(12.46*SR)] for i in (6,7)])[:N]
g=np.ones(len(m))*.34; tt=np.arange(len(m))/SR; g[(tt>12.15)&(tt<14.05)]=0; g[tt>END-.7]*=np.clip((END-tt[tt>END-.7])/.7,0,1)
env=np.convolve(np.abs(V[:,0])>.02,np.ones(6000)/6000,'same')[:len(m)]; g*=1-.45*np.clip(env*2,0,1); k=400; g=np.convolve(g,np.ones(k)/k,'same')
Y=V*.95+X*.55; Y[:len(m)]+=m*g[:,None]; Y=np.tanh(Y*1.05); Y/=np.abs(Y).max()/.93; sf.write('mix.wav',Y,SR)
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i','t2/%04d.jpg','-i','mix.wav','-af','loudnorm=I=-15:TP=-1.5','-ar','44100','-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart','GRUDGE HEAVY commercial.mp4'],check=True)
