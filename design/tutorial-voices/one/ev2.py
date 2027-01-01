# who stands beside the screen, and when: her while she explains, him when he cuts in. {t0,t1,L:[[who,text,a,b,narration?]],l:[[a,b]],h:[[a,b]]}, film time
import json
P=json.load(open('../film/page.json')); O=json.load(open('ev.json')); PL=[(f/30-.25,f/30+80/30+.15) for n,f in json.load(open('places.json'))]; out=[]
for k,p in enumerate(P[1:],1):
    a0=p['start']; z=a0+p['d']; N=[[s[0].replace('n','l'),s[1],s[2]+a0,s[3]+a0,1] for s in p['subs'] if s[0]=='n']; ev=[e for e in O[1:] if a0<=e['t0']<z]; S=[]
    def room(a,b): # the longest piece of a..b free of card moments, ending at b
        for c,d in PL:
            if c<b and d>a: a=max(a,d)
        return a
    hi=min([ev[0]['t0']] if ev else [z]); op=[n for n in N if n[3]-a0<=9 and n[3]<=hi]; c0=min([c for c,d in PL if a0<=c<z] or [1e9]); op=[n for n in op if n[3]+.3<c0]
    if op: S.append([max(a0+.25,op[0][2]-.55),op[-1][3]+.35,None])
    for e in ev:
        ld=[n for n in N if n[2]<=e['t0']-2.8]; a=e['t0']
        if ld:
            a=max(ld[-1][2]-.5,e['t0']-8)
            a=room(a,e['t0']); a=e['t0'] if e['t0']-a<1.6 else a
        S.append([max(a,a0+.25),e['t1'],e])
    M=[]                                      # close ones run together
    for s in S:
        if M and s[0]-M[-1][1]<2.6 and not any(c<s[0] and d>M[-1][1] for c,d in PL): M[-1][1]=max(M[-1][1],s[1]); M[-1][2].append(s[2])
        else: M.append([s[0],s[1],[s[2]]])
    for a,b,es in M:
        es=[e for e in es if e]; L=[l+[0] for e in es for l in e['L']]; h=[]
        for e in es:
            q=[l for l in e['L'] if l[0]=='h']; 
            if q: h.append([q[0][2]-.28,e['t1']])
        lead=not es or a<es[0]['t0']-.1 or len(es)>1; f=[l for l in L if l[0]=='l' and not l[4]]
        l=[[a,b]] if lead else ([[f[0][2]-.28,b]] if f else [])
        L+= [n for n in N if n[2]>=a and n[2]<b-.3] if lead else []
        out.append(dict(kind='side',t0=round(a,3),t1=round(b,3),L=sorted(L,key=lambda x:x[2]),l=l,h=h,ch=k))
json.dump([O[0]]+out,open('ev2.json','w')); print(len(out),'pieces',round(sum(e['t1']-e['t0'] for e in out)),'s; longest',round(max(e['t1']-e['t0'] for e in out),1))
assert all(x['t1']<=y['t0'] for x,y in zip(out,out[1:]))
