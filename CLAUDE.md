# Castle Climb

**This repository is the home of the app. Make every change here, on GitHub, not in a Claude artifact.**

The player uses the website: https://phuelsdunk.github.io/castle-climb/ (GitHub Pages, from `main`). A change reaches them only once it is on `main`. There are older copies of the game as Claude artifacts; don't update those and don't treat them as the current version. When the player says "the app" or "the web", they mean this site.

## Rules for every change
- Raise the number of `V` in `sw.js`, or phones keep the old version. Add every new file to `FILES` in `sw.js`, or the app breaks offline.
- The app updates by itself: it looks for a new version when it opens and when the player comes back to it, and reloads on a main page, never during a puzzle or game (end of `app.js`). The number of `V` is shown at the bottom of Me.
- Design changes need approval first. Before changing how a screen looks or adding a new one, draw mockups in the app's own style, show them to the player and wait for a yes. If there are several good ideas, show them side by side and say which one you would pick.
- Never lose progress. It lives in `localStorage` under `castle-climb-v1`. Keep that key, keep old saves loading (`adopt()` in `app.js`), and test with a save from the previous version.
- The game must work offline and without a build step: plain ES modules, no outside requests.
- `.github/workflows/new-puzzles.yml` commits new puzzles every month, so pull before you start.
- The repository is public: no secrets and no personal details.
- Use simple, friendly wording that suits all ages, with piece names instead of notation in explanations.

## The explorer looks back
The explorer is for looking back at something finished: a puzzle, a climb, a game or a castle piece. What the app already knows must be on screen right away.
- Whoever opens it hands over a tree: the solution and the tries, the lines of a piece, or the moves played (`playedTree`).
- It starts where there are marked moves to see. They show at once, with labels and arrows, and can be played. Never hide them behind a wait for Stockfish.
- Ratings, explanations and Stockfish's other good moves fill in afterwards. The marked moves keep their place.
- After a game or a climb (`hunt`), the double arrows jump between the player's own mistakes and blunders. Stockfish looks through the game in the background; the buttons are grey until it is sure there is one that way. They follow the verdict on screen. After a puzzle they jump between the wrong moves that were tried (`tries`).

## Files
- `app.js`: state, home, puzzles, hints, trophies. Four tabs: Home (`home`), Castle (`openings`), Puzzles (`train`), Me (`badges`). Each activity has one place; the big button on Home is only a shortcut. `S.th` counts clean solves per theme for a trophy; there is no theme page. `SHOWN` picks the eight trophies on the page, the rest of `BADGE` is counted silently. Back returns to `tab`, the page it was started from. `index.html`: page and styles.
- `explain.js`: hints and explanations, templates filled from Stockfish's output. If one sounds wrong, fix the rule, not the single case.
- `analysis.js`: the explorer, shared by puzzles, openings and games. It takes a tree of marked moves (`treeOf`): a puzzle's solution and tries, or the answered and open lines of a castle piece (tap the piece twice). `versus.js`: games against an opponent that plays like people of its rating: moves counted in Lichess games in the opening, then chances from Stockfish's scores (`human.js`, data in `human-book.js`, made by `tools/human`). `SPEEDS` lists every speed, `S.games` the unfinished games (any number without a clock or with days per move, one with a clock, which keeps running while the player is away), `S.gs` the ratings for bullet, blitz and rapid, `S.gr` the one that Daily and No clock share, `S.fs` how often each speed was picked: the four most picked are the buttons on the page. `S.game` is from when there was only one game: `adopt()` moves it over. `human-fast.js`: weights for bullet and blitz, and how long people think (`tools/human`). No tips, opening names or castle link during or after these games; the explorer opens with the played moves marked. `fish.js`: the engine.
- `climb.js`: the castle page and the climbs.  No hints and no explanations during a climb: those belong in the explorer. After a mistake it says why.
- `pieces.js`: what a castle asks for. It holds what you meet in at least 1 of `RARE` games: only the opponent's choices make a position rarer, never the player's, so any sound move of the player's counts, however rare. It is finished when every known reply of the opponent, as White and as Black, leads to a line you finished. The player's own moves are free: one good move per position is enough, and openings they never allow aren't asked. Completeness is about the opponent's answers, never about the player's choices. The pieces are chunks of about the same size, named and cut by hand (`PIECES`, one list for two castles; the count must match `parts()`). A piece is not found, started (the same drawing, cut to a full row at the bottom and half a row on top, only on the ground or on built pieces) or built. No finer steps and no counters per piece. The opponent steers to started pieces before new ones (`steer`). `S.ln`: the finished lines, `S.own`: castles finished, `S.bt`: pieces built, `S.hf`: how many are started in the current castle, `S.vd`: discovered variants. `S.cp` (points) and `S.cc` are from older rules: keep them, old saves are turned into lines once (`S.lv`).
- `castle.js`: materials, the drawings, their parts and the home scene. `book.js`, `book-data.js`: the opening book. `openings.js`: opening mistakes and `weigh()`, Stockfish's verdict on a move. `S.op` holds the floors of the opening towers that are gone: keep it, old saves turn it into points.
- `gear.js`: what your piece wears on Home. The best puzzle rating decides the piece; the best rating of each group of games (`S.gp`) gives one item: sword for bullet, shield for blitz, cape for rapid, armour for Daily and No clock, in bronze (first finished game), silver (1000), gold (1400) or diamond (1800). Gear is never lost. Pieces on the board stay plain.
- `taken.js`: the captured pieces next to every board and the lead in points; pawns get a number (×3), other pieces are drawn. `sync()` in `app.js` fills them in, the list of games does it in `versus.js`.
- `diary.js`: the diary, opened from Home: finished games (`S.pg`) and puzzles (`S.pp`, older ones from `S.seen` without a date) by day, with filters. `thumb.js`: the small boards in lists.
- `elo.js`: puzzle rating. `cloud.js`: account saving inside Claude; does nothing on the website.
