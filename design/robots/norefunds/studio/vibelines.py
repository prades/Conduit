# short, plain lines he could say, in voice 40, slow: the agent's suggestions for the owner to pick from
import sys,os,json; sys.argv=['x','/tmp/claude-0/s/376441423703/scratchpad/ad/v6']
src=open('/home/user/Conduit/design/robots/norefunds/studio/narrate.py').read(); exec(src[:src.index('import sherpa_onnx')])
vv=V['zm_yunyang'].astype(np.float32)
L=[("Take it easy. Have a Ree-fresh.","TAKE IT EASY. HAVE A RE-FRESH."),("Good vibes. Cold cans.","GOOD VIBES. COLD CANS."),("Sun's out. Cans out.","SUN'S OUT. CANS OUT."),("Kick back. Crack one open.","KICK BACK. CRACK ONE OPEN."),("Cold drink. Warm day. No refunds.","COLD DRINK. WARM DAY. NO REFUNDS."),("One sip, and you're on the beach.","ONE SIP, AND YOU'RE ON THE BEACH."),("Relax. I've got you.","RELAX. I'VE GOT YOU."),("Life is short. Drink something cold.","LIFE IS SHORT. DRINK SOMETHING COLD.")]
D=[]
for i,(t,c) in enumerate(L):
    P=[]
    for j,s in enumerate([q.strip() for q in t.replace('. ','.|').replace(', ',',|').split('|')]):
        x,_=k.create(s,voice=vv,speed=.86,lang='en-us'); x=librosa.effects.trim(x,top_db=42)[0]; x=shape(x,(.6 if j==0 else -.9),1.35); x=x/np.sqrt(np.mean(x[np.abs(x)>.04*np.abs(x).max()]**2))*.1; P+=[x,np.zeros(int(.34*SR))]
    y=np.concatenate([np.zeros(int(.5*SR))]+P+[np.zeros(int(.7*SR))]); sf.write(f'{OUT}/{i}.wav',y/np.abs(y).max()*.9,SR); D.append([c,round(len(y)/SR,3)])
json.dump(D,open(f'{OUT}/d.json','w')); print(D)
