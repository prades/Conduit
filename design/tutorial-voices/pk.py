import sherpa_onnx as s, soundfile as sf, numpy as np, pyworld as pw, sys, time, glob
d=glob.glob('dl/pocket/*/')[0]
def tts(th=2): return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(pocket=s.OfflineTtsPocketModelConfig(lm_flow=d+'lm_flow.onnx',lm_main=d+'lm_main.onnx',encoder=d+'encoder.onnx',decoder=d+'decoder.onnx',text_conditioner=d+'text_conditioner.onnx',vocab_json=d+'vocab.json',token_scores_json=d+'token_scores.json'),num_threads=th,provider='cpu')))
def gen(T,v,t,seed=0,temp=.8,steps=6,ref=None):
    r,sr=sf.read(ref or f'play/ref_{v}.wav',dtype='float32'); g=s.GenerationConfig(); g.reference_audio=r; g.reference_sample_rate=sr; g.num_steps=steps; g.extra={'temperature':str(temp),'seed':str(seed),'max_reference_audio_len':'12'}; a=T.generate(t,g); return np.array(a.samples,dtype=float),a.sample_rate
def f0(x,sr): f,_=pw.harvest(x.astype(np.float64),sr,f0_floor=60,f0_ceil=500); f=f[f>0]; return (round(float(np.median(f))),round(float(np.std(12*np.log2(f/np.median(f)))),1)) if len(f) else (0,0)
if __name__=='__main__':
    T=tts(4); t0=time.time()
    for v in ('am_michael','bm_george','af_sarah'):
        r,sr=sf.read(f'play/ref_{v}.wav'); print(v,'ref',f0(r,sr))
        for sd in (1,2,3):
            x,sr=gen(T,v,"Shame. I'm quite good at that." if v[0]!='a' or v[1]=='m' else "You won't be mashing any buttons.",sd); sf.write(f'play/t_{v}_{sd}.wav',x,sr); print('  ',sd,round(len(x)/sr,2),f0(x,sr),round(time.time()-t0,1),flush=True)
