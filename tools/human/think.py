# how long people think: think.py games start+increment out.json. For three groups of ratings (around 900, 1500 and 2100), each part of the clock that is left (FR) and of the game (PL): 20 times in seconds, evenly spread from quick to slow.
# Running out of time counts as thinking for ever (9999), but only when little was left: otherwise the player had gone away
import sys,json,numpy as np
src,tc,out=sys.argv[1:4];st,inc=map(int,tc.split('+'));FR=[.03,.08,.17,.33,.6,.85];PL=[2,12,24,44,80];EL=[1200,1800];R=[];k=0
for l in open(src):
    e,m,c,t,f=l.rstrip().split('|')
    if t!=tc: continue
    k+=1
    if k>70000: break
    el=list(map(int,e.split()));c=[st,st]+list(map(int,c.split()));m=m.split();n=len(m)
    for p in range(n):
        re=p>0 and 'x' in m[p] and 'x' in m[p-1] and m[p].rstrip('+#')[-2:]==m[p-1].rstrip('+#')[-2:]
        if p>1 and not re: R.append((p,c[p],max(0,c[p]+inc-c[p+2]),el[p%2]))
    if f=='1' and c[n]<max(.1*st,10): R.append((n,c[n],9999,el[n%2]))
R=np.array(R);b=np.searchsorted(FR,R[:,1]/st,side='right');g=np.searchsorted(PL,R[:,0],side='right')-1;q=np.searchsorted(EL,R[:,3],side='right');T=[]
def cell(z,i,j): # too few: all ratings, then the nearest part of the game
    for w in (z&(b==i)&(g==j),(b==i)&(g==j),*((b==i)&(g==jj) for jj in (j+1,j-1,j+2,j-2,j+3,j-3,j+4,j-4) if 0<=jj<5)):
        if w.sum()>=200: break
    else: w=b==i
    v=np.sort(R[w][:,2]);return [int(v[int((x+.5)/20*len(v))]) for x in range(20)]
T=[[[cell(q==e,i,j) for j in range(5)] for i in range(7)] for e in range(3)]
json.dump(T,open(out,'w'),separators=(',',':'));print(tc,k,'games',R.shape[0],'moves')
