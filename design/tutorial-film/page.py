import json,re,subprocess,os
V='/tmp/claude-0/s/315078044520/scratchpad/video/'; m=open(V+'chap.txt').read()
C=[(int(a)/1000,t) for a,t in re.findall(r'START=(\d+)\nEND=\d+\ntitle=(.*)',m)]; F=[round(t*30) for t,_ in C]+[24509]
ts=lambda s:(lambda h,mi,x:int(h)*3600+int(mi)*60+float(x.replace(',','.')))(*s.split(':'))
S=[]
for b in open(V+'subs.srt').read().strip().split('\n\n'):
    l=b.split('\n'); a,z=l[1].split(' --> '); S.append((ts(a),ts(z),'\n'.join(l[2:])))
L=['What you are about to see','Hexes, cover, and what a loss costs','Brawler, Mage and Technician','Plan, then watch it play out','Everyday hit, second attack, Ultimate','Where it comes from and where it goes','Attach, modify, act, team','Press forward and grow your hand','Strong, resisted, and stopped','What each one does to a fighter','Two followers, one bigger hit','What each creature’s die gives you','What a good plan looks like','Spark, Shell and Shift','How each one likes to win','Soak, counter, shatter, poison, one big swing','Who makes your cards, and why it matters','Small things that win fights','Go and play']
P=[9,11,10,26,10,20,22,14.7,22,22,25.2,10,4,46,15,23.6,13,14,2]
os.makedirs('pic',exist_ok=True); D=[]
for i,(t,n) in enumerate(C):
    a,b=F[i]/30,F[i+1]/30
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{min(a+P[i],b-1):.2f}','-i','../conduit-how-battles-work.mp4','-frames:v','1','-vf','scale=640:-2','-q:v','4',f'pic/{i+1:02d}.jpg'],check=True)
    D.append(dict(n=n,l=L[i],d=round(b-a,2),s=[[round(max(0,x-a),2),round(min(b,y)-a,2),w] for x,y,w in S if x>=a-.05 and x<b-.05]))
assert sum(len(d['s']) for d in D)==len(S),(sum(len(d['s']) for d in D),len(S))
subprocess.run(['ffmpeg','-v','error','-y','-ss','9','-i','../conduit-how-battles-work.mp4','-frames:v','1','-vf','scale=1280:-2','-q:v','4','pic/cover.jpg'],check=True)
h=open('page.html').read(); assert h.count('/*DATA*/')==1
open('index.html','w').write(h.replace('/*DATA*/',json.dumps(D,ensure_ascii=False).replace('<','\\u003c'))); print(len(D),os.path.getsize('index.html'))
