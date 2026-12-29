# do style in later moves and openings belong together, what are the strongest directions, are they stable
import os,sys;exec(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/stylefit.py').read())
W=np.load(d+'/W.npy');s0=score0(W);_,l0=probs(s0);TR=tune(*evidence(s0,half==0),*evidence(s0,half==1));print('trust',TR);Gm=json.load(open(d+'/games.json'));pace=json.load(open(d+'/pace.json'));pc=dict(zip(pace['ids'],pace['pace']))
def sh(p,s,need,want):
    l=[g[3].split() for g in Gm[str(p)] if g[0]==s];l=[m[s]==want for m in l if need is None or m[0]==need];return np.mean(l) if len(l)>=10 else np.nan
tg={'White e4':(0,None,'e4'),'White d4':(0,None,'d4'),'Black e5 v e4':(1,'e4','e5'),'Black c5 v e4':(1,'e4','c5'),'Black d5 v d4':(1,'d4','d5')};T={n:np.array([sh(p,*a) for p in P]) for n,a in tg.items()};T['pace']=np.array([pc.get(int(p),np.nan) for p in P],float)
r=np.random.default_rng(0);Q=np.c_[pelo/1000,(pelo/1000)**2];folds=[r.permutation(nP)%5 for _ in range(6)]
def r2(F,y,f):
    ok=np.flatnonzero(~np.isnan(y));h=np.zeros(nP)
    for q in range(5):
        a=ok[f[ok]!=q];b=ok[f[ok]==q];mu=F[a].mean(0);s=F[a].std(0)+1e-9;Z=(F-mu)/s;m=y[a].mean();h[b]=m+Z[b]@np.linalg.solve(Z[a].T@Z[a]+60*np.eye(F.shape[1]),Z[a].T@(y[a]-m))
    return 1-((y[ok]-h[ok])**2).mean()/y[ok].var()
def z_of(rows):
    G,H=[x/TR for x in evidence(s0,rows)];S=full(G,H);return (np.linalg.inv(np.linalg.inv(S)+H)@G[:,:,None])[:,:,0],S
for c,nm in ((1,'Black'),(0,'White'),(None,'both')):
    z,S=z_of(np.ones(N,bool) if c is None else side==c)
    for n,y in T.items():
        a=[r2(np.c_[z,Q],y,f) for f in folds];b=[r2(Q,y,f) for f in folds];zz=[r2(np.c_[z[r.permutation(nP)],Q],y,f) for f in folds]
        print(f'later moves as {nm} -> {n}: extra explained {100*np.mean(np.subtract(a,b)):.1f}% (range {100*np.min(np.subtract(a,b)):.1f}..{100*np.max(np.subtract(a,b)):.1f}), shuffled {100*np.mean(np.subtract(zz,b)):.1f}%, rating alone {100*np.mean(b):.1f}%',flush=True)
# directions: names, and agreement between two separate groups of players
G,H=[x/TR for x in evidence(s0,np.ones(N,bool))];Hm=H.mean(0)+1e-6*np.eye(DS);e,U=np.linalg.eigh(Hm);h=U@np.diag(e**.5)@U.T;hi=U@np.diag(e**-.5)@U.T
S=full(G,H);w,V=np.linalg.eigh(h@S@h);w,V=w[::-1],V[:,::-1];print('share of spread per direction',np.round(w/w.sum(),3)[:14],'total',w.sum(),'effective number',round(w.sum()**2/(w**2).sum(),1))
for i in range(6): q=(h@V[:,i])/np.sqrt(np.diag(Hm));o=np.argsort(-abs(q));print(i+1,[(SF[j],round(float(q[j]),2)) for j in o[:7]])
R=[]
for t in range(10):
    g=r.permutation(nP)<nP//2;Vs=[]
    for a in (g,~g): x,y=np.linalg.eigh(h@full(G[a],H[a],80)@h);Vs.append(y[:,::-1])
    R.append([(np.linalg.norm(Vs[0][:,:k].T@Vs[1][:,:k])**2)/k for k in (1,2,3,4,6,8,10,14)])
print('overlap of the first k directions between two groups, k=1,2,3,4,6,8,10,14',np.round(np.mean(R,0),2),'chance',np.round(np.array([1,2,3,4,6,8,10,14])/DS,2))
