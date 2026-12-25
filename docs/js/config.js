// Public settings only. Everything here can be read by anyone. NEVER put a bot token or a secret here.
export const CONFIG = {
  version: '1.0.0',
  bot: '',            // bot username without @, for example 'flipwreckbot'. Needed for share links.
  ads: {
    enabled: false,   // the one switch. Turn on after the game is published and your ad blocks are approved.
    adsgram: { reward: '', interstitial: '' }, // e.g. reward '1234', interstitial 'int-5678'
    monetag: { zone: '' },                      // the main zone number
    richads: { pubId: '', appId: '' },
    order: ['adsgram', 'monetag', 'richads'],
    dailyRewarded: 12,
    breaks: { everyRaces: 2, gapMin: 6, perDay: 5, newPlayerHours: 24, afterRewardMin: 60 },
  },
};
