# HIGHWATER TACTICS — the river rises every round: 5 units, 6 enemies, 3 maps, 8 rows before the flood

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/banggipalok-coder/highwater-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/banggipalok-coder/highwater-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

## The one law

**The river rises every round.** At the end of each round the river floods one more row of the 10×8 grid from the bottom. A unit caught by the water is **DRENCHED**: −2 HP and it loses its next activation. **Hills never flood** — high ground is a shrinking resource. Water is impassable. When the flood reaches the top row (8/8) with enemies still standing, the map is lost. You must keep climbing while you fight.

## How to play

- Units act one at a time in **speed order** (the turn-order strip at the top; the active unit is highlighted). The active player unit is auto-selected.
- Click a **blue tile** to move (a dashed path previews the route), then click a **red enemy** to attack. A Medic instead clicks a **green ally** to heal. Keyboard: arrow keys move the cursor, Enter confirms, **E** ends the activation, **M** mutes.
- You may pass through allies, but enemies block the way. Orange chevrons mark the row that floods next — never end a round standing there.
- Win a map by defeating all 6 enemies; survivors mend +8 HP and the fallen return at half strength. Clear all 3 maps for the victory screen with campaign stats. Lose if your party falls or the flood completes.

Your party: **Bram** the Spearman (move 3, sturdy), **Wren** the Archer (range 3), **Mira** the Medic (heals an adjacent ally for 6), **Colt** the Rider (move 5), and **Sanna** the Banner (+1 attack to adjacent allies). The enemy fields 2 Raiders, a Slinger, a Brute, a Hexer, and a Wolf, driven by a deterministic AI that focus-fires wounded targets, hunts kiters with fast units, avoids the next flood row, and prefers hills and forest cover.

Terrain: grass; **hill** (+1 defence, never floods); **forest** (−1 damage taken, move cost 2); **water** (impassable, drenches anyone caught in it — a drenched unit may wade out at cost 2 after losing its activation).

## Honest inventory

- 5 player units, 6 enemy units per map, 3 campaign maps (Greenbank, Forest Steps, The Last Hill)
- 10×8 grid, 8 flood rows, 4 terrain kinds (grass, hill, forest, water)
- Systems in code: `FloodSystem`, `TurnOrder`, `MoveRange` (Dijkstra over terrain costs), `CombatSystem`, `EnemyAI`, `Campaign`, seeded RNG (mulberry32)
- Self-test at `?test=1`: **16 checks, all PASS** — flood rises exactly 1 row/round, hills never flood, drench damage and lost activation, move range vs water/enemies/allies/forest cost, archer range exactly 3 (Manhattan), banner aura +1, heal caps at max HP, terrain defence, speed-descending turn order, seeded autoplay terminates within 200 activations, map 3 victory reachable in a scripted hilltop scenario, flood completion = defeat, RNG determinism, campaign carry rules
- Screenshot states at `?shot=01..04`: cover climax (map 3, round 5, flood 4/8, archer mid-attack), move-range highlight, flood-rise banner, victory screen — all real renders of the game code
- WebAudio bleeps (move, attack, heal, flood, victory/defeat), mutable, zero external assets; fully offline

## Files

- `game/index.html` — the whole game (single file, canvas + DOM HUD)
- `main.ts` — Node 22 entry builder: copies `game/` and `screenshots/` to `$MAKEFUN_OUTPUT_DIR` (default `/output`) and writes `dossier.json`
- `vendor/makefun-game.ts` — make.fun kit library, copied unchanged
- `serve.ts` — tiny static server for local play (port 8092)
- `shots.ts` — headless screenshotter (Chromium + ffmpeg, ≤262144 bytes per JPG)
- `screenshots/01-cover.jpg`, `02-move-range.jpg`, `03-flood-rise.jpg`, `04-victory.jpg`
- `LICENSE` — MIT

## Run it

Open `game/index.html` in any desktop browser (works offline from static files), or:

```sh
node serve.ts        # then visit http://localhost:8092
node shots.ts        # regenerate the 4 screenshots
MAKEFUN_OUTPUT_DIR=out node main.ts   # build the entry dossier
```

Append `?test=1` to the page URL to run the 16-check self-test.
