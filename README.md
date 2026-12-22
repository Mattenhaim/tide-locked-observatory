# tide-locked-observatory

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Mattenhaim/tide-locked-observatory/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Mattenhaim/tide-locked-observatory/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

The Tide-Locked Observatory — a single-room escape game. Three chained locks: read the rug's symbol order (moon, wave, star) to open the drawer's symbol dial and win the brass lens; use the lens on the star chart (3·1·4·2) to open the safe's keypad and win the crank; set the tide dial to the crescent moon outside the window, fit the crank, and turn to open the door. Includes an inventory, hints that unlock after 25 seconds of being stuck, and sound effects. Static site under `game/` (HTML plus ES modules, no build step, no network).

## Run it

```sh
node serve.ts
```

Then open the printed address in a browser. The hand-in entrypoint is `main.ts` (Node 22, standard library only): it copies `game/` and `screenshots/` into the output directory and writes `dossier.json` there.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
