# Project state (public-safe)

**Version** 1.0.1, 25 December 2026. Live: https://thobilobar.github.io/flipwreck/ - bot: https://t.me/FlipwreckGameBot

## Decisions
- Name Flipwreck: quick web search found no racing game with it. No trademark search was done.
- Modelled on the structure of a classic side-view combat racer. All names, art, sound, text, tracks and characters are original.
- Landscape game. When the phone is upright the page rotates itself 90 degrees, so it works with auto-rotate off. Computers are never rotated.
- Rival strength: half follows ladder progress, half follows the player's car, so upgrades always help.
- No server: currencies have no real value, so ad rewards are given on the phone. A server is needed before any leaderboard with prizes, or anything worth money.
- Saves are plain JSON, validated field by field, with a backup copy and a Telegram cloud copy. Not encrypted: there is nothing of value to protect.
- Languages: en, ru, pt, es, id, hi. Machine-written; need a native speaker's look. Car, track, driver and boss names stay in English.
- Results show the 8 racers of that race, not a world ranking.

## Public IDs to fill in (docs/js/config.js)
AdsGram block IDs, Monetag zone, RichAds pubId and appId.

## Untested
Real phones, real Telegram, live ads. RichAds does not document what its promise returns, so its adapter treats "resolved" as watched.

## Next
Phone test, then ads. Ideas: world leaderboard (Cloudflare Worker), picture share cards, more tracks.
