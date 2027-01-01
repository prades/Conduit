# the owner's own tracks under the voice: each scene its track, cut on the beat, ducked while the voice speaks. -> mix.wav
import json,subprocess,numpy as np,soundfile as sf
SR=44100; A='/home/user/Conduit/audio/'
T=json.load(open('timing.json')); END=T[-1]['end']+3.5; N=int(END*SR)
def dec(n):
    r=subprocess.run(['ffmpeg','-v','error','-i',A+n+'.mp3','-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,2).astype(np.float64)
def piece(names,L,g=None):   # layers added together, each from its click
    o=None
    for i,n in enumerate(names):
        d=dec(n); k=int(.24*SR); at=int(np.argmax(np.abs(d[:k,0])))+int(.2*SR); c=d[at:at+L]; c=np.pad(c,((0,max(0,L-len(c))),(0,0)))*(g[i] if g else 1); o=c if o is None else o+c
    return o
def track(f,bpm,ks,g=None):
    L=int(round(16*60/bpm*SR)); X=int(.006*SR); out=np.zeros((L*len(ks)+X,2))
    for i,k in enumerate(ks):
        p=piece(f(k),L+X,g); r=np.linspace(0,1,X)[:,None]
        if i: p[:X]*=r
        p[-X:]*=1-r; out[i*L:i*L+L+X]+=p
    return out
two=lambda n:(lambda k:[f'{n}-{k:02d}'])
TR={'title':(two('title'),104,list(range(7,12))+list(range(0,7))),'walk':(two('walk'),104,list(range(10))),'shop':(two('shop'),96,list(range(10))),'roster':(two('roster'),110,list(range(12))),'under':(two('under'),86,list(range(8))),
 'arena':(two('arena'),100,list(range(12))),'vend':(two('vend'),80,list(range(15))),'battle':(lambda k:[f'battle-mu-{k}',f'battle-dr-{k}',f'battle-sy-{k}'],87,list(range(8)))}
# the scenes one track plays through, and how loud it is by itself
PLAN=[('title',['intro'],1),('walk',['field','roles','round','moves'],1),('shop',['energy','cards'],1),('roster',['instinct','hits'],1),('under',['status','combos','dice'],1),('arena',['strategy','starters'],1),('roster2',['elements'],1),('battle',['plans','plan1','plan2','plan3','plan4','plan5'],1),('walk2',['sponsors','tips'],1),('title2',['outro'],1)]
S={s['id']:s for s in T}; mus=np.zeros((N,2)); cache={}
for j,(n,sc,g) in enumerate(PLAN):
    b=n.rstrip('2')
    if b not in cache: f,bpm,ks=TR[b]; m=track(f,bpm,ks); cache[b]=m/np.sqrt((m**2).mean())*.1
    m=cache[b]; t0=0 if j==0 else S[sc[0]]['t']-.9; t1=END if j==len(PLAN)-1 else S[sc[-1]]['end']-.1; L=int((t1-t0)*SR)
    off=int(len(m)*.5) if n=='roster2' else 0; seg=np.resize(np.roll(m,-off,0),(L,2)).copy() if L<=len(m) else np.concatenate([np.roll(m,-off,0)]*(L//len(m)+1))[:L]
    fi,fo=int((.03 if j==0 else 1.0)*SR),int((3.2 if j==len(PLAN)-1 else 1.1)*SR); seg[:fi]*=np.linspace(0,1,fi)[:,None]; seg[-fo:]*=np.linspace(1,0,fo)[:,None]**1.5; a=int(t0*SR); seg=seg[:N-a]; mus[a:a+len(seg)]+=seg*g
    print(n,round(t0,1),round(t1,1),'track',round(len(m)/SR,1),'s')
vo=np.zeros(N); duck=np.ones(N)
for s in T:
    for b in s['beats']:
        d,sr=sf.read(b['f']); d=d if d.ndim==1 else d[:,0]; n2=int(len(d)*SR/sr); d=np.interp(np.linspace(0,len(d)-1,n2),np.arange(len(d)),d); a=int(b['t']*SR); vo[a:a+n2]+=d
        x,y=max(0,a-int(.25*SR)),min(N,a+n2+int(.3*SR)); duck[x:y]=0
k=int(.35*SR); c=np.cumsum(np.pad(duck,(k,k),mode='edge')); duck=(c[2*k:]-c[:-2*k])/(2*k); duck=duck[:N]
# the voice at about -17 dB, the music about 17 dB under it while it speaks, 9 dB up between scenes
v=vo/np.sqrt((vo[np.abs(vo)>.01]**2).mean())*10**(-18/20); lo,hi=10**(-16.5/20),10**(-6/20)
mix=v[:,None]+mus*(lo+(hi-lo)*duck[:,None]); pk=np.abs(mix).max(); print('peak',round(pk,2)); mix=np.tanh(mix*.95/max(1,pk/1.25)); sf.write('mix.wav',mix.astype(np.float32),SR,subtype='PCM_16'); print(round(END,2),'s')
