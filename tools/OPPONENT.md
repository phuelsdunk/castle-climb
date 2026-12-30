# How to make the numbers behind an opponent again

An opponent is made of measured numbers. This page is for anyone, person or AI, who wants to make them again, check them or change them. One script does it, and the app stays as it is until you copy a file over.

```
pip install -r tools/requirements.txt      # Python 3.11 or newer. Also needed: Node 22, bash, curl, awk
tools/opponent.sh DATA moves               # DATA: a folder outside the repository
tools/opponent.sh DATA style
tools/opponent.sh DATA life
```

New files go to `DATA/new`. `tools/compare.mjs DATA/new` shows how they differ from the app. A finished step is kept, so after a break the same command goes on where it stopped. It doesn't notice when something before it has changed: after a change to the code or the data, start with a new folder (the downloads `month.zst` and `style/snap.*` can move along).

| Step | Makes | Source at database.lichess.org | More |
|---|---|---|---|
| `moves` | `human-book.js` (opening table, weights), `human-fast.js` (weights for bullet and blitz, thinking times) | first 240 MB of November 2026 | `human/README.md` |
| `style` | `STYLE` and `TRUST` in `human-style.js` | four parts of November 2026, 2.1 GB, the ranges are in the script | `style/README.md` |
| `life` | prints what the numbers in `life.js` were set from | Blitz of 2013 and 2014, and the parts of `style` for the gaps between speeds | `life/README.md` |

## What to expect
Checked on 30 December 2026 with four processor cores, against the numbers in version 9.14:

| Numbers | Result |
|---|---|
| Opening table, thinking times, weights for Blitz and Bullet | the same to the last digit |
| Weights for Rapid (also Daily and No clock) | not the same, but as good: both give the real move 28.4% in games kept aside. The ones in the app come from other positions, drawn before these tools were saved. No reason to replace them |
| Style: the 861 players, their 193,448 positions, loyalty to openings, the size of the directions and `TRUST` | the same |
| Style: the 10 directions, and what belongs to them (`strong`, `fix`) | nearly the same: 0.999 alike, spread 1.03 times the app. A second fit on the same scores gives exactly the same file, so the small rest comes from the first run |
| `life.js`: gaps between speeds, how speeds move together, what age adds | the same; how far people are from the gap within 6 points |
| `life.js`: `K`, `FORM`, `LAST` and the random walk | 32 points a game is sure. The other three are not: the data fit many mixes about equally well (`life/README.md`) |

`moves` takes about an hour, `life` half an hour, nearly all of it downloads, and `style` about an hour and a half, nearly all of it Stockfish.

## Set by hand
These were chosen by comparing, not fitted, so no script gives them:
- `human.js`: `LOW` (90 seconds), `MIX` (8, see `human/mixk.mjs`), how much a bad position makes people run out of time, and the 300 counted games from which the table alone decides (`versus.js`).
- `versus.js`: the clocks that borrow the times of another one, and the factor for it (`human/times.mjs`).
- `human-style.js`: loyalty counts a quarter of the fit and `odd` is 4% (`style/loyal.mjs`); the pace of .13 is the spread that `style/traits.py` prints.
- `life.js`: `WALK` is 55 instead of the fitted 63, because age already sets people apart; how often people play; Daily; the sizes for age.
- `bots.js`: names, titles and looks.

## If you change something
- A feature in `human.js`: make `moves` and `style` again, the weights belong to the features by their order.
- `STYLE` or the order of the draws in `person()` or `life()`: read `CLAUDE.md` first. Unfinished games would get another person, and `S.my` becomes worthless.
