// The whole race as a simulation. Pure: no DOM. Renderer and sound read `events`.
import { rng, clamp, wrapPi } from './rng.js';
import { makeCar, stepCar, predict } from './car.js';
import { carById, weaponById, wheelById, partMods, WEAPONS, CARS, MODES, RIVALS, SLOT } from './data.js';
export const DT = 1 / 120;
export function carStats(carId, up = {}, wheelId = 'stock', parts = []) {
  const c = carById(carId), w = wheelById(wheelId), m = partMods(carId, parts), u = k => Math.min(1, (up[k] || 0) / c.up[k]);
  return { vmax: c.spd * (1 + .14 * u('engine')) * (w.spd || 1) * m.spd, acc: c.acc * (1 + .14 * u('engine')) * (w.acc || 1) * m.acc, armor: c.arm * (1 + .7 * u('armor')) * (w.arm || 1) * m.arm, nitro: (1 + .7 * u('nitro')) * m.nitro, gun: (1 + .75 * u('gun')) * m.gun, turn: c.turn };
}
export const powerOf = s => s.vmax * (1 + s.acc / 20000);
export function createRace(o) { // {track, mode, tier, seed, player:{car,up,wheel,weapon,items,name}, boss, assist}
  const R = rng(o.seed || 1), t = o.track, mode = MODES[o.mode] || MODES.race;
  const ps = carStats(o.player.car, o.player.up, o.player.wheel, o.player.parts); t.reset && t.reset();
  const S = { t, time: 0, clock: 0, phase: 'grid', cars: [], shots: [], events: [], crates: t.crates.map(c => ({ ...c, on: true })), hazards: t.hazards.map(h => ({ ...h, on: true })), player: null, cash: 0, kills: 0, done: false, mode: o.mode, tier: o.tier, order: [], target: null, lock: 0, missiles: o.player.items?.missiles && !mode.bare ? 5 : 0, wrecks: 0, slot: null, slots: [], bare: !!mode.bare, broke: t.decks.filter(d => d.tiles) };
  const ev = (type, car, v) => S.events.push({ type, car, v, x: car ? car.x : 0, y: car ? car.y : 0 });
  const names = RIVALS.slice(); for (let i = names.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [names[i], names[j]] = [names[j], names[i]]; }
  // Rivals sit around the player's own strength, shifted by difficulty.
  const tierK = [0, 1.0, 1.03, 1.055][o.tier] + (o.boss ? .0 : 0);
  // Half of a rival's strength follows your ladder progress, half follows your car: upgrades always help.
  const n = Math.min(14, o.progress || 0), ref = 1405 * (1 + .026 * n) * (1 + .012 * (o.prestige || 0)), base = o.progress == null ? ps.vmax : ref * .5 + ps.vmax * .5, gref = o.progress == null ? ps.gun : .5 * ps.gun + .5 * (1 + .05 * n);
  const pool = mode.cars || CARS.slice(0, clamp(carIndex(o.player.car) + 3, 3, 8)).map(c => c.id);
  for (let i = 0; i < 8; i++) {
    const me = i === 7, boss = !me && o.boss && i === 0; let car, st;
    if (me) { car = makeCar(carById(o.player.car), { ...ps }); car.name = o.player.name; car.weapon = weaponById(o.player.weapon); car.gun = ps.gun; car.assist = o.assist ? 1 : .35; }
    else { const id = boss ? o.boss.car : pool[Math.floor(R() * pool.length)]; const k = boss ? tierK + .02 : tierK - .07 + .09 * (i / 6 ? 1 - i / 6 : 1) + R() * .015; const s0 = carStats(id, {}); st = { vmax: base * k, acc: Math.max(2300, ps.acc * k), armor: (.7 + .25 * o.tier) * (boss ? 2 : 1) * (.5 + .5 * s0.armor) * (.6 + .4 * gref), nitro: 1 + .12 * o.tier, gun: 1, turn: carById(id).turn * .97 }; car = makeCar(carById(id), st); car.name = boss ? o.boss.id : names[i]; car.boss = boss; car.weapon = boss ? weaponById(o.boss.weapon) : WEAPONS[Math.floor(R() * Math.min(4, 1 + o.tier))]; car.gun = .32 + .12 * o.tier; car.skill = clamp(.35 + .2 * o.tier + (boss ? .2 : 0) + R() * .15, 0, 1); car.ai = { t: 0, want: 0, shoot: 5 + R() * 5, plan: false }; car.tint = Math.floor(R() * 3); }
    car.me = me; car.i = i; car.x = (7 - i) * 250 - 1950; car.y = t.gy(car.x) - car.spec.h - car.spec.r - 2; car.hold = true; car.ammo = 30; car.cd = 0; car.px = car.x; car.py = car.y; car.rank = i + 1; car.boost = 0; car.n2o = me ? !!o.player.items?.n2o : !!mode.nitro; if (mode.nitro) car.n2o = true; S.cars.push(car); if (me) S.player = car;
  }
  if (o.player.items?.shield) S.player.life = 400; // the shield is extra life, drained like normal life
  const hurt = (c, d, by, why) => { if (!c.alive || c.inv > 0 || c.finish) return; const sh = c.life > 100; c.life -= d / c.st.armor; ev(sh ? 'shield' : 'hurt', c, d); if (c.life <= 0) kill(c, by, why); };
  const kill = (c, by, why) => { if (!c.alive || c.finish) return; c.life = 0; c.alive = false; c.dead = 1.1; c.boost = 0; c.burn = 0; c.wrecks = (c.wrecks || 0) + 1; ev('boom', c); if (c.me) S.wrecks++; if (by && by.me && c !== by) { S.kills++; ev('kill', c); } else if (c.me && by && by !== c) ev('killed', c); };
  const respawn = c => { const p = t.pits.find(p => c.x > p.x0 - 60 && c.x < p.x1 + 40); let x = p ? p.out : c.x + 40; for (let i = 0; i < 60 && Math.abs(t.slope(x)) > .75; i++) x += 60; const a = t.slope(x); c.x = x; c.y = t.gy(x) - c.spec.h - c.spec.r - 60; c.a = c.pa = a; c.px = c.x; c.py = c.y; c.w = 0; c.vx = Math.cos(a) * 850; c.vy = Math.sin(a) * 850; c.life = 100; c.alive = true; c.inv = 2; c.tipT = c.roofT = c.stuckT = c.air = c.spin = 0; c.boost = .7; c.boostKind = 0; ev('spawn', c); };
  const findTarget = (c, range) => { let b = null, bd = 1e9; for (const q of S.cars) { if (q === c || !q.alive || q.finish || q.inv > 0) continue; if (!c.me && !q.me && R() < .5) continue; const dx = q.x - c.x, d = Math.hypot(dx, q.y - c.y) * (dx < 0 ? 1.7 : 1); if (d < range && d < bd) { bd = d; b = q; } } return b; };
  // Shots fly at their own speed on top of the shooter's speed, so aim works the same at any pace.
  const fire = (c, tg) => {
    const w = c.weapon; c.cd = w.cd * (c.me ? 1 : 2.2); if (c.me) c.ammo--; const oy = c.y - 22;
    for (let i = 0; i < w.n; i++) { const lead = tg ? Math.hypot(tg.x - c.x, tg.y - c.y) / w.spd : 0; const a = (tg ? Math.atan2(tg.y + (tg.vy - c.vy) * lead * .8 - oy, tg.x + (tg.vx - c.vx) * lead - c.x) : c.a) + (R() - .5) * 2 * w.spread + (c.me ? 0 : (R() - .5) * .16 * (1.2 - c.skill)); S.shots.push({ x: c.x, y: oy, px: c.x, py: oy, vx: Math.cos(a) * w.spd + c.vx, vy: Math.sin(a) * w.spd + c.vy, w, by: c, dmg: w.dmg * c.gun, life: w.range / w.spd * 1.3, tg }); }
    ev('fire', c, w.id);
  };
  const missile = (c, tg) => { S.shots.push({ x: c.x, y: c.y - 30, px: c.x, py: c.y, vx: c.vx + 250, vy: c.vy - 420, w: { id: 'missile', splash: 190, spd: 1900 }, by: c, dmg: 130 * Math.max(1, c.gun), life: 3, tg, hom: 1900 }); ev('fire', c, 'missile'); };
  S.fire = () => { const p = S.player; if (S.bare || !p.alive || p.cd > 0 || S.phase !== 'race' || p.finish) return; const tg = S.target; if (S.missiles > 0 && tg) { S.missiles--; p.cd = .45; missile(p, tg); return; } if (p.ammo > 0) fire(p, tg); else { p.cd = .4; ev('empty', p); } };
  const hit = (s, c) => {
    const w = s.w; if (w.splash) { ev('blast', s.by); const e = S.events[S.events.length - 1]; e.x = s.x; e.y = s.y; for (const q of S.cars) if (q !== s.by && Math.hypot(q.x - s.x, q.y - s.y) < w.splash) { hurt(q, q === c ? s.dmg : s.dmg * .5, s.by); q.vy -= 120; } }
    else { hurt(c, s.dmg, s.by); ev('spark', c); }
    if (w.burn && c.alive) { c.burn = w.burn * c.st.armor * (s.by.me ? s.by.gun : .4); c.burnBy = s.by; }
    if (w.chain) { let n = w.chain, from = c; for (const q of S.cars) if (n && q !== c && q !== s.by && q.alive && Math.hypot(q.x - from.x, q.y - from.y) < 560) { n--; hurt(q, s.dmg * .6, s.by); S.events.push({ type: 'arc', x: from.x, y: from.y, x2: q.x, y2: q.y }); } }
  };
  S.start = () => { S.phase = 'race'; for (const c of S.cars) { c.hold = false; if (!c.me) c.boost = .9 + R() * 1.2 + (6 - c.i) * .07; } if (o.player.items?.n2o) { S.player.boost = 4.2; S.player.boostKind = 1; } ev('go', S.player); };
  const ai = (c, dt) => {
    const b = c.ai; b.t -= dt; if (b.t > 0) return; b.t = .07; c.inBrake = false;
    if (c.ground) { c.inTurn = 0; b.plan = false; }
    else { const p = predict(c, t); if (!b.plan) { b.plan = true; b.flip = p.t > 1.15 && R() < c.skill * .8 ? Math.min(3, Math.floor((p.t - .25) / (6.3 / c.st.turn + .08))) : 0; b.dir = R() < .75 ? 1 : -1; }
      if (b.flip && Math.abs(c.spin) < b.flip * 2 * Math.PI - 1.3 && p.t > .3) c.inTurn = b.dir; else { const e = wrapPi(p.a - c.a), k = e * 3.2 - c.w * .55; c.inTurn = Math.abs(k) < .5 ? 0 : clamp(k, -1, 1); } }
    const d = c.x - S.player.x; c.rubber = clamp(1 - d / 48000, .9, 1.09);
    b.shoot -= .07; if (b.shoot < 0 && S.time > 4 && c.alive && !S.bare) { const tg = findTarget(c, c.weapon.range); b.shoot = (tg ? 2.4 : .8) + R() * (6.5 - o.tier); if (tg) fire(c, tg); }
  };
  S.step = () => {
    const dt = DT; S.clock += dt; if (S.phase === 'race') S.time += dt; else if (S.phase === 'done') S.late = (S.late || 0) + dt; /* the clock runs on for the cars behind you */ const pl = S.player;
    for (const c of S.cars) {
      c.brk = c.me || c.x < pl.x - 150; // only the player and the cars behind bring planks down
      if (!c.alive) { c.px = c.x; c.py = c.y; c.pa = c.a; c.dead -= dt; if (c.dead <= 0) respawn(c); continue; }
      if (c.inv > 0) c.inv -= dt; if (c.cd > 0) c.cd -= dt;
      if (c.burn > 0) { c.burn -= dt * 26; hurt(c, dt * 26, c.burnBy, 'burn'); if (S.events.length && S.events[S.events.length - 1].type === 'hurt') S.events.pop(); if (!c.alive) continue; }
      if (S.phase === 'race' && !c.finish) { if (!c.me) ai(c, dt); if (mode.nitro && c.boost < .1) c.boost = .2; }
      if (c.finish) { c.inTurn = 0; c.inBrake = c.x > t.len + 1300; if (c.inBrake && Math.abs(c.vx) < 80) c.hold = true; c.assist = 1; c.boost = 0; }
      if (c.assist && !c.ground && !c.inTurn && (S.tk = (S.tk || 0) + 1) % 8 === 0) c.landA = predict(c, t).a;
      stepCar(c, t, dt, (type, v) => {
        if (type === 'flip') { c.boost = Math.min(5, Math.max(c.boost, 0) + (.45 + .45 * v) * c.st.nitro); if (c.boostKind !== 1 || c.boost < 2) c.boostKind = 0; c.trail = v; const sp = Math.hypot(c.vx, c.vy) || 1, k = Math.min(1 + 170 / sp, Math.max(1, 2600 / sp)); c.vx *= k; c.vy *= k; ev('flip', c, v); }
        else if (type === 'land') ev('land', c, v);
        else if (type === 'roof') { ev('roof', c, v); hurt(c, clamp((v - 200) * .075, 5, 70) * (c.me ? 1 : .6), null, 'roof'); c.vx *= .8; }
        else if (type === 'bump') ev('land', c, v);
        else if (type === 'wreck') kill(c, null);
      });
      if (!isFinite(c.x + c.y)) { c.x = c.px; c.y = c.py; c.vx = c.vy = c.w = 0; kill(c); }
      const pit = t.pits.find(p => c.x > p.x0 && c.x < p.x1 && c.y > p.y); if (pit) kill(c, null);
      if (!pit && c.y > t.gy(c.x) + 320) kill(c, null);
      for (const h of S.hazards) if (h.on && Math.abs(h.x - c.x) < 62 && Math.abs(h.y - c.y - 20) < 70) { h.on = false; if (h.k === 'barrel') { ev('blast', c); hurt(c, 30, null); c.vy -= 200; } else { c.vx *= .9; S.events.push({ type: 'planks', x: h.x, y: h.y, car: c }); } }
      if (!c.finish && c.x >= t.len) { c.finish = S.time + (S.late || 0); S.order.push(c); if (c.me) { ev('finish', c); S.phase = 'done'; } }
    }
    // planks fall a moment after the first wheel touches them, and are back before the player sees them again
    for (const d of S.broke) if (Math.abs((d.x0 + d.x1) / 2 - pl.x) < 9000) for (const q of d.tiles) if (q.t) { q.t += dt; if (!q.off && q.t > .42) { q.off = true; S.events.push({ type: 'tile', x: (q.x0 + q.x1) / 2, y: q.y }); } else if (q.t > 2.5 && (pl.x < q.x0 - 2600 || pl.x > q.x1 + 2600)) { q.t = 0; q.off = false; } }
    // crates work like a slot machine: grab one, it keeps rolling, then it pays out
    if (pl.alive && !pl.finish) for (const k of S.crates) if (k.on && Math.abs(k.x - pl.x) < 92 && Math.abs(k.y - pl.y) < 92) { k.on = false; S.slots.push(SLOT[Math.floor(R() * SLOT.length)]); S.got = (S.got || 0) + 1; S.events.push({ type: 'crate', x: k.x, y: k.y, car: pl }); }
    if (!S.slot && S.slots.length) S.slot = { k: S.slots.shift(), t: 0, done: false };
    if (S.slot) { const q = S.slot; q.t += dt * (S.slots.length ? 1.8 : 1); if (!q.done && q.t > 1.9) { q.done = true; if (q.k === 'missile' && S.bare || q.k === 'ammo' && S.bare) q.k = 'cash'; if (q.k === 'cash') S.cash += 150; else if (q.k === 'ammo') pl.ammo = Math.min(60, pl.ammo + 15); else if (q.k === 'repair') pl.life = Math.max(pl.life, 100); else S.missiles += 2; ev('prize', pl, q.k); } if (q.t > 2.7) S.slot = null; }
    for (let i = S.shots.length - 1; i >= 0; i--) {
      const s = S.shots[i]; s.life -= dt; s.px = s.x; s.py = s.y;
      if (s.hom && (!s.tg || !s.tg.alive)) s.tg = findTarget(s.by, 1900);
      if (s.tg && s.tg.alive && (s.hom || s.by.me)) { const q = s.tg, dx = q.x - s.x, dy = q.y - s.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, dt * (s.hom ? 8 : 6)), v = s.w.spd; s.vx += (q.vx + dx / d * v - s.vx) * k; s.vy += (q.vy + dy / d * v - s.vy) * k; }
      s.x += s.vx * dt; s.y += s.vy * dt; let gone = s.life <= 0;
      if (!gone) for (const c of S.cars) { if (c === s.by || !c.alive || c.finish) continue; // swept test
        const ex = s.x - s.px, ey = s.y - s.py, l2 = ex * ex + ey * ey || 1, u = clamp(((c.x - s.px) * ex + (c.y - s.py) * ey) / l2, 0, 1); if (Math.hypot(s.px + ex * u - c.x, s.py + ey * u - c.y) < 50) { if (!s.by.me && !c.me && R() < .4) continue; hit(s, c); gone = true; break; } }
      if (gone) S.shots.splice(i, 1);
    }
    if (S.phase === 'race' && (S.tt = (S.tt || 0) + 1) % 10 === 0) {
      const w = pl.weapon; const n = pl.alive && !S.bare ? findTarget(pl, S.missiles ? 1900 : w.range) : null; if (n !== S.target) { S.target = n; S.lock = 0; }
      const q = S.cars.slice().sort((a, b) => (a.finish || 1e9) - (b.finish || 1e9) || b.x - a.x); q.forEach((c, i) => { if (c.me && c.rank > i + 1 && S.time > 1) ev('pass', c, i + 1); c.rank = i + 1; });
    }
    if (S.target) S.lock = Math.min(1, S.lock + dt * 4);
  };
  S.standings = () => { const v = c => c.finish || S.time + (S.late || 0) + Math.max(.05, (t.len - c.x) / (c.st.vmax * .86)); return S.cars.map(c => ({ name: c.name, me: c.me, boss: !!c.boss, time: v(c) })).sort((a, b) => a.time - b.time); };
  return S;
}
const carIndex = id => Math.max(0, CARS.findIndex(c => c.id === id));
export function rewards(S, { tier, mode }, PLACE_PAY, TIER_PAY) {
  const place = S.standings().findIndex(q => q.me) + 1, m = MODES[mode] || MODES.race; let pay = Math.round(PLACE_PAY[place - 1] * TIER_PAY[tier] * m.pay / 10) * 10; if (mode === 'jackpot' && place > 1) pay = 0;
  return { place, pay, kills: S.kills, killPay: S.kills * 100, flips: S.player.flips, flipPay: S.player.flips * 10, cash: S.cash, total: pay + S.kills * 100 + S.player.flips * 10 + S.cash, time: S.player.finish };
}
