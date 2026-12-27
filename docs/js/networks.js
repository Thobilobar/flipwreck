// The ad networks, each behind the same small face: play(name, place) -> { result: done | skip | none | fault, why, price }
// done: watched. skip: shown but closed early. none: nothing to show. fault: the network did not work. Nothing here loads until an ad is wanted.
import { CONFIG } from './config.js';
const A = CONFIG.ads, scripts = new Map(), pause = ms => new Promise(r => setTimeout(r, ms));
function load(src, ready, attrs = {}) {
  if (ready()) return Promise.resolve();
  if (!scripts.has(src)) { const p = new Promise((ok, no) => { const s = document.createElement('script'), end = good => { clearTimeout(i); s.onload = s.onerror = null; if (good) ok(); else { s.remove(); no(new Error('script')); } }, i = setTimeout(() => end(false), 7000); s.src = src; s.async = true; for (const k in attrs) s.setAttribute(k, attrs[k]); s.onload = () => end(ready()); s.onerror = () => end(false); document.head.append(s); }); p.catch(() => scripts.delete(src)); scripts.set(src, p); }
  return scripts.get(src);
}
// Networks do not all say when an ad appears, so the middle of the screen is watched: once something that is not the game covers it, an ad is up.
const onTop = () => { const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return !!e && e !== document.body && e !== document.documentElement && !e.closest('#stage,.rot,.note,.elsewhere'); };
// Follows one ad to its end: { ok, value } or { ok: false, error }, and seen: whether anything really appeared.
function follow(promise, wait = 9000, covered = onTop, shown) {
  return new Promise(end => {
    let seen = false, gone = 0; const from = Date.now(), stop = r => { clearInterval(i); end({ ...r, seen }); };
    const i = setInterval(() => { if (covered()) { if (!seen) shown?.(); seen = true; gone = 0; } else if (seen) { gone = gone || Date.now(); if (Date.now() - gone > 4000) stop({ ok: true }); } if (!seen && Date.now() - from > wait) stop({ ok: false, error: new Error('late') }); if (Date.now() - from > 24e4) stop({ ok: seen }); }, 250);
    Promise.resolve(promise).then(value => stop({ ok: true, value }), error => stop({ ok: false, error }));
  });
}
// RichAds listens to every tap on the page it runs in, for as long as that page lives, and answers with more ads. In a game that is all taps that
// would be a disaster, so it gets a page of its own on top: see-through and untouchable until an ad is up, and thrown away right after.
async function layer() {
  const f = document.createElement('iframe'); f.title = 'Ad'; f.className = 'adlayer'; f.tabIndex = -1; f.allow = 'autoplay; fullscreen'; f.src = 'adframe.html';
  try {
    await new Promise((ok, no) => { const i = setTimeout(() => no(new Error('layer')), 5000); f.onload = () => { clearTimeout(i); ok(); }; f.onerror = no; document.body.append(f); }); const w = f.contentWindow, d = w.document; w.Telegram = window.Telegram; w.addEventListener('securitypolicyviolation', refuse);
    await new Promise((ok, no) => { const e = d.createElement('script'), i = setTimeout(() => no(new Error('script')), 7000); e.src = 'https://richinfo.co/richpartners/telegram/js/tg-ob.js'; e.onload = () => { clearTimeout(i); ok(); }; e.onerror = () => { clearTimeout(i); no(new Error('script')); }; d.head.append(e); });
    if (typeof w.TelegramAdsController !== 'function') throw new Error('script'); return { f, w, up: () => { if (!f.isConnected) return false; const e = d.elementFromPoint(w.innerWidth / 2, w.innerHeight / 2); return !!e && e !== d.body && e !== d.documentElement; } };
  } catch (e) { f.remove(); throw e; }
}
const show = () => window['show_' + A.monetag.zone];
const NET = {
  adsgram: { has: () => !!A.adsgram.reward, load: () => load('https://sad.adsgram.ai/js/sad.min.js', () => !!window.Adsgram?.init),
    async play(place, o) { const c = window.Adsgram.init({ blockId: String(A.adsgram.reward), ...(o.debug ? { debug: true } : {}) }), r = await follow(c.show()), v = r.ok ? r.value : r.error; if (!r.seen && !r.ok && r.error?.message === 'late') { try { c.destroy?.(); } catch { } return { result: 'fault', why: 'no answer' }; } if (r.ok && v?.error !== true && v?.done !== false) return { result: 'done' }; return { result: v?.error === true || !r.seen && v?.done !== false ? 'none' : 'skip', why: v?.description }; } },
  monetag: { has: () => /^\d+$/.test(A.monetag.zone), load: () => load('https://libtl.com/sdk.js', () => typeof show() === 'function', { 'data-zone': A.monetag.zone, 'data-sdk': 'show_' + A.monetag.zone }),
    async play(place) { const r = await follow(show()({ type: 'end', requestVar: place, timeout: 7, ymid: 'fw' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7) }), 12000), v = r.value; if (r.ok) return { result: 'done', price: v?.estimated_price == null ? undefined : +v.estimated_price }; return { result: r.seen ? 'skip' : 'none', why: r.error?.message || String(r.error || '') }; } },
  richads: { has: () => !!(A.richads.pubId && A.richads.appId), load: async () => { },
    async play(place, o) { const l = await layer(); let r; try { const c = new l.w.TelegramAdsController(); l.w.TelegramAdsController = c; await Promise.race([c.initialize({ pubId: String(A.richads.pubId), appId: String(A.richads.appId), ...(o.debug ? { debug: true } : {}) }), pause(6000).then(() => { throw new Error('start'); })]);
      for (const k of ['triggerInterstitialVideo', 'triggerInterstitialBanner']) { if (typeof c[k] !== 'function') continue; r = await follow(c[k](), 7000, l.up, () => l.f.classList.add('up')); if (r.ok || r.seen || r.error?.message === 'late') break; } for (let i = 0; r?.seen && l.up() && i < 240; i++) await pause(250); /* still on screen after its answer: let it finish */ } finally { l.f.remove(); }
      return r?.ok ? { result: 'done' } : { result: r?.seen ? 'skip' : r?.error?.message === 'late' ? 'fault' : 'none', why: String(r?.error?.message || r?.error || '') }; } },
};
export const has = n => !!NET[n]?.has();
export const ready = n => NET[n].load();
export async function play(n, place, o = {}) { try { await NET[n].load(); return await NET[n].play(place, o); } catch (e) { return { result: 'fault', why: String(e?.message || e) }; } }
// addresses the security rules refused, for the ad check and for problem reports
export const refused = new Set(); function refuse(e) { try { refused.add(`${e.effectiveDirective} ${/^https?:/.test(e.blockedURI) ? new URL(e.blockedURI).host : e.blockedURI}`); } catch { } }
globalThis.addEventListener?.('securitypolicyviolation', refuse);
