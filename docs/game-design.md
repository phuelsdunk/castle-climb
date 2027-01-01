# Game design

What research says about games, sound and mistakes, and what Castle Climb does with it. Read this before adding rewards, sounds, texts after a mistake or anything that should bring the player back. Add new findings here, with their source.

**How sure is this?** The studies were read as abstracts and summaries, not as full papers. Most are not about chess apps. What is only our own idea is marked as such. When a real player says something feels wrong, the player is right.

## Fun, not compulsion

What makes a game fun and what makes it hard to put down are largely different things. We build for the first.

| Finding | What we do |
|---|---|
| Enjoyment comes with feeling capable and having real choices ([Ryan, Rigby and Przybylski](https://www.doi.org/10.1007/S11031-006-9051-8)), and with feeling connected to others ([later work](https://acris.aalto.fi/ws/portalfiles/portal/40334523/CHI2020_SDT_in_Games_preprint.pdf)) | Free choice of blocks, every opening is open in Just play, opponents with a name, a style and a life, rematches and friends |
| A win that was close is more fun: in a small lab study 69% picked the game they had only just won over an easy win ([summary](https://bps.org.uk/research-digest/why-risk-losing-more-fun-easy-win)) | New opponents are within 100 points of the player |
| Curiosity predicted enjoyment best, and was the only thing that predicted playing time. Feedback tied to success helped, but simply making it bigger hurt (1,699 people, [study](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d)) | Openings to discover, every opponent is somebody new. Effects stay small and mean something |
| People try harder just before a personal best, and often stop after it (133 million online chess games, [study](https://pmc.ncbi.nlm.nih.gov/articles/PMC5828569)) | After a loss we may say how close the best rating is, if it is true |
| People differ: on Chess.com about 60% tended to stop after a loss and 25% after a win ([study](https://www.cesifo.org/DocDL/cesifo1_wp8603.pdf)) | The end of a game leaves both open: no push to play on |
| Daily rewards can motivate, but also bring fear of missing out, above all over broken streaks ([study](https://research-portal.uu.nl/ws/files/140472596/3549489.pdf)) | The streak stays small. Mistakes to fix wait without a deadline |
| Loot boxes are linked to problem gambling ([study](https://www.open-access.bcu.ac.uk/14466/1/Spicer_Loot_Boxes_Problem_Gambling_2021.pdf)) | None, ever |

**Never:** loot boxes, offers with a countdown, "your friend misses you" messages, or opponents that are secretly made easier or harder.

## The map: curiosity
Curiosity predicted enjoyment best in the study above, so the openings became a map you explore. That this map makes people play more is our hope, not a finding.

- **One level opens the next:** when you finish an opening, a road grows to two or three new ones. They glow, but you don't know what they are.
- **Every place counts, and none is a wall:** openings, puzzle places and games all block the road, as in Mario. Every difficulty follows the player's own rating, a miss makes the next puzzle easier, and after three tries the road opens anyway.
- **Every game place has its own people:** its opponents like the openings of that place, everything else about them is random. Popular lands have more places, so whoever visits places at random meets the same mix of players as in real life. You choose only the speed.
- **A place to come back to every day:** Today's three, Rush, puzzles and opponents in easy, medium and hard, tournaments, the repair shop and the fortune teller stand together on Champions' Isle. Ships go there after ten places, and nothing there has to be finished.
- **A reason to come back:** the first try has a colour by chance, then you play the other one, for a gold flag. An opening really is another game from the other side.
- **Nobody tells you what a place is:** no panel and no board. You find out by playing, and then its name stands on the map.
- **One way in, everywhere.** Every place opens with the same button at the bottom of the screen, within reach of the thumb: Play, Solve, Look or Go through. A tap on the place does the same. The button is what everybody can find, the tap is the short way for those who know it. It stays in one spot because under the piece it covered arrows and buildings.
- **The plate tells how a place stands:** cream with a yellow ring is still to do, green is done, gold has the gold flag, purple is no level. A flag says the same, so nobody has to tell colours apart. Green, because red looks like stop and is the colour of the button and the arrows. Signs over a place are only for what the plate can't say: your move in a game.
- **Few choices at a time:** two to four roads at each stop, all equally good, because in chess there are many good moves. Each points somewhere else: roads that go the same way are one road at first and fork later, and arrows never lie on top of each other.
- **The world is bigger than what you know:** mist lies over what you haven't reached, thin enough to make out coasts and other islands, and your own trail is clear and in colour. Only harbours let you sail on.
- **Real secrets:** tunnels and magic gates join openings that really reach the same positions. They come from the opening book, not from us. Since version 11 they are stops of their own, as in Mario: finish the place beside one, and a side road leads there. You can come out at a place no road has reached yet, on another island even.
- **Nobody gets stuck:** after three tries the road appears without a win. No prizes by chance, no waiting, no missing out. The land can be made out through the mist from the start, and only Champions' Isle comes as a surprise.

### One hand draws everything
Our own choice, made with the player after comparing many looks (December 2026). A piece with soft light, shine and a thin smooth line looked like a plastic toy on a drawn map, however finely it was made. So everything you can play or be, places and pieces, shares:

- **The paint:** flat, full colours in three shades by direction (`TONE` in `world.js`), no shine.
- **The line:** dark, strong and a little uneven, as thick on a piece as on a house beside it.
- **The place:** a piece stands in the scene. It is never a picture laid over the map.

Tried and not taken: a map as finely made as the pieces (the hard corners are what makes the watercolour charming), pieces cut from few flat sides (harder to recognise), and colours that bleed into each other.

## Learning

| Finding | What it means for us |
|---|---|
| Practice with feedback went with much more progress per hour than playing: about 3.6 times in a study of more than 40,000 chess players, who spent over 90% of their time on games ([study](https://www.psychologicalscience.org/journals/psychological-science/09567976261452568/)). It shows a link, not a cause | Fix game mistakes right after a game. Practice has to be as close by as the next game |
| Spread out beats all at once: a clear effect for recalling things again after a while (29 studies, [meta-analysis](https://link.springer.com/10.1007/s10648-020-09572-8)). The gaps don't need to grow | Not done yet: a missed puzzle is gone for good after one clean solve, even a minute later |
| Mixing kinds of exercises often beats one kind at a time, most of all for things you look at (59 studies, [meta-analysis](https://pubmed.ncbi.nlm.nih.gov/31556629/)). The results differ a lot | Puzzles stay mixed, and the theme is told only afterwards |

## Mistakes and losing

These are our own choices, not findings. They follow from "feeling capable" above.

- A loss names the winner ("Hakam wins"), not the loser. One kind thing follows, only if it is true. Empty praise doesn't help.
- A mistake gets a thinking face and one low knock, the same for every mistake. No sad face, no buzz, no shaking.
- Say what went well first ("4 good moves!"), then why the move was worse and what was better.
- At most three mistakes of a game are offered to fix, the biggest ones. A long list isn't kind.
- Opponents don't chat during a game: chess is quiet.

## Explanations: how we measured them

Why a move was a mistake is told by fixed rules (`explain.js`), filled in from Stockfish's output. On 29 December 2026 we measured how good these texts are and improved them in rounds. This is our own measurement, not a finding from a study.

**The labels**, written down before the first round. When in doubt, the lower one:

- **Good:** tells the main reason, and it is true.
- **Unclear:** true, but vague or a side issue. "They have a good answer" without a reason is unclear.
- **Wrong:** false or misleading.

**One round:**

1. **Draw** 150 new mistakes at random, the kind a player rated about 1500 makes. Never the ones a rule was made from.
2. **Grade** every text next to the board, the good line, the bad line and a deeper look by Stockfish.
3. **Find a reason** for the weak ones.
4. **Count it on both moves.** A good reason fits the bad move often and the better move almost never. "Can't castle any more" fitted 78 bad and 9 better moves and stayed; "space in the centre" fitted 17 and 22 and went.
5. **Look for damage:** texts for good moves stay the same, old and new are compared on puzzles and strong games, the tests pass, the text fits the box.
6. **Again with new mistakes.** Stop at the goal, after 6 rounds, or after two rounds that gain less than 2 points.

| Sample | Good | Unclear | Wrong |
|---|---|---|---|
| Before, 48 to 60 at a time | 60 to 62% | 32 to 35% | 5 to 7% |
| Round 1, 150 | 68% | 30% | 2% |
| Round 2, 150 | 75% | 24% | 1% |
| Round 3, 150 | 79% | 21% | 1% |
| Round 4, 150 | 72% | 27% | 1% |
| Round 5, 150 (version 7.4) | 73% | 27% | 0% |
| Last check, 300 (version 8.2) | **75%** | 24% | 1% |

**What we learned:**

- **About 75% is where it stopped.** The goal was 80%, missed twice. One round of 150 can be off by about 7 points either way, so rounds 2 to 5 are one level and not a rise and a fall.
- **The right reason was usually missing from the rules.** Choosing better among the reasons already there could fix about 14% of the unclear texts at most. A learned table for choosing changed almost nothing and was dropped.
- **More rules of this kind probably won't reach 80%.** Texts written in advance for common mistakes are the idea left, but the common ones covered only about 4% of new mistakes.

**How sure is this?** Claude wrote the rules and graded them, and knew which were its own. Nobody else is known to have checked the grades. So 75% is a self-assessment, and it is from version 8.2. The scripts and the graded examples were not kept: next time they belong in `tools`.

### Short films instead of texts (being tested, not in the app)

Since 1 January 2027 we try showing the reason on the board. The scripts, examples and grades are in `tools/film`.

**Before anything was changed.** 100 new examples of each kind, graded by separate Claude agents that saw only the written rules for grading and checked claims with Stockfish. Each number can be off by about 8 to 10:

| | Good | Unclear | Wrong |
|---|---|---|---|
| Opening mistakes, the app's text | 25 | 60 | 15 |
| Game mistakes, the app's text | 27 | 56 | 17 |
| Puzzles, the first films (with the app's text for a wrong try) | 73 | 20 | 7 |

That is far below the 75% above. The grader was somebody else and stricter, and the moves are real ones from players rated 800 to 1900, so the two can't be compared directly. The most common faults: an empty reason ("The trade helps them more"), a missed free piece that isn't named, an even trade told as a loss, and nothing about why the other move is better.

**What the player taught us about the form**, by trying it. The short films have not been graded yet:

- **Long lessons are too much.** The first films took about 19 seconds. Openings are played again and again, so a few seconds are enough. The rest can wait behind a button.
- **Jumping back needs a clear sign.** Going back to before the mistake in the middle of a film was hard to follow. A version that only went forward, with the better move as an arrow, came next. Now the film is a loop: the mistake with a cross and their answer, then the same board with the good move and a tick.
- **Nobody can read and watch at the same time.** One short sentence stays from start to end, and only the board moves.

**Compared with people.** 285 moments from three old books, in which the author says why a move was bad. Our sentence names the same kind of reason in 55 of 273 (20%), and the same better move in 119 of 223 (53%). The kinds were matched roughly by words, so 20% is only a hint. People speak most often of lost time and development (76 of 285), then of lost pieces (56) and of the king (52). Our rules mostly see pieces and pawns falling, and miss the king most often (8 of 52).

**Speed.** With Stockfish four times slower than in a browser here, 9 of 10 films of openings and games are ready in 2.9 seconds and the slowest in 3.0. Not measured on a real phone, so they should still be made in the background as soon as a climb or game is over.

**Where the examples come from:** games from the Lichess database of November 2026 (CC0, saved without names), our own puzzle files (Lichess, CC0), and for the comparison three books from Project Gutenberg, in the public domain in the USA: Edward Lasker, *Chess Strategy* (no. 5614), Capablanca, *Chess Fundamentals* (no. 33870), and Edward Lasker, *Chess and Checkers* (no. 4913). Only positions, moves and the reason in our own words are kept.

### The same way for the game's messages

An idea, not done yet: grade what the game says after a win, a loss, a missed puzzle, a new road or a break.

- **Labels:** good is true, kind and useful. Unclear is true but empty. Wrong is false, pushy or discouraging.
- **Count it on the opposite moment too:** "+40 XP" fits almost any win and says little, "New best rating!" would fit only one.
- **Somebody else grades:** not whoever wrote the texts, and without knowing which version is new. The player grades a part, and if they see it differently, the player is right.
- **What it can't tell:** whether the game is fun. Only players can.

## Sound

No study about chess sounds was found. These are about short sounds in general.

| Finding | What we do |
|---|---|
| Sounds are usually less pleasant when they are sharper, rougher, louder or noisier ([model](https://ijdesign.org/index.php/IJDesign/article/view/957/473)). Not a law: for hair dryers sharpness worked the other way ([study](https://dael.euracoustics.org/confs/fa2025/data/articles/000784.pdf)) | Soft is the standard board, with the sharp edge of captures taken off |
| People recognise a material mostly by how fast its sound fades ([study](https://mcgill.ca/mpcl/files/mpcl/hjortkjaer_2016_jasa.pdf)) | Short recordings of real pieces, no echo |
| Real-life sounds are learned faster, but people expected them to annoy more after many repeats ([study](https://experts.nau.edu/en/publications/earcons-versus-auditory-icons-in-communicating-computing-events-l/)) | Quiet, and recordings take turns (the taking turns is our own idea) |
| A delay of about 20 milliseconds after a touch can be noticed ([study](https://epub.uni-regensburg.de/59003/3/3678299.3678331.pdf)) | A WAV that waits ready in memory |

Our own ideas: winning is a short rising tune and losing two calm knocks before the king falls, all played with real pieces. The hand, the weight of the piece, the clock and the opponent's touch change the sound a little. It never depends on how good a move is during play, because that would be a hint.

Measured by us: how sharp a normal move is (an estimate, lower is softer) was 1.0 for a set of heavy pieces, 1.2 for the recordings of Soft, 1.4 for Wood and 2.1 for Clear. The heavy set lost because most of its sound is below 400 Hz, which small phone speakers hardly play. So check every new sound above 500 Hz too: the first knock for mistakes was about 11 dB weaker there than a normal move, and was replaced.

## Music

All of this is our own idea, not a finding from a study. How it is made and played is in [sound-design.md](sound-design.md), and `docs/music` has a page to hear it.

| What we want | What we do |
|---|---|
| You get to know the openings by ear | Every opening has a melody of its own, and relatives begin and end alike: the Najdorf grows out of the Sicilian, as on the board. It plays before you know the name, which stays a secret |
| The music belongs to your game | It follows the opening, the middlegame and the endgame |
| A change should feel like a story that goes on, never like a cut (since 12.10, the player's wish) | One engine does every change, on the map and at a board: the old tune comes home, the new strings begin, the old instrument passes the new tune on, and out of silence everything grows. The price: a new tune needs a few seconds to arrive |
| The end of a game or puzzle is heard clearly | The music steps back while the tune for solved, won or lost plays |
| Little time feels exciting | From 20 seconds on the music gets faster and the tension grows slowly out of the quiet. Until 12.11 only a drum was left in the last ten seconds, the same bar again and again: the player found it weird and repetitive, and chose this from three ways |
| A hard puzzle feels like an adventure | Low and grand with a horn, never faster, because hard puzzles need time |
| It takes you along on the way of chess | Old kinds of instruments from India to Europe |

- **What it may tell:** only what everybody can see: the opening, the stage, the clocks and the rating of a puzzle. That the book ends is no verdict, because many good moves aren't in it. Never who is winning or how good a move was.
- **The one exception:** a puzzle plays the melody of its theme from the start, which is a hint for whoever knows it. The player chose that over hearing it only as a reward at the end.
- **The map is calmer:** each land has real medieval tunes with a silence after each.
- **Still open:** a melody lasts about half a minute and comes back with other instruments and small turns, without a pause. An early loop of that length was annoying, so ask after long games whether it tires. No one has judged the 158 melodies one by one yet: the tests find mistakes, only ears can tell whether a tune is beautiful.
