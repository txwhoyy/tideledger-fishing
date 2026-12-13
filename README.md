# Tideledger

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/txwhoyy/tideledger-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/txwhoyy/tideledger-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Built with make.fun — referral code g586rfkm.

A one-button fishing day on a painted coast. Every catch is written into
today's ledger — species, weight, coin value — and the coins buy tackle that
changes how far you cast, what bites, and how much tension your line forgives.

## The water

- **3 spots** — Old Pier, Reed Estuary, Coral Reef — each with its own
  structure, water colour, and species pool.
- **4 times of day** — dawn, noon, dusk, night — each relighting the sky and
  changing which fish are feeding. Trevally hunt first light; the Moon Koi
  only shows after dark.
- **9 species**, from a 0.08 kg Silver Sardine to a glowing Lantern Eel and
  the 210-coins-per-kilo Moon Koi, each with its own silhouette and markings,
  preferred depth, strength, and price.

## How to play

1. Press **1 / 2 / 3** to choose a spot, **T** to change the hour.
2. **Hold Space** (or mouse) to charge the cast power meter, **release** to
   throw. Farther casts fish deeper — depth decides what can bite.
3. Watch the bobber. A shadow gathers, the bobber dips — **strike with
   Space** in the bite window.
4. **Hold to reel, ease off when the fish runs.** The fish flashes before a
   run; reeling through it spikes line tension toward the snap line. Keep
   tension in the green band and the fish comes in with visible weight.
   Riding the middle of the band — the sweet spot — winds it in half again
   as fast, and heavier fish flash their warning for less time before they
   run, so a grouper demands faster hands than a sardine.
5. Press **B** for the tackle shop: rod, lure, and line each have four
   tiers, bought with the coins your ledger earns.

## Structure

Vanilla JavaScript canvas, no libraries, no network. One job per file:
`world.js` (spots and hours), `fish-species.js` (the nine species and the
weighted bite), `casting.js` (power, flight, depth, bite timing),
`reeling.js` (the tension fight), `render-water.js` (sky, water, structure),
`render-fish.js` (species silhouettes, angler, bending rod), `log-and-shop.js`
(ledger, gear, panels), `input.js`, and `main.js` orchestrating the day.

Open `game/index.html` in a browser to play.
