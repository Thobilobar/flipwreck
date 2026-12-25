// Vehicle physics. Pure. y points down, angles clockwise.
import { clamp, wrapPi } from './rng.js';
export const G = 880, SUSP = 9;
const K = 240, C = 21, INERTIA = 1150;
export function makeCar(spec, st) {
  const c = { spec, st, x: 0, y: 0, a: 0, vx: 0, vy: 0, w: 0, px: 0, py: 0, pa: 0, life: 100, alive: true, dead: 0, inv: 0, boost: 0, boostKind: 0, air: 0, spin: 0, flips: 0, ground: false, roofT: 0, stuckT: 0, spinW: 0, shield: 0, burn: 0, burnBy: null, comp: [0, 0], inTurn: 0, inBrake: false, finish: 0 };
  // body points: roof back, roof front, nose, tail
  const h = spec.h; c.body = [[-spec.wb * .62, -h * 1.25], [spec.wb * .35, -h * 1.35], [spec.wb * 1.32, -2], [-spec.wb * 1.35, -4]];
  return c;
}
const ct = { p: 0, nx: 0, ny: 0, k: 0 };
function contact(t, x, y, R) { // deepest one-sided contact for a circle
  ct.p = 0; const q = t.bins.get(Math.floor(x / t.bin)); if (!q) return false;
  for (let j = 0; j < q.length; j++) {
    const s = t.segs[q[j]]; const rx = x - s.ax, ry = y - s.ay; const side = rx * s.nx + ry * s.ny;
    if (side > R || side < (s.k === 2 ? -14 : -46)) continue;
    const u = rx * s.dx + ry * s.dy; let p, nx, ny;
    if (u >= 0 && u <= s.l) { p = R - side; nx = s.nx; ny = s.ny; }
    else { if (side < 0) continue; const ex = u < 0 ? rx : x - s.bx, ey = u < 0 ? ry : y - s.by; const d = Math.hypot(ex, ey); if (d > R || d < .01) continue; p = R - d; nx = ex / d; ny = ey / d; }
    if (p > ct.p) { ct.p = p; ct.nx = nx; ct.ny = ny; ct.k = s.k; }
  }
  return ct.p > 0;
}
// ev(type, value) receives: land, flip, roof, wreck
export function stepCar(c, t, dt, ev) {
  c.px = c.x; c.py = c.y; c.pa = c.a;
  const sp = c.spec, st = c.st; let cs = Math.cos(c.a), sn = Math.sin(c.a);
  let fx = 0, fy = G, tq = 0, wheels = 0, driveX = 0, driveY = 0;
  const boosting = c.boost > 0; if (boosting) c.boost -= dt;
  const vmax = st.vmax * (boosting ? 1.34 : 1) * (c.rubber || 1);
  for (let i = 0; i < 2; i++) {
    const lx = i ? sp.wb : -sp.wb, ly = sp.h; let ox = lx * cs - ly * sn, oy = lx * sn + ly * cs;
    const R = sp.r + SUSP; c.comp[i] *= .8;
    if (!contact(t, c.x + ox, c.y + oy, R)) continue;
    const { nx, ny } = ct; let p = ct.p; wheels++;
    // contact arm includes the wheel radius
    const rx = ox - nx * sp.r, ry = oy - ny * sp.r, rn = rx * ny - ry * nx;
    let vn = (c.vx - c.w * ry) * nx + (c.vy + c.w * rx) * ny;
    if (p > SUSP) { const ex = p - SUSP; c.x += nx * ex * .8; c.y += ny * ex * .8; if (vn < 0) { const j2 = -vn * 1.02 / (1 + rn * rn / INERTIA); c.vx += nx * j2; c.vy += ny * j2; c.w += rn * j2 / INERTIA; if (-vn > 220) c.hit = Math.max(c.hit || 0, -vn); vn = 0; } p = SUSP; }
    c.comp[i] = p;
    const N = Math.max(0, K * p - C * vn); fx += nx * N; fy += ny * N; tq += rn * N;
    // drive along the surface in the direction the car faces
    let tx = -ny, ty = nx; const face = tx * cs + ty * sn; if (face < 0) { tx = -tx; ty = -ty; }
    if (nx * sn - ny * cs > .25) { const vt = c.vx * tx + c.vy * ty; let acc;
      if (c.inBrake) acc = clamp(-vt * 8, -1500, 1500); else if (c.hold) acc = clamp(-vt * 20, -2000, 2000); else { const lo = vt < 260 ? 1.35 : 1; acc = clamp(st.acc * lo * (1 - vt / vmax) * 1.6, -500, st.acc * lo); }
      driveX += tx * acc * .5; driveY += ty * acc * .5; }
  }
  if (wheels === 1) { driveX *= 1.5; driveY *= 1.5; }
  fx += driveX; fy += driveY;
  if (boosting) { const b = wheels ? 520 : 760; fx += cs * b; fy += sn * b; }
  c.vx += fx * dt; c.vy += fy * dt; c.w += tq / INERTIA * dt;
  // body hits
  let body = 0, roof = false;
  for (let i = 0; i < 4; i++) {
    const b = c.body[i], ox = b[0] * cs - b[1] * sn, oy = b[0] * sn + b[1] * cs;
    if (!contact(t, c.x + ox, c.y + oy, 6)) continue; body++;
    const { nx, ny, p } = ct; const rx = ox, ry = oy, rn = rx * ny - ry * nx; const vn = (c.vx - c.w * ry) * nx + (c.vy + c.w * rx) * ny;
    c.x += nx * p * .7; c.y += ny * p * .7;
    if (vn < 0) { const j = -vn * 1.25 / (1 + rn * rn / INERTIA); c.vx += nx * j; c.vy += ny * j; c.w += rn * j / INERTIA;
      const tx = -ny, ty = nx, vt = c.vx * tx + c.vy * ty, f = clamp(-vt, -j * .25, j * .25); c.vx += tx * f; c.vy += ty * f;
      if (i < 2 && -vn > 170) ev('roof', -vn); else if (-vn > 430) ev('bump', -vn); }
    if (i < 2) roof = true;
  }
  c.ground = wheels > 0;
  if (wheels) {
    if (c.air > .12) { const n = Math.floor((Math.abs(c.spin) + .9) / (2 * Math.PI)); const good = wheels === 2 || (Math.abs(wrapPi(c.a - t.slope(c.x))) < .9); if (n > 0 && good) { c.flips += n; ev('flip', n); } if (c.air > .35) ev('land', c.hit || 0); }
    if (wheels === 2 || c.air > .12) { c.air = 0; c.spin = 0; }
    c.w += c.inTurn * 5 * dt; c.w *= Math.exp(-(wheels === 2 ? 3 : 1.2) * dt); c.hit = 0;
  } else {
    c.air += dt;
    if (c.inTurn) c.w += clamp(c.inTurn * st.turn - c.w, -30 * dt, 30 * dt);
    else { c.w *= Math.exp(-3.4 * dt); if (c.assist && c.air > .1) { const e = wrapPi((c.landA ?? 0) - c.a); if (Math.abs(e) < 1.25) c.w += clamp(e * 26 - c.w * 4, -14, 14) * c.assist * dt; } }
    c.spin += c.w * dt;
  }
  c.w = clamp(c.w, -11, 11);
  // on its back, or not moving: call it a wreck
  if (body && !wheels) { c.roofT += dt; if (roof && c.roofT > .45 || c.roofT > 1.2) { c.roofT = 0; ev('wreck', 1); } } else if (wheels) c.roofT = 0;
  if (Math.hypot(c.vx, c.vy) < 60 && !c.hold && !c.inBrake) { c.stuckT += dt; if (c.stuckT > 1.4) { c.stuckT = 0; ev('wreck', 2); } } else c.stuckT = 0;
  const v = Math.hypot(c.vx, c.vy); if (v > 2100) { c.vx *= 2100 / v; c.vy *= 2100 / v; }
  c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.w * dt;
  const gv = c.vx * cs + c.vy * sn; c.spinW += (wheels ? gv / sp.r : clamp(st.vmax / sp.r, 0, 60)) * dt;
}
// Ballistic look-ahead: when and at what slope will the car land?
const pr = { t: 0, a: 0, x: 0 };
export function predict(c, t) {
  let x = c.x, y = c.y, vx = c.vx, vy = c.vy, tm = 0; const o = c.spec.h + c.spec.r;
  while (tm < 2.6) { tm += .05; vy += G * .05; x += vx * .05; y += vy * .05; let gy = t.gy(x), a = 0, deck = false; for (const d of t.decks) if (x > d.x0 && x < d.x1 && y + o >= d.y && y + o - vy * .05 <= d.y + 4) { deck = true; } if (deck) { pr.t = tm; pr.a = 0; pr.x = x; return pr; } if (y + o >= gy) { a = t.slope(x + 20); if (a < -1.2) a = -1; if (a > 1.0) a = t.slope(x + 90); pr.t = tm; pr.a = a; pr.x = x; return pr; } }
  pr.t = tm; pr.a = 0; pr.x = x; return pr;
}
