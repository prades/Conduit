# What underground.py and shop.py share: a grid, parts mixed to a loudness, and the instruments syn.py has not got.
import numpy as np, soundfile as sf, sys
from syn import *
rg=np.random.default_rng(23)
def db(x): return 10**(x/20)
class Song:
    def __init__(s,bpm,bars,swing=0.0,tail=7):
        s.bpm=bpm; s.bars=bars; s.st=15/bpm; s.bar=240/bpm; s.sw=swing; s.L=int(round(bars*s.bar*SR)); s.N=s.L+int(tail*SR); s.B={}; s.K=[]
    def i(s,b,step=0): f=int(np.floor(step)); w=s.sw*(1-(step-f)) if f%2 else 0; return int(round(((b-1)*16+step+w)*s.st*SR))      # bar 1 is the first; the odd sixteenths come late by the swing
    def put(s,bus,i,x,g=1.0,p=0.0):
        y=s.B.setdefault(bus,np.zeros((2,s.N)))
        if x.ndim==1: x=pan(x,p)
        if i<0: x=x[:,-i:]; i=0
        m=min(x.shape[1],s.N-i)
        if m>0: y[:,i:i+m]+=x[:,:m]*g
    def wrap(s,x): o=x[:,:s.L].copy(); t=x[:,s.L:]; o[:,:t.shape[1]]+=t; return o             # what rings past the end is heard at the start: it goes round
    def duck(s,rel=.11,hold=.0):         # 1 as a kick lands, falling after it
        k=np.zeros(s.N); n=int(.5*SR); t=np.arange(n)/SR; e=np.minimum(1,t/.003)*np.exp(-np.maximum(0,t-hold)/rel)
        for i,v in s.K: m=min(n,s.N-i); k[i:i+m]=np.maximum(k[i:i+m],e[:m]*min(1,v))
        return k
    def curve(s,pts,ms=60): b=np.array([p[0] for p in pts],float); v=[p[1] for p in pts]; return smooth(np.interp(np.arange(s.N)/SR/s.bar+1,b,v),co(ms),co(ms))      # a value drawn over the bars
def fit(x,target,s,bars):        # to a loudness, measured in the bars it plays
    q=np.concatenate([x[:,s.i(a):s.i(b+1)] for a,b in bars],1); return x*db(target-lufs(q))
def line(s,ev,n,oct=0,glide=.02,vib=0):     # [(step, length, note)] to a pitch line and a gate
    m=np.full(n,float(note(ev[0][2]))+12*oct); a=np.zeros(n); last=None
    for st0,l,p in ev:
        k=float(note(p))+12*oct; i=int(st0*s.st*SR); e=min(n,int((st0+l)*s.st*SR)); m[i:]=k
        if last is not None: q=min(n-i,int(.4*SR)); m[i:i+q]=k+(last-k)*np.exp(-np.arange(q)/SR/glide)
        if vib: u=np.arange(e-i)/SR; m[i:e]+=np.clip((u-.25)/.4,0,1)*vib*np.sin(2*np.pi*5.1*u)
        a[i:e]=1; last=k
    return m,a
def ep(m,l,v,bright=1.0):          # an electric piano: a sine bent by another, a tine on the strike
    n=int((l+1.1)*SR); t=np.arange(n)/SR; f=float(hz(m)); i=1.5*v*bright*np.exp(-t/.22)+.16; x=np.sin(2*np.pi*f*t+i*np.sin(2*np.pi*f*t))+.11*v*bright*np.sin(2*np.pi*f*14*t)*np.exp(-t/.04)+.18*np.sin(4*np.pi*f*t)*np.exp(-t/.5)
    e=np.minimum(1,t/.003)*np.exp(-t/(1.7 if m<60 else 1.2)); k=int(l*SR); e[k:]*=np.exp(-(t[k:]-t[k])/.09); w=.22*np.sin(2*np.pi*4.6*t); x=x*e*v; return np.stack([x*(1+w),x*(1-w)])
def bell(m,v,dec=.9):
    n=int(dec*3.2*SR); t=np.arange(n)/SR; f=float(hz(m)); return (np.sin(2*np.pi*f*t)*np.exp(-t/dec)+.32*np.sin(2*np.pi*f*3.01*t)*np.exp(-t/(dec*.28))+.12*np.sin(2*np.pi*f*5.42*t)*np.exp(-t/(dec*.1)))*np.minimum(1,t/.002)*v
def drip(m,v):              # a drop into water: its note leaps up as the bubble closes
    n=int(.22*SR); t=np.arange(n)/SR; f=float(hz(m))*(.72+.55*np.minimum(1,t/.05)**.6); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.034)*np.minimum(1,t/.0015); c=bw(rg.standard_normal(n),2500,9000)*np.exp(-t/.002)*.25; return (x+c)*v
def clank(f0,v,dec=.55):          # a pipe struck
    n=int(dec*4*SR); t=np.arange(n)/SR; x=sum(a*np.sin(2*np.pi*f0*r*t+k)*np.exp(-t/(dec/(1+.55*k))) for k,(r,a) in enumerate(((1,1),(2.76,.75),(5.40,.5),(8.93,.32),(11.34,.2)))); c=bw(rg.standard_normal(n),1500,9000)*np.exp(-t/.006)*.6; return np.tanh((x*.6+c)*1.4)*np.minimum(1,t/.0008)*v
def relay(v,k=0):            # a relay's click, two contacts
    n=int(.05*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for d,a in((0,1),(.0095+.002*k,.55)): j=int(d*SR); x[j:]+=a*(bw(rg.standard_normal(n-j),1800+400*k,7000)*np.exp(-t[:n-j]/.0016)+.5*np.sin(2*np.pi*(2300+310*k)*t[:n-j])*np.exp(-t[:n-j]/.004))
    x[-60:]*=np.linspace(1,0,60); return x*v
def snap(v):
    n=int(.2*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for d,a in((0,.5),(.007,.7),(.015,1)): j=int(d*SR); x[j:]+=a*bw(rg.standard_normal(n-j),1500,4200)*np.exp(-t[:n-j]/(.004 if d<.015 else .028))
    return np.tanh((x+.4*np.sin(2*np.pi*1750*t)*np.exp(-t/.012))*1.8)*v
def rim(v):
    n=int(.12*SR); t=np.arange(n)/SR; return np.tanh((np.sin(2*np.pi*(410+300*np.exp(-t/.004))*t)*np.exp(-t/.016)+.6*np.sin(2*np.pi*1680*t)*np.exp(-t/.008)+.5*bw(rg.standard_normal(n),900,6000)*np.exp(-t/.010))*1.7)*v
def shake(v,dec=.018,lo=5600):
    n=int(.12*SR); t=np.arange(n)/SR; y=bw(rg.standard_normal(n),lo,14000)*np.minimum(1,t/.009)*np.exp(-np.maximum(0,t-.009)/dec); y[-100:]*=np.linspace(1,0,100); return y*v
def tunnel(sec=3.6): a=reverb_ir(sec,160,3600,.045); n=a.shape[1]; [a.__setitem__((slice(None),slice(int(d*SR),None)),a[:,int(d*SR):]+g*np.eye(1,n-int(d*SR),0)[0]*np.array([[l],[r]])*np.abs(a).max()*6) for d,g,l,r in((.071,.5,1,.3),(.113,.42,.3,1),(.187,.3,.9,.4),(.263,.22,.4,.9))]; return a/np.sqrt((a**2).sum(1,keepdims=True))
def finish(s,parts,out,lu,ceil=.84,show=True):        # {name: sound}, summed, round once more on each side for the master, cut to the loop
    w={k:s.wrap(v) for k,v in parts.items()}; mix=sum(w.values()); e=int(2*s.bar*SR); x=np.concatenate([mix[:,-e:],mix,mix[:,:e]],1); y=master(x,lu,ceil)[:,e:e+s.L]; sf.write(out,y.T,SR,subtype='PCM_16')
    if show:
        print(out,round(s.L/SR,2),'s, loudness',round(lufs(y),1),'peak',round(float(np.abs(y).max()),2)); np.savez(out[:-4]+'_parts.npz',**{k:v.astype(np.float32) for k,v in w.items()})
    return y
