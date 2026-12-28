# compact rated Rapid/Classical games: "white black|san san ...|clk clk ..."
import sys,re,io,zstandard
src,out=sys.argv[1:3]
clk=re.compile(r'\[%clk (\d+):(\d+):(\d+)');com=re.compile(r'\{[^}]*\}');num=re.compile(r'\d+\.+|[?!]+')
n=k=0;h={}
with open(src,'rb') as f,open(out,'w') as o:
    r=io.TextIOWrapper(zstandard.ZstdDecompressor(max_window_size=2**31).stream_reader(f),encoding='utf8',errors='ignore')
    try:
        for l in r:
            if l[0]=='[':
                a=l[1:].split(' "',1);h[a[0]]=a[1].rsplit('"',1)[0]
            elif l[0]=='1':
                n+=1;e=h.get('Event','')
                if ('Rated Rapid' in e or 'Rated Classical' in e) and h.get('WhiteTitle')!='BOT' and h.get('BlackTitle')!='BOT' and h['WhiteElo'].isdigit() and h['BlackElo'].isdigit():
                    c=[int(a)*3600+int(b)*60+int(s) for a,b,s in clk.findall(l)]
                    m=num.sub(' ',com.sub(' ',l)).split()[:-1]
                    if len(m)>=6 and len(c)==len(m): k+=1;o.write(f"{h['WhiteElo']} {h['BlackElo']}|{' '.join(m)}|{' '.join(map(str,c))}\n")
                h={}
            elif l[0]!='\n': pass
    except zstandard.ZstdError as e: print('end of slice:',e)
print(n,'games,',k,'kept')
