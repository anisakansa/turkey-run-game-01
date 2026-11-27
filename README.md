[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/anisakansa/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/anisakansa/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Turkey Run — The Great Thanksgiving Escape

A turkey escape game for the [make.fun bounty](https://make.fun/bounty/turkey-run-game-01): the farmer wants you for Thanksgiving dinner. Run 1,000 metres from the farmyard, through the garden, across the kitchen, and out the open back door.

## How to play

- **↑ ↓ / W S** — change lane
- **SPACE / click** — jump (over fences, carving knives and ovens)
- **H** — hide in a hay bale when the farmer closes in
- **P** — pause, **M** — mute

The farmer chases you: every hit closes the gap, and if he catches you, dinner is served. He searches the hay when you hide — stay still and he walks right past. Corn is worth points; gravy makes him slip. Three lives, three stages, one open door.

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome. No build step, no network requests, no assets — every sound is synthesized live and every sprite is drawn with canvas paths.

```
node serve.ts   # serves game/ on http://localhost:8080 (development only)
```

## How it is built

- `game/src/config.js` — every tuning number and colour
- `game/src/random.js` — the seeded generator behind every draw
- `game/src/audio.js` — WebAudio sound effects, synthesized live
- `game/src/input.js` — keyboard, mouse and touch as game actions
- `game/src/world.js` — the turkey, the farmer's chase/search/spot AI, hazards, stages, scoring
- `game/src/render.js` — all canvas art, the HUD and the screens
- `game/src/shots.js` — the deterministic screenshot scenes (`?shot=title|play|kitchen|end`)
- `game/src/main.js` — boot and the one fixed-step loop

`main.ts` hands the game in: it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored `vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).
