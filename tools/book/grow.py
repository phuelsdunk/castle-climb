"""Grows the opening book: adds every move from edges.tsv that follows a book position, with a rating from Stockfish.

Usage: python3 tools/book/grow.py edges.tsv scores.json stockfish   (README.md says how to make edges.tsv)
Nothing is taken out: positions, names and ratings that are in book-data.js stay, and each keeps the position before it (home() in pieces.js needs that).
scores.json keeps the ratings, so a run that was stopped goes on where it was. Needs: chess, node
"""
import collections
import heapq
import json
import math
import pathlib
import re
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor

import chess
import chess.engine
from chess.polyglot import zobrist_hash

ROOT = pathlib.Path(__file__).resolve().parents[2]
ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
COST, NEAR = 8.5, 4  # COST in climb.js: from here a book move is a mistake. Moves this close to it get a longer look
QUICK, LONG = 50_000, 1_000_000  # nodes
DUMP = """const B=await import(process.argv[1]);const o=[];
for(let i=0;i<B.N;i++)o.push([B.evalOf(i),B.kids(i).map(e=>[e.m,e.to,e.n,!!e.link]),B.rating(i)]);process.stdout.write(JSON.stringify(o))"""


def play(board, m):
    b, move = board.copy(stack=False), chess.Move.from_uci(m)
    if b.piece_type_at(move.from_square) == chess.PAWN and m[3] in "18":
        move.promotion = chess.QUEEN  # the book keeps moves without the new piece
    b.push(move)
    return b


def chance(cp):
    return 100 / (1 + math.exp(-.00368208 * cp))


def letters(n, k):
    return "".join(ABC[n >> 6 * i & 63] for i in reversed(range(k)))


def games(n):  # 8 bits and a power of 2
    e = max(0, n.bit_length() - 8)
    m = round(n / 2 ** e)
    if m > 255:
        m, e = m // 2, e + 1
    return letters(e << 8 | m, 2)


def rating(cp):  # evalOf() in book.js
    a = abs(cp)
    x = round(a / 10) if a < 165 else min(31, 15 + round((a - 150) / 30))
    return ABC[31 + (x if cp > 0 else -x)]


def rate(todo, nodes, engine, scores, file):
    """todo: [(key, fen)]. Ratings are for White, in hundredths of a pawn."""
    def run(part):
        with chess.engine.SimpleEngine.popen_uci(engine) as e:
            for key, fen in part:
                s = e.analyse(chess.Board(fen), chess.engine.Limit(nodes=nodes), game=object())["score"].white()
                scores[f"{key:x}"] = [s.score(mate_score=2000), nodes]
    for i in range(0, len(todo), 2000):
        part = todo[i:i + 2000]
        with ThreadPoolExecutor(4) as x:
            list(x.map(run, [part[k::4] for k in range(4)]))
        file.write_text(json.dumps(scores))
        print(time.strftime("%H:%M:%S"), f"{i + len(part)} of {len(todo)} rated with {nodes} nodes", flush=True)


def main():
    edges, file, engine = sys.argv[1], pathlib.Path(sys.argv[2]), sys.argv[3]
    old = json.loads(subprocess.run(["node", "--input-type=module", "-e", DUMP, (ROOT / "book.js").as_uri()],
                                    check=True, capture_output=True).stdout)
    data = (ROOT / "book-data.js").read_text()
    played = collections.defaultdict(dict)
    for line in open(edges):
        a, m, b, n = line.split()
        if len(m) == 4 or m[4] == "q":
            played[int(a, 16)][m[:4]] = (int(b, 16), int(n))

    # the book as it is. tree: the moves that lead to a position of their own, links: the others
    board, key, ids = {0: chess.Board()}, {}, {}
    tree, links, depth = collections.defaultdict(list), collections.defaultdict(list), {0: 0}
    todo = [0]
    while todo:
        i = todo.pop()
        key[i] = zobrist_hash(board[i])
        ids[key[i]] = i
        for m, to, n, link in old[i][1]:
            n = max(played[key[i]].get(m, (0, 0))[1], n) if n else played[key[i]].get(m, (0, 0))[1]
            (links if link else tree)[i].append([m, to, n])
            if not link:
                board[to], depth[to] = play(board[i], m), depth[i] + 1
                todo.append(to)
    assert len(ids) == len(old), "two positions look the same"

    # what is new: the most played move first, so that a position hangs on the usual way to it
    heap, count = [], len(old)

    def reach(i):
        have = {m for m, *_ in tree[i] + links[i]}
        for m, (b, n) in played[key[i]].items():
            if m not in have:
                heapq.heappush(heap, (-n, i, m, b))
    for i in range(len(old)):
        reach(i)
    while heap:
        n, i, m, b = heapq.heappop(heap)
        if b in ids:
            links[i].append([m, ids[b], -n])
            continue
        c = play(board[i], m)
        assert zobrist_hash(c) == b, (board[i].fen(), m)
        board[count], depth[count], key[count], ids[b] = c, depth[i] + 1, b, count
        tree[i].append([m, count, -n])
        count += 1
        reach(count - 1)
    assert count < 64 ** 3 and max(depth.values()) < 64, "the format of book.js has no room for this"
    print(f"{len(old)} positions, now {count}", flush=True)

    # ratings
    scores = json.loads(file.read_text()) if file.exists() else {}
    new = range(len(old), count)
    rate([(key[i], board[i].fen()) for i in new if f"{key[i]:x}" not in scores], QUICK, engine, scores, file)
    cp = lambda i: old[i][0] if i < len(old) else scores[f"{key[i]:x}"][0]
    while True:  # a longer look can bring other moves close to it
        near = set()
        for i in range(count):
            s = 1 if board[i].turn else -1
            for m, to, n in tree[i] + links[i]:
                if max(i, to) >= len(old) and abs(chance(s * cp(i)) - chance(s * cp(to)) - COST) < NEAR:
                    near |= {j for j in (i, to) if j >= len(old) and scores[f"{key[j]:x}"][1] < LONG}
        if not near:
            break
        rate([(key[i], board[i].fen()) for i in sorted(near)], LONG, engine, scores, file)

    # write it, in reading order
    at, order, stack = {}, [], [(0, None)]
    while stack:
        i, move = stack.pop()
        at[i] = len(order)
        order.append((i, move))
        stack += [(to, (m, n)) for m, to, n in sorted(tree[i], key=lambda e: e[2])]
    sq = lambda s: ABC[chess.parse_square(s)]
    size = lambda n: games(n) if n >= 8 else games(0)
    out = "".join(sq(m[:2]) + sq(m[2:4]) + ABC[depth[i]] + size(n) + (ABC[old[i][2]] if i < len(old) else rating(cp(i)))
                  for i, (m, n) in order[1:])
    joined = "".join(letters(at[i], 3) + sq(m[:2]) + sq(m[2:4]) + letters(at[to], 3) + size(n)
                     for i, _ in order for m, to, n in links[i])
    tags = re.search(r'TAGS = "([^"]*)"', data)[1]
    tags = sorted((at[number(tags[i:i + 3])], tags[i + 3:i + 5]) for i in range(0, len(tags), 5))
    packed = json.loads(subprocess.run(["node", ROOT / "tools/pack.mjs", "book"], input=json.dumps({"TREE": out, "LINKS": joined}),
                                       check=True, capture_output=True, text=True).stdout)
    for name, text in (("TAGS", '"' + "".join(letters(i, 3) + t for i, t in tags) + '"'), ("SIZE", json.dumps(packed["SIZE"])),
                       ("PACK", f'"{packed["PACK"]}"')):
        data = re.sub(rf"(export const {name} = )[^;\n]*", lambda m: m[1] + text, data)
    (ROOT / "book-data.js").write_text(data)


def number(s):
    n = 0
    for c in s:
        n = n * 64 + ABC.index(c)
    return n


if __name__ == "__main__":
    main()
