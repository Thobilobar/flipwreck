# Flipwreck

An offline stunt racing and combat game for Telegram Mini Apps and normal browsers. Plain JavaScript, no framework, no bundler.

## Run it on a computer
```
node tools/build.mjs
npx http-server docs -p 8080
```
Open `http://localhost:8080`. Keys: left/right = turn, up or space = shoot, down = brake.
Add `?fakeads=1` to test the ad flow with pretend ads (localhost only), `&fail=adsgram` to watch the next network take over.

## Publish
`.\publish.ps1 "what changed"` builds, runs the tests, commits and pushes. GitHub Pages (spare address) takes the `docs` folder from there by itself. Cloudflare (main address) is updated as a second step, see PROJECT_STATE.md, 2.1.1. How players get from one to the other: `tools/door.js`.
Any edit inside `docs` needs a build, or phones with a saved copy will ignore it. Raise `version` in `docs/js/config.js` for each release.

## Where things are
| Path | What |
| --- | --- |
| `docs/js/data.js` | cars, weapons, tracks, bosses, prices |
| `docs/js/track.js`, `car.js`, `sim.js` | road generator, physics, whole race. Pure code, tested with Node |
| `partsOf()` in `data.js` | the one place where upgrades become mass, force, grip and strength |
| `docs/js/cam.js` | race camera: zoom and position by speed |
| `docs/js/render.js` | draws the race |
| `docs/js/body.js`, `ink.js` | cars, wheels, parts, stripes and decals, drawn live so paint works |
| `docs/js/friend.js` | friend codes, no server |
| `tests/feel.mjs` | `node tests/feel.mjs` compares the driving with the measured target numbers |
| `docs/js/main.js`, `ui.js` | screens and helpers |
| `docs/js/tg.js` | the only file that talks to Telegram |
| `docs/js/ads.js`, `mediation.js`, `networks.js`, `config.js` | when an offer may show an ad, which network goes next, how each one is spoken to, settings |
| `docs/js/music.js` | the race songs, worked out by hand; also runs as a helper beside the game |
| `docs/js/offers.js` | which offer fits after a race. Only chooses, never shows an ad |
| `docs/js/ranks.js`, `driver.js` | driver rank, awards, titles, weekly league, streak, Pip's box; the driver page |
| `docs/js/endless.js` | the Endless Road: roads, strength, crates |
| `docs/js/store.js`, `keep.js` | saving and validation; Telegram copy, backup code, one window at a time |
| `docs/js/share.js`, `card.js`, `help.js`, `boot.js` | share sheet and picture, problem report and backup sheet, start and self-repair |
| `tools/art/` | `intake.py` turns the painted pictures (kept by the owner) into game files, `bake.py` draws roads, cars, guns and small things by code |
| `tools/lang/` | translations. Edit the text files, then `node tools/lang.mjs` |

## Switch on ads
In `docs/js/config.js` fill in the public IDs (REWARD blocks only: the game has no automatic ads), check the daily limits in `offers`, set `enabled: true`, raise the version, run the check at `t.me/FlipwreckGameBot?startapp=adcheck` after publishing, update `docs/privacy.html`, then publish.
Never put a bot token or any secret in this folder: everything here is public.

Fonts are under the SIL Open Font License (see `NOTICE`). No licence is granted for the code or artwork.
