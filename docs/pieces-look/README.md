# How the boards and pieces look

Three boards, in the app since 15.0 (`art/sets.js`), in ink and watercolour. Board, pieces and sound belong together, so choosing one chooses all three: Soft is felt, Wood is carved wood, Clear is marble.

- `index.html`: the mockup, with the real sounds. It needs a web server for the whole repository (`/docs/pieces-look/`).
- `node sheet.cjs out.png 390` tries the buttons, plays the game to its end and draws the page this wide.
- `node plain/shot.cjs out.png`: a mockup of the simple pieces from before 15.0, painted like the map, each in the material of its board. Not in the app.
