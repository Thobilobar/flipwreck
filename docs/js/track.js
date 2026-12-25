// Track generator: a "turtle" lays road with arcs and lines. Pure.
import { rng } from './rng.js';
const D = Math.PI / 180, BIN = 160;
export function buildTrack(def) {
  const R = rng(def.seed * 7919), rr = (a, b) => a + (b - a) * R();
  const g = [], caves = [], decks = [], crates = [], hazards = [], props = [], pits = [], ceil = [];
  let x = -1600, y = 0, a = 0;
  const put = () => g.push([x, y]);
  const line = (l, st = 60) => { const n = Math.max(1, Math.round(l / st)); for (let i = 0; i < n; i++) { x += Math.cos(a) * l / n; y += Math.sin(a) * l / n; put(); } };
  const arc = (da, r) => { const l = Math.abs(da) * r, n = Math.max(2, Math.round(l / 30)); for (let i = 0; i < n; i++) { a += da / n / 2; x += Math.cos(a) * l / n; y += Math.sin(a) * l / n; a += da / n / 2; put(); } };
  const level = (r = 420) => { if (Math.abs(a) > .001) arc(-a, r); a = 0; };
  // Pull the road back toward sea level so long tracks don't drift away
  const bias = () => Math.max(-1, Math.min(1, -y / 1600));
  put();
  line(1600 + 900);
  const crate = (cx, cy, k) => crates.push({ x: cx, y: cy, k: k || ['cash', 'cash', 'ammo', 'repair', 'missile', 'cash'][Math.floor(R() * 6)] });
  const P = {
    roll() { const n = 2 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { const s = rr(20, 34) * D, r = rr(400, 600); arc(-s, r); arc(2 * s, r); arc(-s, r); } line(rr(120, 260)); },
    kick() { const s = rr(32, 48) * D; arc(-s, 560); line(110); const lx = x, ly = y; const h = rr(130, 330) + Math.max(0, bias()) * 160; a = 84 * D; line(h, 50); a = rr(10, 20) * D; line(rr(520, 820)); level(700);
      if (R() < .75) crate(lx + 380, ly - rr(150, 260)); if (R() < .4) crate(lx + 640, ly - rr(60, 160)); },
    bowl() { const s = rr(34, 50) * D, r = rr(520, 760); arc(s, 480); line(rr(60, 260)); arc(-2 * s, r); if (R() < .6) crate(x + 170, y - 260); line(50); a = 80 * D; line(rr(50, 130), 40); a = 8 * D; line(420); level(); },
    wall() { arc(-66 * D, 560); line(60); const lx = x, ly = y; a = 0; line(640); crate(lx + 330, ly - rr(260, 380), 'cash'); a = 0; arc(28 * D, 520); line(rr(200, 420)); level(); },
    drop() { line(200); arc(14 * D, 500); arc(-22 * D, 500); const lx = x, ly = y; a = 80 * D; line(rr(330, 560), 60); a = 26 * D; line(rr(380, 640)); level(620); crate(lx + 520, ly + 40); },
    cave() { arc(12 * D, 600); level(600); const i0 = g.length - 1, x0 = x; const n = 2 + Math.floor(R() * 2); for (let i = 0; i < n; i++) { const s = rr(10, 20) * D, r = rr(500, 700); const u = R() < .5 ? 1 : -1; arc(s * u, r); arc(-2 * s * u, r); arc(s * u, r); line(rr(60, 200)); if (R() < .6) crate(x, y - rr(60, 150)); }
      const pts = g.slice(i0).filter((p, i) => i % 3 === 0); const c = pts.map(([px, py], i) => [px, py - 390 - 50 * Math.sin(i * 1.7) - (i === 0 || i === pts.length - 1 ? 60 : 0)]); if (c.length > 2) { ceil.push(c.reverse()); caves.push({ x0, x1: x }); } },
    deck() { arc(-20 * D, 520); line(70); const lx = x, ly = y; a = 70 * D; line(160, 50); a = 0; const len = rr(1200, 2100); const by = y; line(len); const dy = ly - 60;
      decks.push({ x0: lx + 210, x1: lx + 210 + len - 520, y: dy }); for (let k = 0; k < 3; k++) if (R() < .8) crate(lx + 420 + k * (len - 800) / 3, dy - 70, ['cash', 'repair', 'missile'][k]); if (R() < .6) crate(lx + len * .5, by - 60, 'ammo'); },
    pit() { arc(-30 * D, 560); line(60); const lx = x, ly = y; const w = rr(420, 560); a = 88 * D; line(620, 80); a = 0; line(w - 60, 80); const px = x; a = -86 * D; line(480, 80); a = 4 * D; pits.push({ x0: lx + 5, x1: px + 40, y: y + 170, out: x + 260 }); line(500); level(); crate(lx + w / 2, ly - 190, 'cash'); },
  };
  const bag = []; for (const k in def.mix) for (let i = 0; i < def.mix[k]; i++) bag.push(k);
  let deckN = [], last = '';
  while (x < def.len - 1700) {
    if (!deckN.length) { deckN = bag.slice(); for (let i = deckN.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [deckN[i], deckN[j]] = [deckN[j], deckN[i]]; } }
    let i = 0; const b = bias();
    // prefer climbs when low, drops when high; avoid repeats
    for (let t = 0; t < deckN.length; t++) { const k = deckN[t]; if (k === last && deckN.length > 1) continue; if (b < -.35 && (k === 'wall')) { i = t; break; } if (b > .35 && (k === 'drop')) { i = t; break; } if (k !== last) { i = t; if (Math.abs(b) < .35) break; } }
    const k = deckN.splice(i, 1)[0]; last = k; const x0 = x;
    P[k]();
    const c = rr(-1, 1) * 8 * D - bias() * -7 * D * (y > 0 ? -1 : 1) * 0;
    // gentle connector that steers height back toward zero
    const s = Math.max(-16, Math.min(16, c / D + (y > 0 ? -1 : 1) * Math.min(14, Math.abs(y) / 90))) * D;
    arc(s, 600); line(rr(160, 420)); level(600);
    if (k !== 'pit' && k !== 'cave' && R() < .3 + .12 * def.tier) hazards.push({ x: x - 120, k: R() < .5 ? 'barrel' : 'planks' });
  }
  line(900); const finish = x; line(2600);
  // props along the ground
  const kinds = 7; for (let px = -1200; px < finish + 1500; px += rr(520, 1250)) { if (Math.abs(px) < 420 || Math.abs(px - finish) < 420 || pits.some(p => px > p.x0 - 200 && px < p.x1 + 200) || caves.some(c => px > c.x0 - 150 && px < c.x1 + 150)) continue; props.push({ x: px, k: Math.floor(R() * kinds), s: rr(.8, 1.25), f: R() < .5, back: R() < .8 }); }
  return finishTrack({ id: def.id, env: def.env, len: finish, g, ceil, decks, caves, pits, crates, hazards, props });
}
function finishTrack(t) {
  const segs = [], bins = new Map();
  const add = (ax, ay, bx, by, k) => { const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy); if (l < .01) return; const i = segs.length; segs.push({ ax, ay, bx, by, dx: dx / l, dy: dy / l, l, nx: dy / l, ny: -dx / l, k }); for (let b = Math.floor((Math.min(ax, bx) - 40) / BIN); b <= Math.floor((Math.max(ax, bx) + 40) / BIN); b++) { let q = bins.get(b); if (!q) bins.set(b, q = []); q.push(i); } };
  for (let i = 1; i < t.g.length; i++) add(...t.g[i - 1], ...t.g[i], 0);
  for (const c of t.ceil) for (let i = 1; i < c.length; i++) add(...c[i - 1], ...c[i], 1);
  for (const d of t.decks) for (let x = d.x0; x < d.x1; x += 150) add(x, d.y, Math.min(d.x1, x + 150), d.y, 2);
  t.segs = segs; t.bins = bins; t.bin = BIN;
  // ground height lookup
  t.gi = x => { let lo = 0, hi = t.g.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (t.g[m][0] <= x) lo = m; else hi = m; } return lo; };
  t.gy = x => { const i = t.gi(x), a = t.g[i], b = t.g[i + 1] || a; const w = b[0] - a[0]; return w < .01 ? Math.min(a[1], b[1]) : a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / w)); };
  t.slope = x => { const i = t.gi(x), a = t.g[i], b = t.g[i + 1] || a; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  for (const h of t.hazards) h.y = t.gy(h.x);
  return t;
}
