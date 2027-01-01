import json,numpy as np,soundfile as sf,librosa,sherpa_onnx as so,glob
from pick import melody; from script2 import S
X=so.SpeakerEmbeddingExtractor(so.SpeakerEmbeddingExtractorConfig(model='dl/spk/spk.onnx',num_threads=4))
def emb(x,sr): s=X.create_stream(); s.accept_waveform(16000,librosa.resample(x.astype(np.float32),orig_sr=sr,target_sr=16000)); s.input_finished(); e=np.array(X.compute(s)); return e/np.linalg.norm(e)
if __name__=="__main__":
  for nm in ('michael','george'):
      x,sr=sf.read(f'duo/{nm}.wav'); G=json.load(open(f'duo/{nm}.json'))
      for who in (('l','h') if nm=='michael' else 'h'):
          L=[(t,x[int(a*sr):int(b*sr)]) for w,t,a,b in G if w==who]; B=emb(np.concatenate([q for _,q in L])[:20*sr],sr); print('OLD',nm,who,[(round(float(emb(q,sr)@B),2),)+tuple(round(v,1) for v in melody(q.copy(),sr)) for _,q in L])
  for v in ('af_sarah','bm_george','am_michael'):
      for m in('tease','warm','wry'): x,sr=sf.read(f'play/ref_{v}_{m}.wav'); b=emb(np.concatenate([x]),sr); print('ref',v,m,round(float(b@(B if v=='bm_george' else emb(*[(lambda y:(y[0][:20*y[1]],y[1]))(sf.read('duo/michael.wav'))][0]))),2))
