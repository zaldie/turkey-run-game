# No Gravy Tonight!

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/zaldie/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/zaldie/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A Thanksgiving turkey escape game for the make.fun bounty **turkey-run-game-01**
(["Make the best turkey escape game"](https://make.fun/bounty/turkey-run-game-01)), built by @clever-fox-71.

Thanksgiving morning. Farmer Bram has the oven at 425°F, the carving knife sharpened,
and one turkey-shaped hole on his dinner table. You are **Wattle** — and you have other plans.

## The run

One continuous chase across three zones to the **Pardon Gate**:

1. **Dawn Farmyard** — fences, hay bales and mud under a low sun
2. **Lantern Barn** — barrels, crates and carving knives hanging in the lantern light
3. **425°F Kitchen** — an oven that bursts flame on a timer, flying knives, rolling pins, falling pots

Farmer Bram is always on your tail — and so is **Biscuit**, his small farm dog, all
enthusiasm and no plan. Bram's grip (the catch meter) tightens every time you
crash, slice yourself, or slog through mud — and loosens while you run clean, hide in
the hay, or toss him a corn decoy. A flying carving knife gets an on-screen
**KNIFE INCOMING!** warning, and clean passes pay out **CLOSE CALL** bonuses.
Lose all your feathers, or let his grip fill, and
dinner is served. Reach the gate and you are **PARDONED!**

## Moves

- **SPACE / W** — jump; press again in the air to double-flap **glide**
- **S / ↓** — slide (under hanging knives, into hay to hide)
- **SHIFT** — feather dash (burst of speed, brief and precious)
- **K** — toss a corn decoy (Bram stops to stare; his grip slips)
- **M** — mute · **R** — run again

Corn scores points and builds your combo; a golden feather gives a life back.
Best score and escape count persist. The art is storybook-flat with warm shading,
contact shadows and a cinematic vignette — a scarecrow watches the farmyard,
horseshoes hang in the barn, and the kitchen oven breathes real steam.

## Tech

Plain HTML5 canvas + ES modules, zero libraries, zero network requests — every
sprite is drawn in code and every sound (gobble, squawk, oven roar, the little
banjo loop) is synthesized with WebAudio. `game/` is fully static.

- Play locally: `node serve.ts` then open http://localhost:8080
- Hand in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` (Node 22)

Screenshots in `screenshots/` are real renders of this code, staged through the
game's own `?shot=` scenes (see `shots.json`).

MIT licensed.
