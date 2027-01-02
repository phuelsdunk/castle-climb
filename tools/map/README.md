# The opening map

Three islands with nine lands and a small one for the special places, made by code from fixed numbers. `land/0.json` to `land/3.json` (one island each) and `land/all.json` (where each place is, the ship lanes, where every tunnel and magic gate comes out) are the result; never edit them by hand. The app reads them packed: run `node tools/pack.mjs` after every change.

**How the map is planned and made, step by step, is in `docs/opening-map/README.md`.** Here are the generator and the tools for looking at it.

- `world.mjs` is the generator of the land. `docs/opening-map/terrain.mjs` takes its parts and runs them; it can't be run by itself.
- `node regions.mjs` reads from the opening book which land each place belongs to and which places share positions, into `data/regions.json`. Only needed when pieces or lands change.
- `node pan.cjs` moves the map and compares it dot by dot: the same land must look the same wherever it is on the screen, and names must move with it. Run it after every change to `world.js` or `art/`. Needs Playwright.
- Safari's engine runs on Linux too: `apt install webkit2gtk-driver xvfb`, then `WebKitWebDriver` with its `MiniBrowser`. It has no touch, but shows how long a frame takes. In December 2026 a frame took a second there while Chrome was fine.
- `node mill.cjs` lets the mills of the map turn and compares the land around them with a whole new picture, at every zoom, and measures a turn and a step of a moving map. `node docs/places-look/moving/check.mjs map` looks whether their sails and wheels hit anything.
- `node phone.mjs` makes a page that measures the map on a real phone (`phone.html`), into `out/phone`: publish it as a private artifact that declares `db`. Its results are in the collection `runs`. It paints the whole screen and switches one thing at a time (`TRIALS`). The switches are put into the copy of `world.js` and `art/` only (`lab`). Before it measures anything it builds every model and warms up every shader, and a trial during which something still came in is marked as not valid.
  What an iPhone said so far (a whole picture at full size took 34 ms at the normal zoom), so that nobody tries it again:
  - Triangles hardly count. Half as many sides, only what is on the screen, simpler mountains or no small things at all: 0 to 3 ms.
  - Less work in the shaders hardly counts either: shorter noise, a mask of where no ink can be (two more passes), less work for the page: 0 to 1 ms, and the mask made it slower further out. Hatching only in the shade looked like 3 ms, but all of them together gained nothing, also while the map moved.
  - Fewer painted dots help, but far less than they should: a quarter of them still took 23.5 ms. So a big part of the time follows neither dots nor triangles. Round 3 looks for it, one step of the drawing at a time.
- `node quality.cjs` (after `phone.mjs`) counts how many dots a faster way changes, at every zoom, standing still, slid and turned. The proposed limits: no clear difference (more than 9 of 255) from .645 on inwards, at most 0.1% further out. Depth in 24 bits, number and depth in one sheet, and the quick ink of round 3 change no dot at all. Hatching only in the shade changes up to 6%, but none clearly. Depth in 16 bits (about 1% clearly), no averaging of four dots, simpler mountains, half as many sides and one size of pattern (0.11% at .43) don't pass.
- `data/tricks.json`: where the puzzle places belong, made by `tools/tricks`.
- `node shot.cjs` puts pictures of the map in the app into `out/`; its first lines tell how to take your own. Needs Playwright.
- `sh make.sh` does all of it: land, sizes of the places, pictures.

## What to change where
| What | Where |
|---|---|
| Names and drawings of the places, lands, colours, seeds, where a continent lies | `land-data.js` |
| What stands at a place | `docs/places-look/3d/places.txt`, then `node docs/places-look/app.mjs` |
| A drawing: 2D and 3D, under the same name | `art/draw.js`; `art/parts3.js`, `art/things3.js` |
| Colours and plants of a land | `art/themes.js` |
| How many small things, and where they may stand | `ASSETS` in `docs/opening-map/flat.js` |
| Walking, places for puzzles and games | `map.js` |

A new land moves the places, never the progress: the save knows places by their moves (`S.mp`). After a change run `node tools/test.mjs`: it checks that every piece, puzzle place and place for games has one place, every place blocks what lies behind it, every stop can be reached by road, none has more than four ways and the moves on the roads are right.

## The map in 3D (`world.js`)
- **Land** (`hills.mjs`): the generator still thinks in steps and cliffs, because places and roads were laid out on them. `hills()` turns them into soft land: smeared out, running out to nothing at the beach, level under every place, in valleys along every river, and with round hills wherever there is room (the player's wish, December 2026: ramps and cliffs looked built, hills look drawn). `land/N.relief` holds the result: for every spot (16 steps wide) its height in 64ths as two bytes, and after all of them one signed byte for every spot, how far inside the coast it lies.
- **Mountains and volcanoes** are the ground itself and no models: `hills()` finds the tops, joins those close together with ridges and keeps them off roads, rivers and places (`peaks` and `vents` in `land/N.json`), `rocks()` in `art/ground.js` works out their shape and `world.js` paints rock, snow and lava. A volcano stands beside its place; only fire and smoke are a model.
- **Why there is no road** (`wall` in `world.mjs`): between neighbours that no road joins, or only a long way round, there is a river, the sea or a cliff (now a slope or a hill), or else mountains, a wood or boulders are put there. The run prints how many have which, and how many had no room for anything.
- **Models** (`art/`): every place, tree, animal and thing, built by a worker (`art/build.js`) when it first comes onto the screen, in a simple and a fine version.
- **Look** (`art/look.js`, and the shaders for land and sea at the top of `world.js`): ink and watercolour. The first pass writes colour, and beside it the number and direction of each shape and its depth. The second puts ink where these change. Lines, hatching and grain are measured on the land. The camera is parallel and the picture moves by whole dots (`snap()`), the names with it. `docs/game-design.md` says why, and what changes with the zoom.
- **Mills turn** (a test, not released): `K.turning()` in `art/kit3.js` marks sails and wheels, which are built once and only turned (`blow()` in `world.js`), 12 times a second, near enough (`NEARBY`), while the map stands still and for a minute after the last touch. What stands still behind them is kept with its depth, so only a small rectangle is painted. That needs a camera that stands still, not a parallel one; sliding the last picture along while the map moves does need the parallel one.
- **Turning:** in the game north is up, until somebody finds the compass (`#mrose`, `#mcomp` in `map.js`). The tools turn and tilt the land with `north(turn, tilt)`, to check the models from all sides.
- **three.js:** `three.js` holds only the parts of version 0.188 that the map needs: `npm i three@0.188.0 esbuild`, then `node three.mjs`. Its own materials, backgrounds, reflections and VR are left out (`EMPTY` in `three.mjs`), because the map draws with its own shaders. Run `node pan.cjs` after it.
