import sys,json
from PIL import Image
import numpy as np
im=np.array(Image.open(sys.argv[1]).convert('L')).astype(float)
k=2266/2000
x0,x1,y0,y1=[int(v*k) for v in (640,1360,230,1100)]
b=(im[y0:y1,x0:x1]<128)
H,W=b.shape; p=np.zeros((H+2,W+2),bool); p[1:-1,1:-1]=b
# cell-edge boundary loops
E={}
def add(a,c): E.setdefault(a,[]).append(c)
ys,xs=np.nonzero(p)
for y,x in zip(ys,xs):
    if not p[y-1,x]: add((x,y),(x+1,y))
    if not p[y,x+1]: add((x+1,y),(x+1,y+1))
    if not p[y+1,x]: add((x+1,y+1),(x,y+1))
    if not p[y,x-1]: add((x,y+1),(x,y))
loops=[]
while E:
    s=next(iter(E)); L=[s]; c=s
    while True:
        n=E[c].pop(); 
        if not E[c]: del E[c]
        c=n
        if c==s: break
        L.append(c)
    loops.append(L)
def area(L): return sum(L[i][0]*L[(i+1)%len(L)][1]-L[(i+1)%len(L)][0]*L[i][1] for i in range(len(L)))/2
loops=[L for L in loops if abs(area(L))>400]
def dp(P,e):
    if len(P)<3: return P
    a,b=np.array(P[0],float),np.array(P[-1],float); q=np.array(P,float); d=b-a; n=np.hypot(*d)
    dist=np.abs(d[0]*(q[:,1]-a[1])-d[1]*(q[:,0]-a[0]))/n if n else np.hypot(*(q-a).T)
    i=int(dist.argmax())
    return [P[0],P[-1]] if dist[i]<=e else dp(P[:i+1],e)[:-1]+dp(P[i:],e)
e=float(sys.argv[2])
out=[]
for L in loops:
    c=np.mean(L,0); i=int(np.argmax([np.hypot(*(np.array(q)-c)) for q in L])); L=L[i:]+L[:i]; j=int(np.argmax([np.hypot(q[0]-L[0][0],q[1]-L[0][1]) for q in L]))
    P=dp(L[:j+1],e)[:-1]+dp(L[j:]+[L[0]],e)[:-1]; out.append((round(area(L)),P))
o=max(out,key=lambda t:abs(t[0]))[1]; mx,my=[min(q[i] for q in o) for i in (0,1)]; Mx,My=[max(q[i] for q in o) for i in (0,1)]; s=196/(My-my)
print(Mx-mx,My-my,[ (a,len(P)) for a,P in out])
d=''.join('M'+'L'.join('%.1f %.1f'%(100+(x-(mx+Mx)/2)*s,2+(y-my)*s) for x,y in P)+'Z' for _,P in out)
open(sys.argv[3],'w').write(d); print(len(d)); print(d)
