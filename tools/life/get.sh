# one month: last blitz rating and number of games per player and day. Moves are thrown away
set -o pipefail; m=$1; curl -fsS --retry 3 https://database.lichess.org/standard/lichess_db_standard_rated_$m.pgn.zst | python3 -c "
import sys,zstandard
z=zstandard.ZstdDecompressor().stream_reader(sys.stdin.buffer)
while (b:=z.read(1<<22)): sys.stdout.buffer.write(b)" | grep -a '^\[\(Event\|White\|Black\|UTCDate\|WhiteElo\|BlackElo\) ' | awk -F'"' '
/^\[Event /{s=index($2,"UltraBullet")?"u":index($2,"Bullet")?"b":index($2,"Blitz")?"z":index($2,"Classical")?"c":"o";next} /^\[White /{w=$2;next} /^\[Black /{k=$2;next} /^\[UTCDate /{d=$2;next} /^\[WhiteElo /{e=$2;next}
/^\[BlackElo /{if(e+0>0){r[w" "s" "d]=e;n[w" "s" "d]++} if($2+0>0){r[k" "s" "d]=$2;n[k" "s" "d]++}} END{for(x in r)print x,r[x],n[x]}' > $m.part && mv $m.part $m.txt
