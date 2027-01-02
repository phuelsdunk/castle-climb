# The size of the app

In January 2027 (version 15.18) the app went from 10.2 MB to 5.5 MB on the phone, 47% less, without a change to how it plays, looks or sounds. The first download went from 6.0 to 4.7 MB, 23% less: the website already sends most files compressed. Counted are the files in `FILES` and `DATA` of `sw.js`, without the puzzles.

| What | Before | After | Saved | How |
|---|---|---|---|---|
| Heights of the land | 2.21 MB | 0.45 MB | 1.76 MB | `relief()` in `pack.js` |
| Opening book | 1.73 MB | 0.49 MB | 1.24 MB | `book()` in `pack.js`, its names with LZMA |
| Stockfish | 1.85 MB | 1.08 MB | 0.76 MB | LZMA |
| Maps of the lands (`land/*.json`) | 0.46 MB | 0.11 MB | 0.35 MB | LZMA |
| `three.js` | 0.60 MB | 0.34 MB | 0.26 MB | parts the map never uses left out (`tools/map/three.mjs`) |
| How people play (`human-book.js`, `human-fast.js`) | 0.33 MB | 0.11 MB | 0.23 MB | LZMA |
| Sounds of the pieces | 0.26 MB | 0.12 MB | 0.14 MB | FLAC instead of WAV, the same samples |
| Lines of the places (`art/places.json`) | 0.03 MB | 0.01 MB | 0.02 MB | LZMA |

How the packed files are made and used is in `CLAUDE.md` (`data/`, `pack.js`). `tools/test.mjs` checks that each one gives back exactly its original.

## Why it is done this way
- **The book and the heights have a model of their own.** It guesses what comes next. For the book it knows the board: which pieces can move, and where a link leads. The moves of the book took 668 KB with deflate and take 460 KB with the model.
- **The unpacking is our own code.** The `DecompressionStream` of browsers is missing on iPhones before iOS 16.4, and it knows no LZMA.
- **State in typed arrays.** Chrome is slow with whole numbers of more than 31 bits anywhere else.

## What it costs
Files are unpacked each time the app opens. In a test the land was ready about 0.2 seconds later than before, and about 0.7 seconds later on a simulated phone four times slower. Stockfish starts about 0.2 seconds later. This was measured in Chromium, not on an iPhone. Working memory (RAM) wasn't measured.

To keep that short, the book and the heights are unpacked beside the page, `index.html` loads `pack.js` first so that the book begins at once, and the map gets ready meanwhile (`begin()` in `map.js`).

## What is left
Music 1.7 MB, Stockfish 1.1 MB, the book 0.5 MB, the heights 0.5 MB, everything else 1.8 MB. Ideas, none of them done:
- **Notes that are never played** (about 0.12 MB): the engine uses only two of the five notes of `band/drone.mp3`. The file has to be cut without a click, and that needs a test on an iPhone.
- **Smaller things** (about 0.1 MB, a guess): the other instruments, the icons and how people play, packed tighter.
- **Music only when it is first turned on** (up to 1.7 MB for whoever plays without it): the first time then needs the internet. The player decides.
- **Music at a lower quality** (0.5 to 0.8 MB, a guess): it might be heard. The player decides.
