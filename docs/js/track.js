// Track generator: a "turtle" lays road with arcs and lines. Pure.
// Shapes are sized for cruise speeds near 1700 units/s and jumps of 2 to 3.5 seconds.
import { rng } from './rng.js';
import { G } from './car.js';
const D = Math.PI / 180, BIN = 200;
export function buildTrack(def) {
  const R = rng(def.seed * 7919), rr = (a, b) => a + (b - a) * R(), chance = p => R() < p;
  const g = [], caves = [], decks = [], crates = [], hazards = [], props = [], pits = [], ceil = [], signs = [], rocks = [], rings = [], spires = [], falls = [], farms = [], hairpins = [], logs = [];
  let x = -2600, y = 0, a = 0, out = g;
  const put = () => out.push([x, y]);
  const line = (l, st = 90) => { const n = Math.max(1, Math.round(l / st)); for (let i = 0; i < n; i++) { x += Math.cos(a) * l / n; y += Math.sin(a) * l / n; put(); } };
  const arc = (da, r) => { const l = Math.abs(da) * r, n = Math.max(2, Math.round(l / 70)); for (let i = 0; i < n; i++) { a += da / n / 2; x += Math.cos(a) * l / n; y += Math.sin(a) * l / n; a += da / n / 2; put(); } };
  const level = (r = 2200) => { if (Math.abs(a) > .001) arc(-a, r); a = 0; };
  const bias = () => Math.max(-1, Math.min(1, -y / 3200)); // >0 when the road is high
  const crate = (cx, cy) => crates.push({ x: cx, y: cy });
  // crates sit on the flight path of a car that leaves the lip at speed v
  const flight = (n, v = 1650, t0 = .55, gap = .45) => { if (out === g && chance(.6)) signs.push({ x: x - 260 }); const cx = x, cy = y, ca = a; for (let i = 0; i < n; i++) { const t = t0 + i * gap; crate(cx + Math.cos(ca) * v * t, cy - 40 + Math.sin(ca) * v * t + G * t * t / 2); } };
  // a second road above or beside the ground, built with the same pen
  let d0 = 0; const deck = (kind, f) => { const s = [x, y, a]; d0 = x; const pts = []; out = pts; f(pts); out = g; const d = { k: kind, pts, x0: pts[0][0], x1: pts[pts.length - 1][0] }; decks.push(d); [x, y, a] = s; if (kind === 'wood') { d.tiles = pts.slice(1).map((p, i) => ({ x0: pts[i][0], x1: p[0], y: (pts[i][1] + p[1]) / 2, t: 0, at: 0, off: false })); } return d; };
  const cliff = (h, da = 84) => { a = da * D; line(h, 80); };
  put(); line(2600 + 1500);
  // points on a circle; angle 90 = bottom, going down in value = the way a car runs round the inside
  const round = (cx, cy, q, a0, a1, st = 9) => { const n = Math.max(2, Math.round(Math.abs(a1 - a0) / st)), o = []; for (let i = 0; i <= n; i++) { const f = (a0 + (a1 - a0) * i / n) * D; o.push([cx + Math.cos(f) * q, cy + Math.sin(f) * q]); } return o; };
  const needle = (deg, r1, h, r2) => { const x0 = x, s = deg * D; arc(-s, r1); line(h, 60); const tx = x, ty = y, v = 1560, vx = v * Math.cos(s), vy = -v * Math.sin(s); for (const q of [.5, 1.05, 1.7]) if (chance(.75)) crate(tx + vx * q, ty - 30 + vy * q + G * q * q / 2); arc(2 * s, 60); line(h, 60); arc(-s, r2); a = 0; spires.push({ x0: x0 - 500, x: tx + 40, y: ty, out: Math.max(tx + 1500, x + 80) }); };
  const P = {
    // A sharp crest under an open ring. Fast cars fly off the crest into the ring; slow ones roll over the crest below it.
    ring() { level(3000); line(300); const s = rr(38, 43) * D, q = rr(285, 345), th = 74; arc(-s, 1500); line(rr(620, 900)); const lx = x, ly = y, v = 1430, dx = 600 + q * .35, T = dx / (v * Math.cos(s)), up = v * Math.sin(s) - G * T, f = 90 - Math.atan2(up, v * Math.cos(s)) / D, px = lx + dx, py = ly - v * Math.sin(s) * T + G * T * T / 2 + 12; const cx = px - Math.cos(f * D) * q, cy = py - Math.sin(f * D) * q, a0 = f + 14, a1 = -rr(200, 208);
      rocks.push({ kind: 'ring', inner: round(cx, cy, q, a0, a1), shell: round(cx, cy, q + th, a1 - 2, a0 + 2) }); rings.push({ x: cx, y: cy, r: q, a0, a1 }); crate(cx, cy - q * .35); if (chance(.6)) crate(cx + q * .3, cy + q * .2); a = 3 * D; line(dx + q + 900); level(3000); a = rr(9, 16) * D; line(rr(1300, 2000)); level(3600); line(500); },
    // A shaft with a round pocket on the far side. Fast cars clear the gap, run up the wall and over the roof of the pocket, then drop in. Slow ones just drop in.
    pocket() { arc(rr(9, 13) * D, 3000); line(300); const i0 = g.length - 1, sx = x, sy = y; line(rr(1500, 1900)); const lx = x, ly = y, sl = a, gapW = rr(330, 390), q = rr(225, 260), fx = lx + gapW, fy = ly + 66 + gapW * Math.tan(a) * .5; a = 77 * D; line(1250, 90); arc(-a, 800); level(); const low = y; line(1400);
      const cx = fx + 170, cy = fy - q, end = -152, L = 1150, top = cy - q - 150, inner = [[fx, fy], [fx + 80, fy], ...round(cx, cy, q, 90, end)], tip = inner[inner.length - 1];
      // roof of the tunnel, right to left, then the top of the rock: a second road for anyone who flies over
      const roof = [[tip[0] - 30, tip[1] - 46]]; for (let u = lx - 120; u > sx + 60; u -= 210) roof.push([u, ly + (u - lx) * Math.tan(sl) - 425 - 34 * Math.sin(u * .013)]); const e = roof[roof.length - 1];
      const shell = [...roof, [e[0] - 170, e[1] - 60], [e[0] - 150, e[1] - 95], [e[0] + 500, Math.min(e[1] - 150, top - 120)], [cx - 200, top - 40], [cx + 300, top + 30], [cx + L - 200, top + 190], [cx + L, top + 270], [cx + L + 20, top + 340], [cx + L - 60, low - 640], [cx + L - 420, low - 560], [cx + 460, low - 540], [fx + 420, low - 600], [fx + 250, fy + 420], [fx + 110, fy + 200], [fx + 18, fy + 30]];
      const back = [...roof.slice().reverse(), ...inner.slice().reverse(), [fx + 110, fy + 200], [fx + 250, fy + 420], [fx + 420, low - 600], [cx + 460, low - 540], [cx + L - 60, low - 640], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => [cx + L - 56 + 26 * Math.sin(k * 2.4 + cx) + 40 * Math.sin(k * .314), low - 640 + 67 * k]), [cx + L - 40, low + 30], ...g.slice(i0 + 1).filter(p => p[0] < cx + L - 60).reverse().map(p => [p[0], p[1] + 24])];
      rocks.push({ kind: 'pocket', inner, shell, back }); rings.push({ x: cx, y: cy, r: q, a0: 90, a1: end }); crate(cx, cy); crate(cx + 500, top - 60); caves.push({ x0: sx, x1: cx + L, open: true }); line(700); },
    // A needle hill: steep enough for seconds of air, open enough that speed also becomes distance.
    spire() { level(2600); line(700); needle(rr(60, 65), rr(760, 900), rr(200, 420), rr(900, 1100)); line(rr(1500, 2100)); },
    // three needles with bowls between them: land in a bowl, let the flips refill the bottle, fly over the next one
    teeth() { level(2600); line(500); const n = def.tier > 1 ? 3 : 2, s = rr(56, 60); for (let i = 0; i < n; i++) { needle(s, rr(700, 780), rr(150, 300), rr(860, 960)); line(i < n - 1 ? rr(700, 1000) : rr(1300, 1800)); } },
    // a climb broken by ledges; every ledge pops the car off the road
    steps() { arc(-rr(20, 26) * D, 2000); const s = a, n = 3 + Math.floor(R() * 2); for (let i = 0; i < n; i++) { line(rr(520, 760)); if (chance(.4)) crate(x + 260, y - 190); a = 58 * D; line(rr(48, 72), 40); a = s; } line(500); arc(rr(30, 38) * D, 2600); line(rr(900, 1500)); level(3200); },
    // a blunt tower under a great dome: ride the inside of the dome, or hit it
    dome() { level(2600); arc(-57 * D, 1200); line(rr(420, 620)); const lx = x, ly = y; arc(-a, 70); a = 0; line(230); arc(60 * D, 70); line(rr(620, 820)); arc(-a, 1250); a = 0; const low = y; line(1900); const q = rr(900, 1040), cx = lx + 520, cy = ly - 260, a0 = 24, a1 = -148, inner = round(cx, cy, q, a0, a1, 7), sh = round(cx, cy, q + 210, a1 - 3, a0 + 2, 7); rocks.push({ kind: 'ring', wide: true, inner, shell: sh }); rings.push({ x: cx, y: cy, r: q, a0, a1 }); crate(lx + 150, ly - 420); crate(cx + 260, cy - 420); crate(cx + 500, cy + 60); },
    // a long fall down a rock face into a wide bend
    plunge() { line(200); arc(-7 * D, 2600); arc(27 * D, 900); if (chance(.7)) flight(2, 1500, .5, .4); arc(57 * D, 330); line(rr(900, 1500), 100); arc(-a + 4 * D, rr(850, 1150)); level(3000); line(900); },
    // long sweeping hills a car can hug at full speed (radius near v*v/G)
    roll() { const n = 2 + Math.floor(R() * 2); for (let i = 0; i < n; i++) { const s = rr(8, 15) * D, r = rr(4600, 7000); arc(-s, 2600); if (chance(.35)) crate(x + r * s, y - r * (1 - Math.cos(s)) - rr(100, 200)); arc(2 * s, r); arc(-s, 2600); } line(rr(200, 700)); },
    flow() { const s = rr(26, 40) * D; arc(-s, 2000); line(rr(700, 1500)); arc(s + rr(18, 28) * D, rr(2400, 3400)); line(rr(700, 1400)); level(3200); line(300); if (chance(.5)) crate(x, y - 90); },
    dash() { const n = 2 + Math.floor(R() * 2); for (let i = 0; i < n; i++) { const s = rr(3, 7) * D * (chance(.5) ? 1 : -1); arc(s, 6500); line(rr(300, 900)); arc(-s, 6500); if (chance(.5)) { crate(x - 200, y - 85); } } },
    mesa() { arc(-54 * D, 1000); line(rr(260, 420)); const ty = y; arc(-a, 90); crate(x + 250, ty - rr(260, 420)); line(rr(420, 800)); a = 58 * D; line(rr(300, 460)); level(1500); line(700); },
    trestle() { arc(-7 * D, 4000); line(200); const len = rr(4200, 7000); const d = deck('wood', () => { a = -12 * D; put(); arc(-9 * D, 2200); line(900); arc(a * -1, 3600); while (x - d0 < len) { const s = rr(2, 5) * D * (chance(.5) ? 1 : -1); arc(s, 6500); arc(-s, 6500); if (chance(.6)) crate(x, y - 85); } arc(-14 * D, 2200); line(150); flight(1); }); arc(20 * D, 2600); line(300); level(2600); while (x < d.x1 - 300) { const s = rr(3, 7) * D * (chance(.5) ? 1 : -1); arc(s, 4500); arc(-2 * s, 5000); arc(s, 4500); if (chance(.4)) crate(x, y - 85); } line(1200); },
    kick() { arc(-rr(24, 36) * D, 1500); line(150); flight(1 + Math.floor(R() * 3)); if (chance(.4)) prop('stack', x - 700); cliff(rr(260, 560) + Math.max(0, bias()) * 300); a = rr(12, 20) * D; line(rr(2000, 3000)); level(4000); line(rr(400, 1100)); },
    ramp() { line(500); const wx = x; deck('wood', () => { a = 0; put(); arc(-rr(20, 27) * D, 1100); line(240); if (chance(.8)) flight(2, 1600); }); line(rr(3000, 4000)); if (chance(.5)) hazards.push({ x: wx + 1500, k: 'barrel' }, { x: wx + 1570, k: 'barrel' }, { x: wx + 1640, k: 'barrel' }); },
    peak() { arc(-rr(36, 46) * D, 1500); line(rr(300, 700)); flight(2, 1350, .7, .5); a = rr(48, 56) * D; line(rr(1000, 1500)); arc(-a, 2700); line(rr(800, 1600)); },
    bowl() { const s = rr(26, 40) * D; arc(s, 1700); line(rr(200, 700)); arc(-s - rr(24, 34) * D, 1900); line(120); flight(1 + Math.floor(R() * 2)); cliff(rr(180, 380)); a = 13 * D; line(2300); level(4000); line(500); },
    wall() { arc(-rr(45, 51) * D, 1400); line(rr(500, 950)); const ty = y; arc(-a, 170); a = 0; crate(x + 500, ty - rr(330, 520)); line(rr(1700, 2600)); if (chance(.6)) props.push({ x: x - 900, k: 'stack', s: 1 }); },
    drop() { line(300); arc(10 * D, 1500); arc(-22 * D, 1300); flight(1); cliff(rr(600, 1100)); a = rr(26, 34) * D; line(rr(1300, 2100)); level(3400); line(rr(300, 900)); },
    cave() { arc(9 * D, 2200); level(2200); const i0 = g.length - 1, x0 = x, n = 3 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { const s = rr(4, 9) * D * (chance(.5) ? 1 : -1), r = rr(4200, 6000); arc(s, r); arc(-2 * s, r); arc(s, r); if (chance(.7)) crate(x, y - rr(90, 260)); line(rr(300, 700)); if (i === 1 && def.tier > 1) bridge(rr(2200, 3000)); }
      const pts = g.slice(i0).filter((p, i) => i % 3 === 0), top = Math.min(...pts.map(p => p[1])); let last = null; const c = []; pts.forEach(([px, py], i) => { if (pits.some(p => px > p.x0 - 20 && px < p.x1 + 20)) { if (last != null) c.push([px, last]); return; } const v = py - 470 - 55 * Math.sin(i * 1.7) - (i === 0 || i === pts.length - 1 ? 90 : 0); last = v; c.push([px, v]); }); if (c.length > 2) { ceil.push(c.reverse()); caves.push({ x0, x1: x }); } },
    stack() { arc(-20 * D, 1500); line(220); const lx = x, ly = y, len = rr(3600, 6000); const d = deck('rock', () => { x = lx + 950; y = ly - 190; a = 6 * D; put(); level(2600); while (x < lx + len) { const s = rr(5, 10) * D, r = rr(4000, 5500); arc(-s, r); if (chance(.7)) crate(x + 200, y - rr(110, 230)); arc(2 * s, r); arc(-s, r); } a = -12 * D; line(260); flight(1); }); if (chance(.65)) for (const [u, v] of [[290, 130], [430, 260], [560, 370]]) crate(lx + u, ly + v); /* only a car that brakes at the lip falls through these */ cliff(470, 78); a = 12 * D; line(420); level(1600); while (x < d.x1 - 500) { const s = rr(3, 6) * D * (chance(.5) ? 1 : -1); arc(s, 4500); arc(-2 * s, 4500); arc(s, 4500); if (chance(.6)) crate(x, y - 90); if (y - ly < 560) { arc(8 * D, 2000); level(2000); } } line(1500); },
    islands() { arc(-18 * D, 1500); line(180); const lx = x, ly = y; let cx = x + rr(650, 850), cy = y - 60; const n = 2 + Math.floor(R() * 2); for (let i = 0; i < n; i++) { const L = rr(1100, 1700); const d = deck('rock', () => { x = cx; y = cy; a = 4 * D; put(); arc(4 * D, 1800); line(L - 900); arc(-31 * D, 1500); line(100); flight(1); }); const e = d.pts[d.pts.length - 1]; cx = e[0] + rr(620, 880); cy = e[1] + rr(-40, 130); } cliff(rr(850, 1100)); a = 8 * D; line(600); level(2000); while (x < cx) { arc(-6 * D, 2400); arc(12 * D, 2400); arc(-6 * D, 2400); if (chance(.35)) crate(x, y - 90); } line(900); },
    pit() { arc(-24 * D, 1500); line(130); const w = rr(950, 1350); flight(1, 1600, w / 2900); gap(w, 110); line(1100); level(2400); },
    // tank farm: a steel half-ramp on gas tanks, then a tent of steel. A good jump off the first lands on the far slope of the second.
    farm() { level(3000); line(500); const y0 = y, s = rr(21, 25) * D, half = rr(520, 700); const d = deck('steel', () => { a = 0; put(); arc(-s, 900); line(half); flight(2, 1600, .4, .4); }); line(d.x1 - x + rr(1000, 1300)); farms.push([d.x0, d.x1]); this.tent(y0); },
    tent() { level(3000); line(500); const y0 = y, s = rr(22, 27) * D, r = 900, drop = r * (1 - Math.cos(s)); const d = deck('steel', () => { a = 0; put(); arc(-s, r); line(rr(520, 720)); crate(x + 160, y - rr(230, 330)); arc(2 * s, 380); while (y < y0 - drop - 30) line(60); arc(-s, r); x += 40; y = y0 - 1; put(); }); farms.push([d.x0, d.x1]); if (chance(.6)) crate((d.x0 + d.x1) / 2, y0 - 70); line(d.x1 - x + 900); },
    // Switchback: the road curls right over into a ceiling, so every car leaves it flat and drops onto the shelf below, backwards.
    // A bent wall at the far end turns it round; the kicker at the near end throws it up over the curl, onto the road on top.
    hairpin() { level(3000); line(300); arc(15 * D, 4800); line(rr(900, 1100)); level(2600); line(1500); const X0 = x; line(rr(2900, 3100)); const q = rr(400, 425), fx = x, fy = y + 3, cx = fx, cy = fy - q, inner = round(cx, cy, q, 90, -84, 6), t0 = inner[inner.length - 1], tip = [t0[0] - 150, t0[1] - 150 * Math.tan((6) * D)]; inner.push(tip); const wx = cx + q + 70, top = tip[1] - 92;
      line(wx - x); a = -87 * D; line(y - top, 90); const wt = x; a = 0; y = top; put(); line(rr(900, 1200)); const ex = x, ey = y;
      const lid = [[tip[0] + 18, top + 8]]; for (let u = tip[0] + 110; u < wt - 40; u += 90) lid.push([u, top]); lid.push([wt + 6, top]);
      rocks.push({ kind: 'curl', lid, hide: [fx + 8, wt - 1], inner, shell: [[tip[0] - 24, tip[1] - 44], [tip[0] + 30, top], [wt + 4, top], [wt + 30, top + 60], [wx + 60, fy - 60], [wx + 40, fy + 170], [fx + 60, fy + 170], [fx + 6, fy + 60]] });
      const sy = tip[1] + rr(310, 330), len = rr(2100, 2250), r = 280, lip = tip[0] - rr(520, 560), bx = lip - len;
      const d = deck('rock', () => { x = bx - 6; y = sy; a = 0; put(); while (x < lip - 420) line(Math.min(200, lip - 420 - x), 100); arc(-40 * D, 560); line(60, 60); }), e = d.pts[d.pts.length - 1];
      rocks.push({ kind: 'curl', inner: round(bx, sy - r, r, 204, 90, 8), shell: [[bx + 4, sy + 70], ...round(bx, sy - r, r + 84, 96, 202, 12)] });
      for (const [u, v] of [[190, -190], [430, -290], [700, -330]]) if (chance(.8)) crate(e[0] + u, e[1] + v); crate(bx + 760, sy - 86); if (chance(.6)) crate(cx, cy); spires.push({ x0: Math.min(X0, bx - r - 90), x: wt + 40, y: top, out: wt + 380 }); hairpins.push({ x0: bx - r - 90, x1: wt, sx: lip, sy, bx, top }); [x, y] = [ex, ey]; a = 0; line(300); arc(rr(6, 11) * D, 3600); line(rr(700, 1300)); level(3600); },
    // a huge hollow trunk or pipe across the road: drive in at one end, burst out through the boards at the other
    log() { level(3400); line(600); const x0 = x; const len = rr(760, 1050); a = rr(-9, 7) * D; const s = a; line(len); logs.push({ x0, x1: x, a: s }); hazards.push({ x: x - 12, k: 'planks', big: 1 }); if (chance(.7)) crate((x0 + x) / 2, (g[g.length - 1][1] + y0of(x0)) / 2 - 85); line(260); level(3400); line(500); },
    bridge() { line(400); bridge(rr(2600, 3800)); line(500); },
  };
  const y0of = px => { for (let i = g.length - 1; i >= 0; i--) if (g[i][0] <= px) return g[i][1]; return y; };
  const prop = (k, px) => props.push({ x: px, k, s: 1 });
  const gap = (w, dn) => { const lx = x, ly = y; a = 88 * D; line(1100, 160); a = 0; line(w - 80, 160); a = -88 * D; line(1100 - dn, 160); a = 6 * D; pits.push({ x0: lx + 6, x1: x + 30, y: ly + 520, out: x + 500 }); return lx; };
  // planks that hold a car for a moment, then fall into the pit
  const bridge = len => { level(1800); const lx = x, ly = y; const d = deck('break', () => { a = 0; const n = Math.round(len / 130); for (let i = 0; i <= n; i++) { out.push([lx - 20 + (len + 40) * i / n, ly + Math.sin(Math.PI * i / n) * 22]); } }); d.tiles = d.pts.slice(1).map((p, i) => ({ x0: d.pts[i][0], x1: p[0], y: (d.pts[i][1] + p[1]) / 2, t: 0, off: false, rot: true })); gap(len, 0); a = 0; y = ly; put(); };
  const bag = []; for (const k in def.mix) for (let i = 0; i < def.mix[k]; i++) bag.push(k);
  let q = [], last = ''; const up = { wall: 1, steps: .9, ring: .4, teeth: .3, peak: .3, mesa: .1, hairpin: .5 }, down = { drop: 1, dome: .3, plunge: 1.1, pocket: 1.1, kick: .5, bowl: .4, islands: 1, stack: .7 };
  P.dash(); P[def.mix.roll ? 'roll' : 'flow'](); // every race opens on a stretch where the pack can fight
  // the big set pieces of a road always get their place, spread along it; the rest is shuffled in between
  const star = ['ring', 'spire', 'teeth', 'dome', 'pocket', 'plunge', 'farm', 'tent', 'hairpin', 'log'].filter(k => def.mix[k]); for (let i = star.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [star[i], star[j]] = [star[j], star[i]]; }
  for (const k of star) bag.splice(bag.indexOf(k), 1); const stars = star.length;
  while (x < def.len - 3200) {
    if (star.length && x > def.len * (.1 + .78 * (stars - star.length) / stars)) { const b = bias(); let i = 0, best = -9; star.forEach((k, j) => { const s = ((down[k] || 0) - (up[k] || 0)) * b * 2 - j * .12; if (s > best) { best = s; i = j; } }); last = star.splice(i, 1)[0]; P[last](); arc(Math.max(-20, Math.min(20, rr(-6, 6) + bias() * 13)) * D, 4200); line(rr(300, 1100)); level(4200); continue; }
    if (!q.length) { q = bag.slice(); for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } }
    let i = 0, best = -9; const b = bias(); // climb when low, drop when high, avoid repeats
    q.slice(0, 6).forEach((k, j) => { const s = (down[k] || 0) * b * 2 - (up[k] || 0) * b * 2 - (k === last ? 1.5 : 0) - j * .12; if (s > best) { best = s; i = j; } });
    const k = q.splice(i, 1)[0]; last = k; P[k]();
    const s = Math.max(-20, Math.min(20, rr(-6, 6) - b * -13 * 1)) * D; // connector steers back to sea level
    arc(s, 4200); line(rr(300, 1100)); level(4200);
    if (!pits.some(p => Math.abs(p.x1 - x) < 900) && chance(.22 + .1 * def.tier)) hazards.push({ x: x - 200, k: chance(.5) ? 'barrel' : 'planks' });
  }
  // water, slag or sand pouring over the road
  { let last = 6000; for (const h of hazards) if (h.x - last > 14000 && falls.length < 5 && !farms.some(f => h.x > f[0] + 900 && h.x < f[1] + 2100) && !logs.some(f => h.x > f.x0 + 900 && h.x < f.x1 + 1900)) { falls.push({ x: h.x - 1500, w: rr(120, 230) }); last = h.x; } }
  line(1700); const finish = x; line(13000);
  for (let px = -2000; px < finish + 3200; px += rr(620, 1700)) { if (Math.abs(px) < 520 || px < -900 || Math.abs(px - finish) < 520 || spires.some(p => px > p.x0 - 200 && px < p.x + 1300) || pits.some(p => px > p.x0 - 260 && px < p.x1 + 260) || caves.some(c => px > c.x0 - 200 && px < c.x1 + 200) || rings.some(c => Math.abs(px - c.x) < c.r + 700) || farms.some(f => px > f[0] - 150 && px < f[1] + 150) || logs.some(f => px > f.x0 - 260 && px < f.x1 + 260) || hairpins.some(f => px > f.x0 - 200 && px < f.x1 + 200)) continue; props.push({ x: px, k: Math.floor(R() * 7), s: rr(.9, 1.7), f: chance(.5), back: chance(.8) }); }
  return finishTrack({ id: def.id, env: def.env, len: finish, g, ceil, decks, caves, pits, crates: crates.filter(c => c.x < finish - 500), hazards, props, signs, rocks, rings, spires, falls, hairpins, logs });
}
const at = (g, x) => { let lo = 0, hi = g.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (g[m][0] <= x) lo = m; else hi = m; } return lo; };
const yAt = (g, x) => { const i = at(g, x), a = g[i], b = g[i + 1] || a, w = b[0] - a[0]; return w < .01 ? Math.min(a[1], b[1]) : a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / w)); };
const sAt = (g, x) => { const i = at(g, x), a = g[i], b = g[i + 1] || a; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
function finishTrack(t) {
  const segs = [], bins = new Map();
  const add = (ax, ay, bx, by, k, o = null) => { const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy); if (l < .01) return; const i = segs.length; segs.push({ ax, ay, bx, by, dx: dx / l, dy: dy / l, l, nx: dy / l, ny: -dx / l, k, o }); for (let b = Math.floor((Math.min(ax, bx) - 40) / BIN); b <= Math.floor((Math.max(ax, bx) + 40) / BIN); b++) { let q = bins.get(b); if (!q) bins.set(b, q = []); q.push(i); } };
  for (let i = 1; i < t.g.length; i++) add(...t.g[i - 1], ...t.g[i], 0);
  for (const c of t.ceil) for (let i = 1; i < c.length; i++) add(...c[i - 1], ...c[i], 1);
  for (const d of t.decks) for (let i = 1; i < d.pts.length; i++) add(...d.pts[i - 1], ...d.pts[i], 2, d.tiles ? d.tiles[i - 1] : null);
  for (const q of t.rocks) { const p = [...q.inner, ...q.shell]; q.path = p; q.x0 = Math.min(...p.map(v => v[0])); q.x1 = Math.max(...p.map(v => v[0])); for (let i = 0; i < p.length; i++) add(...p[i], ...p[(i + 1) % p.length], 3); }
  for (const d of t.decks) if (d.k === 'rock') add(d.x0, d.pts[0][1] + 120, d.x0, d.pts[0][1] + 6, 3); // the end of a shelf is solid
  t.inRing = (q, f) => { let a = f / D; while (a > q.a0) a -= 360; while (a <= q.a0 - 360) a += 360; return a >= q.a1; };
  t.segs = segs; t.bins = bins; t.bin = BIN;
  t.gi = x => at(t.g, x); t.gy = x => yAt(t.g, x); t.slope = x => sAt(t.g, x);
  t.deckY = (d, x) => yAt(d.pts, x); t.deckSlope = (d, x) => sAt(d.pts, x);
  // highest road under a point: ground or deck
  t.floor = (x, y) => { let g = t.gy(x); for (const d of t.decks) if (x > d.x0 && x < d.x1) { const v = yAt(d.pts, x); if (v < g && v > y - 20) g = v; } return g; };
  t.reset = () => { for (const d of t.decks) if (d.tiles) for (const q of d.tiles) { q.t = 0; q.at = 0; q.off = false; } };
  for (const h of t.hazards) h.y = t.gy(h.x); for (const q of t.signs) q.y = t.gy(q.x) + 8; t.falls = t.falls.filter(q => !t.rocks.some(o => q.x > o.x0 - 200 && q.x < o.x1 + 200) && !t.caves.some(c => q.x > c.x0 - 300 && q.x < c.x1 + 300) && !t.spires.some(o => Math.abs(q.x - o.x) < 1600)); for (const q of t.falls) { q.y1 = t.gy(q.x); q.y0 = q.y1 - 1150; }
  return t;
}
