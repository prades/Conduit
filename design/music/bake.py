# The game's music files (audio/*.mp3) from the approved mixes: the battle track (riffs up a little, the arpeggio and the solo) in three layers, the first track's third version (the title screen), its light version (walking about), and three one-shots.
#   python bake.py <out folder>       needs mu2.wav, dr2.wav (layers.py, layers2.py) reb104.wav (song.py 104) and light104.wav (light.py 104); js/music.js plays them
# THE LAYERS go through one master: the gains are worked out on their sum and given to each, so the three at full are the approved track and any one can be turned down on its own.
# A PIECE is four bars. Every MP3 decoder adds a silence of its own at the front, so each piece starts with a click at 0.10 s, never played, that js/music.js finds: the music's first beat is 0.20 s after it.
import sys,os,subprocess,hashlib
os.environ['RIFF']='1'; sys.argv=[sys.argv[0],'stems',*sys.argv[1:]]
exec(open('battle.py').read().split("if sys.argv[1]=='loop':")[0]); import solo as so
OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True); PRE=.03; N32=b2(32)
z=so.both()*db(-3.6); i=b2(16); g=np.zeros(MU.shape[1]); g[b2(18):b2(20)]=.45; g[b2(20):b2(28)]=1; g=smooth(g,co(60),co(180)); MU=MU-bw(MU,320,4500,2)*(1-db(-6.5))*g; SO=np.zeros_like(MU); SO[:,i:i+z.shape[1]]=z; DR=DR*db(1.0)
def wrap(x):      # bar 33 on is bar 1 again: the loop's own first bars, joined over 8 ms; what rings past the end goes round
    f=int(.008*SR); w=np.linspace(0,1,f); o=x[:,:N32].copy(); o[:,:f]=o[:,:f]*w+x[:,N32:N32+f]*(1-w); return o
L=[wrap(MU),wrap(DR),SO[:,:N32]+np.pad(SO[:,N32:],((0,0),(0,max(0,2*N32-SO.shape[1]))))[:,:N32]]
def gains(s,target,ceil=.84):    # syn.master's work as one gain a sample: a light press, then nothing over the ceiling
    L3=[np.tile(bw(np.concatenate([q[:,-SR:],q,q[:,:SR]],1),28)[:,SR:-SR],1) for q in s]; x=np.tile(sum(L3),3); x0=db(-16-lufs(x[:,:x.shape[1]//3])); y=x*x0
    e=np.sqrt(smooth((y**2).mean(0),co(25),co(150))); lv=20*np.log10(e+1e-6); c=db(-np.maximum(0,lv+13)*(1-1/1.6)); y=y*c; G=x0*c; k=db(target-lufs(y))
    for _ in range(4):
        p=np.abs(y*k).max(0); n=int(.003*SR); from_=ceil/np.maximum(p,ceil); m=np.minimum.accumulate if False else None
        from scipy.ndimage import minimum_filter1d; h=minimum_filter1d(from_,2*n+1); h=np.convolve(h,np.hanning(n)/np.hanning(n).sum(),'same'); q=y*k*h; k*=db((target-lufs(q))*.9)
    p=np.abs(y*k).max(0); h=minimum_filter1d(ceil/np.maximum(p,ceil),2*n+1); h=np.convolve(h,np.hanning(n)/np.hanning(n).sum(),'same'); g=(G*k*h)[N32:2*N32]; return L3,g
L3,g=gains(L,-13.1); L=[q*g for q in L3]; tot=sum(L); ref=float(np.median(g)); print('battle layers together',round(lufs(tot),1),'LUFS, peak',round(float(np.abs(tot).max()),2),'usual gain',round(20*np.log10(ref),1))
sf.write('layers_sum.wav',tot.T,SR)
W=sf.read('reb104.wav')[0].T; NW=int(round(48*240/104*SR)); w=W[:,:NW].copy(); t=W[:,NW:]; w[:,:t.shape[1]]+=t; sf.write('walk_loop.wav',w.T,SR)
def fit(x,ceil=.82): from scipy.ndimage import minimum_filter1d as mf; n=int(.003*SR); h=mf(ceil/np.maximum(np.abs(x).max(0),ceil),2*n+1); return x*np.convolve(h,np.hanning(n)/np.hanning(n).sum(),'same')
def end(x,s,f): n=int(s*SR); x=x[:,:n].copy(); k=int(f*SR); x[:,-k:]*=np.linspace(1,0,k)**1.5; return x
def put(y,t,z,g=0.0): i=int(t*SR); m=min(z.shape[1],y.shape[1]-i); y[:,i:i+m]+=z[:,:m]*db(g)
# THE ULTIMATE: the first track's tune and a choir, four bars; the choir holds E minor's own notes, which sit over every bar of the track, so it can come in on any beat
u=np.zeros((2,int(4*BAR*SR)+3*SR)); put(u,0,boom(3.4),-3); put(u,0,crash(3),-10); T=theme(1)*db(-10); T=T+theme(1,12,7500,0)*db(-18.5); T=T+delay(T,st*3,.38,5)*.5+conv(bw(T,300),hall)*.22; put(u,0,T)
C=np.zeros_like(u)
for s0,l,ch in((0,32,['E3','B3','E4','G4']),(32,24,['G3','B3','E4','B4']),(56,8,['B3','E4','G4','B4'])):
    n=int((l*st+.6)*SR); t=np.arange(n)/SR; x=np.zeros((2,n))
    for p in ch:
        for v in range(4): x+=pan(saw(hz(note(p))*(1+.004*(v-1.5))*(1+.006*np.sin(2*np.pi*(4.6+.4*v)*t+v)),rng.random()),(-.9,.9,-.4,.4)[v])
    y=sum(filt(x,fc,q,1)*g_ for fc,q,g_ in((640,5,1.0),(1080,7,.75),(2500,8,.35),(3300,8,.2))); put(C,s0*st,bw(y,260)*adsr(n,.10,1,1,.22,l*st)*.03)
C=C*db(-3.5); C=C+conv(C,hall)[:,:C.shape[1]]*.4; u=end(fit((u+C)*ref),4*BAR+1.8,1.9)
h=np.zeros((2,int(2.6*SR))); put(h,0,boom(1.8),-7); put(h,0,crash(1.8),-13); h=end(fit(h*ref),2.4,1.2)
# WON: one last E, the tune on bells
v=np.zeros((2,int(9*SR))); put(v,0,boom(4),-3); put(v,0,crash(3.5),-11); n=int(4*SR); tt=np.arange(n)/SR; ch=sum(supersaw(np.full(n,float(hz(note(p)))),.15,5,.9) for p in('E2','B2','E3','G#3','B3','E4')); ch=filt(ch,300+4200*np.exp(-tt/.5),.8)*np.exp(-tt/1.2)[None]*.16; put(v,0,ch+conv(ch,hall)[:,:n]*.5)
be=np.zeros((2,int(9*SR)))
for s,p in((2,'E5'),(5,'A5'),(7,'G#5'),(9,'E5'),(13,'B5'),(15,'A5'),(17,'G#5'),(20,'E5')):
    q=int(.9*SR); t=np.arange(q)/SR; f=hz(note(p)); put(be,s*st*1.15,pan(np.sin(2*np.pi*f*t)*np.exp(-t/.35)+.4*np.sin(2*np.pi*3*f*t)*np.exp(-t/.12),(-.3,.3)[s%2])*.15)
be=be+delay(be,st*3,.45,6)*.6+conv(be,hall)[:,:be.shape[1]]*.5; put(v,0,be); v=end(fit(v*ref),8.6,2.5)
jobs=[]
def piece(name,x,a,b,loop=True):
    p=int(PRE*SR); idx=np.arange(a-p,b+p); q=x[:,idx%x.shape[1]] if loop else np.pad(x,((0,0),(p,p))); n0=int(.10*SR); n1=int(.30*SR); o=np.zeros((2,n1+q.shape[1]-p+int(.08*SR))); o[:,n0-1:n0+2]=[.5,.9,.5]; o[:,n1-p:n1-p+q.shape[1]]=q; sf.write('/tmp/bake_%s.wav'%name if False else os.path.join(OUT,name+'.wav'),o.T,SR); jobs.append(name)
for nm,q in zip(('mu','dr','so'),L):
    for c in range(8):
        a,b=int(round(c*4*BAR*SR)),int(round((c+1)*4*BAR*SR)); 
        if nm=='so' and np.abs(q[:,a:b]).max()<.002: continue
        piece('battle-%s-%d'%(nm,c),q,a,b)
for c in range(12): piece('title-%02d'%c,w,int(round(c*4*240/104*SR)),int(round((c+1)*4*240/104*SR)))      # the title screen: the first track's third version, whole
lw=sf.read('light104.wav')[0].T
for c in range(10): piece('walk-%02d'%c,lw,int(round(c*4*240/104*SR)),int(round((c+1)*4*240/104*SR)))      # walking about: its light version (light.py 104)
piece('ult',u,0,0,False); piece('hit',h,0,0,False); piece('won',v,0,0,False)
from concurrent.futures import ThreadPoolExecutor
def enc(n): f=os.path.join(OUT,n); subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.wav','-codec:a','libmp3lame','-b:a','128k','-map_metadata','-1','-write_xing','0','-id3v2_version','0',f+'.mp3'],check=True); os.remove(f+'.wav')
list(ThreadPoolExecutor(4).map(enc,jobs)); H=hashlib.md5()
for n in sorted(jobs): H.update(open(os.path.join(OUT,n+'.mp3'),'rb').read())
print(len(jobs),'files',round(sum(os.path.getsize(os.path.join(OUT,n+'.mp3')) for n in jobs)/1e6,2),'MB; version',H.hexdigest()[:8]); print(' '.join(sorted(jobs)))
