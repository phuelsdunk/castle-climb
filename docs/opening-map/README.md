# The opening map as a network

A plan, not in the game yet. It says which places there are, how they are joined and in which order they open. The land in 3D comes later.

- `network.json`: the network.
- `index.html`: the same network to look at. Open it in a browser, and press Play from the start to try the order.

- `land.html`: the network on its land, the step before the 3D map. It needs the pictures in `land/`.

## On land

The network only says who is joined to whom. Its even grid was there to show that everything has room; on land the places and roads lie freely.

- `node terrain.mjs` makes the land (`land/0.json` to `land/2.json`), always the same for the same numbers in `SEED`. `around.js` is the part that is new; noise, cliffs, valleys, borders and scenery are the generator's own (`tools/map/world.mjs`).
- `node picture.cjs` paints it and writes `land.html`. Needs Playwright. It uses the flat drawings the app had before the 3D map.

How the land is made:
1. The app's own generator makes the land first, without knowing the network: coasts, cliffs, valleys and rivers. It is far bigger than the places need (`PAD`), so whole regions stay empty: room for later, and something to look at.
2. The network looks for its home. Every harbour with open sea to its south and a way out for ships is tried, with the plan turned, mirrored and stretched. The best is where most of it already stands on good ground.
3. Every place then looks for a good spot of its own: level, dry, not too close to others, near those it is joined to. Some regions are friendlier than others, so there are crowded corners and lonely roads.
4. Only where a road would still cross a narrow bay does the land reach across. The way of the ships stays free.
5. Every road looks for the cheapest way over the ground, but only through the strip that is nearer to it than to any other road. So roads wind and never cross. Where water cuts that strip off, it goes round.

It stops when roads cross, a place stands in a river or on a slope, a road finds no way or a harbour is shut in: then take another number. About one number in ten works for the big continent.

## What is on it

| | |
|---|---|
| Openings | 146, three of them harbours |
| Puzzle places | 108, 12 in each land |
| Places for games | 108, 12 in each land, 4 of them tournaments |
| Tunnels and magic gates | 24 and 10, each with two mouths |
| Islands | King's Continent, Queen's Continent, English Isle |

Not placed yet: Today's three, Rush, the repair shops, the fortune tellers and the pigeon towers.

## The rules

- **Famous first.** The most played openings stand by the harbour and their variations behind them. No opening is more than 5 levels from its harbour.
- **Four ways at most** from every place, ships not counted. Where an opening has more variations, they share a crossing. No two roads cross.
- **Evenly spread.** All roads are about equally long. A road that stays too long gets a puzzle place in the middle, a gap gets one that joins two openings, and some dead ends get one too.
- **Nobody needs puzzles, games or passages** to reach an opening. A puzzle place on the way to an opening can be walked past.
- **Harder further out:** easy puzzles and games near the harbour, hard ones far away. Themes stand near the opening they fit (`tools/map/data/tricks.json`) where the spacing allows it.
- **Games are side branches.** They can take long, so each stands at the end of a short road that leads nowhere else: beside an opening, a puzzle place or a crossing, one at most to each. Every land has each of the 12 kinds (`EVENTS` in `events.js`) once, and every kind is easy, medium and hard in three lands each. Every land has an easy, a medium and a hard tournament. The 36 places the app has already keep their name, kind and difficulty.
- **Secret exits, as in Mario.** A tunnel or gate is a place of its own beside an opening. Its side road appears once that opening is passed. You come out at the other mouth, and the opening beside it is open, even if no road has reached it yet. Tunnels stay on an island, gates lead to another one. Both ends reach the same board by other moves, in at least 100 games of the book. One to an opening at most.
- **In the plan the harbour lies in a bay,** so that the lands fan out around it. At the edge they were squeezed and the first roads got too long.

## How to read `network.json`

- `places`: `id` is what the game uses: the moves for an opening (the key of the piece, `-` for the start), `T..` for a puzzle place and `S..` for a place for games (`land-data.js`). `G..` is a place for games that the app doesn't have yet: the land and the number of the event (a and b are 10 and 11). `cross..`, `tunnel..` and `gate..` are only names in this file. `level` counts openings from the harbour along the main roads.
- `roads`, by `kind`:
  - `main`: the way to an opening. It appears once the opening before it is passed. Four games beside a crossing use it too. With `crossings` it lies behind that many further crossings, and one of the places before them has to be passed too.
  - `either`: over a puzzle place or to a game. It appears once the place at one of its ends is passed.
  - `loop`: between two openings that share positions. It appears once both are passed.
  - `passage`: the side road to a tunnel or gate.
- `passages`: the two openings, their mouths, and the moves and number of games that join them.
- `x`, `y`: where it stands in the plan. Distances matter, the exact spot doesn't.

## Still open

- Should magic gates wait for the gold flag (won with both colours), so that they stay special?
- Should ships sail only after a few levels, so that a new player begins with one island?
