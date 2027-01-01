# the film's own words again, as its recipe says them (Kokoro af_heart, 0.95), clean
import json,os,sys,numpy as np,soundfile as sf,kokoro_onnx,onnxruntime as ort
p,n=int(sys.argv[1]),int(sys.argv[2]); os.makedirs('film/vo',exist_ok=True); o=ort.SessionOptions(); o.intra_op_num_threads=1
k=kokoro_onnx.Kokoro.from_session(ort.InferenceSession('dl/kokoro-v1.0.onnx',o,providers=['CPUExecutionProvider']),'dl/voices-v1.0.bin'); bad=0
B=[(s['id'],b) for s in json.load(open('film/src/timing.json')) for b in s['beats']]
for id,b in B[p::n]:
    f=f"film/vo/{id}-{b['i']:02d}.wav"
    if not os.path.exists(f): x,sr=k.create(b['say'],voice='af_heart',speed=.95,lang='en-us'); sf.write(f,x,sr)
    d=sf.info(f).duration; bad=max(bad,abs(d-b['d']))
print('furthest from the film',round(bad,3),flush=True)
