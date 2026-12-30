# How to make the numbers behind an opponent again

An opponent is made of measured numbers. This page is for anyone, person or AI, who wants to make them again, check them or change them. One script does it, and the app stays as it is until you copy a file over.

```
pip install -r tools/requirements.txt      # Python 3.11 or newer. Also needed: Node 22, bash, curl, awk
tools/opponent.sh DATA moves               # DATA: a folder outside the repository
tools/opponent.sh DATA style
tools/opponent.sh DATA life
```

New files go to `DATA/new`. `tools/compare.mjs DATA/new` shows how they differ from the app. A finished step is kept, so after a break the same command goes on where it stopped; delete a file to make it again.

| Step | Makes | Source at database.lichess.org | More |
|---|---|---|---|
| `moves` | `human-book.js` (opening table, weights), `human-fast.js` (weights for bullet and blitz, thinking times) | first 240 MB of November 2026 | `human/README.md` |
| `style` | `STYLE` and `TRUST` in `human-style.js` | four parts of November 2026, 2.1 GB, the ranges are in the script | `style/README.md` |
| `life` | prints what the numbers in `life.js` were set from | Blitz of 2013 and 2014, and the parts of `style` for the gaps between speeds | `life/README.md` |

The thinking times and the opening table come out the same to the last digit. The rest is still being checked.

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
