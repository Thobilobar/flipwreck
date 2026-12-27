// The whole race as a simulation. Pure: no DOM. Renderer and sound read `events`.
import { rng, clamp, wrapPi } from './rng.js';
import { makeCar, stepCar, rollBody, predict, topSpeed, G } from './car.js';
import { carById, weaponById, partsOf, WEAPONS, MISSILE, PIERCE, CARS, MODES, RIVALS, SLOT, SURFACE, purse, lootOf, stagePay, starsOf, haulStars, bossLook } from './data.js';
export const DT = 1 / 120;
export const carStats = (carId, up, wheel, parts) => { const s = partsOf(carId, up, wheel, parts); s.vmax = topSpeed(s); return s; };
// Power: one number for the whole car. Fitted to thousands of simulated races, so equal Power means an even race.
const GUNP = { rivet: 0, scatter: 10, lance: 26, slag: 34, thumper: 44, arc: 70 };
export const powerOf = p => { const s = carStats(p.car, p.up, p.wheel, p.parts); return Math.round(.62 * s.vmax + 205 * s.nosT + 4.5e-5 * s.hull - 85 * s.m + (GUNP[p.weapon] || 0) + 6 * (p.gun || 0) - 934); };
// The other way round: which top speed rivals need for a race of a given Power. Tier changes how they drive, so it is taken out here.
export const speedFor = (need, tier = 2) => need + 1238 + [0, 130, 0, -92][tier];
// Firepower: a bigger charge gives a slightly heavier shell a higher speed; the energy on target follows.
export const gunOf = (id, lvl = 0) => { const w = weaponById(id); return { ...w, lvl, mp: w.mp * (1 + .09 * lvl), spd: w.spd * (1 + .04 * lvl), range: w.range * (1 + .04 * lvl), q: (w.q || 0) * (1 + .2 * lvl), heat: (w.heat || 0) * (1 + .2 * lvl), zap: (w.zap || 0) * (1 + .2 * lvl), emp: (w.emp || 0) * (1 + .1 * lvl) }; };
export function createRace(o) { // {track, mode, tier, seed, player:{car,up,wheel,weapon,items,name}, boss, assist}
  const R = rng(o.seed || 1), t = o.track, mode = MODES[o.mode] || MODES.race;
  const ps = carStats(o.player.car, o.player.up, o.player.wheel, o.player.parts); t.reset && t.reset();
  const S = { t, time: 0, clock: 0, phase: 'grid', cars: [], shots: [], events: [], crates: t.crates.map(c => ({ ...c, on: true })), hazards: t.hazards.map(h => ({ ...h, on: true })), player: null, cash: 0, loot: 0, haul: { s: [0, 0], m: [0, 0], l: [0, 0] }, convoy: !!mode.convoy, kills: 0, done: false, mode: o.mode, tier: o.tier, order: [], target: null, lock: 0, missiles: o.player.items?.missiles && !mode.bare ? 9 : 0, wrecks: 0, slot: null, slots: [], bare: !!mode.bare, broke: t.decks.filter(d => d.tiles), loose: [], slicks: [], pulses: [], timber: t.decks.filter(d => d.k === 'wood' && d.tiles), hook: null };
  const ev = (type, car, v) => S.events.push({ type, car, v, x: car ? car.x : 0, y: car ? car.y : 0 });
  const names = RIVALS.slice(); for (let i = names.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [names[i], names[j]] = [names[j], names[i]]; }
  // Rivals drive real cars from the same garage. Which car, and how many upgrade steps, is picked so that its
  // real top speed lands near a target: half your ladder progress, half your own car. After that only physics decides.
  const worn = o.boss ? Math.min(12, o.tries || 0) : 0; // every lost duel leaves its marks on the boss's car as well
  const n = Math.min(14, o.progress || 0), ref = 1450 + 17 * n + 8 * (o.prestige || 0), aim = o.aim != null ? o.aim : (o.progress == null ? ps.vmax : ref * .5 + ps.vmax * .5) + [0, -165, -75, -15][o.tier];
  const gl = clamp(Math.round((o.tier - 1) * 1.2 + n * .2), 0, 5), pool = mode.cars || raiders(aim);
  const tuned = (id, want) => { let best = null, bd = 1e9; for (const w of ['stock', 'slick', 'halo']) { for (let f = 0; f <= 8; f++) { const u = f / 8, c = carById(id), up = { engine: Math.round(c.bars.engine[1] * u), nitro: Math.round(c.bars.nitro[1] * u * .8), armor: Math.round(c.bars.armor[1] * u * .6) }, st = carStats(id, up, w), d = Math.abs(st.vmax - want); if (d < bd - 1) { bd = d; best = st; best.shoe = w; } } if (bd < 25) break; } if (want > best.vmax + 25) { const k = Math.min(1.14, want / best.vmax); best = { ...best, F: best.F * k * k, red: best.red * k }; best.vmax = topSpeed(best); } return best; }; // past the best parts money can buy, raiders overbuild the motor. // better wheels only when the engine alone is not enough
  for (let i = 0; i < 8; i++) {
    const me = i === 7, boss = !me && o.boss && i === 0; let car, st;
    if (me) { car = makeCar(carById(o.player.car), { ...ps }); car.name = o.player.name; car.weapon = mode.gun ? gunOf(mode.gun, gl) : gunOf(o.player.weapon, o.player.gun); /* same gun means the same steps on it, too */ car.assist = o.assist ? 1 : .35; }
    else if (mode.convoy) { const spec = carById(mode.convoy[i]), want = aim + [0, -60, 30, 45][o.tier] + (i ? 40 * (1 - i / 6) : 85) + R() * 20; /* the small one leads and runs; the big ones hold the road */ st = tuned(spec.id, want); st.hull *= 1.3 + .3 * o.tier; car = makeCar(spec, st); car.easy = clamp(want / st.vmax, .75, 1); car.name = names[i]; car.weapon = gunOf({ s: 'rivet', m: 'scatter', l: o.tier > 1 ? 'thumper' : 'scatter' }[spec.size], gl); car.soft = [0, .3, .45, .6][o.tier]; car.skill = .05; car.ai = { t: 0, shoot: 5 + R() * 5, burst: 0, plan: false, nos: 6 + R() * 6 }; car.tint = 0; car.cash = lootOf(spec, o.tier, o.progress || 0); }
    else if (mode.twins) { st = { ...ps }; st.hull *= 1.9 + .12 * o.tier; car = makeCar(carById(o.player.car), st); car.easy = clamp(.915 + .015 * o.tier + (1 - i / 6) * .025 + R() * .015, .75, 1); car.name = names[i]; car.weapon = gunOf(mode.gun, gl); car.soft = [0, .4, .6, .8][o.tier]; car.skill = clamp(.05 + .27 * o.tier + R() * .15, 0, 1); car.ai = { t: 0, shoot: 5 + R() * 5, burst: 0, plan: false, nos: 6 + R() * 6 }; car.tint = i % 2; }
    else { const want = aim + (boss ? 45 - 13 * worn : (o.tier < 2 ? -85 : -40) + 55 * (1 - i / 6)) + R() * 20; let id = boss ? o.boss.car : pool[Math.floor(R() * pool.length)]; st = tuned(id, want); if (!boss && !mode.cars && st.vmax < want - 70) { id = pool[pool.length - 1]; st = tuned(id, want); }
      if (boss && worn) { st = { ...st }; st.F *= 1 - .014 * worn; st.red *= 1 - .007 * worn; st.nosT *= 1 - .055 * worn; st.vmax = topSpeed(st); } /* real wear: tired engine, leaking bottle. Below factory parts there are no upgrade steps left to take away */
      st.hull *= boss ? 3 * (1 - .05 * worn) : 1.9 + .12 * o.tier; /* raiders weld on plate */ car = makeCar(carById(id), st); car.easy = clamp((want + (boss ? 13 * worn : 0)) / st.vmax, .75, 1); car.name = boss ? o.boss.id : names[i]; car.boss = boss; if (boss && o.boss.color) car.look = bossLook(o.boss); car.trick = boss ? { k: o.boss.trick || (o.boss.hook ? 'chain' : ''), cd: 8 } : null; car.weapon = gunOf(mode.gun || (boss ? o.boss.weapon : WEAPONS[Math.floor(R() * Math.min(4, 1 + o.tier))].id), gl); car.soft = [0, .5, 1, 1.4][o.tier] * (boss ? 1.3 * (1 - .05 * worn) : 1); car.skill = clamp(.05 + .27 * o.tier + (boss ? .2 : 0) + R() * .15, 0, 1) * (1 - .04 * worn); car.ai = { t: 0, shoot: boss ? 7 : 5 + R() * 5, burst: 0, plan: false, nos: 6 + R() * 6 }; car.tint = Math.floor(R() * 3); }
    car.me = me; car.i = i; car.x = (7 - i) * (mode.convoy ? 285 : 250) - (mode.convoy ? 2195 : 1950); car.y = t.gy(car.x) - car.spec.h - car.spec.r - 2; car.hold = true; car.ammo = me ? Math.round(car.weapon.ammo * ps.ammo) : 1e9; car.cd = 0; car.px = car.x; car.py = car.y; car.rank = i + 1; car.nos = 0; car.n2o = me ? !!o.player.items?.n2o : !!mode.nitro; if (mode.nitro) car.n2o = true; S.cars.push(car); if (me) S.player = car;
  }
  if (o.player.items?.n2o) { const q = S.player.st; q.nosT *= 1.3; } // the big tank stays on the car: every boost of the race burns longer
  if (o.player.items?.shield) S.player.life = 400; // the shield is extra life, drained like normal life
  // hurt takes energy. The hull has absorbed all it can at 0% life.
  const hurt = (c, E, by, why) => { if (!c.alive || c.inv > 0 || c.finish) return; const sh = c.life > 100, d = E / c.st.hull * 100; c.life -= d; if (why !== 'burn') ev(sh ? 'shield' : 'hurt', c, d); if (c.life <= 0) kill(c, by, why); };
  const kill = (c, by, why) => { if (!c.alive || c.finish) return; c.life = 0; c.alive = false; c.dead = c.me ? 1.7 : 2.3; /* raiders patch up their wreck by the road */ c.nos = 0; c.burn = 0; c.wrecks = (c.wrecks || 0) + 1; ev('boom', c); if (S.hook && (S.hook.a === c || S.hook.b === c)) S.hook = null; if (c.me) S.wrecks++; if (by && by.me && c !== by) { S.kills++; if (by.alive && !by.finish) { by.nos = Math.min(6, by.nos + 1.05 * by.st.nosT); if (by.boostKind !== 1 || by.nos < 2) by.boostKind = 0; } /* the wreck's fuel is yours */ if (c.cash) { const h = S.haul[c.spec.size]; h[0]++; h[1] += c.cash; S.loot += c.cash; ev('loot', c, c.cash); c.cash = 0; c.robbed = true; } else ev('kill', c); } else if (c.me && by && by !== c) ev('killed', c); blast(c.x, c.y, 1.1e5, by, c); };
  // A blast is a pressure wave: energy and push fall with distance; light cars fly further. It also shatters timber.
  const blast = (x, y, q, by, skip) => { for (const c of S.cars) { if (c === skip || c === by || !c.alive || c.finish) continue; const dx = c.x - x, dy = c.y - y - 18, d = Math.hypot(dx, dy) || 1, k = 1 / (1 + (d / 105) ** 2.4); if (k < .03) continue; const J = q * k * 7.5e-4 / c.st.m, side = (dx * Math.sin(c.a) - dy * Math.cos(c.a)) / d; c.vx += dx / d * J; c.vy += Math.min(0, dy / d * J) - J * .55; c.w += clamp(-dx / d * J * .012 * (side || 1), -5, 5); hurt(c, q * k * (by && !by.me ? by.soft || 1 : 1), by, 'blast'); }
    for (const d of S.timber) if (x > d.x0 - 300 && x < d.x1 + 300) for (let i = 0; i < d.tiles.length; i++) { const p = d.tiles[i]; if (p.off || p.t) continue; const k = 1 / (1 + (Math.hypot((p.x0 + p.x1) / 2 - x, p.y - y) / 105) ** 2.4); if (q * k > 3.2e4) crack(d, i); } };
  // one broken plank takes the load off its neighbours, so the span between two posts goes one after another
  const crack = (d, i) => { const span = Math.floor((d.tiles[i].x0 - d.x0 - 700) / 900); d.tiles.forEach((p, j) => { if (!p.off && !p.t && Math.floor((p.x0 - d.x0 - 700) / 900) === span) { p.t = .001; p.at = .06 + Math.abs(j - i) * .045; } }); };
  const respawn = c => { const p = t.pits.find(p => c.x > p.x0 - 60 && c.x < p.x1 + 40); const sp = t.spires.find(q => c.x > q.x0 && c.x < q.x + 60); let x = p ? p.out : sp ? sp.out : c.x + 40; for (let i = 0; i < 60 && Math.abs(t.slope(x)) > .75; i++) x += 60; const a = t.slope(x); c.x = x; c.y = t.gy(x) - c.spec.h - c.spec.r - 60; c.a = c.pa = a; c.px = c.x; c.py = c.y; c.w = 0; c.vx = Math.cos(a) * 680; c.vy = Math.sin(a) * 680; c.stall = 0; c.life = 100; c.alive = true; c.inv = 2; c.tipT = c.roofT = c.stuckT = c.air = c.spin = 0; c.turns = c.set = 0; c.gu = c.gs = a; c.nos = .5; c.boostKind = 0; ev('spawn', c); };
  // steel plate all round: a car on its roof rolls back onto its wheels, and that costs plate
  const right = c => { c.life = Math.max(100, c.life - 120); const a = t.slope(c.x + 20), v = Math.max(700, Math.hypot(c.vx, c.vy) * .8); c.y = Math.min(c.y, t.floor(c.x, c.y) - c.spec.h - c.spec.r - 34); c.a = c.pa = a; c.w = 0; c.vx = Math.cos(a) * v; c.vy = Math.sin(a) * v - 60; c.tipT = c.roofT = c.stuckT = c.air = c.spin = 0; c.turns = c.set = 0; c.gu = c.gs = a; c.inv = Math.max(c.inv, .5); ev('saved', c); };
  const findTarget = (c, range) => { let b = null, bd = 1e9; for (const q of S.cars) { if (q === c || !q.alive || q.finish || q.inv > 0) continue; if (!c.me && !q.me && R() < .5) continue; const dx = q.x - c.x, d = Math.hypot(dx, q.y - c.y) * (dx < 0 ? 1.7 : 1) * (c.me && q.robbed ? 1.8 : 1); if (d < range && d < bd) { bd = d; b = q; } } return b; };
  // Shots leave at muzzle speed on top of the shooter's own speed. The shooter feels the recoil.
  const fire = (c, tg) => {
    const w = c.weapon; c.cd = w.cd; if (c.me) c.ammo--; const oy = c.y - 22;
    for (let i = 0; i < w.n; i++) { const lead = tg ? Math.hypot(tg.x - c.x, tg.y - c.y) / w.spd : 0; const a = (tg ? Math.atan2(tg.y + (tg.vy - c.vy) * lead * .8 - (w.drop ? 90 * lead : 0) - oy, tg.x + (tg.vx - c.vx) * lead - c.x) : c.a) + (R() - .5) * 2 * w.spread + (c.me ? 0 : (R() - .5) * .16 * (1.2 - c.skill)); const ca = Math.cos(a), sa = Math.sin(a); S.shots.push({ x: c.x, y: oy, px: c.x, py: oy, vx: ca * w.spd + c.vx, vy: sa * w.spd + c.vy, w, by: c, life: w.range / w.spd * 1.3, tg }); c.vx -= ca * w.mp * w.spd / c.st.m; c.vy -= sa * w.mp * w.spd / c.st.m; }
    ev('fire', c, w.id);
  };
  const missile = (c, tg) => { S.shots.push({ x: c.x, y: c.y - 30, px: c.x, py: c.y, vx: c.vx + 250, vy: c.vy - 420, w: { ...MISSILE, q: MISSILE.q * (1 + .06 * c.weapon.lvl) }, by: c, life: 3, tg, hom: 1 }); ev('fire', c, 'missile'); };
  S.fire = () => { const p = S.player; if (S.bare || !p.alive || p.cd > 0 || S.phase !== 'race' || p.finish) return; const tg = S.target; if (S.missiles > 0 && tg) { S.missiles--; p.cd = .45; missile(p, tg); return; } if (p.ammo > 0) fire(p, tg); else { p.cd = .4; ev('empty', p); } };
  const hit = (s, c) => {
    const w = s.w, rvx = s.vx - c.vx, rvy = s.vy - c.vy, soft = s.by.me ? 1 : c.me ? s.by.soft : .3, J = w.mp / c.st.m; c.vx += rvx * J; c.vy += rvy * J; // momentum goes into the target
    if (w.q) { ev('blast', s.by); const e = S.events[S.events.length - 1]; e.x = s.x; e.y = s.y; }
    hurt(c, .5 * w.mp * (rvx * rvx + rvy * rvy) * PIERCE * soft, s.by); ev('spark', c);
    if (w.q) blast(s.x, s.y + 24, w.q, s.by);
    if (w.heat && c.alive) { c.burn = Math.min(c.st.hull * .5, c.burn + w.heat * soft); c.burnBy = s.by; }
    const zap = (q, k) => { hurt(q, w.zap * k * soft, s.by); if (q.alive && !(q.safe > 0) && q.life <= 100) { q.stall = w.emp * k; q.safe = q.stall + 3; ev('stall', q); } }; // an ignition that has just reset cannot be knocked out again at once
    if (w.zap) { zap(c, 1); let n = w.chain, from = c; for (const q of S.cars) if (n && q !== c && q !== s.by && q.alive && Math.hypot(q.x - from.x, q.y - from.y) < 560) { n--; zap(q, .55); S.events.push({ type: 'arc', x: from.x, y: from.y, x2: q.x, y2: q.y }); } }
  };
  const pop = i => { const b = S.loose[i]; S.loose.splice(i, 1); ev('blast', S.player); const e = S.events[S.events.length - 1]; e.x = b.x; e.y = b.y; blast(b.x, b.y + 14, b.q, null, null); };
  // loose barrels roll by themselves; oil and slag make a puddle where they land and spoil the grip there
  const loose = dt => {
    for (let i = S.loose.length - 1; i >= 0; i--) { const b = S.loose[i]; b.t -= dt; b.arm -= dt; const vy = b.vy; rollBody(b, t, dt); if (b.t < 0 || !isFinite(b.x)) { S.loose.splice(i, 1); continue; }
      if (b.slick) { if (b.vy < vy - 20) { S.slicks.push({ x0: b.x - 170, x1: b.x + 190, y: b.y, t: 9 }); S.loose.splice(i, 1); } continue; }
      if (b.arm < 0 && S.cars.some(c => c.alive && c.inv <= 0 && !c.finish && Math.hypot(c.x - b.x, c.y - b.y) < b.r + 44)) pop(i); }
    for (let i = S.slicks.length - 1; i >= 0; i--) if ((S.slicks[i].t -= dt) < 0) S.slicks.splice(i, 1);
  };
  const road = SURFACE[t.env] || SURFACE.canyon;
  S.start = () => { S.phase = 'race'; for (const c of S.cars) { c.hold = false; if (!c.me) c.nos = .9 + R() * 1.2 + (6 - c.i) * .07; } if (o.player.items?.n2o) { S.player.nos = 4.2; S.player.boostKind = 1; } ev('go', S.player); };
  const ai = (c, dt) => {
    const b = c.ai; b.t -= dt; if (b.t > 0) return; b.t = .07; c.inBrake = false;
    if (c.ground) { c.inTurn = 0; b.plan = false; }
    else { const p = predict(c, t); if (!b.plan) { b.plan = true; b.flip = p.t > 1.15 && R() < c.skill * .8 ? Math.min(1 + o.tier + (c.boss ? 2 : 0), Math.floor((p.t - .25) / (6.3 / c.st.turn + .08))) : 0; b.dir = R() < .75 ? 1 : -1; }
      if (b.flip && Math.abs(c.spin) < b.flip * 2 * Math.PI - 1.3 && p.t > .3) c.inTurn = b.dir; else { const e = wrapPi(p.a - c.a), k = e * 3.2 - c.w * .55; c.inTurn = Math.abs(k) < .5 ? 0 : clamp(k, -1, 1); } }
    // A driver, not a rubber band: well ahead he lifts off, far behind he spends nitro. The car does the rest.
    const d = c.x - S.player.x; c.throttle = c.easy * clamp(1 - Math.max(0, d - [0, 200, 900, 900][o.tier]) / [0, 6000, 18000, 30000][o.tier], .72, 1) * (c.trick && c.trick.ch > 0 ? .6 : 1); /* charging the coil costs engine power */ b.nos -= .07; if (b.nos < 0 && c.ground && (d < -[0, 2200, 900, 900][o.tier] || c.boss && d < 600)) { b.nos = 7 + R() * 5 - o.tier; c.nos = Math.max(c.nos, .8 * c.st.nosT); c.boostKind = 0; }
    b.shoot -= .07; if (b.burst > 0) b.burst -= .07; if (S.bare || S.time < 4 || !c.alive) return;
    if (b.shoot < 0) { b.tg = findTarget(c, c.weapon.range); const hot = c.boss && b.tg && b.tg.me; b.shoot = hot ? (b.run = (b.run || 0) + 1) % 7 ? .62 + R() * .2 : 6 : (b.tg ? 2.4 : .8) + R() * (6.5 - o.tier); b.burst = b.tg ? .35 + c.weapon.cd : 0; } // a boss presses: six hits, then a breather // trigger held for a short burst
  };
  // Boss tricks. Each one is a thing in the world that anybody can run into.
  const chain = dt => {
    const b = S.cars[0], p = S.player; if (b.trick && b.trick.k && b.alive && !b.finish && S.phase === 'race') { const q = b.trick; q.cd -= dt; const dx = p.x - b.x, d = Math.hypot(dx, p.y - b.y);
      if (q.ch > 0) { q.ch -= dt; if (q.ch <= 0) { S.pulses.push({ by: b, x: b.x, y: b.y, r: 30, max: 620, hit: [] }); ev('pulse', b); } }
      else if (q.k === 'pulse') { if (q.cd < 0 && p.alive && !p.finish && d < 850) { q.cd = 6.5; q.ch = .9; ev('charge', b); } }
      else if (q.n > 0) { q.gap -= dt; if (q.gap < 0) { q.n--; q.gap = .5; const bx = b.x - 95 * Math.cos(b.a), by = b.y - 95 * Math.sin(b.a) - 12; if (q.k === 'barrels') S.loose.push({ x: bx, y: by, vx: b.vx * .55, vy: b.vy - 130, r: 27, a: 0, w: 0, t: 11, arm: .35, q: 2.3e5 }); else S.loose.push({ x: bx, y: by, vx: b.vx * .5, vy: b.vy - 60, r: 12, a: 0, w: 0, t: 4, arm: 9, slick: 1 }); ev('drop', b, q.k); } }
      else if (q.cd < 0 && p.alive && !p.finish) { if (q.k === 'chain') { if (!S.hook && p.inv <= 0 && d < 950 && d > 160) { q.cd = 13; S.hook = { a: b, b: p, L: Math.max(150, d * .7), t: 5, F: 0, max: 2200 }; ev('hook', p); } } else if (dx < -140 && dx > -2600) { q.cd = q.k === 'barrels' ? 7 : 8.5; q.n = 3; q.gap = 0; } } }
    // A discharge: the wave runs out from the car that made it. It knocks out ignitions and shoves; both fade with distance.
    for (let i = S.pulses.length - 1; i >= 0; i--) { const w = S.pulses[i]; w.x = w.by.x; w.y = w.by.y; w.r += 1500 * dt; if (w.r > w.max || !w.by.alive) { S.pulses.splice(i, 1); continue; }
      for (const c of S.cars) { if (c === w.by || !c.alive || c.finish || c.inv > 0 || w.hit.includes(c)) continue; const dx = c.x - w.x, dy = c.y - w.y, d = Math.hypot(dx, dy) || 1; if (d > w.r) continue; w.hit.push(c); const k = 1 - d / w.max, J = 380 * k / c.st.m; c.vx += dx / d * J; c.vy += dy / d * J - J * .3; c.nos *= 1 - k * .5; if (!(c.safe > 0) && c.life <= 100) { c.stall = 1.15 * k; c.safe = c.stall + 3; } ev('stall', c, 'pulse'); hurt(c, 3e4 * k * w.by.soft, w.by, 'zap'); } }
    const h = S.hook; if (!h) return; h.t -= dt; const dx = h.b.x - h.a.x, dy = h.b.y - h.a.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, rate = (h.b.vx - h.a.vx) * ux + (h.b.vy - h.a.vy) * uy; h.F = d > h.L ? Math.max(0, (d - h.L) * 5 + rate * 1.1) : 0;
    if (h.F > h.max || h.t < 0 || !h.a.alive || !h.b.alive || h.b.finish) { ev(h.F > h.max ? 'snap' : 'unhook', h.b); S.hook = null; return; }
    h.b.vx -= ux * h.F / h.b.st.m * dt; h.b.vy -= uy * h.F / h.b.st.m * dt; h.a.vx += ux * h.F / h.a.st.m * dt; h.a.vy += uy * h.F / h.a.st.m * dt;
  };
  S.step = () => {
    const dt = DT; S.clock += dt; chain(dt); loose(dt); if (S.phase === 'race') S.time += dt; else if (S.phase === 'done') S.late = (S.late || 0) + dt; /* the clock runs on for the cars behind you */ const pl = S.player;
    for (const c of S.cars) {
      c.brk = c.me || c.x < pl.x - 150; // only the player and the cars behind bring planks down
      if (!c.alive) { c.px = c.x; c.py = c.y; c.pa = c.a; c.dead -= dt; if (c.dead <= 0) respawn(c); continue; }
      if (c.inv > 0) c.inv -= dt; if (c.safe > 0) c.safe -= dt; if (c.cd > 0) c.cd -= dt;
      c.mu = road.grip; if (c.ground) { if (road.soft && !c.hold) { const v = Math.abs(c.vx) || 1; c.vx -= c.vx / v * Math.min(v, road.soft * dt); } for (const q of S.slicks) if (c.x > q.x0 && c.x < q.x1 && Math.abs(c.y - q.y) < 90) { c.mu *= .18; if (!c.boss) { c.burn = Math.min(c.st.hull * .3, c.burn + 1.1e5 * dt); c.burnBy = S.cars[0]; } } }
      for (const q of t.falls) if (c.x > q.x - q.w / 2 && c.x < q.x + q.w / 2 && c.y > q.y0 && c.y < q.y1) { c.vy += 1500 * dt; c.vx -= c.vx * .5 * dt; if (t.env === 'city') c.burn = Math.min(c.st.hull * .25, c.burn + 1.2e5 * dt); else c.burn = 0; if (!c.wet) { c.wet = 1; if (c.me) ev('wet', c); } } else if (c.wet && Math.abs(c.x - q.x) > q.w) c.wet = 0; // weight of the water presses down and puts fires out; city slag starts them
      if (c.burn > 0) { const q = Math.min(c.burn, dt * (2e4 + c.burn * .8)); c.burn -= q; hurt(c, q, c.burnBy, 'burn'); if (!c.alive) continue; } // slag cools as it eats
      if (!c.me && c.ai.burst > 0 && c.cd <= 0) { const tg = c.ai.tg; if (tg && tg.alive) { fire(c, tg); if (c.weapon.cd > .2) c.ai.burst = 0; } else c.ai.burst = 0; }
      if (S.phase === 'race' && !c.finish) { if (!c.me) ai(c, dt); if (mode.nitro && c.nos < 1.9 && c.ground) c.nos = 1.9; /* the road refills it, the sky does not */ }
      if (c.finish) { c.inTurn = 0; c.inBrake = c.x > t.len + 1300; if (c.inBrake && Math.abs(c.vx) < 80) c.hold = true; c.assist = 1; c.nos = 0; c.throttle = 1; }
      if (c.assist && !c.ground && !c.inTurn && (S.tk = (S.tk || 0) + 1) % 8 === 0) c.landA = predict(c, t).a;
      stepCar(c, t, dt, (type, v) => {
        if (type === 'flip') { c.nos = Math.min(6, c.nos + (.45 + .5 * v) * c.st.nosT); if (c.boostKind !== 1 || c.nos < 2) c.boostKind = 0; ev('flip', c, v); } // every landed flip refills the bottle
        else if (type === 'land') ev('land', c, v);
        else if (type === 'loop') ev('loop', c);
        else if (type === 'crash') { const E = Math.max(0, v - 1.6e4); if (E > 0) { ev(v > 6e4 ? 'roof' : 'land', c, 560); hurt(c, E * (c.me ? 1 : c.spec.size ? .3 : .7), null, 'crash') /* trucks ride on long, soft springs */; } for (const d of S.timber) if (v > 9e4 && c.x > d.x0 && c.x < d.x1) { const i = d.tiles.findIndex(p => c.x < p.x1); if (i >= 0 && Math.abs(d.tiles[i].y - c.y) < 90) crack(d, i); } }
        else if (type === 'wreck') { if (c.life > 150) right(c); else kill(c, null); }
      });
      if (!isFinite(c.x + c.y)) { c.x = c.px; c.y = c.py; c.vx = c.vy = c.w = 0; kill(c); }
      const pit = t.pits.find(p => c.x > p.x0 && c.x < p.x1 && c.y > p.y); if (pit) kill(c, null);
      if (!pit && c.y > t.gy(c.x) + 320) kill(c, null);
      for (const h of S.hazards) if (h.on && Math.abs(h.x - c.x) < 62 && Math.abs(h.y - c.y - 20) < 70) { h.on = false; if (h.k === 'barrel') { ev('blast', c); blast(h.x + 30, h.y - 10, 2.6e5, null, null); } else { c.vx *= .9; S.events.push({ type: 'planks', x: h.x, y: h.y, car: c }); } }
      if (!c.finish && c.x >= t.len) { c.finish = S.time + (S.late || 0); S.order.push(c); if (c.me) { ev('finish', c); S.phase = 'done'; } }
    }
    // planks fall a moment after the first wheel touches them, and are back before the player sees them again
    for (const d of S.broke) if (Math.abs((d.x0 + d.x1) / 2 - pl.x) < 9000) for (const q of d.tiles) if (q.t) { q.t += dt; if (!q.off && q.t > (q.at || .42)) { q.off = true; S.events.push({ type: 'tile', x: (q.x0 + q.x1) / 2, y: q.y }); } else if (q.t > 2.5 && (pl.x < q.x0 - 2600 || pl.x > q.x1 + 2600)) { q.t = 0; q.at = 0; q.off = false; } }
    // crates work like a slot machine: grab one, it keeps rolling, then it pays out
    if (pl.alive && !pl.finish) for (const k of S.crates) if (k.on && Math.abs(k.x - pl.x) < 92 && Math.abs(k.y - pl.y) < 92) { k.on = false; S.slots.push(SLOT[Math.floor(R() * SLOT.length)]); S.got = (S.got || 0) + 1; S.events.push({ type: 'crate', x: k.x, y: k.y, car: pl }); }
    if (!S.slot && S.slots.length) S.slot = { k: S.slots.shift(), t: 0, done: false };
    if (S.slot) { const q = S.slot; q.t += dt * (S.slots.length ? 1.8 : 1); if (!q.done && q.t > 1.9) { q.done = true; if (q.k === 'missile' && S.bare || q.k === 'ammo' && S.bare) q.k = 'cash'; if (q.k === 'cash') S.cash += 150; else if (q.k === 'ammo') pl.ammo = Math.round(pl.ammo + pl.weapon.ammo * .3); else if (q.k === 'repair') pl.life = Math.max(pl.life, 100); else S.missiles += 2; ev('prize', pl, q.k); } if (q.t > 2.7) S.slot = null; }
    for (let i = S.shots.length - 1; i >= 0; i--) {
      const s = S.shots[i]; s.life -= dt; if (s.w.drop) { s.vy += G * dt; s.vx -= (s.vx - s.by.vx * .8) * 1.1 * dt; } s.px = s.x; s.py = s.y;
      if (s.hom && (!s.tg || !s.tg.alive)) s.tg = findTarget(s.by, 1900);
      if (s.tg && s.tg.alive && (s.hom || s.by.me && !s.w.drop)) { const q = s.tg, dx = q.x - s.x, dy = q.y - s.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, dt * (s.hom ? 8 : 6)), v = s.w.spd; s.vx += (q.vx + dx / d * v - s.vx) * k; s.vy += (q.vy + dy / d * v - s.vy) * k; }
      s.x += s.vx * dt; s.y += s.vy * dt; let gone = s.life <= 0;
      if (!gone && s.by.me) for (let j = S.loose.length - 1; j >= 0; j--) { const b = S.loose[j]; if (!b.slick && Math.hypot(b.x - (s.x + s.px) / 2, b.y - (s.y + s.py) / 2) < b.r + 34) { pop(j); gone = true; break; } }
      if (!gone) for (const c of S.cars) { if (c === s.by || !c.alive || c.finish) continue; // swept test
        const ex = s.x - s.px, ey = s.y - s.py, l2 = ex * ex + ey * ey || 1, u = clamp(((c.x - s.px) * ex + (c.y - s.py) * ey) / l2, 0, 1); if (Math.hypot(s.px + ex * u - c.x, s.py + ey * u - c.y) < Math.max(50, c.spec.wb * .85)) { if (!s.by.me && !c.me && R() < .4) continue; s.x = clamp(s.x, c.x - 60, c.x + 60); s.y = clamp(s.y, c.y - 45, c.y + 30); hit(s, c); gone = true; break; } }
      if (gone) S.shots.splice(i, 1);
    }
    if (S.phase === 'race' && (S.tt = (S.tt || 0) + 1) % 10 === 0) {
      const w = pl.weapon; const n = pl.alive && !S.bare ? findTarget(pl, S.missiles ? 1900 : w.range) : null; if (n !== S.target) { S.target = n; S.lock = 0; }
      const q = S.cars.slice().sort((a, b) => (a.finish || 1e9) - (b.finish || 1e9) || b.x - a.x); q.forEach((c, i) => { if (c.me && c.rank > i + 1 && S.time > 1) ev('pass', c, i + 1); c.rank = i + 1; });
    }
    if (S.target) S.lock = Math.min(1, S.lock + dt * 4);
  };
  S.standings = () => { const v = c => c.finish || S.time + (S.late || 0) + Math.max(.05, (t.len - c.x) / (c.st.vmax * .84)); return S.cars.map(c => ({ name: c.name, me: c.me, boss: !!c.boss, time: v(c) })).sort((a, b) => a.time - b.time); };
  return S;
}
// Cars that can be tuned to a wanted speed: raiders use what fits the race.
const span = {}, raiders = v => { const q = CARS.filter(c => { const s = span[c.id] = span[c.id] || [carStats(c.id, {}).vmax, carStats(c.id, { engine: 4 }).vmax]; return s[0] < v + 70 && s[1] > v - 90; }); return (q.length ? q : v < 1500 ? CARS.slice(0, 2) : CARS.slice(-2)).map(c => c.id); };
const carIndex = id => Math.max(0, CARS.findIndex(c => c.id === id));
export function rewards(S, { tier, mode }, boss = 0) {
  const place = S.standings().findIndex(q => q.me) + 1, k = stagePay(boss), pay = S.convoy ? 0 : purse(place, tier, mode, boss), killPay = S.convoy ? 0 : Math.round(S.kills * 40 * k), flipPay = Math.round(S.player.flips * 4 * k), cash = Math.round(S.cash / 150 * 45 * k), clean = S.wrecks ? 0 : Math.round(80 * k);
  return { place, pay, kills: S.kills, killPay, loot: S.loot, haul: S.haul, flips: S.player.flips, flipPay, cash, clean, stars: S.convoy ? haulStars(S.haul.s[0] + S.haul.m[0] + S.haul.l[0], tier) : starsOf(place, tier), total: pay + killPay + S.loot + flipPay + cash + clean, time: S.player.finish };
}
