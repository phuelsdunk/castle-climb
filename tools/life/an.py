# argument: the folder with the months of get.sh, Blitz lines only (player day rating games)
# ratings of the same players over time: how much is form (comes back), how much a lasting change, who keeps improving
import glob,numpy as np,datetime as dt,sys
from collections import defaultdict
T=defaultdict(list);fs=sorted(glob.glob(sys.argv[1]+'/20*.txt'));o=dt.date(2013,1,1).toordinal()
for f in fs:
    for l in open(f,encoding='utf8',errors='replace'):
        w,d,r,n=l.split();y,m,k=d.split('.');T[w].append((dt.date(int(y),int(m),int(k)).toordinal()-o,int(r),int(n)))
print(len(fs),'months',len(T),'players')
P=[]
for w,l in T.items():
    l.sort();a=np.array(l);c=np.cumsum(a[:,2]);a=a[c>50] # the first 50 games only find the level
    if len(a)>=20 and a[-1,0]-a[0,0]>=120:P.append(a)
print(len(P),'players with 20 days of play over 4 months; games a day played',np.median([p[:,2].mean() for p in P]))
bins=[(0,1200),(1200,1400),(1400,1600),(1600,1800),(1800,2000),(2000,3000)]
print('\nspread of the change between two days, by the days between them (sd), all and by rating')
H=[(1,1),(2,3),(6,8),(13,15),(28,32),(56,64),(110,130),(170,190),(260,280),(350,380)]
def pairs(p,lo,hi):
    d,r=p[:,0],p[:,1];i=np.searchsorted(d,d+lo);ok=i<len(d);j=np.flatnonzero(ok);k=i[ok];g=d[k]-d[j]<=hi;j,k=j[g],k[g];return r[j],r[k]-r[j]
for lo,hi in H:
    A=[];B=[];W=[]
    for p in P:
        r,x=pairs(p,lo,hi)
        if len(x):A.append(r);B.append(x);W.append(np.full(len(x),1/len(x)))
    r,x,w=map(np.concatenate,(A,B,W));med=lambda s:np.sqrt((w[s]*np.clip(x[s],-400,400)**2).sum()/w[s].sum())
    print(f'{lo:4}-{hi:<4}',len(A),'players  sd',round(med(x==x)),' ',[round(med((r>=a)&(r<b))) for a,b in bins])
print('\naverage change per month. The rating bin comes from the month before, so luck does not count twice')
Q=[]
for p in P:
    m=p[:,0]//30;u=np.unique(m);Q.append({k:p[m==k,1].mean() for k in u if (m==k).sum()>=2})
for gap in (3,6,12):
    out=[]
    for a,b in bins:
        x=[q[k+1+gap]-q[k+1] for q in Q for k in q if a<=q[k]<b and k+1 in q and k+1+gap in q];who=sum(any(a<=q[k]<b and k+1 in q and k+1+gap in q for k in q) for q in Q)
        out.append(f'{a}: {np.mean(x):+.0f} (10-90%: {np.percentile(x,10):+.0f} to {np.percentile(x,90):+.0f}; up {np.mean(np.array(x)>0):.0%}; {who} pl.)' if who>=25 else f'{a}: too few')
    print(gap,'months',' | '.join(out))
print('\ndoes a trend go on? change over 4 months against the change over the 4 months after next (one month apart)')
a=[];b=[]
for q in Q:
    for k in q:
        if all(i in q for i in(k+4,k+5,k+9)):a.append(q[k+4]-q[k]);b.append(q[k+9]-q[k+5]);break
a,b=np.array(a),np.array(b);print(len(a),'players, correlation',round(np.corrcoef(a,b)[0,1],2),'sd',a.std().round(),b.std().round(),'shared sd',np.sqrt(max(0,np.cov(a,b)[0,1])).round())
print('\nkinds of curves: first and second half of a year or more, more than 40 points is a change')
c=defaultdict(int)
for q in Q:
    k=sorted(q)
    if k[-1]-k[0]<10 or len(k)<6:continue
    m=(k[0]+k[-1])/2;f=lambda t:np.mean([q[i] for i in sorted(k,key=lambda i:abs(i-t))[:2]]);x,y=f(m)-f(k[0]),f(k[-1])-f(m);s=lambda v:'up' if v>40 else 'down' if v<-40 else 'flat';c[s(x)+' then '+s(y)]+=1
n=sum(c.values());print(n,'players',{k:f'{v/n:.0%}' for k,v in sorted(c.items(),key=lambda t:-t[1])})
