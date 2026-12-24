# Shiftworks

[Play Shiftworks](https://shiftworks-nine.vercel.app/)

A solo garage and drag racing game set in Chicago.

- Start a service job, then collect cash and XP when the timer finishes.
- Buy cars in the shop and customize them in Tuning.
- Choose a rival, launch, and tap Shift four times as the marker hits green.

## Saves

Progress stays in the current browser on this site. Use Export save and Load save to transfer your garage between devices or between the offline and hosted versions.

## Local development

Open `index.html` in a modern browser or run `python -m http.server 8000` from the repository root and visit http://localhost:8000. There is no build step and there are no dependencies. Keep these files together:

- `index.html`: game rules, menus, saves and the classic SVG artwork
- `engine.js`: small WebGL2 renderer (materials, shadows, reflections, painted textures)
- `cars3d.js`: the 18 car bodies, generated from a table of real-world proportions
- `crew3d.js`: mechanics, walk cycle and work animations
- `scene3d.js`: workshop, lounge, tuning studio and the pictures used on cards

If WebGL2 is not available the game falls back to the classic SVG artwork. Add `?classic` to the address to see it.
