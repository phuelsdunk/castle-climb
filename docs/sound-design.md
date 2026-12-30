# Sound design

Where the sounds come from and how they are shaped. Why they are the way they are, with the research, is in [game-design.md](game-design.md). The code is `sound.js`, the recordings are in `sounds.wav`, and `tools/sound/make.py` cuts them.

**The idea:** a real piece on a real board. The sound comes from the hand, stays quiet and short, and never gives away how good a move is.

## Where the recordings come from

All are from [Freesound](https://freesound.org), recorded by real people with real pieces, and CC0: free for any use, also in a store, without naming anyone. We name them anyway.

| Recording | By | Used for |
|---|---|---|
| [733927](https://freesound.org/s/733927/) | JJTaynos | moves on the Soft board, the tunes, the knock after a mistake |
| [546119](https://freesound.org/s/546119/), [546120](https://freesound.org/s/546120/), [546121](https://freesound.org/s/546121/) | el_boss | the click of a firm move, a capture, setting up a new game |
| [629181](https://freesound.org/s/629181/), [629182](https://freesound.org/s/629182/) | Amatsuuu | deep wood in games without a clock; captures and the Clear board |
| [366065](https://freesound.org/s/366065/) | simone_ds | the Wood board |
| [646781](https://freesound.org/s/646781/) | pbimal | the falling king |

**What didn't work:** sounds made by the computer (they sounded artificial), and free wood knocks from a pack of game sounds (they didn't sound like chess). Only recordings of chess pieces did.

## From a recording to a sound

1. **Cut.** `make.py` takes single moves out of the long recordings, where a piece lands cleanly.
2. **Clean.** It starts just before the hit, fades the end, and makes all pieces about equally loud.
3. **One file.** Everything goes into one WAV of about 250 KB. Not an MP3: it begins with a short silence that not every browser takes away, and a move has to sound at once.
4. **Shape while playing.** Four things change a recording: how loud, how fast it plays (faster is higher), how much of the bright part is left, and how much of it is heard.

## What shapes a move

| What | How |
|---|---|
| **The piece** | Its weight. From light to heavy: pawn 2.5 half tones up, knight 1, bishop 0.5, rook 1 down, queen 2.2 down, king 3 down. Heavy pieces are a bit louder and use the deeper recordings |
| **The hand** | How fast the piece was dragged just before it was let go. 6 squares a second is normal, 1.5 or slower is the softest, 24 or faster the firmest. Soft is quieter, lower and duller. Firm is louder and higher, with a small click. A tap is the normal sound |
| **The clock** | The time left for whoever moves. The full sound from 10 minutes on, about three quarters at 3 minutes, half at 1 minute or less, gradually. So a long game that runs out of time sounds like bullet. Without a clock there is a little deep wood underneath |
| **The opponent** | The same sounds as the player, with their own hand: quick people and fast answers are firmer, with some chance in it |
| **Chance** | A few recordings take turns, never the same one twice in a row, each up to a fifth of a half tone higher or lower |
| **The board** | Soft (standard), Wood or Clear, chosen on Me, or Off |

Never: how good the move is. That would be a hint.

## Every moment

| Moment | What is heard |
|---|---|
| Move | the piece lands |
| Capture | first the hit, which sounds like the piece that is taken, then the landing of the piece that takes: 30 pairs from the same few recordings |
| Check | the move and a quiet second knock |
| Castling | king, then rook. The long one takes longer, because the rook goes further |
| En passant | the pawn lands first, then the other one is taken away softly |
| Promotion | the pawn arrives, then the new piece |
| New game | pieces being set up |
| Mistake | one low knock, the same for every mistake |
| Solved, fixed, climbed, a draw | three quick knocks, rising |
| Won, or something to celebrate | four knocks rising, one more, then three together: a little ta-daa |
| Lost | two calm knocks down, then the king falls over |

The tunes are one recording with a clear note in it, played at different speeds, like a wooden bar.

## The music

Code writes and plays it (`music.js`): no recordings, so it weighs nothing and works offline. Every place has a tune of its own in the style of its land, always the same one.

| Land | Style | Instruments |
|---|---|---|
| Open Games | a dance in the village | lute |
| Sicily | a tarantella | mandolin, lute |
| France | a waltz by the river | flute, harp |
| Caro-Kann | a slow song of the mountains | cello, harp |
| Wild Woods | a walk in the woods | flute, harp |
| London Shores | a song of the sea | squeezebox, lute |
| Indian Lands | an evening raga | sitar, drone |
| Queen's Gambit | a minuet at court | harpsichord |
| English Isle | a ballad by the lake | recorder, harp |

- A tune is a theme, the theme again, something else, and the theme once more: what comes back is what one remembers. Then the accompaniment plays alone for a few bars, so that it doesn't tire.
- The strings are worked out like real ones (Karplus and Strong, Digital Synthesis of Plucked-String and Drum Timbres, 1983). The blown and bowed ones are overtones with a little breath.
- All lands are about equally loud, and well below the pieces on Quiet. It is off for whoever had the sounds off.

## When you change something

- Measure what a phone plays: only what is above about 500 Hz counts. A sound that is fine on headphones can be gone on a phone.
- The loudest case is a firm queen takes queen with check, without a clock. It must stay below 1.0, or it distorts (it was 0.89 at most).
- Every sound comes once the piece has landed, never on top of it.
- `tools/test.mjs` checks that every recording lies inside the file and that every kind of move has its sound. Whether it sounds right, only ears can tell.
- A new `sounds.wav` needs its new mark in `sw.js` (`DATA`), and the table `TAKES` that `make.py` prints.
