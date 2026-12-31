# The opening map

Three islands with nine lands and a small one for the special places, made by code from fixed numbers. `land/0.json` to `land/3.json` (one island each) and `land/all.json` (where each place is, the ship lanes, where every tunnel and magic gate comes out) are the result; never edit them by hand.

**How the map is planned and made, step by step, is in `docs/opening-map/README.md`.** Here are the generator, the painting and the tools for looking at it.

- `world.mjs` is the generator of the land. `docs/opening-map/terrain.mjs` takes its parts and runs them; it can't be run by itself.
- `node regions.mjs` reads from the opening book which land each place belongs to and which places share positions, into `data/regions.json`. Only needed when pieces or lands change.
- `node bake.cjs` paints the ground (`ground()` in `ground.js`) into the pictures the app shows (`land/N.webp` small, `land/N.ground` sharp squares, `land/ground.json` where each square is) and writes their marks into `sw.js`. Run it after `terrain.mjs` and after every change of `ground()`. Needs Playwright.
- Safari's engine runs on Linux too: `apt install webkit2gtk-driver xvfb`, then `WebKitWebDriver` with its `MiniBrowser`. It has no touch, but shows how long a frame takes. In December 2026 a frame took a second there while Chrome was fine.
- `data/tricks.json`: where the puzzle places belong, made by `tools/tricks`.
- `node shot.cjs` puts pictures of the map in the app into `out/`; its first lines tell how to take your own. Needs Playwright.
- `sh make.sh` does all of it: land, ground, pictures.

## What to change where
| What | Where |
|---|---|
| Names and drawings of the places, lands, colours, seeds, where a continent lies | `land-data.js` |
| A drawing: places (`DR`) and small things (`ASSETS`: how many, how big, where they may stand) | `land.js` |
| The puzzle places: which building and thing | `signs.js` |
| Walking, puzzles on the roads, places for puzzles and games | `map.js` |

A new land moves the places, never the progress: the save knows places by their moves (`S.mp`). After a change run `node tools/test.mjs`: it checks that every piece, puzzle place and place for games has one place, every place blocks what lies behind it, every stop can be reached by road, none has more than four ways and the moves on the roads are right.

## The map in 3D (`world.js`)
- **Land** (`hills.mjs`): the generator still thinks in steps and cliffs, because places and roads were laid out on them. `hills()` turns them into soft land: smeared out, running out to nothing at the beach, level under every place, in valleys along every river, and with round hills wherever there is room (the player's wish, December 2026: ramps and cliffs looked built, hills look drawn). `land/N.relief` holds the result: for every spot (16 steps wide) its height in 64ths as two bytes, and after all of them one signed byte for every spot, how far inside the coast it lies.
- **Mountains and volcanoes** are the ground itself and no models: `hills()` finds the tops, joins those close together with ridges and keeps them off roads, rivers and places (`peaks` and `vents` in `land/N.json`), `rocks()` in `world.js` works out their shape and `earth()` paints rock, snow and lava. A volcano stands beside its place; only fire and smoke are a model.
- **Why there is no road** (`wall` in `world.mjs`): between neighbours that no road joins, or only a long way round, there is a river, the sea or a cliff (now a slope or a hill), or else mountains, a wood or boulders are put there. The run prints how many have which, and how many had no room for anything.
- **Models** (`models.js`): every place, tree, animal and thing, made from boxes, cylinders, cones and balls in the colours of the drawings. The things on the puzzle places are the shapes of `signs.js`, cut out of thick board.
- **Look** (`drawn()`, `place()`, the second pass before `paint()` in `world.js`): a painting. The camera is parallel, so nothing gets smaller with distance, and nothing is stretched or turned towards you. `place()` moves the picture by whole dots only and `spot()` works out every corner the same way each time, so moving the map never changes how it looks: compare two pictures dot by dot after changing either. The map is drawn into a picture with its depth first; the second pass adds paper, watercolour and thin pencil lines where the depth has an edge. The big patches of watercolour (`wash()`) and the pattern of the mist belong to the land and never change with the zoom; only the fine grain (`brush()`) does. Alpha is only a mark there: 1 for what can be played (fuller colours, darker outline, a little light around it), .8 for all else. No lamp and no real shadows: every direction has one of three shades (`TONE`), as if the sun stood in the south-west, and a soft oval lies under each model; that is why buildings have windows at the back and the sides. Coast and the bands of the sea have the colours and sizes of `ground()` in `ground.js`: change both together. Houses stand a little askew (`ASKEW`), so they show their side.
- **Turning:** two fingers that twist, the right mouse button, or Shift and drag.
- **three.js:** `three.js` holds only the parts of version 0.188 that the map needs (`three-entry.js`): `npm i three@0.188.0 esbuild`, then `npx esbuild three-entry.js --bundle --minify --format=esm --legal-comments=inline --outfile=../../three.js`.
