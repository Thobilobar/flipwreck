// The time the game goes by. Days, the league, waits and Pip's box all hang on it, so a phone clock that is wrong (or was moved on purpose) must not matter.
// The host says what time it is with every answer. When the phone is far off, the difference is kept and used from then on, also offline.
const KEY = 'fw_skew', FAR = 9e4; let skew = 0; try { skew = Math.max(-3e10, Math.min(3e10, +localStorage.getItem(KEY) || 0)); } catch { }
export const now = () => Date.now() + skew;
export const setSkew = v => { skew = Math.abs(v) > FAR ? Math.round(v) : 0; try { skew ? localStorage.setItem(KEY, skew) : localStorage.removeItem(KEY); } catch { } return skew; };
let asked = 0; export let sure = false; // the host has confirmed the time since the game was opened
const wait = ms => new Promise(r => setTimeout(r, ms, false));
// -> true when the clock had to be put right
export async function sync(force) {
  if (!force && Date.now() - asked < 6e4 && Date.now() >= asked) return false; asked = Date.now(); try { const a = performance.now(), r = await fetch('offline.json?t=' + Math.random().toString(36).slice(2), { method: 'HEAD', cache: 'no-store' }), d = Date.parse(r.headers.get('date') || ''), took = performance.now() - a; if (!r.ok || !(d > 17e11) || took > 15e3) return false; const old = skew; sure = true; setSkew(d + (+r.headers.get('age') || 0) * 1000 + took / 2 - Date.now()); return Math.abs(skew - old) > FAR; } catch { return false; }
}
// the same, but never longer than `ms`: a slow net must not hold up the start
export const soon = (job, ms = 2500) => Promise.race([job, wait(ms)]);
