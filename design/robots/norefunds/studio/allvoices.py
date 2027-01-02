import sys,numpy as np,soundfile as sf,librosa,kokoro_onnx,onnxruntime as ort,json
SR=24000; opt=ort.SessionOptions(); opt.intra_op_num_threads=1
k=kokoro_onnx.Kokoro.from_session(ort.InferenceSession('dl/kokoro-v1.0.onnx',opt,providers=['CPUExecutionProvider']),'dl/voices-v1.0.bin'); V=np.load('dl/voices-v1.0.bin'); names=sorted(V.keys())
grp=lambda n:('am','bm','af','bf').index(n[:2]) if n[:2] in ('am','bm','af','bf') else 4+(n[1]=='f')
names.sort(key=lambda n:(grp(n),n)); json.dump(names,open('all/names.json','w')); part=int(sys.argv[1])
for i,n in enumerate(names):
    if i%4!=part: continue
    try:
        x,_=k.create("Hey! You look thirsty. You need a Ree-fresh. No refunds.",voice=n,speed=1.05,lang='en-gb' if n[0]=='b' else 'en-us'); x=librosa.effects.trim(x,top_db=42)[0]; x=x/np.sqrt(np.mean(x[np.abs(x)>.04*np.abs(x).max()]**2))*.1; sf.write(f'all/{i:02d}.wav',np.clip(x,-1,1),SR)
    except Exception as e: print(n,e,flush=True)
