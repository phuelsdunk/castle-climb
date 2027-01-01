# How the boards and pieces look

Mockup, not in the app yet: three boards in ink and watercolour. Board, pieces and sound belong together, so choosing one chooses all three: Soft is felt, Wood is carved wood, Clear is marble. The sound can be off without changing the board.

- `index.html`: the mockup, with the real sounds. It needs a web server for the whole repository (`/docs/pieces-look/`).
- `sets.js`: the drawings. `piece(set, type, colour)` gives an SVG on the same 45 x 45 box as `piece()` in `app.js`, `BOARD` the colours and textures of the squares.
- `node sheet.cjs out.png 390` tries the buttons, plays the game to its end and draws the page this wide.
