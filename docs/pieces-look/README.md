# How the boards and pieces look

Three boards (`art/sets.js`). Board, pieces and sound belong together, so choosing one chooses all three: Walnut, Mahogany or Marble (`soft`, `wood` and `clear` in the code and in saves). Since 15.15 squares and pieces are made of the same two materials, and every square is a cut of its own. The shapes are the same simple ones on all three. Why: `docs/game-design.md`, "The same on every screen".

- `index.html`: a page to try them, with the real sounds. It needs a web server for the whole repository (`/docs/pieces-look/`).
- `node sheet.cjs out.png 390` tries the buttons, plays the game to its end and draws the page this wide.
