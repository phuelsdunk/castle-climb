# the most these features could gain with endless games per player, from how far the two halves of each player's games agree
import sys;exec(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/stylefit.py').read())
W=np.load(d+'/W.npy') if os.path.exists(d+'/W.npy') else base(np.arange(N));np.save(d+'/W.npy',W);s0=score0(W);_,l0=probs(s0)
(G0,H0),(G1,H1)=[evidence(s0,half==h) for h in (0,1)];n0,n1=[np.bincount(pi[half==h],minlength=nP) for h in (0,1)];ok=(n0>10)&(n1>10)
np.savez(d+'/ev.npz',G0=G0,H0=H0,G1=G1,H1=H1,n0=n0,n1=n1,pelo=pelo,P=P)
Hm=(H0+H1)[ok].sum(0)/(n0+n1)[ok].sum()+1e-6*np.eye(DS);e,U=np.linalg.eigh(Hm);hi=U@np.diag(e**-.5)@U.T
def ceil(ix,sel): # per move: half of the spread, seen through the moves
    J=np.linalg.inv(np.linalg.cholesky(Hm[np.ix_(ix,ix)]));a=G0[sel][:,ix]@J.T/n0[sel][:,None];b=G1[sel][:,ix]@J.T/n1[sel][:,None];v=(a*b).sum(1);return a,b,v
q=np.flatnonzero(SI<10);y=np.flatnonzero(SI>=10);rng=np.random.default_rng(0);print('loglik',round(l0.mean(),4),'positions',N)
for nm,ix in (('all',np.arange(DS)),('about how good a move is',q),('style only',y)):
    a,b,v=ceil(ix,ok);sh=[(a*b[rng.permutation(len(b))]).sum(1).mean() for _ in range(200)];C=(a.T@b/len(a));C=(C+C.T)/2;w=np.linalg.eigvalsh(C)[::-1]
    print(nm,'ceiling x1000',round(500*v.mean(),2),'+-',round(500*v.std()/len(v)**.5,2),'shuffled',round(500*np.mean(sh),2),'+-',round(500*np.std(sh),2),'| by rating',{r:(round(500*v[(pelo[ok]>=r[0])&(pelo[ok]<r[1])].mean(),1)) for r in ((0,1100),(1100,1500),(1500,1900),(1900,2300),(2300,3500))});nz=np.array([np.linalg.eigvalsh((lambda c:(c+c.T)/2)(a.T@b[rng.permutation(len(b))]/len(a)))[::-1] for _ in range(100)]);print('   strongest directions x1000',np.round(500*w[:10],2),'| chance alone up to',np.round(500*np.quantile(nz,.95,0)[:10],2))
