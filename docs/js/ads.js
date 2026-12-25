// The ONLY file that knows ad networks. One adapter each: load() then show(kind) -> completed | skipped | no_fill | error
import { CONFIG } from './config.js';
import { S, save, today } from './store.js';
const A = CONFIG.ads, local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), fake = local && new URLSearchParams(location.search).has('fakeads');
const script = (src, attr = {}) => new Promise((ok, no) => { const s = document.createElement('script'); const t = setTimeout(() => no(new Error('timeout')), 8000); s.src = src; s.async = true; for (const k in attr) s.setAttribute(k, attr[k]); s.onload = () => { clearTimeout(t); ok(); }; s.onerror = () => { clearTimeout(t); no(new Error('blocked')); }; document.head.appendChild(s); });
const within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r('late'), ms))]);
const NET = {
  adsgram: { on: k => !!A.adsgram[k === 'reward' ? 'reward' : 'interstitial'], load: () => window.Adsgram || script('https://sad.adsgram.ai/js/sad.min.js'),
    async show(kind) { try { await window.Adsgram.init({ blockId: String(kind === 'reward' ? A.adsgram.reward : A.adsgram.interstitial) }).show(); return 'completed'; } catch (e) { return e && e.done === false && !e.error ? 'skipped' : /no.?(fill|ads|banner)/i.test(e?.description || '') ? 'no_fill' : 'error'; } } },
  monetag: { on: () => !!A.monetag.zone, load: () => window['show_' + A.monetag.zone] || script('https://libtl.com/sdk.js', { 'data-zone': A.monetag.zone, 'data-sdk': 'show_' + A.monetag.zone }),
    async show(kind, place) { const f = window['show_' + A.monetag.zone], t0 = Date.now(); try { const r = await f({ requestVar: place, ymid: 'fw' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), catchIfNoFeed: true }); return kind !== 'reward' || r?.reward_event_type === 'valued' || Date.now() - t0 > 14000 ? 'completed' : 'skipped'; } catch { return Date.now() - t0 > 5000 ? 'skipped' : 'no_fill'; } } },
  richads: { on: () => !!(A.richads.pubId && A.richads.appId), async load() { if (!window.TelegramAdsController) await script('https://richinfo.co/richpartners/telegram/js/tg-ob.js'); if (!NET.richads.c) { NET.richads.c = new window.TelegramAdsController(); NET.richads.c.initialize({ pubId: String(A.richads.pubId), appId: String(A.richads.appId) }); } },
    async show(kind) { const t0 = Date.now(); try { await (kind === 'reward' ? NET.richads.c.triggerInterstitialVideo() : NET.richads.c.triggerInterstitialBanner()); return 'completed'; } catch { return Date.now() - t0 > 5000 ? 'skipped' : 'no_fill'; } } },
};
const bad = {}; let busy = false, muted = () => { };
const day = () => { if (S.ad.day !== today()) Object.assign(S.ad, { day: today(), n: 0, grace: 0, breaks: 0 }); };
const nets = k => { const l = A.order.filter(n => NET[n] && NET[n].on(k) && !(bad[n] > Date.now())); if (S.ad.n >= 3 && l.length > 1) { const r = S.ad.n % l.length; return [...l.slice(r), ...l.slice(0, r)]; } return l; };
async function play(kind, place) {
  if (fake) return pretend(kind);
  for (const n of nets(kind)) { try { await NET[n].load(); } catch { bad[n] = Date.now() + 10 * 6e4; continue; } const r = await within(NET[n].show(kind, place), 120000); if (r === 'completed' || r === 'skipped') return r; if (r === 'late') return 'skipped'; bad[n] = Date.now() + (r === 'error' ? 5 : 2) * 6e4; } return 'no_fill';
}
export const ads = {
  onMute: f => { muted = f; },
  // true when a rewarded offer may be shown at all
  ready() { if (!(A.enabled || fake)) return false; day(); return S.ad.n < A.dailyRewarded && (fake || A.order.some(n => NET[n].on('reward'))); },
  // -> 'reward' (give it), 'grace' (no ad today, give it anyway), 'skipped', 'none'
  async reward(place) { if (busy || !ads.ready()) return 'none'; busy = true; muted(true); let r; try { r = navigator.onLine === false && !fake ? 'no_fill' : await play('reward', place); } finally { busy = false; muted(false); } day(); if (r === 'completed') { S.ad.n++; S.ad.reward = Date.now(); save(); return 'reward'; } if (r === 'skipped') return 'skipped'; if (S.ad.grace < 3) { S.ad.grace++; save(); return 'grace'; } return 'none'; },
  // automatic break, only after a finished race and only when every condition holds
  async pause() { const b = A.breaks, now = Date.now(); if (!(A.enabled || fake) || busy) return; day(); S.ad.since++; if (S.ad.since < b.everyRaces || now - S.ad.last < b.gapMin * 6e4 || S.ad.breaks >= b.perDay || now - S.first < b.newPlayerHours * 36e5 || now - S.ad.reward < b.afterRewardMin * 6e4 || navigator.onLine === false) return save(); busy = true; muted(true); try { const r = await play('break', 'after_race'); if (r === 'completed' || r === 'skipped') { S.ad.since = 0; S.ad.last = Date.now(); S.ad.breaks++; } } finally { busy = false; muted(false); save(); } },
};
function pretend(kind) { return new Promise(r => { const d = document.createElement('div'); d.className = 'fakead'; let n = 4; const draw = () => { d.innerHTML = `<b>PRETEND AD (${kind})</b><p>${n > 0 ? n : 'done'}</p><button>${n > 0 ? 'Close early' : 'Close'}</button>`; d.querySelector('button').onclick = () => { clearInterval(i); d.remove(); r(n > 0 ? 'skipped' : 'completed'); }; }; const i = setInterval(() => { n--; draw(); if (n <= 0) clearInterval(i); }, 1000); draw(); document.querySelector('#stage').append(d); }); }
