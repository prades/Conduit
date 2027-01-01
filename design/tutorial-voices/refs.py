import kokoro_onnx, numpy as np, soundfile as sf, librosa
from ref import lively
k=kokoro_onnx.Kokoro('dl/kokoro-v1.0.onnx','dl/voices-v1.0.bin')
R=dict(tease=(["Oh, sure. Of course you did.","And how did that work out for you, exactly?","No, no, please. Go on!"],1.0,1.5),
 warm=(["Hey, this is going to be really fun.","You are going to love it, I promise!","So, are you ready? Let's go!"],1.0,1.4),
 wry=(["Well. That's one way to do it.","I mean, it worked. Mostly!","Okay, it didn't work at all."],.95,1.5))
for v in ('am_michael','am_fenrir','am_puck','bm_george','af_sarah'):
    for m,(T,s,a) in R.items():
        o=[]
        for t in T: x,sr=k.create(t,voice=v,speed=s,lang='en-gb' if v[0]=='b' else 'en-us'); o+=[lively(librosa.effects.trim(x,top_db=45)[0],sr,a),np.zeros(int(.2*sr))]
        y=np.concatenate(o); sf.write(f'play/ref_{v}_{m}.wav',y/np.abs(y).max()*.85,sr)
print('refs')
