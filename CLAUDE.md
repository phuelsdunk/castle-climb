# Castle Climb

**This repository is the home of the app. Make every change here, on GitHub, not in a Claude artifact.**

The player uses the website: https://phuelsdunk.github.io/castle-climb/ (GitHub Pages, from `main`). A change reaches them only once it is on `main`. There are older copies of the game as Claude artifacts; don't update those and don't treat them as the current version. When the player says "the app" or "the web", they mean this site.

## Rules for every change
- Raise the number of `V` in `sw.js`, or phones keep the old version. Add every new file to `FILES` in `sw.js`, or the app breaks offline.
- After an update the player may have to close and reopen the app once: the first visit still shows the stored copy.
- Never lose progress. It lives in `localStorage` under `castle-climb-v1`. Keep that key, keep old saves loading (`adopt()` in `app.js`), and test with a save from the previous version.
- The game must work offline and without a build step: plain ES modules, no outside requests.
- `.github/workflows/new-puzzles.yml` commits new puzzles every month, so pull before you start.
- The repository is public: no secrets and no personal details.
- Use simple, friendly wording that suits all ages, with piece names instead of notation in explanations.

## Files
- `app.js`: state, home, puzzles, hints, trophies. Four tabs: Home (`home`), Castle (`openings`), Puzzles (`train`), Me (`badges`). Each activity has one place; the big button on Home is only a shortcut. `S.th` counts clean solves per theme for a trophy; there is no theme page. `SHOWN` picks the eight trophies on the page, the rest of `BADGE` is counted silently. Back returns to `tab`, the page it was started from. `index.html`: page and styles.
- `explain.js`: hints and explanations, templates filled from Stockfish's output. If one sounds wrong, fix the rule, not the single case.
- `analysis.js`: the explorer, shared by puzzles, openings and games. `versus.js`: games against Stockfish. `fish.js`: the engine.
- `climb.js`: the castle page and the climbs. A castle holds the book moves of one rarity (`RARE`), each good move is a point (`S.cp`), points build the castles in order (`NEED`). `S.cc`: good climbs per castle and opening, in the order found; `S.vd`: discovered variants. Finding everything is not a goal: points alone open the next castle. No hints and no explanations during a climb: those belong in the explorer. After a mistake it says why.
- `castle.js`: materials, the drawings, their parts and the home scene. `book.js`, `book-data.js`: the opening book. `openings.js`: opening mistakes and `weigh()`, Stockfish's verdict on a move. `S.op` holds the floors of the opening towers that are gone: keep it, old saves turn it into points.
- `elo.js`: puzzle rating. `cloud.js`: account saving inside Claude; does nothing on the website.
