// The ONLY file that talks to Telegram. The game must work when none of this exists.
import { CONFIG } from './config.js';
const hash = new URLSearchParams(location.hash.slice(1)); let raw = hash.get('tgWebAppData') || '';
let plat = hash.get('tgWebAppPlatform') || ''; try { if (raw) { sessionStorage.fw_tg = raw; sessionStorage.fw_pl = plat; } else { raw = sessionStorage.fw_tg || ''; plat = plat || sessionStorage.fw_pl || ''; } } catch { }
const init = new URLSearchParams(raw); let user = {}; try { user = JSON.parse(init.get('user') || '{}') || {}; } catch { }
const clean = s => String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 16);
let app = null; const subs = { insets: [], back: [], active: [], settings: [], ready: [] }; const STRIP = 'fw_strip'; let strip = 0; try { strip = Math.min(96, +localStorage.getItem(STRIP) || 0); } catch { }
const android = plat === 'android', SDK = +(navigator.userAgent.match(/Telegram-Android[^)]*SDK (\d+)/) || [])[1] || 0, post = (k, d) => tryDo(() => d ? window.Telegram.WebView.postEvent(k, false, d) : window.Telegram.WebView.postEvent(k));
// Android: a swipe from the edge brings the phone's own buttons back over a full-screen app, and they stay. Telegram hides them again whenever an
// app updates its main button, so "no main button" (which changes nothing else) is sent shortly after a touch. Below Android 12 it only disturbs.
let hidT = 0, hidAt = 0; const typing = () => /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '');
function hideKeys(wait = 350) { if (!android || SDK < 31 || !tryDo(() => app.isFullscreen)) return; clearTimeout(hidT); hidT = setTimeout(() => { if (typing() || document.hidden) return; hidAt = Date.now(); post('web_app_setup_main_button', { is_visible: false }); }, Math.max(wait, 1600 - (Date.now() - hidAt))); }
// After coming back the sizes are asked for again instead of trusting the old ones.
const measure = () => { for (const k of ['web_app_request_safe_area', 'web_app_request_content_safe_area', 'web_app_request_viewport']) post(k); tg.refresh(); }, again = () => { if (at('8.0') && !tryDo(() => app.isFullscreen)) tryDo(() => app.requestFullscreen()); hideKeys(500); measure(); setTimeout(measure, 900); };
const at = v => { try { return !!app && app.isVersionAtLeast(v); } catch { return false; } };
const tryDo = f => { try { return f(); } catch { return undefined; } };
export const tg = {
  inside: !!raw, platform: plat, name: clean(user.first_name) || '', lang: user.language_code || '', id: String(user.id || '').replace(/\D/g, ''),
  start: (init.get('start_param') || new URLSearchParams(location.search).get('startapp') || '').slice(0, 64),
  mobile: /^(android|ios)/.test(plat) || (!plat && matchMedia('(pointer:coarse)').matches),
  on: (k, f) => subs[k].push(f), at,
  connect() {
    if (!tg.inside) return; const s = document.createElement('script'); s.src = 'https://telegram.org/js/telegram-web-app.js'; s.async = true;
    s.onload = () => { app = window.Telegram && window.Telegram.WebApp; if (!app) return; tryDo(() => app.ready()); tryDo(() => app.expand());
      if (at('6.1')) { for (const f of ['setHeaderColor', 'setBackgroundColor', 'setBottomBarColor']) tryDo(() => app[f]('#120c20')); tryDo(() => app.BackButton.onClick(() => subs.back.forEach(f => f()))); if (tg._back) tryDo(() => app.BackButton.show()); }
      if (at('7.7')) tryDo(() => app.disableVerticalSwipes());
      if (at('7.0')) tryDo(() => { app.SettingsButton.show(); app.SettingsButton.onClick(() => subs.settings.forEach(f => f())); });
      if (at('8.0')) { tryDo(() => app.requestFullscreen()); for (const e of ['safeAreaChanged', 'contentSafeAreaChanged']) tryDo(() => app.onEvent(e, tg.refresh)); tryDo(() => app.onEvent('fullscreenChanged', () => { tg.refresh(); hideKeys(600); setTimeout(measure, 300); })); tryDo(() => app.onEvent('activated', again)); tryDo(() => app.onEvent('deactivated', () => subs.active.forEach(f => f(false)))); document.addEventListener('visibilitychange', () => { if (!document.hidden) again(); }); addEventListener('pointerup', () => hideKeys(), { passive: true, capture: true }); addEventListener('focusout', () => hideKeys(700)); }
      tryDo(() => app.onEvent('viewportChanged', tg.refresh)); tg.refresh(); subs.ready.forEach(f => f()); };
    document.head.appendChild(s);
  },
  refresh() { subs.insets.forEach(f => f()); },
  insets() { // in phone coordinates, pixels
    const z = { top: 0, bottom: 0, left: 0, right: 0 }, a = tryDo(() => app.safeAreaInset) || z, b = tryDo(() => app.contentSafeAreaInset) || z, r = {}; for (const k in z) r[k] = Math.max(0, +a[k] || 0) + Math.max(0, +b[k] || 0);
    // Android can bring its buttons back at any time in full screen, and Telegram sometimes reports that strip as zero: it is always kept free, at the largest height seen on this phone.
    if (android && tryDo(() => app.isFullscreen)) { const now = Math.min(96, r.bottom); if (now > strip) { strip = now; try { localStorage.setItem(STRIP, now); } catch { } } if (innerHeight > innerWidth) r.bottom = strip || 48; }
    return r; },
  back(show) { tg._back = show; if (at('6.1')) tryDo(() => show ? app.BackButton.show() : app.BackButton.hide()); },
  guard(on) { if (at('6.2')) tryDo(() => on ? app.enableClosingConfirmation() : app.disableClosingConfirmation()); if (at('8.0')) tryDo(() => on ? app.lockOrientation() : app.unlockOrientation()); },
  buzz(k) { if (at('6.1')) tryDo(() => ['light', 'medium', 'heavy'].includes(k) ? app.HapticFeedback.impactOccurred(k) : k === 'tick' ? app.HapticFeedback.selectionChanged() : app.HapticFeedback.notificationOccurred(k)); else if (navigator.vibrate) tryDo(() => navigator.vibrate(k === 'heavy' ? 30 : 10)); },
  link: p => CONFIG.bot ? `https://t.me/${CONFIG.bot}${p ? '?startapp=' + p : ''}` : location.href.split(/[?#]/)[0] + (p ? '?startapp=' + p : ''),
  share(url, text) { const u = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`; if (app) return tryDo(() => app.openTelegramLink(u)); if (navigator.share) return navigator.share({ url, text }).catch(() => { }); window.open(u, '_blank', 'noopener'); },
  open(url) { if (app && tryDo(() => (app.openLink(url), true))) return; window.open(url, '_blank', 'noopener'); },
  copy: s => navigator.clipboard?.writeText(s).then(() => true, () => false) ?? Promise.resolve(false),
  canStory: () => at('7.8') && /^(android|ios)$/.test(plat),
  story(text, url, link) { tryDo(() => app.shareToStory(url, { text: text.slice(0, 200), ...(user.is_premium === true ? { widget_link: { url: link, name: 'Flipwreck' } } : {}) })); }, // links in stories are for Premium only
  // Telegram's own storage as promises, or null when this Telegram has none
  storage: () => at('6.9') ? (m, ...a) => new Promise((ok, no) => { const i = setTimeout(() => no(new Error('timeout')), 9000); try { app.CloudStorage[m](...a, (e, v) => { clearTimeout(i); e ? no(new Error(String(e))) : ok(v); }); } catch (e) { clearTimeout(i); no(e); } }) : null,
  about: () => app ? `Telegram ${app.version} ${app.platform}` : tg.inside ? 'Telegram, not connected' : 'web',
  canHome() { return new Promise(res => { if (!at('8.0')) return res(false); const t = setTimeout(() => res(false), 2000); tryDo(() => app.checkHomeScreenStatus(s => { clearTimeout(t); res(s === 'missed' || s === 'unknown'); })); }); },
  addHome() { tryDo(() => app.addToHomeScreen()); },
};
