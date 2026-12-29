# blitz games from the parts: "white black|elo elo|SAN moves|clocks|base+inc" with players as salted codes
import re,sys,io,hashlib,secrets,zstandard,time
from multiprocessing import Pool
from threading import Semaphore
SEM=Semaphore(16)
SALT=secrets.token_bytes(16)
clk=re.compile(rb'\[%clk (\d+):(\d+):(\d+)');com=re.compile(rb'\{[^}]*\}');num=re.compile(rb'\d+\.+|[?!]+')
H=lambda k:re.compile(rb'\['+k+rb' "([^"]*)"')
W,B,WE,BE,TC=map(H,(b'White',b'Black',b'WhiteElo',b'BlackElo',b'TimeControl'))
code=lambda n:hashlib.blake2b(n,key=SALT,digest_size=8).hexdigest()
def first(f): # where the first whole block of a part starts
    b=open(f,'rb').read(40_000_000);k=0
    while (k:=b.find(b'\x28\xb5\x2f\xfd',k))>=0:
        try:
            if len(zstandard.ZstdDecompressor(max_window_size=2**31).stream_reader(b[k:k+8_000_000]).read(1<<22))==1<<22: return k
        except zstandard.ZstdError: pass
        k+=1
    raise SystemExit('no block in '+f)
def part(f):
    h=open(f,'rb');h.seek(first(f));yield from chunks(zstandard.ZstdDecompressor(max_window_size=2**31).stream_reader(h,read_across_frames=True))
def work(t):
    o=[]
    for g in t.split(b'\n\n[Event "'):
        if not g.lstrip(b'[Event "').startswith(b'Rated Blitz') or b'Title "BOT"' in g: continue
        i=g.find(b'\n\n')
        if i<0: continue
        h,m=g[:i],g[i+2:]
        try: we,be=int(WE.search(h)[1]),int(BE.search(h)[1])
        except (ValueError,TypeError): continue
        c=[int(a)*3600+int(b)*60+int(s) for a,b,s in clk.findall(m)];s=num.sub(b' ',com.sub(b' ',m)).split()[:-1]
        if len(s)<20 or len(c)!=len(s): continue
        o.append(f"{code(W.search(h)[1])} {code(B.search(h)[1])}|{we} {be}|{b' '.join(s).decode()}|{' '.join(map(str,c))}|{TC.search(h)[1].decode()}\n")
    return ''.join(o)
def chunks(r,size=16<<20):
    rest=b''
    while True:
        try: b=r.read(size)
        except zstandard.ZstdError as e: print('end of slice',e);b=b''
        if not b: return
        t=rest+b;i=t.rfind(b'\n\n[Event "')
        if i<0: rest=t;continue
        SEM.acquire();yield t[:i];rest=t[i:]
if __name__=='__main__':
    t0=time.time();n=0
    with open(sys.argv[1],'w') as f,Pool(3) as p:
        for k,o in enumerate(p.imap(work,(c for f in sys.argv[2:] for c in part(f)),4)):
            SEM.release();f.write(o);n+=o.count('\n')
    print(n,'blitz games',round(time.time()-t0),'s')
