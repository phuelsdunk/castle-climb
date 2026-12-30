# Personal style

The app uses its result in `human-style.js`. It asks how much one player differs from the average player of the same rating, in Lichess Blitz games. Players are random codes, and games and data stay out of this repository.

Result (861 players, 193,448 later moves scored by Stockfish, players and games kept aside for the test):
- Openings: a fixed personal choice. The real move gets 29% from the average player, 36% with 4 numbers, 41% with 16 and 47% when the player's own earlier choices are remembered.
- Later moves: small but real. About 5 numbers catch 86% of what the full set of 33 features catches. Clearest at low ratings, weak above 1900.
- Later moves say almost nothing about openings (1% or less), and something about pace (about 12%).

`tools/opponent.sh` does what the app needs (`tools/OPPONENT.md`). Everything, in a folder DIR outside the repository:
1. `extract.py`: Blitz games from parts of a Lichess file. `select.py games.txt DIR 90 240`: players and positions. `pop.py games.txt DIR 5`: the average opening choices.
2. `openfit.py`, `traits.py`, `together.py`: the openings.
3. `../human/score.cjs`: Stockfish on every position, as `s.0.jsonl` to `s.3.jsonl`. `dump.mjs APP DIR 0` to `3`: the features.
4. `ceiling.py DIR` (first, it saves the average weights), `planted.py DIR` (must find 3 numbers, then none), `dims.py DIR 0 3` (also 1 and 2), `shared.py DIR`. All four, and `export.py`, load `stylefit.py`, which does the fitting.
5. For the app: `export.py DIR` (style.json: 10 directions, their size by rating, and the mix that is really strength) and `loyalty.py DIR` (loyal.json). `put.mjs` puts them into `human-style.js` as `STYLE` and `TRUST`.
6. `loyal.mjs APP DIR` compares invented people with the real players. The fitted loyalty alone was too weak, because real players nearly always repeat a favourite and now and then do something else: so `loyal` is the fit times 0.25 (minus 1.386 in the first column) and `odd` is 4%.
7. `../human/match.mjs` with `new:1400:style new:1400`: do they stay as strong as their rating?
