# The owner's battle track in two layers (drums, music: sep2.py), cleaned; its loop; and a fight's flow played through
import sys,os,numpy as np,soundfile as sf
from syn import *
mu=sf.read('mu2.wav')[0].T; dr=sf.read('dr2.wav')[0].T; BAR=240/87; st=BAR/16; b2=lambda b:int(round(b*BAR*SR)); db=lambda d:10**(d/20)
def tidy(x,w=.7,fc=140):      # its very wide sound held together: the low end in the middle, the sides at w
    m=x.mean(0); s=bw((x[0]-x[1])/2,fc)*w; return np.stack([m+s,m-s])
MU=tidy(mu,1.05); MU=peak(MU,230,-1.5); MU=peak(MU,650,2.5,.8); MU=peak(MU,1500,4.5,.8); MU=peak(MU,3000,3,.8)
DR=tidy(dr,1.0); DR=peak(DR,5200,-2.5,.8); DR=shelf(DR,9000,2); DR=DR+np.tanh(DR*3)*.12
# THE RIFFS brought out (the owner, 2026-12-28: "can you accentuate those riffs a little bit?"): the notes evened and lifted, the pick of each sharpened, the low gallop given a growl a small speaker can play
RIFF=float(os.environ.get('RIFF','1')); 
if RIFF>0:
    R=bw(tidy(mu,1.1,250),240,4200,2); a_=np.sqrt((R**2).mean(0)); fast=smooth(a_,co(1.5),co(35)); slow=smooth(a_,co(22),co(120)); lvl=np.sqrt((R**2).mean())
    even=(slow/lvl+.08)**-.45; pick=np.clip((fast+1e-5)/(slow+1e-5),.6,2.6)**.8; R=R*np.minimum(even,3)*pick; R=np.tanh(R*3.2)/3.2; R=peak(R,900,2,.9); R=peak(R,2300,4,.8)
    lowm=bw(mu.mean(0),65,240,2); grow=np.tanh(lowm*7)+.35*np.tanh(lowm*7)**2; grow=bw(grow-grow.mean(),380,2600,2)*np.clip(fast/(slow+1e-5),.7,1.8)
    MU=MU*db(-.6*RIFF)+R*(1.15*RIFF)+np.stack([grow,grow])*(.045*RIFF); MU=peak(MU,180,-1.2*RIFF); DR=peak(DR,900,-1.5*RIFF,.7)*db(-.5*RIFF)
lead=[(0,14,'E5','G5'),(24,4,'A5',0),(28,4,'G5',0),(32,14,'E5','G5'),(48,8,'B5',0),(56,4,'A5',0),(60,4,'G5',0)]      # the first track's lead, its G# made G for this one's E minor
def theme(n4,up=0,bright=6000,sub=.45,det=.13):
    n=int(n4*4*BAR*SR)+SR; m=np.zeros(n); a=np.zeros(n); last=note('G5')
    for r in range(n4):
        for s,l,p,fr in lead:
            i=int((r*64+s)*st*SR); e=int((r*64+s+l)*st*SR); k=note(p)+up; src=note(fr)+up if fr else last; q=min(int(.3*SR),n-i); m[i:]=k; tt=np.arange(q)/SR; m[i:i+q]=k+(src-k)*np.exp(-tt/(.055 if fr else .02)); u=np.arange(e-i)/SR; m[i:e]+=np.clip((u-.35)/.4,0,1)*.14*np.sin(2*np.pi*5.3*u); a[i:e]=1; a[max(0,i-200):i]*=.3; last=k
    a=smooth(a,co(8),co(90)); x=supersaw(hz(m),det,7,.75,sub); return bw(np.tanh(filt(x,800+bright*a**.6,.9)*1.3)*a,200)
def choir(n4):
    out=np.zeros((2,int(n4*4*BAR*SR)+2*SR)); 
    for b in range(n4*4):
        for (s0,l,ch) in {0:[(0,16,['E3','B3','E4','G4'])],1:[(0,12,['E3','B3','E4','G4']),(12,4,['G3','B3','D4','G4'])],2:[(0,16,['A3','C4','E4','A4'])],3:[(0,12,['A3','C4','E4','B4']),(12,4,['B3','D4','F#4','B4'])]}[b%4]:
            n=int((l*st+.6)*SR); t=np.arange(n)/SR; x=np.zeros((2,n))
            for p in ch:
                for v in range(4): x+=pan(saw(hz(note(p))*(1+.004*(v-1.5))*(1+.006*np.sin(2*np.pi*(4.6+.4*v)*t+v)),rng.random()),(-.9,.9,-.4,.4)[v])
            y=sum(filt(x,fc,q,1)*g for fc,q,g in((640,5,1.0),(1080,7,.75),(2500,8,.35),(3300,8,.2))); i=int((b*16+s0)*st*SR); out[:,i:i+n]+=(bw(y,260)*adsr(n,.10,1,1,.22,l*st)*.03)[:,:out.shape[1]-i]
    return out
hall=reverb_ir(3.2,240,6500,.025)
def loud(y,t): return master(y,t)
if sys.argv[1]=='loop':
    # 32 bars, played round once more and let ring, so the join can be heard; the loop alone for the game
    if os.environ.get('SOLO'):       # the arpeggio on bars 17 to 20, the solo on 21 to 28; the riffs step back for it
        import solo as so
        z=so.both()*db(float(os.environ.get('SOLOG','-3.6'))); i=b2(16); g=np.zeros(MU.shape[1]); g[b2(18):b2(20)]=.45; g[b2(20):b2(28)]=1; g=smooth(g,co(60),co(180)); MU=MU-bw(MU,320,4500,2)*(1-db(-6.5))*g; MU[:,i:i+z.shape[1]]+=z; sf.write('solo_only.wav',z.T*.9,SR)
    full=MU+DR*db(1.0); one=full[:,:b2(32)]; f=int(.008*SR); w=np.linspace(0,1,f); one=one.copy(); pre=full[:,b2(32):b2(32)+f]; one[:,:f]=one[:,:f]*w+pre*(1-w)
    two=np.concatenate([one,one[:,:b2(8)]],1); m=master(np.concatenate([one,two],1),-13.0); lp=m[:,:one.shape[1]*1]; sf.write('ban_loop%s.wav'%os.environ.get('TAG',''),m[:,one.shape[1]:2*one.shape[1]].T,SR)
    y=m[:,one.shape[1]:one.shape[1]*2+b2(4)].copy(); e=y.shape[1]; t=np.arange(e)/SR; g=np.clip((e/SR-t)/(2*BAR),0,1); y*=g; sf.write('ban_clean%s.wav'%os.environ.get('TAG',''),y.T,SR); print('loop',round(one.shape[1]/SR,3),'s; file',round(e/SR,1),'loudness',round(lufs(y),1)); sys.exit()
# ── a fight ──
PLAN,FIGHT,ULT='plan','fight','ult'
calm=sf.read('calm104.wav')[0].T
seq=[(PLAN,4),(FIGHT,4),(PLAN,2),(FIGHT,6),(PLAN,2),(ULT,8)]      # bars; the two layers never stop, so any bar may change the part
nb=sum(n for _,n in seq); start=calm.shape[1]/SR; N=int((start+nb*BAR+12)*SR); y=np.zeros((2,N)); at=int(start*SR); S0=4
MUL=filt(MU[:,b2(S0):b2(S0)+b2(nb)+SR],np.full(b2(nb)+SR,520.0),.9); k0=b2(S0)
gM=np.zeros(b2(nb)+SR); gL=np.zeros_like(gM); gD=np.zeros_like(gM); gT=np.zeros_like(gM); b=0; marks=[]
for kind,n in seq:
    i,j=b2(b),b2(b+n); v={PLAN:(0,.82,.22),FIGHT:(1,0,1.12),ULT:(.95,0,1.12)}[kind]; gM[i:j],gL[i:j],gD[i:j]=v; marks.append((kind,round(start+b*BAR,1))); b+=n
for g in(gM,gL,gD): g[:]=smooth(g,co(6),co(45))
gM[b2(nb):]=gL[b2(nb):]=gD[b2(nb):]=0; gM=smooth(gM,co(4),co(25)); gD=smooth(gD,co(3),co(12))
M=MU[:,k0:k0+gM.size]; D=DR[:,k0:k0+gM.size]; Dh=bw(D,180); n=gM.size
D_=np.where(gD>.6,1,0); D_=smooth(D_.astype(float),co(5),co(20)); mix=M*gM+MUL*gL+(D*D_+Dh*(1-D_))*gD
y[:,at:at+n]+=mix
def put(t,z,g=0.0):
    i=int(max(0,t)*SR); m=min(z.shape[1],N-i); y[:,i:i+m]+=z[:,:m]*db(g)
b=0
for q,(kind,nn) in enumerate(seq):
    t=start+b*BAR
    if kind==FIGHT: put(t-1.0,crash(1.0)[:,::-1]*np.linspace(0,1,SR)**2,-13); put(t,boom(1.8),-9); put(t,crash(1.8),-15)
    if kind==ULT:
        put(t-2*BAR,riser(2*BAR),-14); put(t-1.4,crash(1.4)[:,::-1]*np.linspace(0,1,int(1.4*SR))**2,-9); put(t,boom(3.4),-3); put(t,crash(3),-10); n4=nn//4
        L=theme(n4)*db(-11); L=L+theme(n4,12,7500,0)*db(-19); d3=st*3; L=L+delay(L,d3,.38,5)*.5+conv(bw(L,300),hall)*.22; C=choir(n4)*db(-4.5); C=C+conv(C,hall)*.4; put(t,L); put(t,C); put(t+4*BAR,boom(2),-8); put(t+4*BAR,crash(2),-14)
    b+=nn
e=start+nb*BAR             # won: one last E, the theme on bells, and back to walking about
put(e,boom(4),-3); put(e,crash(3.5),-11)
n=int(4*SR); tt=np.arange(n)/SR; ch=sum(supersaw(np.full(n,float(hz(note(p)))),.15,5,.9) for p in('E2','B2','E3','G#3','B3','E4')); ch=filt(ch,300+4200*np.exp(-tt/.5),.8)*np.exp(-tt/1.2)[None]*.16; ch=ch+conv(ch,hall)*.5; put(e,ch)
be=np.zeros((2,int(9*SR)))
for s,p in((2,'E5'),(5,'A5'),(7,'G#5'),(9,'E5'),(13,'B5'),(15,'A5'),(17,'G#5'),(20,'E5')):
    q=int(.9*SR); u=np.arange(q)/SR; f=hz(note(p)); z=np.sin(2*np.pi*f*u)*np.exp(-u/.35)+.4*np.sin(2*np.pi*3*f*u)*np.exp(-u/.12); i=int(s*st*1.15*SR); be[:,i:i+q]+=pan(z,(-.3,.3)[s%2])*.13
be=be+delay(be,st*3,.45,6)*.6+conv(be,hall)*.5; put(e,be)
fa=np.minimum(1,np.arange(calm.shape[1])/SR/1.0); y[:,:at]+=calm*fa*db(-1)
y=loud(y,-13.5); y[:,-int(3*SR):]*=np.linspace(1,0,int(3*SR)); sf.write('flow%s.wav'%os.environ.get('TAG',''),y.T,SR); print('flow',round(N/SR,1),'s',marks,'won',round(e,1),round(lufs(y),1)); 
b=0
for kind,nn in seq: i=at+b2(b); j=at+b2(b+nn); print(kind,round(lufs(y[:,i:j]),1)); b+=nn
