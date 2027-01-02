# NO REFUNDS' NARRATION (the owner, 2027-01-02: "You can go with the first voice you sent me I'd like narration in these videos"): voice 1 of voices.py, THE CLOSER, a clip a part of his commercial (js/norefundsfilm.js),
# each of its lines' moments printed for the film to keep time by. Synthetic voices (Kokoro) mixed into one that is nobody's; run where voices.py runs.   python narrate.py <out dir>   -> <out>/<part>.mp3, <out>/times.json
import sys,os,numpy as np,soundfile as sf,librosa,parselmouth,kokoro_onnx,subprocess,json,glob,onnxruntime as ort
from parselmouth.praat import call
SR=24000; OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True); opt=ort.SessionOptions(); opt.intra_op_num_threads=4
k=kokoro_onnx.Kokoro.from_session(ort.InferenceSession('dl/kokoro-v1.0.onnx',opt,providers=['CPUExecutionProvider']),'dl/voices-v1.0.bin'); V=np.load('dl/voices-v1.0.bin')
v=(V['am_fenrir']*.7+V['am_michael']*.3).astype(np.float32); PACE,OPEN=1.08,1.15
# a part: its lines (text, pace, register in semitones, how open its melody is, the pause after)
S={'open':[("Sick of losing?",.95,.4,1.5,.34),("Get a sponsor!",.98,1.2,1.6,.5),("You look like someone who loses.",1.0,-.8,1.3,.1)],
 'grudge':[("Grudge Heavy!",.95,.9,1.45,.3),("They hit hard.",.96,.2,1.4,.42),("Runs on anger. One previous owner. Don't ask.",1.04,-.5,1.3,.1)],
 'motherwall':[("Mother wall.",.95,-.2,1.4,.3),("They guard.",.94,.2,1.4,.42),("She takes the hit, so you don't have to.",1.0,-.4,1.35,.1)],
 'morewatt':[("More Watt!",.96,1.4,1.6,.3),("They power up!",.98,.9,1.5,.42),("More power than you'll ever need. You'll need it.",1.06,0,1.35,.1)],
 'kelvin':[("Kelvin and Cross.",.95,-.5,1.3,.3),("They aim.",.9,-.3,1.3,.42),("Never misses. Neither does the bill.",.98,-.6,1.35,.1)],
 'honeybane':[("Honey bane.",.92,.3,1.45,.3),("Poisons them. Heals you.",.98,.1,1.4,.42),("Read the small print.",1.02,0,1.3,.34),("Actually, don't.",1.0,-.9,1.35,.1)],
 'elsewhere':[("Elsewhere.",.88,-.3,1.4,.3),("They move things.",.96,-.2,1.35,.42),("Now you see it.",.96,.2,1.35,.32),("Now you don't.",.94,-.8,1.3,.1)],
 'end':[("So. Pick a sponsor.",1.0,.2,1.35,.24),("Put eight of its cards in your deck.",1.06,0,1.3,.22),("Do its challenges.",1.02,0,1.35,.22),("Take its gear!",.98,.9,1.5,.5),("No refunds.",.86,-1.2,1.3,.1)]}
def shape(x,reg,wide):
    s=parselmouth.Sound(x.astype(np.float64),SR); M=call(s,'To Manipulation',.01,60,450); P=call(M,'Extract pitch tier'); n=int(call(P,'Get number of points'))
    if n<4: return x
    t=[call(P,'Get time from index',i+1) for i in range(n)]; f=np.array([call(P,'Get value at index',i+1) for i in range(n)]); m=np.median(f); g=12*np.log2(f/m); g=np.where(np.abs(g)>10,0,g); N=call('Create PitchTier','p',0,s.duration)
    for a,b in zip(t,np.clip(g*wide,-7,9)+reg): call(N,'Add point',float(a),float(m*2**(b/12)))
    call([N,M],'Replace pitch tier'); return call(M,'Get resynthesis (overlap-add)').values[0]
import sherpa_onnx as so; d=glob.glob('dl/asr/*/')[0]; R=so.OfflineRecognizer.from_whisper(encoder=d+'base.en-encoder.int8.onnx',decoder=d+'base.en-decoder.int8.onnx',tokens=d+'base.en-tokens.txt',num_threads=4); T={}
for part,lines in S.items():
    out=[np.zeros(int(.05*SR))]; at=[]
    for txt,p,r,w,z in lines:
        x,_=k.create(txt,voice=v,speed=float(p*PACE),lang='en-us'); x=librosa.effects.trim(x,top_db=42)[0]; x=shape(x,r*.8,w*OPEN); x=x/np.sqrt(np.mean(x[np.abs(x)>.04*np.abs(x).max()]**2))*.1; q=int(.005*SR); x[:q]*=np.linspace(0,1,q); x[-q*5:]*=np.linspace(1,0,q*5)
        at.append(round(1000*sum(map(len,out))/SR)); out+=[x,np.zeros(int(z*SR))]
    y=np.concatenate(out); w=f'{OUT}/{part}.wav'; sf.write(w,y/np.abs(y).max()*.9,SR); T[part]={'at':at,'ms':round(1000*len(y)/SR)}
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af','highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3,treble=g=2:f=5000,loudnorm=I=-16:TP=-1.5','-ar','44100','-ac','1','-b:a','72k',f'{OUT}/{part}.mp3'],check=True)
    s=R.create_stream(); s.accept_waveform(16000,librosa.resample(y.astype(np.float32)*3,orig_sr=SR,target_sr=16000)); R.decode_stream(s); print(part,T[part],s.result.text,flush=True)
json.dump(T,open(f'{OUT}/times.json','w'))
