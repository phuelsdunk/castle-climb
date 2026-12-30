import glob,sys,numpy as np
from collections import defaultdict
D=sys.argv[1];R=defaultdict(dict)
for f in sorted(glob.glob(D+'/sp/*.txt')):
    for l in open(f):w,s,r=l.split();R[w][s]=int(r)
N=dict(b='bullet',z='blitz',r='rapid',c='classical',d='daily');print(len(R),'players',{N[s]:round(np.mean([p[s] for p in R.values() if s in p])) for s in N})
for a,b in ('bz','zr','br','rc','zc','rd','zd'):
    x=np.array([(p[a],p[b]) for p in R.values() if a in p and b in p],float)
    if len(x)<100:print(N[a],N[b],len(x),'too few');continue
    d=x[:,1]-x[:,0];m=x.mean(1);print(f'{N[a]:7} {N[b]:9} {len(x):6} players  r {np.corrcoef(x.T)[0,1]:.2f}  second minus first by mean level:',[f'{lo}: {np.median(d[(m>=lo)&(m<hi)]):+.0f}' for lo,hi in((0,1000),(1000,1300),(1300,1600),(1600,1900),(1900,2200),(2200,3500)) if ((m>=lo)&(m<hi)).sum()>30],' spread around that',round((np.percentile(d-np.interp(m,[900,1150,1450,1750,2050,2350],[np.median(d[abs(m-c)<150]) if (abs(m-c)<150).sum()>9 else 0 for c in(900,1150,1450,1750,2050,2350)]),84)-np.percentile(d-np.median(d),16))/2))
    if a+b in('bz','zr'): # the second row of GAP in life.js; the first is the line above
        C=(900,1150,1450,1750,2050,2350);B=(0,1000,1300,1600,1900,2200,3500);e=d-np.interp(m,C,[np.median(d[(m>=l)&(m<h)]) for l,h in zip(B,B[1:])]);print('   spread at 700, 1300, 1900, 2400:',[round(float(np.subtract(*np.percentile(e[abs(m-c)<100],[84,16]))/2)) for c in(700,1300,1900,2400)])
t=[(p['b'],p['z'],p['r']) for p in R.values() if all(s in p for s in 'bzr')];t=np.array(t,float);print(len(t),'with all three; correlations\n',np.corrcoef(t.T).round(2))
# do the speeds rise and fall together? same players month by month
M=defaultdict(lambda:defaultdict(list));fs=sorted(glob.glob(D+'/mix/20*.txt'))
for k,f in enumerate(fs):
    for l in open(f,errors='replace'):
        w,s,d,r,n=l.split()
        if s in'bzc':M[(w,s)][k].append((int(r),int(n)))
print(len(fs),'months')
L={k:{m:np.mean([r for r,_ in v]) for m,v in q.items() if len(v)>=3} for k,q in M.items() if len(q)>1}
for a,b in('bz','zc','bc'):
    for g in(1,3,5):
        X=[]
        for (w,s),q in L.items():
            if s!=a or (w,b) not in L:continue
            o=L[(w,b)]
            for m in q:
                if m>0 and m+g in q and m in o and m+g in o:X.append((q[m+g]-q[m],o[m+g]-o[m]));break
        if len(X)>=40:X=np.clip(np.array(X),-300,300);C=np.cov(X.T);print(N[a],N[b],'change over',g,'months:',len(X),'players r',round(np.corrcoef(X.T)[0,1],2),'sd',np.sqrt(np.diag(C)).round(),'moves together (sd)',round(np.sqrt(max(0,C[0,1]))))
