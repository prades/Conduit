# The places' songs as the game plays them (audio/under-*.mp3, shop-*.mp3, arena-*.mp3, roster-*.mp3): pieces of four bars, cut as bake.py cuts them (its note on the click in front of each piece).
# vend: the owner's "Waterfall", as they made it (2026-12-29: "Here's the track to the vending machine"): 60 bars at 80, cut from the first sample after the encoder's 23 ms, nothing changed but its loudness.
#   python bake_places.py <audio folder> under.wav shop.wav arena.wav roster.wav vend.wav      (a - for one that has not changed: its pieces stay) from lair.py, shop.py, arena_light.py, roster.py; the shop's is turned down to the walking music's own loudness. It prints MUSIC.v for js/music.js.
import sys,os,subprocess,hashlib,numpy as np,soundfile as sf
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from band import *
OUT=sys.argv[1]; sys.argv+=['-']*8; PRE=.03; p=int(PRE*SR); n1=int(.30*SR); jobs=[]
for nm,f,bpm,n,want in(("under",sys.argv[2],86,8,-19.5),('shop',sys.argv[3],96,10,-18),('arena',sys.argv[4],100,12,-19.5),('roster',sys.argv[5],110,12,-19),('vend',sys.argv[6],80,15,-18.5)):
    if f=='-': continue
    x=sf.read(f,always_2d=True)[0].T; at=[int(round(c*4*240/bpm*SR)) for c in range(n+1)]; assert abs(x.shape[1]-at[-1])<SR//50,(nm,x.shape,at[-1]); x=x*10**((want-lufs(x))/20); print(nm,round(lufs(x),1),'LUFS, peak',round(float(np.abs(x).max()),2))
    for c in range(n):
        q=x[:,np.arange(at[c]-p,at[c+1]+p)%x.shape[1]]; o=np.zeros((2,n1+q.shape[1]-p+int(.08*SR))); o[:,int(.10*SR)-1:int(.10*SR)+2]=[.5,.9,.5]; o[:,n1-p:n1-p+q.shape[1]]=q; j=os.path.join(OUT,'%s-%02d'%(nm,c)); sf.write(j+'.wav',o.T,SR); jobs.append(j)
from concurrent.futures import ThreadPoolExecutor
def enc(f): subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.wav','-codec:a','libmp3lame','-b:a','128k','-map_metadata','-1','-write_xing','0','-id3v2_version','0',f+'.mp3'],check=True); os.remove(f+'.wav')
list(ThreadPoolExecutor(3).map(enc,jobs)); H=hashlib.md5(); F=sorted(f[:-4] for f in os.listdir(OUT) if f.endswith('.mp3'))
for f in F: H.update(open(os.path.join(OUT,f+'.mp3'),'rb').read())
print(len(F),'files',round(sum(os.path.getsize(os.path.join(OUT,f+'.mp3')) for f in F)/1e6,2),'MB; version',H.hexdigest()[:8])
