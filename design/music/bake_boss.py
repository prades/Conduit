# The big robots' song as the game plays it (audio/boss-*.mp3), from duel.py's parts: three layers (boss-mu: bass, bows, strings, choir; boss-dr: drums; boss-so: the piano), four bars a piece, through one master, cut as
# bake.py cuts them; and its own Ultimate and win, in its own key (bake.py's are in E, which rubs against this one).     python bake_boss.py <audio folder> <duel.py's out>_parts.npz      prints MUSIC.v for js/music.js
import sys,os,subprocess,hashlib
OUT,NPZ=sys.argv[1:3]; sys.argv=['x','x']
from scipy.ndimage import minimum_filter1d as mf
from plucks import *
D=np.load(NPZ); G=dict(mu=('sub','reese','pad','bows','choir','arp','str','wind'),dr=('kick','snare','clap','hat','ride','tom','fx','brk','dub','high'),so=('tune','tune2','left','inner','atm','water','glass')); assert set(sum(G.values(),()))==set(D.files); L={k:sum(D[p].astype(float) for p in v) for k,v in G.items()}
BPM,N=159,17; N0=L['mu'].shape[1]; PRE=int(.03*SR); n1=int(.30*SR); jobs=[]
def gains(s,target,ceil=.84):    # bake.py's: a light press, then nothing over the ceiling, as one gain a sample for every layer
    s3=[np.tile(bw(np.concatenate([q[:,-SR:],q,q[:,:SR]],1),28)[:,SR:-SR],1) for q in s]; x=np.tile(sum(s3),3); x0=db(-16-lufs(sum(s3))); y=x*x0; e=np.sqrt(smooth((y**2).mean(0),co(25),co(150))); c=db(-np.maximum(0,20*np.log10(e+1e-6)+13)*(1-1/1.6)); y=y*c; Q=x0*c; k=db(target-lufs(y)); n=int(.003*SR); w=np.hanning(n)/np.hanning(n).sum()
    lim=lambda k: np.convolve(mf(ceil/np.maximum(np.abs(y*k).max(0),ceil),2*n+1),w,'same')
    for _ in range(4): k*=db((target-lufs(y*k*lim(k)))*.9)
    return s3,(Q*k*lim(k))[N0:2*N0]
s3,g=gains(list(L.values()),-13.1); L=dict(zip(L,[q*g for q in s3])); tot=sum(L.values()); ref=db(-3.2); print('layers together',round(lufs(tot),1),'LUFS, peak',round(float(np.abs(tot).max()),2))
def write(name,o): sf.write(os.path.join(OUT,name+'.wav'),o.T,SR); jobs.append(name)
def framed(q): o=np.zeros((2,n1+q.shape[1]-PRE+int(.08*SR))); o[:,int(.10*SR)-1:int(.10*SR)+2]=[.5,.9,.5]; o[:,n1-PRE:n1-PRE+q.shape[1]]=q; return o
at=[int(round(c*N0/N)) for c in range(N+1)]
for k,x in L.items():
    for c in range(N):
        if np.abs(x[:,at[c]:at[c+1]]).max()>.004: write('boss-%s-%02d'%(k,c),framed(x[:,np.arange(at[c]-PRE,at[c+1]+PRE)%N0]))
        else: print('no',k,c)
def shot(name,x,sec,fade,lv):
    x=x[:,:int(sec*SR)].copy(); x=x*db(lv-lufs(x)); n=int(.003*SR); x*=np.convolve(mf(.80/np.maximum(np.abs(x).max(0),.80),2*n+1),np.hanning(n)/np.hanning(n).sum(),'same'); f=int(fade*SR); x[:,-f:]*=np.linspace(1,0,f)**1.5; print(name,round(sec,2),'s',round(lufs(x),1),'LUFS'); write(name,framed(np.pad(x,((0,0),(PRE,PRE)))))
S=Song(BPM,8,0,6); st=S.st; H=reverb_ir(2.8,260,8200,.03)
# THE ULTIMATE: a choir and horns on one note, E, which sits in or on every chord of the song, so it may come in on any beat; eight bars
S.put('b',0,boom(3.4),.5); S.put('b',0,crash(3),.30); S.put('b',S.i(5),crash(2.2),.16); r=riser(5.4); S.put('b',S.i(5)-r.shape[1],r,.10)
for b in(1,3,5,7):
    for m,v in((52,.7),(64,1),(76,.8)): S.put('c',S.i(b),voice(m,31*st if b<7 else 26*st,v,'a',.16,.3))
for b in range(1,8):
    for s,l in((0,3),(3,3),(6,2),(8,6)):
        n=int((l*st+.25)*SR); t=np.arange(n)/SR; x=sum(supersaw(np.full(n,float(hz(m))),.10,7,.8)*g_ for m,g_ in((40,1),(52,1),(64,.6))); S.put('h',S.i(b,s),filt(x,500+3600*np.minimum(1,t/.03)*np.exp(-t/.28),.9)*adsr(n,.012,.4,.7,.06,l*st),1.0 if s in(0,8) else .75)
B=S.B; c=bw(B['c'],200); h=bw(B['h'],70); c=c*db(-19-lufs(c)); h=h*db(-20-lufs(h)); b=B['b']; shot('boss-ult',wide(c,9)+conv(c,H)*.7+h+conv(h,H)*.25+b*db(-21-lufs(b)),8*S.bar+1.6,2.2,-17.5)
# WON: home, in A major: the proud theme's first line, its third raised
S=Song(BPM,8,0,6); S.put('b',0,boom(4),.6); S.put('b',0,crash(3.5),.25)
for m in(45,52,57,61,64,69): n=int(6*SR); t=np.arange(n)/SR; S.put('s',0,filt(supersaw(np.full(n,float(hz(m))),.15,7,.95),500+3800*np.exp(-t/.7),.8)*np.exp(-t/2.4)*np.minimum(1,t/.02))
for k,m in enumerate((33,45,52,57,61,64)): S.put('p',S.i(1)+int(k*.012*SR),piano(m,3.5,.85,.9,.8))
for s,m,l in((2,76,3),(5,81,3),(8,83,2),(10,85,8),(18,83,2),(20,81,4),(24,88,6)): S.put('p',S.i(1,s*1.12),piano(m,l*st,1,1.05,.5)); S.put('p',S.i(1,s*1.12),piano(m-12,l*st,.65,1,.5))
for k,m in enumerate((57,64,69,73,76,81,85,88,93)): S.put('p',S.i(3,2)+int(k*.055*SR),piano(m,2.2,.5+.05*k,1,1.1))
B=S.B; p=bw(B['p'],40); s_=bw(B['s'],70); b=B['b']; shot('boss-won',grand(p*db(-16-lufs(p)),st,H,.12,.4)*1.0+(s_+conv(s_,H)*.5)*db(-22-lufs(s_))+b*db(-22-lufs(b)),8.6,2.5,-15.5)
from concurrent.futures import ThreadPoolExecutor
def enc(n): f=os.path.join(OUT,n); subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.wav','-codec:a','libmp3lame','-b:a','128k','-map_metadata','-1','-write_xing','0','-id3v2_version','0',f+'.mp3'],check=True); os.remove(f+'.wav')
list(ThreadPoolExecutor(4).map(enc,jobs)); V=hashlib.md5(); F=sorted(f[:-4] for f in os.listdir(OUT) if f.endswith('.mp3'))
for f in F: V.update(open(os.path.join(OUT,f+'.mp3'),'rb').read())
print(len(jobs),'new,',len(F),'files',round(sum(os.path.getsize(os.path.join(OUT,f+'.mp3')) for f in F)/1e6,2),'MB; version',V.hexdigest()[:8])
