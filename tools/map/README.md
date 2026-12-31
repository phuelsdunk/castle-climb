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
- **Land:** `land/N.relief` holds the heights: for every spot (16 steps wide) how far inside the coast and each of the three cliffs it lies, as four signed bytes, and then how much the ground rises towards the next step, as two more. The steps are wide and without narrow bits, rivers lie in valleys and never climb, and roads hardly climb: linked places prefer the same height, a road crosses a step head-on, and going up and soon down again costs a lot. The run prints how often that still happens, and how many ramps are too short.
- **Small ramps** (`ramps` and `rise` in `world.mjs`, `swell()` in `world.js`): the land is flat on every level. Only where a road climbs, the ground comes up to the step along the road, with rocks, bushes and small trees on both sides. (Banks of earth looked ugly, and slopes along the cliffs took the levels away.)
- **Why there is no road** (`wall` in `world.mjs`): between neighbours that no road joins, or only a long way round, there is a river, the sea or a cliff, or else mountains, a wood or boulders are put there. The run prints how many have which, and how many had no room for anything.
- **Models** (`models.js`): every place, tree, animal and thing, made from boxes, cylinders, cones and balls in the colours of the drawings. The things on the puzzle places are the shapes of `signs.js`, cut out of thick board.
- **Look** (`drawn()`, `place()` in `world.js`): the colours of the drawings in a real 3D world. One ordinary camera for everything and no tricks: nothing is stretched, squeezed or turned towards you. (Land from above with models from the front, as in the drawings, looked like two worlds.) No lamp and no real shadows: the ground keeps its painted colours, and a soft oval lies under each model. Every direction has its own shade, as if the sun stood in the south-west, and walls get darker towards their foot (`TONE`), so a building has depth from whatever side you look; that is why all of them have windows at the back and the sides. Higher land is a little lighter, ramps have flat faces like the mountains (low poly, no soft shading) and cliffs have a lip of grass. Cliffs, coast and the bands of the sea have the colours and sizes of `ground()` in `ground.js`: change both together. Houses stand a little askew (`ASKEW`), so they show their side.
- **Turning:** two fingers that twist, the right mouse button, or Shift and drag.
- **three.js:** `three.js` holds only the parts of version 0.188 that the map needs (`three-entry.js`): `npm i three@0.188.0 esbuild`, then `npx esbuild three-entry.js --bundle --minify --format=esm --legal-comments=inline --outfile=../../three.js`.
