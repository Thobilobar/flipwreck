// Public settings only. Everything here can be read by anyone. NEVER put a bot token or a secret here.
export const CONFIG = {
  version: '2.5.0',
  bot: 'FlipwreckGameBot', // bot username without @, used in share links
  home: 'https://flipwreck.thobilobar.workers.dev/', // the main address (Cloudflare)
  spare: 'https://thobilobar.github.io/flipwreck/', // the spare one (GitHub Pages), see tools/door.js
  support: 'https://github.com/Thobilobar/flipwreck/issues/new', // where "Report a problem" goes
  ads: {
    enabled: false,   // the one switch. Turn on after the game is published and your ad blocks are approved.
    adsgram: { reward: '' },                    // the number of your REWARD block, e.g. '1234'
    monetag: { zone: '' },                      // the main zone number
    richads: { pubId: '', appId: '' },
    // Which network: `rounds` = views from one network before the next one takes over, wherever in the game the taps were. First two from each, then three from each, then four. After that a network is done for the day.
    order: ['adsgram', 'monetag', 'richads'], rounds: [2, 3, 4],
    // Ads only play when the player taps an offer. Every place has a day's number of its own, so the shop cannot use up what the races need, and nobody can empty one place.
    // max = views a day in this place, each = views a day per offer, wait = minutes since the last ad before the 1st, 2nd, 3rd ... of this place. `total` is the ceiling over all places. The keys are explained in PROJECT_STATE.md.
    offers: {
      total: 17,
      places: {
        shop: { max: 6, wait: [0, 1, 2, 4, 6, 10], each: { cores: 2, bolts: 2, item: 3, turbo: 1 } },
        race: { max: 5, wait: [0, 2, 4, 7, 10], each: { after: 5 } },
        home: { max: 4, wait: [0, 1, 2, 3], each: { twice: 2, pit: 1, crate2: 1, streak: 1, swap2: 1 } },
        road: { max: 2, wait: [0, 2], each: { drive: 1, life: 1 } },
      },
      gift: { cores: 1, bolts: 1, item: 3, turbo: 1, after: 3, twice: 2, pit: 1, crate2: 1, streak: 1, swap2: 1, drive: 1, life: 1 }, // while ads are switched off: gifts a day per offer
    },
  },
};
