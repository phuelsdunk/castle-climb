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

- **One level opens the next:** when you finish an opening, a road grows to two or three new ones. They glow, but you don't know what they are. Puzzles stand on the roads, and a chest shows a place far away.
- **Every place counts, and none is a wall:** openings, puzzle places and games all block the road, as in Mario. Every difficulty follows the player's own rating, a miss makes the next puzzle easier, and after three tries the road opens anyway.
- **Every game place has its own people:** its opponents like the openings of that place, everything else about them is random. Popular lands have more places, so whoever visits places at random meets the same mix of players as in real life. You choose only the speed.
- **A place to come back to every day:** Today's three, Rush, puzzles and opponents in easy, medium and hard, tournaments, the repair shop and the fortune teller stand together on Champions' Isle. Ships go there after ten places, and nothing there has to be finished.
- **Puzzles on the road wait, they don't nag:** one is a place like any other: you walk onto it, solve it, and the road goes on, with help too or after three misses. You may always turn round, one you didn't solve cleanly stays so that you can come back, and one nobody wants gets bored and leaves. Being away costs nothing.
- **A reason to come back:** the first try has a colour by chance, then you play the other one, for a gold flag. An opening really is another game from the other side.
- **Nobody tells you what a place is:** no panel and no board. You find out by playing, and then its name stands on the map.
- **One way in, everywhere.** Every place opens with the same button at the bottom of the screen, within reach of the thumb: Play, Solve, Look or Go through. A tap on the place does the same. The button is what everybody can find, the tap is the short way for those who know it. It stays in one spot because under the piece it covered arrows and buildings.
- **The plate tells how a place stands:** cream with a yellow ring is still to do, green is done, gold has the gold flag, purple is no level. A flag says the same, so nobody has to tell colours apart. Green, because red looks like stop and is the colour of the button and the arrows. Signs over a place are only for what the plate can't say: a puzzle you missed, or your move in a game.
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
