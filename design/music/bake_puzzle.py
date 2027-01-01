# "Puzzling" as the game plays it (audio/puzzle-*.mp3), from puzzling.py's parts, as bake_boss.py does the big robots' song: three layers (puzzle-mu: their chords and bass, strings, choir; puzzle-dr: drums; puzzle-so: the piano, the vibes and the plucked clock,
# which are never muffled, so the clock is heard while you plan), four bars a piece; and its own Ultimate and win, in its own key.     python bake_puzzle.py <audio folder> <puzzling.py's out>_parts.npz      prints MUSIC.v for js/music.js
import sys,os,subprocess,hashlib
OUT,NPZ=sys.argv[1:3]; sys.argv=['x','x']
from scipy.ndimage import minimum_filter1d as mf
from versus import *
D=np.load(NPZ); G=dict(mu=('chords','low','bass','growl','pad','str','bows','choir','wind'),dr=('kick','snare','clap','hats','high','ride','tom','fx'),so=('tune','left','harp','vibes','clock','tock','glass')); assert set(sum(G.values(),()))==set(D.files); L={k:sum(D[p].astype(float) for p in v) for k,v in G.items()}
BPM,N=109,16; N0=L['mu'].shape[1]; PRE=int(.03*SR); n1=int(.30*SR); jobs=[]
def gains(s,target,ceil=.84):    # bake.py's: a light press, then nothing over the ceiling, as one gain a sample for every layer
    s3=[np.tile(bw(np.concatenate([q[:,-SR:],q,q[:,:SR]],1),28)[:,SR:-SR],1) for q in s]; x=np.tile(sum(s3),3); x0=db(-16-lufs(sum(s3))); y=x*x0; e=np.sqrt(smooth((y**2).mean(0),co(25),co(150))); c=db(-np.maximum(0,20*np.log10(e+1e-6)+13)*(1-1/1.6)); y=y*c; Q=x0*c; k=db(target-lufs(y)); n=int(.003*SR); w=np.hanning(n)/np.hanning(n).sum()
    lim=lambda k: np.convolve(mf(ceil/np.maximum(np.abs(y*k).max(0),ceil),2*n+1),w,'same')
    for _ in range(4): k*=db((target-lufs(y*k*lim(k)))*.9)
    return s3,(Q*k*lim(k))[N0:2*N0]
s3,g=gains(list(L.values()),-13.3); L=dict(zip(L,[q*g for q in s3])); tot=sum(L.values()); print('layers together',round(lufs(tot),1),'LUFS, peak',round(float(np.abs(tot).max()),2))
def write(name,o): sf.write(os.path.join(OUT,name+'.wav'),o.T,SR); jobs.append(name)
def framed(q): o=np.zeros((2,n1+q.shape[1]-PRE+int(.08*SR))); o[:,int(.10*SR)-1:int(.10*SR)+2]=[.5,.9,.5]; o[:,n1-PRE:n1-PRE+q.shape[1]]=q; return o
at=[int(round(c*N0/N)) for c in range(N+1)]
for k,x in L.items():
    for c in range(N): write('puzzle-%s-%02d'%(k,c),framed(x[:,np.arange(at[c]-PRE,at[c+1]+PRE)%N0]))
def shot(name,x,sec,fade,lv):
    x=x[:,:int(sec*SR)].copy(); x=x*db(lv-lufs(x)); n=int(.003*SR); x*=np.convolve(mf(.80/np.maximum(np.abs(x).max(0),.80),2*n+1),np.hanning(n)/np.hanning(n).sum(),'same'); f=int(fade*SR); x[:,-f:]*=np.linspace(1,0,f)**1.5; print(name,round(sec,2),'s',round(lufs(x),1),'LUFS'); write(name,framed(np.pad(x,((0,0),(PRE,PRE)))))
# THE ULTIMATE: choir and strings on one note, G, which sits in every chord of the song, so it may come in on any beat, with a harpsichord and bells on the clock's own D G C G; four bars
S=Song(BPM,6,0,6); st=S.st; H=reverb_ir(2.8,260,8200,.03); S.put('b',0,boom(3.2),.5); S.put('b',0,crash(3),.3); S.put('b',S.i(3),crash(2.2),.16)
for b in(1,3):
    for m,v in((55,.8),(67,1),(79,.8)): S.put('c',S.i(b),voice(m,31*st if b<3 else 26*st,v,'a',.12,.3))
for b in range(1,5):
    for s in(0,3,6,10,13):
        n=int((2.6*st+.25)*SR); t=np.arange(n)/SR; x=sum(supersaw(np.full(n,float(hz(m))),.10,7,.8)*g_ for m,g_ in((43,1),(55,1),(67,.6))); S.put('h',S.i(b,s),filt(x,500+3800*np.exp(-t/.25),.9)*adsr(n,.01,.4,.7,.06,2.6*st),1.0 if s in(0,10) else .75)
    for s in range(16): S.put('q',S.i(b,s),harpsi((86,79,84,79)[s%4],1.3*st,1 if s in(0,3,6,10,13) else .6),1,(-.5,.5)[s%2]); s%4==0 and S.put('q',S.i(b,s),bell((86,84)[s//4%2],.5,.9))
B=S.B; c=bw(B['c'],200); h=bw(B['h'],90); q=bw(B['q'],400); c=c*db(-19-lufs(c)); h=h*db(-20-lufs(h)); q=q*db(-23-lufs(q)); b=B['b']; shot('puzzle-ult',wide(c,9)+conv(c,H)*.7+h+conv(h,H)*.25+q+conv(q,H)*.3+b*db(-21-lufs(b)),4*S.bar+1.6,2.2,-17)
# WON: the last piece goes in: the tune's first bar with its bright notes, up to a C major that stays
S=Song(BPM,8,0,6); S.put('b',0,boom(3.6),.5); S.put('b',S.i(2),crash(3.2),.25)
for s,m in((0,79),(3,76),(6,78),(10,79),(13,83),(16,84)): l=3 if s<16 else 20; S.put('p',S.i(1,s),piano(m,l*st,1,1.05,.5)); S.put('p',S.i(1,s),piano(m-12,l*st,.65,1,.5)); S.put('v',S.i(1,s),bell(m+12,.6,1.0),1,.3)
for s,m in((2,72),(5,74),(9,74),(12,76)): S.put('v',S.i(1,s),bell(m+12,.5,.9),1,-.4)
for k,m in enumerate((36,48,55,64,67,71,74)): S.put('p',S.i(2)+int(k*.014*SR),piano(m,3.6,.8,.9,.9))
for m in(48,55,60,64,67,71): n=int(5.5*SR); t=np.arange(n)/SR; S.put('s',S.i(2),filt(supersaw(np.full(n,float(hz(m))),.15,7,.95),500+3800*np.exp(-t/.7),.8)*np.exp(-t/2.2)*np.minimum(1,t/.02))
for k,m in enumerate((74,79,84,79,86,91,96)): S.put('v',S.i(2,4+2*k),bell(m,.55,1.1),1,(-.5,.5)[k%2])
B=S.B; p=bw(B['p'],40); s_=bw(B['s'],70); v=bw(B['v'],400); b=B['b']; shot('puzzle-won',grand(p*db(-16-lufs(p)),st,H,.12,.4)+(s_+conv(s_,H)*.5)*db(-23-lufs(s_))+(v+conv(v,H)*.6)*db(-24-lufs(v))+b*db(-23-lufs(b)),7.6,2.5,-15.5)
from concurrent.futures import ThreadPoolExecutor
def enc(n): f=os.path.join(OUT,n); subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.wav','-codec:a','libmp3lame','-b:a','128k','-map_metadata','-1','-write_xing','0','-id3v2_version','0',f+'.mp3'],check=True); os.remove(f+'.wav')
list(ThreadPoolExecutor(4).map(enc,jobs)); V=hashlib.md5(); F=sorted(f[:-4] for f in os.listdir(OUT) if f.endswith('.mp3'))
for f in F: V.update(open(os.path.join(OUT,f+'.mp3'),'rb').read())
print(len(jobs),'new,',len(F),'files',round(sum(os.path.getsize(os.path.join(OUT,f+'.mp3')) for f in F)/1e6,2),'MB; version',V.hexdigest()[:8])
