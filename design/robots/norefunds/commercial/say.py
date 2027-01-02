# the commercial's lines in voice 1, one file a line, and how open his mouth is at every frame (30 a second)
import sys,os,json; sys.argv=['x','/tmp/claude-0/s/376441423703/scratchpad/ad/v']
src=open('/home/user/Conduit/design/robots/norefunds/studio/narrate.py').read(); exec(src[:src.index('import sherpa_onnx')])
LN=[("Hey! You!",1.0,2.4,1.7),("Yeah, you. The one who keeps losing.",1.05,-.3,1.5),("You need some Grudge Heavy!",1.0,1.2,1.7),("Hits hard!",.98,.6,1.6),("Hits harder!",.98,1.6,1.7),("Hits people who already said sorry!",1.08,2.2,1.7),("One previous owner.",.98,-.6,1.4),("Don't ask.",.86,-2.2,1.2),("Grudge Heavy is not responsible for fires, feelings, or furniture.",1.75,1.2,1.0),("Grudge Heavy. Built angry.",.9,-1,1.5)]
R=[]
for i,(txt,p,r,w) in enumerate(LN):
    x,_=k.create(txt,voice=v,speed=float(min(2.0,p*PACE)),lang='en-us'); x=librosa.effects.trim(x,top_db=42)[0]; x=shape(x,r*.8,w*OPEN); x=x/np.sqrt(np.mean(x[np.abs(x)>.04*np.abs(x).max()]**2))*.1
    f=f'{OUT}/{i}.wav'; sf.write(f,x/np.abs(x).max()*.9,SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-af','highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3,treble=g=2:f=5000,loudnorm=I=-15:TP=-1.5','-ar','44100','-ac','1',f'{OUT}/{i}m.wav'],check=True)
    h=SR//30; m=[]; z=np.concatenate([x,np.zeros(h)]); pk=np.percentile([np.sqrt(np.mean(z[j:j+h]**2)) for j in range(0,len(x),h)],92)
    for j in range(0,len(x),h):
        s=z[j:j+h]; e=np.sqrt(np.mean(s**2))/pk; S=np.abs(np.fft.rfft(s*np.hanning(len(s)))); c=(S*np.arange(len(S))).sum()/(S.sum()+1e-9)*SR/len(s); m.append([round(float(min(1,e)),2),round(float(np.clip((c-900)/1800,0,1)),2)])
    R.append({'t':txt,'d':round(len(x)/SR,3),'m':m}); print(i,txt,R[-1]['d'])
json.dump(R,open(f'{OUT}/lines.json','w'))
