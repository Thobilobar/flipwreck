// The one offer after a race. It looks at what just happened and at what the player is short of, and picks the thing that helps most right now.
// Pure: it only chooses. Nothing here shows an ad, blocks a button or gives anything away; that is main.js, and only after a tap.
export const ITEM_FOR = { wrecks: 'shield', ammo: 'missiles', far: 'missiles', slow: 'n2o' };
// why did it not work? the clearest reason first
export const cause = c => c.wrecks >= 2 ? 'wrecks' : c.dry && c.kills < 3 ? 'ammo' : c.behind > 6 ? 'slow' : c.wrecks ? 'wrecks' : c.kills < 1 ? 'far' : 'slow';
export const DAY = { life: 2, loot: 3, item: 4, kit: 1, star: 1, job: 1, streak: 2, gap: 3, double: 4, drive: 1, rank: 2, turbo: 2 }; // most often a day, per kind
const nice = n => { const s = n < 1000 ? 10 : n < 1e4 ? 50 : 100; return Math.ceil(n / s) * s; };
/* c: { place, gate: ''|'pass'|'fail', boss, end: null|{ok,over,used,n}, lead, wrecks, kills, dry, behind, tries, total, x2, rec, ad (what one gift is worth in bolts), bolts, cores, goals: [{kind,id,price,cores}], step: {price,id}|null,
        stars: {have,goal}, up (the next one is a roadblock), upLead, broke, hot, xp, xpMiss, jobs: [{i,left,n}], freshOver, turbo, car (next car to try or ''), stock, first } */
export function rank(c) {
  const l = [], add = (k, score, o = {}) => l.push({ k, score, ...o });
  if (c.end) { if (c.end.over && !c.end.used) add('life', 96, { n: c.end.n }); }
  else {
    if (c.boss) add('loot', 90, { cores: Math.min(20, c.boss) });
    if (c.gate === 'fail') { const why = cause(c); if (c.tries >= 2 && c.lead < 0) add('kit', 92, { why }); add('item', 82 + Math.min(8, c.tries * 2), { it: ITEM_FOR[why], why }); }
    else if (c.up && c.upLead < 6) add('item', c.upLead < -16 ? 80 : 68, { it: c.upLead < -40 ? 'missiles' : 'n2o', why: 'ready', gap: Math.round(-c.upLead) });
    else if (c.place > 4 && c.lead < -10 && !c.up) { const why = cause(c); add('item', 57, { it: ITEM_FOR[why], why }); }
    if (!c.gate && c.stars && c.stars.goal - c.stars.have === 1) add('star', 74);
    if (c.broke >= 3) add('streak', 62 + Math.min(20, c.broke * 3), { n: c.broke });
  }
  // the thing the player is saving for, when one gift closes the gap
  for (const g of c.goals || []) { const miss = g.price - c.bolts; if (miss <= 0 || miss > c.ad * 1.25 || (g.cores || 0) > c.cores) continue; add('gap', ({ car: 78, gun: 72, wheel: 64, step: 58 })[g.kind] + 10 * Math.min(1, c.bolts / g.price), { bolts: Math.max(nice(miss), nice(c.ad * .5)), goal: g }); break; }
  if (c.xpMiss > 0 && c.xpMiss <= c.xp * 1.05) add('rank', 67, { xp: Math.max(c.xp, c.xpMiss) });
  if (c.jobs?.length) { const j = c.jobs[0]; add('job', 56 + (c.jobs.length === 1 ? 8 : 0), { i: j.i, left: j.left }); }
  if (c.freshOver && !c.turbo) add('turbo', 65, { why: 'fresh' }); else if (!c.turbo && !c.x2 && c.place <= 3) add('turbo', 47, { why: 'more' });
  if (c.car && !c.end) add('drive', c.lead < -16 && c.place > 3 ? 63 : 45, { car: c.car });
  if (c.total >= c.ad * .3) { const cap = c.ad * 1.7, p = c.total <= c.ad * .55 ? 200 : c.total <= cap * 1.2 ? 100 : Math.max(20, Math.round(cap / c.total * 20) * 5); add('double', 50 + 22 * Math.min(1, c.total * p / 100 / cap) + (c.place === 1 ? 4 : 0) + (c.rec ? 3 : 0), { p, bolts: Math.round(c.total * p / 100) }); }
  return l;
}
/* taste: { kind: [shown, taken, taken today] }, last: the last two kinds shown, cold: how many were passed over in a row.
   What a player likes comes a little more often, the same thing does not come twice in a row unless it is really needed, and somebody who keeps passing sees only the useful ones. */
export function pick(c, taste = {}, last = [], cold = 0) {
  const bar = cold >= 8 ? 80 : cold >= 4 ? 66 : 48;
  return rank(c).filter(o => (taste[o.k]?.[2] || 0) < DAY[o.k]).map(o => { const [s, t] = taste[o.k] || [0, 0]; return { ...o, score: o.score * (.8 + .4 * (t + 1) / (s + 2)) - (o.score < 80 ? last[0] === o.k ? 16 : last[1] === o.k ? 6 : 0 : 0) }; }).filter(o => o.score >= bar).sort((a, b) => b.score - a.score)[0] || null;
}
export const blankTaste = () => [0, 0, 0];
