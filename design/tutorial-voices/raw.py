import kokoro_onnx, numpy as np, hashlib, os, sys, librosa
import onnxruntime as ort
from cast import C,LADY0
LADY=sys.argv[1]; LSP=float(sys.argv[2]); part,n=int(sys.argv[3]),int(sys.argv[4])
so=ort.SessionOptions(); so.intra_op_num_threads=2
k=kokoro_onnx.Kokoro.from_session(ort.InferenceSession('dl/kokoro-v1.0.onnx',so,providers=['CPUExecutionProvider']),'dl/voices-v1.0.bin')
os.makedirs('raw',exist_ok=True)
J=[('lady0',LADY,LADY0,LSP)]
for c in C:
    for i,(w,t) in enumerate(c['L']):
        if w=='l': J.append((f"{c['k']}{i}",LADY,t,LSP))
        elif w=='s': J.append((f"{c['k']}{i}",'bm_lewis' if 0 else 'am_puck',t,1.02))
        elif w=='1': J.append((f"{c['k']}{i}",'am_liam',t,1.08))
        else:
            J.append((f"{c['k']}{i}",c['v'],t,c['sp']))
            if c.get('choir'):
                for q,v in enumerate(['bf_isabella','am_onyx','bm_fable','af_kore']): J.append((f"{c['k']}{i}_{q}",v,t,c['sp']))
for name,v,t,s in J[part::n]:
    f=f'raw/{name}.npy'; h=f'{v}|{t}|{s}'
    if os.path.exists(f) and open(f+'.t').read()==h: continue
    a,sr=k.create(t,voice=v,speed=s,lang='en-gb' if v[0]=='b' else 'en-us'); a,_=librosa.effects.trim(a,top_db=45); np.save(f,a.astype(np.float32)); open(f+'.t','w').write(h); print(name,v,round(len(a)/sr,2),flush=True)
