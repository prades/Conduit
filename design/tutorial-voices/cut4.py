# the whole sound: narration, the two robots, the music; and where the picture holds. -> film/page/snd/*.mp3, film/page.json
import json,re,os,subprocess,numpy as np,soundfile as sf
from script4 import S; from jokes2 import J
SR=44100; T=json.load(open('film/src/timing.json')); CH=json.load(open('film/src/chapters.json')); A='/home/user/Conduit/audio/'
ix=iter(range(len(S))); I=[next(ix) for _ in range(21)]; OPEN=I[:9]
W=[("win one.",I[9:12]),("standing across from you.",I[12:13]),("mashing any buttons.",I[13:15]),("watch it all play out.",I[15:18]),("Strategy.",I[18:21])]
JO=[("Welcome",W)]+[(c,[(a,[next(ix) for _ in q]) for a,q in b]) for c,b in J]; assert [c for c,_ in JO]==[c['n'] for c in CH],[c['n'] for c in CH]
def up(f): x,sr=sf.read(f); x=x if x.ndim==1 else x[:,0]; m=int(len(x)*SR/sr); return np.interp(np.linspace(0,len(x)-1,m),np.arange(len(x)),x)
def lvl(x,db=-18): e=np.abs(x); return x*10**(db/20)/np.sqrt(np.mean(x[e>.05*e.max()]**2))
N=lambda s:re.sub('[^a-z]','',s.lower()); EVS=[]; vo=[]; who=[]; at=0.; P=[]
def put(t,x,w): EVS.append((t,x,w))
def chat(t,ids):                       # the exchange; returns its end and its words
    c=[]
    for n,i in enumerate(ids):
        x=lvl(up(f'film/act/{i}.wav')); q=int(.005*SR); x[:q]*=np.linspace(0,1,q); x[-3*q:]*=np.linspace(1,0,3*q); t+=.13 if n==0 else .11 if len(S[i][1])<30 else .16; put(t,x,S[i][0]); c.append([S[i][0],S[i][1],t,t+len(x)/SR]); t+=len(x)/SR
    return t,c
t,c=chat(.5,OPEN); P.append(dict(n='Your hosts',l='Out of Office and Toasty',d=round(t+.9,2),holds=[],subs=c,start=0)); at=t+.9
for ci,(ch,(name,jo)) in enumerate(zip(CH,JO)):
    t0,d=ch['t'],ch['d']; beats=[(s['id'],b) for s in T for b in s['beats'] if t0<=b['t']<t0+d]; cuts=[]; used=[]
    for a,ids in jo:
        hit=[(id,b) for id,b in beats if N(a)[-22:] in N(b['say'])]; assert hit,(name,a); id,b=hit[0]; say=N(b['say']); e=say.index(N(a)[-22:])+len(N(a)[-22:]); x=up(f"film/vo/{id}-{b['i']:02d}.wav"); L=len(x)/SR
        if e>=len(say)-1: q=L
        else:                          # inside a longer breath of hers: the quietest moment near the end of those words
            g=e/len(say)*L; h=int(.01*SR); E=np.sqrt(np.convolve(x*x,np.ones(int(.11*SR))/int(.11*SR),'same'))[::h]; tt=np.arange(len(E))*h/SR; lo=(np.abs(tt-g)<.95); q=float(tt[lo][np.argmin(E[lo]+.00002*np.abs(tt[lo]-g))]); used.append((a[-24:],round(g,2),round(q,2)))
        cuts.append((b['t']-t0+q+(0.02 if e>=len(say)-1 else 0),ids,(id,b['i']),q if e<len(say)-1 else None))
    cuts.sort(key=lambda c:c[0]); holds=[]; subs=[]; sh=0.; cur={}
    shift=lambda v:sum(h[2] for h in holds if h[0]<=v+1e-6)
    for v,ids,_,_2 in cuts:
        a0=v+shift(v); e,c=chat(at+a0,ids); dur=e-(at+a0)+.3; holds.append([round(v,3),round(a0,3),round(dur,3)]); subs+=[[w,x,p-at,q-at] for w,x,p,q in c]
    for id,b in beats:
        x=lvl(up(f"film/vo/{id}-{b['i']:02d}.wav")); v=b['t']-t0; ks=sorted(q for _,_i,k,q in cuts if k==(id,b['i']) and q is not None); ks=[0]+ks+[len(x)/SR]
        for m in range(len(ks)-1):
            y=x[int(ks[m]*SR):int(ks[m+1]*SR)].copy(); f=int(.006*SR); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); vv=v+ks[m]; put(at+vv+sum(h[2] for h in holds if h[0]<=vv+.005),y,'n')
    for id,b in beats:                 # her words, a line or two at a time, in the sound's own time
        w=b['say'].split(); o=[]; L=b['d']; n=len(b['say']); pos=0
        for x in w:
            if o and (len(' '.join(o+[x]))>84 or (o[-1][-1] in '.!?' and len(' '.join(o))>30)): subs.append(['n',' '.join(o),b['t']-t0+pos/n*L]); pos+=len(' '.join(o))+1; o=[]
            o.append(x)
        subs.append(['n',' '.join(o),b['t']-t0+pos/n*L])
    subs=[q if len(q)==4 else [q[0],q[1],q[2]+sum(h[2] for h in holds if h[0]<=q[2]+.2)] for q in subs]; subs.sort(key=lambda q:q[2])
    for a_,q in enumerate(subs):
        if len(q)==3: q.append(subs[a_+1][2] if a_+1<len(subs) and subs[a_+1][2]-q[2]<8 else q[2]+5)
    subs=[[q[0],q[1],round(q[2],2),round(q[3],2)] for q in subs]
    D=d+sum(h[2] for h in holds); P.append(dict(n=name,l='',d=round(D,3),vd=d,holds=holds,subs=subs,start=at)); print(name,round(d,1),'->',round(D,1),used); at+=D
M=int(at*SR); v=np.zeros((M,2)); duck=np.ones(M)
for t,x,w in EVS: a=int(t*SR); x=x[:M-a]; p=(.47,.53) if w=='h' else (.5,.5); v[a:a+len(x),0]+=x*p[0]*2; v[a:a+len(x),1]+=x*p[1]*2; duck[max(0,a-int(.25*SR)):a+len(x)+int(.3*SR)]=0
k=int(.35*SR); c=np.cumsum(np.pad(duck,(k,k),mode='edge')); duck=(c[2*k:]-c[:-2*k])[:M]/(2*k); duck=np.pad(duck,(0,M-len(duck)),mode='edge')
src=open('film/src/music.py').read(); exec(src[src.index('def dec('):src.index('# the scenes one track')])
at_=lambda n:[p for p in P if p['n']==n][0]['start']; PLAN=[('title',0),('walk',at_('The battlefield')),('shop',at_('Energy')),('roster',at_('Instinct')),('under',at_('Status')),('arena',at_('Strategy')),('roster2',at_('Eleven elements')),('battle',at_('Five plans')),('title2',at_('Card companies'))]
mus=np.zeros((M,2)); cache={}
for j,(n,t0) in enumerate(PLAN):
    b=n.rstrip('2')
    if b not in cache: f,bpm,ks=TR[b]; m=track(f,bpm,ks); cache[b]=m/np.sqrt((m**2).mean())*.1
    m=cache[b]; t0=max(0,t0-.5); t1=at if j==len(PLAN)-1 else PLAN[j+1][1]+.6; L=int((t1-t0)*SR); m=np.roll(m,-len(m)//2,0) if n=='roster2' else m; g=np.concatenate([m]*(L//len(m)+1))[:L].copy(); fi,fo=int((.03 if j==0 else 1)*SR),int((3.2 if j==len(PLAN)-1 else 1.1)*SR); g[:fi]*=np.linspace(0,1,fi)[:,None]; g[-fo:]*=np.linspace(1,0,fo)[:,None]**1.5; a=int(t0*SR); g=g[:M-a]; mus[a:a+len(g)]+=g
lo,hi=10**(-17/20),10**(-7/20); y=v+mus*(lo+(hi-lo)*duck)[:,None]*1.1; y=np.tanh(y*1.25); os.makedirs('film/page/snd',exist_ok=True); sf.write('film/all.wav',y,SR)
for i,p in enumerate(P):
    a,b=int(p['start']*SR),int((p['start']+p['d'])*SR); w=f'film/{i}.wav'; sf.write(w,y[a:b],SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-b:a','128k',f'film/page/snd/{i:02d}.mp3'],check=True); os.remove(w)
json.dump(P,open('film/page.json','w')); print('whole',round(at/60,1),'min, peak',round(float(np.abs(y).max()),2))
