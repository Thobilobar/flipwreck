// The whole ad policy. An ad can only start from claim(), and claim() is only called by a tap on an offer. Nothing plays by itself.
// Which network shows it: mediation.js. How each network is spoken to: networks.js.
import { CONFIG } from './config.js';
import { S, save } from './store.js';
import { now } from './clock.js';
import { rank, learn, dawn, room } from './mediation.js';
import * as net from './networks.js';
const A = CONFIG.ads, O = A.offers, Q = new URLSearchParams(location.search), local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), fake = local && Q.has('fakeads'), broken = fake ? (Q.get('fail') || '').split(',') : [];
let busy = false, muted = () => { };
const day = () => { if (S.ad.day !== S.day) Object.assign(S.ad, { day: S.day, n: 0, grace: 0, net: dawn(S.ad.net) }); };
const names = () => A.order.filter(n => fake || net.has(n)), order = () => rank(names(), S.ad.net, now(), A.rounds);
// the place an offer belongs to (shop, race, home, road), and what was watched there today
const placeOf = k => Object.values(O.places).find(p => k in p.each), usedIn = p => Object.keys(p.each).reduce((a, k) => a + (S.free[k] || 0), 0);
// one ad from the best network that has one; the next network is asked only when nothing appeared
async function play(place) { for (const n of order()) { const r = fake ? await pretend(n, place) : await net.play(n, place); day(); learn(S.ad.net, n, r.result, now(), r.price, A.rounds); save(); if (r.result === 'done' || r.result === 'skip') return r.result; } return 'none'; }
export const ads = {
  onMute: f => { muted = f; },
  busy: () => busy,
  live: () => fake || A.enabled && names().length > 0,
  // how many of this offer are left today, and how many seconds until the next one. Four limits, the smallest counts: this offer, its place, the day, and what the networks still have to give.
  offer(k) {
    day(); const live = ads.live(), used = S.free[k] || 0; if (!live) { const left = Math.max(0, (O.gift[k] ?? 0) - used); return { live, left, wait: 0, can: left > 0 && !busy }; }
    const p = placeOf(k), here = usedIn(p), left = Math.max(0, Math.min(p.each[k] - used, p.max - here, O.total - S.ad.n, room(names(), S.ad.net, A.rounds))), gap = now() - S.ad.last, wait = left && gap > -6e5 ? Math.max(0, Math.ceil(p.wait[Math.min(here, p.wait.length - 1)] * 60 - Math.max(0, gap) / 1000)) /* the clock may have been put right by a second or two since */ : 0; return { live, left, wait, can: left > 0 && !wait && !busy };
  },
  // a whole place: { left, max }
  place(name) { day(); const p = O.places[name], live = ads.live(), max = live ? p.max : Object.keys(p.each).reduce((a, k) => a + (O.gift[k] || 0), 0); return { max, left: Math.max(0, live ? Math.min(p.max - usedIn(p), O.total - S.ad.n, room(names(), S.ad.net, A.rounds)) : max - usedIn(p)) }; },
  // -> 'reward' (give it), 'grace' (no ad could be found: once a day the gift comes anyway), 'skipped', 'none'
  async claim(k) {
    const o = ads.offer(k), got = () => { S.free[k] = (S.free[k] || 0) + 1; save(); }; if (!o.can) return 'none'; if (!o.live) { got(); return 'reward'; }
    busy = true; muted(true); let r; try { r = navigator.onLine === false && !fake ? 'none' : await play(k); } finally { busy = false; muted(false); } day();
    if (r === 'done' || r === 'none' && S.ad.grace < 1) { if (r !== 'done') S.ad.grace++; S.ad.n++; S.ad.last = now(); got(); return r === 'done' ? 'reward' : 'grace'; } return r === 'skip' ? 'skipped' : 'none';
  },
  report: () => { day(); return { views: A.order.map(n => `${n} ${S.ad.net[n]?.n || 0}`).join(', '), next: order()[0] || 'none', total: S.ad.n, places: Object.entries(O.places).map(([k, p]) => `${k} ${usedIn(p)}/${p.max}`).join(', ') }; },
};
// practice only, on this computer: ?fakeads, and ?fakeads&fail=adsgram,monetag to watch the next network take over
function pretend(n, place) { if (broken.includes(n)) return new Promise(r => setTimeout(() => r({ result: 'none' }), 300)); return new Promise(r => { const d = document.createElement('div'); d.className = 'fakead'; let s = 4; const draw = () => { d.innerHTML = `<b>PRETEND AD: ${n} (${place})</b><p>${s > 0 ? s : 'done'}</p><button>${s > 0 ? 'Close early' : 'Close'}</button>`; d.querySelector('button').onclick = () => { clearInterval(i); d.remove(); r({ result: s > 0 ? 'skip' : 'done' }); }; }; const i = setInterval(() => { s--; draw(); if (s <= 0) clearInterval(i); }, 1000); draw(); document.querySelector('#stage').append(d); }); }
