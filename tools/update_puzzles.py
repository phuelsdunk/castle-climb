"""Keeps the puzzles up to date from the Lichess open database (CC0). Runs every month.

puzzles.json            the first puzzles, for rated play and Rush. No new ones are added.
puzzles/2027-01.json    Today's three of one month: for every day 3 puzzles for each of the 10 levels, in that order.
puzzles/land-4.json     the puzzle places on the map in land 4, chosen once by tools/tricks. Only ratings and labels change.
puzzles/index.json      {file: [start of its SHA-256, [the rating of each puzzle today]]}. Phones look only at this one.

A month that is there is never chosen again: only a corrected puzzle is replaced, in its place, and
themes that Lichess or THEMES added are filled in. Every new month is chosen by a hash of the month and the puzzle's ID,
so the same database always gives the same puzzles.

Usage: python3 tools/update_puzzles.py [path to lichess_db_puzzle.csv.zst]
Without a path it downloads the database (about 300 MB). Needs: chess, zstandard.
"""
import calendar, collections, csv, datetime, hashlib, io, json, pathlib, sys, urllib.request
import chess, zstandard

AHEAD = BACK = 12  # months
LEVELS = 10        # under 800, steps of 200, 2400 and up: level() in puzzles.js does the same
PER_DAY = 3        # for each level
URL = "https://database.lichess.org/lichess_db_puzzle.csv.zst"
ROOT = pathlib.Path(__file__).resolve().parent.parent
# the themes of THEMES in land-data.js, quick checkmates first: that is what you notice most in a puzzle
KINDS = [set(k.split()) for k in (
    "mateIn1 mateIn2", "fork", "hangingPiece", "promotion advancedPawn", "pin",
    "backRankMate smotheredMate anastasiaMate arabianMate bodenMate blindSwineMate cornerMate doubleBishopMate dovetailMate "
    "epauletteMate hookMate killBoxMate morphysMate operaMate pillsburysMate swallowstailMate triangleMate vukovicMate balestraMate",
    "discoveredAttack discoveredCheck", "trappedPiece", "skewer", "sacrifice", "deflection capturingDefender", "attraction")]
THEMES = set().union(*KINDS, ["mateIn3", "endgame", "quietMove"])


def rows(src):
    with zstandard.ZstdDecompressor(max_window_size=2**31).stream_reader(src, read_across_frames=True) as z:
        yield from csv.DictReader(io.TextIOWrapper(z, encoding="utf-8"))


def valid(p):
    """Every move is legal, and a mate puzzle ends in mate."""
    try:
        board = chess.Board(p[1])
        if not board.is_valid():
            return False
        for m in p[2].split():
            move = chess.Move.from_uci(m)
            if move not in board.legal_moves:
                return False
            board.push(move)
    except ValueError:
        return False
    return board.is_checkmate() or not any(t.startswith("mate") for t in p[4].split())


def level(rating):
    return min(LEVELS - 1, max(0, rating // 200 - 3))


def kind(p):
    """The place of its main theme in KINDS, or len(KINDS) without one."""
    return next((i for i, k in enumerate(KINDS) if k & set(p[4].split())), len(KINDS))


def choose(month, days, pool, used):
    """The puzzles of one month. pool: a list for each level. The three of a day have different main themes, if there are enough."""
    need, chosen = days * PER_DAY, []
    order = lambda p: hashlib.sha256(f"{month} {p[0]}".encode()).digest()
    for n in range(LEVELS):
        mine, count = [], collections.Counter()

        def take(puzzles, most=need):
            for p in puzzles:
                if len(mine) == need:
                    return
                k = kind(p)
                if p[0] not in used and (k == len(KINDS) or count[k] < most) and valid(p):
                    used.add(p[0])
                    count[k] += 1
                    mine.append(p)

        near = sorted(pool[n], key=order)
        take(near, days)                                       # at most one of a theme for each day
        take(near)
        if len(mine) < need:                                   # too few: the closest ones from the levels around it
            middle = 700 + 200 * n
            take(sorted((p for q in pool for p in q), key=lambda p: (abs(p[3] - middle), order(p))))
        if len(mine) < need:
            sys.exit(f"Not enough puzzles for level {n} of {month}. Nothing changed.")
        mine.sort(key=lambda p: (kind(p), order(p)))           # dealt out like cards, so the same theme lands on different days
        chosen.append(sorted((mine[d::days] for d in range(days)), key=lambda l: order(l[0])))
    return [p for d in range(days) for mine in chosen for p in mine[d]]


def write_index(ratings=None):
    """ratings: {file: today's ratings}. Without them the known ones stay, and a new file starts with its own."""
    index = ROOT / "puzzles/index.json"
    known = json.loads(index.read_text()) if index.exists() else {}
    files = ["puzzles.json"] + sorted(f"puzzles/{f.name}" for f in (ROOT / "puzzles").glob("*.json") if f.name != "index.json")
    out = {}
    for f in files:
        data, own = (ROOT / f).read_bytes(), None
        mark = hashlib.sha256(data).hexdigest()[:8]
        if ratings and f in ratings:
            own = ratings[f]
        elif f in known and known[f][0] == mark:
            own = known[f][1]
        out[f] = [mark, own or [p[3] for p in json.loads(data)]]
    index.write_text(json.dumps(out, separators=(",", ":")) + "\n")


def main(src, today):
    now = today.year * 12 + today.month - 1
    name = lambda m: f"puzzles/{m // 12}-{m % 12 + 1:02}.json"
    paths = ["puzzles.json"] + sorted(f"puzzles/{f.name}" for p in ("2*.json", "land-*.json") for f in (ROOT / "puzzles").glob(p))
    files = {f: json.loads((ROOT / f).read_text()) for f in paths if f == "puzzles.json" or f >= name(now - BACK)}  # "land" comes after any month
    where = {p[0]: (f, i) for f, l in files.items() for i, p in enumerate(l)}
    index = ROOT / "puzzles/index.json"
    known = json.loads(index.read_text()) if index.exists() else {}
    ratings = {f: known[f][1] if f in known else [p[3] for p in l] for f, l in files.items()}
    pool, seen, fixed, moved = [[] for _ in range(LEVELS)], 0, set(), 0
    with src:
        for p in rows(src):
            seen += 1
            r = int(p["Rating"])
            q = [p["PuzzleId"], p["FEN"], p["Moves"], r, " ".join(t for t in p["Themes"].split() if t in THEMES)]
            if q[0] in where:
                f, i = where[q[0]]
                ratings[f][i] = r
                moved += f[8:9] == "2" and level(r) != i % (LEVELS * PER_DAY) // PER_DAY
                old = files[f][i]
                if (q[1:3] != old[1:3] or set(q[4].split()) > set(old[4].split())) and valid(q):
                    files[f][i] = q[:3] + [old[3], q[4]]        # its place was chosen by the old rating; today's is in the index
                    fixed.add(f)
            elif (400 <= r < 2800 and int(p["Popularity"]) >= 90 and int(p["NbPlays"]) >= 800
                    and int(p["RatingDeviation"]) <= 85):
                pool[level(r)].append(q)
    if seen < 5_000_000:
        sys.exit(f"Only {seen} puzzles in the download, so it looks incomplete. Nothing changed.")
    used, new = set(where), []
    for m in range(now + 1, now + AHEAD + 1):
        if name(m) not in files:
            f = name(m)
            files[f] = choose(f[8:15], calendar.monthrange(m // 12, m % 12 + 1)[1], pool, used)
            ratings[f] = [p[3] for p in files[f]]
            new.append(f)
    (ROOT / "puzzles").mkdir(exist_ok=True)
    for f in fixed.union(new):
        (ROOT / f).write_text("[\n" + ",\n".join(json.dumps(p, separators=(",", ":")) for p in files[f]) + "\n]\n")
    for f in set(paths) - set(files):
        (ROOT / f).unlink()
    write_index(ratings)
    print(f"New: {new}. Corrected: {sorted(fixed)}. Dropped: {sorted(set(paths) - set(files))}. "
          f"{moved} daily puzzles have a rating outside their level now.")


if __name__ == "__main__":
    main(open(sys.argv[1], "rb") if len(sys.argv) > 1 else urllib.request.urlopen(
        urllib.request.Request(URL, headers={"User-Agent": "puzzle update"}), timeout=120), datetime.date.today())
