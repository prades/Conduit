import numpy as np, soundfile as sf
from scipy.linalg import solve_toeplitz
from scipy.signal import fftconvolve
from syn import *
x=sf.read('ban.wav')[0].T; dr=sf.read('dr.wav')[0].T; n=min(x.shape[1],dr.shape[1]); x=x[:,:n]; dr=dr[:,:n]; BAR=240/87; b2=lambda b:int(round(b*BAR*SR)); T=24; e=lambda z:10*np.log10((z**2).mean()+1e-12); hp=lambda z:bw(z,1800,None,2)
X=hp(x); D=hp(dr); fit=np.zeros_like(dr); f=int(.01*SR); hd=hp(dr); 
for b in range(35):
    i,j=b2(b),min(n,b2(b+1)); a,z=max(0,i-f),min(n,j+f); w=np.ones(z-a); 
    if a>0: w[:2*f]=np.linspace(0,1,2*f)
    if z<n: w[-2*f:]=np.linspace(1,0,2*f)
    for c in(0,1):
        q,d=X[c,i:j],D[c,i:j]; full=np.correlate(d,d,'full')[d.size-1:d.size-1+2*T+1] if False else np.array([np.dot(d[:d.size-k],d[k:]) for k in range(2*T+1)]); full[0]*=1.002; dd=np.pad(d,(T,T)); r=np.array([np.dot(q,dd[2*T-k:2*T-k+d.size]) for k in range(2*T+1)]); h=solve_toeplitz(full,r); pad=np.pad(hd[c],(T,T)); y=fftconvolve(hd[c],h)[T:T+n]; fit[c,a:z]+=y[a:z]*w
drn=(dr-hd)+fit; mu=x-drn
for b in(0,2,4,6,8,9,10,20,21,30): i,j=b2(b),b2(b+1); H=lambda q:bw(q[:,i:j],2500,10000,2); print(b,'high band: track %.1f, left before %.1f, left now %.1f'%(e(H(x)),e(H(x-dr)),e(H(mu))))
sf.write('mu2.wav',mu.T,SR); sf.write('dr2.wav',drn.T,SR)
from scipy.signal import welch
f_,P=welch(mu.mean(0),SR,nperseg=8192); print('music layer by octave',[(c,round(10*np.log10(P[(f_>=c/1.41)&(f_<c*1.41)].sum()),0)) for c in(63,125,250,500,1000,2000,4000,8000)]); f_,P=welch(drn.mean(0),SR,nperseg=8192); print('drums by octave      ',[(c,round(10*np.log10(P[(f_>=c/1.41)&(f_<c*1.41)].sum()),0)) for c in(63,125,250,500,1000,2000,4000,8000)])
