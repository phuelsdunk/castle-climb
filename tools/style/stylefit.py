# personal move weights: per-player evidence around the average player, then a k-dimensional space by EM. stylefit.py dir
import os,json,sys,numpy as np
from scipy.optimize import minimize
d=sys.argv[1];rng=np.random.default_rng(0)
Ms=[];Xs=[];F=None
for q in range(4):
    j=json.load(open(f'{d}/M.{q}.json'));F=j['F'];Ms+=j['M'];Xs.append(np.fromfile(f'{d}/X.{q}.f32',dtype=np.float32).reshape(-1,len(F)))
X=np.concatenate(Xs).astype(np.float32);del Xs;M=np.array(Ms,float);n=M[:,0].astype(int);st=np.r_[0,np.cumsum(n)[:-1]];ch=st+M[:,1].astype(int);elo=M[:,2];half=M[:,3].astype(int);sec=M[:,6];pid=M[:,7].astype(int);side=M[:,8].astype(int)
N=len(M);D=len(F);seg=np.repeat(np.arange(N),n)
low=np.clip(1-np.log1p(sec)/np.log1p(90),0,1);z=(np.clip(elo,400,2600)-1400)/600;B0=np.c_[np.ones(N),z,z*z,low]
sd=np.sqrt(np.mean((X-(np.add.reduceat(X,st)/n[:,None])[seg])**2,0));X/=sd   # one unit = the usual spread within a position
SI=np.array([i for i,x in enumerate(F) if x not in ('mate1','mated','under','queen','undo')]);XS=np.clip(X[:,SI],-4,4);SF=[F[i] for i in SI];DS=len(SI)
P=np.unique(pid);pi=np.searchsorted(P,pid);nP=len(P);pelo=np.bincount(pi,elo)/np.bincount(pi)
def probs(s):
    m=np.maximum.reduceat(s,st);e=np.exp(s-m[seg]);t=np.add.reduceat(e,st);return e/t[seg],s[ch]-m-np.log(t)
def base(rows): # average weights by rating and clock, refitted on these positions
    w=np.zeros(N);w[rows]=1
    Bs=B0[seg].astype(np.float32)
    def f(v):
        W=v.reshape(D,4);p,ll=probs(np.einsum('ij,ij->i',X@W.astype(np.float32),Bs).astype(float));r=-p*w[seg];r[ch]+=w;g=(X.T@(r[:,None].astype(np.float32)*Bs)).astype(float);return -(ll*w).sum()+(W**2).sum()/2,(-g+W).ravel()
    o=minimize(f,np.zeros(D*4),jac=True,method='L-BFGS-B',options=dict(maxiter=150));return o.x.reshape(D,4)
def evidence(s0,rows): # gradient and curvature of each player's likelihood at the average weights
    p,_=probs(s0);keep=np.zeros(N,bool);keep[rows]=True;mu=np.add.reduceat(XS*p[:,None],st);G=np.zeros((nP,DS));np.add.at(G,pi[keep],(XS[ch]-mu)[keep])
    H=np.zeros((nP,DS,DS));mk=keep[seg];ps=pi[seg]
    o=np.argsort(ps[mk],kind='stable');Y=(XS*np.sqrt(p)[:,None])[mk][o];c=np.r_[0,np.cumsum(np.bincount(ps[mk],minlength=nP))]
    mo=np.argsort(pi[keep],kind='stable');U=mu[keep][mo];cu=np.r_[0,np.cumsum(np.bincount(pi[keep],minlength=nP))]
    for a in range(nP): y=Y[c[a]:c[a+1]];u=U[cu[a]:cu[a+1]];H[a]=y.T@y-u.T@u
    return G,H
def post(L,G,H): # style values of players, L: D x k
    k=L.shape[1];C=np.linalg.inv(np.eye(k)+L.T@(H@L));return (C@(G@L)[:,:,None])[:,:,0],C
def full(G,H,it=150): # the whole spread of players over all features
    D=G.shape[1];S=.01*np.eye(D)
    for _ in range(it):
        C=np.linalg.inv(np.linalg.inv(S)+H);m=(C@G[:,:,None])[:,:,0];S=C.mean(0)+m.T@m/len(G)+1e-7*np.eye(D)
    return S
def em(G,H,k,it=60,ridge=float(os.environ.get("RIDGE","1")),S=None): # weights of a player = L z, z standard normal; starts at the k strongest directions, as seen in the moves
    D=G.shape[1];S=full(G,H) if S is None else S;Hm=H.mean(0)+1e-6*np.eye(D);e,U=np.linalg.eigh(Hm);h=U@np.diag(e**.5)@U.T;hi=U@np.diag(e**-.5)@U.T;w,V=np.linalg.eigh(h@S@h);L=hi@V[:,::-1][:,:k]*np.sqrt(np.maximum(w[::-1][:k],1e-9))
    HF=H.reshape(len(G),-1)
    for _ in range(it if k<D else 0):
        m,C=post(L,G,H);E=C+m[:,:,None]*m[:,None,:];A=(HF.T@E.reshape(len(G),-1)).reshape(D,D,k,k).transpose(0,2,1,3).reshape(D*k,D*k)+ridge*np.eye(D*k);L=np.linalg.solve(A,(G.T@m).ravel()).reshape(D,k)
    return L
def shift(l0s,L,m): return l0s+np.einsum('ij,ij->i',XS@L.astype(np.float32),m[pi].astype(np.float32)[seg]) # scores with the players' own weights
def tune(Ga,Ha,Gb,Hb): # how far one move may be trusted: learnt on one half of the training players' games, judged on the other
    best=None
    for f in (1,1.25,1.6,2,3,5):
        S=full(Ga/f,Ha/f,60);C=np.linalg.inv(np.linalg.inv(S)+Ha/f);m=(C@(Ga/f)[:,:,None])[:,:,0];v=(Gb*m).sum()-.5*np.einsum('pi,pij,pj',m,Hb,m)
        if best is None or v>best[0]: best=(v,f)
    return best[1]
def score0(W): return np.einsum('ij,ij->i',X@W.astype(np.float32),B0[seg].astype(np.float32)).astype(float)
