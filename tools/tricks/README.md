# The puzzle places

`make.py` chooses the puzzles for the 108 puzzle places on the map from the [Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0): 50 for each, into `puzzles/land-0.json` to `puzzles/land-8.json`. The names, themes and difficulties are in `land-data.js`.

- A puzzle has to be well tested and liked, is never one of the app's other puzzles, and comes from a game with an opening of its land where there are enough. The ratings are spread over the whole difficulty.
- It also counts how often a theme comes up after each opening compared with all puzzles, and puts pairs of related themes next to the opening they fit best (`tools/map/data/tricks.json`). Few puzzles count little. Some links are strong, others hardly there: it is a story for the map, not a rule of chess.
- Run it only to choose again: a player may meet puzzles twice then. `python3 tools/tricks/make.py lichess_db_puzzle.csv.zst`, then `node docs/opening-map/terrain.mjs`. The monthly job keeps the ratings fresh.
