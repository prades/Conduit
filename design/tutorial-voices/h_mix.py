import json,glob,numpy as np,soundfile as sf,subprocess,librosa,os
from scipy import signal as sg
from script3 import S
SR=24000; O=[o for f in glob.glob('toast/act?.json') for o in json.load(open(f))]; O=[o for o in O if o['v']!='af_sarah']+[o for f in glob.glob('toast/hact?.json') for o in json.load(open(f))]; rng=np.random.default_rng(3)
if not os.path.exists('play/ido.wav'):
    import kokoro_onnx; from ref import lively; k=kokoro_onnx.Kokoro('dl/kokoro-v1.0.onnx','dl/voices-v1.0.bin'); x,_=k.create('I do!',voice='af_sarah',speed=.82,lang='en-us'); sf.write('play/ido.wav',lively(librosa.effects.trim(x,top_db=42)[0],SR,1.5),SR)
n=int(.28*SR); t=np.arange(n)/SR; ir=np.array([sg.sosfilt(sg.butter(1,[250,5200],'band',fs=SR,output='sos'),rng.standard_normal(n)*np.exp(-t*24)) for _ in (0,1)]); ir/=np.sqrt((ir**2).sum(1,keepdims=True)); ir=np.c_[np.zeros((2,int(.009*SR))),ir]
def lvl(x,db): e=np.abs(x); return x*10**(db/20)/np.sqrt(np.mean(x[e>.04*e.max()]**2))
os.makedirs('toast/page',exist_ok=True)
for v,nm in (('bm_george','intro'),):
    at=0; seg=[]; L=[]
    for i,(w,T,g,_,new) in enumerate(S):
        vv='af_sarah' if w=='l' else v
        if 0: pass
        else: c=[o for o in O if o['v']==vv and o['i']==i]; f=max(c,key=lambda o:4*o['ok']+1.5*o['same']+min(o['range'],15)/15)['f']
        x=lvl(librosa.effects.trim(sf.read(f)[0],top_db=42)[0],-20); q=int(.006*SR); x[:q]*=np.linspace(0,1,q); q=int(.03*SR); x[-q:]*=np.linspace(1,0,q); at+=g; L.append((at,x,w)); seg.append([w,T,round(at,2),round(at+len(x)/SR,2),new]); at+=len(x)/SR
    y=np.zeros((2,int((at+.8)*SR)))
    for a,x,w in L:
        p=(.56,.44) if w=='l' else (.44,.56); i=int(a*SR)
        for c in (0,1): y[c,i:i+len(x)]+=x*p[c]*1.9; r=sg.fftconvolve(x,ir[c])*.13; e=min(len(r),y.shape[1]-i); y[c,i:i+e]+=r[:e]
    sf.write(f'toast/{nm}.wav',y.T/np.abs(y).max()*.9,SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'toast/{nm}.wav','-af','highpass=f=60,loudnorm=I=-16:TP=-1.5','-ar','44100','-b:a','160k',f'toast/page/{nm}.mp3'],check=True); json.dump(seg,open(f'toast/{nm}.json','w')); print(nm,round(at,1),seg[-1],flush=True)
