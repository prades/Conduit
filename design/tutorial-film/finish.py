# joins the parts, adds the sound, a subtitle track you can turn on, and chapter marks
import json,subprocess,sys,textwrap
T=json.load(open('timing.json')); END=T[-1]['end']+3.5
def ts(t): h=int(t//3600);m=int(t%3600//60);s=t%60; return f'{h:02d}:{m:02d}:{int(s):02d},{int((s%1)*1000):03d}'
n=0; o=[]
for s in T:
    for b in s['beats']:
        L=textwrap.wrap(b['say'],44); G=[L[i:i+2] for i in range(0,len(L),2)]; tot=sum(len(' '.join(g)) for g in G); t=b['t']
        for g in G:
            d=b['d']*len(' '.join(g))/tot; n+=1; o.append(f"{n}\n{ts(t)} --> {ts(t+d+(.25 if g is G[-1] else 0))}\n"+'\n'.join(g)+'\n'); t+=d
open('subs.srt','w').write('\n'.join(o))
CH=dict(intro='Welcome',field='The battlefield',roles='Three roles',round='One round',moves='Your attacks',energy='Energy',cards='The cards',instinct='Instinct',hits='Hits and blocks',status='Status',combos='Combos',dice='Dice',strategy='Strategy',starters='Three starter decks',elements='Eleven elements',plans='Five plans',sponsors='Card companies',tips='Good habits',outro='The end')
C=[(s['id'],max(0,s['t']-.55)) for s in T if s['id'] in CH]; C[0]=('intro',0)
m=';FFMETADATA1\ntitle=Conduit: how battles work\n'
for i,(k,t) in enumerate(C): m+=f"[CHAPTER]\nTIMEBASE=1/1000\nSTART={int(t*1000)}\nEND={int((C[i+1][1] if i+1<len(C) else END)*1000)}\ntitle={CH[k]}\n"
open('chap.txt','w').write(m)
if len(sys.argv)>1:
    P=sys.argv[2:]; open('parts.txt','w').write(''.join(f"file '{p}.mp4'\n" for p in P))
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i','parts.txt','-i','mix2.wav','-i','subs.srt','-i','chap.txt','-map','0:v','-map','1:a','-map','2:s','-map_metadata','3','-map_chapters','3','-c:v','copy','-c:a','aac','-b:a','160k','-ar','44100','-c:s','mov_text','-metadata:s:s:0','language=eng','-disposition:s:0','0','-movflags','+faststart',sys.argv[1]],check=True)
print(n,'subtitles',len(C),'chapters',round(END,2),'s')
