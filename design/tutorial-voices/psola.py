# the speaker's own clean recording, its melody and pace leaned toward the livelier take, the sound itself untouched (no vocoder): python psola.py <part> <parts>
import sys,json,glob,os,re,difflib,numpy as np,soundfile as sf,librosa,parselmouth,kokoro_onnx,sherpa_onnx as so,onnxruntime as ort
from parselmouth.praat import call
from scipy.signal import medfilt; from scipy.ndimage import gaussian_filter1d as gs
from script4 import S
SR=24000; HOP=240
def con(x):
    p=parselmouth.Sound(x,SR).to_pitch_ac(time_step=.01,pitch_floor=70,pitch_ceiling=420); f=p.selected_array['frequency']; t=p.xs(); v=f>0
    if v.sum()<8: return None
    m=np.median(f[v]); g=12*np.log2(np.maximum(f,1)/m); ok=v&(np.abs(g)<9); g=medfilt(np.interp(t,t[ok],g[ok]),7); return t,gs(g,2),v,m
def lean(x,y,k=.5):
    a,b=con(x),con(y)
    if a is None or b is None: return x
    t,g,v,m=a; tb,gb,_,_=b
    def feat(q): M=librosa.feature.mfcc(y=q.astype(np.float32),sr=SR,n_mfcc=20,hop_length=HOP,n_fft=1024)[1:]; return (M-M.mean(1,keepdims=True))/(M.std(1,keepdims=True)+1e-6)
    _,p=librosa.sequence.dtw(feat(x),feat(y),metric='euclidean',step_sizes_sigma=np.array([[1,1],[1,2],[2,1]]),weights_mul=np.array([1,1.2,1.2]),weights_add=np.zeros(3)); p=p[::-1]
    n=int(p[-1,0])+1; w=np.interp(np.arange(n),p[:,0],p[:,1]); w=gs(np.maximum.accumulate(w),5)*HOP/SR; T=np.arange(n)*HOP/SR; tk=np.interp(np.interp(t,T,w),tb,gb); ng=np.clip(k*tk*1.15+(1-k)*g*1.15,-7,9)
    s=parselmouth.Sound(x,SR); M=call(s,'To Manipulation',.01,70,420); P=call('Create PitchTier','p',0,s.duration)
    for ti,gi,vi in zip(t,ng,v):
        if vi: call(P,'Add point',float(ti),float(m*2**(gi/12)))
    call([P,M],'Replace pitch tier'); r=np.gradient(w,HOP/SR); r=np.clip(1+.5*(gs(r,8)-1),.84,1.28); D=call('Create DurationTier','d',0,s.duration)
    for i in range(0,n,5): call(D,'Add point',float(T[i]),float(r[i]))
    call([D,M],'Replace duration tier'); return call(M,'Get resynthesis (overlap-add)').values[0]
if __name__=='__main__':
    p,n=int(sys.argv[1]),int(sys.argv[2]); O=[o for q in glob.glob('film/pick?.json') for o in json.load(open(q))]; opt=ort.SessionOptions(); opt.intra_op_num_threads=1
    k=kokoro_onnx.Kokoro.from_session(ort.InferenceSession('dl/kokoro-v1.0.onnx',opt,providers=['CPUExecutionProvider']),'dl/voices-v1.0.bin')
    d=glob.glob('dl/asr/*/')[0]; R=so.OfflineRecognizer.from_whisper(encoder=d+'base.en-encoder.int8.onnx',decoder=d+'base.en-decoder.int8.onnx',tokens=d+'base.en-tokens.txt',num_threads=1); W=lambda s:re.sub(r"[^a-z' ]",' ',s.lower()).split()
    def hear(z,T): s=R.create_stream(); s.accept_waveform(16000,np.pad(librosa.resample(z.astype(np.float32),orig_sr=SR,target_sr=16000),(1600,4800))); R.decode_stream(s); A,H=W(T),W(s.result.text); return difflib.SequenceMatcher(None,''.join(A),''.join(H)).ratio(),s.result.text.strip()
    out=[]
    for i,(w,T,_,_m,_n) in list(enumerate(S))[p::n]:
        v,sp=('af_heart',.97) if w=='l' else ('bm_george',.98); c=[o for o in O if o['i']==i and 2<=o['rate']<=6]; c.sort(key=lambda o:-(3*o['ok']+min(o['range'],15)/15))
        x=librosa.effects.trim(k.create(T,voice=v,speed=sp,lang='en-gb' if w=='h' else 'en-us')[0],top_db=45)[0].astype(float); best=None
        for o in c[:2]:
            y=librosa.effects.trim(sf.read(f"film/takes/{o['v']}_{i}_{o['q']}.wav")[0],top_db=40)[0]
            if not .45<len(x)/len(y)<2.2: continue
            try: z=lean(x,y)
            except Exception as e: print('skip',i,e); continue
            q,t=hear(z,T); 
            if best is None or q>best[0]+.03: best=(q,t,z,'lean')
            if q>.97: break
        if best is None or best[0]<.9:
            q,t=hear(x,T)
            if best is None or q>best[0]+.03: best=(q,t,x,'plain')
        z=best[2]; sf.write(f'film/act/{i}.wav',z/np.abs(z).max()*.8,SR); out.append(dict(i=i,w=w,t=T,q=round(best[0],2),heard=best[1],how=best[3],sec=round(len(z)/SR,2))); print(i,round(best[0],2),flush=True)
    json.dump(out,open(f'film/act{p}.json','w'))
