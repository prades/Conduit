# one video: the film's pictures, held while the two talk, with the pops and the card moments on top. python join.py part <dir of NN.mp4> <k> | python join.py all <dir> <out.mp4>
import json,subprocess,sys,os,glob,textwrap,collections,numpy as np
from PIL import Image
W,H=1920,1080; P=json.load(open('../film/page.json')); CH=json.load(open('../film/src/chapters.json')); E=json.load(open('ev2.json')); PL=json.load(open('places.json'))
st=[round(p['start']*30) for p in P]+[round((P[-1]['start']+P[-1]['d'])*30)]
X264=['-c:v','libx264','-preset','medium','-crf','24','-maxrate','3500k','-bufsize','7000k','-g','60','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709']
def reader(f,pix,ss=0,extra=[]):
    return subprocess.Popen(['ffmpeg','-v','error','-i',f,*extra,'-vf',(f'select=gte(n\\,{ss}),setpts=N/30/TB,' if ss else '')+f'scale={W}:{H}:out_color_matrix=bt709:out_range=tv,format={pix}','-f','rawvideo','-'],stdout=subprocess.PIPE,bufsize=W*H*4)
class Ov:                                   # one clear clip, from film frame a
    n=W*H
    def __init__(s,f,a): s.f,s.a,s.p=f,a,None
    def get(s,i):
        if s.p is None: s.p=reader(s.f,'yuva420p',i-s.a)
        b=s.p.stdout.read(s.n*5//2); return np.frombuffer(b,np.uint8) if len(b)==s.n*5//2 else None
class Side(Ov):                             # the two beside the film: colour above, clear below, and where the film stands
    def __init__(s,f,a): s.f,s.a,s.p=f,a,None; s.R=json.load(open(f.replace('.mkv','.json')))
    def put(s,i,y):
        if s.p is None: s.p=subprocess.Popen(['ffmpeg','-v','error','-i',s.f,'-vf',f'select=gte(n\\,{i-s.a}),setpts=N/30/TB','-pix_fmt','yuv420p','-f','rawvideo','-'],stdout=subprocess.PIPE,bufsize=W*H*4)
        b=np.frombuffer(s.p.stdout.read(W*H*3),np.uint8); n=W*H; Y=b[:2*n].reshape(2*H,W); U=b[2*n:2*n+n//2].reshape(H,W//2); V=b[2*n+n//2:].reshape(H,W//2); x,t,w,h=s.R[i-s.a]; out=[]
        k=np.clip((235-Y[H:].astype(np.int32))*300,0,65700)>>8; k=np.minimum(k,256)               # how much of the film shows
        k2=(k[0::2,0::2]+k[1::2,0::2]+k[0::2,1::2]+k[1::2,1::2])>>2
        for src,c,kk,d,z in((y[:n].reshape(H,W),Y[:H],k,1,16),(y[n:n+n//4].reshape(H//2,W//2),U[:H//2],k2,2,128),(y[n+n//4:].reshape(H//2,W//2),V[:H//2],k2,2,128)):
            o=c.astype(np.int32); q=(x//d,t//d,w//d,h//d)
            f=src if q[2]==W//d else np.asarray(Image.fromarray(src).resize((q[2],q[3]),Image.BICUBIC if d==1 else Image.BILINEAR))
            r=o[q[1]:q[1]+q[3],q[0]:q[0]+q[2]]; r+=((f.astype(np.int32)-z)*kk[q[1]:q[1]+q[3],q[0]:q[0]+q[2]])>>8
            out.append(np.clip(o,0,255).astype(np.uint8).ravel())
        return np.concatenate(out)
def frames(f): return int(subprocess.run(['ffprobe','-v','error','-count_packets','-select_streams','v','-show_entries','stream=nb_read_packets','-of','csv=p=0',f],capture_output=True,text=True).stdout.split(',')[0])
def over(y,o):
    n=W*H; A=o[n*3//2:].reshape(H,W).astype(np.uint16); rows=np.flatnonzero(A.any(1)); 
    if not len(rows): return y
    y=y.copy() if not y.flags.writeable else y; r0,r1=rows[0]//2*2,(rows[-1]//2+1)*2; a=A[r0:r1]; Y=y[:n].reshape(H,W)[r0:r1]; O=o[:n].reshape(H,W)[r0:r1]; Y[:]=((Y*(255-a)+O*a+127)//255).astype(np.uint8)
    c=((a[0::2,0::2]+a[1::2,0::2]+a[0::2,1::2]+a[1::2,1::2]+2)//4); q=n//4
    for k in(0,1): U=y[n+k*q:n+(k+1)*q].reshape(H//2,W//2)[r0//2:r1//2]; V=o[n+k*q:n+(k+1)*q].reshape(H//2,W//2)[r0//2:r1//2]; U[:]=((U*(255-c)+V*c+127)//255).astype(np.uint8)
    return y
def part(src,k):
    a,b=st[k],st[k+1]; out=f'pt/{k:02d}.mp4'; os.makedirs('pt',exist_ok=True); enc=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','yuv420p','-s',f'{W}x{H}','-r','30','-color_range','tv','-colorspace','bt709','-i','-',*X264,'-threads','2',out],stdin=subprocess.PIPE); S=W*H*3//2; last=None; n=0
    if k==0:
        for q in range(4):
            r=reader(f'ov/00-{q}.mkv','yuv420p')
            while True:
                y=r.stdout.read(S)
                if len(y)<S or n>=b-a: break
                enc.stdin.write(y); last=y; n+=1
        while n<b-a: enc.stdin.write(last); n+=1
    else:
        p=P[k]; r=reader(f'{src}/{k:02d}.mp4','yuv420p'); got=-1; cards=[Ov(f'cw/{m}.mkv',f) for m,f in PL if f<b and f+79>a]; L={o.f:frames(o.f) for o in cards}
        side=[]
        for f in sorted(glob.glob('ov2/*.mkv')):
            q=os.path.basename(f)[:-4].split('-'); q=(int(q[0]),int(q[1]))
            if q[0]<b and sum(q)>a: side.append((*q,Side(f,q[0])))
        buf=collections.deque(maxlen=125); hold=lambda w:buf[len(buf)-1-(got-w)] if 0<=got-w<len(buf) else buf[-1]
        lo,hi=(a,b) if len(sys.argv)<6 else (a+int(float(sys.argv[4])*30),a+int(float(sys.argv[5])*30))
        for i in range(a,hi):
            t=i/30-p['start']; off=0; v=None; w=None
            for hv,ha,hd in p['holds']:
                if ha<=t<ha+hd: v=hv; h0=round(hv*30); r0=min(hd/2,hv,4); u=t-ha-(hd-2*r0); w=h0-round(r0*30)+max(0,int(u*15)); w=min(w,h0); hx=t-ha; break
                if t>=ha+hd: off+=hd
            want=round((t-off if v is None else v)*30)
            while got<want:
                y=r.stdout.read(S)
                if len(y)<S: break
                buf.append(np.frombuffer(y,np.uint8)); got+=1
            if i<lo: continue
            y=buf[-1]
            if w is not None:                # they talk: what she just showed plays again beside them, at half speed
                q=hold(max(0,w)); c=min(256,int(hx*30/7*256)); y=q if c>=256 else ((y.astype(np.uint16)*(256-c)+q.astype(np.uint16)*c)>>8).astype(np.uint8)
            for qa,qn,o in side:
                if qa<=i<qa+qn: y=o.put(i,y)
            for o in cards:
                if o.a<=i<o.a+L[o.f]:
                    q=o.get(i)
                    if q is not None: y=over(y,q)
            enc.stdin.write(y.tobytes()); n+=1
        for o in cards+[s[2] for s in side]:
            if o.p: o.p.kill()
        r.kill()
    enc.stdin.close(); enc.wait(); print(k,p['n'] if k else 'hosts',n,frames(out),flush=True)
def ts(t): h=int(t//3600); return f'{h:02d}:{int(t%3600//60):02d}:{int(t%60):02d},{int(t%1*1000):03d}'
if sys.argv[1]=='part': part(sys.argv[2],int(sys.argv[3]))
else:
    out=sys.argv[3]; n=0; s=''
    for p in P:
        for w,x,a,b in p['subs']:
            if w!='n' or any(e['t0']<=p['start']+a<e['t1']-.3 for e in E[1:] for l in e['L'] if l[1]==x): continue            # (what is said beside the film is in the picture)
            n+=1; s+=f"{n}\n{ts(p['start']+a)} --> {ts(p['start']+b)}\n"+'\n'.join(textwrap.wrap(x,44))+'\n\n'
    open('one.srt','w').write(s); m=';FFMETADATA1\ntitle=Conduit: how battles work\n'
    for i,p in enumerate(P): m+=f"[CHAPTER]\nTIMEBASE=1/30\nSTART={st[i]}\nEND={st[i+1]}\ntitle={p['n']}\n"
    open('one.txt','w').write(m); open('parts.txt','w').write(''.join(f"file 'pt/{i:02d}.mp4'\n" for i in range(len(P))))
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i','parts.txt','-i','one.wav','-i','one.srt','-i','one.txt','-map','0:v','-map','1:a','-map','2:s','-map_metadata','3','-map_chapters','3','-c:v','copy','-c:a','aac','-b:a','128k','-ar','44100','-c:s','mov_text','-metadata:s:s:0','language=eng','-disposition:s:0','0','-movflags','+faststart',out],check=True); print(out,round(os.path.getsize(out)/1e6,1),'MB')
