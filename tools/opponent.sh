#!/bin/bash
# Makes the numbers behind an opponent again, from Lichess games: tools/opponent.sh DATA moves|style|life. tools/OPPONENT.md says what to expect.
# DATA: a folder outside the repository (about 10 GB, the lists of life hold player names). A finished step is not done again: after a change, use a new folder.
# The app stays as it is: new files go to DATA/new, and compare.mjs shows how they differ from the app.
set -euo pipefail
[ $# = 2 ] || { sed -n 2,4p "$0"; exit 1; }
T=$(cd "$(dirname "$0")" && pwd); APP=$(dirname "$T"); mkdir -p "$1/new"; D=$(cd "$1" && pwd); URL=https://database.lichess.org/standard/lichess_db_standard_rated
case $D/ in "$APP"/*) echo "DATA must be outside the repository"; exit 1;; esac
MONTH=2026-11
export OPENBLAS_NUM_THREADS=${OPENBLAS_NUM_THREADS:-4}
par() { xargs -P4 -d'\n' -I{} bash -c '{}'; } # four commands at a time, stops with an error if one fails
once() { local f=$1; shift; [ -s "$f" ] && [ -e "$f.ok" ] || { echo "== $*"; "$@"; touch "$f.ok"; }; } # without its .ok a file may be half done, so it is made again
get() { [ -s "$3" ] || { curl -fsS --retry 5 -r "$2" -o "$3.part" "$URL"_$1.pgn.zst && mv "$3.part" "$3"; }; }
score() { [ -e "$1/scored" ] || { for i in 0 1 2 3; do echo "node $T/human/score.cjs $APP/stockfish-19-lite-single.js $1/$2 $1/s $i 4 1000000000"; done | par; touch "$1/scored"; }; } # no time limit: with one, the result depends on the computer

moves() { # human-book.js and human-fast.js: always the same result, to the last digit
  cd "$D"; get $MONTH 0-240000000 month.zst; once games.rapid python3 "$T/human/filter.py" month.zst games
  for s in rapid blitz bullet; do mkdir -p $s; c= cap=2400; [ $s = rapid ] || { c="0 8"; cap=1200; }
    [ -s $s/pos.json ] || { for i in 0 1 2 3; do echo "python3 $T/human/walk.py games.$s $s/w $i 4 $c"; done | par; python3 "$T/human/merge.py" $s $cap; }; done
  for c in bullet:{30+0,60+0,60+1,120+1} blitz:{180+0,180+2,300+0,300+3} rapid:{600+0,600+5,900+10,1800+0}; do t=${c#*:}; [ -s think.$t.json ] || echo "python3 $T/human/think.py games.${c%:*} $t think.$t.json"; done | par
  for s in rapid blitz bullet; do score "$D/$s" pos.json; once $s/M.json node "$T/human/dump.mjs" "$APP" "$D/$s"; once $s/W.json python3 "$T/human/fit.py" $s $([ $s = rapid ] || echo 90); done
  python3 "$T/human/book.py" rapid new/human-book.js 30; node "$T/human/fast.mjs" "$D/new" "$D"
  node "$T/compare.mjs" "$D/new"; }

snaps() { # the same bytes as the first time: 2 GB from four places in the month
  mkdir -p "$D/style"; local i=0 r; for r in 0-576811007 2000000000-2423161855 4000000000-4469626879 6000000000-6624521215; do get $MONTH $r "$D/style/snap.$i"; i=$((i+1)); done; }

style() { # human-style.js. Stockfish needs hours for its 193,448 positions
  snaps; cd "$D/style"; once games.txt python3 "$T/style/extract.py" games.txt snap.0 snap.1 snap.2 snap.3
  once pos.json python3 "$T/style/select.py" games.txt . 90 240; once pop.json python3 "$T/style/pop.py" games.txt . 5
  once loyal.json python3 "$T/style/loyalty.py" .
  score "$D/style" pos.json; for i in 0 1 2 3; do [ -s M.$i.json ] || echo "node $T/style/dump.mjs $APP $D/style $i"; done | par
  once W.npy python3 "$T/style/ceiling.py" .; once pace.json python3 "$T/style/traits.py" .; once style.json python3 "$T/style/export.py" .
  node "$T/style/put.mjs" "$APP" . "$D/new"; node "$T/compare.mjs" "$D/new"; }

life() { # prints what life.js was set from; its numbers are put in by hand
  mkdir -p "$D"/life/{sp,mix,blitz,months}; cd "$D/life/months"
  for m in 201{3,4}-{01,02,03,04,05,06,07,08,09,10,11,12}; do [ -s $m.txt ] || echo "bash $T/life/get.sh $m"; done | xargs -r -P2 -d'\n' -I{} bash -c '{}'
  for f in 20*.txt; do [ -s ../blitz/$f ] || awk '$2=="z"{print $1,$3,$4,$5}' $f > ../blitz/$f; done
  cp -u 2013-{07,08,09,10,11,12}.txt 2014-{01,02,03,04,05}.txt ../mix # how the speeds move together was measured on these
  snaps; cd "$D/life"; for i in 0 1 2 3; do once sp/$i.txt bash "$T/life/sp.sh" "$D/style" $i "$D/life/sp"; done
  python3 "$T/life/fit.py" blitz; python3 "$T/life/speeds.py" .; node "$T/life/check.mjs"; }

case $2 in moves|style|life) $2;; *) sed -n 2p "$0"; exit 1;; esac
