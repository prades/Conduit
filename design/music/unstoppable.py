# "UNSTOPPABLE", the boss that seems unbeatable (the owner, 2027-01-01, with the recording: "a big boss fight a boss fight that seems unbeatable"; "a lot more contemporary have flow [...] a little bit more elements").
#   python unstoppable.py rec.wav out.wav        88 a minute, 48 bars, 130.9 s, goes round
# THE OWNER'S: all eight bars of the recording, round and round: the great low G that falls every two beats, C minor sliding into F augmented (F A C#), the hats. It stops twice only: for the hope (25-32) and for the held breath (33).
# THE AGENT'S: why it feels unbeatable: the G never moves, whatever is played over it; the second chord never resolves, so the tune over it climbs in whole steps and finds no home; a tone that rises for ever and never arrives (each octave fades in under the last);
# and when a hopeful part does break through, the G comes back. From 17 the drums run at twice the pace, 176, under the same slow blows.
from versus import *
IN,OUT=sys.argv[1:3]; S=Song(88,48,0); put,i,st,BAR=S.put,S.i,S.st,S.bar; rec=sf.read(IN,always_2d=True)[0].T; OFF=.020; LO,MD,HI=split(rec,170,6500)
A_,B_,C_,D_,E_,F_=range(6); sec=lambda b:(b-1)//8       # 1 it comes; 9 it stands up; 17 it runs; 25 hope; 33 the breath; 41 all of it
for b in range(1,49):
    q=sec(b); k=(b-1)%8; a=1+k
    if q!=D_ and b!=33: put('mid',i(b),bars(MD,BAR,a,1,OFF,.05)); put('hats',i(b),bars(HI,BAR,a,1,OFF))
    if q!=D_ and b!=33: put('boom',i(b),bars(LO,BAR,a,1,OFF)); [S.K.append((i(b,s),1)) for s in(0,8)]
CH={'Cm':(31,(0,3,7),2),'F+':(31,(5,9,1),11),'Ab':(32,(8,0,3),10),'Bb':(34,(10,2,5),0),'Eb':(31,(3,7,10),5),'Cm_':(36,(0,3,7),2),'Fm':(29,(5,8,0),7),'G':(31,(7,11,2),5)}
HOPE='Ab Bb Eb Cm_ Ab Fm G G'.split(); ch=lambda b: HOPE[(b-1)%8] if sec(b)==D_ else ('Cm','Cm','F+','F+')[(b-1)%4]
def tones(c,lo,hi,x=False): p=CH[c][1]+((CH[c][2],) if x else ()); return [k for k in range(lo,hi+1) if k%12 in p]
T1='0 6 G4,6 2 C5,8 6 D#5,14 2 D5,16 6 C5,22 2 D5,24 8 G5,32 6 A5,38 2 G5,40 8 C#5,48 6 F5,54 2 G5,56 4 A5,60 4 B5,64 6 C6,70 2 B5,72 6 G5,78 2 D#5,80 4 D5,84 4 D#5,88 8 G5,96 6 A5,102 2 C#6,104 4 B5,108 4 A5,112 4 C#6,116 4 B5,120 4 C#6,124 3 D#6'
T2='0 6 C6,6 2 A#5,8 8 G#5,16 6 D6,22 2 C6,24 8 A#5,32 6 D#6,38 2 D6,40 4 A#5,44 4 G5,48 12 C6,60 4 D6,64 6 D#6,70 2 F6,72 8 G6,80 6 F6,86 2 D#6,88 8 C6,96 12 D6,108 4 B5,112 8 D6,120 7 G5'
def P(bus,b,s,m,l,v,br=1.0,ring=.24): put(bus,i(b,s)+int(rg.uniform(0,.004)*SR),piano(m,l*st,v*rg.uniform(.95,1.04),min(1.15,br),ring))
def brass(b0,E,g,oc=0,bus='brass'):
    for s,l,p in ev(E):
        n=int((l*st+.4)*SR); t=np.arange(n)/SR; f=np.full(n,float(hz(note(p)+12*oc)))*(1-.02*np.exp(-t/.03)); e=adsr(n,.045,.25,.72,.10,l*st)
        for d,v in((0,1),(-12,.8),(-24,.35)): x=supersaw(f*2**(d/12),.10,5,.7); put(bus,i(b0,s),np.tanh(filt(x,300+f[0]*1.2+3400*e**2,.9)*1.5)*e,v*g)
E2=lambda Q,a,z: ','.join(f"{float(s)-a} {l} {p}" for s,l,p in ev(Q) if a<=s<z)
brass(9,T1,1); bowed(S,'str',13,ev(E2(T1,64,128)),.8); bowed(S,'str',17,ev(T1),1.1); bowed(S,'str',25,ev(T2),1.1); brass(29,E2(T2,64,128),.7,-1); brass(41,T1,1.1); bowed(S,'str',41,ev(T1),1.0,1); bowed(S,'str',37,ev('0 16 G4,16 16 C5,32 16 C#5,48 15 D#5'),.9)
for s,l,p in ev(T1): P('tune',41,s,note(p)+12,l,1,1.1); P('tune',41,s,note(p),l,.8,1.05)
for s,l,p in ev(T2): P('tune',25,s,note(p),l,1,1.0,.4); P('tune',25,s,note(p)-12,l,.6,.9,.4)
for b in range(1,49):
    q=sec(b); k=(b-1)%8; c=ch(b)
    if q==A_ and b>2:          # a few notes far off, each a little nearer
        [P('tune',b,s,m,3,.34+.05*k,.6+.05*k,.7) for s,m in zip((0,3,6,11),[tones(c,67,84)[j] for j in(0,2,1,3)])]
    if q in(C_,F_):            # the race: half sixteenths, turning over the chord, leaning 3 3 2
        T=tones(c,60,84,True); W_=(0,2,4,5,4,2,3,5,6,5,3,2,4,3,1,2)
        for h in range(32): p=T[(W_[h%16]+(h//16)*2+(b%2))%len(T)]; a=h%8 in(0,3,6); (P('race',b,h/2,p,.62,(.95 if a else .62),1.0,.06)); q==F_ and put('harp',i(b,h/2),harpsi(p+12,.5*st,.9 if a else .5),1,(-.5,.5)[h%2])
    if q==E_ and k>=4:
        T=tones(c,55,91,True); [P('race',b,h/2,T[min(len(T)-1,(h%16)*len(T)//16)],.7,.4+.05*k+.006*h,.9,.08) for h in range(32)]
    if q==D_: T=tones(c,48,74); [P('left',b,s,T[(0,2,4,6,7,6,4,2)[s//2]%len(T)],3.2,.75,.85,.3) for s in range(0,16,2)]
    # the organ, and a choir that chants on the blows
    if q in(B_,C_,F_): [put('organ',i(b),organ(p,15.6*st,.8 if q==B_ else 1)) for p in tones(c,48,67)]
    if q==D_ and k>=4: [put('organ',i(b),organ(p,15.6*st,.5)) for p in tones(c,48,62)]
    if q in(B_,C_,F_) or q==E_ and k>=4: [put('chant',i(b,s),voice(p,l*st,(1 if s in(0,8) else .7),'ao'[s in(6,14)],.015,.07)) for s,l in((0,2.4),(3,2.2),(6,1.6),(8,2.4),(11,2.2),(14,1.6)) for p in tones(c,55,70)[:4]]
    if q in(A_,D_,F_) and b>2 or q==E_: [put('choir',i(b),voice(p,15.4*st,.3+.07*k if q==A_ else .8,'ou'[q==E_ and k<4] if q in(A_,E_) else 'a',.15,.25)) for p in tones(c,60,76)[:4]]
    # low strings that saw
    if q in(B_,C_,F_) or q==E_ and k>=2 or q==A_ and k>=4:
        v={A_:.25*(k-3),E_:.15*(k-1)}.get(q,1)
        for h in range(16): a=1.0 if h%8 in(0,3,6) else .55; n2=int(.28*SR); u=np.arange(n2)/SR; y=sum(supersaw(np.full(n2,float(hz(p))),.12,5,1.0) for p in tones(c,43,60)[:3]); put('bows',i(b,h),(filt(y,700+3600*a*np.exp(-u/.06),.8)+.05*bw(rg.standard_normal((2,n2)),2500,8000))*np.minimum(1,u/.006)*np.exp(-u/.075),a*v)
    # the floor: a growl between the blows, a roar at the head of every fourth bar
    R=CH[c][0]; R=R if R>=29 else R+12
    if q==D_: [(put('sub',i(b,s),subb(R,l*st,v)),put('growl',i(b,s),reese(R+12,l*st,v*.7,150,520,1/(l*st)))) for s,l,v in((0,5.5,1),(6,1.7,.7),(8,5.5,.95),(14,1.7,.7))]
    elif q in(B_,C_,F_): [put('growl',i(b,s),reese(m,l*st,v,160,{B_:520,C_:800,F_:1000}[q],1/(l*st))) for s,l,m,v in((2,1.6,43,.8),(4,1.7,43,1),(6,1.7,43+(1 if c=='Cm' else 6),.9),(10,1.6,43,.8),(12,1.7,43,1),(14,1.7,(48 if c=='Cm' else 41),.9))]
    if b in(1,9,13,17,21,37,41,45): n=int(3.4*SR); t=np.arange(n)/SR; x=sum(supersaw(np.full(n,float(hz(m)))*(1-.01*np.exp(-t/.05)),.22,7,.9) for m in(31,43,50)); put('roar',i(b),np.tanh(filt(x,180+2600*np.exp(-t/.5),1.1)*1.9)*np.minimum(1,t/.02)*np.exp(-t/1.0),.5 if b==1 else 1)
# ── the drums ──
KK=kick(.20,46,1.0,2.6); K2=kick(.10,60,1.1,2.6); SN=snare(1.5); TM={m:tom(m,.42) for m in(33,36,40,45)}
def big(b,s,v): put('snare',i(b,s),crack(1),v); put('snare',i(b,s),SN,.8*v); put('snare',i(b,s),TM[45],.3*v)
for b in range(1,49):
    q=sec(b); k=(b-1)%8; f8=k==7
    if q==A_: [put('beat',i(b,s),TM[33],v*(.5+.06*k),0) for s,v in((6,.5),(14,.7))]; k>=4 and [put('tom',i(b,s),TM[m],.25*(k-3),p) for s,m,p in((11,40,-.4),(12,36,.3),(14,33,0))]
    if q in(B_,D_): big(b,4,.9); f8 or big(b,12,1); [put('kick',i(b,s),KK,v) for s,v in(((0,1),(7,.6),(8,.95),(10,.7)) if q==D_ else ((7,.6),(10,.8),(15,.5)))]; q==D_ and [S.K.append((i(b,s),.9)) for s in(0,8)]; [put('tom',i(b,s),TM[m],v,p) for s,m,v,p in((3,40,.5,-.4),(6,36,.6,.4),(11,40,.5,-.3),(14,33,.7,.2))]
    if q in(C_,F_):        # twice as fast: 176
        for o in(0,8):
            [put('kick',i(b,o+s),K2,v) for s,v in((0,1),(5,.9))+(((3,.55),) if o else ())]; [put('snare',i(b,o+s),crack(1),.95) or put('snare',i(b,o+s),SN,.35) for s in(2,6)] if not(f8 and o) else 0
            [put('snare',i(b,o+s),crack(v*rg.uniform(.85,1.1)),1,.1) for s,v in((3.5,.25),(4.5,.3),(7.5,.22))]; [put('ride',i(b,o+s),ride(.5 if s%2==0 else .3),1,.35) for s in range(8)]
        big(b,8,.35) if q==F_ else 0
    if f8 and q!=E_: [put('snare',i(b,s),crack(.35+.08*j),1,(-.2,.2)[j%2]) for j,s in enumerate((10,11,12,12.5,13,13.5,14,14.5,15))]; [put('tom',i(b,s),TM[m],.9,p) for s,m,p in((10,45,-.5),(12,40,0),(13,36,.3),(14,33,.5),(15,33,0))]
    if q==E_:
        [put('beat',i(b,s),TM[33],v,0) for s,v in((0,.9),(1.5,.55),(8,.9),(9.5,.55))] if k<4 else 0        # a heart
        if k>=4: N_=(4,8,16,32)[k-4]; [put('snare',i(b,h*16/N_),crack(.22+.09*(k-4)+.1*h/N_),1,(-.15,.15)[h%2]) for h in range(N_) if not(k==7 and h*16/N_>=14)]; [put('kick',i(b,s),K2,.6) for s in range(0,14 if k==7 else 16,4 if k<6 else 2)]
    w={A_:.35+.07*k,B_:.8,D_:.8,E_:.3+.08*k}.get(q,1)
    for h in range(32):
        if h%2 and q in(A_,B_,D_): continue
        put('high',i(b,h/2),tick((.5,.28,1,.34)[(h//(1 if q in(C_,F_,E_) else 2))%4]*w*rg.uniform(.85,1.08),rg.uniform(.97,1.04),(.012,.010,.026,.012)[h%4]),1,.5*np.sin(2*np.pi*(b*32+h)/44))
# ── the tone that rises for ever: one octave every eight bars, so the end meets the start ──
t=np.arange(S.N)/SR; ph=t/(8*BAR); x=np.zeros((2,S.N))
for o in range(9):
    p=(o+ph)%9; f=32.7*2**p; a=np.exp(-((p-4.3)/1.5)**2); y=np.cumsum(f)/SR; x+=np.stack([np.sin(2*np.pi*y)+.4*np.sin(2*np.pi*y*1.004+1),np.sin(2*np.pi*y+.8)+.4*np.sin(2*np.pi*y*.996+2)])*a
put('rise',0,x+bw(np.tanh(x*2),900)*.25)
for b,s_,v in((9,5,.6),(17,5,.8),(25,2.7,.4),(41,8,1)): rush(S,'fx',b,s_,v*.3); suck(S,'fx',b,v*.6)
for b,v in((1,.3),(9,.8),(13,.4),(17,.9),(21,.5),(25,.6),(29,.5),(41,1),(45,.7)): put('fx',i(b),crash(3),v); put('fx',i(b),boom(3),v*.5)
# ── the mix ──
B=S.B; kd=S.duck(.16,.03); H=reverb_ir(3.2,240,8000,.03); Hl=reverb_ir(6.5,300,7000,.05); Rm=reverb_ir(.5,250,9000,.006); W=[(9,32),(41,48)]; Z=[(9,24),(41,48)]; M={}; cv=S.curve
mu=np.ones(S.N); [mu.__setitem__(slice(i(b,14),i(b+1)-int(.010*SR)),.05) for b in(40,)]; mu=smooth(mu,co(4),co(4))
x=B['boom']; x=x*.9/np.abs(x).max(); x=x+bw(np.tanh(x*5),85,650)*.42; M['boom']=fit(x+conv(bw(x,90),H)*.25,-17.3,S,Z);      # (its edge, so a small speaker has something of it)
x=B['mid']; op=cv([(1,900),(5,2600),(8.8,9000),(33,1200),(37,2500),(41,9000),(48,9000),(49,900)],200); x=np.stack([filt(c,op,.7) for c in x]); M['mid']=fit(chorus(shelf(x,2500,3),10,3,.2,.35)+conv(x,H)*.3,-20.5,S,Z)*cv([(1,1.6),(8.5,1.3),(9,1),(33,1.5),(40.5,1.2),(41,1),(48.5,1),(49,1.6)],100); x=B['hats']; M['hats']=fit(x+conv(x,Rm)*.2,-29,S,Z)
M['kick']=fit(shelf(peak(bw(B['kick'],32),100,2,.9),3500,3),-19.5,S,W); x=B['snare']; M['snare']=fit(shelf(x,5000,2)+conv(x,Rm)*.25+conv(x,H)*.22,-19.5,S,W); x=B['tom']; M['tom']=fit(x+conv(x,H)*.35,-25.5,S,W); x=B['beat']; M['beat']=fit(x+conv(x,H)*.4,-22,S,[(34,36)]); M['ride']=fit(bw(B['ride'],3500),-29.5,S,Z); x=bw(B['high'],7500); M['high']=fit(x+conv(x,Rm)*.12,-27.5,S,W)
M['sub']=fit(bw(B['sub'],28,160),-18.5,S,[(25,32)])*(1-.5*kd); x=bw(B['growl'],75); M['growl']=fit(peak(x,800,3,.7)+conv(bw(x,500),Rm)*.12,-21,S,W)*(1-.6*kd); x=bw(B['roar'],45); M['roar']=fit(x+conv(x,H)*.4,-22.5,S,Z)*(1-.3*kd)
x=bw(B['brass'],130); M['brass']=fit(comp(x*db(-14-lufs(x)),-15,2,15,120)+conv(x*db(-14-lufs(x)),H)*.45,-17.5,S,[(9,16),(41,48)])*(1-.18*kd); x=bw(B['str'],260); M['str']=fit(x+conv(x,H)*.7,-19.5,S,[(17,32),(41,48)])*(1-.2*kd); x=bw(B['bows'],130); M['bows']=fit(x+conv(x,Rm)*.3+conv(x,H)*.22,-23.5,S,Z)*(1-.3*kd)
x=bw(B['organ'],150); M['organ']=fit(x+conv(x,Hl)*.5,-24.5,S,Z)*(1-.35*kd); x=bw(B['chant'],200); M['chant']=fit(wide(x,11)+conv(x,H)*.6,-22.5,S,Z)*(1-.15*kd); x=bw(B['choir'],240); M['choir']=fit(wide(x,13)+conv(x,Hl)*.9,-24,S,[(25,32),(41,48)])*(1-.3*kd)
M['tune']=fit(grand(B['tune'],st,H,.18,.42),-17.5,S,[(25,32),(41,48)]); M['race']=fit(grand(B['race'],st,H,.10,.28),-20.5,S,Z)*(1-.2*kd); M['left']=fit(grand(B['left'],st,H,.0,.25),-22.5,S,[(25,32)]); x=bw(B['harp'],400); M['harp']=fit(x+conv(x,H)*.3,-27,S,[(41,48)])
x=bw(B['rise'],90); M['rise']=fit(x+conv(x,Hl)*.4,-29,S,W)*cv([(1,1.5),(9,1),(24.5,1.1),(25,.0),(32,.0),(33,1.3),(40.5,2.6),(41,1),(48,1.1),(49,1.5)],250)*(1-.3*kd); f=B['fx']; M['fx']=f*db(-10)+conv(f,H)*db(-19)
lead=M['brass']+M['str']+M['tune']; clear(M,lead,('mid','organ','chant','choir','bows','growl','race','harp'),.34,.16)
M={k:v*(mu if k!='fx' else 1) for k,v in M.items()}
if __name__=='__main__': finish(S,M,OUT,-12.5)
