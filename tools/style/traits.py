# loyalty and pace: are they stable per player (odd games against even games), and do they change with rating?
import json,sys,numpy as np
from collections import Counter,defaultdict
d=sys.argv[1];G=json.load(open(d+'/games.json'));P=json.load(open(d+'/pos.json'));ids=sorted(map(int,G));elo=np.array([np.mean([g[1] for g in G[str(p)]]) for p in ids])
def sim(l): # chance that two games of this player start the same way
    c=Counter(l);n=len(l);return sum(v*(v-1) for v in c.values())/(n*(n-1)) if n>=10 else np.nan
def part(v): b=np.c_[np.ones(len(elo)),elo/1000,(elo/1000)**2];ok=~np.isnan(v);w=np.linalg.lstsq(b[ok],v[ok],rcond=None)[0];return v-b@w
def rel(a,b): ok=~(np.isnan(a)|np.isnan(b));r=np.corrcoef(part(a)[ok],part(b)[ok])[0,1];return round(r,3),int(ok.sum())
def bybands(v): return {f'{a}-{b}':round(float(np.nanmean(v[(elo>=a)&(elo<b)])),3) for a,b in ((0,1100),(1100,1500),(1500,1900),(1900,2300),(2300,3500))}
def lines(p,side,k,h=None): return [' '.join(g[3].split()[side:2*k:2]) for i,g in enumerate(G[str(p)]) if g[0]==side and (h is None or i%2==h)]
for side,nm in ((0,'White'),(1,'Black')):
    for k in (1,3): 
        A=[np.array([sim(lines(p,side,k,h)) for p in ids],float) for h in (0,1)];print('loyalty',nm,'own first',k,'moves: split-half',rel(*A),bybands((A[0]+A[1])/2))
def share(p,h,f): l=[f(g[3].split()) for i,g in enumerate(G[str(p)]) if i%2==h];l=[x for x in l if x is not None];return np.mean(l) if len(l)>=8 else np.nan
for nm,f0 in (('e4 as White',lambda s,m:None if s else m[0]=='e4'),('d4 as White',lambda s,m:None if s else m[0]=='d4'),('e5 against e4',lambda s,m:(m[1]=='e5') if s and m[0]=='e4' else None),('c5 against e4',lambda s,m:(m[1]=='c5') if s and m[0]=='e4' else None),('d5 against d4',lambda s,m:(m[1]=='d5') if s and m[0]=='d4' else None)):
    A=[]
    for h in (0,1):
        o=[]
        for p in ids:
            l=[f0(g[0],g[3].split()) for i,g in enumerate(G[str(p)]) if i%2==h];l=[x for x in l if x is not None];o.append(np.mean(l) if len(l)>=8 else np.nan)
        A.append(np.array(o,float))
    v=(A[0]+A[1])/2;print('choice',nm,'split-half',rel(*A),'players who nearly always/never:',round(float(np.mean((v>.9)|(v<.1))),2))
# pace: seconds spent, compared with others at the same clock, time left and part of the game
r=[]
for x in P:
    g=G[str(x[9])][x[7]];b,i=map(int,g[4].split('+'));r.append((x[9],x[5],b,i,x[8],max(0,x[8]-x[11]+i),x[6]))
r=np.array(r,float);t=np.log1p(r[:,5]);q=np.minimum(9,(10*r[:,4]/r[:,2]).astype(int));e=dict(zip(ids,elo));cell=defaultdict(list)
for j in range(len(r)): cell[r[j,2],r[j,3],q[j],min(5,int(r[j,6]//15))].append(j)
res=np.zeros(len(r))
for c in cell.values(): res[c]=t[c]-t[c].mean()
A=[np.array([res[(r[:,0]==p)&(r[:,1]==h)].mean() for p in ids]) for h in (0,1)];print('pace split-half',rel(*A),'by rating (log seconds)',bybands((A[0]+A[1])/2),'spread between players',round(float(part((A[0]+A[1])/2).std()),3))
json.dump({'ids':ids,'pace':((A[0]+A[1])/2).tolist()},open(d+'/pace.json','w'))
