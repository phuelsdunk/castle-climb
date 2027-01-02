# From a 2D sketch into the game

How the 374 places and the land got their look (version 13.0), and how to change or add a drawing. Why we do it this way is in `docs/game-design.md`, "One hand draws everything". The drawings themselves are part of the app, in `art/`; here are the words they are made from and the checks.

## Change or add a place

The player sees every step and says yes before the next one: **original designs → 2D ideas → 2D and 3D side by side → map**.

- Look at `original/` first: every building is one of a kind and tells where the opening comes from or how it plays. Then compare with the other places, by eye too (`render.cjs`): the check for doubles finds only lines that are exactly the same.
- Show two ideas for each place in 2D, next to the drawing of today, and say which one you would pick.
- After a yes build them in 3D and show both side by side: `python3 page.py 118 "Granite Hall"` in `3d/` makes the page with these places first, under "New designs". It uses the shader of the game. Send it as a page of its own, so that the old one stays for comparing.
- Look at them on the map too (`tools/map/shot.cjs`), near and far: the size of a place follows from the room on the ground (`app.mjs`), and no building covers a floor (`clear.mjs`), but a tall one can still cover a name or a building behind it. Make the whole thing smaller then; places stay where they are.
- Bring them to `main` only after a yes to the 3D models.

1. **Write its line** in `3d/places.txt`: the ground, then parts with their spot and size, for example `^c,90 keep@190,218*.75#o banner@116,230*1.35#r.y`. `^c,90` is the ground (`l` grass, `c` sand, `s` stone, `w` snow, `a` water …) and how wide it is, `@x,y` where (150,220 is the middle), `*` how big, `#` colours, `/` a variant.
2. **Look at the sketch:** `node render.cjs sketch out.png 6 1 France` (ink only) or `colour`; a land or keys of places. It stops when a place has no drawing or two are the same.
3. **A new part** gets drawn flat in `art/draw.js` and built in `art/parts3.js` or `art/things3.js`, under the same name.
4. **Compare both,** in `3d/`: `node run.mjs` (can every place be built?), `node sheet.cjs out.png 4 1 "0,45,90,180" 65` (one place from several sides), `node check.cjs front 0 30` (every 30th place: how much of the outline is shared with the sketch). `angles.js` holds flat sketches from other sides; `node check.cjs angle`, `turned 90` and `turned 180` compare with those. `node stat.mjs` sums up.
5. **Bring it into the game:** `node app.mjs` writes `art/places.json` with the size of each place, so that none reaches over its neighbour. It also moves buildings back or a little to the side, and lowers the mountains in `land/` that stand in front, until every floor can be seen whole (`clear.mjs`, about 40 seconds). So run it again after `docs/opening-map/app.mjs` too. Then `node tools/pack.mjs` and `node tools/test.mjs`, and look at it on the map from near, from far and turned (`tools/map/shot.cjs`).

All but `run.mjs` and `app.mjs` need Playwright. `python3 page.py` in `3d/` makes `3d/page/` with all places, where drawing and model stand side by side or under a slider and turn together.

Results: front, 374 places, 85% shared in the middle, 356 above 70%. Behind: 84%. From the side, 55 places that have all their sketches: 86%. Low ones are mostly thin things, or things with air between them.

## The land (`land/`)

- `node plan.mjs` cuts one square out of each land as the generator made it, `sketch.cjs` draws it flat from any side. Hills and mountains are simple shapes there.
- `QUICK=1 node check.cjs out 0,180 Sicily France` lays the map of the game (`docs/opening-map/3d.html`) over these sketches, `python3 stat.py out` sums up. In the mockup the water shared 88% and the mountains 72%. Rivers alone score low, because they are thin. The sketch takes its positions from the same generator, so this tests shapes, camera and what hides what, not where things are.

## What we learned

- Sketch far from the finished look first. All 374 were drawn before one was built, and mistakes cost a minute each.
- The flat sketch is not always right. When model and sketch differ, look at both before changing one.
- A thing needs a clear outline from every side. What only works from the front (a flat sign, a lid) shows as soon as the map turns.
- The line must be made after the model, from what is side by side on the screen. Lines drawn on the model got thick and thin with the angle.
- Look at a drawing small. Under 20 dots only its biggest shapes should be left.
- In January 2027 twelve places got a new drawing because they looked too much like another one. All twelve share 86% in the middle.
- Draw more dots than the screen shows, or thin lines get steps.

The app reads `art/places.json` packed: run `node tools/pack.mjs` after `app.mjs`.

## Moving (`moving/`)

Four looping samples for the player to choose from (January 2027): fighters, people going in and out, birds, mills. Nothing of it is in the app yet. `motion.js` holds the movements. `node check.mjs` (or `node check.mjs fighters`) looks through every picture of every loop and names whatever passes through something else: run it after each change. To see `index.html`, put it and `motion.js` beside copies of `three.js` and `art/`, because that is how it is published.
