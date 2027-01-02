# The opening map

The map of the game, in this form since version 12: which places there are, how they are joined, in which order they open, and the land they stand on. It is made in three steps. Each step has a page to look at, and the next one starts only when the player likes it, because a change in an early step changes everything after it.

| Step | Decides | Made by | Look at |
|---|---|---|---|
| 1 Network | which places there are, who is joined to whom, what opens when | by hand and with scripts, see below | `index.html` (Play from the start tries the order) |
| 2 Land | coasts, heights, rivers, where every place stands, how the roads and ships run | `node terrain.mjs` (3 minutes), then `node picture.cjs` | `land.html`, flat drawings |
| 3 3D | nothing new: the game draws it | `world.js`, `art/` | the game, or `3d.html` for the whole map at once |

The pages need a web server (or the website: `docs/opening-map/3d.html`), only `index.html` opens by itself. `picture.cjs` needs Playwright (`NODE_PATH=$(npm root -g)`).

## Step 1: the network

`network.json` is all there is. Its even grid only shows that everything has room; on land the places lie freely. How it was made: every book move that leads from one opening into another is a possible road. Each opening gets the road by its own moves, the most played first, and places are spread out evenly. Roads that stay too long get a puzzle place or a place for games, then gaps and dead ends do. The two kinds are mixed so that they take turns, and puzzle places trade spots within their land until most are close to the opening their theme fits. The scripts for this were not kept.

Check: every place can be reached without a passage, no road crosses another, four ways at most.

## Step 2: the land

`terrain.mjs` always makes the same land for the same numbers in `SEED`. It borrows the generator of the app (`tools/map/world.mjs`); `around.js` is what is new.

1. The generator makes the land first, without knowing the network: coasts, cliffs, valleys and rivers. It is far bigger than the places need (`PAD`), so whole regions stay empty: room for later, and something to look at.
2. The network looks for its home. Every harbour with open sea to its south and a way out for ships is tried, with the plan turned, mirrored and stretched. The best is where most of it already stands on good ground.
3. Every place then looks for a good spot of its own: level, dry, not too close to others, near those it is joined to. Some regions are friendlier than others, so there are crowded corners and lonely roads.
4. Only where a road would still cross a narrow bay does the land reach across. The way of the ships stays free.
5. Every road looks for the cheapest way over the ground, but only through the strip that is nearer to it than to any other road. So roads wind and never cross. Where water cuts that strip off, it goes round.
   Two roads that leave a place side by side then become one road, as people would build them, and fork where they really part: far enough from the place, on level ground, away from rivers, with room for an arrow (`CLEAR`) between all three. The fork is a crossing of its own (`J1000` and up) and only in the land: `network.json` doesn't know it. The shared pieces stand at the end of the list of roads, because saves know a road by its number.
6. `sea.mjs` puts the islands into one sea: apart from each other, with the three harbours looking onto the same water, on a map that is neither long nor wide. Then it draws the ship lanes over open water, clear of the coasts: always the shortest way. The special island comes last, far out: at least 2,500 steps (`FAR`) from every other lane, while a ship lifts the mist only 700 steps around it. So nobody sails past it before it opens.

It stops when roads cross, a place stands in a river or on a slope, a road finds no way or a harbour is shut in: then take another number. About every third number works for the big continent.

7. `app.mjs` turns all of it into the land of the game: `land/N.json` and `land/all.json` of the repository. Every road says there what opens it.

`land/N.json` in this folder also holds what only painting needs, `land/sea.js` the places of the islands and the lanes, `land/flat-N.webp` the flat pictures. The heights go straight to `land/N.relief` of the game: `hills()` in `tools/map/hills.mjs` first turns the steps and cliffs into soft land with round hills, mountains and volcanoes. `node terrain.mjs land` leaves the islands where they are in the sea; when `sea.mjs` finds other spots, `app.mjs` says which numbers belong into `land-data.js`.

## Step 3: the 3D map

The game draws the land from `land/N.json` and `land/N.relief` (`world.js`, `art/ground.js`) and opens place after place (`order()` and `roads()` in `map.js`). `node docs/places-look/app.mjs` says how big each place may be: run it when places have moved. `3d.html` shows everything at once with all names: it is for looking, not for playing. `flat.js` and `signs.js` are the flat drawings of older versions, which `picture.cjs` still uses.

Check: `node tools/test.mjs` (every place can be reached, every place blocks what lies behind it, nobody sails past Champions' Isle before it opens, and being at a place opens nothing), names can be read from near, ships don't touch land, and it works on a phone.

## What is on it

| | |
|---|---|
| Openings | 146, three of them harbours |
| Puzzle places | 108, 12 in each land |
| Places for games | 108, more in the lands that are played more: Sicily 23, Lantern Hills 16, English Isle 15, Indian Lands 14, Queen's Gambit 11, London Shores 10, Caro-Kann 7, France 7, Wild Woods 5 |
| Tunnels and magic gates | 24 and 10, each with two mouths |
| Islands | King's Continent, Queen's Continent, English Isle, and Champions' Isle for the special places |

The three big islands have nothing but openings, puzzle places, places for games and the passages. Everything special is on Champions' Isle, once each: Today's three, Rush, Easy, Medium and Hard puzzles (any theme), Easy, Medium and Hard opponent (choose a speed, play somebody with any openings), each 150 below, at or 150 above your own rating, Tournaments (several games for one flag, drawn at random), the repair shop and the fortune teller (the explorer). There is no pigeon tower any more.

## The rules

- **Famous first.** The most played openings stand by the harbour and their variations behind them. No opening is more than 5 levels from its harbour.
- **Four ways at most** from every place, ships not counted. Where an opening has more variations, they share a crossing. No two roads cross.
- **Roads that go the same way are one road.** They fork where they part, not at the place itself, so every arrow has its own direction and enough room for a finger (the player's wish).
- **Evenly spread.** All roads are about equally long. A road that stays too long gets a puzzle place or a place for games in the middle, a gap gets one that joins two openings, and some dead ends get one too.
- **Every place has to be passed before the road goes on, as in Mario,** no matter if it is a harbour, an opening, a puzzle place or a place for games (the player's wish). Ships are a way on as well: the pier appears once the first harbour is passed. What lies behind it isn't there before: no road, only mist. On the way to an opening there are 3 to 4 puzzle places and games on average, 7 at most. Only tunnels and gates are extra.
- **Only success opens a road.** A game is passed with a win, an opening with one good climb, a puzzle place with three puzzles solved without help.
- **Always at your own level.** Every difficulty is the player's own rating plus or minus a number, for puzzles and for games. A puzzle place has a fixed level: easy, medium or hard. At a place for games you choose only the speed, then a random opponent comes, drawn around your rating at that speed. It is one single game: a whole tournament on the road could stop you for an hour.
- **Champions' Isle opens after some progress:** ships go there from every harbour once 10 places are passed (`OPEN` in `map.js`). Before that nothing shows that it exists. It is where advanced players come back to every day. Nothing blocks there and nothing has to be finished. Whoever played before this map has it open at once.
- **Themes stand near the opening they fit** (`tools/map/data/tricks.json`): 70 of the 108 puzzle places are 1 or 2 steps from it, none more than 7. Among those, easy ones tend to be nearer to the harbour, and a puzzle place right beside a harbour is always an easy one.
- **A place for games is home to an opening style.** Its opponents like the openings in `players`; everything else about them (style, pace, how loyal they are to their openings) is random. The openings of a land, in the order of their moves, are cut into equal shares of all games in the book, one for each place. So whoever visits places at random meets the same mix of players as in real life, up to 1.5%. That is why popular lands have more places. A bot chooses only its own moves: against another first move it plays like anybody else.
- **Secret exits, as in Mario.** A tunnel or gate is a place of its own beside an opening. Its side road appears once that opening is passed. You come out at the other mouth, and the opening beside it is open, even if no road has reached it yet. Passing it also opens the road back towards the harbour, so it is never a dead end. Tunnels stay on an island, gates lead to another one. Both ends reach the same board by other moves, in at least 100 games of the book. One to an opening at most.
- **In the plan the harbour lies in a bay,** so that the lands fan out around it. At the edge they were squeezed and the first roads got too long.

## How to read `network.json`

- `places`: `id` is what the game uses: the moves for an opening (the key of the piece, `-` for the start), `T..` for a puzzle place and `S..` or `G..` for a place for games (`land-data.js`). Ids never change, so the number in one can name another land than `land`: 20 of them moved. `players` lists the openings its opponents like, with their share. `champ`, `daily`, `rush`, `p0` to `p2` (puzzles), `r0`, `random`, `r2` (opponents), `cup`, `fix` and `see` are the places on Champions' Isle. `cross..`, `tunnel..` and `gate..` are only names in this file. `level` counts openings from the harbour along the main roads.
- `roads`, by `kind`:
  - `main`: the way to an opening. It appears once the opening before it is passed. With `crossings` it lies behind that many further crossings, and one of the places before them has to be passed too.
  - `either`: over a puzzle place or a place for games, between two openings or at a dead end. It appears once the place at one of its ends is passed.
  - `loop`: between two openings that share positions. It appears once both are passed.
  - `passage`: the side road to a tunnel or gate.
  - `free`: on Champions' Isle, always open.
- `passages`: the two openings, their mouths, and the moves and number of games that join them.
- `x`, `y`: where it stands in the plan. Distances matter, the exact spot doesn't.

## Still open

- Should magic gates wait for the golden floor (won with both colours), so that they stay special? Now they open like tunnels, after one good climb.
- Should ships sail only after a few levels, so that a new player begins with one island? Now they sail from the start.

## Speed of the 3D map
Audit for 13.0, 300x420 at two dots per point, drawn by the processor (no graphics chip), so only the comparison counts:

| Part of a picture | Before | After |
|---|---|---|
| Paint pass, normal view | 212 ms | 163 ms |
| Paint pass, far view | 292 ms | 233 ms |
| Ink pass | 123 ms | 78 ms |
| Script (`gather()`, `houses()`) | under 1 ms | under 1 ms |

What helped, with the same picture dot by dot (more than 99.99%):
- **Front to back:** things, then land, then sea (`renderOrder`), so what is covered is never painted.
- **Ink in pairs:** two spots across from each other are read together and once. Lists in the shader (`float j[20]`) made it more than twice as slow.
- **Marks in one size** when only one size shows (`turn2`, `lie.y`).

- **Sliding** (15.8): while the map moves, only the strip that comes in is painted, and a place whose model has just arrived. At 300x420 and three dots per point 85 ms in place of 476, at two dots about 105 in place of 300. What remains of that is mostly the corners of the models, which a graphics chip does much faster. `tools/map/pan.cjs` compares slid pictures with whole ones.

- **The ink without detours** (15.14): the twenty spots around a dot are written out, so their sines aren't worked out again for every dot, and the flat sea no longer looks for steps in depth. Ink pass 79 ms before, 62 after (300x420 at two dots per point).
- **Only what grows** (15.14): a growing road paints the land around its tip, and all of it once at the end. Lifting mist needs only the ink again. With two roads growing a frame took 302 ms before and 179 after in the normal view, 411 and 135 at zoom .3.

Tried and left out (15.14): **coarser ground with the whole world on the screen.** About a quarter to two fifths faster, but 2 to 5% of the picture changed enough to see, mostly on the mountains.

Tried and left out (15.8), also measured without a graphics chip:
- **The noise from a small picture**: no faster (paint pass 245 ms before, 265 after).
- **Looking for lines only where there can be one** (blocks of 8 x 8 dots, three quarters of them empty): the same picture dot by dot, but only 4 to 10% faster, for three more passes.

Sliding needs the parallel camera. With a perspective one `draw()` would have to paint everything whenever the map moves; that nothing is painted while nothing moves, and that the map gets sharp again when it stands still, works with any camera.

The app reads `land/` packed: run `node tools/pack.mjs` at the end.
