# All places, newly drawn (2D only, not in the app yet)

Chosen by the player: two people fighting on sand is a game, one keeper on a round stone floor (or a creature) is a puzzle, nobody in front is an opening. Each puzzle place tells a story that works like its trick, and the same trick has another story in every land. Openings are places with the name of a place; the name of the opening stands small below it.

- `openings.txt`, `puzzles.txt`, `games.txt`: one line for each place, with its name, its link and its drawing.
- `parts.js`: the people and things that `art/draw.js` doesn't have yet.
- `make.mjs`: `node make.mjs FOLDER` draws everything and writes the page (`page.html`) that shows old and new; turn its PNG pictures into WebP for the page. It stops when a place is missing or when two share a name or a drawing.

Still to do, each after the player's yes: check the links to history (written from memory), then 2D and 3D side by side, then the map.

## In 3D

`who.js` says what every keeper wears and holds and how the fighters fight; `parts.js` draws them flat and `parts3.js` builds the same as solids. After `make.mjs FOLDER`, `node page3.mjs FOLDER` checks that all 362 places build and writes the page where drawing and solid turn together (the one of `../3d/page`, with these places).

A picture of a model only tells the truth if it is painted as the map paints (`draw()` in `world.js`): twice as fine as the screen and then averaged, seen from 38°, with lines `max(.5 * zoom, .62)` wide. Until January 2027 this page painted every dot once, so its lines had steps and were thicker than on the map; the shaders were always the same. "On the map" on the page shows each place that way in its real size. Nothing may hang in the air except what flies or shines: a new flying thing needs its name in `HANG` (`things3.js`; `page3.mjs` adds `flying`).

`games.txt` can have a third column, `old>new`, when a thing in the background changes.
