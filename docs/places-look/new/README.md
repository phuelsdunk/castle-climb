# How the places of 15.25 were chosen

Chosen by the player: two people fighting on sand is a game, one keeper (or a creature) is a puzzle, nobody in front is an opening. Each puzzle place tells a story that works like its trick, and the same trick has another story in every land. Openings are places with the name of a place; the name of the opening stands small below it.

- `openings.txt`, `puzzles.txt`, `games.txt`: one line for each place, with its name, its link and its first drawing. The drawings in the app are in `../3d/places.txt`, the people and weapons in `KEEP` and `DUELS` in `art/draw.js`, the things of the stories in `art/stories3.js`.

The links to history were checked against sources in January 2027 (mostly Wikipedia). Not checked: names that are only a picture, and the places for games. No reliable source says why the Agincourt Defence has its name, and sources disagree on which Schmidt the Scotch line is named after.

A picture of a model only tells the truth if it is painted as the map paints (`draw()` in `world.js`): twice as fine as the screen and then averaged, seen from 38°, with lines `max(.5 * zoom, .62)` wide. Nothing may hang in the air except what flies or shines: a new flying thing needs its name in `HANG` (`things3.js`).
