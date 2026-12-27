// The Endless Road: one road after another, a little harder each time, three hearts. Pure functions: the same run always gives the same roads.
import { TRACKS, BOSSES, bossTrack } from './data.js';
import { rng } from './rng.js';
export const HEARTS = 3, LIFE = 15, NEXT_BOSS = 5; // LIFE: cores for the one extra heart of a run
const TWISTS = ['burn', 'pellet', 'heavy', 'longshot', 'jolt', 'sprint', 'acid', 'mortar', 'bare'];
const mix = (a, seed) => { const R = rng(seed), l = [...a]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
// The rivals start weaker than the car the run began with and gain a little on every road. Upgrades bought on the way count in full.
export const needAt = (n, base) => Math.max(50, Math.round(base - 62 + 7 * (n - 1) + (n % NEXT_BOSS ? 0 : 8)));
export const roadAt = (seed, n, base) => {
  const tier = n < 6 ? 1 : n < 14 ? 2 : 3, need = needAt(n, base), s = (seed + n * 7919) >>> 0, block = Math.floor((n - 1) / NEXT_BOSS), k = (n - 1) % NEXT_BOSS;
  if (k === NEXT_BOSS - 1) { const boss = BOSSES[block % BOSSES.length]; return { end: n, boss, track: bossTrack(boss, block).id, mode: 'race', tier, seed: s, need }; }
  const pool = TRACKS.filter(t => n > 5 || t.tier < 3), tr = mix(pool, seed + block * 101)[k], tw = mix(TWISTS, seed + Math.floor(block / 4) * 57)[(block % 4) * 2 + (k >> 1)]; // plain, twist, plain, twist, boss
  return { end: n, track: tr.id, mode: k % 2 ? tw : 'race', tier, seed: s, need };
};
// what counts as getting through: the top three, or being ahead of the boss
export const through = (ev, st) => ev.boss ? st.findIndex(q => q.me) < st.findIndex(q => q.boss) : st.findIndex(q => q.me) < 3;
// a crate on every fifth road. The big one is only for roads never reached before
export const crateAt = (n, best) => n % NEXT_BOSS ? null : n > best ? { bolts: 1, cores: 8 } : { bolts: .3, cores: 0 };
