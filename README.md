# The Lighthouse Keeper's Last Night

[![best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/alucardjajang-droid/point-click-game-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/alucardjajang-droid/point-click-game-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point and click game in plain static files: a painted coastal scene at dusk.
Elias, the lighthouse keeper, stands by the lighthouse door on his last night
before the new keeper arrives. Three hotspots glow — a brass telescope, a
rusted key, the lamp itself. Clicking one shows a line of the keeper's
dialogue and fills the inventory strip; the key opens the lamp room, and
lighting the lamp reveals a ship answering from the sea.

Play it: open `game/index.html` in desktop Chrome. Click what glows, or use
Tab to move between hotspots and Enter to use one. No network requests — every
asset is a file under `game/`, and the scene is painted in code on canvas in
one warm dusk palette (deep teal sea, amber lamp light, cream sky).

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-game.ts`.
