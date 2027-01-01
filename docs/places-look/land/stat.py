# python3 stat.py out-folder : sums up what check.cjs wrote
import json,glob,sys,statistics as st
R=sum((json.load(open(f)) for f in glob.glob(sys.argv[1]+'/check-*.json')),[])
for i,n in((2,'water'),(3,'mountains')):
    v=sorted((r[i],r[0],r[1]) for r in R if r[i] is not None);print(n,len(v),'views, median',st.median(a[0] for a in v),'lowest',v[:5])
