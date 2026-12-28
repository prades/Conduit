# THE UNDERGROUND'S SONG: the owner's own recording, "Lair" (GarageBand, 86 beats a minute, 8 bars), and nothing written over it. The owner, 2026-12-28, of two versions of it played anew (sweet; a robots' fight club):
# "It's kind of sounds like a love song"; "No, I don't like that either. Just make my song have more of the flow."
#   python lair.py lair.wav out.wav      lair.wav: the recording (not kept in the repo), 44.1 kHz. 32 bars, 89.3 s, goes round.
# What stopped its flow, measured, and what is done: (1) bass and drums stop dead before bar 5 and again at the end: their own bass notes held on, softly, only where the recording's low end falls away; (2) the end cut off:
# its echoes run on into the start; (3) bars 5-8 have another kick, 2 to 3 dB down: the two halves levelled; (4) a long boom under 44 Hz over everything, the tune 12 dB under it: the boom down, the tune and bells up;
# (5) nothing between the hits: a soft shaker that never stops, and their four long notes joined, each into the next. No note that is not theirs.
import librosa
from band import *
SRC,OUT=sys.argv[1:3]; NB=32; S=Song(86,NB,.10,9); i=S.i; put=S.put
x,sr=sf.read(SRC); assert sr==SR; x=x.T[:,int(.019*SR):]; L8=int(round(8*S.bar*SR)); W8=lambda b,s=0: int(round(((b-1)*16+s)*S.st*SR))
raw=np.zeros((2,L8+SR)); m=min(x.shape[1],L8); raw[:,:m]=x[:,:m]; raw[:,m-900:m]*=np.linspace(1,0,900)
# ── the recording in three: the tune and bells, the snare and clicks, the low end ──
H_,P_=[],[]
for c in raw:
    Z=librosa.stft(c,n_fft=4096,hop_length=1024); a,b=librosa.decompose.hpss(Z,kernel_size=(31,31),margin=1.0); H_.append(librosa.istft(a,hop_length=1024,length=c.size)); P_.append(librosa.istft(b,hop_length=1024,length=c.size))
H_=np.stack(H_); P_=np.stack(P_); low=lambda v,f,o=3: bw(v,None,f,o)
def split(v,f):                              # a clean cut in two: the parts add up to the whole
    F=np.fft.rfft(v,axis=1); q=np.fft.rfftfreq(v.shape[1],1/SR); g=1/(1+(q/f)**8); return np.fft.irfft(F*g,v.shape[1],axis=1),np.fft.irfft(F*(1-g),v.shape[1],axis=1)
LO,_=split(raw,175); _,TU=split(H_,175); _,DR=split(P_,175)
F=np.fft.rfft(LO,axis=1); q=np.fft.rfftfreq(LO.shape[1],1/SR); LO=np.fft.irfft(F*(.20+.80/(1+(43.5/np.maximum(q,1))**14)),LO.shape[1],axis=1)       # the boom under the bass
def even(v,win,amt,lo=-40):                  # slow levelling: quiet bars up, loud bars down
    e=np.sqrt(smooth((v**2).mean(0),co(win),co(win))+1e-9); r=np.sqrt((v[:,:L8]**2).mean()); return v*np.clip((r/np.maximum(e,db(lo)))**amt,db(-7),db(7))
LO=even(LO,900,.55); LO=np.tanh(LO*2.2/np.abs(LO).max())*np.abs(LO).max()/1.4; TU=even(TU,700,.45); DR=even(DR,900,.35)
def lay(bus,v,g=lambda b:1.0):               # four times round
    for k in range(4): put(bus,i(1+8*k),v,1)
for n,v in(('low',LO),('tune',TU),('drum',DR)): lay(n,v)
# ── where the low end falls away ──
e=np.sqrt(smooth((bw(LO,30,170)**2).mean(0),co(25),co(140))); hole=np.clip(1-e/(np.percentile(e[:L8],60)*.75),0,1); hole=np.tile(smooth(hole,co(60),co(60))[:L8],5)[:S.N]
# ── their bass held on, note sliding into note ──
BASS=[(0,12.3,'B1'),(12,2.3,'F#1'),(14,14.3,'G1'),(28,2.3,'B1'),(30,20.3,'F#1'),(50,8.3,'G1'),(58,6.6,'A1')]; TUNE=[(0,16.6,'F#4'),(16,16.6,'E4'),(32,16.6,'D4'),(48,16.6,'B3')]
for b0 in range(1,NB+1,4):
    n=int(4.3*S.bar*SR); mm,a=line(S,BASS,n,0,.045,0); a=smooth(a,co(30),co(110)); ph=2*np.pi*np.cumsum(hz(mm))/SR; put('hold',i(b0),np.tanh(np.sin(ph)+.35*np.sin(2*ph))*a); put('warm',i(b0),(np.sin(2*ph)+.30*np.sin(3*ph)+.14*np.sin(4*ph))*a)
    # their four long notes, joined
    mm,a=line(S,TUNE,n,0,.06,.05); a=smooth(a,co(320),co(500)); put('join',i(b0),filt(supersaw(hz(mm),.10,5,1.0),1150,.6)*a)
# ── a shaker, never stopping: loudest on 3 7 11 15, where the recording's own tick is, which plays in bars 5-7 only ──
for b in range(1,NB+1):
    for s in range(16): put('shake',i(b,s),shake((.50,.13,.80,.18)[s%4]*rg.uniform(.88,1.1),(.020,.016,.034,.018)[s%4],5000),1,-.25)
# ── the ends of the phrases: their own first bell, heard backwards into the bar it answers ──
a=W8(1,.8); sw=TU[:,a:a+int(3.2*S.st*SR)][:,::-1]*np.linspace(0,1,int(3.2*S.st*SR))**1.5; sw[:,-300:]*=np.linspace(1,0,300)
for b in range(5,NB+1,4): put('swell',i(b)-sw.shape[1],sw)
# ── the mix ──
B=S.B; HL=reverb_ir(2.6,220,5500,.02); d3=S.st*3; P={}; W=[(1,16)]; back=S.curve([(1,1),(16.7,1),(17,.45),(20.6,.5),(21,1),(33,1)],60); up=S.curve([(1,1),(16.7,1),(17.2,1.25),(20.7,1.25),(21.2,1),(33,1)],200); ride=S.curve([(1,.75),(8,.8),(9,1),(16.8,1),(17.2,.7),(20.8,.8),(21,1),(33,1)],120)
P['low']=fit(B['low'],-20.5,S,W)*back; P['hold']=fit(B['hold']*hole,-29,S,W)*db(2); P['warm']=fit(bw(B['warm'],80,700),-26.5,S,W)
t=B['tune']; t=peak(t,320,-2,.8); P['tune']=fit(t+delay(t,d3*2,.25,2,500,3200)*.16+conv(bw(t,300),HL)*.22,-20.8,S,W)*up; P['drum']=fit(B['drum']+conv(bw(B['drum'],400),HL)*.08,-25.5,S,W)*back
P['join']=fit(bw(B['join'],170)+conv(bw(B['join'],250),HL)*.3,-26.5,S,W)*up; P['shake']=fit(B['shake'],-37,S,W)*ride; P['swell']=B['swell']*db(-4)+conv(B['swell'],HL)*db(-12)
if __name__=='__main__': finish(S,P,OUT,-19.3,.62)
