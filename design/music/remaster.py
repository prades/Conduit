# The owner's own recording: its breakdown first, building into its drop; slowed; its sound opened up; the joins smoothed
import sys,subprocess,numpy as np,soundfile as sf
from syn import *
BPM=float(sys.argv[1]); OUT=sys.argv[2]; r=BPM/140; F=sys.argv[3]
subprocess.run(['ffmpeg','-v','error','-y','-i',F,'-af','volume=14dB,rubberband=tempo=%.6f:transients=crisp:detector=compound:phase=laminar:window=standard:pitchq=quality:channels=together'%r,'-ar','44100','slow.wav'],check=True)
x=sf.read('slow.wav')[0].T; BAR=240/BPM
m=np.abs(x).mean(0); i0=int(np.argmax(m>m.max()*.25)); off=max(0,i0-int(.004*SR)); print('begins at',round(off/SR,3))
cut=lambda a,b:x[:,off+int(a*BAR*SR):off+int(b*BAR*SR)]
order=[(8,16),(16,20),(20,28),(8,12),(16,20),(0,8),(20,28)]      # calm 8, build 4, drop 8 | calm 4, build 4, drop 16
fade=int(.012*SR); T=sum(b-a for a,b in order); y=np.zeros((2,int((T*BAR+4)*SR))); p=0; drops=[]; calm=[]; kinds=[]
for a,b in order:
    s=x[:,max(0,off+int(a*BAR*SR)-fade):off+int(b*BAR*SR)].copy(); f0=fade if off+int(a*BAR*SR)>=fade else 0; s[:,:fade]*=np.linspace(0,1,fade); s[:,-fade:]*=np.linspace(1,0,fade); q=int(p*BAR*SR)-f0; q=max(0,q); y[:,q:q+s.shape[1]]+=s; kinds.append((p,p+b-a,a in(0,20))); p+=b-a
tail=x[:,off+int(28*BAR*SR):off+int(28*BAR*SR)+int(3*SR)]; q=int(T*BAR*SR); y[:,q:q+tail.shape[1]]+=tail[:,:y.shape[1]-q]
# its low end tightened (the kick covered everything), its middle and top opened; new air above 7 kHz, which the old file has none of
lo=bw(y,None,95,2); y=y-lo*(1-10**(-3.5/20)); y=peak(y,240,-2); y=peak(y,1700,1,.9); y=peak(y,3600,2,.8); y=shelf(y,5600,6)
ex=np.tanh(bw(y,2600,7000,2)*5); y=y+bw(ex,6800,None,3)*.10
mid=y.mean(0); side=(y[0]-y[1])/2; sd=bw(side*2.2,220); h=int(.011*SR); w=bw(mid,500,7000,2); wd=np.zeros_like(w); wd[h:]=w[:-h]; sd=sd+wd*.22; y=np.stack([mid+sd,mid-sd]); y=y+conv(bw(y,350),reverb_ir(2.2,350,7500))*.10
t=np.arange(y.shape[1])/SR/BAR; g=np.ones(y.shape[1])
ld=np.mean([lufs(y[:,int(a*BAR*SR):int(b*BAR*SR)]) for a,b,d in kinds if d])
for a,b,d in kinds:
    if not d: g[(t>=a)&(t<b)]=10**((ld-4.5-lufs(y[:,int(a*BAR*SR):int(b*BAR*SR)]))/20)     # its breakdown was 11 dB under its drop: brought to about 4.5
y=y*smooth(g,co(40),co(8))
def put(t0,z,db):
    i=int(max(0,t0)*SR); n=min(z.shape[1],y.shape[1]-i); y[:,i:i+n]+=z[:,:n]*10**(db/20)
L=20*np.log10(np.sqrt((y**2).mean()))
for a,b,d in kinds:
    if d and a>0 and not(a==24+0 and False):
        if any(q[1]==a and not q[2] for q in kinds): put((a-2)*BAR,riser(2*BAR),L-3); c=crash(1.3)[:,::-1]*np.linspace(0,1,int(1.3*SR))**2; put(a*BAR-1.3,c,L+1); put(a*BAR,boom(),L+5); put(a*BAR,crash(),L-1)
        else: put(a*BAR,crash(),L-4)
    elif a>0: put(a*BAR,boom(),L+1); put(a*BAR,crash(3.2),L-6)
z=master(y,-13.5); z[:,-int(2*SR):]*=np.linspace(1,0,int(2*SR)); sf.write(OUT,z.T,SR,subtype='PCM_16'); print(OUT,round(z.shape[1]/SR,1),'s',round(lufs(z),1)); 
for a,b,d in kinds: print('drop' if d else 'calm',a,b,round(lufs(z[:,int(a*BAR*SR):int(b*BAR*SR)]),1))
