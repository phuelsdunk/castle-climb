# from the compact games: opening moves per position and rating, and sampled later positions. One part of the work: walk.py games out part parts
import sys,json,random,chess,zlib
from collections import defaultdict
src,out,part,parts=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
OPLY=24;rnd=random.Random(part)
op=defaultdict(int);pos=[];stop=int(sys.argv[5]) if len(sys.argv)>5 else 10**9
def key(b):return ' '.join(b.fen(en_passant='legal').split()[:4])
for i,l in enumerate(open(src)):
    if i%parts!=part: continue
    if i>stop: break
    e,m,c=l.rstrip('\n').split('|');el=list(map(int,e.split()));m=m.split();c=list(map(int,c.split()))
    test=i%5==0;b=chess.Board();n=len(m)
    # one position for each player, so that no game counts too much
    want={}
    for s in (0,1):
        o=[p for p in range(6,n) if p%2==s and c[p]>=15]
        if o: want[rnd.choice(o)]=1
    last=max([OPLY-1]+list(want)) if want else OPLY-1
    hist=[]
    for p,s in enumerate(m[:last+1]):
        try: mv=b.parse_san(s)
        except ValueError: break
        u=mv.uci()
        if p<OPLY: op[(key(b),u,min(2400,max(400,round(el[p%2]/200)*200)),test)]+=1
        if p in want and b.legal_moves.count()>1: pos.append([b.fen(),u,el[p%2],hist[-1] if hist else '',hist[-2] if len(hist)>1 else '',int(test),p,i])
        hist.append(u);b.push(mv)
json.dump({'op':[[*k,v] for k,v in op.items()],'pos':pos},open(f'{out}.{part}.json','w'))
print(part,len(op),len(pos))
