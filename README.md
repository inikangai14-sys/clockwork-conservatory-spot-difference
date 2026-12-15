# The Clockwork Conservatory — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/inikangai14-sys/clockwork-conservatory-spot-difference/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/inikangai14-sys/clockwork-conservatory-spot-difference/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game set in a clockwork glasshouse, built for the
[make.fun](https://make.fun) bounty
[Make the best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261215-0400).

Six crowded, hand-built scenes — Glasshouse Dawn, Lantern Night Market, The
Apothecary Shelves, Clockwork Conservatory, The Moonlit Library and the
Observatory of Small Hours — hide 8 to 15 differences each between twin
pictures: recoloured lanterns, vanished butterflies, clock hands that moved,
candles snuffed out, berries that multiplied. Professor Bramble the owl
reacts to every find and every wrong click.

- **Rush mode** races a shrinking timer bar; wrong clicks cost 5 seconds.
- **Zen mode** removes the clock entirely.
- A brass **magnifier loupe** (key `M`) zooms either panel at 2.2×.
- Limited **hints** (`H`) shrink a ring onto a hiding difference.
- Streak multiplier, score, stars per scene, level select with locks,
  synthesized WebAudio chimes, and zero network requests — everything is
  drawn live on canvas from seeded procedural scenes.

## Play

Serve the `game/` folder with any static file server and open `index.html`
in desktop Chrome. Click either picture where the twins differ.

## Structure

- `game/src/levels.js` — the six scenes, palettes and difficulty curve
- `game/src/scene-builder.js` — seeded placement of ~90 named objects per room
- `game/src/scene-painter.js` — canvas painting of backdrop and every object
- `game/src/differences.js` — chooses and applies the twin's lies
- `game/src/magnifier.js`, `mascot.js`, `hud.js`, `input.js`, `audio.js`
- `game/src/main.js` — state, screens, markers, particles, timer
- `main.ts` — copies `game/` + `screenshots/` to the output and builds the dossier

MIT licensed. An original game: its own idea, art, sounds and names.
