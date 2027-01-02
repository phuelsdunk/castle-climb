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

## How the app scores

Our own judgment from the code and these notes, not a measurement with players. First scored on 30 December 2026, before the map, and again on 1 January 2027 (version 12.26). The studies are in the tables above and under Learning. Feedback is left out, because it is being worked on.

| Theme | 30 December | 12.26 | Why |
|---|---|---|---|
| Curiosity | Weak | Strong | Mist, secret themes and roads that grow. Little changes from day to day, mainly Today's three |
| Challenge | Strong | Strong | Opponents within 100 points, puzzles at the player's level, and easy, medium or hard to choose |
| Progress: almost there | Half there | Half there | Me shows the next piece or metal, a puzzle place says "2 of 3 solved" and a game can end with how close the best rating is. Since 15.20 the floors on the map show it too, but there is no list of what is nearly done |
| Freedom and feeling capable | Strong | Good | The player chooses the road and mistakes are treated kindly, but every place blocks what lies behind it until it is passed (the player's wish). After the first place there are always several ways to go, before it there is none ("The very beginning") |
| Other people | Good | Good | Friends, rematches and tournaments, all with computer opponents |
| Pressure (less is better) | Low | Low | A small streak, no loot boxes, no countdown offers |
| Learning | Half there | Half there | Mistakes can be fixed, but a missed puzzle was gone after one clean solve, even a minute later. Since 12.28 it comes back |

**The biggest gaps:** missed puzzles that come back after a few days (done in 12.28), then showing on the map what is nearly done (the floors, since 15.20), and more choice in the very beginning (open).

## The map: curiosity
Curiosity predicted enjoyment best in the study above, so the openings became a map you explore. That this map makes people play more is our hope, not a finding.

- **One level opens the next:** when you finish an opening, a road grows to two or three new ones. They glow, but you don't know what they are.
- **Every place counts, and none is a wall:** openings, puzzle places and games all block the road, as in Mario. Every difficulty follows the player's own rating, and a miss makes the next puzzle easier.
- **Every game place has its own people:** its opponents like the openings of that place, everything else about them is random. Popular lands have more places, so whoever visits places at random meets the same mix of players as in real life. You choose only the speed.
- **A place to come back to every day:** Today's three, Rush, puzzles and opponents in easy, medium and hard, tournaments, the repair shop and the fortune teller stand together on Champions' Isle. Ships go there after ten places, and nothing there has to be finished.
- **A reason to come back:** the first try has a colour by chance, then you play the other one, for a golden floor. An opening really is another game from the other side.
- **One name for a place:** it stands on the map as soon as a road leads there, and it is the same while you play (since 12.29, the player's wish; before, the names of openings were a secret until the first good climb).
- **One way in, everywhere.** Every place opens with the same button at the bottom of the screen, within reach of the thumb: Play, Solve, Look or Go through. A tap on the place does the same. The button is what everybody can find, the tap is the short way for those who know it. It stays in one spot because under the piece it covered arrows and buildings.
- **The floor tells how far you are** (since 15.20, chosen by the player out of dots, pennants, stacked stones, marbles and floors): every solved puzzle lays a finer one. Plain stone is new, terracotta is 1 of 3, oak parquet 2 of 3, green marble with a brass star is done, golden mosaic is the golden floor. Openings and games go from stone straight to marble. Purple is no level. Each floor has its own pattern, so nobody has to tell colours apart. It is one flat stone that never grows, so that you walk on and off as before. The flags and the rays around new places are gone (the player's wish): with no rays, new places are calmer but catch the eye less. Nothing may stand in front of a floor: buildings stand further back, and trees, hills and mountains make room. Signs over a place are only for what the plate can't say: your move in a game.
- **Few choices at a time:** two to four roads at each stop, all equally good, because in chess there are many good moves. Each points somewhere else: roads that go the same way are one road at first and fork later, and arrows never lie on top of each other.
- **The world is bigger than what you know:** mist lies over what you haven't reached, thin enough to make out coasts and other islands, and your own trail is clear and in colour. Only harbours let you sail on.
- **Real secrets:** tunnels and magic gates join openings that really reach the same positions. They come from the opening book, not from us. Since version 11 they are stops of their own, as in Mario: finish the place beside one, and a side road leads there. You can come out at a place no road has reached yet, on another island even.
- **Only success opens a road** (since 15.10, the player's wish; before, three tries opened it too). Nobody is stuck for long: a loss lowers the rating, so the next opponents are weaker, a miss makes the puzzles of a place easier, and a lost line comes back until it works. No prizes by chance, no waiting, no missing out. The land can be made out through the mist from the start, and only Champions' Isle comes as a surprise.

### One hand draws everything
Our own choice, made with the player after comparing many looks (December 2026 and January 2027). The map, its 374 places and every screen look as if one person had drawn them with pen and watercolour on paper. Since 14.0 you and the opponents are people in the same style.

**Draw first, then build.** What a place looks like was decided in flat sketches, before anything was built:

1. **Sketch from the name.** Every place got a 2D sketch that shows what its name says, without looking at the old map. Flat drawings are quick, so the player could see all of them and say no.
2. **One line of words for each place.** A drawing is a list of parts ("castle here, crown there"). The 2D drawing and the 3D model read the same list, so they can't drift apart.
3. **Build the same parts in 3D,** out of simple shapes with flat colours.
4. **Two shaders make it a drawing again.** The first paints: flat colour, a darker side, hatching, grain. The second looks at what lies side by side and puts ink where one shape ends and the next begins, with a slightly trembling hand. So the line is right from every side.
5. **Check with sketches from other sides.** Things and land were sketched flat from the side and from behind, too, and the outlines laid over the model. A place passes when about 85% of the area is shared. That found animals inside hills, a flat lid and a knight that looked like a post.
6. **Look at it in the game,** at every zoom and turned, because a good drawing can still be a blot when it is small.

How to do each step: `docs/places-look/README.md`.

**The camera is parallel.** Nothing gets smaller with distance and nothing leans. So moving the map only slides the picture, like paper on a table: no thing may move against another, change its size or flicker (the player's wish). It moves by whole dots, and names and the piece move with the same steps. `tools/map/pan.cjs` compares two pictures dot by dot.

**Every zoom is its own drawing,** as on paper maps, where a map of a town and one of a country don't show the same things. Just making everything smaller gave black blots:

| Distance | What changes |
|---|---|
| Very near | Everything, with the finest lines on trees too |
| Normal | Places in full, trees with only their bigger shapes |
| A land (names of places go) | Fewer trees, but each a little bigger. Places without small parts. They and you keep their size on the land: things that grew while the map shrank looked loose from it (the player's wish) |
| A continent | Trees and places as their biggest shapes only. Roads stay at least two dots wide on each side. Softer ink |
| The whole world | Only land, sea and mountains, and the names of the lands |

- Hatching, grain and the tremble of the pen belong to the land and grow with it. When they would get too fine or too coarse, the next size fades in slowly. Anything that kept its size on the screen raced over the land while zooming.
- Lines need more dots than the screen has: drawn dot by dot they had steps. So the picture is painted twice as fine in both directions and then averaged (supersampling), on every screen up to 21 million painted dots: all phones, most tablets and laptops. Moving the map slides the last picture and paints only the new edge (since 15.8), so it stays sharp. Growing roads and lifting mist paint only what they change too (since 15.14). Where everything has to be painted each time (zooming, sailing) or things grow, a device that can't keep up paints fewer, and all of them again as soon as the map stands still.
- Speed (audit for 13.0, `docs/opening-map/README.md` says how it was measured): nearly all the time goes into the dots, not into the models or the script. So think twice before a shader gets more noise or reads more pictures, and keep lists out of shaders: they made the ink more than twice as slow. All of it was measured without a graphics chip, not yet on a real phone.
- What is thinner than its own ink line doesn't belong on the map. Small fences were only black bars, so they are gone.

**What makes a drawing work** (learned on the places; it holds for people and their gear too):

- Few big shapes beat many tiny ones. Every shape gets its own light, shade and hatching, so a crowd of small ones looks restless.
- Every outline comes from one place, `finish()` in `art/look.js`, or it gets a width of its own: until 15.8 the land painted the lines over its hills itself, and close up they were two to three times as thick as the rest.
- Ink comes where one shape ends and another begins, at sharp folds and at steps in depth. What should stand out needs a shape of its own: a sword that is one shape with the hand gets no line between them.
- The outline alone must say what it is. On the map the smallest shapes are left out, so keep fine details for where a thing is shown big.
- Everything has thickness: a cape, a banner or a sign as flat as paper disappears from the side.
- Judge it at its real size on a phone, not on a big picture.
- North is always up (the player's wish, since 13.0), so that the map is easy to learn by heart. The one exception is a secret (15.21, also the player's wish): whoever taps the compass rose by the King's Harbour five times can turn and tilt the map with two fingers, as on other maps, and gets a compass: one tap on it brings north back, five more on the rose lock the map again, and every start of the app begins locked again, with north up. Checking the other sides still finds mistakes, and pictures elsewhere may show them.

**The people (since 14.0)** wear the clothes of their favourite opening and gear for their ratings, because that tells something true about them. Skin, hair and whether somebody is a woman or a man are chance and never say anything about strength or style. Everybody can choose their own. Some things stay as they were:

- Whoever you have met stays the same person: name, habits, age and past are drawn from one number in a fixed order. Anything new, such as clothes, needs draws of its own (`dice(who, 'clothes')`), never one in between.
- The thinking face after a mistake stays, kind and never stern.
- Phones without WebGL still see a flat drawing of everybody (`flat()` in `people.js`).
- One paint for all (`art/look.js`). The app keeps to a single WebGL renderer, the one of the map.

**The same on every screen.** Paper, ink lines, corners that look cut by hand, a lettered title and a calm text face. One red button says what comes next. The board stays quiet and clear, because there you have to think: no picture behind it, and light and dark squares easy to tell apart. There are three, and since 15.15 they are common materials that fit the three sounds: walnut with maple for the deep, short one, mahogany with honey-coloured oak for the warm one, and white with slate grey marble for the bright one. Felt is gone: hardly anybody plays on it, and the player found it odd. A board is glued together from a light and a dark material, so every square is a cut of its own, edge on edge and without a line between, and the pieces are made of the same two. The pieces are flat and simple, a few shapes each, with a bold ink line, one light and one shaded side; round, turned ones with rings, seen from above as on the map, were too 3D. Light and dark pieces are the same drawing in two materials: ink lines inside, and only the ink line around, no light edge (the player's choice, out of several). The dark materials are light enough for the ink to show. Marks (last move, chosen square) change the colour under the grain. The player turned down pieces of another kind, such as statues, buildings, animals, hats and coats of arms: a chess piece stays a simple chess piece. On Me the three are called by their material, because that is what you see and hear. The player also turned down boards of another kind, such as painted or chiselled ones.

### The very beginning: more choice (to do)
**A new player needs more choice at the very start.** Feeling free and feeling capable both belong to enjoyment (first table), and the first minutes have the least of both: there is one place, King's Harbour, and one mistake ends its climb. Until it is passed, all 361 other places stay closed.

Counted on the map of version 15.15 with its own road rules (`order()` and `roads()` in `map.js`), 60 journeys in random order, with every tunnel, gate and ship used:

| Places finished | Open places, fewest | Typical |
|---|---|---|
| 0 | 1 | 1 |
| 1 | 6 | 6 |
| 5 | 8 | 10 |
| 10 | 9 | 14 |
| 30 | 16 | 25 |

So the map is no tree and choice is only missing at the start. If one place is never passed, 249 of the 362 block nothing. The widest blocks after King's Harbour are Queen's Harbour (58 places), Corsair's Landing (a game, 54) and Sicilian Gate (53).

Ways to solve it. Nothing is decided or built, and a change to a screen needs mockups first:

1. **More places open at the start,** for example an opening, a puzzle place and a game side by side, or a choice between the three harbours.
2. **Or easier success at opening places.** Today a climb has to reach the end of the known moves or a finished opening, and a move of your own that costs about 0.6 pawns or more ends it. It could ask for fewer good moves, or let a mistake be taken back. Open question: only at the first places, or everywhere?

The two can go together. "Only success opens a road" stays: the second one changes what counts as success.

## Learning

| Finding | What it means for us |
|---|---|
| Practice with feedback went with much more progress per hour than playing: about 3.6 times in a study of more than 40,000 chess players, who spent over 90% of their time on games ([study](https://www.psychologicalscience.org/journals/psychological-science/09567976261452568/)). It shows a link, not a cause | Fix game mistakes right after a game. Practice has to be as close by as the next game |
| Spread out beats all at once: a clear effect for recalling things again after a while (29 studies, [meta-analysis](https://link.springer.com/10.1007/s10648-020-09572-8)). The gaps don't need to grow | A missed puzzle that was solved in the repair shop comes back there once, 3 days later (since 12.28). The 3 days are our own choice. Missed again, it starts over. Opening and game mistakes don't come back yet |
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

### The game's messages

The same way, for what the game says after a win, a draw, a loss, a puzzle, a climb, Rush, a tournament game, a new road, a new best rating or a break (1 January 2027, version 12.27). The texts are in `feedback.js`, everything that was drawn and graded in `tools/feedback`.

**The labels:** good is true, kind, and says something that matters about this moment. Unclear is true, but empty or fits almost any moment. Wrong is false, pushy or discouraging. When in doubt, the lower one.

**One round:** a script draws 100 new moments and plays them in the real app. Somebody who didn't write the texts grades them next to the facts. Then we fix the rule behind a weak text, never the single case, and a sentence about a game is counted on the opposite result too (`opposite.mjs`). "NN led from move 20 to the end" fits 63% of lost games and 13% of won ones and stayed; "You were never far behind in pieces" fitted 47% of its own and 86% of the opposite and went.

| Sample | Good | Unclear | Wrong |
|---|---|---|---|
| Before, 100 | 51% | 44% | 5% |
| Round 1, 100 | 77% | 10% | 13% |
| Round 2, 100 | 85% | 11% | 4% |
| Round 3, 100 | 93% | 5% | 2% |
| Round 4, 100 | 93% | 6% | 1% |
| Round 5, 100 | 93% | 7% | 0% |
| Last check, old texts, 150 | 53% | 43% | 5% |
| Last check, new texts, the same 150 | **91%** | 7% | 2% |

The goal, 80% good and none wrong in a round, was reached in round 5. The last check still found 3 wrong texts in 150, so "none wrong" did not hold on a bigger sample. They had two causes, both fixed afterwards and not graded again: "came back to even" counted a moment in the middle of a trade, and the simul promised points that couldn't be won any more.

**What we learned:**

- **Points and stock praise say nothing.** "+40 XP", "Brilliant!" and "Neither of you gave way" fitted almost any moment. What helps is one fact about this one: who led and until when, which move was right, how much harder the puzzle was.
- **More facts make more mistakes at first.** Round 1 had more wrong texts than before. Most were claims about who was ahead that a reader of the points next to the board would count differently. So a claim has to hold against that plain list.
- **"Only 9 points from your best rating" is empty** when 9 points are just what this game cost.
- **Two lines at most:** the new best rating, a flag and a new road together pushed the buttons off a small phone. The most important part comes first and the rest is left out. In the last check 10 of 150 texts had three lines or more, before it was 38.
- **Still weak:** a second wrong try, an answer that was shown, and a Rush far below the player's level.

**How sure is this?** Two graders, both Claude: one for all rounds, another for the last check. Neither was told what had changed, but the first knew the sheets were a series, and the second may have seen a line about these texts in `CLAUDE.md` and noticed two styles of wording. One sheet of 100 can be off by about 5 to 10 points either way. Some wrong grades in rounds 1 and 2 came from contradictions in the made-up facts and were left as they were. The moments are made up too: whether the texts feel good, only players can tell, and if they see it differently, the player is right.

## Sound

No study about chess sounds was found. These are about short sounds in general.

| Finding | What we do |
|---|---|
| Sounds are usually less pleasant when they are sharper, rougher, louder or noisier ([model](https://ijdesign.org/index.php/IJDesign/article/view/957/473)). Not a law: for hair dryers sharpness worked the other way ([study](https://dael.euracoustics.org/confs/fa2025/data/articles/000784.pdf)) | Walnut is the standard board, with the sharp edge of captures taken off |
| People recognise a material mostly by how fast its sound fades ([study](https://mcgill.ca/mpcl/files/mpcl/hjortkjaer_2016_jasa.pdf)) | Short recordings of real pieces, no echo |
| Real-life sounds are learned faster, but people expected them to annoy more after many repeats ([study](https://experts.nau.edu/en/publications/earcons-versus-auditory-icons-in-communicating-computing-events-l/)) | Quiet, and recordings take turns (the taking turns is our own idea) |
| A delay of about 20 milliseconds after a touch can be noticed ([study](https://epub.uni-regensburg.de/59003/3/3678299.3678331.pdf)) | A WAV that waits ready in memory |

Our own ideas: winning is a short rising tune and losing two calm knocks before the king falls, all played with real pieces. The hand, the weight of the piece, the clock and the opponent's touch change the sound a little. It never depends on how good a move is during play, because that would be a hint.

Measured by us: how sharp a normal move is (an estimate, lower is softer) was 1.0 for a set of heavy pieces, 1.2 for the recordings of Walnut (called Felt then), 1.4 for Mahogany (Wood) and 2.1 for Marble. The heavy set lost because most of its sound is below 400 Hz, which small phone speakers hardly play. So check every new sound above 500 Hz too: the first knock for mistakes was about 11 dB weaker there than a normal move, and was replaced.

## Music

All of this is our own idea, not a finding from a study. How it is made and played is in [sound-design.md](sound-design.md), and `docs/music` has a page to hear it.

| What we want | What we do |
|---|---|
| You get to know the openings by ear | Every opening has a melody of its own, and relatives begin and end alike: the Najdorf grows out of the Sicilian, as on the board. It plays from the first move |
| The music belongs to your game | It follows the opening, the middlegame and the endgame |
| A change should feel like a story that goes on, never like a cut (since 12.10, the player's wish) | One engine does every change, on the map and at a board: the old tune comes home, the new strings begin, the old instrument passes the new tune on, and out of silence everything grows. The price: a new tune needs a few seconds to arrive |
| The end of a game or puzzle is heard clearly | The music steps back while the tune for solved, won or lost plays |
| Little time feels exciting, without breaking the spell | The closer to losing on time, measured for each speed of game, the more instruments join, softly and without a moment where the music switches ([sound-design.md](sound-design.md#the-music-feels-the-clock)). Two earlier ways are gone: until 12.11 only a drum was left in the last ten seconds, which was repetitive, and until 15.1 the tune got quiet at 20 seconds and came back much faster, which the player noticed too much. Puzzles are never urgent |
| A hard puzzle feels like an adventure | Low and grand with a horn, never faster, because hard puzzles need time |
| It takes you along on the way of chess | Old kinds of instruments from India to Europe |

- **What it may tell:** only what everybody can see: the opening, the stage, the clocks and the rating of a puzzle. That the book ends is no verdict, because many good moves aren't in it. Never who is winning or how good a move was.
- **The one exception:** a puzzle plays the melody of its theme from the start, which is a hint for whoever knows it. The player chose that over hearing it only as a reward at the end.
- **The map is calmer:** each land has real medieval tunes with a silence after each.
- **Still open:** a melody lasts about half a minute and comes back with other instruments and small turns, without a pause. An early loop of that length was annoying, so ask after long games whether it tires. No one has judged the 158 melodies one by one yet: the tests find mistakes, only ears can tell whether a tune is beautiful.
