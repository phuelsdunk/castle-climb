"""Adds a fresh batch of puzzles from the Lichess open database (CC0) to puzzles.json.

Usage: python3 tools/update_puzzles.py [path to lichess_db_puzzle.csv.zst]
Without a path it downloads the database (about 300 MB). Needs: chess, zstandard.
"""
import collections, csv, hashlib, io, json, pathlib, random, re, sys, urllib.request
import chess, zstandard

BATCH = 1500      # new puzzles per run
LIMIT = 40000     # stop growing here, so that the app stays quick to download
PER_THEME = 60    # at least this many new ones for each theme, where Lichess has them
URL = "https://database.lichess.org/lichess_db_puzzle.csv.zst"
ROOT = pathlib.Path(__file__).resolve().parent.parent
THEMES = ("mateIn1 mateIn2 mateIn3 fork pin skewer discoveredAttack sacrifice deflection hangingPiece "
          "trappedPiece backRankMate smotheredMate promotion endgame quietMove").split()


def rows(src):
    with zstandard.ZstdDecompressor(max_window_size=2**31).stream_reader(src, read_across_frames=True) as z:
        yield from csv.DictReader(io.TextIOWrapper(z, encoding="utf-8"))


def valid(p):
    """Every move is legal, and a mate puzzle ends in mate."""
    try:
        board = chess.Board(p["FEN"])
        if not board.is_valid():
            return False
        for m in p["Moves"].split():
            move = chess.Move.from_uci(m)
            if move not in board.legal_moves:
                return False
            board.push(move)
    except ValueError:
        return False
    return board.is_checkmate() or not any(t.startswith("mate") for t in p["Themes"].split())


def main():
    old = json.loads((ROOT / "puzzles.json").read_text())
    have = {p[0] for p in old}
    batch = min(BATCH, LIMIT - len(old))
    if batch <= 0:
        return print("The app is full:", len(old), "puzzles")
    src = open(sys.argv[1], "rb") if len(sys.argv) > 1 else urllib.request.urlopen(
        urllib.request.Request(URL, headers={"User-Agent": "castle-climb puzzle update"}), timeout=120)
    bands, themes, seen = collections.defaultdict(list), collections.defaultdict(list), 0
    with src:
        for p in rows(src):
            seen += 1
            r = int(p["Rating"])
            if (p["PuzzleId"] in have or not 400 <= r < 2800 or int(p["Popularity"]) < 90
                    or int(p["NbPlays"]) < 800 or int(p["RatingDeviation"]) > 85):
                continue
            bands[r // 100].append(p)
            for t in p["Themes"].split():
                if t in THEMES:
                    themes[t].append(p)
    if seen < 5_000_000:
        sys.exit(f"Only {seen} puzzles in the download, so it looks incomplete. Nothing changed.")
    new, count = {}, collections.Counter()

    def take(pool, n):
        random.shuffle(pool)
        for p in pool:
            if n <= 0 or len(new) >= batch:
                break
            if p["PuzzleId"] not in new and valid(p):
                new[p["PuzzleId"]] = p
                count.update(t for t in p["Themes"].split() if t in THEMES)
                n -= 1

    for t in sorted(THEMES, key=lambda t: len(themes[t])):     # rare themes first
        take(themes[t], PER_THEME - count[t])
    while len(new) < batch:                                    # then evenly over the levels
        before = len(new)
        for b in list(bands):
            take(bands[b], 5)
        if len(new) == before:
            break
    if not new:
        return print("No new puzzles found")
    out = old + [[p["PuzzleId"], p["FEN"], p["Moves"], int(p["Rating"]),
                  " ".join(t for t in p["Themes"].split() if t in THEMES)] for p in new.values()]
    out.sort(key=lambda p: p[3])
    (ROOT / "puzzles.json").write_text("[\n" + ",\n".join(json.dumps(p, separators=(",", ":")) for p in out) + "\n]\n")
    sw = ROOT / "sw.js"                                        # a new number makes phones download the update
    text, n = re.subn(r"castle-climb-(\d+)\.(\d+)'", lambda m: f"castle-climb-{m[1]}.{int(m[2]) + 1}'", sw.read_text(), count=1)
    assert n == 1, "No version number in sw.js"
    mark = hashlib.sha256((ROOT / "puzzles.json").read_bytes()).hexdigest()[:8]
    text, n = re.subn(r"'puzzles\.json':'\w+'", f"'puzzles.json':'{mark}'", text, count=1)
    assert n == 1, "No mark for puzzles.json in sw.js"
    sw.write_text(text)
    print(f"Added {len(new)} puzzles, {len(out)} in all.", dict(count))


main()
