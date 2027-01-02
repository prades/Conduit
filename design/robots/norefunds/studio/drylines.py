# dry, deadpan lines he could say, in voice 40, slow and flat: the agent's suggestions for the owner to pick from
import sys,os,json; sys.argv=['x','/tmp/claude-0/s/376441423703/scratchpad/ad/v7']
src=open('/home/user/Conduit/design/robots/norefunds/studio/narrate.py').read(); exec(src[:src.index('import sherpa_onnx')])
vv=V['zm_yunyang'].astype(np.float32)
L=[("It's soda. You know what to do.","IT'S SODA. YOU KNOW WHAT TO DO."),("It's cold. That's the whole pitch.","IT'S COLD. THAT'S THE WHOLE PITCH."),("You put money in. A can comes out. That's it.","YOU PUT MONEY IN. A CAN COMES OUT. THAT'S IT."),("Ree-fresh. It's a drink.","RE-FRESH. IT'S A DRINK."),("Thirsty? Shocking.","THIRSTY? SHOCKING."),("Buy one. Or don't. I'm a machine.","BUY ONE. OR DON'T. I'M A MACHINE."),("It's wet. It's cold. No refunds.","IT'S WET. IT'S COLD. NO REFUNDS."),("I sell soda. That's the ad.","I SELL SODA. THAT'S THE AD.")]
D=[]
for i,(t,c) in enumerate(L):
    P=[]
    for j,s in enumerate([q.strip() for q in t.replace('. ','.|').replace('? ','?|').replace(', ',',|').split('|')]):
        x,_=k.create(s,voice=vv,speed=.84,lang='en-us'); x=librosa.effects.trim(x,top_db=42)[0]; x=shape(x,(-.4 if j==0 else -1.6),.95); x=x/np.sqrt(np.mean(x[np.abs(x)>.04*np.abs(x).max()]**2))*.1; P+=[x,np.zeros(int(.5*SR))]
    y=np.concatenate([np.zeros(int(.5*SR))]+P+[np.zeros(int(.7*SR))]); sf.write(f'{OUT}/{i}.wav',y/np.abs(y).max()*.9,SR); D.append([c,round(len(y)/SR,3)])
json.dump(D,open(f'{OUT}/d.json','w')); print(D)
