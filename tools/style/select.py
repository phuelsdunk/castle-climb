# picks players with many games in each rating band, samples positions, counts their opening choices: select.py games out players_per_band positions_per_player
import sys,random,json,chess
from collections import defaultdict
from multiprocessing import Pool
src,out,NP,Q=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
def key(b): return ' '.join(b.fen(en_passant='legal').split()[:4])
def job(a):
    pid,gs=a;r=random.Random(pid);pos=[];ops=[]
    for gi,(side,elo,oelo,m,c,tc) in enumerate(gs):
        half=gi%2;b=chess.Board();n=len(m);cand=[p for p in range(20,n) if p%2==side and c[p-2]>=15];r.shuffle(cand);want=[]
        for p in cand:
            if all(abs(p-q)>=8 for q in want): want.append(p)
            if len(want)==3: break
        last=max(want+[11]);h=[];fam=[]
        for p,s in enumerate(m[:last+1]):
            try: mv=b.parse_san(s)
            except ValueError: break
            u=mv.uci()
            if p<12 and p%2==side: ops.append([gi,half,side,p,key(b),u])
            if p in want and b.legal_moves.count()>1: pos.append([b.fen(),u,elo,h[-1],h[-2],half,p,gi,c[p-2],pid,side,c[p]])
            h.append(u);b.push(mv)
    r.shuffle(pos);A=[p for p in pos if p[5]==0][:Q//2];B=[p for p in pos if p[5]==1][:Q//2]
    return pid,[x for t in zip(A,B) for x in t],ops,[[g[0],g[1],g[2],' '.join(g[3][:12]),g[5]] for g in gs]
if __name__=='__main__':
    n=defaultdict(int);s1=defaultdict(int);s2=defaultdict(int)
    for l in open(src):
        a,e=l.split('|',2)[:2];a=a.split();e=e.split()
        for i in (0,1): x=int(e[i]);n[a[i]]+=1;s1[a[i]]+=x;s2[a[i]]+=x*x
    print(len(n),'players; games per player over 50/100/200:',[sum(v>=k for v in n.values()) for k in (50,100,200)])
    bands=defaultdict(list)
    for p,k in n.items():
        m=s1[p]/k;sd=max(0,s2[p]/k-m*m)**.5
        if k>=60 and sd<=80: bands[min(2600,max(600,round(m/200)*200))].append((p,k))
    pick={}
    for b in sorted(bands):
        l=sorted(bands[b],key=lambda t:-t[1]);have=len(l);l=l[:max(NP*3,1)];random.Random(b).shuffle(l);l=l[:NP]
        print(b,'eligible',have,'picked',len(l),'games',min(k for _,k in l),'-',max(k for _,k in l))
        for p,_ in l: pick[p]=len(pick)
    json.dump(list(pick),open(out+'/codes.json','w'));G=defaultdict(list)
    for l in open(src):
        a,e,m,c,tc=l.rstrip('\n').split('|');a=a.split()
        if a[0] in pick or a[1] in pick:
            e=list(map(int,e.split()));m=m.split();c=list(map(int,c.split()))
            for i in (0,1):
                if a[i] in pick and len(G[pick[a[i]]])<400: G[pick[a[i]]].append((i,e[i],e[1-i],m,c,tc))
    for p in G: random.Random(p).shuffle(G[p])
    with Pool(4) as P: R=P.map(job,sorted(G.items()),4)
    # round after round, so that any first part of the list holds every player equally
    pos=[r[1][k] for k in range(Q) for r in R if k<len(r[1])]
    json.dump(pos,open(out+'/pos.json','w'));json.dump({r[0]:r[2] for r in R},open(out+'/ops.json','w'));json.dump({r[0]:r[3] for r in R},open(out+'/games.json','w'))
    print(len(R),'players',len(pos),'positions')
