// Player state: limits, validation, saving, cloud copy.
import { CARS, WEAPONS, WHEELS, LANES, GUN_STEPS, TRACKS, MODES, BOSSES, STRIPES, DECALS, carById, recKey, purse, legsOf, starsFor, ITEMS, FLAMES, FORM_MAX, FORM_MIN } from './data.js';
import { validCode } from './friend.js';
import { rng } from './rng.js';
import { blank } from './mediation.js';
export const SAVE_V = 6; // 2: tracks were rebuilt in 1.1. 3: again in 1.2, and gun upgrades moved from the car to the gun. 4: again in 1.3. 5: again in 1.4. 6: the road with stars and roadblocks (2.0)
const num = (v, d, a, b) => { v = +v; return isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : d; };
const bool = (v, d) => typeof v === 'boolean' ? v : d;
export const fresh = () => ({ v: SAVE_V, bolts: 1500, cores: 30, car: 'mudlark', cars: { mudlark: { engine: 0, nitro: 0, armor: 0 } }, guns: {}, looks: {}, friend: '', thanks: [], weapon: 'rivet', weapons: ['rivet'], wheel: 'stock', wheels: ['stock'], boss: 0, leg: 0, star: 0, tries: 0, run: 0, form: 0, records: {}, stats: { races: 0, wins: 0, flips: 0, kills: 0, earned: 0 }, events: [], day: '', streak: 0, crate: false, tasks: [], fresh: 0, free: {}, set: { sfx: true, music: true, buzz: true, assist: true, guide: true, lang: '' }, seen: {}, ad: { day: '', n: 0, grace: 0, last: 0, net: {} }, flame: 'blaze', flames: ['blaze'], week: { id: '', n: 0, got: false, day: '' }, endless: { floor: 0, best: 0, hearts: 3, used: false, base: 0, seed: 0 }, away: 0, hold: 0, stock: {}, out: '', first: 0, at: 0 });
// Everything read back is rebuilt field by field. Unknown or impossible values are dropped.
export function sanitize(o) {
  const s = fresh(); if (!o || typeof o !== 'object') return s; const M = 1e9;
  s.bolts = num(o.bolts, s.bolts, 0, M); s.cores = num(o.cores, s.cores, 0, 1e7); s.boss = num(o.boss, 0, 0, 1500);
  let old = 0; for (const c of CARS) { const q = o.cars && o.cars[c.id]; if (q && typeof q === 'object') { s.cars[c.id] = {}; for (const k of LANES) { const v = num(q[k], 0, 0, 9), m = c.bars[k][1]; s.cars[c.id][k] = Math.min(v, m); if (o.v < 6 && v > m) s.bolts = Math.min(M, s.bolts + (v - m) * c.step); } if (o.v < 3) old = Math.max(old, num(q.gun, 0, 0, GUN_STEPS)); s.looks[c.id] = cleanLook(c, o.looks && o.looks[c.id]); } }
  s.looks.mudlark = s.looks.mudlark || cleanLook(CARS[0]); s.friend = validCode(o.friend); s.thanks = Array.isArray(o.thanks) ? [...new Set(o.thanks.map(validCode).filter(Boolean))].slice(0, 40) : [];
  if (typeof o.car === 'string' && Object.hasOwn(s.cars, o.car)) s.car = o.car;
  const list = (v, all) => all.filter((x, i) => i === 0 || (Array.isArray(v) && v.includes(x.id))).map(x => x.id);
  s.weapons = list(o.weapons, WEAPONS); s.wheels = list(o.wheels, WHEELS); if (s.weapons.includes(o.weapon)) s.weapon = o.weapon; for (const w of s.weapons) { const v = num(o.guns && o.guns[w], 0, 0, GUN_STEPS); if (v) s.guns[w] = v; } if (o.v < 3 && old) s.guns[s.weapon] = Math.max(s.guns[s.weapon] || 0, old); if (s.wheels.includes(o.wheel)) s.wheel = o.wheel;
  s.leg = num(o.leg, 0, 0, legsOf(s.boss) - 1); s.star = num(o.star, 0, 0, starsFor(s.boss, s.leg)); s.tries = num(o.tries, 0, 0, 99); s.run = num(o.run, 0, -9, 9); s.form = num(o.form, 0, FORM_MIN, FORM_MAX);
  if (!(o.v >= 6) && s.boss + (o.stats?.races || 0) > 0) { const n = legsOf(s.boss), left = num(o.wins, 9, 0, 6), w = bossAt(s.boss).wins; if (left === 0) { s.leg = n - 1; s.star = starsFor(s.boss, s.leg); } else s.leg = Math.min(n - 1, Math.floor(Math.max(0, 1 - left / w) * n)); } // wins counted towards a boss become the same share of the road
  if (typeof o.records === 'string') o = { ...o, records: unpackRec(o.records) };
  if (o.v >= 5) for (const t of TRACKS) { const r = o.records && o.records[t.id]; if (r) s.records[t.id] = num(r, 0, 1000, 6e5); for (const m in MODES) { const k = recKey({ track: t.id, mode: m }), q = k !== t.id && o.records && o.records[k]; if (q) s.records[k] = num(q, 0, 1000, 6e5); } }
  for (const k in s.stats) s.stats[k] = num(o.stats && o.stats[k], 0, 0, M);
  if (Array.isArray(o.events)) s.events = o.events.slice(0, 5).filter(e => e && TRACKS.some(t => t.id === e.track) && Object.hasOwn(MODES, e.mode)).map(e => ({ track: e.track, mode: e.mode, tier: num(e.tier, 1, 1, 3), seed: num(e.seed, 1, 0, 1e9) }));
  s.day = /^\d{4}-\d\d-\d\d$/.test(o.day) ? o.day : ''; s.streak = num(o.streak, 0, 0, 9999); s.crate = bool(o.crate, false); s.fresh = num(o.fresh, 0, 0, 99);
  if (Array.isArray(o.tasks)) s.tasks = o.tasks.slice(0, 3).filter(t => t && Object.hasOwn(TASKS, t.k)).map(t => ({ k: t.k, n: num(t.n, 1, 1, 1e6), have: num(t.have, 0, 0, 1e6), got: bool(t.got, false) }));
  for (const k of ['cores', 'bolts', 'item', 'swap']) s.free[k] = num(o.free && o.free[k], 0, 0, 50);
  for (const k of ['sfx', 'music', 'buzz', 'assist', 'guide']) s.set[k] = bool(o.set && o.set[k], true); s.set.lang = /^[a-z]{2}$/.test(o.set?.lang) ? o.set.lang : '';
  for (const k of ['bbarrels', 'bslick', 'bpulse', 'turn', 'flip', 'roof', 'shoot', 'boss', 'rotate', 'home', 'road', 'gate', 'power', 'item', 'endless', 'saved']) if (o.seen && o.seen[k]) s.seen[k] = 1;
  for (const n of ['adsgram', 'monetag', 'richads']) { const q = o.ad?.net?.[n]; if (q && typeof q === 'object') { s.ad.net[n] = blank(); for (const k in s.ad.net[n]) { const v = +q[k]; if (v >= 0 && v < 4e12) s.ad.net[n][k] = v; } } }
  s.flames = list(o.flames, FLAMES); if (s.flames.includes(o.flame)) s.flame = o.flame; { const w = o.week || {}, d = /^\d{4}-\d\d-\d\d$/; if (d.test(w.id)) s.week = { id: w.id, n: num(w.n, 0, 0, 7), got: bool(w.got, false), day: d.test(w.day) ? w.day : '' }; const e = o.endless || {}; s.endless = { floor: num(e.floor, 0, 0, 9999), best: num(e.best, 0, 0, 9999), hearts: num(e.hearts, 3, 0, 3), used: bool(e.used, false), base: num(e.base, 0, 0, 2000), seed: num(e.seed, 0, 0, 1e9) }; } s.away = num(o.away, 0, 0, 9999);
  for (const k in s.ad) if (k !== 'net') s.ad[k] = k === 'day' ? (/^\d{4}-\d\d-\d\d$/.test(o.ad?.day) ? o.ad.day : '') : num(o.ad && o.ad[k], 0, 0, 4e12);
  s.hold = num(o.hold, 0, 0, 30); for (const k in ITEMS) { const n = num(o.stock && o.stock[k], 0, 0, 99); if (n) s.stock[k] = n; } s.out = typeof o.out === 'string' ? o.out.replace(/[^smn]/g, '').slice(0, 3) : ''; s.first = num(o.first, 0, 0, 4e12); s.at = num(o.at, 0, 0, 4e12); return s;
}
const hexed = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d;
// one look per car: paint, stripe, decal and parts. `own` lists what was bought: p:part s:stripe d:decal
const extras = c => [...c.parts.map(p => 'p:' + p), ...STRIPES.slice(1).map(p => 's:' + p), ...DECALS.slice(1).map(p => 'd:' + p)];
export function cleanLook(c, l) { l = l && typeof l === 'object' ? l : {}; const own = extras(c).filter((x, i) => Array.isArray(l.own) ? l.own.includes(x) : typeof l.own === 'number' && Math.floor(l.own / 2 ** i) % 2 === 1); return { col: hexed(l.col, ''), scol: hexed(l.scol, '#fff3dc'), stripe: own.includes('s:' + l.stripe) ? l.stripe : 'none', decal: own.includes('d:' + l.decal) ? l.decal : 'none', on: c.parts.filter(p => own.includes('p:' + p) && Array.isArray(l.on) && l.on.includes(p)), own }; }
export const lookOf = id => S.looks[id] || cleanLook(carById(id));
export const bossAt = n => BOSSES[n % BOSSES.length];
export const TASKS = { flips: [20, 35, 50], kills: [6, 10, 15], wins: [1, 2, 3], races: [3, 4, 5], crates: [8, 12, 18] };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = () => ymd(new Date());
const dayNo = d => Math.round(Date.parse(d + 'T12:00:00Z') / 864e5);
let key = 'fw1', cloud = null, onTrouble = () => { }, bad = false, frozen = false, again = 0;
export let S = fresh();
export function load(id, cloudCopy, trouble) { key = 'fw1' + (id ? '_' + id : ''); cloud = cloudCopy; onTrouble = trouble || onTrouble; let ok = false; for (const k of [key, key + 'b']) { try { const o = JSON.parse(localStorage.getItem(k)); if (o && o.v) { S = sanitize(o); ok = true; break; } } catch { } } if (!ok) S = fresh(); if (!S.first) S.first = Date.now(); giveBack(); roll(); save(); return S; }
// Two copies on the phone. When the phone is full the older copy makes room for the new one; if that is not enough the player hears about it once, it is tried again, and they hear when it is over.
function keep(j) { try { const old = localStorage.getItem(key); if (old && old !== j) localStorage.setItem(key + 'b', old); localStorage.setItem(key, j); return true; } catch { try { localStorage.removeItem(key + 'b'); localStorage.setItem(key, j); return true; } catch { return false; } } }
export function save() { if (frozen) return; S.at = Date.now(); const ok = keep(JSON.stringify(S)); if (ok === bad) { bad = !ok; onTrouble(bad); } clearTimeout(again); if (!ok) again = setTimeout(save, 2e4); if (cloud) cloud.write(key, forCloud(S)); }
export const freeze = () => { frozen = true; }; // another window has taken over
export const trouble = () => bad;
// The copy is packed a little before it goes out: the list of bought looks becomes one number per car, a record seven characters (place of the track in TRACKS, first letter of the race type or _, time in base 36). New tracks go to the end of the list.
const packRec = r => Object.entries(r).map(([k, v]) => { const [id, m] = k.split('.'); return TRACKS.findIndex(t => t.id === id).toString(36) + (m ? m[0] : '_') + v.toString(36); }).join(',');
const unpackRec = s => { const r = {}; for (const q of s.split(',')) { const t = TRACKS[parseInt(q[0], 36)], m = Object.keys(MODES).find(k => MODES[k].own && k[0] === q[1]); if (t && (m || q[1] === '_')) r[t.id + (m ? '.' + m : '')] = parseInt(q.slice(2), 36); } return r; };
export function forCloud(s) { const looks = {}; for (const c of CARS) if (s.looks[c.id]) looks[c.id] = { ...s.looks[c.id], own: extras(c).reduce((n, x, i) => s.looks[c.id].own.includes(x) ? n + 2 ** i : n, 0) }; return { ...s, looks, records: packRec(s.records) }; }
// Erasing has to reach the copy too. If Telegram does not answer now, it is done at the next start, before anything is read back.
const erased = v => { try { if (v === undefined) return !!localStorage.getItem(key + '_erased'); v ? localStorage.setItem(key + '_erased', '1') : localStorage.removeItem(key + '_erased'); } catch { } return false; };
export async function pull() { if (!cloud || frozen) return false; if (erased()) { if (await cloud.wipe(key)) erased(false); cloud.write(key, forCloud(S)); return false; } const q = await cloud.read(key); if (!q) return false; if (q.data) { const r = sanitize(q.data); if (r.stats.races > S.stats.races) { S = merge(r, S); roll(); save(); return true; } } cloud.write(key, forCloud(S)); /* missing, older or emptied: made again from this phone */ return false; }
// A backup code replaces everything here, so it cannot be used to spend the same bolts twice.
export function restore(o) { if (!o || !o.v || typeof o.stats !== 'object') return false; const f = S.first; S = sanitize(o); S.first = S.first || f; giveBack(); roll(); save(); return true; }
// Totals never go backwards, unlocks are joined.
export function merge(a, b) { const r = sanitize(a); for (const c in b.cars) { r.cars[c] = r.cars[c] || {}; for (const k of LANES) r.cars[c][k] = Math.max(r.cars[c][k] || 0, b.cars[c][k] || 0); } for (const c in b.looks) { const l = b.looks[c]; r.looks[c] = { ...(l.own.length >= (r.looks[c]?.own.length || 0) ? l : r.looks[c]), own: [...new Set([...(r.looks[c]?.own || []), ...l.own])] }; } r.friend = r.friend || b.friend; r.thanks = [...new Set([...r.thanks, ...b.thanks])]; for (const w in b.guns) r.guns[w] = Math.max(r.guns[w] || 0, b.guns[w]); r.weapons = [...new Set([...r.weapons, ...b.weapons])]; r.wheels = [...new Set([...r.wheels, ...b.wheels])]; for (const t in b.records) r.records[t] = Math.min(r.records[t] || 1e9, b.records[t]); for (const k in r.stats) r.stats[k] = Math.max(r.stats[k], b.stats[k]); if (b.boss * 1e4 + b.leg * 1e2 + b.star > r.boss * 1e4 + r.leg * 1e2 + r.star) for (const k of ['boss', 'leg', 'star', 'tries']) r[k] = b[k]; for (const k in ITEMS) r.stock[k] = Math.max(r.stock[k] || 0, b.stock[k] || 0); r.flames = [...new Set([...r.flames, ...b.flames])]; r.endless.best = Math.max(r.endless.best, b.endless.best); r.set = b.set; return sanitize(r); }
// Boosters taken into a race are noted in `out`. A race that is cut off gives them back. (`hold`: cores of a 1.x race)
export function giveBack() { const n = S.hold + S.out.length; S.cores += S.hold; S.hold = 0; for (const k in ITEMS) if (S.out.includes(k[0])) S.stock[k] = (S.stock[k] || 0) + 1; S.out = ''; return n > 0; }
export function wipe() { try { localStorage.removeItem(key); localStorage.removeItem(key + 'b'); } catch { } if (cloud) { erased(true); cloud.wipe(key).then(y => y && erased(false)); } S = fresh(); S.first = Date.now(); roll(); newEvents(); }
export function roll() { const t = today(); if (S.day !== t) { const gap = S.day ? dayNo(t) - dayNo(S.day) : 1; S.streak = gap === 1 ? S.streak + 1 : 1; S.away = S.day && gap > 3 && S.stats.races > 2 ? gap - 1 : 0; S.day = t; { const w = monday(); if (S.week.id !== w) { if (S.week.n >= WEEK && !S.week.got) openWeek(); /* a crate that was earned is never lost */ S.week = { id: w, n: 0, got: false, day: '' }; } } S.crate = false; S.free = {}; S.fresh = 0; const R = rng(dayNo(t) * 31 + S.stats.races), ks = Object.keys(TASKS).sort(() => R() - .5).slice(0, 3), lv = S.stats.races < 10 ? 0 : S.stats.races < 40 ? 1 : 2; S.tasks = ks.map(k => ({ k, n: TASKS[k][lv], have: 0, got: false })); } if (!S.events.length) newEvents(); }
// Five offers: one easy, two normal, one or two hard. One card of the five is a special event.
export function newEvents() { const R = rng((Date.now() ^ (S.stats.races * 7919)) >>> 0), pick = a => a[Math.floor(R() * a.length)], early = S.stats.races < 3; const used = new Set(), ev = [], sp = Object.keys(MODES).filter(m => m !== 'race');
  for (let i = 0; i < 5; i++) { const tier = early ? (i < 3 ? 1 : 2) : [1, 2, 2, 3, R() < .5 ? 3 : 1][i]; let p = TRACKS.filter(t => !used.has(t.id) && (early ? t.tier === 1 : S.boss < 2 ? t.tier < 3 : Math.abs(t.tier - tier) <= 1)); if (!p.length) p = TRACKS.filter(t => !used.has(t.id)); const t = pick(p); used.add(t.id); ev.push({ track: t.id, mode: !early && i === 2 || !early && i === 4 && R() < .5 ? pick(sp) : 'race', tier, seed: Math.floor(R() * 1e9) }); } S.events = ev; }
// The next race after this one: another place, and a difficulty that answers how the last races went.
export function autoRace(lastTrack) { const R = Math.random, run = S.run, w = S.stats.races < 3 ? [1, 0, 0] : run <= -2 ? [1, 0, 0] : run < 0 ? [.55, .45, 0] : run < 2 ? [.2, .6, .2] : [.05, .5, .45], u = R(), tier = u < w[0] ? 1 : u < w[0] + w[1] ? 2 : 3; const l = S.events.filter(e => e.track !== lastTrack && (S.stats.races >= 6 || e.mode === 'race')), q = l.filter(e => e.tier === tier); const e = q.length ? q[Math.floor(R() * q.length)] : l.sort((a, b) => Math.abs(a.tier - tier) - Math.abs(b.tier - tier))[0]; return e || S.events[0]; }
// Gifts grow with the road, so they stay worth taking.
const worth = k => Math.max(100, Math.round(purse(1, 2, 'race', S.boss) * k / 100) * 100);
export const dailyReward = n => { const d = (n - 1) % 7; return d === 6 ? { bolts: worth(2), cores: 20 } : d % 2 ? { bolts: 0, cores: 6 + d } : { bolts: worth(.8 + d * .2), cores: 0 }; };
export const taskReward = t => { const i = Math.max(0, TASKS[t.k].indexOf(t.n)); return { cores: 3 + i, bolts: worth(.4 + i * .1) }; };
export const adBolts = () => worth(1.5), AD_CORES = 10, FRESH = 5; // FRESH: that many races a day pay double
// ---------- the week: all three jobs of a day are one mark, five marks open the big crate ----------
export const WEEK = 5; const monday = () => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ymd(d); };
export function markDay() { if (S.tasks.length && S.tasks.every(q => q.got) && S.week.day !== S.day) { S.week.day = S.day; S.week.n = Math.min(7, S.week.n + 1); return true; } return false; }
export const weekPrize = () => ({ bolts: worth(4), cores: 25 });
export function openWeek() { if (S.week.n < WEEK || S.week.got) return null; const p = weekPrize(); S.week.got = true; S.bolts += p.bolts; S.cores += p.cores; for (const k in ITEMS) S.stock[k] = (S.stock[k] || 0) + 1; return p; }
// once a day a job can be changed for another one
export function swapJob(i) { const q = S.tasks[i]; if (!q || q.got || q.have >= q.n || S.free.swap) return false; const l = Object.keys(TASKS).filter(k => !S.tasks.some(x => x.k === k)); if (!l.length) return false; const k = l[Math.floor(Math.random() * l.length)], lv = TASKS[q.k].indexOf(q.n); S.tasks[i] = { k, n: TASKS[k][Math.max(0, lv)], have: 0, got: false }; S.free.swap = 1; return true; }
// ---------- somebody comes back after some days ----------
export function welcome() { if (S.away < 3) return null; const p = { bolts: worth(Math.min(3, 1 + S.away / 7)), days: S.away }; S.away = 0; S.bolts += p.bolts; for (const k in ITEMS) S.stock[k] = (S.stock[k] || 0) + 1; return p; }
export function bump(k, n) { for (const t of S.tasks) if (t.k === k) t.have = Math.min(t.n, t.have + n); }
