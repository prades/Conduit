# The game's music files (audio/*.mp3) from the approved mixes: the battle track (battle2.py's second mix: the owner, 2026-12-28, "The second one is great") in four layers (riffs, drums, synth, solo), the first track's third version (the title screen), its light version (walking about), and four one-shots.
#   python bake.py <out folder>       needs mu2.wav, dr2.wav (layers.py, layers2.py) reb104.wav (song.py 104) and light104.wav (light.py 104); js/music.js plays them
# THE LAYERS go through one master: the gains are worked out on their sum and given to each, so the four at full are the approved track and any one can be turned down on its own.
# A PIECE is four bars. Every MP3 decoder adds a silence of its own at the front, so each piece starts with a click at 0.10 s, never played, that js/music.js finds: the music's first beat is 0.20 s after it.
import sys,os,subprocess,hashlib
OUT=sys.argv[1]; sys.argv=[sys.argv[0],'2']; exec(open('battle2.py').read().split("if __name__=='__main__':")[0])
os.makedirs(OUT,exist_ok=True); PRE=.03; N32=b2(32)
L=[LAY[k] for k in('mu','dr','sy','so')]
def gains(s,target,ceil=.84):    # syn.master's work as one gain a sample: a light press, then nothing over the ceiling
    L3=[np.tile(bw(np.concatenate([q[:,-SR:],q,q[:,:SR]],1),28)[:,SR:-SR],1) for q in s]; x=np.tile(sum(L3),3); x0=db(-16-lufs(x[:,:x.shape[1]//3])); y=x*x0
    e=np.sqrt(smooth((y**2).mean(0),co(25),co(150))); lv=20*np.log10(e+1e-6); c=db(-np.maximum(0,lv+13)*(1-1/1.6)); y=y*c; G=x0*c; k=db(target-lufs(y))
    for _ in range(4):
        p=np.abs(y*k).max(0); n=int(.003*SR); from_=ceil/np.maximum(p,ceil); m=np.minimum.accumulate if False else None
        from scipy.ndimage import minimum_filter1d; h=minimum_filter1d(from_,2*n+1); h=np.convolve(h,np.hanning(n)/np.hanning(n).sum(),'same'); q=y*k*h; k*=db((target-lufs(q))*.9)
    p=np.abs(y*k).max(0); h=minimum_filter1d(ceil/np.maximum(p,ceil),2*n+1); h=np.convolve(h,np.hanning(n)/np.hanning(n).sum(),'same'); g=(G*k*h)[N32:2*N32]; return L3,g
L3,g=gains(L,-13.1); L=[q*g for q in L3]; tot=sum(L); ref=db(-3.2); print('battle layers together',round(lufs(tot),1),'LUFS, peak',round(float(np.abs(tot).max()),2),'usual gain',round(20*np.log10(float(np.median(g))),1))      # (ref: the one-shots' own level, as they were before the remix: its fuller mix is turned down more, which would have taken them with it)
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
# THE MIX INTO A BATTLE (the owner, 2026-12-28: "can you make it to where it mixes when you get into a battle?"): the track's own last bar, the fill that throws it round to bar 1, coming up from under the walking
# music: the riff through a filter that opens, the drums thin and then whole, a riser, three notes of the walking tune on bells. js/music.js plays it over the walking music's echo; bar 9, the track's first big one, follows it to the sample (bar 1 is quieter than the fill: no drop).
a,b=b2(31),b2(32); n=b-a; q=np.linspace(0,1,n); X=filt((L[0]+L[2])[:,a:b],260*(18000/260)**(q**1.5),.9)*(.45+.55*np.minimum(1,q*1.6)); Y=filt(L[1][:,a:b],1500*(25/1500)**np.minimum(1,q*1.35),.8,2)*(.5+.5*np.minimum(1,q*1.5)); m_=X+Y+(riser(n/SR+.01)[:,:n]*.10*ref)
be=np.zeros((2,n+SR)); 
for s_,p in((0,'B5'),(2,'A5'),(4,'G5')): k=int(1.1*SR); t=np.arange(k)/SR; f=float(hz(note(p))); put(be,s_*st,pan((np.sin(2*np.pi*f*t)*np.exp(-t/.4)+.35*np.sin(2*np.pi*3.01*f*t)*np.exp(-t/.12))*np.minimum(1,t/.002),(-.25,.25)[s_//2%2])*.16)
be=(be+delay(be,st*3,.45,4)*.6)[:,:n]*np.clip((1-q)*3,0,1)*ref*1.2; m_=fit(m_+be); m_[:,:int(.004*SR)]*=np.linspace(0,1,int(.004*SR)); print('the mix: %.3f s, %.1f LUFS; bar 9 after it %.1f'%(n/SR,lufs(m_),lufs(sum(L)[:,b2(8):b2(9)])))
jobs=[]
def piece(name,x,a,b,loop=True):
    p=int(PRE*SR); idx=np.arange(a-p,b+p); q=x[:,idx%x.shape[1]] if loop else np.pad(x,((0,0),(p,p))); n0=int(.10*SR); n1=int(.30*SR); o=np.zeros((2,n1+q.shape[1]-p+int(.08*SR))); o[:,n0-1:n0+2]=[.5,.9,.5]; o[:,n1-p:n1-p+q.shape[1]]=q; sf.write('/tmp/bake_%s.wav'%name if False else os.path.join(OUT,name+'.wav'),o.T,SR); jobs.append(name)
for nm,q in zip(('mu','dr','sy','so'),L):
    for c in range(8):
        a,b=int(round(c*4*BAR*SR)),int(round((c+1)*4*BAR*SR)); 
        if nm=='so' and np.abs(q[:,a:b]).max()<.002: continue
        piece('battle-%s-%d'%(nm,c),q,a,b)
for c in range(12): piece('title-%02d'%c,w,int(round(c*4*240/104*SR)),int(round((c+1)*4*240/104*SR)))      # the title screen: the first track's third version, whole
lw=sf.read('light104.wav')[0].T
for c in range(10): piece('walk-%02d'%c,lw,int(round(c*4*240/104*SR)),int(round((c+1)*4*240/104*SR)))      # walking about: its light version (light.py 104)
piece('ult',u,0,0,False); piece('hit',h,0,0,False); piece('won',v,0,0,False); piece('mix',m_,0,0,False)
from concurrent.futures import ThreadPoolExecutor
def enc(n): f=os.path.join(OUT,n); subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.wav','-codec:a','libmp3lame','-b:a','128k','-map_metadata','-1','-write_xing','0','-id3v2_version','0',f+'.mp3'],check=True); os.remove(f+'.wav')
list(ThreadPoolExecutor(4).map(enc,jobs)); H=hashlib.md5()
for n in sorted(jobs): H.update(open(os.path.join(OUT,n+'.mp3'),'rb').read())
print(len(jobs),'files',round(sum(os.path.getsize(os.path.join(OUT,n+'.mp3')) for n in jobs)/1e6,2),'MB; version',H.hexdigest()[:8]); print(' '.join(sorted(jobs)))
