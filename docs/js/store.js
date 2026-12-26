// Player state: limits, validation, saving, cloud copy.
import { CARS, WEAPONS, WHEELS, LANES, GUN_STEPS, TRACKS, MODES, BOSSES, STRIPES, DECALS, carById, recKey } from './data.js';
import { validCode } from './friend.js';
import { rng } from './rng.js';
export const SAVE_V = 5; // 2: tracks were rebuilt in 1.1. 3: again in 1.2, and gun upgrades moved from the car to the gun. 4: again in 1.3. 5: again in 1.4
const num = (v, d, a, b) => { v = +v; return isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : d; };
const bool = (v, d) => typeof v === 'boolean' ? v : d;
export const fresh = () => ({ v: SAVE_V, bolts: 1500, cores: 30, car: 'mudlark', cars: { mudlark: { engine: 0, nitro: 0, armor: 0 } }, guns: {}, looks: {}, friend: '', thanks: [], weapon: 'rivet', weapons: ['rivet'], wheel: 'stock', wheels: ['stock'], boss: 0, tries: 0, wins: BOSSES[0].wins, records: {}, stats: { races: 0, wins: 0, flips: 0, kills: 0, earned: 0 }, events: [], day: '', streak: 0, crate: false, tasks: [], free: {}, set: { sfx: true, music: true, buzz: true, assist: true, lang: '' }, seen: {}, ad: { day: '', n: 0, grace: 0, breaks: 0, last: 0, reward: 0, since: 0 }, hold: 0, first: 0, at: 0 });
// Everything read back is rebuilt field by field. Unknown or impossible values are dropped.
export function sanitize(o) {
  const s = fresh(); if (!o || typeof o !== 'object') return s; const M = 1e9;
  s.bolts = num(o.bolts, s.bolts, 0, M); s.cores = num(o.cores, s.cores, 0, 1e7); s.boss = num(o.boss, 0, 0, 1500);
  let old = 0; for (const c of CARS) { const q = o.cars && o.cars[c.id]; if (q && typeof q === 'object') { s.cars[c.id] = {}; for (const k of LANES) { const v = num(q[k], 0, 0, 9), m = c.bars[k][1]; s.cars[c.id][k] = Math.min(v, m); if (o.v < 3 && v > m) s.bolts = Math.min(M, s.bolts + (v - m) * c.step); } if (o.v < 3) old = Math.max(old, num(q.gun, 0, 0, GUN_STEPS)); s.looks[c.id] = cleanLook(c, o.looks && o.looks[c.id]); } }
  s.looks.mudlark = s.looks.mudlark || cleanLook(CARS[0]); s.friend = validCode(o.friend); s.thanks = Array.isArray(o.thanks) ? [...new Set(o.thanks.map(validCode).filter(Boolean))].slice(0, 40) : [];
  if (typeof o.car === 'string' && Object.hasOwn(s.cars, o.car)) s.car = o.car;
  const list = (v, all) => all.filter((x, i) => i === 0 || (Array.isArray(v) && v.includes(x.id))).map(x => x.id);
  s.weapons = list(o.weapons, WEAPONS); s.wheels = list(o.wheels, WHEELS); if (s.weapons.includes(o.weapon)) s.weapon = o.weapon; for (const w of s.weapons) { const v = num(o.guns && o.guns[w], 0, 0, GUN_STEPS); if (v) s.guns[w] = v; } if (o.v < 3 && old) s.guns[s.weapon] = Math.max(s.guns[s.weapon] || 0, old); if (s.wheels.includes(o.wheel)) s.wheel = o.wheel;
  s.wins = num(o.wins, bossAt(s.boss).wins, 0, 6); s.tries = num(o.tries, 0, 0, 99);
  if (typeof o.records === 'string') o = { ...o, records: unpackRec(o.records) };
  if (o.v >= 5) for (const t of TRACKS) { const r = o.records && o.records[t.id]; if (r) s.records[t.id] = num(r, 0, 1000, 6e5); for (const m in MODES) { const k = recKey({ track: t.id, mode: m }), q = k !== t.id && o.records && o.records[k]; if (q) s.records[k] = num(q, 0, 1000, 6e5); } }
  for (const k in s.stats) s.stats[k] = num(o.stats && o.stats[k], 0, 0, M);
  if (Array.isArray(o.events)) s.events = o.events.slice(0, 5).filter(e => e && TRACKS.some(t => t.id === e.track) && Object.hasOwn(MODES, e.mode)).map(e => ({ track: e.track, mode: e.mode, tier: num(e.tier, 1, 1, 3), seed: num(e.seed, 1, 0, 1e9) }));
  s.day = /^\d{4}-\d\d-\d\d$/.test(o.day) ? o.day : ''; s.streak = num(o.streak, 0, 0, 9999); s.crate = bool(o.crate, false);
  if (Array.isArray(o.tasks)) s.tasks = o.tasks.slice(0, 3).filter(t => t && Object.hasOwn(TASKS, t.k)).map(t => ({ k: t.k, n: num(t.n, 1, 1, 1e6), have: num(t.have, 0, 0, 1e6), got: bool(t.got, false) }));
  for (const k of ['cores', 'bolts']) s.free[k] = num(o.free && o.free[k], 0, 0, 50);
  for (const k of ['sfx', 'music', 'buzz', 'assist']) s.set[k] = bool(o.set && o.set[k], true); s.set.lang = /^[a-z]{2}$/.test(o.set?.lang) ? o.set.lang : '';
  for (const k of ['bbarrels', 'bslick', 'bpulse', 'turn', 'flip', 'roof', 'shoot', 'boss', 'rotate', 'home']) if (o.seen && o.seen[k]) s.seen[k] = 1;
  for (const k in s.ad) s.ad[k] = k === 'day' ? (/^\d{4}-\d\d-\d\d$/.test(o.ad?.day) ? o.ad.day : '') : num(o.ad && o.ad[k], 0, 0, 4e12);
  s.hold = num(o.hold, 0, 0, 30); s.first = num(o.first, 0, 0, 4e12); s.at = num(o.at, 0, 0, 4e12); return s;
}
const hexed = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d;
// one look per car: paint, stripe, decal and parts. `own` lists what was bought: p:part s:stripe d:decal
const extras = c => [...c.parts.map(p => 'p:' + p), ...STRIPES.slice(1).map(p => 's:' + p), ...DECALS.slice(1).map(p => 'd:' + p)];
export function cleanLook(c, l) { l = l && typeof l === 'object' ? l : {}; const own = extras(c).filter((x, i) => Array.isArray(l.own) ? l.own.includes(x) : typeof l.own === 'number' && Math.floor(l.own / 2 ** i) % 2 === 1); return { col: hexed(l.col, ''), scol: hexed(l.scol, '#fff3dc'), stripe: own.includes('s:' + l.stripe) ? l.stripe : 'none', decal: own.includes('d:' + l.decal) ? l.decal : 'none', on: c.parts.filter(p => own.includes('p:' + p) && Array.isArray(l.on) && l.on.includes(p)), own }; }
export const lookOf = id => S.looks[id] || cleanLook(carById(id));
export const bossAt = n => BOSSES[n % BOSSES.length];
export const TASKS = { flips: [20, 35, 50], kills: [6, 10, 15], wins: [1, 2, 3], races: [3, 4, 5], crates: [8, 12, 18] };
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dayNo = d => Math.round(Date.parse(d + 'T12:00:00Z') / 864e5);
let key = 'fw1', cloud = null, ct = 0, onFull = null;
export let S = fresh();
export function load(id, cloudApi, full) { key = 'fw1' + (id ? '_' + id : ''); cloud = cloudApi; onFull = full; let ok = false; for (const k of [key, key + 'b']) { try { const o = JSON.parse(localStorage.getItem(k)); if (o && o.v) { S = sanitize(o); ok = true; break; } } catch { } } if (!ok) S = fresh(); if (!S.first) S.first = Date.now(); if (S.hold) { S.cores += S.hold; S.hold = 0; } roll(); save(); return S; }
export function save() { S.at = Date.now(); const j = JSON.stringify(S); try { const old = localStorage.getItem(key); if (old) localStorage.setItem(key + 'b', old); localStorage.setItem(key, j); } catch { onFull && onFull(); } const c = cloud && forCloud(S, j); if (c) { clearTimeout(ct); ct = setTimeout(() => cloud.cloudSet(key, c), 1500); } }
// Telegram keeps at most 4096 characters. A garage that owns everything is packed: the list of bought looks becomes one number per car.
// A record in seven characters: place of the track in TRACKS, first letter of the race type (or _), time in base 36. New tracks go to the end of the list.
const packRec = r => Object.entries(r).map(([k, v]) => { const [id, m] = k.split('.'); return TRACKS.findIndex(t => t.id === id).toString(36) + (m ? m[0] : '_') + v.toString(36); }).join(',');
const unpackRec = s => { const r = {}; for (const q of s.split(',')) { const t = TRACKS[parseInt(q[0], 36)], m = Object.keys(MODES).find(k => MODES[k].own && k[0] === q[1]); if (t && (m || q[1] === '_')) r[t.id + (m ? '.' + m : '')] = parseInt(q.slice(2), 36); } return r; };
export function forCloud(s, j = JSON.stringify(s)) { if (j.length < 4000) return j; const looks = {}; for (const c of CARS) if (s.looks[c.id]) looks[c.id] = { ...s.looks[c.id], own: extras(c).reduce((n, x, i) => s.looks[c.id].own.includes(x) ? n + 2 ** i : n, 0) }; j = JSON.stringify({ ...s, looks, records: packRec(s.records) }); return j.length < 4096 ? j : ''; }
export async function pull() { if (!cloud) return false; const j = await cloud.cloudGet(key); if (!j) return false; try { const r = sanitize(JSON.parse(j)); if (r.stats.races > S.stats.races) { S = merge(r, S); roll(); save(); return true; } } catch { } return false; }
// Totals never go backwards, unlocks are joined.
export function merge(a, b) { const r = sanitize(a); for (const c in b.cars) { r.cars[c] = r.cars[c] || {}; for (const k of LANES) r.cars[c][k] = Math.max(r.cars[c][k] || 0, b.cars[c][k] || 0); } for (const c in b.looks) { const l = b.looks[c]; r.looks[c] = { ...(l.own.length >= (r.looks[c]?.own.length || 0) ? l : r.looks[c]), own: [...new Set([...(r.looks[c]?.own || []), ...l.own])] }; } r.friend = r.friend || b.friend; r.thanks = [...new Set([...r.thanks, ...b.thanks])]; for (const w in b.guns) r.guns[w] = Math.max(r.guns[w] || 0, b.guns[w]); r.weapons = [...new Set([...r.weapons, ...b.weapons])]; r.wheels = [...new Set([...r.wheels, ...b.wheels])]; for (const t in b.records) r.records[t] = Math.min(r.records[t] || 1e9, b.records[t]); for (const k in r.stats) r.stats[k] = Math.max(r.stats[k], b.stats[k]); if (b.boss > r.boss) { r.boss = b.boss; r.wins = b.wins; r.tries = b.tries; } r.set = b.set; return sanitize(r); }
export function wipe() { clearTimeout(ct); try { localStorage.removeItem(key); localStorage.removeItem(key + 'b'); } catch { } cloud && cloud.cloudDel(key); S = fresh(); S.first = Date.now(); roll(); newEvents(); }
export function roll() { const t = today(); if (S.day !== t) { const gap = S.day ? dayNo(t) - dayNo(S.day) : 1; S.streak = gap === 1 ? S.streak + 1 : 1; S.day = t; S.crate = false; S.free = {}; const R = rng(dayNo(t) * 31 + S.stats.races), ks = Object.keys(TASKS).sort(() => R() - .5).slice(0, 3), lv = S.stats.races < 10 ? 0 : S.stats.races < 40 ? 1 : 2; S.tasks = ks.map(k => ({ k, n: TASKS[k][lv], have: 0, got: false })); } if (!S.events.length) newEvents(); }
export function newEvents() { const R = rng((Date.now() ^ (S.stats.races * 7919)) >>> 0), pick = a => a[Math.floor(R() * a.length)], early = S.stats.races < 3, top = S.stats.races < 8 ? 2 : 3, low = S.boss >= 14 ? 2 : 1; /* beaten bosses lift the floor */ const used = new Set(), ev = []; const sp = Object.keys(MODES).filter(m => m !== 'race');
  for (let i = 0; i < 5; i++) { const tier = early ? 1 : i === 0 ? low : low + Math.floor(R() * (top - low + 1)); let p = TRACKS.filter(t => !used.has(t.id) && (early ? t.tier === 1 : Math.abs(t.tier - tier) <= 1)); if (!p.length) p = TRACKS.filter(t => !used.has(t.id)); const t = pick(p); used.add(t.id); const mode = !early && (i === 2 || (i === 4 && R() < .6)) ? pick(sp) : 'race'; ev.push({ track: t.id, mode, tier, seed: Math.floor(R() * 1e9) }); } S.events = ev; }
export const dailyReward = n => { const d = (n - 1) % 7; return d === 6 ? { bolts: 6000, cores: 40 } : d % 2 ? { bolts: 0, cores: 10 + d * 2 } : { bolts: 1200 + d * 500, cores: 0 }; };
export const taskReward = t => ({ cores: 5 + TASKS[t.k].indexOf(t.n) * 3, bolts: 800 + Math.max(0, TASKS[t.k].indexOf(t.n)) * 600 });
export function bump(k, n) { for (const t of S.tasks) if (t.k === k) t.have = Math.min(t.n, t.have + n); }
