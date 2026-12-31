# Hear and see the music

The music at a board (`band.js`, `tunes.js` and `engine.js` of the app), to try out: three games, all openings and a puzzle for every theme, with the notes, the band, the clock and the difficulty. How it is made and why: [sound-design.md](../sound-design.md).

- `index.html`: the page. It needs a web server, like the app.
- `demo.js`: its games, puzzles and boards, made by `node docs/music/demo.mjs` with Stockfish, the opening book and `puzzles/`.
- `node docs/music/page.mjs <folder>` writes the page without imports, and the instruments next to it.
