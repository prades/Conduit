import kokoro_onnx, numpy as np, pyworld as pw, soundfile as sf, librosa
if __name__=="__main__": k=kokoro_onnx.Kokoro('dl/kokoro-v1.0.onnx','dl/voices-v1.0.bin')
def lively(x,sr,a=1.55):              # the same voice with its ups and downs opened out
    x=x.astype(np.float64); f,t=pw.harvest(x,sr,f0_floor=60,f0_ceil=500); sp=pw.cheaptrick(x,f,t,sr); ap=pw.d4c(x,f,t,sr); v=f>0; m=np.exp(np.mean(np.log(f[v]))); g=f.copy(); g[v]=m*(f[v]/m)**a; return pw.synthesize(g,sp,ap,sr)
T=["Oh, come on! You did not just say that.","No, really? You're teasing me. I love it!","Okay, okay, tell me the rest. I am dying to hear this!"]
for v,s in [] if __name__!="__main__" else (('am_michael',1.05),('am_fenrir',1.05),('am_puck',1.05),('bm_george',1.08),('af_sarah',1.05)):
    o=[]
    for t in T:
        a,sr=k.create(t,voice=v,speed=s,lang='en-gb' if v[0]=='b' else 'en-us'); o+=[lively(librosa.effects.trim(a,top_db=45)[0],sr),np.zeros(int(.22*sr))]
    y=np.concatenate(o); y=y/np.abs(y).max()*.85; sf.write(f'play/ref_{v}.wav',y,sr); print(v,round(len(y)/sr,1),flush=True)
