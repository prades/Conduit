import kokoro_onnx,soundfile as sf,librosa,json,numpy as np,glob,sherpa_onnx as so; from ref import lively
k=kokoro_onnx.Kokoro('dl/kokoro-v1.0.onnx','dl/voices-v1.0.bin'); d=glob.glob('dl/asr/*/')[0]; R=so.OfflineRecognizer.from_whisper(encoder=d+'base.en-encoder.int8.onnx',decoder=d+'base.en-decoder.int8.onnx',tokens=d+'base.en-tokens.txt',num_threads=3); out=[]
for i,t,s,a in ((8,"Then what the hell... was the inferno for?",.98,1.35),(11,"Fire.",.74,1.3)):
    x,sr=k.create(t,voice='bm_george',speed=s,lang='en-gb'); x=librosa.effects.trim(x,top_db=45)[0]; z=lively(x,sr,a); f=f'toast/act/fix_{i}.wav'; sf.write(f,z/np.abs(z).max()*.8,sr)
    q=R.create_stream(); q.accept_waveform(16000,np.pad(librosa.resample(z.astype(np.float32),orig_sr=sr,target_sr=16000),(1600,4800))); R.decode_stream(q); print(i,round(len(z)/sr,2),q.result.text); out.append(dict(v='bm_george',i=i,q=9,f=f,ok=1.3,same=1,range=15,pitch=140,sec=1,text=''))
json.dump(out,open('toast/act9.json','w'))
