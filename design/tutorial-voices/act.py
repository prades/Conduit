# one voice performs another take's timing and melody: python act.py <part> <parts>
import sys,json,glob,os,re,numpy as np,soundfile as sf,librosa,pyworld as pw,kokoro_onnx,difflib,sherpa_onnx as so,onnxruntime as ort
from scipy.signal import medfilt; from scipy.ndimage import gaussian_filter1d as gs
from script2 import S; from cal import emb; from pick import melody
SR=24000; HOP=120
def an(x):
    x=x.astype(np.float64); f,t=pw.harvest(x,SR,f0_floor=65,f0_ceil=450,frame_period=5); f=pw.stonemask(x,f,t,SR); return x,f,t
def contour(f):                        # the melody without gaps or slips, in semitones round its own middle
    v=f>0; i=np.arange(len(f)); m=np.median(f[v]); g=12*np.log2(np.maximum(f,1)/m); ok=v&(np.abs(g)<9.5); g=np.interp(i,i[ok],g[ok]); g=medfilt(g,9); return gs(g,3),m
def perform(src,act,reg,wide):         # src: her voice; act: the take to follow; reg: how far this line sits above or below her middle
    x,f,t=an(src); sp=pw.cheaptrick(x,f,t,SR); ap=pw.d4c(x,f,t,SR); y,fa,_=an(act); ga,_=contour(fa)
    def feat(q): M=librosa.feature.mfcc(y=q.astype(np.float32),sr=SR,n_mfcc=20,hop_length=HOP,n_fft=1024)[1:]; M=(M-M.mean(1,keepdims=True))/(M.std(1,keepdims=True)+1e-6); return np.r_[M,.7*librosa.feature.delta(M)]
    D,p=librosa.sequence.dtw(feat(x),feat(y),metric='euclidean',step_sizes_sigma=np.array([[1,1],[1,2],[2,1],[1,3],[3,1]]),weights_mul=np.array([1,1.1,1.1,1.5,1.5]),weights_add=np.zeros(5)) if .4<len(x)/len(y)<2.4 else (0,None); p=p[::-1]
    n=min(len(fa),p[-1,1]+1); w=np.interp(np.arange(n),p[:,1],p[:,0]); w=np.maximum.accumulate(gs(w,4)); w=np.clip(w,0,len(f)-1); a=w.astype(int); b=np.minimum(a+1,len(f)-1); r=(w-a)[:,None]
    S2=np.exp((1-r)*np.log(sp[a])+r*np.log(sp[b])); A2=(1-r)*ap[a]+r*ap[b]; v=f[np.round(w).astype(int)]>0; g,m=contour(f); base=m
    mix=.8*ga[:n]*wide+.2*g[np.round(w).astype(int)]; F=np.where(v,base*2**((np.clip(mix,-8,10)+reg)/12),0.); z=pw.synthesize(F,S2.copy(order='C'),A2.copy(order='C'),SR,5)
    ea=gs(librosa.feature.rms(y=y.astype(np.float32),hop_length=HOP,frame_length=960)[0][:n],5); ez=gs(librosa.feature.rms(y=z.astype(np.float32),hop_length=HOP,frame_length=960)[0][:n],5); k=min(len(ea),len(ez)); G=np.clip((ea[:k]/ea.max()+.03)/(ez[:k]/ez.max()+.03),.6,1.6)**.5
    return z*np.interp(np.arange(len(z))/HOP,np.arange(k),G)
if __name__=='__main__':
    P,N=int(sys.argv[1]),int(sys.argv[2]); O=[o for q in sorted(glob.glob('play/pick?.json')) for o in json.load(open(q))]; os.makedirs('play/act',exist_ok=True)
    opt=ort.SessionOptions(); opt.intra_op_num_threads=1; k=kokoro_onnx.Kokoro.from_session(ort.InferenceSession('dl/kokoro-v1.0.onnx',opt,providers=['CPUExecutionProvider']),'dl/voices-v1.0.bin')
    d=glob.glob('dl/asr/*/')[0]; R=so.OfflineRecognizer.from_whisper(encoder=d+'base.en-encoder.int8.onnx',decoder=d+'base.en-decoder.int8.onnx',tokens=d+'base.en-tokens.txt',num_threads=1); W=lambda s:re.sub(r"[^a-z' ]",' ',s.lower()).split()
    mid={v:np.median([o['pitch'] for o in O if o['v']==v]) for v in {o['v'] for o in O}}; B={}
    for v,nm in (('am_michael','michael'),('bm_george','george'),('am_fenrir','fenrir'),('am_puck','puck'),('af_sarah','michael')):
        x,sr=sf.read(f'duo/{nm}.wav'); B[v]=emb(np.concatenate([x[int(a*sr):int(b*sr)] for w,t,a,b in json.load(open(f'duo/{nm}.json')) if (w=='l')==(v=='af_sarah')])[:20*sr],sr)
    J=[(v,i) for v in B for i,l in enumerate(S) if (l[0]=='l')==(v=='af_sarah')]; out=[]
    for v,i in J[P::N]:
        T=S[i][1]; c=[o for o in O if o['v']==v and o['i']==i and 2.2<=o['rate']<=5.6]; c.sort(key=lambda o:-(3*o['ok']+min(o['range'],15)/15)); en='en-gb' if v[0]=='b' else 'en-us'
        b0,_=k.create(T,voice=v,speed=1.,lang=en); b0=librosa.effects.trim(b0,top_db=45)[0]
        for o in c[:3]:
            y,_=sf.read(f"play/takes/{v}_{i}_{o['q']}.wav"); y=librosa.effects.trim(y,top_db=40)[0]; sp=float(np.clip(len(b0)/len(y),.8,1.3)); x=librosa.effects.trim(k.create(T,voice=v,speed=sp,lang=en)[0],top_db=45)[0]
            try: z=perform(x,y,float(np.clip(6*np.log2(o['pitch']/mid[v]),-1.5,2.5)),float(np.clip(15/max(o['range'],6),1,1.35)))
            except Exception as e: print('skip',v,i,o['q'],e); continue
            s=R.create_stream(); s.accept_waveform(16000,np.pad(librosa.resample(z.astype(np.float32),orig_sr=SR,target_sr=16000),(1600,4800))); R.decode_stream(s); A,H=W(T),W(s.result.text); ok=sum(m.size for m in difflib.SequenceMatcher(None,A,H).get_matching_blocks())/max(len(A),len(H),1)
            f=f"play/act/{v}_{i}_{o['q']}.wav"; sf.write(f,z/np.abs(z).max()*.8,SR); rg,md=melody(z,SR); print(v,i,o['q'],flush=True); out.append(dict(v=v,i=i,q=o['q'],f=f,ok=round(ok,2),same=round(float(emb(z,SR)@B[v]),2),range=round(rg,1),pitch=round(md),sec=round(len(z)/SR,2),text=s.result.text.strip()))
    json.dump(out,open(f'play/act{P}.json','w'))
