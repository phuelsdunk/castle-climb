# Measuring what the game says

How good are the messages after a game, a puzzle, a climb, Rush or a break? The method and the results are in `docs/game-design.md` ("The game's messages"). The texts come from `feedback.js`.

- `games.mjs` gets 750 real games with clocks from the open database of Lichess (CC0), without names: `games.json`. Only needed again for other games.
- `draw.mjs <seed> <how many> <file.json> [folder of the app] [only this kind]` draws random moments. It makes up a player's save, plays the moment in the real app in a browser, and writes down the facts and what is on screen. Finished games are real ones, puzzles are solved or missed on the board, climbs are played against the book and Stockfish. Needs Playwright with Chromium. It reads the app's files while it runs, so don't change them meanwhile; for an older version give it a folder made with `git worktree`.
- `RUBRIC.md` is what the grader gets. It was written before the first round.
- `sheet.mjs make` turns moments into a mixed sheet without saying where they come from, `sheet.mjs count` adds up the grades.
- `opposite.mjs` counts every sentence about a finished game on won and on lost games. One that fits both says little.

`moments/` (baseline, five rounds and the last check with the new and the old texts) has every moment that was graded, and `.key.json` says which number on the sheet it was. `grades/` has the label and the reason for each. The id of a moment is its seed and its place. The same seed draws the same player and the same game, but days and Stockfish's answers can differ.

What the made-up moments leave out: real feelings, moves somebody chose for a reason, and habits over weeks.
