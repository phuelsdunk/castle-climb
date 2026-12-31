# The instruments of the music

`band/<instrument>.mp3` holds single notes of real instruments. `make.py` cuts them out of three free collections, tunes them, makes them equally loud and prints the table `NOTES` for `music.js`:

| Collection | Licence | Used for |
|---|---|---|
| [VCSL](https://github.com/sgossner/VCSL) by Versilian Studios | CC0 | harp, psaltery, citole (strumstick), recorder, hurdy-gurdy (bowed psaltery), drone (organ), drums |
| [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE) by Versilian Studios | CC0 | flute, fiddle (violin), shawm (oboe), horn |
| [tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments), its guitar from Freesound pack 11573 by quartertone | CC BY 3.0: name them (README.md of the game) | lute, oud |

Put the three next to each other in one folder as `vcsl`, `vsco-2-ce` and `tonejs-instruments`, then run `python3 tools/music/make.py <folder>` here. Copy the table into `music.js` and the new marks of the files into `DATA` in `sw.js`.

Each file begins with a click, because an MP3 begins with a short silence that differs from browser to browser: the notes are counted from the click.
