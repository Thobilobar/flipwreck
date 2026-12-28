// Everything that grows with the player: driver rank, titles, awards, the weekly league, the podium streak and Pip's workshop.
// Pure functions over the saved state, so every rule can be tested without a phone.
import { rng } from './rng.js';
import { RIVALS, CARS } from './data.js';
const mid = (v, a, b) => Math.min(b, Math.max(a, v));
// ---------- driver rank ----------
export const RANK_MAX = 100;
export const xpNeed = r => Math.round((50 + 22 * (r - 1) + .6 * (r - 1) ** 2) / 5) * 5; // from rank r to the next one
const SUM = [0, 0]; for (let r = 1; r < RANK_MAX; r++) SUM[r + 1] = SUM[r] + xpNeed(r);
export const XP_MAX = SUM[RANK_MAX];
export const rankOf = xp => { let a = 1, b = RANK_MAX; while (a < b) { const m = (a + b + 1) >> 1; if (xp >= SUM[m]) a = m; else b = m - 1; } return a; };
// { rank, have, need, part }: where you stand inside the rank
export const rankAt = xp => { const rank = rankOf(xp), top = rank >= RANK_MAX; return { rank, have: top ? 0 : xp - SUM[rank], need: top ? 0 : xpNeed(rank), part: top ? 1 : (xp - SUM[rank]) / xpNeed(rank) }; };
// twelve names, each with its own colour
export const GRADES = [1, 4, 8, 13, 19, 26, 34, 43, 53, 64, 76, 90];
export const gradeOf = r => { let g = 0; while (g < GRADES.length - 1 && r >= GRADES[g + 1]) g++; return g; };
export const GRADE_COL = [['#8b86a8', '#4b4668'], ['#c58a5a', '#6b3f22'], ['#7fb069', '#35542c'], ['#5ec8c2', '#1f5a5c'], ['#5fa8ff', '#23467f'], ['#9a7bff', '#43309a'], ['#ff8fd0', '#8c2f68'], ['#ff7a5c', '#8c2a1e'], ['#ffb347', '#8a4f0d'], ['#ffe066', '#8f6b06'], ['#ff4f6d', '#4a0f2c'], ['#ffffff', '#c23cff']];
const PLACE_XP = [36, 28, 22, 16, 12, 9, 7, 5];
export const xpFor = (r, ev) => Math.round((14 + PLACE_XP[mid(r.place, 1, 8) - 1] * [1, .9, 1.1, 1.3][ev.tier || 1]) + Math.min(30, r.kills * 3) + Math.min(24, r.flips) + (r.clean ? 6 : 0) + (r.gate === 'pass' ? 30 : 0) + (r.boss || r.end?.ok && ev.boss ? 70 : 0) + (r.rec ? 8 : 0));
// what a rank pays. `u`: one race worth of bolts (store.js)
export const RANK_FLAMES = { 10: 'neon', 25: 'midnight', 45: 'aurora' };
export const rankPrize = (r, u) => ({ bolts: r % 5 === 0 ? u(1) : r % 2 ? 0 : u(.5), cores: r % 5 === 0 ? 8 : r % 2 ? 3 : 0, kit: r % 5 === 0, flame: RANK_FLAMES[r] || '' });
// adds experience and pays every rank that was reached. -> { from, to, xp, prize }
export function gain(S, n, u) {
  const a = rankAt(S.xp); S.xp = mid(S.xp + n, 0, XP_MAX); const b = rankAt(S.xp), prize = { bolts: 0, cores: 0, kit: 0, flames: [] };
  for (let r = S.rank + 1; r <= b.rank; r++) { const p = rankPrize(r, u); prize.bolts += p.bolts; prize.cores += p.cores; if (p.kit) prize.kit++; if (p.flame && !S.flames.includes(p.flame)) { S.flames.push(p.flame); prize.flames.push(p.flame); } }
  const ups = Math.max(0, b.rank - S.rank); S.rank = Math.max(S.rank, b.rank); S.bolts += prize.bolts; S.cores += prize.cores; if (prize.kit) for (const k of ['shield', 'missiles', 'n2o']) S.stock[k] = (S.stock[k] || 0) + prize.kit;
  return { from: a, to: b, xp: n, ups, prize };
}
// somebody who played before ranks existed starts where those races would have brought him
export const xpFromStats = s => Math.min(XP_MAX, Math.round(s.races * 26 + s.wins * 24 + Math.min(s.kills, s.races * 10) * 3 + Math.min(s.flips, s.races * 24)));
// ---------- awards ----------
export const TIER_CORES = [3, 5, 8, 12, 20], TITLE_AT = 2; // the title of an award comes with its second medal
export const AWARDS = {
  wins: { n: [1, 10, 50, 200, 600], v: S => S.stats.wins }, flips: { n: [25, 250, 1000, 4000, 12000], v: S => S.stats.flips }, kills: { n: [10, 100, 400, 1500, 5000], v: S => S.stats.kills },
  races: { n: [5, 50, 200, 600, 1500], v: S => S.stats.races }, bosses: { n: [1, 3, 8, 15, 30], v: S => S.boss }, hot: { n: [3, 5, 8, 12, 20], v: S => S.stats.hot }, trick: { n: [8, 18, 28, 38, 50], v: S => S.stats.trick },
  clean: { n: [3, 25, 100, 300, 800], v: S => S.stats.clean }, roads: { n: [5, 10, 20, 35, 60], v: S => S.endless.best }, jobs: { n: [3, 30, 100, 300, 800], v: S => S.stats.jobs }, days: { n: [2, 7, 30, 90, 200], v: S => S.stats.days }, cars: { n: [2, 3, 5, 7, CARS.length], v: S => Object.keys(S.cars).length },
};
export const awardAt = (S, k) => { const a = AWARDS[k], have = a.v(S), got = S.awards[k] || 0, tier = a.n.filter(q => have >= q).length; return { k, have, got, tier, goal: a.n[Math.min(got, 4)], open: tier > got, all: got >= 5, part: got >= 5 ? 1 : Math.min(1, have / a.n[got]) }; };
export const awardsOpen = S => Object.keys(AWARDS).filter(k => awardAt(S, k).open).length;
export function claimAward(S, k) { const a = awardAt(S, k); if (!a.open) return 0; S.awards[k] = a.got + 1; S.cores += TIER_CORES[a.got]; return TIER_CORES[a.got]; }
// titles: the grade of your rank (always yours), and one for every award
export const titlesOf = S => ['rank', ...Object.keys(AWARDS).filter(k => (S.awards[k] || 0) >= TITLE_AT)];
export const titleKey = S => { const l = titlesOf(S); return S.title && S.title !== 'rank' && l.includes(S.title) ? 'aw.' + S.title : 'rk.' + gradeOf(rankOf(S.xp)); };
// ---------- the podium streak ----------
export const HOT_STEP = 4, HOT_TOP = 20, hotPay = n => Math.min(HOT_TOP, Math.max(0, n - 1) * HOT_STEP); // per cent on top
// ---------- the weekly league ----------
// Twelve drivers of the game in a table: you and eleven rivals from the races. They are characters, not people, and the screen says so.
// Their week is fixed by the seed; the table only shows how much of it has passed. So nobody "answers" your score.
export const DIVS = 5, LEAGUE = 12, WEEK_MS = 7 * 864e5, UP = 3, DOWN = 3;
const TOPS = [130, 280, 500, 820, 1250];
const PLACE_PTS = [12, 9, 7, 5, 4, 3, 2, 1];
export const pointsFor = (r, ev) => Math.round(PLACE_PTS[mid(r.place, 1, 8) - 1] * [1, 1, 1.25, 1.5][ev.tier || 1]) + (r.gate === 'pass' ? 8 : 0) + (r.boss ? 20 : 0);
export const freshLeague = (id, div = 0) => ({ id, div, pts: 0 });
export function leagueTable(L, now, name) {
  const start = Date.parse(L.id + 'T00:00:00'), R = rng(Math.floor(start / 864e5) * 13 + L.div * 101 + 7), names = [...RIVALS]; for (let i = names.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [names[i], names[j]] = [names[j], names[i]]; }
  const day = mid((now - start) / 864e5, 0, 7), list = names.slice(0, LEAGUE - 1).map((n, i) => { const end = TOPS[L.div] * (1 - i * .078) * (.94 + R() * .12), w = Array.from({ length: 7 }, () => .4 + R()), all = w.reduce((a, b) => a + b), at = R() * .5; let p = 0; for (let d = 0; d < 7; d++) p += w[d] / all * mid((day - d - at) * 2, 0, 1); return { name: n, pts: Math.round(end * p) }; });
  list.push({ name, pts: L.pts, me: true }); return list.sort((a, b) => b.pts - a.pts || (a.me ? -1 : b.me ? 1 : 0)).map((q, i) => ({ ...q, place: i + 1 }));
}
export const leaguePrize = (place, div, u) => { const i = place < 4 ? place - 1 : place < 7 ? 3 : place < 10 ? 4 : 5; return { bolts: u([3, 2.2, 1.6, 1, .6, .4][i]), cores: Math.round([20, 14, 10, 6, 4, 2][i] * (1 + div * .25)) }; };
// A new week: the old table is closed and paid. Who did not race at all keeps the league and gets nothing.
export function leagueRoll(S, monday, u) {
  const L = S.league; if (L.id === monday) return; if (L.id && L.pts > 0) { const place = leagueTable(L, Infinity, '').find(q => q.me).place, p = leaguePrize(place, L.div, u), div = mid(L.div + (place <= UP ? 1 : place > LEAGUE - DOWN ? -1 : 0), 0, DIVS - 1); S.won = { place, was: L.div, div, bolts: p.bolts + (S.won?.bolts || 0), cores: p.cores + (S.won?.cores || 0) }; S.stats.cups += place <= 3 ? 1 : 0; S.league = freshLeague(monday, div); } else S.league = freshLeague(monday, L.div);
}
// ---------- Pip's workshop: he sells scrap while you are away ----------
export const PIT_H = 8; // hours until his box is full
export function pit(S, now, u) { if (!S.pit || S.pit > now + 6e4) S.pit = now; const h = Math.min(PIT_H, (now - S.pit) / 36e5), all = u(1); return { bolts: Math.floor(all * h / PIT_H / 10) * 10, all, part: h / PIT_H, left: Math.max(0, Math.ceil((PIT_H - h) * 60)) }; }
