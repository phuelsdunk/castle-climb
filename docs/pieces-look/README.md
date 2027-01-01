# How the boards and pieces look

Three boards, in the app since 15.0 (`art/sets.js`), in ink and watercolour. Board, pieces and sound belong together, so choosing one chooses all three: Felt, Wood or Marble (`soft`, `wood` and `clear` in the code and in saves). Since 15.9 the shapes are the same simple ones on all three, painted with the brush of the map, and only the material differs: a seam and loose fibres, growth lines, or a soft vein.

- `index.html`: the mockup, with the real sounds. It needs a web server for the whole repository (`/docs/pieces-look/`).
- `node sheet.cjs out.png 390` tries the buttons, plays the game to its end and draws the page this wide.
- `new.html`, `new.js`: a mockup, not in the app: walnut, mahogany and marble. Squares and pieces are cut from the same two materials, and every square is its own cut. `node new.cjs folder` draws it as pictures.
- `lines.html`: alternatives for the light lines inside the dark pieces and for the edge around them.
