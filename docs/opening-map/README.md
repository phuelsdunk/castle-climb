# The opening map as a network

A plan, not in the game yet. It says which places there are, how they are joined and in which order they open. The land in 3D comes later.

- `network.json`: the network.
- `index.html`: the same network to look at. Open it in a browser, and press Play from the start to try the order.

## What is on it

| | |
|---|---|
| Openings | 146, three of them harbours |
| Puzzle places | 108, 12 in each land |
| Places for games | 36, 4 in each land |
| Tunnels and magic gates | 24 and 10, each with two mouths |
| Islands | King's Continent, Queen's Continent, English Isle |

Not placed yet: Today's three, Rush, the repair shops, the fortune tellers and the pigeon towers.

## The rules

- **Famous first.** The most played openings stand by the harbour and their variations behind them. No opening is more than 5 levels from its harbour.
- **Four ways at most** from every place, ships not counted. Where an opening has more variations, they share a crossing. No two roads cross.
- **Evenly spread.** All roads are about equally long. A road that stays too long gets a puzzle place in the middle, a gap gets one that joins two openings, and some dead ends get one too.
- **Nobody needs puzzles, games or passages** to reach an opening. A puzzle place on the way to an opening can be walked past.
- **Harder further out:** easy puzzles and games near the harbour, hard ones far away. Themes stand near the opening they fit (`tools/map/data/tricks.json`) where the spacing allows it.
- **Games are side branches.** They can take long, so each has a road of its own that ends there.
- **Secret exits, as in Mario.** A tunnel or gate is a place of its own beside an opening. Its side road appears once that opening is passed. You come out at the other mouth, and the opening beside it is open, even if no road has reached it yet. Tunnels stay on an island, gates lead to another one. Both ends reach the same board by other moves, in at least 100 games of the book. One to an opening at most.
- **The harbour lies in a bay,** so that the lands fan out around it. At the edge of the island they were squeezed and the first roads got too long.

## How to read `network.json`

- `places`: `id` is what the game uses: the moves for an opening (the key of the piece, `-` for the start), `T..` for a puzzle place and `S..` for a place for games (`land-data.js`). `cross..`, `tunnel..` and `gate..` are only names in this file. `level` counts openings from the harbour along the main roads.
- `roads`, by `kind`:
  - `main`: the way to an opening. It appears once the opening before it is passed. With `crossings` it lies behind that many further crossings, and one of the places before them has to be passed too.
  - `either`: over a puzzle place or to a game. It appears once the place at one of its ends is passed.
  - `loop`: between two openings that share positions. It appears once both are passed.
  - `passage`: the side road to a tunnel or gate.
- `passages`: the two openings, their mouths, and the moves and number of games that join them.
- `x`, `y`: where it stands in the plan. Distances matter, the exact spot doesn't.

## Still open

- Should magic gates wait for the gold flag (won with both colours), so that they stay special?
- Should ships sail only after a few levels, so that a new player begins with one island?
- Indian Lands and English Isle have no tournament among their games.
