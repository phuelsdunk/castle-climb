# do a player's openings as White and as Black belong together? together.py DIR
import sys,json,numpy as np
G=json.load(open(sys.argv[1]+'/games.json'));ids=sorted(map(int,G));elo=np.array([np.mean([g[1] for g in G[str(p)]]) for p in ids])/1000
C={'W':(0,None,['e4','d4','c4','Nf3','other']),'Be4':(1,'e4',['e5','c5','e6','c6','d5','d6','g6','other']),'Bd4':(1,'d4',['d5','Nf6','e6','f5','g6','other'])}
S={}
for n,(s,need,ms) in C.items():
    v=[]
    for p in ids:
        l=[g[3].split() for g in G[str(p)] if g[0]==s];l=[m[s] for m in l if need is None or m[0]==need];c=np.array([sum(x==m for x in l) for m in ms[:-1]],float);v.append(np.r_[c,len(l)-c.sum()])
    S[n]=np.array(v)
f=np.random.default_rng(0).integers(0,5,len(ids));R=np.c_[elo,elo**2]
from scipy.optimize import minimize
def fit(F,Y,F2): # chances of each choice from features
    mu,sd=F.mean(0),F.std(0)+1e-9;A=np.c_[np.ones(len(F)),(F-mu)/sd];B=np.c_[np.ones(len(F2)),(F2-mu)/sd];y=Y/np.maximum(1,Y.sum(1,keepdims=True));ok=(Y.sum(1)>0)[:,None]
    def g(w):
        W=w.reshape(A.shape[1],-1);s=A@W;s-=s.max(1,keepdims=True);p=np.exp(s);p/=p.sum(1,keepdims=True);return -(ok*y*np.log(p+1e-12)).sum()+2*(W[1:]**2).sum(),(A.T@(ok*(p-y))+np.r_[np.zeros((1,W.shape[1])),4*W[1:]]).ravel()
    W=minimize(g,np.zeros(A.shape[1]*Y.shape[1]),jac=True,method='L-BFGS-B').x.reshape(A.shape[1],-1);s=B@W;p=np.exp(s-s.max(1,keepdims=True));return p/p.sum(1,keepdims=True)
sh={n:v/np.maximum(1,v.sum(1,keepdims=True)) for n,v in S.items()}
for t in C:
    oth=np.c_[tuple(sh[n] for n in C if n!=t)];Y=S[t];o={}
    for nm,F in (('rating',R),('rating + other openings',np.c_[R,oth])):
        P=np.zeros(Y.shape)
        for q in range(5): P[f==q]=fit(F[f!=q],Y[f!=q],F[f==q])
        w=Y/np.maximum(1,Y.sum(1,keepdims=True));k=Y.sum(1)>0;o[nm]=round(float((w*np.log(P+1e-12)).sum(1)[k].mean()),3)
    w=sh[t];k=Y.sum(1)>0;o['own shares (ceiling)']=round(float((w*np.log(w+1e-12)).sum(1)[k].mean()),3);print(t,o)
print('average shares',{n:dict(zip(C[n][2],np.round(sh[n].mean(0),2).tolist())) for n in C})
