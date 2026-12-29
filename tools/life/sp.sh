# $1: folder with extract.py's parts snap.N of a month, $2: N, $3: folder for the result. Settled ratings per player and speed
# from one part of a recent month (a small rating change = settled)
T=$(cd "$(dirname "$0")/../style" && pwd); cd "$1"; python3 -c "
import sys;sys.argv=['x'];exec(open('$T/extract.py').read().split('def work')[0])
n=0
f='snap.$2';h=open(f,'rb');h.seek(first(f));r=zstandard.ZstdDecompressor(max_window_size=2**31).stream_reader(h,read_across_frames=True)
try:
  while n<2600<<20 and (b:=r.read(1<<22)):n+=len(b);sys.stdout.buffer.write(b)
except (zstandard.ZstdError,BrokenPipeError):pass" | grep -a '^\[\(Event\|White\|Black\|WhiteElo\|BlackElo\|WhiteRatingDiff\|BlackRatingDiff\) ' | awk -F'"' '
/^\[Event /{s=index($2,"UltraBullet")?"":index($2,"Bullet")?"b":index($2,"Blitz")?"z":index($2,"Rapid")?"r":index($2,"Classical")?"c":index($2,"Correspondence")?"d":"";if(index($2,"Rated")!=1)s="";next} s==""{next}
/^\[White /{w=$2;next} /^\[Black /{k=$2;next} /^\[WhiteElo /{e=$2;next} /^\[BlackElo /{f=$2;next}
/^\[WhiteRatingDiff /{if($2+0<=12&&$2+0>=-12)r[w" "s]=e;next} /^\[BlackRatingDiff /{if($2+0<=12&&$2+0>=-12)r[k" "s]=f} END{for(x in r)print x,r[x]}' > "$3/$2.txt"
