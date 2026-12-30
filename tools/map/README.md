# The opening map (mockup)

Sicily as a land you walk through: every road is a move, every place an opening of the book. Nothing here is in the app yet.

`python3 build.py` puts everything into `out/index.html`, one page that works offline.

| File | What it holds |
|---|---|
| `map.js` | The plan: places, crossings, roads, tunnels, gates, river, cliffs, mountains |
| `places.js` | Drawings of the places, and the helpers and colours all drawings share |
| `assets.js` | Small things beside the roads, one entry each: where, how many, how big, drawing |
| `play.js` | Placing things, fog, walking, climbs, side quests |
| `page.html` | Page and styles |
| `data/` | Boards, moves and links from the opening book, and the scripts (`.mjs`) they came from |

- **Change or add a drawing:** edit its entry in `assets.js`, then `node sheet.cjs` shows all of them on one picture. Things find a free spot by themselves: they never stand on a road, a place or the river.
- **More or fewer of something:** its `n` in `assets.js`.
- **Another region:** a new plan in `map.js`; the drawings stay the same.
- **Rules:** a stop has 4 ways on at most, all roads are equal, no panel from the bottom.
- **Check:** `node walk.mjs` (every place can be reached, every move is legal), `node shot.cjs` (a first walk with pictures) and `node more.cjs` (visits everything). The last two need Playwright.
