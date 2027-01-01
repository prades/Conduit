# the introduction as two people: her lines the film's own, his short and dry. python duo.py <part> <parts>
import kokoro_onnx, numpy as np, librosa, sys, json, subprocess, soundfile as sf, onnxruntime as ort
SR=24000
T=[('l',"Welcome to Conduit.",.35),('l',"This is a guide to how battles work, and to the many different ways you can win one.",.17),('h',"And a few ways to lose one. Those are shorter.",.38),
('l',"Every fight in Conduit is a card battle. You bring three creatures, called followers, and one deck of cards. So does the robot standing across from you.",.5),('h',"The robot has been practicing. No pressure.",.4),
('l',"You won't be mashing any buttons.",.5),('h',"Shame. I'm quite good at that.",.42),
('l',"You read the field, you make a plan, and then you watch it all play out.",.45),('h',"That last part is usually where I lose the plan.",.4),
('l',"We'll start with the basics, take a look at the cards, and then spend most of our time on the fun part. Strategy.",.5),('h',"She means that, by the way.",.5),('l',"I do.",.35)]
M=[('michael','am_michael',.95),('fenrir','am_fenrir',.97),('puck','am_puck',.95),('george','bm_george',.97)]
p,n=int(sys.argv[1]),int(sys.argv[2]); so=ort.SessionOptions(); so.intra_op_num_threads=2
k=kokoro_onnx.Kokoro.from_session(ort.InferenceSession('dl/kokoro-v1.0.onnx',so,providers=['CPUExecutionProvider']),'dl/voices-v1.0.bin')
def lvl(x,db): e=np.abs(x); m=e>.03*e.max(); return x*10**(db/20)/np.sqrt(np.mean(x[m]**2))
def say(t,v,s): a,_=k.create(t,voice=v,speed=s,lang='en-gb' if v[0]=='b' else 'en-us'); return lvl(librosa.effects.trim(a,top_db=45)[0].astype(float),-20)
import os
def her(i,t):
    f=f'duo/raw/l{i}.npy'
    if not os.path.exists(f): np.save(f+f'.{p}.npy',say(t,'af_sarah',.92)); os.replace(f+f'.{p}.npy',f)
    return np.load(f)
for name,v,s in M[p::n]:
    y=[np.zeros(int(.3*SR))]; at=.3; seg=[]
    for i,(w,t,gap) in enumerate(T):
        x=her(i,t) if w=='l' else say(t,v,s); g=gap if i else 0; y+=[np.zeros(int(g*SR)),x]; at+=g; seg.append([w,t,round(at,2),round(at+len(x)/SR,2)]); at+=len(x)/SR
    y=np.r_[tuple(y+[np.zeros(int(.6*SR))])]; sf.write(f'duo/{name}.wav',y,SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'duo/{name}.wav','-af','loudnorm=I=-16:TP=-1.5','-ar','44100','-b:a','128k',f'duo/page/{name}.mp3'],check=True); json.dump(seg,open(f'duo/{name}.json','w')); print(name,round(len(y)/SR,1),[q[3]-q[2] for q in seg if q[0]=='h'],flush=True)
