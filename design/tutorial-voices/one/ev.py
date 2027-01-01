# the pops: [{i, kind, t0, t1, L:[[who,text,a,b]]}] in the film's own time
import json
P=json.load(open('../film/page.json')); E=[dict(kind='intro',t0=0,t1=P[0]['d'],L=P[0]['subs'])]
for p in P[1:]:
    for v,a,d in p['holds']:
        L=[[s[0],s[1],s[2]+p['start'],s[3]+p['start']] for s in p['subs'] if s[0]!='n' and a-.1<=s[2]<a+d]
        # a line ends when its sound does: no later than .05 before the next
        E.append(dict(kind='pop',t0=round(L[0][2]-.3,3),t1=round(L[-1][3]+.45,3),L=L))
json.dump(E,open('ev.json','w')); print(len(E),sum(e['t1']-e['t0'] for e in E))
