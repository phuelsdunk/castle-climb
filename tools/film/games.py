"""Draws games for the opening and game mistakes: zstd -dc lichess_db_standard_rated_YYYY-MM.pgn.zst | python3 -I games.py SEED HOW_MANY > games.jsonl
Ratings 800 to 1900, as many of every rating group and speed. No names and no links are kept, only the moves."""
import sys, re, json, random, io
import chess, chess.pgn
random.seed(int(sys.argv[1])); per = int(sys.argv[2]) // 16
cells, seen, head = {}, {}, {}
def speed(tc):
    m = re.fullmatch(r'(\d+)\+(\d+)', tc)
    if not m: return None
    s = int(m[1]) + 40 * int(m[2])
    return 'bullet' if s < 180 else 'blitz' if s < 480 else 'rapid' if s < 1500 else 'classical'
for line in sys.stdin:
    if line.startswith('['):
        k, v = line[1:].split(' ', 1); head[k] = v.strip()[1:-2]; continue
    if not line.startswith('1. '): continue
    h, head = head, {}
    sp = speed(h.get('TimeControl', ''))
    try: w, b = int(h['WhiteElo']), int(h['BlackElo'])
    except (KeyError, ValueError): continue
    if not sp or min(w, b) < 800 or max(w, b) >= 1900 or line.count('. ') < 20: continue
    c = (sp, min(3, ((w + b) // 2 - 800) // 275))
    n = seen[c] = seen.get(c, 0) + 1; l = cells.setdefault(c, [])
    if len(l) < per: l.append((w, b, sp, h['Result'], line))
    elif (i := random.randrange(n)) < per: l[i] = (w, b, sp, h['Result'], line)
out = [g for l in cells.values() for g in l]; random.shuffle(out)
for w, b, sp, res, line in out:
    g = chess.pgn.read_game(io.StringIO(line)); mv = [m.uci() for m in g.mainline_moves()]
    me = random.choice('wb')
    print(json.dumps({'me': me, 'r': w if me == 'w' else b, 'sp': sp, 'won': {'1-0': 'w', '0-1': 'b'}.get(res, '-'), 'mv': ' '.join(mv)}))
