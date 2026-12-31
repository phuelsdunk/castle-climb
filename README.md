# Castle Climb

**[Play it in your browser](https://phuelsdunk.github.io/castle-climb/)**

A chess game that works offline once it has loaded: over 16,000 rated puzzles, three new ones every day for your level, XP and ranks, daily streaks, a three-minute rush and mistake review.

The chess openings are a world to walk through: three islands with nine lands, from Sicily to the Indian Lands, 146 openings, 108 puzzle places and 108 places for games. Every place is a level. You find out which opening it is by playing it, good moves to the end of the known moves, and which trick a puzzle place is about by solving three. At a place for games you choose the speed and win against somebody who likes the openings of that land. Then new roads appear, and sometimes a side road to a tunnel or a magic gate that brings you somewhere else, even to another island. Playing it with the other colour earns a gold flag. Puzzles wait on the roads. After ten places ships sail to a fourth island, with Today's three, a three-minute rush, puzzles and opponents in easy, medium and hard, tournaments from knockouts to Armageddon, a repair shop for your mistakes, and a fortune teller who opens the explorer. Your own moves are up to you. Together the places cover the whole opening book. Moves outside the book are judged by Stockfish in the browser.

Hints in three steps, a reason for every wrong move, an explorer that rates and explains any move, and games against an opponent that plays like people at the player's level, fitted on rated Lichess games with Stockfish's scores. The explanations are templates filled in from Stockfish's analysis and the board; no AI runs in the app.

Opening names: [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0). `book-data.js` is made (`tools/book`) from the [Lichess broadcast database](https://database.lichess.org/#broadcasts) and is shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Engine: [Stockfish.js 19](https://github.com/nmrugg/stockfish.js), unmodified, GPL 3 (`stockfish-license.txt`).

Puzzles: [Lichess open database](https://database.lichess.org) (CC0). Rules engine: chess.js (BSD-2-Clause, licence at the top of `chess.js`). The map is drawn with three.js (MIT, licence in `three.js`). Music: on the map tunes of the 12th to 14th century (free of rights), listed in `docs/sound-design.md`, at the board melodies written for this game. Sounds of the pieces: real ones, from [Freesound](https://freesound.org) by JJTaynos, el_boss, Amatsuuu, simone_ds and pbimal (CC0, listed in `tools/sound`). Font: Fredoka (SIL Open Font License 1.1, `fredoka-license.txt`).

Working on the app: the rules and what each file does are in [CLAUDE.md](CLAUDE.md), how the data was made is in the README of each folder in `tools`.
