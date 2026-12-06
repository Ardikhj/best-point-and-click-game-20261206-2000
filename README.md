# The Lantern Keeper

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Ardikhj/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Ardikhj/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

An original point and click game, entered in make.fun's
[best point and click game bounty](https://make.fun/c/best-point-and-click-game-20261206-2000).

Dusk is falling on the point, the fog is rolling in, and the great lamp of the
lighthouse is dark. You are Mara, the keeper. Find the brass key buried in the
flowerpot, unlock the lighthouse door, climb ninety-seven stairs, oil the great
lamp and light it — while Bram the cat, who remembers everything you do, keeps
up a running commentary from his crate.

## Play

Serve `game/` with any static server and open `game/index.html` in desktop Chrome:

```
node serve.ts
```

No build step, no network requests, vanilla JavaScript canvas, synthesized
WebAudio sounds only.

- **Click the ground** — Mara walks there
- **Click a hotspot** — Mara walks over and uses it (flowerpot, lighthouse door,
  lamp room, Bram the cat)
- **Click an inventory object, then a hotspot** — use the object there
  (the brass key on the door, the oil can on the lamp)
- **Keys 1 / 2** — select the oil can / the brass key
- **Hover** — the cursor and tooltip say what a click would do

## The puzzle chain

1. **Flowerpot** — dig out the brass key.
2. **Lighthouse door** — locked until the brass key is used on it.
3. **Lamp room** — Mara climbs the tower; the lamp is dry until the oil can
   is used on it.
4. **Light the lamp** — the beam sweeps the sea and the ships can see the rocks.

Bram's lines change with what Mara has already done: he greets her, teases her
about the buried key, counts the stairs, urges her to light the lamp, and
cheers when it burns.

## Layout

- `game/index.html` — the page
- `game/src/config.js` — tuning, palette, hotspots, items, Bram's lines
- `game/src/random.js` — seeded random for stars and fireflies
- `game/src/world.js` — game state and puzzle rules (walk, climb, unlock, oil, light)
- `game/src/render.js` — all canvas drawing (dusk scene, cottage, lighthouse, characters, inventory, dialogue)
- `game/src/input.js` — mouse, cursor, tooltip, inventory selection
- `game/src/audio.js` — synthesized WebAudio sounds and sea ambience
- `game/src/shots.js` — staged poses for the maker's screenshots
- `game/src/main.js` — game loop and screens
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes `dossier.json`)

## License

MIT — see [LICENSE](LICENSE).

## Screenshots

The four screenshots in `screenshots/` are real renders of this game's own
code, taken in a desktop browser from the staged poses in `game/src/shots.js`
(`?shot=cover|mid|oiled|win&seed=1`).
