// For the owner only: t.me/<bot>?startapp=adcheck tries every network and says in plain words what happened. It gives no reward and counts nothing. English only.
import { CONFIG } from './config.js';
import { sheet, on, esc } from './ui.js';
import { tg } from './tg.js';
import { ads } from './ads.js';
import * as net from './networks.js';
export function adcheck() {
  const N = { adsgram: 'AdsGram', monetag: 'Monetag', richads: 'RichAds' }, out = {}, say = (k, v) => { out[k] = v; const e = h.el.querySelector(`[data-r="${k}"]`); if (e) e.textContent = v; }, row = (k, n, b) => `<div class="job"><span><b>${n}</b><small data-r="${k}">…</small></span>${b ? `<button class="btn gold" data-a="try" data-v="${k}">${b}</button>` : ''}</div>`;
  const h = sheet(`<p class="sm">Only for the owner. AdsGram and RichAds show test ads. Monetag has none, so only its connection is tried. Nothing is paid or counted.</p>${row('adsgram', N.adsgram, 'Test ad')}${row('monetag', N.monetag, 'Test')}${row('richads', N.richads, 'Test ad')}${row('today', 'On this phone today')}${row('refused', 'Blocked by the game')}<div class="btns end"><button class="btn hot" data-a="copy">Copy the results</button></div>`, { title: 'Ad check', cls: 'wide' });
  const blocked = () => say('refused', [...net.refused].join(', ') || 'nothing');
  for (const k in N) say(k, net.has(k) ? 'Not tried yet' : 'No number set in config.js'); { const r = ads.report(); say('today', `${r.views}. Rewards: ${r.total} of ${CONFIG.ads.offers.total} (${r.places}). Next: ${r.next}. Ads are ${CONFIG.ads.enabled ? 'on' : 'off'}.`); } blocked();
  on(h.el, {
    try: async (k, b) => { b.disabled = true; say(k, 'Working…'); const at = Date.now(), s = () => ((Date.now() - at) / 1000).toFixed(1) + ' s';
      try { if (!net.has(k)) say(k, 'No number set in config.js'); else if (k === 'monetag') { await net.ready(k); say(k, `Script loaded in ${s()}. Asking for an ad…`); await window['show_' + CONFIG.ads.monetag.zone]({ type: 'preload', requestVar: 'check', timeout: 10 }); say(k, `An ad is available (${s()})`); } else { const r = await net.play(k, 'check', { debug: true }); say(k, ({ done: 'Works: test ad shown', skip: 'Works: test ad shown, closed early', none: 'Connected, but no ad', fault: 'Problem' })[r.result] + (r.why ? `. It said: ${r.why}` : '') + ` (${s()})`); } } catch (e) { say(k, `No: ${e?.message || e} (${s()})`); } blocked(); b.disabled = false; },
    copy: (_, b) => tg.copy(`Flipwreck ${CONFIG.version} ad check\n` + Object.entries(out).map(([k, v]) => `${k}: ${v}`).join('\n')).then(y => { b.textContent = y ? 'Copied' : 'Copying is blocked here'; }),
  });
}
