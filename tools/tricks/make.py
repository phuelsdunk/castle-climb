"""Chooses the puzzles for the 108 puzzle places on the map from the Lichess open database (CC0).

puzzles/land-4.json       the places of land 4: EACH puzzles for every theme, in the order of THEMES in land-data.js
tools/map/data/tricks.json  {place: [where its road comes from, how often its theme comes up after that opening, 1 = as usual]}

A place gets puzzles from its land's own openings first, spread over its ratings. The choice depends only on the
database and the puzzle's ID. Run it once: tools/update_puzzles.py keeps the ratings fresh afterwards.

Usage: python3 tools/tricks/make.py lichess_db_puzzle.csv.zst, then node docs/opening-map/terrain.mjs. Needs: chess, zstandard, node.
"""
import collections, hashlib, json, math, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from update_puzzles import THEMES as KNOWN, rows, valid, write_index  # noqa: E402

EACH = 50
# themes that belong together stand side by side: the first next to the opening it fits, the second behind it
PAIRS = [(3, 6), (5, 1), (10, 4), (7, 0), (11, 9), (2, 8)]
LOW, HIGH = 500, 2700


def main(path):
    app = json.loads(subprocess.check_output(["node", ROOT / "tools/tricks/places.mjs"]))
    tricks, (easy, medium) = app["tricks"], app["band"]
    themed = [set(t.split()) for t in app["themes"]]
    families = collections.defaultdict(set)  # the openings of each land. The names in the database: Opening_Family Opening_Variation
    for _, r, tag, _rest in app["openings"]:
        families[r].add(tag)
    wanted = {tag for _, _, tag, _ in app["openings"]}
    lands = {tag: {r for r in families if tag in families[r]} for tag in wanted}
    band = lambda r: 0 if r < easy else 1 if r <= medium else 2
    places = collections.defaultdict(list)
    for i, t in tricks.items():
        places[t["t"], t["lv"]].append((i, t["r"]))
    taken = {p[0] for f in [ROOT / "puzzles.json", *(ROOT / "puzzles").glob("2*.json")] for p in json.loads(f.read_text())}
    pool = {i: [] for i in tricks}
    count, total = collections.defaultdict(collections.Counter), collections.Counter()
    with open(path, "rb") as src:
        for p in rows(src):
            themes, tags = set(p["Themes"].split()), [t for t in p["OpeningTags"].split() if t in wanted]
            mine = [k for k, t in enumerate(themed) if t & themes]
            if p["OpeningTags"]:
                total.update(["all", *mine])
                for t in tags:
                    count[t].update(["all", *mine])
            rating = int(p["Rating"])
            if not mine or p["PuzzleId"] in taken or not (LOW <= rating < HIGH and int(p["Popularity"]) >= 88
                    and int(p["NbPlays"]) >= 600 and int(p["RatingDeviation"]) <= 90):
                continue
            home = {r for t in tags for r in lands[t]}
            rank = hashlib.sha256(p["PuzzleId"].encode()).digest()
            for k in mine:
                for i, r in places[k, band(rating)]:
                    # without an opening of the land only a part is kept: there are far more than needed
                    if r in home or rank[0] < 40 or k in (5, 7):
                        pool[i].append((r not in home, rank, [p["PuzzleId"], p["FEN"], p["Moves"], rating,
                                        " ".join(t for t in p["Themes"].split() if t in KNOWN)]))
    used, chosen, own = set(), {}, {}
    for i in sorted(pool, key=lambda i: len(pool[i])):  # the rarest first
        lv, l = tricks[i]["lv"], []
        a, b = [(LOW, easy), (easy, medium), (medium, HIGH)][lv]
        steps = [[] for _ in range(5)]
        for q in sorted(pool[i], key=lambda q: q[:2]):
            steps[min(4, (q[2][3] - a) * 5 // (b - a))].append(q)
        while len(l) < EACH and any(steps):
            for s in steps:
                while s and len(l) < EACH:
                    q = s.pop(0)
                    if q[2][0] not in used and valid(q[2]):
                        used.add(q[2][0])
                        l.append(q)
                        break
        if len(l) < EACH:
            sys.exit(f"Only {len(l)} puzzles for {i}. Nothing changed.")
        chosen[i], own[i] = sorted((q[2] for q in l), key=lambda p: (p[3], p[0])), sum(not q[0] for q in l)
    # where each pair stands: next to the opening after which its two themes come up most. Few puzzles count little
    def often(tag, k):
        usual = total[k] / total["all"]
        return (count[tag][k] + 300 * usual) / (count[tag]["all"] + 300) / usual
    where = {}
    for r, hub in enumerate(app["hubs"]):
        name = lambda k: next(i for i, t in tricks.items() if t["r"] == r and t["t"] == k)
        harbour = r in (4, 5, 8)  # there one easy and one hard place stand right at the start
        pairs = PAIRS[:5] if harbour else PAIRS
        best = {0: (0, [])}
        for i, land, tag, rest in app["openings"]:
            if land != r or rest or i == hub and harbour:
                continue
            for done, (s, l) in list(best.items()):
                for n, (a, b) in enumerate(pairs):
                    v = s + math.log(often(tag, a)) + math.log(often(tag, b)) + 9
                    if not done >> n & 1 and v > best.get(done | 1 << n, (-1,))[0]:
                        best[done | 1 << n] = (v, l + [(n, i, tag)])
        for n, i, tag in max(best.values())[1]:
            a, b = pairs[n]
            where[name(a)], where[name(b)] = [str(i), round(often(tag, a), 2)], [name(a), round(often(tag, b), 2)]
        if harbour:
            where[name(2)], where[name(8)] = [str(hub), 1], [str(hub), 1]
    for r in range(len(app["hubs"])):
        l = [p for i in sorted((i for i in chosen if tricks[i]["r"] == r), key=lambda i: tricks[i]["t"]) for p in chosen[i]]
        (ROOT / f"puzzles/land-{r}.json").write_text("[\n" + ",\n".join(json.dumps(p, separators=(",", ":")) for p in l) + "\n]\n")
    (ROOT / "tools/map/data/tricks.json").write_text(json.dumps(where, separators=(",", ":")) + "\n")
    write_index()
    tags = {str(i): tag for i, _, tag, _ in app["openings"]}
    for i in sorted(where):
        print(i, tricks[i]["name"], "|", tags.get(where[i][0], where[i][0]), f"x{where[i][1]}", "| from its land:", own[i], "of", EACH)


if __name__ == "__main__":
    main(sys.argv[1])
