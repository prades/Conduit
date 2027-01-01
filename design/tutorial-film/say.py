import sys,os,json,time,hashlib
sys.path.insert(0,'.')
import numpy as np, soundfile as sf, onnxruntime as rt
from kokoro_onnx import Kokoro
from script import S
V=sys.argv[1]; SP=float(sys.argv[2]); only=sys.argv[3].split(',') if len(sys.argv)>3 else None
so=rt.SessionOptions(); so.intra_op_num_threads=int(os.environ.get('TH','1')); so.inter_op_num_threads=1
k=Kokoro.from_session(rt.InferenceSession('tts/kokoro.onnx',so,providers=['CPUExecutionProvider']),'tts/voices.bin')
SAY={"Conduit":"Conduit"}
os.makedirs('vo/'+V,exist_ok=True); t=time.time()
for sc,B in S:
    if only and sc not in only: continue
    for i,b in enumerate(B):
        h=hashlib.md5((b+str(SP)).encode()).hexdigest()[:8]; f=f'vo/{V}/{sc}-{i:02d}-{h}.wav'
        if os.path.exists(f): continue
        a,r=k.create(b,voice=V,speed=SP,lang='en-gb' if V[0]=='b' else 'en-us'); sf.write(f,a,r)
print('done',V,round(time.time()-t))
