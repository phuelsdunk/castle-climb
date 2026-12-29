# how many numbers does style need? dims.py dir fold folds [share of positions]
import os;os.environ.setdefault('OPENBLAS_NUM_THREADS','2')
import sys;exec(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/stylefit.py').read())
fold,folds=int(sys.argv[2]),int(sys.argv[3]);share=float(sys.argv[4]) if len(sys.argv)>4 else 1
per=np.random.default_rng(5).permutation(nP);te=np.zeros(nP,bool);te[per[fold::folds]]=True
use=np.array(M[:,9]<=np.quantile(M[:,9],share));tr=~te[pi];a=~te
cf=f'{d}/W.{fold}.{folds}.{share}.npy';W=np.load(cf) if os.path.exists(cf) else base(np.flatnonzero(tr&use));np.save(cf,W);s0=score0(W);_,l0=probs(s0)
Ga,Ha=evidence(s0,tr&use&(half==0));Gb,Hb=evidence(s0,tr&use&(half==1));f=tune(Ga[a],Ha[a],Gb[a],Hb[a]);G1,H1=(Ga+Gb)/f,(Ha+Hb)/f;G2,H2=[x/f for x in evidence(s0,te[pi]&use&(half==0))];ev=te[pi]&(half==1);band=np.clip(np.round(pelo/200)*200,600,2600)
sty=np.arange(DS)>=10;T0=__import__('time').time();out={'n':[int(use.sum()),int((~te).sum()),int(te.sum()),int(ev.sum())]}
def test(L):
    m,_=post(L,G2,H2);_,l=probs(shift(s0,L,m));dl=l-l0;pp=np.bincount(pi[ev],dl[ev],nP)[te]/np.maximum(1,np.bincount(pi[ev],minlength=nP)[te])
    q=lambda a,b:round(float(dl[ev&(elo>=a)&(elo<b)].mean())*1000,2);return [round(float(dl[ev].mean())*1000,2),round(float(pp.std()/len(pp)**.5)*1000,2),q(0,1200),q(1200,1800),q(1800,2300),q(2300,9999)]
# with all 38 features, and with the 28 that aren't about how good a move is
for name,idx in (('all',np.arange(DS)),('style',np.flatnonzero(sty))):
    g,h=G1[~te][:,idx],H1[~te][:,idx][:,:,idx]
    S=full(g,h)
    for k in (1,2,3,4,5,6,8,10,14,len(idx)):
        l=em(g,h,k,60,S=S);L=np.zeros((DS,k));L[idx]=l;out[f'{name} {k}']=test(L)
out['sec']=round(__import__('time').time()-T0);json.dump(out,open(f'{d}/dims.{fold}.{share}.{os.environ.get("RIDGE","1")}.json','w'));print(json.dumps(out))
