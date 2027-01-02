# NO REFUNDS' voices, drafts: six readings of one pitch. Synthetic voices (Kokoro), two or three mixed into one that is nobody's; the melody opened out and leaned by Praat's overlap-add
import sys,numpy as np,soundfile as sf,librosa,parselmouth,kokoro_onnx,subprocess,json,re,difflib,glob,onnxruntime as ort
from parselmouth.praat import call
SR=24000; opt=ort.SessionOptions(); opt.intra_op_num_threads=1
k=kokoro_onnx.Kokoro.from_session(ort.InferenceSession('dl/kokoro-v1.0.onnx',opt,providers=['CPUExecutionProvider']),'dl/voices-v1.0.bin'); V=np.load('dl/voices-v1.0.bin')
# (text, pace, register in semitones, how open its melody is, the pause after it)
S=[("Heyyy, there you are!",.92,1.5,1.5,.28),("Nice deck, my friend. Nice deck.",.95,-.5,1.3,.30),("You know what it needs? A sponsor.",1.0,0,1.35,.34),("I got six of 'em on the lot. Low miles, no questions.",1.12,.3,1.25,.26),("You like to hit hard? I got hard.",1.08,.8,1.45,.18),("You like poison?",.95,1.2,1.6,.22),("Ohh, baby. I got poison.",.84,-1.2,1.35,.36),("So sign right here, and it's yours.",1.05,.2,1.3,.30),("No refunds.",.82,-1.8,1.2,.2)]
C={1:("THE CLOSER",{'am_fenrir':.7,'am_michael':.3},1.08,0,1.15,'en-us'),2:("SMOOTH MONEY",{'am_onyx':.6,'am_adam':.4},.93,-1.2,1.0,'en-us'),3:("TV LOUDMOUTH",{'am_puck':.75,'am_liam':.25},1.16,1.6,1.3,'en-us'),
   4:("OLD MONEY",{'bm_lewis':.5,'bm_fable':.5},.95,-.4,1.15,'en-gb'),5:("USED CAR UNCLE",{'am_santa':.55,'am_fenrir':.45},1.06,-.6,1.2,'en-us'),6:("SMOOTH TALKER",{'am_eric':.6,'am_echo':.2,'am_puck':.2},1.02,.4,1.3,'en-us')}
def shape(x,reg,wide):
    s=parselmouth.Sound(x.astype(np.float64),SR); M=call(s,'To Manipulation',.01,60,450); P=call(M,'Extract pitch tier'); n=int(call(P,'Get number of points'))
    if n<4: return x
    t=[call(P,'Get time from index',i+1) for i in range(n)]; f=np.array([call(P,'Get value at index',i+1) for i in range(n)]); m=np.median(f); g=12*np.log2(f/m); g=np.where(np.abs(g)>10,0,g); N=call('Create PitchTier','p',0,s.duration)
    for a,b in zip(t,np.clip(g*wide,-7,9)+reg): call(N,'Add point',float(a),float(m*2**(b/12)))
    call([N,M],'Replace pitch tier'); return call(M,'Get resynthesis (overlap-add)').values[0]
i=int(sys.argv[1]); nm,mix,pace,reg,op,lang=C[i]; v=sum(V[a]*w for a,w in mix.items()).astype(np.float32); out=[np.zeros(int(.12*SR))]
for T,p,r,w,z in S:
    x,_=k.create(T,voice=v,speed=float(p*pace),lang=lang); x=librosa.effects.trim(x,top_db=42)[0]; x=shape(x,reg+r*.8,w*op); x=x/np.sqrt(np.mean(x[np.abs(x)>.04*np.abs(x).max()]**2))*.1; q=int(.005*SR); x[:q]*=np.linspace(0,1,q); x[-q*5:]*=np.linspace(1,0,q*5); out+=[x,np.zeros(int(z*SR))]
y=np.concatenate(out); sf.write(f'nr/{i}.wav',y/np.abs(y).max()*.9,SR)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'nr/{i}.wav','-af','highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3,treble=g=2:f=5000,loudnorm=I=-16:TP=-1.5','-ar','44100','-ac','2',f'nr/{i}m.wav'],check=True)
import sherpa_onnx as so; d=glob.glob('dl/asr/*/')[0]; R=so.OfflineRecognizer.from_whisper(encoder=d+'base.en-encoder.int8.onnx',decoder=d+'base.en-decoder.int8.onnx',tokens=d+'base.en-tokens.txt',num_threads=1); s=R.create_stream(); s.accept_waveform(16000,librosa.resample(y.astype(np.float32)*3,orig_sr=SR,target_sr=16000)); R.decode_stream(s); print(i,nm,round(len(y)/SR,1),s.result.text,flush=True)
