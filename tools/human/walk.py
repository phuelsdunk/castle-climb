# from the compact games: opening moves per position and rating, and sampled later positions with the seconds left on the clock. One part of the work: walk.py games out part parts [clock] [every]
# clock: leave out positions with fewer seconds left. every: take later positions from one in so many games, but from all games of very low and very high ratings
import sys,json,random,chess,zlib
from collections import defaultdict
src,out,part,parts=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
OPLY=24;rnd=random.Random(part)
op=defaultdict(int);pos=[];least=int(sys.argv[5]) if len(sys.argv)>5 else 15;every=int(sys.argv[6]) if len(sys.argv)>6 else 1
def key(b):return ' '.join(b.fen(en_passant='legal').split()[:4])
for i,l in enumerate(open(src)):
    if i%parts!=part: continue
    e,m,c,tc=l.rstrip('\n').split('|')[:4];el=list(map(int,e.split()));m=m.split();c=list(map(int,c.split()))
    test=i%5==0;b=chess.Board();n=len(m)
    # one position for each player, so that no game counts too much
    want={}
    for s in (0,1):
        if (i//5)%every and 700<=el[s]<=2300: continue
        o=[p for p in range(6,n) if p%2==s and c[p-2]>=least]
        if o: want[rnd.choice(o)]=1
    last=max([OPLY-1]+list(want)) if want else OPLY-1
    hist=[]
    for p,s in enumerate(m[:last+1]):
        try: mv=b.parse_san(s)
        except ValueError: break
        u=mv.uci()
        if p<OPLY: op[(key(b),u,min(2400,max(400,round(el[p%2]/200)*200)),test)]+=1
        if p in want and b.legal_moves.count()>1: pos.append([b.fen(),u,el[p%2],hist[-1] if hist else '',hist[-2] if len(hist)>1 else '',int(test),p,i,c[p-2]])
        hist.append(u);b.push(mv)
json.dump({'op':[[*k,v] for k,v in op.items()],'pos':pos},open(f'{out}.{part}.json','w'))
print(part,len(op),len(pos))
