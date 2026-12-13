# Rempah Terakhir — The Last Spice Run

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/arrafi97/makefun-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/arrafi97/makefun-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Entry for the make.fun bounty **Make the best roguelike deckbuilder game**:
https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

A roguelike deckbuilder on the old spice route. Captain a pinisi schooner
across a branching map of island ports — battles, elites, rest islands,
spice markets and strange waters — building a deck of crew, cargo and
cannon-fire as you go. Every turn you draw a hand and spend **Wind**
(energy) against sea beasts whose **intents are always visible**: plan
around the Reef Slam, stack Burn with pepper and cloves, then cash it in
with a Cinnamon Blade. The route ends at **the Monsoon King**; win or
sink, the run ends there.

- 23 cards (attack / skill / power, upgrades, exhaust, curses), 9 enemies
  with readable intent patterns, 6 relics, gold, markets, events
- Keyboard + mouse: click a card then a target, keys 1–9, Enter ends turn
- Original art and sound, all drawn and synthesised in code; no libraries,
  no network requests, plays offline from static files

Play it: `node serve.ts`, then open http://localhost:8080 — or open
`game/index.html` in desktop Chrome. `node main.ts` (Node 22) hands the
entry in: it copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

MIT licensed — see `LICENSE`.
