# How the opponent was fitted

The opponent copies how people of its rating play. `human-book.js` holds the counted opening moves and the weights of `human.js`. `tools/opponent.sh` does all of this (`tools/OPPONENT.md`). The steps, with an empty folder `data` outside the repository:

1. Download the first part of November 2026 from https://database.lichess.org/ (`curl -r 0-240000000`).
2. `filter.py month.zst games`: rated games without bots, in `games.bullet`, `games.blitz` and `games.rapid` (with Classical).
3. `walk.py games.rapid data/w N 4` for N = 0 to 3: opening moves, and one later position per player. Every fifth game is kept aside for testing.
4. `merge.py data 2400`, then `score.cjs engine.js data/pos.json data/s N 4 1000000` for N = 0 to 3: every legal move, scored by the app's Stockfish at depths 1 to 8. The last number is a limit in seconds: if it is reached, positions are missing and the weights change.
5. `dump.mjs app data`, `fit.py data`: the weights (`W.json`) and the comparison on the games kept aside. `book.py data human-book.js 30`: the opening table and the weights.

## Games with a clock

Bullet and Blitz have their own weights, Rapid and slower games use the ones above. All share the opening table: in Blitz a table of its own was hardly better (chance given to the real move 25.4% against 25.3%).

1. Steps 3 to 5 with `games.blitz` in `data/blitz` and `games.bullet` in `data/bullet`; add `0 8` to `walk.py` so that positions with little time stay in, use 1200 instead of 2400 for `merge.py`, and give `fit.py` the number `LOW` of `human.js` (90), which adds a term for how little time is left.
2. `think.py games.blitz 180+2 data/think.180+2.json` for each clock: how long people think. `times.mjs` compares the result with real games.
3. `fast.mjs folder data` writes `human-fast.js` into the folder.

Checks: `mixk.mjs` (how much counted games should weigh), `exit.mjs` (when people leave the opening book), `uci.cjs` (Stockfish's own strength setting), `match.mjs` (games between opponents). `old-opponent.mjs` is the opponent before this one.

If a feature in `human.js` changes, fit again: the weights belong to the features by their order.

After `human-book.js` or `human-fast.js` has changed, run `node tools/pack.mjs`: the app reads them packed from `data/`.
