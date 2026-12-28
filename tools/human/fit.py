# the weights of human.js: fit.py data [how the clock counts]. With a clock there is a fourth term, for how little time is left; low() in human.js is the same formula
import json,sys,numpy as np
from scipy.optimize import minimize
d=sys.argv[1];j=json.load(open(d+'/M.json'));F=j['F'];M=j['M'];X=np.fromfile(d+'/X.f32',dtype=np.float32).reshape(-1,len(F)).astype(np.float64)
n=np.array([m[0] for m in M]);st=np.r_[0,np.cumsum(n)[:-1]];ch=st+np.array([m[1] for m in M]);elo=np.array([m[2] for m in M]);te=np.array([m[3] for m in M])==1
T=float(sys.argv[2]) if len(sys.argv)>2 else 0;sec=np.array([m[7] if len(m)>7 else 999 for m in M]);low=np.clip(1-np.log1p(sec)/np.log1p(T),0,1) if T else None
z=(np.clip(elo,400,2600)-1400)/600;B=np.c_[np.ones_like(z),z,z*z];B=np.c_[B,low] if T else B;K=B.shape[1];seg=np.repeat(np.arange(len(M)),n)
band=np.clip(np.round(elo/200)*200,400,2400).astype(int);cnt={b:((band==b)&~te).sum() for b in set(band)};wt=np.where(te,0,1.0)
def pr(W):
    s=(X*(B@W.T)[seg]).sum(1);m=np.maximum.reduceat(s,st);e=np.exp(s-m[seg]);t=np.add.reduceat(e,st);return e/t[seg],s[ch]-m-np.log(t)
L=2.0
def f(w):
    W=w.reshape(len(F),K);p,ll=pr(W);r=-p*wt[seg];r[ch]+=wt;g=np.zeros_like(W);rx=X*r[:,None]
    for k in range(K): g[:,k]=(rx*B[seg,k][:,None]).sum(0)
    return -(ll*wt).sum()+L*(W**2).sum()/2,(-g+L*W).ravel()
r=minimize(f,np.zeros(len(F)*K),jac=True,method='L-BFGS-B',options=dict(maxiter=250));W=r.x.reshape(-1,K);p,ll=pr(W)
print('fit',r.nit,r.message);base=np.array([m[5] for m in M]);best=np.maximum.reduceat(p,st)
loss=X[:,3];hum=loss[ch];exp=np.add.reduceat(p*loss,st);top=p[ch]>=best-1e-12;bl=np.add.reduceat(p*(loss>.15),st)
print('rating  test n | chance given to the real move: new  old | top guess right | average win-chance lost: people  model | blunders: people  model')
for b in sorted(cnt):
    q=te&(band==b);o=q&(base>=0);print(f'{b:5} {q.sum():6} | {p[ch][q].mean():.3f}  {base[o].mean() if o.sum() else float("nan"):.3f} | {top[q].mean():.3f} | {hum[q].mean():.4f} {exp[q].mean():.4f} | {(hum[q]>.15).mean():.3f} {bl[q].mean():.3f}')
if T:
    for a,b in ((0,5),(5,10),(10,20),(20,40),(40,90),(90,9999)):
        q=te&(sec>=a)&(sec<b)
        if q.sum(): print(f'seconds {a:3}-{b:4} {q.sum():6} | {p[ch][q].mean():.3f} | {hum[q].mean():.4f} {exp[q].mean():.4f} | {(hum[q]>.15).mean():.3f} {bl[q].mean():.3f} | log {ll[q].mean():.3f}')
print('train',p[ch][~te].mean(),'test',p[ch][te].mean(),'loglik',ll[~te].mean(),ll[te].mean())
json.dump(np.round(W,3).tolist(),open(d+'/W.json','w'))
for i,k in enumerate(F): print(k,np.round([W[i][:3]@[1,a,a*a] for a in (-1.33,-.67,0,.67,1.33)],2))
