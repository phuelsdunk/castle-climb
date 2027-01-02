# Sound design

Where the sounds come from and how they are shaped. Why they are the way they are, with the research, is in [game-design.md](game-design.md). The code is `sound.js`, the recordings are in `sounds.flac`, and `tools/sound/make.py` cuts them.

**The idea:** a real piece on a real board. The sound comes from the hand, stays quiet and short, and never gives away how good a move is.

## Where the recordings come from

All are from [Freesound](https://freesound.org), recorded by real people with real pieces, and CC0: free for any use, also in a store, without naming anyone. We name them anyway.

| Recording | By | Used for |
|---|---|---|
| [733927](https://freesound.org/s/733927/) | JJTaynos | moves on the Walnut board, the tunes, the knock after a mistake |
| [546119](https://freesound.org/s/546119/), [546120](https://freesound.org/s/546120/), [546121](https://freesound.org/s/546121/) | el_boss | the click of a firm move, a capture, setting up a new game |
| [629181](https://freesound.org/s/629181/), [629182](https://freesound.org/s/629182/) | Amatsuuu | deep wood in games without a clock; captures and the Marble board |
| [366065](https://freesound.org/s/366065/) | simone_ds | the Mahogany board |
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
| **The board** | Walnut (standard), Mahogany or Marble, chosen on Me. The material is seen and heard: walnut is deep, short and a little dull, mahogany is warm and rings the longest, marble is bright and clear. Until 15.15 the first two were called Felt and Wood; the recordings are the same. Board, pieces and sound always change together. The pawn next to the note turns the pieces off and on |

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
| Won, or a new best in Rush | four knocks rising, one more, then three together: a little ta-daa |
| New gear, also on the banner | a herald's call: one note three times, up, back, then three together. Not the tune for a win, because it often comes right after one (since 15.13) |
| Lost | two calm knocks down, then the king falls over |

The tunes are one recording with a clear note in it, played at different speeds, like a wooden bar.

## The music on the map

Code arranges and plays it (`music.js`) with recordings of single notes (see The instruments). The tunes are real ones from the 12th to the 14th century (`music-tunes.js`), only their notes:

| Land | Tunes | Tells, answers, joins at the height |
|---|---|---|
| Lantern Hills | La quinte estampie real, Kalenda maya | lute, recorder, shawm |
| Sicily | two saltarelli from Italy | citole, vielle, shawm |
| France | Can vei la lauzeta mover (Bernart de Ventadorn), Robins m'aime (Adam de la Halle) | harp, vielle, flute |
| Caro-Kann | Cuncti simus concanentes, Stella splendens (Llibre Vermell, songs of pilgrims in the mountains) | harp, vielle, horn |
| Wild Woods | Trotto, Winter wie ist nu dein kraft (Neidhart) | lute, flute, horn |
| London Shores | Ondas do mar de Vigo, Mandad'ei comigo (Martin Codax, songs of the sea) | lute, hurdy-gurdy, recorder |
| Indian Lands | Cantiga 424, of the three kings from the east | oud, flute, shawm |
| Queen's Gambit | Lamento di Tristano, La Rotta, Douce dame jolie (Machaut) | psaltery, recorder, vielle |
| English Isle | Edi beo thu (with its real second voice), Sumer is icumen in (as a round) | harp, recorder, vielle |

**Where the notes come from:** transcriptions in ABC notation in the public collection [jambuddy-abc](https://github.com/stewing-co/jambuddy-abc), not the manuscripts themselves. The tunes are centuries old and free; the collection names no licence, so only pitches and lengths were taken, no arrangement. In Can vei, Winter and the two songs of the sea the rhythm is the choice of the editor. Another transcription of La quinte estampie ends differently.

What we learned from them, and how the app uses it:
- A dance is made of parts that are each played twice, first with an open end and then with a closed one (`parts`). The same endings come back in every part, which is why one feels at home in it.
- Below the tune lies a drone of home and fifth, and no chords. The old rows of chords and the "eastern" scale for the Indian Lands are gone: they are modern ideas.
- The second voice sings fifths and meets the tune in the octave at the end (`two`), or takes what the piece really has.
- Loud instruments (shawm, horn) and soft ones (strings, recorder) took turns. So the strings are silent when a loud one plays.
- In 66 cantigas we counted, 73 % of all moves are steps and 12 % repeat the note. Tunes made up by our code leaped far more, which was one reason why they sounded aimless.
- No written drum part from that time is known: ours are plain guesses.

How a tale is told (our own idea):
- The first version was a loop of half a minute, and the player found it too simple and annoying: no ups and downs and no story. So a tune is told in about two to four minutes (`PLOT`, `TALE`): a quiet beginning, somebody answers, it gets dark and slow, the beginning climbs step by step, the height with everybody, and a soft way home.
- Then it is quiet for half a minute to a minute. Music that never stops tires.
- Which tune comes first, how fast it goes and its small turns belong to the land and stay the same. The next tale (`n`) takes the other tune of the land and another plot.
- Whoever leaves a land and comes back hears its music go on with the verse where it was. Otherwise one would hear only beginnings.
- **One engine for every change** (`engine.js`, since 12.10, the player's wish). Before, the board had its rules, the map others, and some places none. Now all of them follow the same: the old tune comes home, softer and slower, the new strings play a bar and swell, the old instrument begins the new tune and passes it on, and the others join in little by little. Every land rests on the note of the board, so one drone lies below everything and never stops, only in the quiet between two tales.
  - On the map you hear the land you look at, also when you drag the map away from your piece (since 15.30, the player's wish): the land of the place nearest to the middle of the screen (`sight()` in `map.js`). Lands still in the mist stay silent, and zoomed out to many lands you hear the one you stand in.
  - Another land is heard only after you have looked at it for 6 seconds (`LOOK`), and a land sings at least 16 bars before it hands over (since 15.31; the player found the changes too quick. Before, it was 8 bars and no wait, so after a while every border changed the tune at once). A game or a puzzle begins to change at the next bar.
  - An opening that is no relative waits for the end of the 8-bar verse (since 15.31), because King's Pawn, Sicilian and the like follow each other within a few moves.
  - The first move, a tale after the quiet and coming home again: the tune grows over four bars.
  - Time runs out: see "The music feels the clock" below. From an urgency of 25 % on nothing comes home or slows down; another opening waits only for the end of the line.
  - Solved, won and lost: the music steps back for two seconds, because these tunes have a key of their own.
  - The music button, leaving the app and coming back: half a second to two seconds.
- All lands are about equally loud. It is off for whoever had the sounds off.
- **Music is the background** (since 12.19, the player's wish): at a board it is about 5 dB softer than on the map (`VOL` in `engine.js`). Measured before: on Loud the music at a board was on average as loud as the loudest moment of a pawn landing, or up to 4 dB louder. Now it is 5 to 9 dB below it on Loud, and 12 to 16 dB on Quiet.

## The music at a board

`band.js` plays one of the 158 melodies in `tunes.js` and follows the game (since 12.4, the player's idea):

| What happens | What changes |
|---|---|
| The opening, or the theme of a puzzle | the melody |
| Opening, middlegame, endgame | who plays: few, everybody with a drum, one alone and slower |
| The clock, yours or theirs, whichever is more urgent | how many play and a little of the speed: see "The music feels the clock" below |
| A puzzle much harder or easier than your rating | low, with a horn and a slow drum, or light |

- **No end and no gap:** there is only the next bar. The drone of home and fifth leans over every bar line, and all melodies rest on the same note, so it goes on from one to the next.
- **Relatives sound alike:** 32 families. A child keeps the first two bars and both endings of the opening it comes from and has a middle of its own.
- **Never the same twice:** small turns, a word from another instrument while a last note rings, and who tells the tune first are drawn anew for every game (`seed`).
- **The way of chess** decides the instruments: from India (about the 6th century) through Persia and the Arab world to Spain and Sicily, and by about 1000 through much of Europe ([history of chess](https://en.wikipedia.org/wiki/History_of_chess)). Harp and flute for India, whose [old veena](https://en.wikipedia.org/wiki/Ancient_veena) had open strings, zither, flute and [oud](https://en.wikipedia.org/wiki/Barbat_(lute)) for Persia, oud, bowed strings and horn for Sicily, harp, bowed strings and horn for Europe, and a frame drum everywhere. Which one stands for which opening is our choice, not history.
- **The melodies are new.** We found no dance tunes from that way and time to use, and those on the map are from the 12th to the 14th century. So ours are made from old means: few leaps (77 % are steps or repeats), an open and a closed ending, and a second voice in fifths as in [Musica enchiriadis](https://en.wikipedia.org/wiki/Musica_enchiriadis) (9th century).
- **A change is handed over** by `engine.js`, which now does the same on the map (since 12.8; the player chose it from four ways): cutting in at the next bar was abrupt, because melody, speed and instruments changed together. Now the old tune comes home and slows down a little, the new strings play one bar alone, the old instrument begins the new tune and passes it on, and the speed goes over step by step. Relatives wait only while the middle bars are played. The middlegame joins in at the end of a line, little by little. With puzzles in a row a tune lasted only two or three seconds, so there each one first sings its verse of 8 bars (about 10 to 17 seconds), and whoever solves faster skips a theme. When it is urgent nothing slows down: another opening begins at the end of the line.
- **The drone stays** (the player's wish). Held notes are old: bagpipes and hurdy-gurdies have them built in, and Musica enchiriadis describes a voice that stays on one note. How often dances had one isn't known.

### The music feels the clock

Since 15.2, chosen by the player from a mockup. Until then the tune sank away at 20 seconds and came back up to two thirds faster: that was too noticeable and broke the immersion, and the same 20 seconds can't suit both bullet and long games. Now the music plays as normal, and one value, the urgency from 0 to 1, shapes it all the time. There is no moment where it switches.

**How urgent it is** means how much likelier a loss on time has become than at the start of the game:

- `H = 0.36 * base^0.75 / (1 + 0.7 * inc)`, with the starting time and the extra time per move in seconds
- `raw(left) = 1 / (1 + (left / H)^1.2)`
- `urgency = (raw(left) - raw(base)) / (1 - raw(base))`, kept between 0 and 1. It is 0 at the start and reaches 1 only when the time is up, so it needs no other limit.

| Game | 15 % at | 50 % at |
|---|---|---|
| 30 seconds | 13 s left | 4 s left |
| 1 minute | 23 s | 7 s |
| 3 minutes | 56 s | 16 s |
| 3 minutes + 2 seconds | 28 s | 7 s |
| 5 minutes | 86 s | 24 s |
| 10 minutes | 2:30 | 41 s |

Measured in about 46,000 rated games from the start of the [Lichess database](https://database.lichess.org/) of June 2025 (CC0): for each speed, how often a player with that much time left went on to lose on time. The formula is typically about 6 points of 100 off. It also holds for longer games as far as they could be counted: 10 minutes (29,743 games), 10 + 5 (5,918), 15 + 10 (1,882, with half a minute or more left) and 30 minutes (952, with 10 minutes or more left). With 5 or 10 extra seconds a move the real risk rises less in the last 20 seconds than the formula says. `urgent()` in `band.js` works it out. Puzzles are never urgent, not even in Rush with its 3 minutes (the player's wish).

**What it changes**, in the strength **Soft** (of Soft, Medium and Strong, which were 12, 25 and 40 % faster at most):

| Part | From | At 100 % |
|---|---|---|
| Melody | always | the same notes, just as loud |
| Speed | 0 % | 12 % faster, from bar to bar |
| Low strings (lute and a low fiddle) and a drum on every beat | 0 % | quiet: notes of 0.25 (lute), 0.17 (fiddle) and 0.2 (drum) at most, where a melody has about 0.6 |
| Harp in between the beats, or the zither if the tune has a harp already | 30 % | notes of 0.17 |
| Extra drum beats in between | 50 % | notes of 0.04 |
| Horn, long low notes | 75 % | notes of 0.22 |

Each part grows from silence, from its own starting point up to 100 %, and leaves in the opposite order when time is gained. `tense()` in `engine.js` lets the urgency rise by at most a quarter from bar to bar and fall by at most a tenth, so that it doesn't flicker. When the game is over it is gone within four bars. All of them are recordings that are in `band/` already, so nothing new has to be downloaded.

## The instruments

Until 12.7 the notes were worked out by code (Karplus and Strong for strings, overtones for the rest). Since 12.8 they are recordings of real instruments, one note for about every four half tones (`band/`, made by `tools/music`, which lists the sources). Not every old instrument has a free recording, so some are played by their nearest relative:

| In the band | Recorded |
|---|---|
| Harp | a folk harp |
| Psaltery | a small psaltery, plucked, an octave lower; its lowest strings are the harp |
| Lute | a guitar with nylon strings |
| Oud | the same, darker: higher notes played slower |
| Citole | a strumstick |
| Recorder | recorders of baroque build |
| Flute, horn | those of an orchestra |
| Fiddle (vielle) | a violin, so with vibrato, which the old one may not have had |
| Shawm | an oboe, its grandchild |
| Hurdy-gurdy | a bowed psaltery, an octave lower |
| Drone | an organ of Renaissance build |
| Drums | frame drums and a tambourine |

## When you change something

- Measure what a phone plays: only what is above about 500 Hz counts. A sound that is fine on headphones can be gone on a phone.
- The loudest case is a firm queen takes queen with check, without a clock. It must stay below 1.0, or it distorts (it was 0.89 at most).
- Every sound comes once the piece has landed, never on top of it.
- `tools/test.mjs` checks that every recording lies inside the file, that every kind of move has its sound, and that every melody has whole bars, no twin and no long note that rubs against the drone. Whether it sounds right, only ears can tell.
- A new `sounds.flac` needs its new mark in `sw.js` (`DATA`), and the table `TAKES` that `make.py` prints.
