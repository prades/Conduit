# the commercial's lines in the owner's two picks and a blend of them, one file a voice
import sys,os,json; sys.argv=['x','/tmp/claude-0/s/376441423703/scratchpad/ad/v5']
src=open('/home/user/Conduit/design/robots/norefunds/studio/narrate.py').read(); exec(src[:src.index('import sherpa_onnx')])
s3=open('/tmp/claude-0/s/376441423703/scratchpad/ad/say3.py').read(); exec(s3[s3.index('LN=[('):s3.index('\nR=[]')])
W={'A':('zm_yunyang',1,0),'B':('am_onyx',1,0),'C':('zm_yunyang',.5,'am_onyx')}
w=sys.argv_k if hasattr(sys,'argv_k') else os.environ['WHO']; a,q,b=W[w]; vv=(V[a]*q+(V[b]*(1-q) if b else 0)).astype(np.float32); out=[np.zeros(int(.3*SR))]
for i,(txt,p,r,ww) in enumerate(LN):
    x,_=k.create(txt,voice=vv,speed=float(min(2.0,p*PACE)),lang='en-us'); x=librosa.effects.trim(x,top_db=42)[0]; x=shape(x,r*.8,ww*OPEN); x=x/np.sqrt(np.mean(x[np.abs(x)>.04*np.abs(x).max()]**2))*.1; out+=[x,np.zeros(int((.5 if i in (2,5,7) else .28)*SR))]
y=np.concatenate(out); sf.write(f'{OUT}/{w}.wav',y/np.abs(y).max()*.9,SR); print(w,round(len(y)/SR,1))
