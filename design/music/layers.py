import numpy as np, soundfile as sf
from syn import *
x=sf.read('ban.wav')[0].T; BAR=240/87; P=4*BAR*SR; N=int(round(P)); st=[]
# a clean 4-bar cycle of the drums: the mean of its two takes (the noise of the file halves)
s0=int(round(36*BAR*SR))+0
t1=x[:,int(round(37*BAR*SR)):int(round(37*BAR*SR))+N]; t2=x[:,int(round(41*BAR*SR)):int(round(41*BAR*SR))+N]; print('two takes alike %.4f'%np.corrcoef(t1.ravel(),t2.ravel())[0,1])
cyc=np.roll((t1+t2)/2,N*1//4,axis=1)      # (it began on bar 37 = bar 1 of four: turned so that it begins on bar 0)
L=int(round(36*BAR*SR)); dr=np.zeros((2,x.shape[1]))
for k in range(12):
    i=int(round(k*P)); n=min(N,x.shape[1]-i)
    if n>0: dr[:,i:i+n]=cyc[:,:n]
mu=x.copy(); print('bar  before after(dB, whole) | 1.5-9k before after | gain that fits best')
for b in range(0,35):
    i,j=int(b*BAR*SR),int((b+1)*BAR*SR); q=x[:,i:j]; d=dr[:,i:j]; r=q-d; e=lambda z:10*np.log10((z**2).mean()+1e-12); h=lambda z:bw(z,1500,9000,2)
    g=(h(q)*h(d)).sum()/(h(d)**2).sum(); 
    if b<16 or b>31: print('%2d  %6.1f %6.1f | %6.1f %6.1f | %.2f'%(b,e(q),e(r),e(h(q)),e(h(r)),g))
mu=x-dr; sf.write('mu.wav',mu[:,:L].T,SR); sf.write('dr.wav',dr[:,:L].T,SR)
