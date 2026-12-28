// Public settings only. Everything here can be read by anyone. NEVER put a bot token or a secret here.
export const CONFIG = {
  version: '2.4.0',
  bot: 'FlipwreckGameBot', // bot username without @, used in share links
  home: 'https://flipwreck.thobilobar.workers.dev/', // the main address (Cloudflare)
  spare: 'https://thobilobar.github.io/flipwreck/', // the spare one (GitHub Pages), see tools/door.js
  support: 'https://github.com/Thobilobar/flipwreck/issues/new', // where "Report a problem" goes
  ads: {
    enabled: false,   // the one switch. Turn on after the game is published and your ad blocks are approved.
    adsgram: { reward: '' },                    // the number of your REWARD block, e.g. '1234'
    monetag: { zone: '' },                      // the main zone number
    richads: { pubId: '', appId: '' },
    order: ['adsgram', 'monetag', 'richads'], turn: 2, // starting order; after that `turn` views from one network, then the next (mediation.js)
    // Ads only play when the player taps an offer. `total` a day over all offers, `each` a day per offer, `wait` = minutes before the next one. The keys are explained in PROJECT_STATE.md.
    offers: {
      total: 16, each: 3, wait: [0, 0, 1, 1, 2, 2, 3, 3, 4, 5, 6, 8, 10, 12, 15, 20],
      lim: { after: 7, twice: 4, pit: 2, turbo: 2, drive: 2, life: 1, crate2: 1, streak: 1, swap2: 1 }, // places with their own number a day
      free: 1, gift: { after: 3, twice: 2 }, // gifts a day per offer while ads are switched off
    },
  },
};
