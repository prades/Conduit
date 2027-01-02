import numpy as np,soundfile as sf,json,librosa
SR=44100; END=87/24; N=int(SR*END); rng=np.random.default_rng(2); X=np.zeros((N,2)); V=np.zeros((N,2)); T=lambda d:np.arange(int(d*SR))/SR
def lp(x,f): S=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(S/(1+(q/f)**4),len(x))
def put(B,x,t,g=1,pan=0): i=int(t*SR); x=x[:max(0,N-i)]; B[i:i+len(x),0]+=x*g*min(1,1-pan); B[i:i+len(x),1]+=x*g*min(1,1+pan)
for i,a in ((0,.42),(1,1.30)): x,_=sf.read(f'../ad/v3/{i}m.wav'); put(V,x if x.ndim==1 else x[:,0],a)
t=T(END)
for p in (0,1): w=rng.standard_normal(N); X[:,p]+=(lp(w,900)*(.5+.5*np.sin(t*1.5+p*.5-1))*.16+(lp(w,5200)-lp(w,1400))*(.35+.65*np.clip(np.sin(t*1.5+p*.5-.4),0,1)**2)*.10)   # waves
q=T(.3); put(X,(lp(rng.standard_normal(len(q)),2600))*np.sin(np.pi*q/.3)**2*.6,.0); q=T(.8); put(X,(np.sin(2*np.pi*(52*q+6*(1-np.exp(-20*q))))*np.exp(-7*q)+lp(rng.standard_normal(len(q)),1500)*np.exp(-13*q)*1.1)*.9,.29)
def metal(d,g): q=T(d); return sum(np.sin(2*np.pi*f*q)*np.exp(-k*q) for f,k in [(212,7),(347,8),(561,9),(893,10),(1420,13)])*g
put(X,metal(.7,.10),.30); [put(X,metal(.35,.05),.36+.07*k,1,(-.5,-.4,.5)[k]) for k in range(3)]; q=T(.9); put(X,(np.sin(2*np.pi*2093*q)+.5*np.sin(2*np.pi*3140*q))*np.exp(-7*q)*.16,2.90,1,.2)
m,_=librosa.load('/home/user/Conduit/audio/vend-06.mp3',sr=SR,mono=False); m=m.T[:N]; e=np.convolve(np.abs(V[:,0])>.02,np.ones(6000)/6000,'same'); g=.34*(1-.45*np.clip(e*2,0,1))*np.clip((END-t)/.4,0,1); Y=V*.95+X*.6+m*g[:,None]; Y=np.tanh(Y); sf.write('snd.wav',Y/np.abs(Y).max()*.9,SR)
