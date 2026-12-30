# human-book.js: positions reached often enough, with how often each rating plays each move, and the weights (W.json of fit.py). book.py data out.js minimum
import json,sys
from collections import defaultdict
d,out,lo=sys.argv[1],sys.argv[2],int(sys.argv[3]);A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
def h(s):
    x=2166136261
    for c in s.encode(): x=((x^c)*16777619)&0xffffffff
    return ''.join(A[(x>>(6*i))&63] for i in range(5))
P=defaultdict(lambda:defaultdict(lambda:[0]*11))
for f,u,e,t,n in json.load(open(d+'/op.json')):
    if not t: P[f][u][(e-400)//200]+=n
def v(n): # 1 letter: exact to 31, then in steps of a fifth
    if n<32: return A[n]
    import math; return A[min(63,32+round(math.log(n/32)/math.log(1.33)))]
keep={f:m for f,m in P.items() if sum(map(sum,m.values()))>=lo};sq=lambda s:A[ord(s[0])-97+8*(int(s[1])-1)];o=[];seen=set()
for f,m in keep.items():
    k=h(f);assert k not in seen;seen.add(k);tot=sum(map(sum,m.values()));l=[(u,c) for u,c in m.items() if sum(c)>=max(2,tot*.004) and len(u)==4]
    o.append(k+''.join(sq(u[:2])+sq(u[2:])+''.join(map(v,c)) for u,c in sorted(l,key=lambda q:-sum(q[1]))))
s=' '.join(o);open(out,'w').write("// What players of each rating play in the opening, counted in rated Lichess games (CC0). A position: 5 letters for its name, then for each move from, to and 11 counts, for ratings 400 to 2400.\nexport const HABITS='"+s+"';\n// The weights of human.js: one row per feature, for the three terms of basis().\nexport const WEIGHTS="+json.dumps(json.load(open(d+'/W.json')),separators=(',',':'))+";\n")
print(len(keep),'positions',len(s),'letters')
