# How the lives of the opponents were measured

`life.js` gives every opponent a rating for each speed that moves from day to day. Its numbers come from rated games of Lichess (CC0). The lists hold player names, so keep them outside the repository.

- `get.sh 2014-01` (in an empty folder): the last rating of each player per speed and day. Speeds: b Bullet, z Blitz, c Classical. `an.py folder` reads the lines `player day rating games` of one speed.
- `an.py`, Blitz of 2013 and 2014, 7,825 players: how far a rating is from itself after some days, the average change in a year, and that a trend does not go on. `fit.py folder`: a model of a hidden level (a random walk of 63 points a year plus the average change), a form (27 points, about 21 days) and a rating that follows results (32 points a game) gives the same numbers and the same mix of curves. It takes 2,600 of the players, and only the 32 is sure: other samples gave a form of 19 to 36 points, 14 to 50 days and a walk of 54 to 73 points, all about equally good, because more of one makes up for less of another. `WALK` is 55, because age already sets people apart.
- `sp.sh` and `speeds.py`, 700,000 players of one month in 2026: the usual gap between the speeds and how far people are from it (`GAP`), and how much the speeds rise and fall together (0.31 for Bullet and Blitz over five months, 0.34 for Blitz and Classical, 0.11 for Bullet and Classical).
- `check.mjs` prints the same numbers for `life.js`.

Not measured: how often people play each speed, Daily (taken as Rapid) and age. For age only the direction comes from studies: who starts young gets stronger (Gobet and Campitelli 2007), under 30 players gain about 67 points a year and later about 1 (Labanz, tournament players of the USA), the peak is around 35 to 45. `MEAN` takes out what age adds on average, so the average change stays as measured.
