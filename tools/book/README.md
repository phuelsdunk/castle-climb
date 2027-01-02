# How the opening book grows

`book-data.js` comes from the tournament games in the Lichess broadcast database. A move is in the book when it was played in at least 8 games from a position of the book. To add the moves of newer games, with an empty folder `data` next to the repository, and the commands run from the repository:

1. Download the monthly files (`lichess_db_broadcast_*.pgn.zst`, under 1 GB together) from https://database.lichess.org/#broadcasts into `../data`.
2. `cargo run --release --manifest-path tools/book/Cargo.toml --target-dir ../data/target -- 40 8 ../data/*.zst > ../data/edges.tsv` counts the first 40 moves of every game (20 by each side), merged by position. It takes a few seconds and about 1.5 GB of memory.
3. `python3 tools/book/grow.py ../data/edges.tsv ../data/scores.json stockfish` adds what is new to `book-data.js`. Stockfish rates the new positions, and once more with a longer look where a move is close to a mistake. Needs the Python package `chess`, Node and Stockfish.
4. The moves in it are packed (`tools/pack.mjs`, unpacked by `pack.js`). Put the new mark of `book-data.js` in `sw.js` and run `node tools/test.mjs`.

Nothing is ever taken out, because saves hold finished lines. The format has room for 262,144 positions: a lower limit than 8 games needs a new one (6 games would give about 311,000).
