# what average players do in the first 12 half-moves, by rating, without the picked players: pop.py games.txt dir every
import sys,json,chess
from collections import defaultdict
from multiprocessing import Pool
src,d,ev=sys.argv[1],sys.argv[2],int(sys.argv[3])
def key(b): return ' '.join(b.fen(en_passant='legal').split()[:4])
skip=set(json.load(open(d+'/codes.json')))
def work(part):
    o=defaultdict(int);seen={}
    for i,l in enumerate(open(src)):
        if i%(4*ev)!=part*ev: continue
        a,e,m=l.split('|',3)[:3];a=a.split();e=list(map(int,e.split()));b=None;h=''
        ms=m.split(' ',12)[:12]
        for p,s in enumerate(ms):
            k=(h,s)
            if k not in seen:
                b=chess.Board(h) if h else chess.Board()
                try: mv=b.parse_san(s)
                except ValueError: break
                f=key(b);b.push(mv);seen[k]=(f,mv.uci(),b.fen())
            f,u,h=seen[k]
            if a[p%2] not in skip: o[f,u,min(2600,max(600,round(e[p%2]/200)*200))]+=1
        if len(seen)>3_000_000: seen.clear()
    return dict(o)
if __name__=='__main__':
    t=defaultdict(int)
    with Pool(4) as P:
        for o in P.imap_unordered(work,range(4)):
            for k,v in o.items(): t[k]+=v
    json.dump([[*k,v] for k,v in t.items() if v>1],open(d+'/pop.json','w'));print(len(t))
