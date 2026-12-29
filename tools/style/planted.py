import sys;exec(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/stylefit.py').read())
W=np.load(d+'/W.npy');s0=score0(W);p0,l0=probs(s0);np.save(d+'/W.npy',W)

r=np.random.default_rng(3);L=r.standard_normal((DS,3))*.08;L[:6]=0;Z=r.standard_normal((nP,3))
for name,s in (('planted 3 numbers',shift(s0,L,Z)),('planted none',s0)):
    g=s+r.gumbel(size=len(s));mx=np.maximum.reduceat(g,st);ch=np.flatnonzero(g==mx[seg]);_,b=probs(s0);a=np.arange(nP)<574;e=(~a)[pi]&(half==1);tr=a[pi]
    Ga,Ha=evidence(s0,tr&(half==0));Gb,Hb=evidence(s0,tr&(half==1));f=tune(Ga[a],Ha[a],Gb[a],Hb[a]);G1,H1=(Ga+Gb)/f,(Ha+Hb)/f;G2,H2=[x/f for x in evidence(s0,(~a)[pi]&(half==0))];S=full(G1[a],H1[a],80)
    print(name,'trust',f,'spread found',np.trace(S).round(3),'true',(L**2).sum().round(3) if '3' in name else 0,'best possible x1000',round(1000*(probs(s)[1]-b)[e].mean(),2),'gain:',end=' ')
    for k in (1,2,3,4,6,10):
        l=em(G1[a],H1[a],k,40,S=S);m,_=post(l,G2,H2);print(k,round(1000*(probs(shift(s0,l,m))[1]-b)[e].mean(),2),end='; ')
    print(flush=True)
