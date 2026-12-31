# The opening map

The map of the game since version 11: which places there are, how they are joined, in which order they open, and the land they stand on. It is made in three steps. Each step has a page to look at, and the next one starts only when the player likes it, because a change in an early step changes everything after it.

| Step | Decides | Made by | Look at |
|---|---|---|---|
| 1 Network | which places there are, who is joined to whom, what opens when | by hand and with scripts, see below | `index.html` (Play from the start tries the order) |
| 2 Land | coasts, heights, rivers, where every place stands, how the roads and ships run | `node terrain.mjs` (3 minutes), then `node picture.cjs` | `land.html`, flat drawings |
| 3 3D | nothing new: it paints the ground for the game | `node ../../tools/map/bake.cjs` | the game, or `3d.html` for the whole map at once |

The pages need a web server (or the website: `docs/opening-map/3d.html`), only `index.html` opens by itself. `picture.cjs` and `bake.cjs` need Playwright (`NODE_PATH=$(npm root -g)`).

## Step 1: the network

`network.json` is all there is. Its even grid only shows that everything has room; on land the places lie freely. How it was made: every book move that leads from one opening into another is a possible road. Each opening gets the road by its own moves, the most played first, and places are spread out evenly. Roads that stay too long get a puzzle place, then gaps and dead ends do, and games go on side branches. Puzzle places then trade spots within their land until most are close to the opening their theme fits. The scripts for this were not kept.

Check: every place can be reached, all openings without a single game or passage, no road crosses another, four ways at most.

## Step 2: the land

`terrain.mjs` always makes the same land for the same numbers in `SEED`. It borrows the generator of the app (`tools/map/world.mjs`); `around.js` is what is new.

1. The generator makes the land first, without knowing the network: coasts, cliffs, valleys and rivers. It is far bigger than the places need (`PAD`), so whole regions stay empty: room for later, and something to look at.
2. The network looks for its home. Every harbour with open sea to its south and a way out for ships is tried, with the plan turned, mirrored and stretched. The best is where most of it already stands on good ground.
3. Every place then looks for a good spot of its own: level, dry, not too close to others, near those it is joined to. Some regions are friendlier than others, so there are crowded corners and lonely roads.
4. Only where a road would still cross a narrow bay does the land reach across. The way of the ships stays free.
5. Every road looks for the cheapest way over the ground, but only through the strip that is nearer to it than to any other road. So roads wind and never cross. Where water cuts that strip off, it goes round.
6. `sea.mjs` puts the islands into one sea: apart from each other, with the three harbours looking onto the same water, on a map that is neither long nor wide. Then it draws the ship lanes over open water, clear of the coasts and of each other.

It stops when roads cross, a place stands in a river or on a slope, a road finds no way or a harbour is shut in: then take another number. About one number in ten works for the big continent.

7. Today's three, Rush and a repair shop for every land, and a fortune teller and a pigeon tower for every island, get a short side road wherever there is room (`SPOTTED`). They are not in `network.json`.
8. `app.mjs` turns all of it into the land of the game: `land/N.json` and `land/all.json` of the repository. Every road says there what opens it.

`land/N.json` in this folder also holds what only painting needs, `land/sea.js` the places of the islands and the lanes, `land/flat-N.webp` the flat pictures. The heights go straight to `land/N.relief` of the game. `node terrain.mjs land` leaves the islands where they are in the sea; when `sea.mjs` finds other spots, `app.mjs` says which numbers belong into `land-data.js`.

## Step 3: the 3D map

`bake.cjs` paints the ground (`land/N.ground`, `land/N.webp`, `land/ground.json`) and writes the marks of the big files into `sw.js`. The game then draws it (`world.js`, `models.js`) and opens place after place (`order()` and `links()` in `map.js`). `3d.html` shows everything at once with all names: it is for looking, not for playing.

Check: `node tools/test.mjs` (every place can be reached, no opening before the puzzle places on its way, and there is always a way back to the harbour), names can be read from near, ships don't touch land, and it works on a phone.

## What is on it

| | |
|---|---|
| Openings | 146, three of them harbours |
| Puzzle places | 108, 12 in each land |
| Places for games | 108, 12 in each land, 4 of them tournaments |
| Tunnels and magic gates | 24 and 10, each with two mouths |
| Islands | King's Continent, Queen's Continent, English Isle |

Besides: Today's three, Rush and a repair shop in each land, a fortune teller and a pigeon tower on each island.

## The rules

- **Famous first.** The most played openings stand by the harbour and their variations behind them. No opening is more than 5 levels from its harbour.
- **Four ways at most** from every place, ships not counted. Where an opening has more variations, they share a crossing. No two roads cross.
- **Evenly spread.** All roads are about equally long. A road that stays too long gets a puzzle place in the middle, a gap gets one that joins two openings, and some dead ends get one too.
- **Nobody needs games or passages** to reach an opening. A puzzle place on the way to an opening blocks the road until it is solved or tried three times (since 11.2). That is fair because its puzzles follow the player's rating and get easier after a miss.
- **Themes stand near the opening they fit** (`tools/map/data/tricks.json`): 62 of the 108 puzzle places are 1 or 2 steps from it, none more than 5. Among those, easy ones tend to be nearer to the harbour.
- **Games get harder further out.**
- **Games are side branches.** They can take long, so each stands at the end of a short road that leads nowhere else: beside an opening, a puzzle place or a crossing, one at most to each. Every land has each of the 12 kinds (`EVENTS` in `events.js`) once, and every kind is easy, medium and hard in three lands each. Every land has an easy, a medium and a hard tournament. The 36 places from version 10 keep their name, kind and difficulty.
- **Secret exits, as in Mario.** A tunnel or gate is a place of its own beside an opening. Its side road appears once that opening is passed. You come out at the other mouth, and the opening beside it is open, even if no road has reached it yet. Tunnels stay on an island, gates lead to another one. Both ends reach the same board by other moves, in at least 100 games of the book. One to an opening at most.
- **In the plan the harbour lies in a bay,** so that the lands fan out around it. At the edge they were squeezed and the first roads got too long.

## How to read `network.json`

- `places`: `id` is what the game uses: the moves for an opening (the key of the piece, `-` for the start), `T..` for a puzzle place and `S..` for a place for games (`land-data.js`). `G..` for one that came with version 11: the land and the number of the event (a and b are 10 and 11). `cross..`, `tunnel..` and `gate..` are only names in this file. `level` counts openings from the harbour along the main roads.
- `roads`, by `kind`:
  - `main`: the way to an opening. It appears once the opening before it is passed. Four games beside a crossing use it too. With `crossings` it lies behind that many further crossings, and one of the places before them has to be passed too.
  - `either`: over a puzzle place or to a game. It appears once the place at one of its ends is passed. A game beside a puzzle place is there as soon as you can walk to that place.
  - `loop`: between two openings that share positions. It appears once both are passed.
  - `passage`: the side road to a tunnel or gate.
- `passages`: the two openings, their mouths, and the moves and number of games that join them.
- `x`, `y`: where it stands in the plan. Distances matter, the exact spot doesn't.

## Still open

- Should magic gates wait for the gold flag (won with both colours), so that they stay special? Now they open like tunnels, after one good climb.
- Should ships sail only after a few levels, so that a new player begins with one island? Now they sail from the start.
