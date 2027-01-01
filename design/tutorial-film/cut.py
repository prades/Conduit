import json,subprocess,re
from concurrent.futures import ThreadPoolExecutor
SEG=[('p1',0,2646,0),('p2',2646,5400,0),('p3',5400,8250,0),('p4',8250,10500,0),('p5',10500,12600,0),('p6a',12600,14700,0),('fa',14700,16080,0),('p6a',16080,16800,3480),('p6b',16800,20880,0),('fb',20880,21000,0),('p7',21000,24509,0)]
m=open('chap.txt').read(); C=[(int(a)/1000,t) for a,t in re.findall(r'START=(\d+)\nEND=\d+\ntitle=(.*)',m)]; F=[round(t*30) for t,_ in C]+[24509]
def one(i):
    a,b=F[i],F[i+1]; I=[];fl='';n=0
    for f,s,e,o in SEG:
        x,y=max(a,s),min(b,e)
        if x>=y: continue
        q=x-s+o; I+=['-ss',f'{max(0,q/30-2):.4f}','-i',f+'.mp4']; k=q-round(max(0,q/30-2)*30); fl+=f'[{n}:v]trim=start_frame={k}:end_frame={k+y-x},setpts=PTS-STARTPTS[v{n}];'; n+=1
    fl+=''.join(f'[v{j}]' for j in range(n))+f'concat=n={n}:v=1[v]'; out=f'../film-page/film/{i+1:02d}.mp4'
    subprocess.run(['ffmpeg','-v','error','-y',*I,'-ss',f'{a/30:.5f}','-t',f'{(b-a)/30:.5f}','-i','mix2.wav','-filter_complex',fl,'-map','[v]','-map',f'{n}:a','-c:v','libx264','-preset','medium','-crf','26','-maxrate','3000k','-bufsize','6000k','-g','60','-threads','2','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','aac','-b:a','160k','-ar','44100','-map_metadata','-1','-movflags','+faststart',out],check=True)
    r=subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',out],capture_output=True,text=True).stdout.strip(); return i+1,C[i][1],b-a,r
with ThreadPoolExecutor(3) as p:
    for r in p.map(one,range(len(C))): print(*r,'' if str(r[2])==r[3] else 'MISMATCH',flush=True)
json.dump([dict(n=t,t=F[i]/30,d=(F[i+1]-F[i])/30) for i,(_,t) in enumerate(C)],open('chapters.json','w'))
