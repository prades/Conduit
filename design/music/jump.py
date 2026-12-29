# THE OWNER'S "JUMP" (GarageBand, 111 beats a minute, 32 bars) AS FUTURE FUNK. The owner, 2026-12-29: "Catch the vibe of Jump and fill out the song with the pads and give it a true future funk vibe [...] make the plucks sound
# quality like a Studio quality with a more contemporary richer feel".     python jump.py out.wav [beats a minute] [bite]      48 bars, goes round
# THEIRS, read off the recording: the chords, C F G F, each coming in two sixteenths early with a quick E minor on the way, struck 15 5 9 12; the plucked tune, C D E, F E F E, then C D F E G F E D; the high square line E, F C G,
# E, F C D; a beat on every quarter, claps on 5 and 13, from the ninth bar. THE AGENT'S: the sevenths and ninths in the chords, the bass's octaves, the guitar, strings, brass and sung chops, the middle eight (F G Em Am), the order.
from plucks import *
OUT=sys.argv[1]; BPM=float(sys.argv[2]) if len(sys.argv)>2 else 111; BITE=float(sys.argv[3]) if len(sys.argv)>3 else 1.0; S=Song(BPM,48,.17); i=S.i; put=S.put; BAR=S.bar; st=S.st
def lead(m,l,v,br,k=''): return patch(m,l,v*(.55 if k=='up' else 1),br*(.8 if k else 1),BITE*(.7 if k else 1),0 if k else .3)      # (up: the octave over the tune, dn: the voice under it)
def chain(x): return rack(x,st,reverb_ir(1.5,400,9000,.018))
V={'C':('C2',['E3','G3','B3','D4'],['G4','B4','E5']),'Em':('E2',['G3','B3','D4','F#4'],['B4','D5','G5']),'F':('F1',['A3','C4','E4','G4'],['A4','C5','E5']),'G':('G1',['F3','A3','C4','D4'],['A4','C5','D5']),'Am':('A1',['G3','B3','C4','E4'],['G4','C5','E5']),'G7':('G1',['F3','A3','B3','E4'],['A4','B4','E5'])}
V['Em']=('E2',['G3','B3','D4','E4'],['G4','B4','D5'])
mid8=lambda b:25<=b<=32; flt=lambda b:b<=8; grv=lambda b:9<=b<=16; full=lambda b:17<=b<=24; big=lambda b:33<=b<=44; end=lambda b:b>=45
def bars(b):        # what sounds in bar b: (step, length, chord); step -2 is the last eighth of the bar before
    if mid8(b): A=['F','G7','Em','Am'][(b-1)%4]; X=['G7','Em','Am','G' if b==32 else 'Em'][(b-1)%4]; return [(-2,6,A),(4,4,A),(8,3,A),(11,3,X if b%4==0 else A)]
    c,p=[('C','Em'),('F','Em'),('G','Em'),('F','C')][(b-1)%4]; return [(-2,6,c),(4,4,c),(8,3,c),(11,3,p)]
def at(b,s): return i(b,s) if s>=0 or b>1 else i(49,s)       # (the first bar's early chord is heard at the end of the loop)
# ── drums ──
KD=kick(.26,50,1.0,2.4); SN=snare(.85); CL=[hat(False,q) for q in(.98,1.05,1.12,1.2)]; OP=hat(True,1.12)
def conga(m,v,slap=0): n=int(.4*SR); t=np.arange(n)/SR; f=float(hz(m))*(1+.25*np.exp(-t/.012)); return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/(.05 if slap else .13))+(.5 if slap else .18)*bw(rg.standard_normal(n),900,5000)*np.exp(-t/.008))*v
def tamb(v): n=int(.18*SR); t=np.arange(n)/SR; m=sum(np.sin(2*np.pi*f*t+k) for k,f in enumerate((6200,7450,8900,10300)))/4; return (m*.6+bw(rg.standard_normal(n),6000)*.6)*np.minimum(1,t/.004)*np.exp(-t/.05)*v
for b in range(1,49):
    m8=mid8(b); lite=b<=4; a=.55 if b<=8 else .5 if 25<=b<=28 else .8 if m8 else .85 if end(b) else 1
    if not lite and b!=32:
        for s in(0,4,8,12): put('kick',i(b,s),KD,a); S.K.append((i(b,s),1.0 if a>.6 else .8))
    if b>=9 and not 25<=b<=28 and b!=32:
        for s in(4,12): put('clap',i(b,s),SN,.55*a,-.05); put('clap',i(b,s),snap(1),.95*a,.1); put('clap',i(b,s)+int(.012*SR),snap(.5),.7*a,-.3)
        if b%4==0: [put('clap',i(b,s),SN,.3*a,.1) for s in(7,14)]
        if b%8==0: [put('clap',i(b,s),SN,v,.1) for s,v in((13,.3),(14,.45),(15,.6))]
    if not lite:
        w=.4 if b<=8 else .45 if 25<=b<=28 else 1
        for s in range(16): put('hat',i(b,s),CL[rg.integers(4)],(.5,.28,.75,.36)[s%4]*w*rg.uniform(.85,1.1)*.8,.2); put('hat',i(b,s),shake((.12,.2,.36,.2)[s%4]*w,.02),1,-.45)
        if b>=9 and not 25<=b<=28: [put('hat',i(b,s),OP,.52*(1 if big(b) or full(b) else .7),.15) for s in(2,6,10,14)]; [put('hat',i(b,s),tamb(.5),1,.5) for s in(4,12)]
    if b>=9 and not 25<=b<=28: [put('conga',i(b,s),conga(m,v,sl),1,p) for s,m,v,sl,p in((3,62,.5,1,.35),(6,57,.8,0,-.3),(7,57,.45,0,-.3),(10,62,.7,0,.35),(11,62,.4,1,.35),(14,57,.75,0,-.3),(15,60,.5,0,.1))]
    if b==32: [put('clap',i(b,s),SN,.18+.5*s/16,(-.1,.1)[k%2]) for k,s in enumerate((0,2,4,6,8,9,10,11,12,12.5,13,13.5))]
# ── the bass: a finger and a thumb, in octaves, off the beat ──
def slap(m,l,v,pop=0):
    n=int((l+.12)*SR); t=np.arange(n)/SR; f=np.full(n,float(hz(m))); x=.9*np.sin(2*np.pi*f*t)+.8*saw(f,.2)+.35*np.sign(np.sin(2*np.pi*f*t+.4)); y=filt(x,170+f[0]*2+(2600 if pop else 1500)*np.exp(-t/(.035 if pop else .06)),2.0 if pop else 1.4)
    if pop: y+=.5*bw(rg.standard_normal(n),1500,6000)*np.exp(-t/.006)
    return np.tanh(y*1.3)*adsr(n,.003,.25,.65,.03,l)*v
for b in range(1,49):
    if b<=4: continue
    for s,l,c in bars(b):
        r=note(V[c][0]); r=r if r>=28 else r+12
        if 25<=b<=28 or b==32: put('bass',at(b,s),slap(r,l*st*.95,.8),1); continue
        P_={6:((0,1.8,0,1,0),(2.0,.7,12,.5,1),(3,.8,0,.6,0),(4,.9,12,.8,1),(5,.8,0,.55,0)),4:((0,1.6,0,.95,0),(2,.8,12,.85,1),(3,.8,7,.6,0)),3:((0,1.5,0,1,0),(2,.8,12,.8,1))}[l]
        if flt(b): P_=P_[:1]+P_[2:3]
        for q,k,o,v,p in P_: put('bass',at(b,s+q),slap(r+o,k*st,v,p),1)
# ── the record under it all: keys, guitar, strings and brass, sent through one filter that opens and shuts (the French way) ──
for b in range(1,49):
    for h,(s,l,c) in enumerate(bars(b)):
        lo_,ns,top=V[c]; a=at(b,s)
        for k,p in enumerate(ns): put('keys',a+int((k*.006+rg.uniform(0,.004))*SR),ep(note(p),l*st*.9,(.62,.44,.52,.42)[h]*rg.uniform(.93,1.05),1.0),1)
        n=int((l*st+.10)*SR); t=np.arange(n)/SR; x=np.zeros((2,n))                             # the stab: a clavinet's edge and a round organ
        for p in ns+top[:2]: f=np.full(n,float(hz(note(p)))); x+=supersaw(f,.14,5,.9)
        put('stab',a,filt(x,500+3600*np.exp(-t/.11),.9)*adsr(n,.003,.16,.35,.03,l*st*.62),(1,.7,.85,.75)[h])
        if full(b) or big(b) or end(b):                                                    # brass, two and three to a bar
            if (b%2==0 and h in(0,3)) or (big(b) and h==2): n=int((min(l,2.2)*st+.2)*SR); t=np.arange(n)/SR; put('brass',a,sum(filt(supersaw(np.full(n,float(hz(note(p))))*(1-.03*np.exp(-t/.02)),.09,5,.7),700+4200*np.minimum(1,t/.03)*np.exp(-t/.30),1.0) for p in top)*adsr(n,.012,.3,.6,.05,min(l,2.2)*st),1)
    # the guitar: a muted scratch on every sixteenth, the chord let ring where it counts
    if b>=9 and not 25<=b<=28:
        for s in range(16):
            c=[c for s0,l,c in bars(b)+[(14,2,bars(b%48+1)[0][2])] if s0<=s<s0+l][-1]; ring=s in(3,6,10,13); n=int((.16 if ring else .035)*SR)+300; t=np.arange(n)/SR; x=np.zeros(n)
            for k,p in enumerate(V[c][1][1:]+V[c][2][:1]): j=int(k*.003*SR) if s%2==0 else int((3-k)*.003*SR); f=float(hz(note(p)+12)); y=saw(np.full(n,f),rg.random())*np.exp(-t/(.10 if ring else .012)); x[j:]+=y[:n-j]
            x=bw(x+rg.standard_normal(n)*(.3 if ring else .8)*np.exp(-t/.006),700,5200); x=x+1.1*filt(x,1100+1500*(.5+.5*np.sin(2*np.pi*(s/16+b*.25))),3,1); x[-200:]*=np.linspace(1,0,200); put('gtr',i(b,s),x*(1 if ring else .42)*rg.uniform(.85,1.1),1,(-.65,.65)[b%2] if False else -.55)
# ── the pads: wide, slow and lush, a second one an octave up like a held breath ──
for b in range(1,49):
    B1=bars(b); seg=[(-2,13,B1[0][2]),(11,3,B1[3][2])]
    for s,l,c in seg:
        n=int((l*st+.8)*SR); t=np.arange(n)/SR; lo_,ns,top=V[c]; x=np.zeros((2,n)); y=np.zeros((2,n))
        for p in ns: x+=supersaw(np.full(n,float(hz(note(p))))*(1+.0016*np.sin(2*np.pi*.6*t)),.17,7,1.0)
        for p in top: y+=supersaw(np.full(n,float(hz(note(p))))*(1+.002*np.sin(2*np.pi*.8*t+1)),.22,7,1.0)
        g=adsr(n,.10,1,1,.20,l*st); put('pad',at(b,s),filt(x,1500+500*np.sin(2*np.pi*(b/8+t/BAR/8)),.8)*g,1); put('pad2',at(b,s),bw(filt(y,3600,.7),500)*g,1)
        if mid8(b) or big(b): [put('choir',at(b,s),voice(note(p),l*st,.7,'o' if mid8(b) else 'a',.07,.16),1) for p in top[:2]]
# ── the strings: a disco line over the big parts, with a run up into each fourth bar ──
def bow(b0,s,l,p,g=1.0):
    n=int((l*st+.4)*SR); t=np.arange(n)/SR; f=float(hz(note(p)))*(1+.004*np.sin(2*np.pi*5.8*t+rg.uniform(0,6))*np.clip(t/.2,0,1))
    for o,v in((0,1),(12,.5)): put('str',at(b0,s),filt(supersaw(f*2**(o/12),.16,7,1.0),6500,.7)*adsr(n,.03,1,1,.09,l*st),v*g)
SL=[[(-2,5,'G5'),(4,3,'B5'),(8,3,'G5'),(11,2.6,'B5')],[(-2,8,'C6'),(6,4,'A5'),(11,2.6,'G5')],[(-2,8,'A5'),(6,4,'C6'),(11,2.6,'B5')],[(-2,6,'A5'),(6,1,'C5'),(7,1,'D5'),(8,1,'E5'),(9,1,'F5'),(10,1,'G5'),(11,1,'A5'),(12,1,'B5'),(13,.9,'D6')]]
for b in list(range(17,25))+list(range(33,45)): [bow(b,s,l,p,.8 if full(b) else 1) for s,l,p in SL[(b-1)%4]]
for b,ev in((29,[(-2,14,'E5')]),(30,[(-2,14,'F5')]),(31,[(-2,14,'G5')]),(32,[(-2,8,'A5')]+[(6+k,1,p) for k,p in enumerate(('E5','F5','G5','A5','B5','C6','D6','E6'))])): [bow(b,s,l,p,.8) for s,l,p in ev]
# ── sung chops, cut to the beat, where the tune rests ──
CP=[(2,1.2,'G4','a'),(4,1.6,'B4','a'),(7,.8,'G4','e'),(8,.8,'B4','a'),(9.0,2.4,'D5','a')],[(0,1.6,'C5','a'),(3,.8,'A4','e'),(4,1.4,'C5','a'),(6,2.4,'E5','a'),(12,1.4,'D5','o')]
for b in range(9,49):
    if mid8(b) and b<29 or (b-1)%4>1 or b in(9,10): continue
    for s,l,p,v in CP[(b-1)%4]:
        for o,g in((0,1),(-12,.35)): put('chop',at(b,s),voice(note(p)+o,l*st*.85,g,v,.006,.02),(.8 if grv(b) else 1))
# ── THE TUNE, theirs, on the studio pluck; the high line, theirs, on glass ──
T4={3:[(8,'C4',4),(12,'D4',2),(14,'E4',5)],4:[(4,'F4',2),(6,'E4',5),(12,'F4',2),(14,'E4',3)],7:[(8,'C4',4),(12,'D4',2),(14,'F4',3)],8:[(2,'E4',2),(4,'G4',6),(10,'F4',2),(12,'E4',2),(14,'D4',3)]}
def pl(b,s,p,l,v=1.0,br=1.0):
    m=note(p); a=at(b,s)+int(rg.uniform(0,.004)*SR); put('tune',a,lead(m,l*st,v,br),1); put('tune',a,lead(m+12,l*st,v*.5,br*1.1,'up'),1)
    if big(b): put('tune',a,lead(m+24,l*st,v*.16,br,'up'),1); put('tune2',a,lead(third(m),l*st,v*.6,.9,'dn'),1)
MA=[0,2,4,5,7,9,11]
def third(m):
    k=m; c=0
    while c<2: k+=1; c+=k%12 in MA
    return k
for b in range(1,49):
    k=(b-1)%8+1; br=.55 if flt(b) else .85 if grv(b) else 1.05
    if mid8(b):          # the middle: their tune's own three steps, answered higher
        for s,p,l in {25:[(0,'C4',3),(3,'D4',3),(6,'E4',8)],26:[(4,'F4',2),(6,'E4',4),(10,'D4',5)],27:[(0,'E4',3),(3,'G4',3),(6,'B4',8)],28:[(4,'C5',2),(6,'B4',4),(10,'G4',5)],29:[(0,'C5',3),(3,'D5',3),(6,'E5',8)],30:[(4,'F5',2),(6,'E5',4),(10,'D5',5)],31:[(0,'E5',3),(3,'D5',3),(6,'B4',8)],32:[(0,'C5',4),(4,'D5',4),(8,'E5',5)]}[b]: pl(b,s,p,l,.95,.7+.05*(b-25))
    elif k in T4: [pl(b,s,p,l,1,br) for s,p,l in T4[k]]
SQ={1:[(0,14,'E5')],2:[(0,6,'F5'),(6,4,'C5'),(10,4,'G4')],3:[(0,14,'E5')],4:[(0,6,'F5'),(6,4,'C5'),(10,5,'D5')],5:[(0,14,'D5')],6:[(0,6,'F5'),(6,4,'C5'),(10,4,'A4')],7:[(0,14,'E5')],8:[(0,6,'F5'),(6,4,'C5'),(10,5,'A4')]}
for b in range(1,49):
    if mid8(b): continue
    for s,l,p in SQ[(b-1)%8+1]:
        n=int((l*st+.5)*SR); t=np.arange(n)/SR; f=float(hz(note(p)))*(1+.004*np.sin(2*np.pi*5*t)*np.clip(t/.4,0,1)); ph=2*np.pi*np.cumsum(f)/SR; x=np.sin(ph)+.30*np.sin(3*ph)+.12*np.sin(5*ph); put('glass',at(b,s),x*adsr(n,.02,.6,.6,.14,l*st),1); put('glass',at(b,s),bell(note(p)+12,.22,.7),1,.25)
# ── into each part ──
for b,sec,v in((9,1.8,.3),(17,1.8,.35),(33,3.6,.5)): r=riser(sec); put('fx',i(b)-r.shape[1],r,v*.3)
c=crash(1.6)[:,::-1]
for b,v in((9,.4),(17,.45),(25,.3),(33,.6)): put('fx',i(b)-c.shape[1],c*np.linspace(0,1,c.shape[1])**2,v*.6)
for b,v in((5,.12),(9,.3),(17,.4),(25,.3),(33,.55),(41,.35)): put('fx',i(b),crash(2.6),v)
# ── the mix ──
B=S.B; H=reverb_ir(2.0,300,8500,.024); Rm=reverb_ir(.5,300,9000,.008); kd=S.duck(.15,.03); W=[(17,24),(33,44)]; P={}
P['kick']=fit(shelf(peak(bw(B['kick'],32),90,2,.9),3500,2.5),-17.0,S,W); x=B['clap']; P['clap']=fit(bw(x,180)+conv(x,Rm)*.28+conv(x,H)*.07,-20,S,W); P['hat']=fit(bw(B['hat'],4000),-25,S,W); x=B['conga']; P['conga']=fit(x+conv(x,Rm)*.3,-27,S,W)
x=bw(B['bass'],34); P['bass']=fit(np.tanh(comp(x*db(-12-lufs(x[:,i(17):i(25)])),-16,3,6,90)*1.2),-18.2,S,W)*(1-.55*kd)
# the record: summed, then its filter
def rec(k,lv,duck,room,pre=170,ws=W,dly=0): x=bw(B[k],pre); x=x+conv(x,H)*room+(pingpong(x,st*3,.35,4)*dly if dly else 0); return fit(x,lv,S,ws)*(1-duck*kd)
P['keys']=rec('keys',-22,.45,.14); P['stab']=rec('stab',-22.5,.6,.10,190,dly=.12); P['gtr']=rec('gtr',-27,.3,.08,500); P['brass']=rec('brass',-25,.35,.2,250,dly=.2); P['pad']=rec('pad',-19.8,.74,.25,200); P['pad2']=rec('pad2',-22.5,.74,.4,450); P['str']=rec('str',-23.5,.45,.4,350,dly=.15)
fcut=S.curve([(1,420),(4,700),(5,800),(8.6,2600),(9,9000),(16,9000),(17,17000),(24.5,17000),(25,1300),(28,2200),(32,9000),(33,18000),(44.6,18000),(46,3200),(48.9,430),(49.2,420),(60,420)],25); res=.95
for k in('keys','stab','gtr','brass','pad','str'): P[k]=filt(P[k],fcut,res)*(1+.0*kd)
pm=np.interp(np.arange(S.N)/SR/S.bar+1,[1,8,9,25,33,45,48],[1.35,1.2,1,1.3,1,1.1,1.35]); P['pad']=P['pad']*pm; P['pad2']=P['pad2']*np.interp(np.arange(S.N)/SR/S.bar+1,[1,8,9,16,17,24,25,32,33,44,48],[.75,.9,.75,.85,1,1,1.3,1.3,1,1,.75])
x=bw(B['choir'],260); P['choir']=fit(wide(x,12)+conv(x,H)*.7,-26,S,[(25,44)])*(1-.6*kd); x=bw(B['chop'],260); x=np.tanh(x*db(-14-lufs(x))*1.2); P['chop']=fit(chorus(x,12,2,.6,.4)+pingpong(x,st*3,.4,5)*.4+conv(x,H)*.26,-25,S,W)*(1-.2*kd)
P['tune']=fit(chain(B['tune']),-18.8,S,W)*(1-.15*kd); P['tune2']=fit(chain(B['tune2']),-26,S,[(33,44)])*(1-.2*kd); x=bw(B['glass'],300); P['glass']=fit(chorus(x,10,2.4,.4,.5)+pingpong(x,st*3,.4,5)*.35+conv(x,H)*.4,-26,S,W)*(1-.35*kd)
f=B['fx']; P['fx']=f*db(-10)+conv(f,H)*db(-20)
mid=1-np.clip(smooth(np.sqrt((P['tune']**2).mean(0)),co(6),co(180))/.10,0,1)*.32
for k in('stab','keys','pad','pad2','str','brass'): b_=bw(P[k],500,4200,1); P[k]=P[k]-b_*(1-mid)
if __name__=='__main__':
    y=finish(S,P,OUT,-14)
    for k,v in P.items(): print('%s %.1f'%(k,lufs(v[:,i(33):i(45)])),end=' ')
