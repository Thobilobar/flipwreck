// Vehicle physics. Pure. y points down, angles clockwise.
// Nothing here knows about "levels" or "upgrades". A car is mass, springs, tyres, an engine, a nitro bottle and a hull.
// Units: one car length = 130, mass 1 = the starter truck. Gravity and speeds were measured from recordings.
import { clamp, wrapPi } from './rng.js';
export const G = 590, SUSP = 9, DRAG = 5e-5;
const K = 420, C = 30, ROLL = 10; // springs per unit of design mass; ROLL = air resistance to spinning
export function makeCar(spec, st) {
  const c = { spec, st, x: 0, y: 0, a: 0, vx: 0, vy: 0, w: 0, px: 0, py: 0, pa: 0, life: 100, alive: true, dead: 0, inv: 0, nos: 0, boostKind: 0, air: 0, spin: 0, flips: 0, ground: false, roofT: 0, stuckT: 0, spinW: 0, burn: 0, burnBy: null, stall: 0, comp: [0, 0], inTurn: 0, inBrake: false, throttle: 1, mu: 1, finish: 0, gs: 0, gu: 0, turns: 0, set: 0, loop: 0 };
  // body points: roof back, roof front, nose, tail
  const h = spec.h; c.body = [[-spec.wb * .62, -h * 1.25], [spec.wb * .35, -h * 1.35], [spec.wb * 1.32, -2], [-spec.wb * 1.35, -4]];
  return c;
}
// Engine: full pull at low revs, fading to nothing at the red line; past it the engine brakes.
// Nitro does two things. On the road it feeds the engine: more pull and higher revs. The flame itself is also a jet:
// off the road it goes on pushing along the nose, so a boosted launch gains distance and height, and the driver aims it.
// It is weaker than gravity: it stretches a flight, it cannot hover.
export const jet = (st, v) => (330 + 380 * (st.nosF - .34)) * clamp((1.25 - v / (st.red * (1 + st.nosR))) * 3, 0, 1);
export const pull = (st, v, nitro, throttle = 1) => { const F = st.F * (nitro ? 1 + st.nosF : 1), red = st.red * (nitro ? 1 + st.nosR : 1); return v > red * .999 ? clamp((red - v) * 2.2 * F / red, -.2 * st.F, 0) : Math.min(F, 2.2 * F * (1 - v / red)) * throttle; };
// Speed at which pull and air resistance balance on the flat.
export function topSpeed(st, nitro = false) { let lo = 0, hi = 6000; for (let i = 0; i < 40; i++) { const v = (lo + hi) / 2; if (pull(st, v, nitro) > DRAG * st.cd * v * v) lo = v; else hi = v; } return lo; }
const ct = { p: 0, nx: 0, ny: 0, k: 0, o: null };
// deepest contact of a circle with one-sided road pieces. k: 0 ground, 1 ceiling, 2 deck (catches from above only), 3 ring and rock walls
function contact(t, x, y, R, vx, vy) {
  ct.p = 0; const q = t.bins.get(Math.floor(x / t.bin)); if (!q) return false;
  for (let j = 0; j < q.length; j++) {
    const s = t.segs[q[j]]; const rx = x - s.ax, ry = y - s.ay; const side = rx * s.nx + ry * s.ny;
    if (side > R || side < (s.k === 2 ? -16 : s.k === 3 ? -34 : -60)) continue; if (s.k === 2 && ((s.o && s.o.off) || vx * s.nx + vy * s.ny > 60)) continue;
    const u = rx * s.dx + ry * s.dy; let p, nx, ny;
    if (u >= 0 && u <= s.l) { p = R - side; nx = s.nx; ny = s.ny; }
    else { if (side < 0) continue; const ex = u < 0 ? rx : x - s.bx, ey = u < 0 ? ry : y - s.by; const d = Math.hypot(ex, ey); if (d > R || d < .01) continue; p = R - d; nx = ex / d; ny = ey / d; }
    if (p > ct.p) { ct.p = p; ct.nx = nx; ct.ny = ny; ct.k = s.k; ct.o = s.o; }
  }
  return ct.p > 0;
}
// A loose round body (barrel) rolling and bouncing over the same road.
export function rollBody(b, t, dt) {
  b.vy += G * dt; const v = Math.hypot(b.vx, b.vy), k = DRAG * v * 1.5 * dt; b.vx -= b.vx * k; b.vy -= b.vy * k; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
  if (contact(t, b.x, b.y, b.r, b.vx, b.vy)) { const { nx, ny, p } = ct; b.x += nx * p; b.y += ny * p; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { const j = -vn * (vn < -160 ? 1.42 : 1); b.vx += nx * j; b.vy += ny * j; } const tx = -ny, ty = nx, slip = b.vx * tx + b.vy * ty - b.w * b.r, f = clamp(-slip / 3, -.9 * G * dt * 3, .9 * G * dt * 3); b.vx += tx * f; b.vy += ty * f; b.w -= 2 * f / b.r; } // friction turns sliding into rolling
}
// ev(type, value) receives: land, flip, loop, crash (value = impact energy), wreck
export function stepCar(c, t, dt, ev) {
  c.px = c.x; c.py = c.y; c.pa = c.a;
  const sp = c.spec, st = c.st, m = st.m, I = st.I, ks = st.m0 / m; let cs = Math.cos(c.a), sn = Math.sin(c.a);
  let ax = 0, ay = G, tq = 0, wheels = 0, side = 0; // accelerations; tq = torque / mass
  if (c.stall > 0) c.stall -= dt;
  const nitro = c.nos > 0 && !c.stall; if (c.nos > 0) c.nos -= dt;
  const v0 = Math.hypot(c.vx, c.vy), air = DRAG * st.cd * v0 / m; ax -= c.vx * air; ay -= c.vy * air; if (st.df) { const d = st.df * v0 * v0 / m; ax -= sn * d; ay += cs * d; } // a wing presses the car down
  const W = [null, null];
  for (let i = 0; i < 2; i++) {
    const lx = i ? sp.wb : -sp.wb, ly = sp.h; const ox = lx * cs - ly * sn, oy = lx * sn + ly * cs;
    const R = sp.r + SUSP; c.comp[i] *= .8;
    if (!contact(t, c.x + ox, c.y + oy, R, c.vx, c.vy)) continue;
    if (ct.o && ct.o.rot && !ct.o.t && c.brk) ct.o.t = .001;
    const { nx, ny } = ct; let p = ct.p; wheels++; side = ct.k; c.gs = Math.atan2(nx, -ny);
    const rx = ox - nx * sp.r, ry = oy - ny * sp.r, rn = rx * ny - ry * nx; // arm to the contact patch
    let vn = (c.vx - c.w * ry) * nx + (c.vy + c.w * rx) * ny, push = 0;
    if (p > SUSP) { const ex = p - SUSP; c.x += nx * ex * .8; c.y += ny * ex * .8; if (vn < 0) { const j = -vn * 1.02 / (1 + rn * rn / I); c.vx += nx * j; c.vy += ny * j; c.w += rn * j / I; push = j / dt; if (-vn > 260) c.hit = Math.max(c.hit || 0, -vn); vn = 0; } p = SUSP; } // bump stop
    c.comp[i] = p;
    const N = Math.max(0, (K * p - C * vn) * ks); ax += nx * N; ay += ny * N; tq += rn * N;
    W[i] = { nx, ny, rx, ry, N: N + Math.min(push, 5 * G) };
  }
  // tyres: the engine's pull is shared between the wheels that touch, and each can only pass on grip x load
  if (wheels) { let F = 0; const load = (W[0] ? W[0].N : 0) + (W[1] ? W[1].N : 0) || 1;
    for (const q of W) { if (!q) continue; const { nx, ny } = q; if (q.N <= 0) continue; let tx = -ny, ty = nx; if (tx * cs + ty * sn < 0) { tx = -tx; ty = -ty; } if (nx * sn - ny * cs <= .25) continue;
      const vt = c.vx * tx + c.vy * ty, lim = st.mu * c.mu * q.N; let f = c.hold ? -vt * 20 : c.inBrake ? -vt * 8 : (c.stall > 0 ? pull(st, Math.max(vt, st.red), false) : pull(st, vt, nitro, c.throttle)) / m; f = clamp(f * q.N / load, -lim, lim); F = Math.max(F, Math.abs(f) >= lim ? 1 : 0); ax += tx * f; ay += ty * f; const hold = clamp(-ty * G * q.N / load, 0, Math.max(0, f)); tq += (q.rx * ty - q.ry * tx) * (hold * .62 + (f - hold) * .06); } // on a wall the car's own weight peels it off; a low engine and soft arms take most of the wheelie on the flat
    c.slip = F; }
  else if (nitro && !c.hold) { const f = jet(st, c.vx * cs + c.vy * sn) / m; ax += cs * f; ay += sn * f; }
  c.vx += ax * dt; c.vy += ay * dt; c.w += tq / I * dt;
  // hull against road
  let body = 0, roof = false;
  for (let i = 0; i < 4; i++) {
    const b = c.body[i], ox = b[0] * cs - b[1] * sn, oy = b[0] * sn + b[1] * cs;
    if (!contact(t, c.x + ox, c.y + oy, 6, c.vx, c.vy)) continue; body++; if (!wheels) c.gs = Math.atan2(ct.nx, -ct.ny);
    const { nx, ny, p } = ct, rn = ox * ny - oy * nx, vn = (c.vx - c.w * oy) * nx + (c.vy + c.w * ox) * ny;
    c.x += nx * p * .7; c.y += ny * p * .7;
    if (vn < 0) { const me = 1 / (1 + rn * rn / I), j = -vn * 1.25 * me; c.vx += nx * j; c.vy += ny * j; c.w += rn * j / I;
      const tx = -ny, ty = nx, vt = c.vx * tx + c.vy * ty, f = clamp(-vt, -j * .25, j * .25); c.vx += tx * f; c.vy += ty * f;
      if (-vn > 180) ev('crash', .5 * m * me * vn * vn * (i < 2 ? 1 : .55), i < 2); } // frames take a hit better than roofs
    if (i < 2) roof = true;
  }
  c.ground = wheels > 0;
  if (wheels) {
    // A flip is a full turn measured against the road, from one settled landing to the next. A wheel or a nose that touches
    // first, a skim over a rock, or a slope that differs from the take-off cannot cost the driver a turn.
    if (c.air > .35) ev('land', c.hit || 0); if (c.air > .12 || wheels === 2) c.air = 0;
    c.gu += wrapPi(c.gs - c.gu); const rel = c.a - c.gu, k = Math.round(rel / (2 * Math.PI)), up = Math.abs(rel - k * 2 * Math.PI) < .9; c.set = up ? c.set + dt : 0;
    if (up && (wheels === 2 || c.set > .07)) { const n = Math.abs(k - c.turns); c.turns = k; if (n) { c.flips += n; ev('flip', n); } c.spin = 0; }
    // riding a ring upside down
    if (side === 3 && Math.abs(wrapPi(c.gs)) > 2.4) { if (!c.loop) { c.loop = 1; ev('loop', 1); } } else if (Math.abs(wrapPi(c.gs)) < .7) c.loop = 0;
    c.w += c.inTurn * 5 * dt; if (wheels === 1) c.w *= Math.exp(-1.5 * dt); c.hit = 0;
  } else { c.set = 0; // gyro against air: spin settles where torque and air resistance balance, sooner for a light car
    c.air += dt; let T = c.inTurn * st.turn * ROLL; if (!c.inTurn && c.assist && c.air > .1) { const e = wrapPi((c.landA ?? 0) - c.a); if (Math.abs(e) < 1.25) T = clamp(e * 2.4, -1.4, 1.4) * ROLL * c.assist; }
    c.w += (T - c.w * (c.inTurn ? ROLL : 6.5)) / st.J * dt; c.spin += c.w * dt;
  }
  c.w = clamp(c.w, -14, 14);
  if (body && !wheels) { c.roofT += dt; if (roof && c.roofT > .45 || c.roofT > 1.2) { c.roofT = 0; ev('wreck', 1); } } else if (wheels) c.roofT = 0;
  // standing on nose or tail: weight tips it back onto the wheels, or over onto the roof
  if (wheels < 2 && (wheels || body) && !c.hold) { const e = wrapPi(c.a - c.gs), k = Math.abs(e); if (k > .5) { c.w += (k < 2.15 ? -Math.sign(e) : Math.sign(e)) * 26 * dt; c.tipT = (c.tipT || 0) + dt; if (c.tipT > 1.5) { c.tipT = 0; ev('wreck', 3); } } } else if (wheels === 2 || c.air > .4) c.tipT = 0;
  if (Math.hypot(c.vx, c.vy) < 60 && !c.hold && !c.inBrake) { c.stuckT += dt; if (c.stuckT > 1.4) { c.stuckT = 0; ev('wreck', 2); } } else c.stuckT = 0;
  c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.w * dt;
  const gv = c.vx * cs + c.vy * sn; c.spinW += (wheels && !c.slip ? gv / sp.r : clamp(st.red / sp.r, 0, 80)) * dt;
}
// Ballistic look-ahead: when, where and on what slope will the car land?
const pr = { t: 0, a: 0, x: 0, pit: false };
export function predict(c, t) {
  let x = c.x, y = c.y, vx = c.vx, vy = c.vy, tm = 0; const o = c.spec.h + c.spec.r; pr.pit = false; pr.ring = false;
  const jt = c.nos > 0 && !c.ground && !c.stall && Math.abs(c.w) < 2.5 ? jet(c.st, Math.hypot(vx, vy)) / c.st.m : 0, jx = Math.cos(c.a) * jt, jy = Math.sin(c.a) * jt;
  while (tm < 4.5) { const h = tm < 1 ? .05 : .08; tm += h; vy += G * h; if (jt && tm < c.nos) { vx += jx * h; vy += jy * h; } { const k = DRAG * c.st.cd * Math.hypot(vx, vy) / c.st.m * h; vx -= vx * k; vy -= vy * k; } x += vx * h; const y0 = y; y += vy * h;
    for (const d of t.decks) if (x > d.x0 && x < d.x1) { const dy = t.deckY(d, x); if (y + o >= dy && y0 + o <= dy + 30 + Math.abs(vx * h) && !(d.tiles && d.tiles.some(q => q.off && x > q.x0 && x < q.x1))) { pr.t = tm; pr.x = x; pr.a = t.deckSlope(d, x); return pr; } }
    // rings: does the path cross the inside of one?
    for (const q of t.rings) if (Math.abs(x - q.x) < q.r + 60 && Math.abs(y - q.y) < q.r + 60) { const dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy); if (d > q.r - o && d < q.r + 90 && Math.hypot(x - vx * h - q.x, y0 - q.y) < d && t.inRing(q, Math.atan2(dy, dx))) { pr.t = tm; pr.x = x; pr.a = Math.atan2(-dx, dy); pr.ring = true; return pr; } }
    if (y + o >= t.gy(x)) { let a = t.slope(x + 40); if (a < -1.2) a = -1; if (a > 1.1) a = t.slope(x + 260); pr.t = tm; pr.a = a; pr.x = x; pr.pit = t.pits.some(p => x > p.x0 && x < p.x1); return pr; } }
  pr.t = tm; pr.a = 0; pr.x = x; return pr;
}
