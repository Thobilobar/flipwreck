// Game content. Pure data: no DOM, no Telegram.
// A car is described by its parts. m = body mass, cd = air resistance, turn = spin rate the gyro can hold,
// bars: [steps filled at the factory, steps you can add]. What a step means physically is written once, in partsOf().
export const CARS = [
  { id: 'mudlark',  price: 0,      cores: 0,   step: 1100,   m: 1.00, cd: 1.00, turn: 6.7, wb: 40, h: 17, r: 17, axles: [-40, 40],     bars: { engine: [1, 4], nitro: [1, 4], armor: [1, 4] }, parts: ['bull', 'jerry', 'rack', 'snorkel'] },
  { id: 'jackal',   price: 10000,   cores: 0,   step: 2600,  m: .80,  cd: 1.10, turn: 7.4, wb: 41, h: 16, r: 19, axles: [-41, 41],     bars: { engine: [2, 4], nitro: [2, 4], armor: [1, 4] }, parts: ['spikes', 'wing', 'flag', 'jerry'] },
  { id: 'drayman',  price: 40000,  cores: 25,  step: 4800,  m: 1.60, cd: 1.35, turn: 6.2, wb: 42, h: 19, r: 19, axles: [-42, 42],     bars: { engine: [5, 4], nitro: [3, 4], armor: [3, 4] }, parts: ['bull', 'chains', 'horns', 'flag'] },
  { id: 'velour',   price: 105000,  cores: 45,  step: 9000,  m: .85,  cd: .75,  turn: 7.6, wb: 44, h: 11, r: 15, axles: [-44, 42],     bars: { engine: [4, 4], nitro: [5, 4], armor: [2, 4] }, parts: ['wing', 'blower', 'fins', 'spikes'] },
  { id: 'nightcab', price: 210000,  cores: 70,  step: 15000,  m: 1.25, cd: 1.10, turn: 6.6, wb: 42, h: 15, r: 19, axles: [-42, 44],     bars: { engine: [7, 4], nitro: [5, 4], armor: [4, 4] }, parts: ['bull', 'blower', 'horns', 'chains', 'flag'] },
  { id: 'centipede',price: 370000, cores: 100, step: 23000,  m: 1.80, cd: 1.20, turn: 6.3, wb: 44, h: 18, r: 16, axles: [-44, -3, 44], bars: { engine: [9, 4], nitro: [7, 4], armor: [6, 4] }, parts: ['spikes', 'rack', 'snorkel', 'jerry', 'chains'] },
  { id: 'comet',    price: 600000, cores: 140, step: 34000,  m: .92,  cd: .70,  turn: 7.8, wb: 46, h: 13, r: 16, axles: [-46, 44],     bars: { engine: [8, 4], nitro: [8, 4], armor: [4, 4] }, parts: ['fins', 'wing', 'blower', 'spikes', 'flag'] },
  { id: 'monolith', price: 900000, cores: 200, step: 48000, F: 1.12, m: 2.00, cd: 1.36, turn: 6.4, wb: 45, h: 20, r: 20, axles: [-45, 45],     bars: { engine: [11, 4], nitro: [10, 4], armor: [9, 4] }, parts: ['bull', 'horns', 'chains', 'rack', 'snorkel', 'flag'] },
];
// The armoured convoy of the heist. Not for sale. They obey the same physics as every car: bigger motor, much more mass, thicker hull.
export const RIGS = [
  { id: 'courier', size: 's', loot: 1900,  F: 1.3, hull: 1.0, m: 1.70, cd: 1.3, turn: 5.6, wb: 46, h: 18, r: 18, axles: [-46, 46],          bars: { engine: [4, 5], nitro: [2, 3], armor: [2, 4] }, parts: [] },
  { id: 'hauler',  size: 'm', loot: 1150, F: 2.0, hull: 1.35, m: 2.90, cd: 1.6, turn: 4.6, wb: 62, h: 23, r: 19, axles: [-62, -22, 62],     bars: { engine: [4, 5], nitro: [2, 3], armor: [2, 4] }, parts: [] },
  { id: 'vault',   size: 'l', loot: 2500, F: 2.9, hull: 1.9, m: 4.60, cd: 1.9, turn: 4.0, wb: 82, h: 29, r: 22, axles: [-82, -35, 36, 82], bars: { engine: [4, 5], nitro: [2, 3], armor: [2, 4] }, parts: [] },
];
export const carById = id => CARS.find(c => c.id === id) || RIGS.find(c => c.id === id) || CARS[0];
export const LANES = ['engine', 'nitro', 'armor'], GUN_STEPS = 5;
export const upgradeCost = car => car.step;                                   // one price per step, like buying the same part again
export const gunCost = w => Math.round((900 + w.price * .12) / 100) * 100;     // a gun's upgrades belong to the gun
// The only place where garage choices become physics. Everything else follows from motion.
// F engine pull, red red-line speed, mu tyre grip, hull energy the frame can absorb, cd air resistance, df downforce.
export function partsOf(carId, up = {}, wheelId = 'stock', on = []) {
  const c = carById(carId), w = wheelById(wheelId), L = (k, w) => c.bars[k][0] + w * Math.min(c.bars[k][1], up[k] || 0), e = L('engine', .5), n = L('nitro', .5), a = L('armor', 1); // factory parts are big, your own steps are finer
  const s = { m: c.m + .012 * e + .006 * n + .012 * a + (w.m || 0), F: (1900 + 135 * e) * (c.F || 1), red: (1440 + 42 * e) * (w.roll || 1), mu: 4.7 * (w.grip || 1), hull: 6e5 * (.66 + .20 * a) * (c.hull || 1) + (w.hull || 0), cd: c.cd, df: 0, nosF: .34 + .05 * n, nosR: .42 + .026 * n, nosT: .8 + .13 * n, turn: c.turn, ammo: 1 };
  for (const p of on) { const q = c.parts.includes(p) && PARTS[p]; if (!q) continue; s.m += q.m || 0; s.F += q.F || 0; s.hull += q.hull || 0; s.cd += q.cd || 0; s.df += q.df || 0; s.nosT *= 1 + (q.nos || 0); s.ammo *= 1 + (q.ammo || 0); }
  s.m0 = c.m + .05; s.J = s.m / 1.05 * (c.wb / 41) ** 2; s.I = 1150 * (c.wb / 41) ** 2; return s; // I is per unit of mass
}
// Bolt-on parts: weight plus what the part really does.
export const PARTS = { bull: { price: 4000, hull: 9e4, m: .015 }, spikes: { price: 5000, hull: 8e4, m: .01 }, chains: { price: 3000, hull: 6e4, m: .01 }, horns: { price: 4500, hull: 7e4, m: .01 }, rack: { price: 3500, ammo: .3, m: .01 }, flag: { price: 2000, hull: 2e4 }, jerry: { price: 7000, nos: .05, m: .01 }, snorkel: { price: 4500, F: 110 }, wing: { price: 4500, df: 4e-5, cd: -.03 }, blower: { price: 6500, F: 190, m: .01 }, fins: { price: 5000, cd: -.12 } };
export const partCost = (car, p) => Math.round(PARTS[p].price * (1 + car.step / 6000) / 100) * 100; // the same part for a bigger car costs more
export const STRIPES = ['none', 'belt', 'duo', 'slash', 'flame', 'check'], STRIPE_PRICE = 2500;
export const DECALS = ['none', 'skull', 'bolt', 'star', 'eye', 'claw', 'crown'], DECAL_PRICE = 1500, COLOR_PRICE = 1000;
// What a crate can pay out
export const SLOT = ['cash', 'cash', 'cash', 'ammo', 'ammo', 'repair', 'repair', 'missile'];

// Weapons: ammo, seconds between shots, shell mass mp, muzzle speed spd, reach. Damage is the shell's energy when it hits.
// q = blast energy, heat = burning, drop = how much gravity and air bend the path, emp = seconds the engine stalls.
export const WEAPONS = [
  { id: 'rivet',   price: 0,     ammo: 500, cd: .055, n: 1, mp: .00020, spd: 2500, range: 1400, spread: .035 },
  { id: 'scatter', price: 9000, ammo: 48,  cd: .50,  n: 7, mp: .0014,  spd: 2000, range: 950,  spread: .13 },
  { id: 'lance',   price: 32000, ammo: 22,  cd: .80,  n: 1, mp: .0036,  spd: 3900, range: 2400, spread: 0 },
  { id: 'slag',    price: 60000, ammo: 380, cd: .075, n: 1, mp: .0008,  spd: 1300, range: 900,  spread: .09, heat: 4.3e4, drop: 1 },
  { id: 'thumper', price: 110000, ammo: 14,  cd: 1.0,  n: 1, mp: .0120,  spd: 1700, range: 1700, spread: 0, q: 3.0e5 },
  { id: 'arc',     price: 210000, ammo: 40,  cd: .60,  n: 1, mp: .0001,  spd: 4200, range: 1400, spread: 0, zap: 1.06e5, emp: .32, chain: 1 },
];
export const MISSILE = { id: 'missile', mp: .03, spd: 1900, range: 2600, q: 8.5e5 }, PIERCE = 7; // PIERCE: a shell strikes a small spot, so its energy bites deeper than a crash
export const weaponById = id => WEAPONS.find(w => w.id === id) || WEAPONS[0];
export const WHEELS = [ // grip = tyre friction, roll = bigger rolling size (taller gearing), m = weight, hull = side protection
  { id: 'stock',  price: 0 },
  { id: 'disc',   price: 3000,  grip: 1.04, roll: 1.005 },
  { id: 'knobby', price: 7000,  grip: 1.12, roll: 1.009 },
  { id: 'fivestar', price: 14000, grip: 1.04, roll: 1.014, m: -.01 },
  { id: 'spiked', price: 26000, grip: 1.14, roll: 1.017, hull: 8e4 },
  { id: 'saw',    price: 44000, grip: 1.10, roll: 1.020, hull: 1.5e5 },
  { id: 'slick',  price: 70000, grip: 1.08, roll: 1.030, m: -.02 },
  { id: 'web',    price: 105000, grip: 1.12, roll: 1.035, m: -.02 },
  { id: 'turbine',price: 150000, grip: 1.16, roll: 1.040, m: -.02, hull: 6e4 },
  { id: 'halo',   price: 210000, grip: 1.20, roll: 1.048, hull: 9e4, m: -.03 },
];
export const wheelById = id => WHEELS.find(w => w.id === id) || WHEELS[0];
// Nitro flames: only looks. [three colours from hot to cool, price in cores]
export const FLAMES = [['blaze', 0], ['toxic', 25], ['ice', 25], ['rose', 40], ['violet', 40], ['gold', 60], ['ghost', 80], ['neon', 0, 10], ['midnight', 0, 25], ['aurora', 0, 45]].map(([id, price, rank]) => ({ id, price, rank })); // rank: not for sale, it comes with that driver rank
// [hottest, warm, body, cooling, the glow around it]
export const FLAME = { blaze: ['#fff7dc', '#ffd873', '#ff9a3c', '#c8553a', '#ff6a1f'], toxic: ['#f6ffdc', '#d4ff6a', '#5fdc36', '#2f7d3c', '#3fae2a'], ice: ['#f4fdff', '#b8f0ff', '#4fc3ff', '#35609c', '#2f8fe0'], rose: ['#fff0f6', '#ffb8d8', '#ff5fa8', '#a8386f', '#ff3f92'], violet: ['#f8f0ff', '#d9b8ff', '#9a5cff', '#5a3a9c', '#7a3cff'], gold: ['#fffbe0', '#ffe98a', '#ffc21f', '#a8761f', '#ffae00'], ghost: ['#ffffff', '#d8fff4', '#7fe8d0', '#4a7a78', '#a8fff0'], neon: ['#ffffff', '#8dfff2', '#ff4fd8', '#5a2aff', '#ff4fd8'], midnight: ['#ffe9a8', '#ff8a5c', '#5a3cff', '#1b1a5c', '#3f2fd8'], aurora: ['#ffffff', '#b8ffcf', '#2fe0a8', '#7a4fff', '#49ffc0'] };
export const ITEMS = { shield: { power: 25 }, missiles: { power: 50 }, n2o: { power: 50 } }; // boosters: from the shop by watching, from crates and from ranks. Never for cores.

// Tracks: seed + recipe. env decides the look.
export const TRACKS = [
  { id: 'coral_gorge', env: 'canyon', seed: 11, tier: 1, len: 102000, mix: { steps: 1, spire: 1, ring: 1, roll: 3, dash: 1, flow: 2, trestle: 1, kick: 3, ramp: 2, peak: 1, bowl: 1, cave: 1, stack: 1, drop: 1 } },
  { id: 'hollow_mesa', env: 'canyon', seed: 27, tier: 2, len: 114000, mix: { teeth: 1, steps: 1, spire: 1, pocket: 1, ring: 1, roll: 2, dash: 1, flow: 2, trestle: 1, mesa: 1, kick: 3, ramp: 1, peak: 1, bowl: 1, wall: 1, cave: 2, stack: 1, drop: 1, pit: 1 } },
  { id: 'widows_drop', env: 'canyon', seed: 38, tier: 3, len: 126000, mix: { teeth: 1, spire: 1, dome: 1, steps: 1, pocket: 1, plunge: 1, ring: 1, roll: 1, dash: 1, flow: 2, trestle: 1, mesa: 1, kick: 3, peak: 2, bowl: 1, wall: 2, cave: 1, stack: 1, islands: 1, drop: 2, pit: 1, bridge: 1 } },
  { id: 'aurora_pass', env: 'frost', seed: 45, tier: 1, len: 102000, mix: { teeth: 1, spire: 1, steps: 1, ring: 1, roll: 3, dash: 1, flow: 2, mesa: 1, kick: 3, ramp: 1, peak: 1, bowl: 1, cave: 2, bridge: 1, drop: 1 } },
  { id: 'glass_cavern', env: 'frost', seed: 52, tier: 2, len: 114000, mix: { spire: 1, dome: 1, pocket: 1, plunge: 1, roll: 1, dash: 1, flow: 2, mesa: 1, kick: 2, peak: 1, bowl: 1, wall: 1, cave: 4, stack: 1, bridge: 1, drop: 1 } },
  { id: 'white_maw', env: 'frost', seed: 63, tier: 3, len: 126000, mix: { teeth: 1, spire: 1, steps: 1, ring: 1, plunge: 1, pocket: 1, roll: 1, dash: 1, flow: 2, mesa: 2, kick: 3, peak: 2, bowl: 1, wall: 2, cave: 2, islands: 1, bridge: 2, drop: 2, pit: 1 } },
  { id: 'sump_city', env: 'city', seed: 74, tier: 1, len: 102000, mix: { steps: 1, dome: 1, ring: 1, roll: 2, dash: 1, flow: 2, trestle: 1, kick: 3, ramp: 2, bowl: 1, cave: 1, stack: 2, islands: 1, drop: 1 } },
  { id: 'overpass_13', env: 'city', seed: 81, tier: 2, len: 114000, mix: { teeth: 1, steps: 1, dome: 1, spire: 1, ring: 2, plunge: 1, roll: 1, dash: 1, flow: 2, trestle: 2, kick: 3, ramp: 1, peak: 1, bowl: 1, wall: 1, cave: 1, stack: 2, islands: 1, drop: 1, pit: 1 } },
  { id: 'blackout_row', env: 'city', seed: 97, tier: 3, len: 126000, mix: { dome: 2, spire: 1, steps: 1, ring: 1, pocket: 1, roll: 1, dash: 1, flow: 2, trestle: 1, mesa: 1, kick: 3, ramp: 1, peak: 1, bowl: 1, wall: 2, cave: 2, stack: 1, islands: 1, drop: 1, pit: 1, bridge: 1 } },
  { id: 'lilac_dunes', env: 'dunes', seed: 104, tier: 1, len: 102000, mix: { teeth: 1, spire: 1, steps: 1, ring: 1, roll: 3, dash: 1, flow: 2, trestle: 1, kick: 3, ramp: 2, peak: 1, bowl: 2, stack: 1, drop: 2 } },
  { id: 'rib_valley', env: 'dunes', seed: 118, tier: 2, len: 114000, mix: { teeth: 1, spire: 1, steps: 1, ring: 1, pocket: 1, roll: 3, dash: 1, flow: 3, trestle: 1, kick: 3, ramp: 1, peak: 1, bowl: 2, wall: 1, cave: 1, stack: 1, drop: 1, pit: 1 } },
  { id: 'last_mirage', env: 'dunes', seed: 126, tier: 3, len: 126000, mix: { teeth: 1, spire: 1, steps: 1, dome: 1, ring: 1, pocket: 1, plunge: 1, roll: 2, dash: 1, flow: 3, mesa: 1, kick: 3, peak: 2, bowl: 2, wall: 1, cave: 1, islands: 1, drop: 2, pit: 1, bridge: 1 } },
  // 1.8: the tank roads. Added as new tracks, so nobody's records on the old ones are touched
  { id: 'tanker_bluff', env: 'canyon', seed: 143, tier: 2, len: 112000, mix: { farm: 2, tent: 1, steps: 1, spire: 1, ring: 1, roll: 2, flow: 2, trestle: 1, kick: 2, ramp: 1, peak: 1, bowl: 1, stack: 1, drop: 1 } },
  { id: 'frozen_pipeline', env: 'frost', seed: 157, tier: 1, len: 102000, mix: { farm: 1, tent: 2, spire: 1, ring: 1, roll: 3, dash: 1, flow: 2, mesa: 1, kick: 2, bowl: 1, cave: 1, bridge: 1, drop: 1 } },
  { id: 'refinery_9', env: 'city', seed: 169, tier: 3, len: 124000, mix: { farm: 3, tent: 2, teeth: 1, dome: 1, ring: 1, pocket: 1, dash: 1, flow: 2, trestle: 1, kick: 2, peak: 1, bowl: 1, wall: 1, cave: 1, stack: 1, drop: 1, pit: 1 } },
  { id: 'oil_mirage', env: 'dunes', seed: 181, tier: 2, len: 114000, mix: { farm: 2, tent: 2, teeth: 1, spire: 1, plunge: 1, roll: 2, flow: 3, kick: 2, ramp: 1, bowl: 2, mesa: 1, drop: 1, pit: 1 } },  // 1.9: the switchback roads
  { id: 'boomerang_pass', env: 'frost', seed: 194, tier: 2, len: 112000, mix: { hairpin: 2, spire: 1, plunge: 1, ring: 1, roll: 2, flow: 2, mesa: 1, kick: 2, bowl: 1, cave: 1, log: 2, drop: 1, dash: 1 } },
  { id: 'rebound_row', env: 'city', seed: 207, tier: 1, len: 104000, mix: { hairpin: 1, tent: 1, dome: 1, ring: 1, roll: 2, flow: 2, trestle: 1, kick: 2, ramp: 1, bowl: 1, log: 2, stack: 1, dash: 1 } },
  { id: 'echo_canyon', env: 'canyon', seed: 218, tier: 3, len: 124000, mix: { hairpin: 2, teeth: 1, spire: 1, pocket: 1, plunge: 1, farm: 1, flow: 2, kick: 2, peak: 1, bowl: 1, log: 2, wall: 1, cave: 1, drop: 1, dash: 1, stack: 1 } },
];
export const trackById = id => TRACKS.find(t => t.id === id) || null;

// What the road is made of: grip = share of normal tyre grip, soft = how much it drags on the wheels.
export const SURFACE = { canyon: { grip: 1, soft: 0 }, frost: { grip: .86, soft: 0 }, city: { grip: 1.04, soft: 0 }, dunes: { grip: .93, soft: 26 } };
// Special events (red cards)
export const MODES = {
  race:    { pay: 1 },
  jackpot: { pay: 2.4, special: true },            // only first place pays
  burn:    { pay: 1.35, special: true, nitro: true, own: true }, // everyone boosts all race. own = keeps its own records
  heavy:   { pay: 1.6, special: true, cars: ['monolith', 'centipede', 'drayman'] },
  bare:    { pay: 1.45, special: true, bare: true },   // no weapons at all
  pellet:  { pay: 1.5, special: true, gun: 'scatter' }, // everybody gets the same scattergun
  sprint:  { pay: 1.5, special: true, cars: ['velour', 'comet'] },
  heist:   { pay: 0, special: true, own: true, convoy: ['courier', 'hauler', 'vault', 'hauler', 'vault', 'hauler', 'hauler'] }, // wreck a truck, keep its cash. Places pay nothing
  longshot:{ pay: 1.5, special: true, gun: 'lance' },
  jolt:    { pay: 1.5, special: true, gun: 'arc' },
  acid:    { pay: 1.5, special: true, gun: 'slag' },
  mortar:  { pay: 1.5, special: true, gun: 'thumper' },
  twins:   { pay: 1.6, special: true, own: true, twins: true, gun: 'rivet' }, // everybody, the player too: same car, same steps, same gun
};
// ---------- the road: how a career is laid out ----------
// A stage belongs to one boss. It is cut into legs; every leg ends at a gate. The last gate is the boss, the others are roadblocks.
// Races give stars, stars open the next gate, a gate is passed by winning it.
export const legsOf = boss => boss < 1 ? 2 : boss < 4 ? 3 : 4;
export const starsFor = (boss, leg) => [4, 6, 8, 10, 11, 12, 13, 14][Math.min(7, boss)] + (leg ? 1 : 0) + (boss > 10 ? 1 : 0);
// Harder races pay more stars: [1st, 2nd, 3rd] for easy, normal and hard.
export const STARS = [0, [2, 1, 1], [3, 2, 1], [4, 3, 2]];
export const starsOf = (place, tier) => STARS[tier][place - 1] || 0;
export const haulStars = (n, tier) => n > 3 ? STARS[tier][0] : n > 1 ? STARS[tier][1] : n ? 1 : 0; // the heist counts trucks, not places
const GATES = Array.from({ length: 15 }, (_, b) => legsOf(b)), FULL = GATES.reduce((a, b) => a + b, 0);
// How strong the rivals of a leg are, in Power (the same number the garage shows for your car).
export const legPower = (boss, leg = 0) => { let g = leg; for (let i = 0; i < Math.min(15, boss); i++) g += GATES[i]; return Math.round(92 + 650 * Math.min(1, g / FULL) ** .6 + (boss >= 15 ? Math.min(110, 2.5 * ((boss - 15) * 4 + leg)) : 0)); };
export const RISK = [0, -40, 0, 38];                  // easy, normal and hard races of a leg
export const GATE_UP = 75, BOSS_UP = 40, WEAR = 15;    // a roadblock stands this much above its leg; every lost try takes WEAR off for good
const mid = (v, a, b) => Math.min(b, Math.max(a, v));
// Rivals never leave you behind for good and never become scenery. An easy race is always easy for the car you have.
export const needOf = (boss, leg, tier, power, form = 0) => Math.round(mid(tier === 1 ? Math.min(legPower(boss, leg) + RISK[1], power - 35) + Math.min(0, form) : legPower(boss, leg) + RISK[tier] + form, power - 95 + (tier > 1 || form < 0 ? form : 0), power + 85));
export const gateNeed = (boss, leg, tries, power, form = 0) => Math.round(Math.min(form + legPower(boss, leg) + (leg === legsOf(boss) - 1 ? Math.min(BOSS_UP, 20 * boss - 30) : Math.min(GATE_UP, 30 + 15 * boss)) /* the first stages are a gentle start */, power + 115) - WEAR * Math.min(12, tries));
// Form: somebody who keeps winning meets stronger rivals for more prize money. Losing takes it back twice as fast, and a run of bad races goes below zero: the rivals ease off little by little.
export const FORM_MAX = 70, FORM_MIN = -80, formAfter = (form, place, tier) => mid(form + (place === 1 ? [0, 2, 6, 9][tier] : place > 3 ? form > 0 ? -14 : -9 : 0), FORM_MIN, FORM_MAX), formPay = form => 1 + Math.max(0, form) / 200;
export const oddsOf = lead => lead >= 32 ? 'easy' : lead >= -16 ? 'fair' : lead >= -52 ? 'hard' : 'brutal';
export const PLACE_PAY = [1000, 620, 420, 260, 170, 110, 70, 40];
export const TIER_PAY = [0, .65, 1, 1.5];
// Prize money follows the road: the further you are, the richer the races.
export const stagePay = boss => { const b = Math.min(20, boss); return 1 + .06 * b + .017 * b * b; };
export const purse = (place, tier, mode, boss = 0) => mode === 'jackpot' && place > 1 ? 0 : Math.round(PLACE_PAY[place - 1] * TIER_PAY[tier] * (MODES[mode] || MODES.race).pay * stagePay(boss) / 10) * 10;

// What a truck carries. It pays once: after that it is empty.
export const lootOf = (rig, tier, boss = 0) => Math.round(rig.loot * .22 * TIER_PAY[tier] * stagePay(boss) / 10) * 10;
// The car of a one-model race follows from its seed, so the card can show it. Everybody gets the same steps.
export const twinCar = ev => ev.car || CARS[1 + ev.seed % (CARS.length - 1)].id;
export const twinUp = (id, tier) => { const c = carById(id), up = {}; for (const k of LANES) up[k] = Math.min(c.bars[k][1], tier); return up; };
export const recKey = ev => MODES[ev.mode] && MODES[ev.mode].own ? ev.track + '.' + ev.mode : ev.track;

// Boss ladder: 5 crews of 3.
export const CREWS = [
  { id: 'kettles',  color: '#ff6b57', bosses: ['spud', 'mrs_boil', 'old_rivet'], envs: ['canyon'] },
  { id: 'coldsnap', color: '#6fd6ff', bosses: ['flurry', 'numb', 'mother_ice'], envs: ['frost'] },
  { id: 'gridlock', color: '#ffd166', bosses: ['toll', 'red_light', 'the_mayor'], envs: ['city'] },
  { id: 'dustmoth', color: '#c79bff', bosses: ['whisper', 'silk', 'lantern'], envs: ['dunes'] },
  { id: 'nullcrew', color: '#5ef2c2', bosses: ['ping', 'static', 'zero'], envs: ['city', 'frost', 'canyon'] },
];
export const BOSSES = CREWS.flatMap((c, ci) => c.bosses.map((id, i) => ({
  id, crew: c.id, color: c.color, n: ci * 3 + i, envs: c.envs,
  wins: Math.min(6, 2 + i + Math.floor(ci / 2)), cores: 10 + ci * 5 + i * 5,
  trick: id === 'static' ? 'pulse' : ['barrels', 'slick', 'chain'][i], car: CARS[Math.min(CARS.length - 1, 1 + ci + i)].id, weapon: WEAPONS[Math.min(5, ci + i)].id,
})));
// How a boss paints the car: crew colour, a crown on the door.
export const bossLook = b => ({ col: b.color, stripe: ['duo', 'slash', 'flame'][b.n % 3], scol: '#1c1030', decal: 'crown', on: [], own: [] });
// Which road a boss picks. The first lap was balanced on the first twelve roads and keeps them; later laps use every road.
export const bossTrack = (b, beaten) => { const q = (beaten < 15 ? TRACKS.slice(0, 12) : TRACKS).filter(t => b.envs.includes(t.env)); return q[(b.n * 5 + beaten) % q.length]; };
export const RIVALS = ['Moxie', 'Grub', 'Tinker', 'Vex', 'Dollop', 'Hatch', 'Sorrel', 'Pike', 'Jinx', 'Bramble', 'Odd Job', 'Cricket', 'Fennel', 'Knuckles', 'Rook', 'Tallow'];
