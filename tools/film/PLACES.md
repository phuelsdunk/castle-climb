# Every place on the map: what the player sees there afterwards, and which quick film fits
Read from the app's code (`app.js`, `climb.js`, `versus.js`, `openings.js`) on 1 January 2027. The last column is a proposal: nothing of it is in the app. A film never starts by itself after a loss: a button starts it.

| Place | What the player sees afterwards today | Quick film |
|---|---|---|
| Openings (146, with the harbours) | Held to the end: "You found" with the name, or "You did it again", then Explore, Map and Play again or the other colour. A mistake: "Not quite the one" or "5 good moves!", one reason, "Better was ...", a red arrow for their answer, then Explore, Map and Try again. | **Opening mistake**, button "Show me why" beside Try again. None after a good climb: there is nothing to explain. |
| Puzzle places (108: 12 themes in 9 lands) | Solved: a word of praise, points, the rating, sometimes the theme with one line. A wrong move: "Not that one" and the button Why not?, which plays their answer. Show answer plays the solution and names the theme. Then Explore and Next, or Map when the place is finished. | **Solved puzzle** (the key moment) or **missed puzzle** (why the try failed, then the solution) after the puzzle is over. During the puzzle Why not? stays as it is: the film would give the solution away. |
| Places for games (108) | Who won and why it ended, one kind line, the rating, then Explore, New opponent and Rematch. Once Stockfish has looked through the game, Explore becomes Fix 1 to 3 mistakes, or the text says "No big mistakes!". | **Game mistake**: the one biggest. Made in the background by the search that finds the mistakes to fix (`study()`). None without a big mistake. |
| Today's three | As at the puzzle places, rated, with a bonus for all three. | **Solved** or **missed puzzle**, after each of the three. |
| Easy, Medium and Hard puzzles | As at the puzzle places, rated. | **Solved** or **missed puzzle**. |
| Rush | Right: on to the next at once. Wrong: a life gone. At the end a small window with how many were solved, the best result and Done. The missed puzzles go to the repair shop. | None during Rush. At the end: a button for the **missed puzzles** of this run, one after the other. Today nothing at the end leads to them. |
| Easy, Medium and Hard opponent | As at the places for games. The friends are listed at the medium one. | **Game mistake**. |
| Tournaments | After each game who won, how the event stands and Next, or Result after the last one. | **Game mistake** after a game, behind a button, because the next game waits. |
| Repair shop | Games first, then openings, then puzzles. A right move: "That's the one!". A wrong one: "Good try, but there's better" with a reason and "Try another". Show answer: arrows and the book moves, for a game Stockfish's move, both without a reason. | After it is over: the film of its kind (**game**, **opening** or **missed puzzle**). It helps most after Show answer, which gives no reason today. |
| Fortune teller | The explorer itself, nothing is won or lost there. | None. |
| Landing stages, tunnels, magic gates, crossings | Only the way on. | None. |

Games with friends and rematches end like every other game, so they get the same film. In the diary each game and puzzle opens in the explorer: a place for the film later, not now.
