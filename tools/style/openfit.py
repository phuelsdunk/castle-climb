# do a few numbers catch a player's openings? openfit.py dir fold folds -> chance given to real opening moves of unseen games of unseen players
import json,sys,numpy as np
from collections import defaultdict
from scipy.optimize import minimize
d,fold,folds=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);O=json.load(open(d+'/ops.json'));Gm=json.load(open(d+'/games.json'));pop=defaultdict(dict)
for k,u,b,n in json.load(open(d+'/pop.json')): pop[k].setdefault(u,{})[b]=n
P=sorted(map(int,O));elo={p:np.mean([g[1] for g in Gm[str(p)]]) for p in P};bands=np.arange(600,2601,200)
K={b:np.exp(-((bands-b)/170)**2/2) for b in bands}
node={};opts=[]
def nd(k):
    if k not in node:
        t=pop.get(k,{});c={u:np.array([v.get(int(b),0) for b in bands],float) for u,v in t.items()};node[k]=len(opts);opts.append(c)
    return node[k]
cnt={h:defaultdict(lambda:defaultdict(int)) for h in (0,1)};vis=defaultdict(set);ply={}
for p in P:
    for gi,h,side,pl,k,u in O[str(p)]: i=nd(k);cnt[h][p,i][u]+=1;vis[i].add(p);ply[i]=pl
# chances of the average player, smoothed over ratings
def avg(p,i):
    c=opts[i];w=K[min(2600,max(600,int(round(elo[p]/200)*200)))];o={u:float(v@w) for u,v in c.items()};n=sum(o.values());return o,n
A={}
def pavg(p,i):
    if (p,i) not in A: o,n=avg(p,i);A[p,i]=({u:(c+.02)/(n+.6) for u,c in o.items()},.02/(n+.6))
    return A[p,i]
# nodes in the space: seen by enough players; the moves that are usual there
size=[(len(v),i) for i,v in vis.items() if len(v)>=max(8,len(P)//25)];NB={i:q for q,(_,i) in enumerate(sorted(size,reverse=True)[:400])}
mv={i:[u for u,v in opts[i].items() if v.sum()>.01*sum(x.sum() for x in opts[i].values())] for i in NB};col={};
for i in NB:
    for u in mv[i]: col[i,u]=len(col)
rng=np.random.default_rng(1);per=rng.permutation(P);test=set(per[fold::folds].tolist())
def rows(sel): # sel: [(player, half)]
    r=[];a=[];c=[];y=[];pl=[];q=0;byp=defaultdict(list)
    for h in (0,1):
        for (p,i) in cnt[h]:
            if i in NB: byp[p,h].append(i)
    for p,h in sel:
        for i in byp[p,h]:
            t=pavg(p,i);us=[u for u in mv[i]]
            if len(us)<2: continue
            for u in us: r.append(q);a.append(np.log(t[0][u]));c.append(col[i,u]);y.append(cnt[h][p,i].get(u,0))
            pl.append(p);q+=1
    return np.array(r),np.array(a),np.array(c),np.array(y,float),np.array(pl)
def ll(s,r,y,nq):
    st=np.flatnonzero(np.r_[True,r[1:]!=r[:-1]]);m=np.maximum.reduceat(s,st);e=np.exp(s-m[r]);t=np.add.reduceat(e,st);lp=s-m[r]-np.log(t)[r];tot=np.add.reduceat(y,st);return (y*lp).sum(),y-np.exp(lp)*tot[r]
def fitV(R,k,lv=1.0):
    r,a,c,y,pl=R;ps=np.unique(pl);pi=np.searchsorted(ps,pl)[r];n=len(ps);C=len(col);g0=np.random.default_rng(2);x0=np.r_[.1*g0.standard_normal(C*k),.1*g0.standard_normal(n*k),np.zeros(C)]
    def f(x):
        V=x[:C*k].reshape(C,k);Z=x[C*k:C*k+n*k].reshape(n,k);b=x[-C:];s=a+b[c]+(V[c]*Z[pi]).sum(1);l,g=ll(s,r,y,0);gV=np.zeros((C,k));gZ=np.zeros((n,k))
        for j in range(k): gV[:,j]=np.bincount(c,g*Z[pi,j],C);gZ[:,j]=np.bincount(pi,g*V[c,j],n)
        return -l+lv*(V**2).sum()/2+(Z**2).sum()/2+2*(b**2).sum(),np.r_[(-gV+lv*V).ravel(),(-gZ+Z).ravel(),-np.bincount(c,g,C)+4*b]
    x=minimize(f,x0,jac=True,method='L-BFGS-B',options=dict(maxiter=200)).x;return x[:C*k].reshape(C,k),x[-C:]
def fitZ(R,V,b):
    r,a,c,y,pl=R;ps=np.unique(pl);pi=np.searchsorted(ps,pl)[r];n=len(ps);k=V.shape[1]
    def f(x):
        Z=x.reshape(n,k);l,g=ll(a+b[c]+(V[c]*Z[pi]).sum(1),r,y,0);gZ=np.stack([np.bincount(pi,g*V[c,j],n) for j in range(k)],1);return -l+(Z**2).sum()/2,(-gZ+Z).ravel()
    return dict(zip(ps.tolist(),minimize(f,np.zeros(n*k),jac=True,method='L-BFGS-B',options=dict(maxiter=200)).x.reshape(n,k)))
def chance(p,i,u,V=None,b=None,Z=None,alpha=None):
    t,fl=pavg(p,i)
    if V is not None and i in NB and p in Z:
        us=mv[i];cs=[col[i,x] for x in us];l=np.log([t[x] for x in us]);m=np.exp(l).sum();e=np.exp(l+b[cs]+V[cs]@Z[p]);e*=m/e.sum();t={**t,**dict(zip(us,e))}
    q=t.get(u,fl)
    if alpha is not None: own=cnt[0].get((p,i),{});q=(own.get(u,0)+alpha*q)/(sum(own.values())+alpha)
    return q
tr=[p for p in P if p not in test];te=sorted(test);RT=rows([(p,h) for p in tr for h in (0,1)]);RE=rows([(p,0) for p in te])
def score(**k):
    s=[];q=[]
    for p in te:
        for i,c in byte[p]:
            for u,m in c.items(): x=chance(p,i,u,**k);s.append((p,ply[i],m,np.log(x),x))
    s=np.array(s);w=s[:,2];g=s[:,1]<4;return [round(float((w*s[:,3]).sum()/w.sum()),4),round(float((w*s[:,4]).sum()/w.sum()),4),round(float((w*s[:,3])[g].sum()/w[g].sum()),4)]
byte=defaultdict(list)
for (p,i),c in cnt[1].items():
    if p in test: byte[p].append((i,c))
out={'players':[len(tr),len(te)],'nodes':len(NB),'0':score()}
al=max((1,2,4,8,16),key=lambda a:score(alpha=a)[0]);out['memory']=[al]+score(alpha=al)
for k in (1,2,3,4,6,8,12,16):
    V,b=fitV(RT,k);Z=fitZ(RE,V,b);out[str(k)]=score(V=V,b=b,Z=Z);out[f'{k}+memory']=score(V=V,b=b,Z=Z,alpha=al)
json.dump(out,open(f'{d}/open.{fold}.json','w'));print(json.dumps(out))
