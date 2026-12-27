// The ONLY file that knows ad networks. One adapter each: load() then show(kind) -> completed | skipped | no_fill | error
import { CONFIG } from './config.js';
import { S, save, today } from './store.js';
const A = CONFIG.ads, local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), fake = local && new URLSearchParams(location.search).has('fakeads');
const script = (src, attr = {}) => new Promise((ok, no) => { const s = document.createElement('script'); const t = setTimeout(() => no(new Error('timeout')), 8000); s.src = src; s.async = true; for (const k in attr) s.setAttribute(k, attr[k]); s.onload = () => { clearTimeout(t); ok(); }; s.onerror = () => { clearTimeout(t); no(new Error('blocked')); }; document.head.appendChild(s); });
const within = (p, ms) => { let i; return Promise.race([p, new Promise(r => { i = setTimeout(() => r('late'), ms); })]).finally(() => clearTimeout(i)); };
const NET = {
  adsgram: { on: () => !!A.adsgram.reward, load: () => window.Adsgram || script('https://sad.adsgram.ai/js/sad.min.js'),
    async show() { try { await window.Adsgram.init({ blockId: String(A.adsgram.reward) }).show(); return 'completed'; } catch (e) { return e && e.done === false && !e.error ? 'skipped' : /no.?(fill|ads|banner)/i.test(e?.description || '') ? 'no_fill' : 'error'; } } },
  monetag: { on: () => !!A.monetag.zone, load: () => window['show_' + A.monetag.zone] || script('https://libtl.com/sdk.js', { 'data-zone': A.monetag.zone, 'data-sdk': 'show_' + A.monetag.zone }),
    async show(kind, place) { const f = window['show_' + A.monetag.zone], t0 = Date.now(); try { const r = await f({ requestVar: place, ymid: 'fw' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), catchIfNoFeed: true }); return r?.reward_event_type === 'valued' || Date.now() - t0 > 14000 ? 'completed' : 'skipped'; } catch { return Date.now() - t0 > 5000 ? 'skipped' : 'no_fill'; } } },
  richads: { on: () => !!(A.richads.pubId && A.richads.appId), async load() { if (!window.TelegramAdsController) await script('https://richinfo.co/richpartners/telegram/js/tg-ob.js'); if (!NET.richads.c) { NET.richads.c = new window.TelegramAdsController(); NET.richads.c.initialize({ pubId: String(A.richads.pubId), appId: String(A.richads.appId) }); } },
    async show() { const t0 = Date.now(); try { await NET.richads.c.triggerInterstitialVideo(); return 'completed'; } catch { return Date.now() - t0 > 5000 ? 'skipped' : 'no_fill'; } } },
};
const bad = {}; let busy = false, muted = () => { };
const O = A.offers, day = () => { if (S.ad.day !== today()) Object.assign(S.ad, { day: today(), n: 0, grace: 0 }); };
const nets = k => { const l = A.order.filter(n => NET[n] && NET[n].on(k) && !(bad[n] > Date.now())); if (S.ad.n >= 3 && l.length > 1) { const r = S.ad.n % l.length; return [...l.slice(r), ...l.slice(0, r)]; } return l; };
async function play(kind, place) {
  if (fake) return pretend(kind);
  for (const n of nets(kind)) { try { await NET[n].load(); } catch { bad[n] = Date.now() + 10 * 6e4; continue; } const r = await within(NET[n].show(kind, place), 120000); if (r === 'completed' || r === 'skipped') return r; if (r === 'late') return 'skipped'; bad[n] = Date.now() + (r === 'error' ? 5 : 2) * 6e4; } return 'no_fill';
}
// The whole ad policy lives here. An ad can only start from claim(), and claim() is only called by a tap on an offer. Nothing plays by itself.
export const ads = {
  onMute: f => { muted = f; },
  live: () => fake || A.enabled && A.order.some(n => NET[n].on('reward')),
  // how many of this offer are left today, and how many seconds until the next one
  offer(k) { day(); const live = ads.live(), used = S.free[k] || 0, left = live ? Math.max(0, Math.min(O.each - used, O.total - S.ad.n)) : Math.max(0, O.free - used), gap = Date.now() - S.ad.last, wait = live && left && gap >= 0 ? Math.max(0, Math.ceil(O.wait[Math.min(S.ad.n, O.wait.length - 1)] * 60 - gap / 1000)) : 0; return { live, left, wait, can: left > 0 && !wait && !busy }; },
  // -> 'reward' (give it), 'grace' (no ad could be found: once a day the gift comes anyway), 'skipped', 'none'
  async claim(k) {
    const o = ads.offer(k); if (!o.can) return 'none'; if (!o.live) { S.free[k] = (S.free[k] || 0) + 1; save(); return 'reward'; }
    busy = true; muted(true); let r; try { r = navigator.onLine === false && !fake ? 'no_fill' : await play('reward', k); } finally { busy = false; muted(false); } day();
    if (r === 'completed' || r === 'no_fill' && S.ad.grace < 1) { if (r !== 'completed') S.ad.grace++; S.ad.n++; S.ad.last = Date.now(); S.free[k] = (S.free[k] || 0) + 1; save(); return r === 'completed' ? 'reward' : 'grace'; } return r === 'skipped' ? 'skipped' : 'none';
  },
};
function pretend(kind) { return new Promise(r => { const d = document.createElement('div'); d.className = 'fakead'; let n = 4; const draw = () => { d.innerHTML = `<b>PRETEND AD (${kind})</b><p>${n > 0 ? n : 'done'}</p><button>${n > 0 ? 'Close early' : 'Close'}</button>`; d.querySelector('button').onclick = () => { clearInterval(i); d.remove(); r(n > 0 ? 'skipped' : 'completed'); }; }; const i = setInterval(() => { n--; draw(); if (n <= 0) clearInterval(i); }, 1000); draw(); document.querySelector('#stage').append(d); }); }
