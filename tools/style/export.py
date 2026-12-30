# the numbers for human-style.js: export.py DIR -> DIR/style.json. The 10 directions, how strong they are at each rating, and which mix of them is really strength
import sys,os;exec(open(os.path.dirname(os.path.abspath(__file__))+'/stylefit.py').read())
K=10;W=np.load(d+'/W.npy');s0=score0(W)
(Ga,Ha),(Gb,Hb)=[evidence(s0,half==h) for h in (0,1)];f=tune(Ga,Ha,Gb,Hb);G,H=(Ga+Gb)/f,(Ha+Hb)/f
def scales(G,H,L,sel): # how much more or less players of some ratings differ from each other: the most likely size of the spread
    c=np.arange(0,2.05,.1);v=[]
    for x in c: M=np.eye(L.shape[1])+x*x*np.einsum('di,pde,ej->pij',L,H[sel],L);g=x*G[sel]@L;v.append((.5*np.einsum('pi,pi->p',g,np.linalg.solve(M,g[:,:,None])[:,:,0])-.5*np.linalg.slogdet(M)[1]).sum())
    return c[int(np.argmax(v))],np.array(v)-max(v)
mids=np.array([700,1000,1300,1600,1900,2200,2500]);near=lambda e:abs(pelo-e)<=200
def curve(G,H,L,a): # smooth in the rating, like everything in human.js
    y=[scales(G,H,L,a&near(e))[0] for e in mids];z=(mids-1400)/600;return np.polyfit(z,y,2)[::-1],y
def size(c,e): z=(np.clip(e,400,2600)-1400)/600;return np.maximum(.1,c[0]+c[1]*z+c[2]*z*z)
# does the size by rating help on players it has not seen?
per=np.random.default_rng(5).permutation(nP);dl=[]
for q in range(3):
    te=np.zeros(nP,bool);te[per[q::3]]=True;L=em(G[~te],H[~te],K);c,_=curve(G,H,L,~te);g,h=Ga/f,Ha/f;r=[]
    for sz in (np.ones(nP),size(c,pelo)):
        m=sz[:,None]*np.stack([np.linalg.solve(np.eye(K)+sz[p]**2*L.T@h[p]@L,sz[p]*L.T@g[p]) if te[p] else np.zeros(K) for p in range(nP)]);e=te[pi]&(half==1);r.append((probs(shift(s0,L,m))[1]-probs(s0)[1])[e].mean()*1000)
    dl.append(r)
print('gain on unseen players x1000, one size and size by rating',np.round(dl,2).tolist())
L=em(G,H,K);c,y=curve(G,H,L,np.ones(nP,bool));print('trust',f,'size at',dict(zip(mids.tolist(),y)),'curve',c.round(3))
# Which mix of the 10 makes a player stronger or weaker (loss: chance to win given away, at depth 8)? That mix is taken out of every style, because strength belongs to the rating. fix: what is left on average, in rating points
i8=F.index('loss8');rng=np.random.default_rng(0);Z=rng.standard_normal((60,K));E=np.arange(600,2601,200);zE=(E-1400)/600;T=[]
for e in E:
    c0=np.flatnonzero(abs(elo-e)<150);c0=rng.permutation(c0)[:2000];ix=np.concatenate([np.arange(st[i],st[i]+n[i]) for i in c0]);sg=np.repeat(np.arange(len(c0)),n[c0]);t0=np.r_[0,np.cumsum(n[c0])[:-1]];x=X[ix];xs=XS[ix];loss=x[:,i8]*sd[i8];lo=low[c0]
    def el(s,loss=loss,sg=sg,t0=t0,m0=len(c0)): m=np.maximum.reduceat(s,t0);p=np.exp(s-m[sg]);return ((p*loss)/np.add.reduceat(p,t0)[sg]).sum()/m0
    b=[(x@W[:,:3].astype(np.float32))@np.array([1,q,q*q],np.float32)+(x@W[:,3].astype(np.float32))*lo[sg] for q in ((g-1400)/600 for g in (e-100,e,e+100))];a0=[el(q) for q in b];step=(a0[0]-a0[2])/200;V=xs@(L*size(c,e)).astype(np.float32);T.append((b[1],a0[1],step,V,el))
raw=[np.array([(el(b+V@z.astype(np.float32))-a)/s for z in Z]) for b,a,s,V,el in T];gr=np.array([np.linalg.lstsq(np.c_[np.ones(len(Z)),Z],r,rcond=None)[0][1:] for r in raw]);C=np.polyfit(zE,gr,2)[::-1].T;rest=[]
for (b,a,s,V,el),z,r,e in zip(T,zE,raw,E):
    g=C@np.array([1,z,z*z]);Zp=Z-np.outer(Z@g,g)/(g@g);q=np.array([(el(b+V@y.astype(np.float32))-a)/s for y in Zp]);rest.append(q.mean());print(e,'rating points too weak: before',r.mean().round(),'+-',r.std().round(),'after',q.mean().round(),'+-',q.std().round())
fix=np.polyfit(zE,rest,2)[::-1]
json.dump({'trust':f,'F':SF,'sd':sd[SI].round(4).tolist(),'L':(L/sd[SI][:,None]).round(3).tolist(),'size':c.round(3).tolist(),'strong':C.round(1).tolist(),'fix':fix.round(1).tolist()},open(d+'/style.json','w'))
