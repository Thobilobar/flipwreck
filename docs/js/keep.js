// The copy of the save in Telegram's own storage, the backup code, and the rule "one window at a time".
// Telegram gives 4096 characters per record, so the save is packed and cut into pieces. Two sets of pieces take turns and the main record names the
// good one: a copy that breaks off half way never harms the one before. Whatever goes wrong here, the game goes on and it is tried again later.
const PIECE = 4000, MOST = 12, WAITS = [15e3, 6e4, 3e5, 9e5], BIG = 2e6, enc = new TextEncoder(), dec = new TextDecoder();
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function pour(bytes, through) { const r = new Blob([bytes]).stream().pipeThrough(through).getReader(), parts = []; let n = 0; for (; ;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > BIG) { r.cancel().catch(() => { }); throw new Error('too big'); } parts.push(value); } const out = new Uint8Array(n); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; }
// an object as one piece of text, and back. What comes back is only data: store.js checks every field.
export async function pack(o) { const raw = enc.encode(JSON.stringify(o)); try { return 'z' + b64(await pour(raw, new CompressionStream('gzip'))); } catch { return 'j' + b64(raw); } }
export async function unpack(s) { try { s = String(s).replace(/\s+/g, ''); if (s.length > BIG || !/^[zj][A-Za-z0-9+/]+=*$/.test(s)) return null; const u = unb64(s.slice(1)), o = JSON.parse(dec.decode(s[0] === 'z' ? await pour(u, new DecompressionStream('gzip')) : u)); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch { return null; } }
const parse = s => { try { return JSON.parse(s); } catch { return null; } };

// api(method, ...args) -> promise, or null when this Telegram has no storage
export function createCloud(api, onState = () => { }) {
  const c = { state: 'off', at: 0 }; let set = 'a', tries = 0, timer = 0, next = null, busy = null, key = '';
  const go = s => { if (s !== c.state) { c.state = s; onState(s); } }, fail = e => { go(/quota|exceed|limit|full/i.test(e?.message || '') ? 'full' : 'error'); clearTimeout(timer); timer = setTimeout(c.flush, WAITS[Math.min(tries++, WAITS.length - 1)]); };
  // -> { data } or { data: null } when there is no copy, or null when Telegram did not answer
  c.read = async k => { key = k; if (!api()) return null; try { const h = parse(await api()('getItem', k)); if (!h) return go('ok'), { data: null }; if (h.v) return go('ok'), { data: h }; /* a copy made before 2.1 */ if (!['a', 'b'].includes(h.s) || !(h.n > 0 && h.n <= MOST)) return go('ok'), { data: null }; set = h.s; const l = Array.from({ length: h.n }, (_, i) => `${k}_${h.s}${i}`), p = await api()('getItems', l), text = l.map(x => p?.[x] || '').join(''); c.at = +h.at || 0; go('ok'); return { data: text.length === h.len ? await unpack(text) : null }; } catch (e) { fail(e); return null; } };
  c.write = (k, o) => { key = k; next = o; if (!api()) return; clearTimeout(timer); timer = setTimeout(c.flush, 2000); };
  c.flush = () => busy || (busy = send().finally(() => { busy = null; }));
  async function send() { if (!api() || !next) return; clearTimeout(timer); const o = next; if (c.state !== 'ok') go('wait'); try { const text = await pack(o), n = Math.ceil(text.length / PIECE), s = set === 'a' ? 'b' : 'a'; if (n > MOST) throw new Error('limit'); for (let i = 0; i < n; i++) await api()('setItem', `${key}_${s}${i}`, text.slice(i * PIECE, (i + 1) * PIECE)); const at = Date.now(); await api()('setItem', key, JSON.stringify({ s, n, len: text.length, at })); set = s; c.at = at; tries = 0; if (next === o) next = null; else timer = setTimeout(c.flush, 2000); go('ok'); } catch (e) { fail(e); } }
  c.wipe = async k => { clearTimeout(timer); next = null; if (busy) await busy; if (!api()) return false; try { const l = (await api()('getKeys') || []).filter(x => x === k || x.startsWith(k + '_a') || x.startsWith(k + '_b')); if (l.length) await api()('removeItems', l); c.at = 0; return true; } catch { return false; } };
  return c;
}
// Telegram can keep a minimised copy of the game alive while a second one is opened. Two copies would write over each other's progress, so the one
// opened last goes on and the older one stops saving and says so.
export function oneWindow(id, lost) { if (!globalThis.BroadcastChannel) return; const c = new BroadcastChannel('fw' + id + location.pathname), born = Date.now() + Math.random(); let out = false; c.onmessage = e => { if (out || typeof e.data !== 'number' || e.data <= born) return; out = true; lost(); }; c.postMessage(born); }
