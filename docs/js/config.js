// Public settings only. Everything here can be read by anyone. NEVER put a bot token or a secret here.
export const CONFIG = {
  version: '2.1.1',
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
    // Ads only play when the player taps an offer. `total` a day over all offers, `each` a day per offer, `wait` = minutes before the next one.
    offers: { total: 8, each: 3, wait: [0, 2, 4, 6, 10, 15, 25, 40], free: 1 }, // free: gifts a day per offer while ads are switched off
  },
};
