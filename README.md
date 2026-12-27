# Castle Climb

A chess puzzle game that works offline: 9,570 rated puzzles, XP and ranks, daily streaks, a three-minute rush, theme training and mistake review.

Puzzles: [Lichess open database](https://database.lichess.org) (CC0). Rules engine: chess.js (BSD-2-Clause, licence at the top of `chess.js`). Font: Fredoka (SIL Open Font License 1.1).

When you change a file, raise the number of `V` in `sw.js`, so that phones get the new version.

New puzzles arrive by themselves: `.github/workflows/new-puzzles.yml` runs `tools/update_puzzles.py` once a month, up to 40,000 puzzles.
