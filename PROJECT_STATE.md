# Project state (public-safe)

**Version** 1.1.0, 26 December 2026. Live: https://thobilobar.github.io/flipwreck/ - bot: https://t.me/FlipwreckGameBot

## Decisions
- Name Flipwreck: quick web search found no racing game with it. No trademark search was done.
- Modelled on the structure of a classic side-view combat racer. All names, art, sound, text, tracks and characters are original.
- Landscape game. When the phone is upright the page rotates itself 90 degrees, so it works with auto-rotate off. Computers are never rotated.
- Rival strength: half follows ladder progress, half follows the player's car, so upgrades always help.
- No server: currencies have no real value, so ad rewards are given on the phone. A server is needed before any leaderboard with prizes, or anything worth money.
- Saves are plain JSON, validated field by field, with a backup copy and a Telegram cloud copy. Not encrypted: there is nothing of value to protect.
- Languages: en, ru, pt, es, id, hi. Machine-written; need a native speaker's look. Car, track, driver and boss names stay in English.
- Results show the 8 racers of that race, not a world ranking.

## 1.1.0: driving rebuilt from measurements
- Four gameplay recordings were tracked frame by frame. Units: one car length = 130. Targets live in `tests/feel.mjs`: gravity 590, cruise 1400-1660, nitro 2600, one turn .8-1 s, boost fades 1050 per second, car sits at 19% of the screen at speed and takes 8.8% of its width.
- Tracks are 100-130k units (75-110 s), with long hills, timber roads, rock shelves, mesas, peaks, gaps and bridges that fall behind you.
- Crates roll for 1.9 s before paying out. Shield = 400% life. Missiles = first 5 shots. Nitro burns from the countdown.
- Garage: paint, stripes, decals, parts per car. Upgrade steps differ per car. Cars from Drayman up also cost cores.
- Friend codes work without a server: the friend is paid through a thank-you link. They can be cheated; bolts are worth nothing outside the game.
- Fixed: rivals crossing the line after you got your time and could be ranked above you.
- Track records and dare links from 1.0 are dropped (the tracks changed). Everything else in old saves is kept.

## Public IDs to fill in (docs/js/config.js)
AdsGram block IDs, Monetag zone, RichAds pubId and appId.

## Untested
Real phones, real Telegram, live ads. RichAds does not document what its promise returns, so its adapter treats "resolved" as watched.

## Next
Phone test, then ads. Ideas: world leaderboard (Cloudflare Worker), picture share cards, more tracks.
