# the cuts' sound: his own song under it, a sound on every move, and his name said once at the end (voice 40, slow)
import numpy as np,soundfile as sf,librosa,kokoro_onnx,onnxruntime as ort,subprocess
SR=44100; END=13.0; N=int(SR*END); X=np.zeros((N,2)); rng=np.random.default_rng(4); T=lambda d:np.arange(int(d*SR))/SR
def put(x,t,g=1,pan=0):
    i=int(t*SR); x=x[:max(0,N-i)]; X[i:i+len(x),0]+=x*g*min(1,1-pan); X[i:i+len(x),1]+=x*g*min(1,1+pan)
def lp(x,f): S=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(S/(1+(q/f)**4),len(x))
def hp(x,f): return x-lp(x,f)
def whoosh(d=.4,f=2600): t=T(d); return lp(rng.standard_normal(len(t)),f)*np.sin(np.pi*t/d)**2*.7
def boom(d=.9,f=46): t=T(d); return (np.sin(2*np.pi*(f*t+(150/22)*(1-np.exp(-22*t))))*np.exp(-5*t)+lp(rng.standard_normal(len(t)),1600)*np.exp(-16*t)*1.2)*.8
def crack(): t=T(.25); return (hp(rng.standard_normal(len(t)),1800)*np.exp(-38*t)+np.sin(2*np.pi*190*t)*np.exp(-30*t))*.9
def fizz(d=1.3): t=T(d); return hp(rng.standard_normal(len(t)),5200)*np.exp(-2.6*t)*(1-np.exp(-40*t))*.35
def ding(f=1760,d=.9): t=T(d); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.5*t)+.25*np.sin(2*np.pi*f*2.01*t))*np.exp(-6*t)*.22
def slide(d=.5,a=300,b=90): t=T(d); f=a*(b/a)**(t/d); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-3*t)*.35
# 1 the turn
put(whoosh(.45),.92,.9); put(ding(1568),2.2,.8); 
# 2 the bite
put(whoosh(.5,1800),3.05,.5); put(crack(),3.66,1.1); put(boom(.7,60),3.66,.6); put(fizz(1.4),3.7,1.0); put(ding(2093),4.95,.8)
# 3 the toss
put(slide(.7,120,260),5.55,.5); put(whoosh(.3,4000),6.3,1.0); put(whoosh(1.0,1400),6.5,.6); put(boom(1.0,52),7.56,1.0)
# 4 the hang
put(slide(.45,420,110),8.0,.6); put(boom(.5,80),8.32,.5); put(ding(1760),9.5,.8)
# the stamp
put(boom(1.2,44),10.72,1.1); put(crack(),10.72,.5)
m=np.concatenate([librosa.load(f'/home/user/Conduit/audio/vend-{i:02d}.mp3',sr=SR,mono=False)[0].T for i in (6,7)])
while len(m)<N: m=np.concatenate([m,m])
m=m[:N]; g=np.ones(N)*.42; tt=np.arange(N)/SR; g[tt>10.72]*=.5; g[tt>END-1]*=np.clip((END-tt[tt>END-1]),0,1)
opt=ort.SessionOptions(); opt.intra_op_num_threads=2; k=kokoro_onnx.Kokoro.from_session(ort.InferenceSession('dl/kokoro-v1.0.onnx',opt,providers=['CPUExecutionProvider']),'dl/voices-v1.0.bin'); V=np.load('dl/voices-v1.0.bin')
v,_=k.create("No refunds.",voice=V['zm_yunyang'].astype(np.float32),speed=.8,lang='en-us'); v=librosa.effects.trim(v,top_db=42)[0]; v=librosa.resample(v,orig_sr=24000,target_sr=SR); v=v/np.abs(v).max()*.9
i=int(11.15*SR); Vv=np.zeros((N,2)); Vv[i:i+len(v)]+=v[:N-i,None]; g[i-2000:i+len(v)+4000]*=.45
Y=X*.6+m*g[:,None]+Vv*.95; Y=np.tanh(Y*1.05); Y/=np.abs(Y).max()/.93; sf.write('../rac/cuts.wav',Y,SR); print('sound',len(Y)/SR)
