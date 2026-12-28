# compact rated games, one file per speed (out.bullet, out.blitz, out.rapid): "white black|san san ...|clk clk ...|start+increment|1 if someone ran out of time"
# Rapid holds Classical too
import sys,re,io,zstandard
src,out=sys.argv[1:3]
clk=re.compile(r'\[%clk (\d+):(\d+):(\d+)');com=re.compile(r'\{[^}]*\}');num=re.compile(r'\d+\.+|[?!]+')
O={'Bullet':open(out+'.bullet','w'),'Blitz':open(out+'.blitz','w'),'Rapid':open(out+'.rapid','w')};O['Classical']=O['Rapid']
n=0;k={x:0 for x in O};h={}
with open(src,'rb') as f:
    r=io.TextIOWrapper(zstandard.ZstdDecompressor(max_window_size=2**31).stream_reader(f),encoding='utf8',errors='ignore')
    try:
        for l in r:
            if l[0]=='[':
                a=l[1:].split(' "',1);h[a[0]]=a[1].rsplit('"',1)[0]
            elif l[0]=='1':
                n+=1;e=h.get('Event','').split();s=e[1] if len(e)>1 and e[0]=='Rated' else ''
                if s in O and h.get('WhiteTitle')!='BOT' and h.get('BlackTitle')!='BOT' and h['WhiteElo'].isdigit() and h['BlackElo'].isdigit():
                    c=[int(a)*3600+int(b)*60+int(s) for a,b,s in clk.findall(l)]
                    m=num.sub(' ',com.sub(' ',l)).split()[:-1]
                    if len(m)>=6 and len(c)==len(m): k[s]+=1;O[s].write(f"{h['WhiteElo']} {h['BlackElo']}|{' '.join(m)}|{' '.join(map(str,c))}|{h['TimeControl']}|{int(h.get('Termination')=='Time forfeit')}\n")
                h={}
    except zstandard.ZstdError as e: print('end of slice:',e)
print(n,'games, kept',k)
