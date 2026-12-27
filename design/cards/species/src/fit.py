import json,os,sys,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'mod2','')  # pose.js's strips of poses.js
FLOAT={'gooproxy':22,'divepod':14,'hovershell':20,'thunderhead':8,'tidestrider':0}
out={}
for f in sorted(os.listdir(D)):
    if not f.endswith('.json'): continue
    n=f[:-5]; m=json.load(open(D+f)); C=m['cell']; ax,ay=m['anchor']['x'],m['anchor']['y']; ppu=C/m['unitsPerCell']
    im=np.asarray(Image.open(D+n+'.png').convert('RGBA'))[:,:,3]>110
    r={}
    for key,i,W,H,cx,bot in(('mv',0,196,150,240,234),('bl',2,226,172,192,236)):
        a=im[:,i*C:(i+1)*C]; ys=np.where(a.any(1))[0]; xs=np.where(a.any(0))[0]
        if len(xs)==0: continue
        L,R,T,B=[(xs[0]-ax)/ppu,(xs[-1]-ax)/ppu,(ys[0]-ay)/ppu,(ys[-1]-ay)/ppu]
        k=min(W/(R-L),H/(B-T)); bot2=bot-FLOAT.get(n,0)
        # where art.js would put the anchor: MOVE 229.8, 220; BLOCK 182.8, 213.8
        bx,by=(229.8,220) if key=='mv' else (182.8,213.8)
        q={'size':round(k*4),'dx':round(cx-(L+R)/2*k-bx),'dy':round(bot2-B*k-by)}
        if key=='bl':
            y=int(ys[0]+.46*(ys[-1]-ys[0])); row=np.where(a[max(0,y-6):y+6].any(0))[0]
            q['hit']=[round(bx+q['dx']+(row[0]-ax)/ppu*k)+4,round(by+q['dy']+(y-ay)/ppu*k)]; q['shw']=round((R-L)*k*.4)
        if os.path.exists(D+n+'_g.png'): q['ground']=1
        r[key]=q
    out[n]=r
json.dump(out,open(D+'../fit.json','w'),indent=0)
for n in out: print(n,json.dumps(out[n]))
