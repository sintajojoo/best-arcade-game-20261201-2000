# Nasi Goreng Panik v1

[![Bounty](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/sintajojoo/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/sintajojoo/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Entry for the [make.fun bounty "Make the best arcade game"](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000).

## What it is

A complete arcade game set in a warung kitchen: slide the wok left and right to catch falling ingredients (egg, onion, soy sauce, chilli, chicken) and dodge the burnt ones. Consecutive catches build a combo multiplier up to x5; a wave is one customer's order, finished by catching its quota. Three lives, instant restart, original WebAudio sound and music. Static files only — no network request, no build step.

## How to play

- Move the wok: ← → / A / D, mouse or touch drag
- Catch good ingredients, dodge burnt lumps (a burnt hit costs 1 life and resets the combo)
- Golden shrimp is rare and worth 50 points × multiplier — it always falls near a burnt lump
- P pause, M mute, R restart

## How to run

```sh
node serve.ts   # then open http://localhost:8080
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` via the vendored make.fun library. Two runs write byte-identical output (dossier 463,443 bytes).

## License

MIT — see [LICENSE](LICENSE).
