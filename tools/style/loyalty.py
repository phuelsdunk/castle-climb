# how loyal are players to their openings? loyalty.py DIR. Their own chances in a position are the usual ones, spread as Dirichlet(a * usual): a small a means always the same move. log a = by part of the opening and rating, plus something personal. A position counts as often as they get there
import json,sys,numpy as np
from collections import defaultdict
from scipy.special import gammaln
from scipy.optimize import minimize
d=sys.argv[1];O=json.load(open(d+'/ops.json'));Gm=json.load(open(d+'/games.json'));pop=defaultdict(dict)
for k,u,b,n in json.load(open(d+'/pop.json')): pop[k].setdefault(u,{})[b]=n
P=sorted(map(int,O));elo=np.array([np.mean([g[1] for g in Gm[str(p)]]) for p in P]);grid=np.arange(-4,5.01,.25);A=np.exp(grid);part=lambda pl:0 if pl<1 else 1 if pl<2 else 2 if pl<6 else 3
LL=np.zeros((len(P),4,len(grid)))
for j,p in enumerate(P):
    cnt=defaultdict(lambda:defaultdict(int));ply={}
    for gi,h,side,pl,k,u in O[str(p)]: cnt[k][u]+=1;ply[k]=pl
    mean=np.mean([sum(c.values()) for c in cnt.values()])
    for k,c in cnt.items():
        n=sum(c.values())
        if n<2: continue
        o={u:sum(v*np.exp(-((int(b)-elo[j])/170)**2/2) for b,v in t.items()) for u,t in pop.get(k,{}).items()};t=sum(o.values())
        if t<30: continue
        q=np.array([(o.get(u,0)+.02)/(t+.6) for u in c]);m=np.array(list(c.values()))
        LL[j,part(ply[k])]+=n/mean*(gammaln(A)-gammaln(A+n)+(gammaln(A[:,None]*q+m)-gammaln(A[:,None]*q)).sum(1))
z=(np.clip(elo,400,2600)-1400)/600;B=np.c_[np.ones(len(z)),z,z*z];hx,hw=np.polynomial.hermite_e.hermegauss(15);hw=hw/hw.sum()
def nll(v,sel=slice(None)):
    m=B@v[:12].reshape(4,3).T;s=np.exp(v[12]);t=np.zeros((len(P),len(hx)))
    for g in range(4):
        x=np.clip(m[:,g][:,None]+s*hx,-4,4.99);i=((x+4)/.25).astype(int);r=(x+4)/.25-i;l=LL[:,g];t+=np.take_along_axis(l,i,1)*(1-r)+np.take_along_axis(l,i+1,1)*r
    mx=t.max(1);return -(mx+np.log((np.exp(t-mx[:,None])*hw).sum(1)))[sel].sum()
x0=np.r_[-1,0,0,-.5,0,0,0,0,0,0,0,0,-.5];r=minimize(nll,x0,method='Nelder-Mead',options=dict(maxiter=8000,maxfev=8000,adaptive=True));r=minimize(nll,r.x,method='Powell');v=r.x
print('log a by part of the opening (three terms of basis)',v[:12].reshape(4,3).round(3).tolist(),'personal spread',np.exp(v[12]).round(3));print('a at 800, 1400, 2000, 2400:',[[round(float(np.exp(np.dot(v[3*g:3*g+3],[1,(e-1400)/600,((e-1400)/600)**2]))),2) for e in (800,1400,2000,2400)] for g in range(4)])
json.dump({'loyal':v[:12].reshape(4,3).round(3).tolist(),'own':float(np.exp(v[12]).round(3))},open(d+'/loyal.json','w'))
