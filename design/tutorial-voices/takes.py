import sys,os,soundfile as sf,zlib; from pk import tts,gen; from script2 import S
p,n,K=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); J=[]
for q in range(K):
    for i,(w,t,_,m,_n) in enumerate(S):
        for v in (['af_sarah'] if w=='l' else ['am_michael','bm_george','am_fenrir','am_puck']): J.append((i,t,v,m,q))
T=tts(1)
for i,t,v,m,q in J[p::n]:
    f=f'play/takes/{v}_{i}_{q}.wav'
    if os.path.exists(f): continue
    mm=m if q%3<2 else ('wry' if m=='tease' else 'tease'); x,sr=gen(T,v,t,11+q*7+i,.75+.1*(q%3),5,f'play/ref_{v}_{mm}.wav'); sf.write(f+'.tmp.wav',x,sr); os.replace(f+'.tmp.wav',f)
