# Films: showing why, on the board

A prototype, not part of the app. After a puzzle (later: a mistake in an opening or a game) the board plays a short film: the moves, arrows, rings, a ghost for "what if", and what it wins. Rules and Stockfish write it, nothing by hand. `GOAL.md` has the questions a film must answer.

- `sh ex.sh`, then `node film.mjs <seed> <how many> <out.json> [files with puzzles to leave out]` makes films. Needs `/usr/games/stockfish` (`apt-get install stockfish`). 300 take about 8 seconds. The same seed gives the same films.
- `node read.mjs <from 0> <how many> <file.json>` prints them as text, which is what a grader reads, with `RUBRIC.md`.
- `node promise.mjs` tries every reply against each "The rook comes next".
- `rounds/`: the graded films of four rounds (`rN.json`, as they were when graded) and the grades with reasons.
- `pages/try`: play a puzzle, then its film. `pages/slip`: an opening mistake and a game mistake, both written by hand. To run one, put `chess.js`, `taken.js` and `fredoka.woff2` of the app beside it, and for `try` the films as `puzzles.json`. The player is in `play.js`.

## Results on new puzzles, graded by a separate Claude

| Round | Good | Unclear | Wrong |
|---|---|---|---|
| 1 (100) | 69 | 27 | 4 |
| 2 (94) | 75 (80%) | 18 | 1 |
| 3 (94) | 77 (82%) | 13 | 4 |
| 4 (100) | 83 | 12 | 5 |

The faults of round 4 are fixed since, but nobody graded that. No person has graded any of it.

## What we learned
- Counting that a film says something is not enough: three of four wrong films in round 3 came from a sum that counted captures nobody saw.
- One line of Stockfish is no proof. Check a promise against their second best answer, or all of them. Clear its memory before each question, or the same film comes out differently.
- Never ask Stockfish about a position where the side that just moved stands in check: it crashes and the script hangs.
- Still weak: king moves, pawn races, "That makes your idea possible" without a reason, and films over 30 seconds.

## The quick film
The player's wishes since the first long ones: a tiny analysis of a few seconds, for openings, games and puzzles alike; one short sentence that stays from start to end, because nobody can read and watch at the same time; and a loop that shows the mistake beside the good move. (A version in between never went back and showed the better move only as an arrow.)
- After a mistake or a missed puzzle: the move with a cross and their answer, then the same board again with the good move and a tick, over and over. After a solved puzzle: the solution, over and over. Where motion is switched off it plays once.
- `quick.mjs` cuts it from the long film (`mistake.mjs`, `film.mjs`), which stays for a later "Look deeper" in the explorer. `timeline()` makes the steps, `sayBad()` and `sayGood()` choose the sentence.
- `node try.mjs cases.jsonl films.json` makes them and prints them, `node cut.mjs films.json > pages/quick/cases.json` is what the page needs.
- `pages/quick`: play them, mark them, copy the marks. It also needs `chess.js`, `taken.js`, `explain.js` and `fish.js` from the app beside it.
- Speed (`node speed.js cases.jsonl 12 4`, a real browser with the app's Stockfish in a worker): with Stockfish four times slower, half the films are ready in 2.5 s (openings) and 1.9 s (games), 9 of 10 in 2.9 s and the slowest in 3.0 s. That took fewer positions for each question (150 thousand in place of 250): of 56 films 6 got another sentence and 5 another better move. Only Stockfish is slowed here, not the page, and nobody has measured it on a real phone, so the app should still begin in the background when a climb or game is over.
- `PLACES.md`: every place on the map, what stands there afterwards and which film fits.

## Before anything was changed: 100 of each kind
Graded by separate agents that saw only the rubric (`RUBRIC-MISTAKES.md`, for puzzles `RUBRIC.md` and `RUBRIC-MISSED.md`). Cases and grades: `rounds/o0`, `g0`, `p0`. Each number can be off by about 8 to 10.

| | Good | Unclear | Wrong |
|---|---|---|---|
| Opening mistakes, the app's text | 25 | 60 | 15 |
| Game mistakes, the app's text | 27 | 56 | 17 |
| Puzzles, the film of the prototype (the app's text for a wrong try) | 73 | 20 | 7 |

Why game mistakes fail today: an empty reason ("The trade helps them more", "You lose more than you get"), a free piece or a fork that was missed and isn't named, a trade told as a loss, and nothing about what the better move does.

## Practice: the quick films on examples already used
50 openings and 50 games out of `o0` and `g0`, graded by the same strict rubric, before the loop existed (`rounds/o0-quick`, `g0-quick`). It isn't a round: the sentences had been improved on these very examples, so the numbers look a bit too good.

| | Good | Unclear | Wrong |
|---|---|---|---|
| Opening mistakes | 19 | 27 | 4 |
| Game mistakes | 24 | 24 | 2 |

What was missing, and what `seen()` in `quick.mjs` does about it since: a free piece or a recapture that was missed, a piece that is chased or can't get away, a trade that brings out their queen. Sentences that fit almost any move, or the better move no more than the bad one, are dropped. Not graded again yet. Still open: why the centre matters, danger to the king, and what a better move leads to later.
