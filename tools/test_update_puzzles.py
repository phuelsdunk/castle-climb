"""Checks how Today's three are chosen, with made-up puzzles. Needs: chess, zstandard, node. Usage: python3 tools/test_update_puzzles.py"""
import json, subprocess
import update_puzzles as u

u.valid = lambda p: True
DAYS = 31


def month(themes):
    pool = [[[f"{n}-{i}", "", "", 700 + 200 * n, themes(i)] for i in range(400)] for n in range(u.LEVELS)]
    l = u.choose("2028-01", DAYS, pool, set())
    assert l == u.choose("2028-01", DAYS, pool, set())                                    # always the same
    assert len({p[0] for p in l}) == len(l) == DAYS * u.LEVELS * u.PER_DAY
    assert all(u.level(p[3]) == i % 30 // 3 for i, p in enumerate(l))                     # each in the place of its level
    return [[u.kind(p) for p in l[i:i + 3]] for i in range(0, len(l), 3)]


# the same themes as in the app (land-data.js)
app = json.loads(subprocess.check_output(["node", u.ROOT / "tools/tricks/places.mjs"]))["themes"]
assert sorted(map(sorted, u.KINDS)) == sorted(sorted(t.split()) for t in app)
# three in four are quick checkmates, and still no day has two
for d in month(lambda i: "mateIn1" if i % 4 else ["fork", "pin", "skewer"][i // 4 % 3]):
    assert len(set(d)) == 3, d
month(lambda i: "mateIn1")                                                                # only one theme: repeats are fine
print("All good")
