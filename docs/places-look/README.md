# All 374 places, drawn from their names

A mockup, not part of the app and not approved yet: every place on the map as a sketch and in pen and watercolour.

- `places.json`: the places with their land and kind. `places.txt`: one line per place says what is drawn.
- `kit.js`, `parts.js`, `things.js`: the shapes, buildings, things and people the drawings are put together from.
- `node render.cjs colour out.png 6 1 France` draws one sheet (`sketch` for ink only; a land or keys of places). It stops when a place has no drawing or two are the same.
- `node all.cjs` makes the pictures of every land in `out/`. Both need Playwright, `all.cjs` also Pillow.
