# THE MISSION SONG: what plays while you are on SUDS's mission in The Underground. The owner, 2026-12-29, with a recording, "Good bass": "Here's the song for when you get sent on a mission underground";
# "I definitely need you to use music theory and make that song a really good background track for a mission".
#   python mission.py <the recording as wav> out.wav        130 a minute, 64 bars, 118.2 s, goes round
# THE OWNER'S: the bass, its own sound cut from the recording (bars 43 to 46, where it is alone) and never changed in the A parts: six notes a bar, 3+3+2 sixteenths and again, A for three bars, then D and C; the drums' pattern (the kick on
# 1, the and-a-half and 3, the snare on 2 and 4, the hats between the beats); the strummed A minor over it that moves to a D and a C with a sixth.
# THE AGENT'S, by the book: the recording is in A minor, and its D chord has an F sharp: the DORIAN mode, minor but not sad, good for sneaking about. Under a bass that stays, the harmony moves by ONE voice, E F G F# E (Am9, F over A, Am7, D9, C):
# a held line that climbs and slips back, so it is never quite at rest. The tune lands on the bass's own accents and leaves room; its answer is its question turned over. The B part lets the bass go (F, G, E minor, A minor: hope), and its last
# two bars are E7, the one chord with a G sharp, whose pull brings A minor back. Then a break of only the owner's bass, as in the recording. Behind it all: water dripping in the chord's notes, pipes, wind; nothing loud, nothing that asks to be listened to.
import sys
from plucks import *
IN,OUT=sys.argv[1:3]; S=Song(130,64); st=S.st; i=S.i; put=S.put; rg=np.random.default_rng(130); ALL=[(1,64)]
# ── the form ──
def sec(b): return 'IN' if b<=8 else 'A1' if b<=16 else 'A2' if b<=24 else 'B1' if b<=32 else 'BRK' if b<=40 else 'A3' if b<=48 else 'B2' if b<=56 else 'A4'
Aa=[('A',(57,60,64,71)),('A',(57,60,65,69)),('A',(57,60,64,67)),('DC',((57,62,64,66),(55,60,64,71)))]
Bb=[('F',(57,60,64,65)),('G',(55,59,62,64)),('E',(55,59,62,64)),('A',(57,60,64,71)),('F',(57,60,64,69)),('G',(59,62,64,67)),('E',(57,59,62,64)),('E',(56,59,62,65))]
def ch(b,s=0): r,v=(Bb[(b-1)%8] if sec(b) in('B1','B2') else Aa[(b-1)%4]); return (('D','C')[s>=8],v[s>=8]) if r=='DC' else (r,v)
def tones(v,lo,hi): return sorted(p for p in range(lo,hi+1) if p%12 in{q%12 for q in v})
# ── the owner's bass, note by note ──
x=sf.read(IN,always_2d=True)[0].T.mean(0); ph=.0175; ON=(0,3,6,8,11,14); NOTE={}
for k,(b,r) in enumerate(((42,'A'),(43,'A'),(44,'A'),(45,'DC'))):
    for q,s in enumerate(ON):
        a=int((ph+(b*16+s)*st)*SR)-60; e=a+int(((ON+(16,))[q+1]-s)*st*SR)+40; y=x[a:e].copy(); y[:50]*=np.linspace(0,1,50); y[-260:]*=np.linspace(1,0,260); NOTE[(('D','C')[s>=8] if r=='DC' else 'A',k if r=='A' else 0,s)]=y
def bass(r,k,s):
    if (r,0,s) in NOTE: return NOTE[(r,k if r=='A' and (r,k,s) in NOTE else 0,s)]
    src,d={'F':('A',-4),'G':('A',-2),'E':('A',-5),'D':('A',5),'C':('A',3)}[r]; y=NOTE[(src,0,s)]; g=np.arange(0,len(y)-1,2**(d/12)); z=np.interp(g,np.arange(len(y)),y); m=min(len(z),int(((ON+(16,))[ON.index(s)+1]-s)*st*SR)); z=z[:m]; z[-260:]*=np.linspace(1,0,260); return z
for b in range(1,65):
    for s in ON: put('bass',i(b,s)-60,bass(ch(b,s)[0],(b-1)%4%3,s),1 if s in(0,8) else .93)
# ── drums: the owner's pattern, clean and light ──
KK=kick(.16,50,.8,1.5); 
def sn(v): n=int(.26*SR); t=np.arange(n)/SR; return np.tanh((np.sin(2*np.pi*np.cumsum(220+150*np.exp(-t/.006))/SR)*np.exp(-t/.05)*.8+bw(rg.standard_normal(n),1400,11000)*np.exp(-t/.075)*.65)*1.3)*v
def tick(v,dec): n=int(.09*SR); t=np.arange(n)/SR; m=sum(np.sin(2*np.pi*f*t+k) for k,f in enumerate((7900,9250,10700,12100,13900)))/5; y=bw(m*.5+rg.standard_normal(n)*.55,8800,None,2)*np.minimum(1,t/.0006)*np.exp(-t/dec); y[-100:]*=np.linspace(1,0,100); return y*v
for b in range(1,65):
    q=sec(b); p4=(b-1)%4; full=q not in('IN','BRK'); half=q=='IN' and b>4; last=(b%8==0)
    ks=((0,6,8) if not(p4==3) else (0,6,8,13)) if full else (0,8) if half else (0,) if q=='BRK' and b>36 else ()
    for s in ks: put('kick',i(b,s),KK,1 if s in(0,8) else .8); S.K.append((i(b,s),1 if full else .5))
    if full:
        for s in(4,12): put('snare',i(b,s),sn(.95)); put('snare',i(b,s),snap(.35),.6,.15)
        for s,v in((7,.16),(15,.22)): put('rim',i(b,s),rim(v),1,-.3)
        if p4==3: put('rim',i(b,10),rim(.3),1,.35)
    elif half or (q=='BRK' and b>36): [put('rim',i(b,s),rim(.5),1,.1) for s in(4,12)]
    if b>2 and not(q=='BRK' and b<=36):
        w=.6 if q=='IN' else .7 if q=='BRK' else 1
        for s in range(16): put('high',i(b,s),tick((.36,.22,1,.30)[s%4]*w*rg.uniform(.85,1.08),(.012,.010,.026,.012)[s%4]),1,.45*np.sin(2*np.pi*(b*16+s)/26))
        if b%4==2 and full: [put('high',i(b,13)+int(z*.5*st*SR),tick(.28+.08*z,.010),1,-.5+.2*z) for z in range(6)]
    if last and full: [put('snare',i(b,13+z*.5)+0,sn(.18+.07*z),1,.2) for z in range(5)]
# ── the pad: the one moving voice on top, long and soft; a far choir in the B parts ──
for b in range(1,65):
    q=sec(b); hs=((0,8),(8,8)) if (b-1)%4==3 and q not in('B1','B2') else ((0,16),)
    for s,l in hs:
        r,v=ch(b,s); n=int((l*st+.9)*SR); t=np.arange(n)/SR; env=adsr(n,.35 if l==16 else .16,1,1,.32,l*st+.1)
        for k,m in enumerate(v): f=np.full(n,float(hz(m))); put('pad',i(b,s),(supersaw(f,.10,5,.9)*.6+pan(np.sin(2*np.pi*f*t),(-.4,.4)[k%2])*.6)*env,(1.0 if k==len(v)-1 else .72))
        if q in('B1','B2','A4'): [put('choir',i(b,s),voice(m+12,l*st*.96,.4,'uo'[b%2],.25,.28),1) for m in v[1:]]
# ── the strum of the recording: two quick strokes, down and up, on 1 and on the and-a-half ──
for b in range(1,65):
    q=sec(b)
    if q not in('A2','B2','A3'): continue
    for s,up,v in((0,0,1),(1,1,.55),(6,0,.9),(7,1,.6))+(((8,0,.9),(9,1,.5)) if (b-1)%4==3 else ()):
        c=tones(ch(b,s)[1],57,76)[-5:]; c=c[::-1] if up else c
        for k,m in enumerate(c): put('strum',i(b,s)+int(k*.009*SR),rich(m,.16,.5*v,.62,.0,.8,.25),1,(-.35,.35)[up]*.7)
# ── the digital water: small round notes on the bass's 3+3+2, running through a filter that opens and shuts ──
FL=((0,2,4,1,3,5,2,4),(0,3,1,4,2,5,3,6),(5,3,4,2,3,1,2,0),(0,2,1,3,2,4,3,5))
def wat(m,v): n=int(.5*SR); t=np.arange(n)/SR; p=2*np.pi*float(hz(m))*(t+.0020*np.exp(-t/.010)); return (np.sin(p+(1.5*np.exp(-t/.045)+.22)*np.sin(2*p))+.18*np.sin(3*p)*np.exp(-t/.05))*np.exp(-t/.13)*np.minimum(1,t/.002)*v
for b in range(5,65):
    q=sec(b); lv={'IN':.35+.12*(b-5),'A1':.6,'BRK':.5+.05*(b-33)}.get(q,1.0); F=FL[(b-1)%4]
    for s in range(16):
        if q in('IN','A1','BRK') and s not in ON: continue
        h=tones(ch(b,s)[1],64,90); put('water',i(b,s),wat(h[F[s%8]%len(h)],lv*(1 if s in ON else .5)*rg.uniform(.9,1.05)),1,(-.6,.6)[s%2])
# ── the tune: (bar in the phrase, step, length, note) ──
QA=[(1,0,5,'E5'),(1,6,2,'C5'),(1,8,7,'B4'),(2,0,3,'C5'),(2,3,3,'A4'),(2,6,9,'C5'),(3,0,5,'E5'),(3,6,2,'D5'),(3,8,7,'G5'),(4,0,6,'F#5'),(4,6,2,'E5'),(4,8,6,'D5'),(4,14,2,'B4'),
    (5,0,5,'C5'),(5,6,2,'E5'),(5,8,7,'A5'),(6,0,3,'A5'),(6,3,3,'G5'),(6,6,9,'F5'),(7,0,5,'E5'),(7,6,2,'C5'),(7,8,7,'D5'),(8,0,6,'A4'),(8,6,2,'D5'),(8,8,8,'E5')]
QB=[(1,0,8,'C5'),(1,8,6,'E5'),(1,14,2,'F5'),(2,0,10,'G5'),(2,11,5,'D5'),(3,0,8,'E5'),(3,8,6,'B4'),(3,14,2,'D5'),(4,0,14,'C5'),(5,0,8,'A5'),(5,8,6,'G5'),(5,14,2,'E5'),(6,0,10,'G5'),(6,11,5,'B5'),(7,0,8,'A5'),(7,8,8,'E5'),(8,0,6,'F5'),(8,6,5,'D5'),(8,11,5,'B4')]
def sing(b0,ev,bus,v,oct=0,keep=None):
    for b,s,l,p in ev:
        if keep and b not in keep: continue
        m=note(p)+12*oct; j=i(b0+b-1,s)+int(rg.uniform(0,.006)*SR); g=v*(1 if s in(0,8) else .85)
        if bus=='tune': put('tune',j,ep(m,l*st*.95,.8*g,.9)); put('tune',j,bell(m+12,.10*g,.5),1,.25)
        else: put('piano',j,piano(m,l*st,.62*g,.8,.5))
sing(9,QA,'tune',1); sing(17,QA,'tune',1); sing(25,QB,'tune',.9); sing(25,QB,'piano',.8); sing(33,QA,'piano',.55,0,(3,4,7,8)); sing(41,QA,'piano',1); sing(49,QB,'piano',1); sing(49,QB,'tune',.8,0); sing(57,QA,'tune',.7,0,(1,2,3,4))
# an answer under the tune where it rests, in thirds and sixths of the chord (the second time round, and the last)
for b0 in(17,41):
    for b in range(b0,b0+8):
        h=tones(ch(b,10)[1],57,69); [put('answer',i(b,s),ep(h[k%len(h)],l*st,.5,.6),1,-.4) for s,l,k in((10,1,2),(12,1,1),(14,2,0))]
# ── the place: drops that fall in the chord's notes, a pipe struck far off, wind, a swell into each part ──
for b in range(1,65):
    h=tones(ch(b)[1],76,96)
    for s in((3,10) if b%2 else (6,13)): put('drip',i(b,s),drip(h[(b*3+s)%len(h)],rg.uniform(.4,.9)),1,rg.uniform(-.8,.8))
    if b%8==4: put('clank',i(b,14),clank(220.0,.5,.4),1,.6)
    if b%8==0: put('clank',i(b,6),clank(329.6,.35,.35),1,-.6)
n=S.N; t=np.arange(n)/SR/S.bar; w=rg.standard_normal((2,n)); put('wind',0,np.stack([filt(w[c],1100+600*np.sin(2*np.pi*t/8+c*1.3)+350*np.sin(2*np.pi*t/3.2+c),2.0) for c in(0,1)])*(.6+.4*np.sin(2*np.pi*t/8-1.6)))
for b in(9,17,25,33,41,49,57): m=int(2*S.bar*SR); u=np.linspace(0,1,m); z=rg.standard_normal((2,m)); put('swell',i(b)-m,np.stack([filt(c,300+5200*u**2.4,1.1) for c in z])*u**2.6); put('swell',i(b),crash(1.6)*.0 if b==33 else np.exp(-np.arange(SR)/SR/.25)*bw(rg.standard_normal((2,SR)),5000,14000)*.35)
# ── the mix ──
B=S.B; kd=S.duck(.10); H=reverb_ir(2.4,260,7600,.018); HL=reverb_ir(4.6,350,7000,.04); TU=tunnel(3.2); M={}
x=B['bass']; low=bw(x,28,None); c=S.curve([(0,900),(4,1500),(9,3500),(32.7,3500),(33,500),(37,1300),(40.8,3800),(64,3500),(66,900)],60); up=np.stack([filt(q,c,.7) for q in low]); hiB=bw(up,240); gr=bw(np.tanh(up/np.abs(up).max()*5)*np.abs(up).max(),260,1500); M['bass']=fit(bw(up,34)+chorus(hiB,9,2.4,.3,.6)*.6+chorus(gr,7,1.8,.4,.4)*.16,-23.6,S,ALL)*(1-.42*kd)
M['kick']=fit(shelf(B['kick'],3500,-2),-24.5,S,[(9,32),(41,64)]); y=B['snare']; M['snare']=fit(y+conv(bw(y,500),H)*.20,-27,S,[(9,32),(41,64)]); y=B['rim']; M['rim']=fit(y+conv(bw(y,400),TU)*.35,-34,S,[(5,32)]); y=bw(B['high'],7500); M['high']=fit(y+conv(y,H)*.06,-33,S,[(9,32)])
y=B['pad']; fc=S.curve([(0,700),(8,1100),(16,1500),(25,2400),(33,900),(41,1700),(49,2700),(57,1500),(64,800),(66,700)],300); y=np.stack([filt(bw(q,150),fc*(1,1.08)[k],.8) for k,q in enumerate(y)]); M['pad']=fit(chorus(y,11,4,.21,.5)+conv(y,H)*.45,-25,S,ALL)*(1-.5*kd)
y=bw(B['choir'],260,4200); M['choir']=fit(y*.5+conv(y,HL)*.9,-31,S,[(25,32),(49,56)])*(1-.4*kd)
y=B['strum']; M['strum']=fit(studio(y,st,H,.45,.4,.8),-29,S,[(17,24),(41,56)])*(1-.3*kd)
y=bw(B['water'],320); sw=S.curve([(k*4+1,(1100,3400)[k%2]) for k in range(18)],400); y=np.stack([filt(q,sw*(1,1.2)[k],1.7) for k,q in enumerate(y)]); y=chorus(y,2.6,2.0,.17,.7); M['water']=fit(y+pingpong(y,st*3,.5,8)*.6+conv(y,HL)*.35,-29,S,[(17,32),(41,64)])*(1-.35*kd)
y=B['tune']; M['tune']=fit(shelf(chorus(y,8,1.8,.4,.35),6500,2)+pingpong(y,st*3,.42,6)*.28+conv(bw(y,300),H)*.38,-25,S,[(9,32)]); y=B['answer']; M['answer']=fit(y+pingpong(y,st*3,.45,6)*.5+conv(y,H)*.4,-32,S,[(17,24),(41,48)])
M['piano']=fit(grand(B['piano'],st,H,.24,.42),-25,S,[(41,56)]); y=B['drip']; M['drip']=fit(y+pingpong(y,st*3,.5,7,500,8000)*.7+conv(y,TU)*.8,-36,S,ALL); y=B['clank']; M['clank']=fit(conv(bw(y,250,5000),TU)+y*.12,-39,S,ALL); M['wind']=fit(bw(B['wind'],300),-41,S,ALL); M['swell']=fit(B['swell'],-37,S,ALL)
if __name__=='__main__': finish(S,M,OUT,-19,.7)
