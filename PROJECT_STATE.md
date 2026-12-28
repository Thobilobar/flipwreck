# Project state (public-safe)

**Version** 2.5.1, 28 December 2026. Main address: https://flipwreck.thobilobar.workers.dev/ (Cloudflare) - spare: https://thobilobar.github.io/flipwreck/ - bot: https://t.me/FlipwreckGameBot

## 2.5.1: serious race music
The owner found the songs of 2.4.x too happy, like a celebration; he wants serious, fast, strong. Measured reasons: about half of the chords were major (ice and dunes read as major keys), tunes jumped about in the fifth and sixth octave, and tambourine, trumpets, sparks and upward runs lay on top.
- **Five new songs** (`tools/music/songs.py`), same form and same technique: minor keys and bare fifths, the half step above the home note, tunes in short bursts one octave lower with a shadow below, two distorted guitars, low strings in eighths, big snares, war drums in the intro. Canyon E 142, ice B 150, city D 147, dunes D with the wide step 144, boss D 159 beats a minute. No brass, sparks, ripples, runs, tambourine. Helpers: `power`, `drums`, `voices`, `cab` (guitar speaker), `growl` (lead), `heatx` (fight layer).
- **Game sounds** that played little tunes are hits now (`audio.js`): a flip is one bare fifth that climbs with the number of flips, a kill a low power chord, crates and overtaking two low notes. All chords told to the game are minor except the dominant.
- The intro must last at least 6 seconds (the grid), which is why the boss is not faster. The old songs are in git (2.4.1).

## 2.5.0: when offers come, a day's number per place, networks in rounds
The owner asked: not an offer after every race; everything in the shop by watching only; a limit per place; networks switching by count wherever the tap was.
- **Places** (`config.js` `ads.offers.places`): shop 6 a day, race (the card after a race) 5, home (presents x2, Pip, second crate, streak, job swap) 4, road (test drive, Endless heart) 2. 17 in all. Inside a place each offer has a number of its own and `wait` holds the minutes since the last ad. An empty shop never takes from the races.
- **Networks** (`mediation.js`, `ads.rounds: [2, 3, 4]`): two views from each, then three from each, then four, then that network is done for the day. One network alone gives nine a day, three give 27, so with two or more the places are the limit.
- **After a race** (`offers.js` `need`, `due`): need 1 = stuck or happens once, 2 = helps, 3 = nice extra. They may come with the 2nd, 3rd or 5th race after the last offer; the last heart and a beaten boss do not wait. 8 shown a day at most, after 5 only need 1, 5 on the first day and one race later each time, none in the first 3 races. A booster that is in the bag is not offered, a doubled purse only after a podium. Passing on offers makes them rarer; each new day halves that (`S.cold`), before it never came back. Measured: one in 3 to 8 races.
- **Shop**: boosters and the bolt swap no longer cost cores. Cores buy cars, flames and Endless hearts. Boosters also come from the weekly crate, ranks and welcome back. While ads are off the same buttons are gifts (`gift`), 6 a day.
- Economy model, last boss of the first lap: no ads 72 days (65 before), 3 a day 63 (59), 8 a day 57 (54), 17 a day 56.

## Decisions
- Name Flipwreck: quick web search found no racing game with it. No trademark search was done.
- Modelled on the structure of a classic side-view combat racer. All names, art, sound, text, tracks and characters are original.
- Landscape game. When the phone is upright the page rotates itself 90 degrees, so it works with auto-rotate off. Computers are never rotated.
- Rival strength follows the place on the road (see 2.0.0), not the player's car, so every upgrade is felt. It only bends at the edges: never more than 85 to 115 Power above the car.
- No server: currencies have no real value, so ad rewards are given on the phone. A server is needed before any leaderboard with prizes, or anything worth money.
- Saves are plain JSON, validated field by field, with a backup copy and a Telegram cloud copy. Not encrypted: there is nothing of value to protect.
- Languages: en, ru, pt, es, id, hi, tr, uk, tl (Filipino). Machine-written; need a native speaker's look. Car, track, driver and boss names stay in English.
- Results show the 8 racers of that race, not a world ranking.

## 2.4.1: the same tunes, dressed as game music
The owner likes the tunes of 2.4.0 and wants them to sound made for a video game. The notes are unchanged; `rig.py` got the sound of a games console, built without harshness: `chip` (pulse lead that slides in, stands still, then wobbles), `ripple` (chords played one note at a time, 25 a second), `fmbass` and `fmbell` (two sines), `ztom` (falling electronic toms), `crisp` (held noise on snares). `songs.py`: ripples over the chords, `runs` that shoot up into every new part, sparks that answer the tune, less hall, chords louder. The real instruments stay as colour. Crates, overtaking and flips got a square wave too.

## 2.4.0: race music that pumps, and follows the race
The owner found the songs of 2.3.1 slow and sleepy: he wants a tune to hum, drive, and music that tells what is going on. Why they were sleepy: tunes that stopped and started, long soft strings, nothing between the beats, no short phrase that comes back.
- **Songs are recordings now** (`docs/music`, 112 kbit/s, with a second file `-hot`, the fight). Written as notes in `tools/music/songs.py`, played by real instrument samples (FluidR3, MIT) and synthesised drums, bass and leads, mixed by `rig.py`. `python3 make.py && python3 export.py <docs>` makes them again (needs fluidsynth, fluid-soundfont-gm, ffmpeg, numpy, scipy, mido).
- Form: 4 bars that build while the grid waits, 8 hook, 8 riff and answer, 8 hook in two voices, 8 lift, 4 break; the last 36 loop. Canyon E minor 125, ice B minor 126, city D minor 112.5 with swing, dunes D Hijaz 123, boss D minor 141 beats a minute. Tempos are 13500/j, so that a loop is a whole number of milliseconds and samples and closes exactly. `check.py` tests the notes against the chords, `hear.py` measures how far the tune stands out (also through a phone speaker), `ana.py` loudness and spectrum.
- **In the race** (`audio.js` `raceMusic drop mood lastStretch dip`, called from `runRace`): the hook lands on GO; fights, low life, a boss beside you and the last stretch turn the fight up; wrecked sounds as if under water; close to the end a heart beats in time; from 86% of the road the song steps up a half tone and runs 6% faster; explosions and the finish make it duck.
- **Sounds play along**: flips, spins, kills, overtaking, crates, countdown, GO, win and lose take their notes from the chord of the moment (`key`, `songs.js`) and wait a blink for the beat (`beat`).
- Songs are not part of the first download. They come with the loading screen, and are fetched ahead when a race is chosen or comes next (`warm`), then stay on the phone. Late: the menu song goes on and the race song joins at the right place.
- `music.js` (the songs of 2.3.1) is gone; it is in the history.

## 2.3.3: sound from the first moment
Reported by the owner: no sound after opening until the switches in the settings were used. Cause: the sound was only made by a tap on a button, and never woken when the phone handed it out asleep (iPhone rules); taps inside a race do not count for waking. The test browser allowed sound without a tap, which hid it.
- `audio.js`: `listen()` makes the sound as soon as the game is open (it plays at once where the phone allows it) and every finished tap anywhere wakes it. `quiet` (ad, background, second window) keeps it asleep. A sound that says it runs but stands still is replaced (`look`, `again`).
- Browser robots now run with the rules of a phone, with raw touches.

## 2.3.2: the audit for tricks and leftovers
The owner found two bugs (a borrowed car opened roads, race music in the menu) and asked for an audit of everything of that kind.
- **Test drive** is a race of its own (`trialEv`, `ev.trial`): rivals match the tried car, it pays bolts only. No stars, roadblock, record, rank, league, jobs, form or x2 race. Quitting it leads back to the garage.
- **Leaving a race**: `show()` is the only place that decides about the menu song; any screen that is not the race or its loading picture gets it, and leaving the loading picture calls the race off. `goTo()` brings every screen back to the one it was opened from; the results stay open behind shop, garage, driver and boss list.
- **Endless Road** is measured by the strongest set that is owned (`newBase`), not by the car in front. A road that is cut off by closing the game: free once per run, then a heart (`S.endless.on / cut`, `store.cutOff`).
- **Podium streak** ends when a race that has begun is left; the pause sheet says so. A closed game is forgiven every other time (`S.live / spared`).
- **Clock** (`clock.js`): the time comes from the host (Date header of offline.json) and the difference to the phone is kept. Days, league, ad waits and Pip's box use `now()`. The day only moves forward; without a net no day comes twice (`S.far`).
- **Boosters** are switched off, and not used up, where they do nothing (Same Wheels; missiles in Bare Knuckles).
- While an ad is fetched the screen below is covered and Back does nothing. A window that lost its turn stays silent. Same colour costs nothing; stripe paint is offered only with a stripe. A song that could not be made is tried again. Erasing or restoring a save forgets everything of the old session.
- Not closable without a server: turning the clock forward with the net off still brings the next day early, once.

## 2.3.1: new race songs, time to read
- The owner disliked the race songs of 2.2 and likes the menu song. Measured: 75 to 85% of the old ones was rumble under 250 Hz, buzzing raw waves played fast runs, the tune came after 13 s and the loop was 27 s.
- `music.js` (new, pure, tested in Node): five songs of 32 bars (58 to 74 s): coming in, hook, lift, break, hook again. The menu's bell and round bass, modelled plucked strings (Karplus-Strong: twang guitar, oud, harp, muted, low chug), bows, horns, hand-made drums, side to side echo, room, stereo. Canyon 112, ice 104, city 116, dunes 106, boss 132 beats a minute. Balance measured against the menu song. The menu song itself is unchanged (at most 1 step of 32767).
- The song of the race is made by a Worker (the same file started once more), about 1 s of work, so nothing waits for it; without Workers it is done in 11 ms steps while loading. The menu song goes on until the race begins.
- Loading screen: stays 4.5 to 7.5 s by the length of the tip, counted from its start; once all is loaded a tap goes on. Tips come in a shuffled round of 16.

## 2.3.0: the smart offer, ranks, awards, league
**Offer after a race** (`offers.js` picks, `choose / offerText / giveOffer` in `main.js` show and give). `rank(c)` scores everything that fits the moment, `pick` takes the best. Situations: Endless run over (heart), boss beaten (his cores again), roadblock lost (the booster that answers the reason: wrecked often = shield, out of ammo or nobody hit = missiles, too slow = N2O; from the third try all three), roadblock open but stronger, one star missing, podium streak broken, exact bolts missing for the next car, gun, wheels or upgrade, rank within reach, job almost done, x2 races used up (+50% for 3 races), a better car to try, and the pay again (x3 when small, x2, or a share when big). What a player takes comes a little more often (`taste`), nothing comes twice in a row, each kind has its own number a day (`DAY`), and somebody who passes 4 or 8 times in a row sees only what is really needed (`cold`). It is a card beside the Next button; nothing waits for it.
**Offer keys** (`config.js` `ads.offers`; every one starts from a tap): `after` the card above, `cores` `bolts` `item` shop and "not enough", `turbo` shop, `drive` test drive of a locked car in the garage, `pit` Pip's box x2, `crate2` second daily crate, `streak` puts one missed day right, `swap2` second job swap, `life` Endless heart instead of 15 cores, `twice` rank, league or welcome-back present x2. 16 a day in all while ads are on; while they are off each is a free gift once a day (`after` 3, `twice` 2).
**Growth** (`ranks.js`, pure; `driver.js` draws). Driver rank 1-100 by XP, twelve names, a prize for each rank, three flames that only ranks give. Twelve awards with five medals each; the second medal brings a title to wear. Podium streak: +4% place money per race, up to +20%; a roadblock that held does not break it. Weekly league, five divisions: the player and eleven of the game's own drivers, whose week is fixed by a seed. The screen says they are drivers of the game. First three up, last three down; a week without a race changes nothing. Pip's box fills in 8 hours with one race worth of bolts. No countdown pressure, no invented players, nothing bought is ever lost.
**Economy** (model with the game's own formulas, 8 races a day, last boss of the first lap): no ads 65 days (was 72), 3 ads a day 59 (was 67), many ads 54 (was 61).
**Publishing**: Claude can push to GitHub itself (the owner connected it); `publish.ps1` then steps up to that commit and never puts an older version over a newer one.
**Saves** stay version 6; old saves get the rank their races are worth and find earned medals waiting.

## 2.2.0: painted art and real songs
- The owner had 82 pictures made with ChatGPT from the order "Flipwreck: art order for ChatGPT" (original designs, no brands, no text in them). The full-size PNG files (`flipwreck_art.zip`, 115 MB, and `flipwreck_art_native_sources.zip`, 147 MB) are kept by the owner, not in this repository.
- `tools/art/intake.py <unpacked folder>` makes the game's files from them: crew background behind the faces, a square head for small places (`face-*`), hills joined to their mirror image with haze, ground fading out below them, rock pictures made seamless and calmer (768 px, so the race view counts in steps of 1536), landmarks slightly hazed so the cars stay the brightest thing, icon, bot pictures, link picture (`cover.jpg`), story. Lettering on the billboard and the sign is added there.
- Still drawn by code (`bake.py`, `body.js`): cars, guns, wheels, parts, roads, small race objects. They must stay recolourable.
- New: a crate is really opened (`unbox` in `main.js`; the reward is saved before the lid moves), loading picture, Endless Road at night, trophy after a boss, inked clouds.
- `audio.js`: six songs (menu, four worlds, boss), written as letters in `SONG`, rendered once into 2-4 MB of memory with OfflineAudioContext while the race loads (about half a second), so music costs nothing while driving. Engine with growl, revs by car weight and a nitro roar; fuller explosions and landings.
- Download grew from 2.9 to 5.6 MB; one race still loads only its own world.

## 2.1.1: hosting on Cloudflare, GitHub Pages as the spare
- Why: on Cloudflare requests for plain files are free and unlimited. GitHub Pages has a soft limit of 100 GB a month and its terms do not allow running an online business on it, which matters once ads are on.
- How: `wrangler.jsonc` serves `docs` as static assets of the Worker project `flipwreck`. No server code, so the free plan's 100,000 requests a day (shared with the owner's other Workers) are not touched. `PUBLISH.cmd` updates GitHub only. Cloudflare is updated after that, through the Cloudflare connection in the Claude chat: the helper Worker `flipwreck-publish` (code in `tools/cloudflare-publish.js`, no public address, no keys, timer off when idle, KV namespace `flipwreck-publish`) fetches `docs` from the public repo and uploads it with a short-lived pass; then the project `flipwreck` is deployed with that. Can be made automatic once in the Cloudflare dashboard: Workers & Pages, flipwreck, Settings, Builds, Connect (needs a GitHub sign-in there; `wrangler.jsonc` is ready for it).
- `tools/door.js` (inline, first in the page): a player on the spare address moves to the main one with the saved game, if the main one really delivers a 50 KB file. Russian providers cut Cloudflare off after about 16 KB since June 2025: a player whose files do not arrive moves to the spare, and goes there at once for a week. Saves only ever replace older ones, and an erased save does not come back.
- `sw.tpl.js` rebuilds every answer before keeping it: Cloudflare redirects `index.html` to `./`, and a browser refuses a redirected answer for a page.
- `docs/_headers` is for Cloudflare only.

## 2.1.0: what the owner's chess app does well, rewritten for this game
Source: the owner's own code only. Nothing of its third-party engines, no IDs, no server, no artwork, no text. Its Worker and database are not used.
**Ads.** `mediation.js` deals views out in turns of two per network, over midnight too; a network with nothing to show rests 1, 4, 15, then 45 minutes; a falling price ends a turn early. `networks.js` watches whether an ad really appeared, copes with networks that never answer, and gives RichAds a page of its own (`adframe.html`), because it listens to every tap on the page it runs in. Owner's check: `t.me/FlipwreckGameBot?startapp=adcheck`. With ads on, the policy still forbids inline scripts and eval. The rule stays: an ad only starts from a tap on an offer.
**Saving.** `keep.js`: the Telegram copy is packed, cut into pieces of 4000 characters, two sets take turns, so a broken write never harms the last good copy. Retries, "erased here" reaches the copy later if Telegram is silent, 2.0 copies are read. Backup code in Settings. One window saves at a time. A full phone is told once and tried again.
**Start and faults.** `boot.js` fetches broken program files again once in ten minutes and lets a waiting new version take over before the game starts. `help.js`: problem report without personal data (`support` in `config.js`; a t.me link works there too).
**Telegram.** Android's buttons are hidden again after touches, their strip is remembered and kept free, sizes are asked for again after coming back, Telegram's own Settings button works.
**Endless Road** (`endless.js`, from the idea of The Climb): three hearts, top three goes on, twist on every second road, boss on every fifth, one extra heart per run for 15 cores. Rivals start 62 Power under the car the run began with and gain 7 a road. A crate on every fifth road, the big one only for new ground. It never touches stars, form or boosters. Opens after 3 races. Real-button robot: a normal driver got to road 25, a strong one was stopped at 4 and 15.
**Coming back.** Crate for five days with all jobs done, one job swap a day, a present after three days away, reopening within 20 minutes returns to the last screen.
**Next race** presses itself after 8 seconds: only after a race that was really driven, only when nothing else waits (upgrade, job, roadblock, boss, crate), any touch stops it, switch in Settings.
**Sharing** (`share.js`, `card.js`): a drawn picture with the player's own car. Telegram apps cannot hand over a picture without a server, so there it is link, story (`assets/story.jpg`) and copy.
**Garage**: seven nitro flames for cores, looks only. Tiles now also show when a wheel or gun would lower Power.
**Left out on purpose**: weekly board, photo messages with buttons, bot replies, server-confirmed rewards (each needs its own Worker and database), automatic ads, save encryption, light themes.
Language files for tr, uk and tl have one phrase per line.

## 2.0.0: the road, Power, optional ads, new economy, new menus
**Road** (`data.js`: `legsOf, starsFor, legPower, needOf, gateNeed`). A stage = one boss. It has 2 to 4 legs. Races give stars (easy up to 2, normal 3, hard 4), a full bar opens the gate at the end of the leg. Gates are roadblocks (finish 1st), the last one is the boss (finish ahead of the boss). 55 gates in a lap, about one a day.
**Power** (`powerOf` in `sim.js`): one number for a car, fitted to about 15,000 simulated races, so equal Power is an even race. `speedFor` turns the Power of a race into the speed the rivals' real cars need. Nothing in the driving reads it.
**Artificial hardness, and how it fades.** A roadblock stands 75 Power above its leg: a level player wins about 1 in 6 without boosters, about half with one, about two thirds with two. Every lost try takes 15 off for good. `form` (-80 to 70): winners meet stronger rivals for more prize money, a run of bad races makes rivals ease off, and after two bad races every finish is worth a star. Nobody can get stuck.
**Boosters** cost 12 cores, are kept in a bag (`S.stock`), last one race, and come back if a race is cut off (`S.out`). Measured value: Missiles and N2O about 50 Power, Shield about 25 (more for people who crash).
**Ads** only start from a tap on an offer: cores, bolts or a booster (shop, "not enough" sheet, booster sheet). No automatic ads, no ad on the results screen. Limits in `config.js` `ads.offers`: 3 a day each, 8 a day in all, waits of 2, 4, 6, 10, 15, 25, 40 minutes. While ads are off the same buttons give one free gift a day each. If no ad can be found, one gift a day is given anyway.
**Economy**, checked with whole simulated careers at 8 races a day (physics, not a formula): last boss after about 75 days without ads, 60 to 73 with 3 ads a day, 62 at the daily maximum (before `form` was added); a weak driver is slower and never went more than 1 to 3 days without passing a gate. At 5 races a day about 100 days. First 5 races of a day pay double. Gifts and prizes grow with the stage (`stagePay`).
**Menus**: home hub, race select with the gate as first card, shop screen, daily sheet, road sheet, results with Next race (`autoRace`: another place, difficulty by recent results). Same top line everywhere: back left, money right, main button bottom right.
**Flips**: a flip is now counted by the car's turn relative to the road under it. Before, touching the ground with one wheel or landing on a slope could reset the count (28% of landed turns were lost). Test: every landed turn counts.
**Upgrade steps** are finer and the cars further apart; every step, wheel and gun adds Power. Wrecking a rival gives nitro. Speeds of the mid-ladder car still match the measured numbers (`tests/feel.mjs`).
**Updates**: every script and style address carries its hash (import map in `index.html`, made by the build), so a browser can never mix two versions.
**Saves** are version 6. Wins of the old ladder become a place on the road.

## 1.9.0: switchbacks, shock wave, silver armour, hollow logs
- From the clips (Thunder God boss and heist, Berserker; Valkyrie was a repeat).
- `hairpin` in `track.js`: the road curls into a ceiling, the car drops backwards onto a shelf, a bent wall turns it round, a kicker throws it over the curl. All physics, no script. The shape was swept with whole races; the ceiling must end about 6 degrees before flat. Test: every car, stock and tuned, gets through.
- `log`: hollow trunk or pipe over the road, drawn in two halves (`trunk` in `render.js`), boards at the exit.
- Three tracks: Boomerang Pass, Rebound Row, Echo Canyon (append-only list, 19 in all). The 16 older roads are unchanged.
- Boss trick `pulse` (Static): the coil charges for .9 s and costs engine power, then a wave runs out 620 units, stalls and shoves, fading with distance.
- The shield is shown as bare steel plate instead of a bubble; the plates fly off when the extra life is gone.

## 1.8.0: steel roads, four tracks, same-gun and one-model races
- From the clips: steel half-ramps on gas tanks (`farm`) and steel tents (`tent`) in `track.js`, drawn by `tank` and `girder` in `render.js`. The 12 older roads are unchanged; a test holds their fingerprints.
- Four tracks: Tanker Bluff, Frozen Pipeline, Refinery 9, Oil Mirage. The track list is append-only, because saved records use the position in it.
- New races: `acid`, `mortar` (everyone has the same gun at the same level) and `twins` (everyone drives one model).
- Guns sit on the roof of tall cars (`MOUNT` in `body.js`).
- Convoy: a quick courier leads, and trucks carry different loot.
- A boss that keeps beating the player wears down physically (engine force, grip, nitro, top speed) for up to 12 tries. First-lap bosses use only the first 12 tracks (`bossTrack`).
- Cloud save: records are packed so the whole save stays under Telegram's 4096 characters.
- "Again" in a one-model race keeps the same car. The shaft under a loop has rock edges.

## 1.7.0: boss list and convoy heist
- Boss list (owner's request): one strip with all 15 bosses. Swipe, arrows, wheel or tap; the details follow the swipe. Shows crew, quote, car, gun, trick, worlds, prize, times beaten. Opened from the title screen, the race list, the boss talk and the menu ladder. `wanted()` in main.js.
- Convoy Heist, from the owner's clip: seven armoured trucks in three sizes (`RIGS` in data.js), same physics as every car. A wrecked truck pays its price tag once (`lootOf`), then drives on empty and the target ring prefers the others. Places pay nothing. Balanced to about one first prize, more for a full robbery.
- Two more same-gun races: Long Shot (Long Lance) and Blackout (Arc Coil).
- Fixed: Full Burn times went into the normal track record and into dare links. Full Burn and Heist now keep their own records (`recKey`, keys like `coral_gorge.burn`). Times set before 1.7 cannot be told apart and stay. Their results have no share button.
- Fixed: a player who owned everything could pass Telegram's 4096-character limit and the cloud copy stopped silently. `forCloud()` packs such saves.
- Bosses race in crew colours with a crown on the door, the same car the list shows.
- Clips studied: All Nitro (Wraith), Highspeed Heist (Butcher), bosses Midnight, Psychohauler, Wraith. The Butcher boss clip was the same file as before.
- Physics, roads and old saves are unchanged.

## 1.6.0: audit finished
- Fixed: the far hills were placed by distance x zoom, so every camera zoom slid them sideways: wrong way in 14-20% of frames, up to 12 px in one frame. They now follow the distance really travelled (`roll` in render.js): 1-2% of frames (mostly a car really rolling back) and at most 1.4 px.
- Fixed: one stale file on the host (GitHub may serve an old copy for some minutes after a publish) stopped an update from installing on that visit. The installer now asks a second time past the caches and still refuses a wrong file (test in game.test.mjs). The game also asks for updates itself, at start and after 30 minutes in the background.
- Seen in the older clips and added in our own design: airships over city and ice, balloons over canyon and dunes, one creature per stretch of cave wall whose eyes follow the car. Windmill blades turn. The city lamp picture is no longer cut off. Scenery only: physics, roads and records are unchanged.
- Tested: updates 1.4 and 1.5 to 1.6 with a normal and a stale host, first load on a slow line (about 11 s at 400 kbit/s, 500 KB), saves from 1.0 and damaged saves through the real screens.

## 1.5.0: full audit
Method: all game code read (body.js and ink.js, which only draw car art, were read during 1.6.0); every screen measured in 6 languages x 7 sizes; random-tap robots; storage, picture, interruption, midnight and memory tests; whole careers simulated from first race to second lap; selected frames compared with the reference recordings, plus the measurements taken from them earlier.
- Fixed: boss 12 could stun-lock the player (coil gun). After a stall the ignition is safe for 3 s. Rewards are saved at the finish line, not 3.4 s later. Double taps no longer stack or close windows. The daily crate and shop renew when midnight passes with the game open. Clipped labels in all languages. Cars could drop off the end of the road after the finish.
- Balance: every lost duel wears the boss's car (up to 12 times). Fame: +5% prize money per beaten boss. Simulated careers: ladder done in about 130-190 races, every car bought during the second lap.
- Feel: world clouds, birds and wind streaks show real speed in flight; one-piece flame trails; lamps and headlights in caves; slim scenery passes in front of the camera; the body rattles with engine and road; heavy cars stop spinning sooner after release.
- Sound: distance, landing force, wind, a rising tick for every full turn in the air.
- Pause: restart, sound switches, soft restart. "Again" after a lost boss race. Hints teach that flips refill nitro and that roofs are fatal.
- Drawing: same smoke on 60 and 120 Hz, no drawing while paused, resolution can recover; slowest frames about a quarter cheaper than 1.4.

## 1.4.0: nitro carries forward and up
- Owner's request: a boosted climb must also move the car forward. Nitro is now a jet as well: off the road it pushes along the nose (`jet()` in `car.js`), stronger on light cars, always weaker than gravity. Boosted needle hill, nose held at the launch angle: about 2,900 units forward at the top instead of 730 (Jackal, engine 2, nitro 2).
- Needle hills went from 81 to about 62 degrees, walls and mesas are a little less steep. This departs from the reference on purpose: there, tracking the race marker showed the car creeping forward at about a tenth of normal speed on its steepest climbs.
- New road piece `teeth`: two or three needles with bowls between them. Split roads can hide crates right below the lip for drivers who brake.
- All-nitro races: the bottle refills only on the road, so flights stay under about 8 seconds.
- Beating a whole crew stamps it off and introduces the next one. Five more loading tips; the old "nitro only works on the road" tip is gone.
- Saves from 1.0-1.3 open; track times and dare links restart because the roads changed.

## 1.3.0: longer play, new routes, smarter bosses
- Fixed: from the second race in one visit, "Garage" and "Again" on the results screen did nothing (a leftover mark was copied to the next screen). The phone checks now play four races in one visit. Fixed: a boss could speak on top of an open "buy" question.
- Boss crews bring three tricks, one per leader: rolling barrels that explode, slag that burns and takes the grip away, and the tow chain. Bosses fire in runs of six, then pause.
- New road pieces: needle hills (4-8 s of air), stepped climbs, domed towers, and water, slag, melt or sand pouring from crags (its weight presses the car down; water puts fires out, slag starts them). The big pieces are now guaranteed a place on their road.
- Surfaces differ in grip: rock, snow, wet city stone, soft sand.
- Raiders carry welded plate, guns carry less energy and ammo runs out: 1-8 wrecks per race instead of up to 29. A missile still wrecks in one hit.
- Camera shows more road below while falling and more sky while rising. Seven flip names. Long boost trails.
- Easy races are gentler for beginners; after nine bosses the race list no longer offers the easiest tier.
- Tests: whole races moved to one file per landscape so they run side by side.
- Saves from 1.0-1.2 open; track times and dare links restart because the roads changed.

## 1.2.0: upgrades are physics
- `partsOf()` in `data.js` is the only place where a garage choice becomes physics: mass, engine pull, red line, tyre grip, hull energy, air resistance, downforce, nitro flow and bottle size. `car.js` only knows forces. Speeds, climbing, wheelspin, boost fade and damage all follow from motion.
- Damage is energy. Crashes use mass x speed squared; shells use their own mass and speed relative to the target; blasts are pressure waves that also throw cars and shatter timber.
- Rivals use the same garage cars and steps. Drivers differ in skill, aim, when they lift off and when they spend nitro. There is no hidden speed bonus.
- Seen in the reference clips and added: rings and wall pockets ridden on speed alone, tunnels with a road on the roof, rock-face plunges, timber spans that collapse from post to post, solid shelf ends, a belt-fed gun, per-gun ammo, gun upgrades that belong to the gun, factory-filled bars with one price per step, guns that fire in the garage, a same-gun race, and the crew leaders' tow chain (a spring that snaps above a set force).
- Clip measurements (one length = 130): starter 1450-1760, wedge exotic 1440-1620, heavy rig 980-1160 uphill and 2145 on nitro, six-wheeler 1350 up and 1550 down. Reference races took 89-148 s.
- Saves from 1.0 and 1.1 open. Gun steps move to the equipped gun, steps a car no longer has are refunded, track times and dare links restart.

## 1.1.0: driving rebuilt from measurements
- Four gameplay recordings were tracked frame by frame. Units: one car length = 130. Targets live in `tests/feel.mjs`: gravity 590, cruise 1400-1660, nitro 2600, one turn .8-1 s, boost fades 1050 per second, car sits at 19% of the screen at speed and takes 8.8% of its width.
- Tracks are 100-130k units (75-110 s), with long hills, timber roads, rock shelves, mesas, peaks, gaps and bridges that fall behind you.
- Crates roll for 1.9 s before paying out. Shield = 400% life. Missiles = first 9 shots. Nitro burns from the countdown.
- Garage: paint, stripes, decals, parts per car. Upgrade steps differ per car. Cars from Drayman up also cost cores.
- Friend codes work without a server: the friend is paid through a thank-you link. They can be cheated; bolts are worth nothing outside the game.
- Fixed: rivals crossing the line after you got your time and could be ranked above you.
- Track records and dare links from 1.0 are dropped (the tracks changed). Everything else in old saves is kept.

## Public IDs to fill in (docs/js/config.js)
AdsGram block IDs, Monetag zone, RichAds pubId and appId. Use new blocks made for Flipwreck, never those of another app.

## Untested
Real phones, real Telegram, live ads. The three networks were only tested against stand-ins. Turkish, Ukrainian and Filipino need a native speaker's look.

## Next
Phone test, then ads. Ideas: weekly board and photo messages (own Cloudflare Worker), more tracks.
