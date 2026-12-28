// Which ad network goes next. Pure functions, so every rule can be tested without a phone or a network.
// Networks pay less for each further view by the same person on the same day, so views are dealt out in rounds: `rounds` = [2, 3, 4] means two from every
// network, then three from every one, then four; after the last round a network is done for the day. Where in the game the tap was makes no difference.
// The count goes on over midnight, so somebody who watches one ad a day still meets every network. A network that has nothing to show, or does not
// answer, rests: longer each time. It is still tried when no other is left.
const REST = [0, 1, 4, 15, 45]; // minutes, by failures in a row
export const blank = () => ({ n: 0, bad: 0, rest: 0, ask: 0, got: 0, top: 0, last: 0, when: 0, run: 0 });
// a new day: views and prices start again, half of the answering record stays
export const dawn = (all = {}) => Object.fromEntries(Object.entries(all).map(([k, v]) => [k, { ...blank(), bad: v.bad, rest: v.rest, when: v.when, run: v.run, ask: Math.round(v.ask / 2), got: Math.round(v.got / 2) }]));
export const most = rounds => rounds.reduce((a, b) => a + b, 0);
// the round a network is in after n views, and how many of it are used
const roundOf = (n, rounds) => { let r = 0; while (r < rounds.length && n >= rounds[r]) n -= rounds[r++]; return { r, used: n, size: rounds[Math.min(r, rounds.length - 1)] }; };
const cheap = s => s.n > 0 && s.top > 0 && s.last < s.top * .6; // a price far below today's best ends the turn early
export const rank = (names, all, now, rounds = [2, 3, 4]) => names.map((k, i) => { const s = { ...blank(), ...all?.[k] }, q = roundOf(s.n, rounds); return { k, i, full: s.n >= most(rounds), rest: s.rest > now ? 1 : 0, t: q.r + (q.used && cheap(s) ? 1 : 0), on: s.run > 0 && s.run < q.size && !(s.n && !q.used) && !cheap(s) ? 0 : 1, when: s.when, fill: (s.got + 2) / (s.ask + 2.5) }; }).filter(x => !x.full).sort((a, b) => a.rest - b.rest || a.t - b.t || a.on - b.on || (Math.abs(a.fill - b.fill) > .25 ? b.fill - a.fill : a.when - b.when || a.i - b.i)).map(x => x.k);
// views that are still open today over all networks
export const room = (names, all, rounds) => names.reduce((a, k) => a + Math.max(0, most(rounds) - (all?.[k]?.n || 0)), 0);
// remember what happened. result: done | skip (an ad was on screen) | none | fault
export function learn(all, k, result, now, price, rounds = [2, 3, 4]) {
  const s = all[k] = { ...blank(), ...all[k] }, size = roundOf(s.n, rounds).size; s.ask++;
  if (result === 'done' || result === 'skip') { for (const o in all) if (o !== k) all[o].run = 0; s.run = s.run >= size ? 1 : s.run + 1; s.when = now; s.n++; s.got++; s.bad = s.rest = 0; if (price >= 0) { s.last = price; s.top = Math.max(s.top, price); } }
  else { s.bad++; s.rest = now + REST[Math.min(s.bad, REST.length - 1)] * 6e4; } return all;
}
