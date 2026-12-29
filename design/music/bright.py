# A SONG IN C, FILLED OUT (the owner, 2026-12-29, with a recording: "Ignore the title, make this one what ever just add elements as u see fit"). No place in the game yet.
#   python bright.py rec.wav out.wav        88 a minute, 48 bars, 130.9 s, goes round      (rec.wav: from its first sound, 16 bars)
# THE OWNER'S: the whole recording, three times through: C G Dm F twice (its bars 1-8), C G Em F twice (9-16), its drums at half the speed of the ticks above them.
# THE AGENT'S: the plan (1-16 as it came, the piano finding its tune; 17-32 whole; 33-40 it goes under water and the piano plays alone; 41-48 home), the two tunes, everything round them. Straight, not swung.
import sys
from plucks import *
IN,OUT=sys.argv[1:3]; S=Song(88,48,0,tail=6); st=S.st; i=S.i; put=S.put; rg=np.random.default_rng(88); ALL=[(17,32),(41,48)]
Q={'C':(36,[0,4,7],2),'G':(31,[7,11,2],9),'Dm':(38,[2,5,9],4),'F':(29,[5,9,0],7),'Em':(28,[4,7,11],2)}; PLAN='C G Dm F C G Dm F C G Em F C G Em F'.split(); ch=lambda b:PLAN[(b-1)%16]
def tones(c,lo,hi,x=0): p=Q[c][1]+([Q[c][2]] if x else []); return [k for k in range(lo,hi+1) if k%12 in p]
def ev(L): return [(k+1,)+(float(a),float(l),n) for k,t in enumerate(L) for a,n,l in (e.split() for e in t.split(','))]
TA=ev(['0 E5 6,6 G5 2,8 C6 6,14 B5 2','0 D6 6,6 B5 2,8 G5 4,12 A5 2,14 B5 2','0 A5 6,6 F5 2,8 D5 4,12 E5 2,14 F5 2','0 A5 4,4 C6 4,8 G5 4,12 F5 2,14 D5 2','0 E5 6,6 G5 2,8 E6 6,14 C6 2','0 B5 6,6 D6 2,8 G6 4,12 F6 2,14 D6 2','0 F6 4,4 E6 2,6 C6 2,8 A5 4,12 C6 2,14 D6 2','0 C6 6,6 A5 2,8 G5 4,12 A5 2,14 B5 2'])
TB=ev(['0 C6 3,3 D6 3,6 E6 2,8 G6 6,14 E6 2','0 D6 6,6 B5 2,8 G5 4,12 B5 2,14 D6 2','0 E6 3,3 D6 3,6 B5 2,8 G5 6,14 A5 2','0 C6 6,6 A5 2,8 F5 2,10 A5 2,12 C6 2,14 D6 2','0 E6 3,3 F6 3,6 G6 2,8 C7 6,14 B6 2','0 G6 6,6 D6 2,8 B5 4,12 D6 2,14 F6 2','0 E6 6,6 G6 2,8 B6 4,12 G6 2,14 E6 2','0 F6 4,4 C6 4,8 A5 4,12 C6 2,14 B5 2'])
def sing(b0,E,f,oct=0,keep=None):
    for b,s,l,p in E:
        if keep and b not in keep: continue
        f(i(b0+b-1,s)+int(rg.uniform(0,.005)*SR),note(p)+12*oct,l*st,1 if s in(0,8) else .84)
def pno(v,o8=0,bus='piano'):
    def f(j,m,l,g):
        put(bus,j,piano(m,l,.66*g*v,.85,.4))
        if o8: put(bus,j,piano(m-12,l,.45*g*v*o8,.7,.4))
    return f
# ── the piano's left hand and its water ──
def left(b,v,step=2):
    c=ch(b); r=Q[c][0]+12; h=[r]+tones(c,r+6,r+26); pat=(0,2,3,4,5,4,3,2) if step==2 else (0,2,1,3,2,4,3,5,4,3,5,4,3,2,3,1)
    for k,q in enumerate(pat): put('left',i(b,k*step),piano(h[min(q,len(h)-1)],step*st*1.6,v*(.62 if k==0 else .42)*rg.uniform(.92,1.05),.6,.5))
for b in range(1,49): left(b,.8 if b<=8 else 1,1 if b in range(25,33) or b>40 else 2)
sing(1,TA,pno(1.0),0,(1,2,4,5,6,8)); sing(9,TB,pno(1.0),-1); sing(17,TA,pno(1,.7)); sing(25,TB,pno(1,.8)); sing(41,TB,pno(1.05,1))
# the solo: sweeps of the chord, thirty-seconds, a tune on top of them (bars 33-40)
for b in range(33,41):
    c=ch(b-32); h=tones(c,60,98,1); top=[e for e in TA if e[0]==b-32]; up=(b%2==1); n=len(h); k0=0 if up else n-1; d=1 if up else -1; k=k0
    for z in range(32):
        sw=z/2; m=h[k]; put('solo',i(b,sw)+int(rg.uniform(0,.004)*SR),piano(m,st*.9,(.30+.10*(z%8==0)+.10*z/32*(b%2))*(.8+.04*(b-33)),.85,.22),1,-.25+.5*(m-60)/38)
        k+=d
        if k>=n-1 or k<=0 or (z%8==7 and rg.random()<.45): d=-d; k=min(max(k,1),n-2)
    for _,s,l,p in top: put('solo',i(b,s),piano(note(p)+12,l*st,.85*(1 if s in(0,8) else .8),1,.5)); put('solo',i(b,s),piano(note(p),l*st,.5,.8,.4))
# ── bass, strings, choir ──
for b in range(17,49):
    if 33<=b<=38: put('sub',i(b),np.sin(2*np.pi*float(hz(Q[ch(b)][0]+(12 if Q[ch(b)][0]<32 else 0)))*np.arange(int(15*st*SR))/SR)*adsr(int(15*st*SR),.05,.5,.8,.4,14*st)*.42); continue
    r=Q[ch(b)][0]
    for s,l,o,v in((0,5,0,1),(6,1.6,12,.6),(8,2.6,0,.9),(11,1.5,7,.7),(13,1,0,.6),(14,1.7,12,.6)): n=int((l*st+.06)*SR); t=np.arange(n)/SR; f=np.full(n,float(hz(r+o)))*(1+.02*np.exp(-t/.02)); x=np.sin(2*np.pi*np.cumsum(f)/SR)+filt(saw(f,.3),220+900*np.exp(-t/.12),.9)*.45; put('sub',i(b,s),np.tanh(x*1.2)*adsr(n,.004,.4,.8,.05,l*st)*v)
def strings(b,ms,g):
    n=int((16*st+.7)*SR); t=np.arange(n)/SR; e=adsr(n,.25,1,1,.45,16*st)
    for k,m in enumerate(ms): f=np.full(n,float(hz(m)))*2**(.10*np.clip((t-.4)/.5,0,1)*np.sin(2*np.pi*5.3*t+k)/12); put('str',i(b),supersaw(f,.11,6,.9)*e,g*(1 if k<len(ms)-1 else 1.15))
for b in range(9,49):
    c=ch(b); g=.6+.05*(b-9) if b<=16 else .7 if 33<=b<=38 else 1; h=tones(c,55,72); strings(b,[Q[c][0]+12]+h[:3]+([h[-1]+12] if b>16 and not 33<=b<=38 else []),g)
def bow(j,m,l,g): n=int((l+.25)*SR); t=np.arange(n)/SR; f=np.full(n,float(hz(m)))*2**(.13*np.clip((t-.2)/.3,0,1)*np.sin(2*np.pi*5.5*t)/12); put('high',j,filt(supersaw(f,.09,5,.6),1200+2200*np.minimum(1,t/.15),.8)*adsr(n,.05,.4,.85,.16,l),g)
sing(25,TB,bow); sing(41,TB,bow)
for b in list(range(25,33))+list(range(39,49)): [put('choir',i(b),voice(m,15.4*st,.4,'uo'[b%2],.3,.3),1) for m in tones(ch(b),60,76)[:4]]
# ── drums over theirs: weight under the kick and snare, a rolling whisper between, ticks very high up at twice the speed ──
KK=kick(.2,46,.6,1.8); SN=snare(1.1)
def tick(v,dec): n=int(.09*SR); t=np.arange(n)/SR; m=sum(np.sin(2*np.pi*f*t+k) for k,f in enumerate((8100,9400,10900,12300,14100)))/5; y=bw(m*.5+rg.standard_normal(n)*.55,9000,None,2)*np.minimum(1,t/.0006)*np.exp(-t/dec); y[-100:]*=np.linspace(1,0,100); return y*v
for b in range(5,49):
    full=17<=b<=32 or b>=41
    for z in range(32 if full else 16):
        s=z/2 if full else z; k=z%4; put('tick',i(b,s) if not full else i(b,int(s))+int((s%1)*st*SR),tick((1,.24,.55,.30)[k]*(1 if full else .55 if b<33 else .7)*rg.uniform(.85,1.08),(.024,.010,.016,.011)[k]),1,.5*np.sin(2*np.pi*(b*32+z)/44))
    if full:
        for s in(0,6,8): put('kick',i(b,s),KK,1 if s!=6 else .7); S.K.append((i(b,s),1))
        for s in(4,12): put('snare',i(b,s),SN,1)
        for s,v in((2.5,.12),(5.5,.16),(7,.2),(9.5,.12),(10.5,.18),(13.5,.16),(15,.22)): put('ghost',i(b,int(s))+int((s%1)*st*SR),rim(v),1,.2)
        for z in range(16): put('ghost',i(b,z),shake((.10,.05,.16,.06)[z%4]),1,-.35)
for b in(24,32,40,48): [put('ghost',i(b,12)+int(z*.5*st*SR),snap(.10+.05*z),1,-.4+.1*z) for z in range(8)]
for b,l in((17,2),(25,1),(41,2),(33,1)): z=riser(l*S.bar); put('air',i(b)-z.shape[1],z,.8 if b!=33 else .3); put('air',i(b),crash(2.8),1.1); put('boom',i(b),boom(2.6),1)
# ── the mix ──
B=S.B; kd=S.duck(.12); H=reverb_ir(2.6,240,8000,.02); HL=reverb_ir(5,350,7000,.04); M={}
rec=sf.read(IN,always_2d=True)[0].T; L=S.L//3; X=np.zeros((2,S.N))
for k in range(3): a=round(k*S.L/3); y=rec[:,:min(rec.shape[1],L)].copy(); y[:,-200:]*=np.linspace(1,0,200); X[:,a:a+y.shape[1]]+=y
fc=S.curve([(1,16000),(32.8,16000),(33,650),(38,800),(40.6,5000),(41,16000),(50,16000)],40); wet=np.stack([filt(c,fc,.8) for c in X]); sel=S.curve([(1,0),(32.9,0),(33,1),(40.9,1),(41,0),(50,0)],15); X=X*(1-sel)+wet*sel*.6; M['rec']=fit(shelf(bw(X,38),7000,1.0),-18.5,S,[(1,32)])*S.curve([(1,1.12),(16.5,1.12),(17,1),(50,1)])*(1-.10*kd)
y=B['piano']; M['piano']=fit(grand(y,st,H,.24,.42),-21.3,S,ALL); M['left']=fit(grand(B['left'],st,H,.10,.35),-26.5,S,ALL)*(1-.25*kd); M['solo']=fit(grand(B['solo'],st,H,.26,.5),-20.0,S,[(33,40)])
M['sub']=fit(bw(B['sub'],30),-22.5,S,ALL)*(1-.5*kd)
y=B['str']; y=bw(y,170,5500); M['str']=fit(chorus(y,11,4,.21,.5)+conv(y,HL)*.5,-25,S,ALL)*(1-.35*kd); y=B['high']; M['high']=fit(y+conv(y,H)*.6+pingpong(y,st*3,.35,5)*.2,-25.5,S,[(25,32)])
y=bw(B['choir'],240,4500); M['choir']=fit(y*.5+conv(y,HL)*.9,-28.5,S,[(25,32)])*(1-.3*kd)
M['kick']=fit(B['kick'],-24.5,S,ALL); y=B['snare']; M['snare']=fit(y+conv(bw(y,400),H)*.25,-26.5,S,ALL); y=B['ghost']; M['ghost']=fit(y+conv(bw(y,500),H)*.2,-34,S,ALL); y=bw(B['tick'],8000); M['tick']=fit(y+conv(y,H)*.06,-31.5,S,ALL)
M['air']=fit(B['air'],-31,S,ALL); M['boom']=B['boom']*.10
if __name__=='__main__': finish(S,M,OUT,-15,.86)
