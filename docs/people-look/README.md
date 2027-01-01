# How the people look

You and everybody you meet as people instead of chess pieces. The favourite opening gives the clothes, each of the five ratings one piece of gear: puzzles the banner, bullet the sword, blitz the shield, rapid the cape, Daily and No clock the armour. In the app since 14.0: `people.js`.

- `index.html`: the mockup, to try everything, with the Me page where you change your look. It needs a web server for the whole repository (`/docs/people-look/`).
- `art/people3.js`: the models, `person()` makes one. Same words and ink as the places on the map (`art/kit3.js`).
- `FREE` and `anybody()` in `people.js`: what is chance and says nothing about anybody: woman or man, skin, hair, hairstyle, beard, freckles or glasses, and the colour of cape, shield and banner. You get a random look too and can change it. Opponents keep theirs, and only woman or man goes with their name.
- The faces follow the children in the game *Where is Willow?*: a wide round head, big dark eyes set low with two lights, a tiny nose, a small smile.
- `node sheet.cjs out.png 8 1.25 "0,45,100,180" french dutch` draws costumes from these sides, without names all of them. Look at the face up close, from behind, and small as on the map (0.4).
- The thinking face wonders, it is never stern: brows up, a small round mouth.
- `walk.html`: the mockup of how you walk on the map, in the app since 14.1: standing they look at you, walking they look along the road, and on arrival they turn back. `walk` in `person()` is how far two steps are, 0 to 1; cloth is pushed out by the leg under it (`push()`), and `node clip.mjs` checks that no leg comes through clothes, cape or shield.
- `gear.html`: mockup of the ratings on Me with the real gear (`piece()` in `art/people3.js`): A, the list, is in the app since 14.2. Open it through a web server at the root of the repository.
