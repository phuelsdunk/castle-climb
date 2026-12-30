# WALK, FORM, LAST and K of life.js: fit.py folder (the one of an.py). A simulation on the same days and numbers of games as the real players: hidden level (random walk + drift), form (comes back), rating (follows results, with luck)
import sys,os,io,contextlib,numpy as np,re
from scipy.optimize import minimize
src=open(os.path.dirname(os.path.abspath(__file__))+'/an.py').read();i=src.index("print('\\nspread");
exec(src[:i]);rest=src[i:];real=sorted(P,key=lambda p:p.tobytes());rng0=np.random.default_rng(1)
sub=[real[i] for i in rng0.permutation(len(real))[:2600]];N=len(sub);M=max(map(len,sub))
D=np.zeros((N,M));C=np.zeros((N,M));ok=np.zeros((N,M),bool);r0=np.array([p[:10,1].mean() for p in sub])
for i,p in enumerate(sub):D[i,:len(p)]=p[:,0];C[i,:len(p)]=p[:,2];ok[i,:len(p)]=1
S=174
def drift(L):return np.interp(L,[1000,1100,1300,1500,1700,3000],[65,59,29,7,0,0])/365
def sim(K,sf,tau,rw,seed=2,dr=1):
    g=np.random.default_rng(seed);L=r0.copy();f=g.normal(0,sf,N);r=L+f+g.normal(0,np.sqrt(K*S/2),N);R=np.zeros((N,M));R[:,0]=r
    for t in range(1,M):
        dt_=np.where(ok[:,t],D[:,t]-D[:,t-1],0);z=g.normal(size=(3,N));L=L+dr*drift(L)*dt_+rw*np.sqrt(dt_/365)*z[0];a=np.exp(-dt_/tau);f=f*a+sf*np.sqrt(1-a*a)*z[1];b=np.exp(-K*C[:,t]/(4*S));r=np.where(ok[:,t],(L+f)+(r-L-f)*b+np.sqrt(K*S/2*(1-b*b))*z[2],r);R[:,t]=r
    return R
H=[(1,1),(2,3),(6,8),(13,15),(28,32),(56,64),(110,130),(170,190),(260,280),(350,380)]
J=[]
for lo,hi in H:
    A=[];B=[];I=[];W=[]
    for i,p in enumerate(sub):
        d=p[:,0];k=np.searchsorted(d,d+lo);j=np.flatnonzero(k<len(d));k=k[j];g=d[k]-d[j]<=hi;j,k=j[g],k[g]
        if len(j):I.append(np.full(len(j),i));A.append(j);B.append(k);W.append(np.full(len(j),1/len(j)))
    J.append(tuple(map(np.concatenate,(I,A,B,W))))
def vg(R):return np.array([np.sqrt((w*np.clip(R[i,b]-R[i,a],-400,400)**2).sum()/w.sum()) for i,a,b,w in J])
X=np.zeros((N,M))
for i,p in enumerate(sub):X[i,:len(p)]=p[:,1]
t=vg(X);print('real',t.round())
def loss(v):K,sf,tau,rw=np.exp(v);return ((np.log(vg(sim(K,sf,tau,rw)))-np.log(t))**2).sum()+(np.log(K/20)/3)**2*.01
o=minimize(loss,np.log([24,40,20,55]),method='Nelder-Mead',options=dict(maxfev=90,initial_simplex=np.log([[24,40,20,55],[36,40,20,55],[24,25,20,55],[24,40,40,55],[24,40,20,35]])));K,sf,tau,rw=np.exp(o.x)
print('best: K %.0f, form sd %.0f lasting %.0f days, walk %.0f points a year'%(K,sf,tau,rw),'fit',o.fun);R=sim(K,sf,tau,rw,9);print('model',vg(R).round(),'\nno walk',vg(sim(K,sf,tau,.01,9)).round())
def show(R):
    global P;P=[np.c_[p[:,0],np.rint(R[i,:len(p)]).astype(int),p[:,2]] for i,p in enumerate(sub)];b=io.StringIO()
    with contextlib.redirect_stdout(b):exec(rest,globals())
    s=b.getvalue();s=s[s.index('average change'):];print(re.sub(r'\n3 months.*\n6 months.*','',s))
print('--- REAL');show(X);print('--- MODEL');show(R)
