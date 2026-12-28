# The light version of the first track, for walking about, the shop and the lobby (the owner, 2026-12-28: "It's too loud for just a troweling around song ... those loud chords so maybe make a lighter version for just like browsing in the shop and in the hallway and then like the main main lobby")
#   python light.py <bpm> <out.wav>      the same tune and chords on soft keys and bells, a round bass, a brushed beat; no big chords, no heavy kick; 40 bars, goes round
import sys; BPM_=sys.argv[1]; OUT_=sys.argv[2]
src=open('song.py').read().split("KT=[]; Kk=")[0].replace("BARS=48","BARS=40"); exec(src)
OUT=OUT_; kit=np.random.default_rng(7)
B={k:np.zeros((2,N)) for k in('keys','bell','bass','perc','air','tune')}
CHL=[('E1',['E3','B3','F#4','G#4']),('A1',['E3','A3','C#4','G#4']),('C#2',['G#3','C#4','E4','B4']),('A1',['A3','C#4','E4','B4'])]
sw=.10                                      # a little swing on the off sixteenths
def T(b,s): return (b*16+s+(sw if s%2==1 else 0))*st
def key1(m,l,v):                            # a soft electric piano: a sine with a bell on its strike that fades at once
    n=int((l*st+.9)*SR); t=np.arange(n)/SR; f=float(hz(m)); i=1.15*v*np.exp(-t/.16)+.12; x=np.sin(2*np.pi*f*t+i*np.sin(2*np.pi*f*t))+.10*v*np.sin(2*np.pi*f*14*t)*np.exp(-t/.035); e=np.minimum(1,t/.004)*np.exp(-t/(1.5 if m<60 else 1.05)); r=int(.35*SR); k=int(l*st*SR); g=np.ones(n); g[k:]=np.maximum(0,1-(np.arange(n-k)/r))**2; w=.10*np.sin(2*np.pi*4.6*t)
    x=x*e*g*v; return np.stack([x*(1+w),x*(1-w)])
def keys(b0,b1,g,style):
    for b in range(b0,b1):
        r,ch=CHL[b%4]
        if style=='roll':                   # rolled in at the bar, and one answer
            for i,p in enumerate(ch): add('keys',T(b,0)+i*.028,pan(key1(note(p),13,.62)[0],(-.35,-.1,.15,.35)[i]),g)
            add('keys',T(b,11),key1(note(ch[2])+12,4,.30),g); add('keys',T(b,14),key1(note(ch[3]),2,.28),g)
        else:                               # a light push and pull
            for s,l,v in((0,5,.60),(6,3,.42),(10,5,.50)):
                for i,p in enumerate(ch[0 if s==0 else 1:]): add('keys',T(b,s)+i*.009+kit.uniform(0,.006),pan(key1(note(p),l,v*kit.uniform(.9,1.05))[0],(-.35,-.1,.15,.35)[i]),g)
def bells(b0,b1,g,br=.45,gap=False):
    for b in range(b0,b1):
        for i,p in enumerate(PL[b%2]):
            if p and not(gap and i%4==3): add('bell',T(b,i*2),pan(pluck1(note(p),(1 if i%4==0 else .66)*kit.uniform(.88,1.05),br),-.5 if i%2 else .5),g)
def tune(b0,g,seq,up=0,soft=True):          # the tune itself, breathed rather than shouted
    f,a,t=line(seq,b0,1,up,.05); a=smooth(a,co(30),co(160)); n=f.size; ph=2*np.pi*np.cumsum(f)/SR; x=np.sin(ph)+.22*np.sin(2*ph)+.07*np.sin(3*ph); br=bw(kit.standard_normal(n),1800,5200)*.05; add('tune',t,(np.tanh(x*.8)+br)*a*(.8+.2*a),g)
def tunebell(b0,g,seq):
    for s,l,p,fr in seq:
        n=int(1.4*SR); t=np.arange(n)/SR; f=float(hz(note(p))); x=np.sin(2*np.pi*f*t)*np.exp(-t/.5)+.30*np.sin(2*np.pi*f*3.01*t)*np.exp(-t/.13)+.10*np.sin(2*np.pi*f*5.4*t)*np.exp(-t/.04); add('tune',b0*BAR+(s+(sw if s%2 else 0))*st,pan(x*np.minimum(1,t/.002),.15),g)
def bassl(b0,b1,g):
    for b in range(b0,b1):
        r=note(CHL[b%4][0]); r=r+12 if r<30 else r
        for s,l,o,v in((0,5,0,1),(6,2,0,.55),(10,4,7 if b%2 else 0,.8),(15,1,12 if b%4==3 else 0,.4)):
            n=int((l*st+.12)*SR); t=np.arange(n)/SR; f=float(hz(r+o)); x=np.sin(2*np.pi*f*t+.5*np.exp(-t/.09)*np.sin(2*np.pi*f*t))+.34*np.sin(4*np.pi*f*t)+.15*np.sin(6*np.pi*f*t); add('bass',T(b,s),np.tanh(x*.9)*adsr(n,.008,.3,.65,.07,l*st)*v,g)
def beat(b0,b1,g,full=True):
    for b in range(b0,b1):
        for s in((0,7,10) if b%2 else (0,10)):
            n=int(.22*SR); t=np.arange(n)/SR; add('perc',T(b,s),np.sin(2*np.pi*np.cumsum(46+46*np.exp(-t/.022))/SR)*np.exp(-t/.075)*(1 if s==0 else .7),g)
        if full:
            for s in(4,12): n=int(.16*SR); t=np.arange(n)/SR; add('perc',T(b,s),pan(bw(kit.standard_normal(n),900,5200)*np.exp(-t/.040)*.55+np.sin(2*np.pi*410*t)*np.exp(-t/.018)*.35,-.1),g-3)
        for s in range(0,16):
            v=(.9 if s%4==2 else .5 if s%2==0 else .30)*kit.uniform(.8,1.1); n=int(.09*SR); t=np.arange(n)/SR; add('perc',T(b,s),pan(bw(kit.standard_normal(n),6500,13500)*np.minimum(1,t/.006)*np.exp(-t/(.030 if s%4==2 else .016))*v*.5,.35),g-6)
def air(b0,b1,g):
    for b in range(b0,b1):
        n=int((BAR+1.4)*SR); x=np.zeros((2,n))
        for p in CHL[b%4][1][1:]: x+=supersaw(np.full(n,float(hz(note(p)))),.10,5,1.0)
        add('air',b*BAR-.0,bw(filt(x,np.full(n,620.0),.6),200)*adsr(n,.7,1,1,.9,BAR)*.3,g)
# ── the form: eight bars alone, sixteen with the beat, eight of the second tune on bells, eight to settle and go round ──
air(0,40,-17)
keys(0,8,-12,'roll'); bells(0,8,-19,.35,True); tune(4,-17,A_)
keys(8,24,-13,'push'); bassl(8,32,-10.5); beat(8,24,-9.5); bells(8,16,-21,.3,True); bells(16,24,-18.5,.45); tune(12,-15.5,A_); tune(20,-15.5,A_); tunebell(20,-24,A_)
keys(24,32,-12.5,'push'); beat(24,32,-10.5,False); tunebell(24,-18,B_); tunebell(28,-18,A_); bells(28,32,-22,.3)
keys(32,40,-12,'roll'); bells(32,40,-19,.35,True); tune(36,-17.5,A_)
for b in(34,35,38,39): beat(b,b+1,-17,False)
hall=reverb_ir(3.0,250,5200,.025); room=reverb_ir(.9,300,6000,.01); d3=st*3; R=conv
ke=B['keys']+R(B['keys'],hall)*.20; be=B['bell']; be=be+delay(be[::-1],d3,.42,6)*.6+R(be,hall)*.35; tu=B['tune']; tu=tu+delay(tu,d3,.36,5)*.42+R(tu,hall)*.42; pe=B['perc']+R(bw(B['perc'],300),room)*.16; ai=B['air']+R(B['air'],hall)*.4
mix=ke+be*db(3.5)+tu*db(-3)+pe*db(2.5)+ai+bw(B['bass'],38)*db(-1); mix=peak(mix,300,-1.5,1.0); mix=peak(mix,2200,3,.8); mix=shelf(mix,6000,3); L=int(round(40*BAR*SR)); out=mix[:,:L].copy(); q=mix[:,L:]; out[:,:q.shape[1]]+=q     # what rings past the end goes round
x3=np.concatenate([out[:,-SR*2:],out,out[:,:SR*2]],1); y=master(x3,-17.5,.7)[:,SR*2:-SR*2]; sf.write(OUT,y.T,SR,subtype='PCM_16'); print(OUT,round(L/SR,2),'s',round(lufs(y),1),'LUFS, peak',round(float(np.abs(y).max()),2))
if len(sys.argv)>3:
    for k,x in dict(keys=ke,bell=be,tune=tu,perc=pe,air=ai,bass=B['bass']).items(): i,j=int(12*BAR*SR),int(16*BAR*SR); print('%6s %.1f'%(k,20*np.log10(np.sqrt((x[:,i:j]**2).mean())+1e-9)))
