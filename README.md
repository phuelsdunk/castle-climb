# Castle Climb

A chess game that works offline: over 11,000 rated puzzles, XP and ranks, daily streaks, a three-minute rush and mistake review.

Eight castles, from wood to diamond, with 146 pieces: each piece is one opening. Every block has its own opening, the most played at the bottom, and you build them in any order: scaffolding holds up what has nothing below it yet. Tap a block, start on its board and play good moves to the end of the known moves, three times as White and three times as Black. Or just play from the first move, and your opponent steers you to a block you still need. Your own moves are up to you. Later castles hold deeper and rarer openings, and together the pieces cover the whole opening book. Moves outside the book are judged by Stockfish in the browser.

Hints in three steps, a reason for every wrong move, an explorer that rates and explains any move, and games against an opponent that plays like people at the player's level, fitted on rated Lichess games with Stockfish's scores. The explanations are templates filled in from Stockfish's analysis and the board; no AI runs in the app.

Opening names: [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0). `book-data.js` is made (`tools/book`) from the [Lichess broadcast database](https://database.lichess.org/#broadcasts) and is shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Engine: [Stockfish.js 19](https://github.com/nmrugg/stockfish.js), unmodified, GPL 3 (`stockfish-license.txt`).

Puzzles: [Lichess open database](https://database.lichess.org) (CC0). Rules engine: chess.js (BSD-2-Clause, licence at the top of `chess.js`). Font: Fredoka (SIL Open Font License 1.1).

When you change a file, raise the number of `V` in `sw.js` once per release (5.4 to 5.5), so that phones get the new version.

New puzzles arrive by themselves: `.github/workflows/new-puzzles.yml` runs `tools/update_puzzles.py` once a month. It adds Today's three for the month a year ahead (3 puzzles a day for each of 10 levels), refreshes all ratings and drops months older than a year.
