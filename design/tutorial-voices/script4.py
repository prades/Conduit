from script3 import S as I; from jokes2 import J
S=[tuple(q) for q in I if q[4] or q[1]=="Shame. I'm quite good at that."]
for c,b in J:
    for a,q in b:
        for n,(w,t) in enumerate(q): S.append((w,t,.16,'tease' if (w=='l' or n>0) else 'wry',1))
