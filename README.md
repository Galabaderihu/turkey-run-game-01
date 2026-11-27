# Gobble Dash — a turkey's Thanksgiving escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Galabaderihu/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Galabaderihu/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Entry for the make.fun bounty **“Make the best turkey escape game”**
(`turkey-run-game-01`, $250 in USDC, 20 paid places, ends 29 Nov 2026 02:00 UTC).

## The game

Thanksgiving is coming, and one turkey has decided not to be dinner.
**Gobble Dash** is a 2D canvas runner: the turkey sprints down the
farmyard path toward the woods, 1500 metres away, while the farmer gives
chase with his pitchfork.

- **Jump** (Space / ↑ / click / tap) over ovens and fences.
- **Duck** (↓ / S) under the carving knives that drop from the sky —
  each one is telegraphed by a flashing red ring first.
- **Grab corn** floating at jump height: 10 points a cob.
- **Mind the farmer**: every hit costs a life and lets him close in;
  three hits, or letting him catch up, and the turkey is Thanksgiving
  dinner. Run clean and the gap opens again.
- **HUD** shows score, distance to the woods, lives and how close the
  farmer is. **P** pauses, **M** mutes, **R** restarts after an ending.
- All sounds are synthesised with Web Audio — no audio files.

The world is generated from a seed, so `?seed=N` always builds the same
farmyard, and `?shot=title|play|chase|end` stages the four screenshot
scenes (see `shots.json`).

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Plain static files, no build step, no network request, no library.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

## Licence

MIT — see `LICENSE`.
