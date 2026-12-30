# The opening map

Three continents with nine lands, made by code from fixed numbers. `land/0.json` to `land/2.json` (one continent each) and `land/all.json` (where each place is, and the ship lanes) are the result; never edit them by hand.

- `node world.mjs` makes all of them again, always exactly the same, in about 20 seconds. `node world.mjs 0` makes one continent and leaves `all.json` as it is, so finish with the full run.
- `node world.mjs find 0` tries many numbers for a continent for 40 seconds and prints the best three, lowest score first. Put the one you like into `seed` in `land-data.js` and run `node world.mjs`.
- `node regions.mjs` reads from the opening book which land each place belongs to and which places share positions, into `data/regions.json`. Only needed when pieces or lands change.
- `node tiles.cjs` turns the drawings of the land into the pictures the app shows (`land/N.webp`, `land/N.tiles`, `land/tiles.json`) and writes their marks into `sw.js`. Run it after `world.mjs` and after every change of a drawing in `ground()` in `land.js`. Needs Playwright.
- Safari's engine runs on Linux too: `apt install webkit2gtk-driver xvfb`, then `WebKitWebDriver` with its `MiniBrowser`. It has no touch, but shows how long a frame takes. In December 2026 a frame took a second there while Chrome was fine.
- `data/tricks.json`: where the puzzle places belong, made by `tools/tricks`.
- `node shot.cjs` puts pictures into `out/`: the first steps on a phone and a computer, and the whole world with every road there. Needs Playwright.

## How a continent is made (`world.mjs`)
1. **Land:** a few humps, bent and frayed by noise. The sea gets deeper towards the edge, so no coast is cut straight. Rivers run downhill to the sea in soft bends (`stream()`), and where one meets a cliff it goes straight down its face as a waterfall (`descend()`, which also makes the stairs of the roads).
2. **Places:** they settle on flat, dry ground near water, close to the openings they belong to and to the first place of their land. Only where a road can get to: not behind a strip of land that is too narrow for one.
3. **Roads, one by one:** each takes the cheapest way. Climbing a cliff costs, a bridge costs more, and so does a road along a river or the shore; roads never meet on the water, and a road that is already there is nearly free. A place or crossing with four roads gets no fifth. When there is no way left for one, everything starts again with that road first. Where roads meet there is a crossing.
4. **Tunnels and magic gates:** pairs of places that reach the same positions by other moves; the rare ones are gates.
5. **Borders:** a spot belongs to the land of the nearest place, with a frayed line.
6. **The rest:** mountains, woods, animals and small things on free ground.
7. **Ship lanes:** from harbour to harbour, the shortest way over water that keeps off the coasts and off the other lanes.

The score of a continent: roads side by side, more than four ways, places apart from their land, ways through other places and long ways are bad.

## What to change where
| What | Where |
|---|---|
| Names and drawings of the places, lands, colours, seeds, where a continent lies | `land-data.js` |
| A drawing: places (`DR`) and small things (`ASSETS`: how many, how big, where they may stand) | `land.js` |
| The puzzle places: which building and thing | `signs.js` |
| Walking, puzzles on the roads, places for puzzles and games | `map.js` |

A new seed moves the places, never the progress: the save knows places by their moves (`S.mp`). After a change run `node tools/test.mjs`: it checks that every piece and puzzle place has one place, the openings can be reached without a puzzle, every stop can be reached by road, none has more than four ways and the moves on the roads are right.

## The map in 3D (`three/`, a test)
A page of its own, not part of the app: the first continent as a real 3D world, made by code only from the same fixed numbers. `sh make.sh` makes everything again, `node three/shot.cjs` only the pictures (its first lines tell how to take your own).
- **Land:** `node world.mjs solid 0` writes `three/0.json` (like `land/0.json`) and `three/0.relief`, the heights: for every spot (16 steps wide) how far inside the coast and each of the three cliffs it lies, as four signed bytes, and then how much the ground rises towards the next step, as two more. The coast is that of the normal map, but the steps are wide and without narrow bits, rivers lie in valleys and never climb (they fall where a step ends), and roads hardly climb: linked places prefer the same height, a road crosses a step head-on, and going up and soon down again costs a lot. The run prints how often that still happens, and how many ramps are too short. `node world.mjs find 0 150 solid` looks for better roads, and takes only those with room for every special place: put the number into `roads3` in `land-data.js`.
- **Small ramps** (`ramps` and `rise` in `world.mjs`, `swell()` in `three/main.js`): the land is flat on every level. Only where a road climbs, the ground comes up to the step along the road, with rocks, bushes and small trees on both sides. (Banks of earth looked ugly, and slopes along the cliffs took the levels away.)
- **Why there is no road** (`wall` in `world.mjs`): between neighbours that no road joins, or only a long way round, there is a river, the sea or a cliff, or else mountains, a wood or boulders are put there. The run prints how many have which, and how many had no room for anything.
- **Colours of the ground:** `node three/bake.cjs` paints `0.ground`, `0.small.webp` and `ground.json` with `ground()` of `land.js`, without what is a model in 3D. Run it after `world.mjs solid 0` or a change in `ground()`.
- **Models** (`three/models.js`): every place, tree, animal and thing, made from boxes, cylinders, cones and balls in the colours of the drawings. The things on the puzzle places are the shapes of `signs.js`, cut out of thick board.
- **Look** (`drawn()`, `place()` in `main.js`): the colours of the drawings in a real 3D world. One ordinary camera for everything and no tricks: nothing is stretched, squeezed or turned towards you. (Land from above with models from the front, as in the drawings, looked like two worlds.) No lamp and no real shadows: the ground keeps its painted colours, and a soft oval lies under each model. Every direction has its own shade, as if the sun stood in the south-west, and walls get darker towards their foot (`TONE`), so a building has depth from whatever side you look; that is why all of them have windows at the back and the sides. Higher land is a little lighter, ramps have flat faces like the mountains (low poly, no soft shading) and cliffs have a lip of grass. Cliffs, coast and the bands of the sea have the colours and sizes of `ground()` in `land.js`: change both together. Houses stand a little askew (`ASKEW`), so they show their side.
- **Turning:** two fingers that twist, or the slider.
- **three.js:** `three/three.js` holds only the parts of version 0.188 that the page needs (`three/entry.js`): `npm i three@0.188.0 esbuild`, then `npx esbuild entry.js --bundle --minify --format=esm --legal-comments=inline --outfile=three.js`.

Only the first continent has its colours so far. `1.relief` and `2.relief` are written with every run, so they are there when the others follow.
