# Castle Climb

**[Play it in your browser](https://phuelsdunk.github.io/castle-climb/)**

A chess game that works offline once it has loaded: over 11,000 rated puzzles, three new ones every day for your level, XP and ranks, daily streaks, a three-minute rush and mistake review.

Eight castles, from wood to diamond, with 146 pieces: each piece is one opening. Every block has its own opening, the most played at the bottom, and you build them in any order: scaffolding holds up what has nothing below it yet. The openings lie on a map: three continents with nine lands, from Sicily to the Indian Lands. You walk from place to place, the fog lifts, and tunnels and magic gates show where different moves lead to the same position. Climb a place: start on its board and play good moves to the end of the known moves, three times as White and three times as Black. Or just play from the first move, and your opponent steers you to a place you still need. Your own moves are up to you. Later castles hold deeper and rarer openings, and together the pieces cover the whole opening book. Moves outside the book are judged by Stockfish in the browser.

Hints in three steps, a reason for every wrong move, an explorer that rates and explains any move, and games against an opponent that plays like people at the player's level, fitted on rated Lichess games with Stockfish's scores. The explanations are templates filled in from Stockfish's analysis and the board; no AI runs in the app.

Opening names: [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0). `book-data.js` is made (`tools/book`) from the [Lichess broadcast database](https://database.lichess.org/#broadcasts) and is shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Engine: [Stockfish.js 19](https://github.com/nmrugg/stockfish.js), unmodified, GPL 3 (`stockfish-license.txt`).

Puzzles: [Lichess open database](https://database.lichess.org) (CC0). Rules engine: chess.js (BSD-2-Clause, licence at the top of `chess.js`). Sounds of the pieces: real ones, from [Freesound](https://freesound.org) by JJTaynos, el_boss, Amatsuuu, simone_ds and pbimal (CC0, listed in `tools/sound`). Font: Fredoka (SIL Open Font License 1.1, `fredoka-license.txt`).

Working on the app: the rules and what each file does are in [CLAUDE.md](CLAUDE.md), how the data was made is in the README of each folder in `tools`.
