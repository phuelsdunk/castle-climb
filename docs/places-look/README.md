# All 374 places, drawn from their names

A mockup, not part of the app and not approved yet: every place on the map as a sketch and in pen and watercolour.

- `places.json`: the places with their land and kind. `places.txt`: one line per place says what is drawn.
- `kit.js`, `parts.js`, `things.js`: the shapes, buildings, things and people the drawings are put together from.
- `node render.cjs colour out.png 6 1 France` draws one sheet (`sketch` for ink only; a land or keys of places). It stops when a place has no drawing or two are the same.
- `node all.cjs` makes the pictures of every land in `out/`. Both need Playwright, `all.cjs` also Pillow.

## In 3D (`3d/`)

The same places as real models for three.js, painted by two shaders so that they look like the drawings from every side.

- `kit3.js`, `parts3.js`, `things3.js`: shapes, buildings, things. `place()` at the end of `things3.js` puts a place together from its line in `3d/places.txt` (two lines differ from the 2D ones). `look.js`: the shaders, watercolour first, then the ink.
- `angles.js`: 2D sketches of things from other sides, and `turned()`, which puts a whole place together from its ground plan, seen from behind or from the side. The plan comes from the models, the outlines from the drawings.
- Run `python3 page.py` in `3d` first. Then `node run.mjs` checks that every place can be built, `node check.cjs front`, `node check.cjs turned 180`, `node check.cjs turned 90` and `node check.cjs angle` lay models over sketches (shared area of the outlines), and `node stat.mjs` sums it up. Serve `page/` to look around.
- Result: at least 70% shared for 356 of 374 places from the front, 355 of 374 from behind and 52 of 55 from the side. The side works only for places whose things all have a sketch from there. The others are mostly thin things or things with air between them.
- `page/` shows the drawing and the model with one camera, side by side or with a slider. `turntable.js` turns the flat drawings: each thing moves over the ground plan, gets narrower as its model does, and changes to a sketch from `angles.js` where there is one. So between those angles the 2D side leans on the model and proves nothing about it.

## The land (`land/`)

The whole map in the same look: the land of the terrain generator (`land/N.json` and `land/N.relief` of the app) with all 374 places on it, seen with a parallel camera.

- `plan.mjs` reads the generator's files and writes what the page needs, and `plans.json`: one piece of each land (900 by 700 steps) for the sketches. `ground.js` makes the shape of the land, `themes.js` holds the colours and the plants of each land.
- `sketch.js` and `sketch.cjs` draw such a piece flat, from any side. Hills and mountains are simple shapes standing where the generator has a top.
- `world.js` draws the 3D map, `worker.js` builds the places beside it, `index.html` is the page. The shaders are those of `3d/look.js`.
- Run `python3 page.py` in `3d`, then here `node plan.mjs` and `python3 page.py sketches` (about a minute). Serve `page/` to look around.
- `QUICK=1 node check.cjs folder 0,90,180,270 Sicily France` lays the 3D map over the sketches, and `python3 stat.py folder` sums it up. Ten lands from four sides: the water shares 88% of its area (lowest 60%), the mountains 72% (lowest 61%). The sketch takes the positions from the same generator, so this tests the shapes, the camera and what hides what, not where things are.
