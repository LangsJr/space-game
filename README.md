# Starfall Salvage

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/LangsJr/space-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/LangsJr/space-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

Starfall Salvage is an original space exploration game: pilot a survey ship across a fixed star map, scan nine sites to learn what they hold, and dock to salvage their resources — or refuel at the depot. Fuel is limited, so every route is a decision.

**The goal:** salvage **200 units** before the 5:00 mission clock runs out.

## How to play

- **Fly:** WASD or arrow keys — thrust has drift, so plan your stops.
- **Scan:** click a site within range (costs 2 fuel) to reveal what it holds.
- **Dock:** press E (or the DOCK button) when close to collect its salvage.
- **Watch your fuel:** thrusting and scanning burn it; DEPOT ORION refuels +60. The derelict station pays well — and its debris costs 10 hull.
- **Win** at 200 units. Lose if you run out of fuel adrift, your hull hits zero, or the clock runs out.

## Run it

Play it locally (any static server, no build step):

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Hand it in (writes `game/`, `screenshots/` and `dossier.json` to the output directory):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots: `?shot=start` shows the how-to screen, `?shot=play` a mid-flight scene, `?shot=end` the mission-complete screen (fixed seed, reproducible).
