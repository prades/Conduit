import sys,glob,os,re,json,difflib,numpy as np,soundfile as sf,librosa,pyworld as pw,sherpa_onnx as so
from scipy.signal import medfilt
from script2 import S
def melody(x,sr):                     # how far the voice travels up and down, in semitones, slips taken out
    x=x.astype(np.float64); f,t=pw.harvest(x,sr,f0_floor=65,f0_ceil=450); f=pw.stonemask(x,f,t,sr); v=f>0
    if v.sum()<12: return 0,0
    g=12*np.log2(f[v]/np.median(f[v])); g=medfilt(g,7); g=g[np.abs(g)<11]; return float(np.percentile(g,95)-np.percentile(g,5)),float(np.median(f[v]))
if __name__=='__main__':
    p,n=int(sys.argv[1]),int(sys.argv[2]); W=lambda s:re.sub(r"[^a-z' ]",' ',s.lower()).split()
    d=glob.glob('dl/asr/*/')[0]; R=so.OfflineRecognizer.from_whisper(encoder=d+'base.en-encoder.int8.onnx',decoder=d+'base.en-decoder.int8.onnx',tokens=d+'base.en-tokens.txt',num_threads=1)
    X=so.SpeakerEmbeddingExtractor(so.SpeakerEmbeddingExtractorConfig(model='dl/spk/spk.onnx',num_threads=1))
    def emb(x,sr): s=X.create_stream(); s.accept_waveform(16000,librosa.resample(x.astype(np.float32),orig_sr=sr,target_sr=16000)); s.input_finished(); e=np.array(X.compute(s)); return e/np.linalg.norm(e)
    base={}
    for v,nm in (('am_michael','michael'),('bm_george','george'),('am_fenrir','fenrir'),('am_puck','puck'),('af_sarah','michael')):
        x,sr=sf.read(f'duo/{nm}.wav'); q=[x[int(a*sr):int(b*sr)] for w,t,a,b in json.load(open(f'duo/{nm}.json')) if (w=='l')==(v=='af_sarah')]; base[v]=emb(np.concatenate(q)[:sr*20],sr)
    O=[]
    for f in sorted(glob.glob('play/takes/*_?.wav'))[p::n]:
        v,i,q=re.match(r'.*/(\w+_\w+?)_(\d+)_(\d)\.wav',f).groups(); i=int(i); x,sr=sf.read(f); s=R.create_stream(); s.accept_waveform(16000,np.pad(librosa.resample(x.astype(np.float32),orig_sr=sr,target_sr=16000),(1600,4800))); R.decode_stream(s); a,b=W(S[i][1]),W(s.result.text)
        ok=sum(m.size for m in difflib.SequenceMatcher(None,a,b).get_matching_blocks())/max(len(a),len(b),1); r,med=melody(x,sr); y,_=librosa.effects.trim(x,top_db=38); O.append(dict(v=v,i=i,q=int(q),ok=round(ok,2),same=round(float(emb(x,sr)@base[v]),2),range=round(r,1),pitch=round(med),sec=round(len(y)/sr,2),rate=round(len(a)/(len(y)/sr),1),tail=round(float(np.abs(x[-int(.03*sr):]).max()/np.abs(x).max()),2),text=s.result.text.strip()))
    json.dump(O,open(f'play/pick{p}.json','w'))
