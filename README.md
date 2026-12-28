# Castle Climb

A chess game that works offline: over 11,000 rated puzzles, XP and ranks, daily streaks, a three-minute rush and mistake review.

Eight castles, from wood to diamond: play any opening against the usual replies, discover variants and build the castle piece by piece. It is finished when you have a good answer to everything the opponent can play, as White and as Black. Your own moves are up to you. Every castle adds rarer moves from the opening book. A climb ends when its known moves run out; moves outside are judged by Stockfish in the browser.

Hints in three steps, a reason for every wrong move, an explorer that rates and explains any move, and games against an opponent that plays like people at the player's level, fitted on rated Lichess games with Stockfish's scores. The explanations are templates filled in from Stockfish's analysis and the board; no AI runs in the app.

Opening names: [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0). `book-data.js` is made from the [Lichess broadcast database](https://database.lichess.org/#broadcasts) and is shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Engine: [Stockfish.js 19](https://github.com/nmrugg/stockfish.js), unmodified, GPL 3 (`stockfish-license.txt`).

Puzzles: [Lichess open database](https://database.lichess.org) (CC0). Rules engine: chess.js (BSD-2-Clause, licence at the top of `chess.js`). Font: Fredoka (SIL Open Font License 1.1).

When you change a file, raise the number of `V` in `sw.js`, so that phones get the new version.

New puzzles arrive by themselves: `.github/workflows/new-puzzles.yml` runs `tools/update_puzzles.py` once a month, up to 40,000 puzzles.
