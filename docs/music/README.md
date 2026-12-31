# Music that follows the game: samples

Not part of the app yet: `music.js` still plays there. This is a proposal to listen to.

- `index.html`: see and hear it switch. Three games and a puzzle for every theme play through on the board, with the notes, the band and the clock. It needs a web server, like the app.
- `demo.js`: those games and puzzles, made by `demo.mjs` with Stockfish, our book and `puzzles/`.
- `band.js`: the tunes and `bar()`, which works out one bar at a time from what is going on right now. So there is no end and no gap, and a change comes at the next bar line.
- `node docs/music/render.mjs <folder>` checks the tunes and writes samples (WAV, each an endless loop) and `listen.html`, the page in one file.

## What decides what
| What happens | What changes |
|---|---|
| The opening, or the theme of the puzzle | The tune |
| Opening, middlegame, endgame | Who plays |
| The lower clock | The speed (at most a third faster) and the drum. In the last 10 seconds only the drum and the drone stay |
| A puzzle much harder or easier than your rating | Low, with a horn and a slow drum, or light |

Never: who is winning or how good a move was.

A puzzle's theme plays from the start: the player's wish, although it is a hint for whoever knows the tunes.

## Families
Tunes that belong together share the first two bars and both endings (`from`), the rest is their own: the Sicilians, the French, the King's Indians, and for puzzles two at once, on one line, the hunt for the king, a piece to catch, lured away. Promotion stands alone.

## The way of chess
Chess went from India (about the 6th century) through Persia and the Arab world to Spain and Sicily, and was known in much of Europe by about 1000 ([history of chess](https://en.wikipedia.org/wiki/History_of_chess)). The instruments follow it: harp and flute for India, whose [old veena](https://en.wikipedia.org/wiki/Ancient_veena) was played by hand on many strings, zither, flute and [oud](https://en.wikipedia.org/wiki/Barbat_(lute)) for Persia, oud, bowed strings and horn for Sicily, harp, bowed strings and horn for Europe. A frame drum everywhere.

**The tunes are new.** We know of no dance tunes written down on that way in that time that we could use, and those in `music-tunes.js` are from the 12th to the 14th century, too late for this. So these are made up by us from old means: a drone of home and fifth, few leaps, an open and a closed ending, and a second voice in fifths as in [Musica enchiriadis](https://en.wikipedia.org/wiki/Musica_enchiriadis) (9th century). Which instrument stands for which country is a choice, not history.
