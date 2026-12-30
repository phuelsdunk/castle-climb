# The opening map (mockup)

Sicily as a land you walk through: every place is an opening of the book, and the roads lead from one to the next. Nothing here is in the app yet.

`python3 build.py` puts everything into `out/index.html`, one page that works offline.

| File | What it holds |
|---|---|
| `world.mjs` | Makes the land, settles the places and builds the roads. Writes `data/world.json` |
| `map.js` | Name, text and drawing of each place, and the helpers for roads and mountains |
| `places.js` | Drawings of the places, and the helpers and colours all drawings share |
| `assets.js` | Small things beside the roads, one entry each: where, how many, how big, drawing |
| `play.js` | Placing things, fog, walking, climbs, side quests |
| `page.html` | Page and styles |
| `data/` | Boards, moves and links from the opening book, and the scripts (`.mjs`) they came from |

## How the land is made
`node world.mjs` tries many lands for about 50 seconds and keeps the best; `node world.mjs 53` makes the one in use again (about a second). Then run `build.py`.

1. **Land:** a few humps, bent and frayed by noise. A land that touches the edge of the canvas is thrown away, or its coast would be cut straight. Rivers run downhill to the sea.
2. **Places:** they look for flat, dry ground near water, with room around them, and close to the openings they belong to.
3. **Roads, one by one:** each takes the cheapest way. Climbing a cliff costs, a bridge costs more, rough ground a little, and a road that is already there is nearly free. Where roads meet there is a crossing.
4. **The rest:** mountains, woods and small things on the free ground.

The best land has at most 4 ways at every stop, short ways and few roads that lead through another place.

## Changing it
- **Change or add a drawing:** edit its entry in `assets.js`, then `node sheet.cjs` shows all of them on one picture. Things find a free spot by themselves: they never stand on a road, a place or the river.
- **More or fewer of something:** its `n` in `assets.js`, then `node world.mjs 53` and `build.py`.
- **Another region:** its places in `map.js` and its links at the top of `world.mjs`; the drawings stay the same.
- **Rules:** a stop has 4 ways on at most, all roads are equal, no panel from the bottom.
- **Check:** `node walk.mjs` (every place can be reached, every move is legal), `node shot.cjs` (a first walk with pictures) and `node more.cjs` (visits everything). The last two need Playwright.
