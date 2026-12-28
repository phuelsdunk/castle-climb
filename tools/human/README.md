# How the opponent was fitted

The opponent copies how people of its rating play. `human-book.js` holds the counted opening moves and the weights of `human.js`. To make it again, with an empty folder `data` outside the repository:

1. Download the first part of a month from https://database.lichess.org/ (`curl -r 0-240000000`).
2. `filter.py month.zst games.txt`: rated Rapid and Classical games, without bots.
3. `walk.py games.txt data/w N 4` for N = 0 to 3: opening moves, and one later position per player. Every fifth game is kept aside for testing.
4. `merge.py data 2400`, then `score.cjs engine.js data/pos.json data/s N 4 1500` for N = 0 to 3: every legal move, scored by the app's Stockfish at depths 1 to 8.
5. `dump.mjs app data`, `fit.py data`: the weights (`W.json`) and the comparison on the games kept aside. `book.py data out.js 30`: the opening table. Put both in `human-book.js` as `HABITS` and `WEIGHTS`.

Checks: `mixk.mjs` (how much counted games should weigh), `exit.mjs` (when people leave the opening book), `uci.cjs` (Stockfish's own strength setting), `match.mjs` (games between opponents). `old-opponent.mjs` is the opponent before this one.

If a feature in `human.js` changes, fit again: the weights belong to the features by their order.
