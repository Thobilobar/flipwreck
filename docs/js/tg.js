// The ONLY file that talks to Telegram. The game must work when none of this exists.
const hash = new URLSearchParams(location.hash.slice(1)); let raw = hash.get('tgWebAppData') || '';
let plat = hash.get('tgWebAppPlatform') || ''; try { if (raw) { sessionStorage.fw_tg = raw; sessionStorage.fw_pl = plat; } else { raw = sessionStorage.fw_tg || ''; plat = plat || sessionStorage.fw_pl || ''; } } catch { }
const init = new URLSearchParams(raw); let user = {}; try { user = JSON.parse(init.get('user') || '{}') || {}; } catch { }
const clean = s => String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 16);
let app = null; const subs = { insets: [], back: [], active: [] }; let maxBottom = 0;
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
      if (at('8.0')) { tryDo(() => app.requestFullscreen()); for (const e of ['safeAreaChanged', 'contentSafeAreaChanged', 'fullscreenChanged', 'activated']) tryDo(() => app.onEvent(e, tg.refresh)); tryDo(() => app.onEvent('deactivated', () => subs.active.forEach(f => f(false)))); }
      tryDo(() => app.onEvent('viewportChanged', tg.refresh)); tg.refresh(); subs.active.forEach(f => f(true)); };
    document.head.appendChild(s);
  },
  refresh() { subs.insets.forEach(f => f()); },
  insets() { // in phone coordinates, pixels
    const z = { top: 0, bottom: 0, left: 0, right: 0 }, a = tryDo(() => app.safeAreaInset) || z, b = tryDo(() => app.contentSafeAreaInset) || z, r = {}; for (const k in z) r[k] = Math.max(0, +a[k] || 0) + Math.max(0, +b[k] || 0);
    // Android can bring its buttons back at any time in full screen: always keep that strip free.
    if (tryDo(() => app.isFullscreen) && plat === 'android') { maxBottom = Math.max(maxBottom, r.bottom); if (innerHeight > innerWidth) r.bottom = maxBottom || 48; }
    return r; },
  back(show) { tg._back = show; if (at('6.1')) tryDo(() => show ? app.BackButton.show() : app.BackButton.hide()); },
  guard(on) { if (at('6.2')) tryDo(() => on ? app.enableClosingConfirmation() : app.disableClosingConfirmation()); if (at('8.0')) tryDo(() => on ? app.lockOrientation() : app.unlockOrientation()); },
  buzz(k) { if (at('6.1')) tryDo(() => ['light', 'medium', 'heavy'].includes(k) ? app.HapticFeedback.impactOccurred(k) : k === 'tick' ? app.HapticFeedback.selectionChanged() : app.HapticFeedback.notificationOccurred(k)); else if (navigator.vibrate) tryDo(() => navigator.vibrate(k === 'heavy' ? 30 : 10)); },
  share(url, text) { const u = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`; if (app) return tryDo(() => app.openTelegramLink(u)); if (navigator.share) return navigator.share({ url, text }).catch(() => { }); window.open(u, '_blank', 'noopener'); },
  open(url) { if (app && tryDo(() => (app.openLink(url), true))) return; window.open(url, '_blank', 'noopener'); },
  cloudGet(key) { return new Promise(res => { if (!at('6.9')) return res(null); const t = setTimeout(() => res(null), 5000); tryDo(() => app.CloudStorage.getItem(key, (e, v) => { clearTimeout(t); res(e ? null : v || null); })); }); },
  cloudSet(key, v) { if (at('6.9')) tryDo(() => app.CloudStorage.setItem(key, v, () => { })); },
  cloudDel(key) { if (at('6.9')) tryDo(() => app.CloudStorage.removeItem(key, () => { })); },
  canHome() { return new Promise(res => { if (!at('8.0')) return res(false); const t = setTimeout(() => res(false), 2000); tryDo(() => app.checkHomeScreenStatus(s => { clearTimeout(t); res(s === 'missed' || s === 'unknown'); })); }); },
  addHome() { tryDo(() => app.addToHomeScreen()); },
};
