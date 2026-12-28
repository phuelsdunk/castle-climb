import json,sys,random
from collections import defaultdict
d,cap=sys.argv[1],int(sys.argv[2]);pos=[];op=defaultdict(int)
for i in range(4):
    x=json.load(open(f'{d}/w.{i}.json'));pos+=x['pos']
    for f,u,e,t,n in x['op']: op[(f,u,e,t)]+=n
random.Random(1).shuffle(pos);got=defaultdict(int);o=[]
for p in pos:
    k=(min(2400,max(400,round(p[2]/200)*200)),p[5])
    if got[k]<(cap//5 if p[5] else cap*4//5)*(1 if p[5]==0 else 1.5): got[k]+=1;o.append(p)
json.dump(o,open(f'{d}/pos.json','w'));json.dump([[*k,v] for k,v in op.items()],open(f'{d}/op.json','w'));print(len(pos),'positions,',len(o),'kept',dict(sorted(got.items())),len(op),'opening rows')
