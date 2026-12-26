// Game content. Pure data: no DOM, no Telegram.
// up = how many upgrade steps each lane has; parts = bolt-on extras (bought per car)
export const CARS = [
  { id: 'mudlark',  price: 0,      cores: 0,   spd: 1400, acc: 2300, turn: 6.7, arm: 1.00, wb: 40, h: 17, r: 17, axles: [-40, 40],     up: { gun: 5, engine: 5, nitro: 4, armor: 5 }, parts: ['bull', 'jerry', 'rack', 'snorkel'] },
  { id: 'jackal',   price: 9000,   cores: 0,   spd: 1455, acc: 2500, turn: 7.5, arm: 0.92, wb: 41, h: 16, r: 19, axles: [-41, 41],     up: { gun: 4, engine: 6, nitro: 6, armor: 3 }, parts: ['spikes', 'wing', 'flag', 'jerry'] },
  { id: 'drayman',  price: 22000,  cores: 30,  spd: 1455, acc: 2400, turn: 6.2, arm: 1.35, wb: 42, h: 19, r: 19, axles: [-42, 42],     up: { gun: 5, engine: 5, nitro: 4, armor: 7 }, parts: ['bull', 'chains', 'horns', 'flag'] },
  { id: 'velour',   price: 45000,  cores: 50,  spd: 1560, acc: 2620, turn: 7.6, arm: 0.90, wb: 44, h: 11, r: 15, axles: [-44, 42],     up: { gun: 4, engine: 7, nitro: 7, armor: 3 }, parts: ['wing', 'blower', 'fins', 'spikes'] },
  { id: 'nightcab', price: 80000,  cores: 80,  spd: 1540, acc: 2700, turn: 6.6, arm: 1.20, wb: 42, h: 15, r: 19, axles: [-42, 44],     up: { gun: 6, engine: 6, nitro: 5, armor: 6 }, parts: ['bull', 'blower', 'horns', 'chains', 'flag'] },
  { id: 'centipede',price: 130000, cores: 120, spd: 1555, acc: 2680, turn: 6.3, arm: 1.65, wb: 44, h: 18, r: 16, axles: [-44, -3, 44], up: { gun: 7, engine: 5, nitro: 5, armor: 8 }, parts: ['spikes', 'rack', 'snorkel', 'jerry', 'chains'] },
  { id: 'comet',    price: 190000, cores: 160, spd: 1660, acc: 2900, turn: 7.8, arm: 1.05, wb: 46, h: 13, r: 16, axles: [-46, 44],     up: { gun: 5, engine: 8, nitro: 8, armor: 5 }, parts: ['fins', 'wing', 'blower', 'spikes', 'flag'] },
  { id: 'monolith', price: 280000, cores: 220, spd: 1640, acc: 2880, turn: 6.5, arm: 1.90, wb: 45, h: 20, r: 20, axles: [-45, 45],     up: { gun: 8, engine: 7, nitro: 6, armor: 8 }, parts: ['bull', 'horns', 'chains', 'rack', 'snorkel', 'flag'] },
];
export const carById = id => CARS.find(c => c.id === id) || CARS[0];
// Upgrade lanes. Each level costs base * (level+1) * car factor. The number of levels belongs to the car.
export const UPGRADES = { gun: { base: 500 }, engine: { base: 600 }, nitro: { base: 500 }, armor: { base: 550 } };
export const upgradeCost = (car, lane, lvl) => Math.round(UPGRADES[lane].base * (lvl + 1) * (1 + car.price / 40000) / 50) * 50;
// Bolt-on parts: small bonus, visible on the car.
export const PARTS = { bull: { price: 4000, arm: 1.06 }, spikes: { price: 5000, arm: 1.05 }, chains: { price: 3000, arm: 1.04 }, horns: { price: 4500, gun: 1.05 }, rack: { price: 3500, gun: 1.04 }, flag: { price: 2000, nitro: 1.03 }, jerry: { price: 3000, nitro: 1.05 }, snorkel: { price: 3000, acc: 1.03 }, wing: { price: 4500, spd: 1.012 }, blower: { price: 6000, acc: 1.05 }, fins: { price: 5000, spd: 1.01 } };
export const partMods = (carId, on = []) => { const m = { arm: 1, gun: 1, nitro: 1, acc: 1, spd: 1 }, have = carById(carId).parts; for (const p of on) if (have.includes(p)) for (const k in m) m[k] *= PARTS[p][k] || 1; return m; };
export const STRIPES = ['none', 'belt', 'duo', 'slash', 'flame', 'check'], STRIPE_PRICE = 2500;
export const DECALS = ['none', 'skull', 'bolt', 'star', 'eye', 'claw', 'crown'], DECAL_PRICE = 1500, COLOR_PRICE = 1000;
// What a crate can pay out
export const SLOT = ['cash', 'cash', 'cash', 'ammo', 'ammo', 'repair', 'repair', 'missile'];

export const WEAPONS = [
  { id: 'rivet',   price: 0,     dmg: 20, cd: .24, n: 1, spd: 2300, range: 1400, spread: .02 },
  { id: 'scatter', price: 12000, dmg: 11, cd: .55, n: 5, spd: 2000, range: 1050, spread: .11 },
  { id: 'lance',   price: 25000, dmg: 62, cd: .85, n: 1, spd: 3800, range: 2300, spread: 0 },
  { id: 'slag',    price: 42000, dmg: 14, cd: .30, n: 1, spd: 1800, range: 1150, spread: .05, burn: 34 },
  { id: 'thumper', price: 68000, dmg: 70, cd: 1.0, n: 1, spd: 1700, range: 1650, spread: 0, splash: 210 },
  { id: 'arc',     price: 98000, dmg: 34, cd: .50, n: 1, spd: 4200, range: 1350, spread: 0, chain: 2 },
];
export const weaponById = id => WEAPONS.find(w => w.id === id) || WEAPONS[0];
export const WHEELS = [
  { id: 'stock',  price: 0 },
  { id: 'disc',   price: 3000,  acc: 1.03 },
  { id: 'knobby', price: 6000,  acc: 1.06 },
  { id: 'fivestar', price: 10000, spd: 1.01, acc: 1.03 },
  { id: 'spiked', price: 18000, acc: 1.08, arm: 1.05 },
  { id: 'saw',    price: 26000, acc: 1.06, arm: 1.10 },
  { id: 'slick',  price: 36000, spd: 1.025 },
  { id: 'web',    price: 48000, spd: 1.025, acc: 1.05 },
  { id: 'turbine',price: 75000, spd: 1.03, acc: 1.10, arm: 1.05 },
  { id: 'halo',   price: 110000, spd: 1.04, acc: 1.10, arm: 1.10 },
];
export const wheelById = id => WHEELS.find(w => w.id === id) || WHEELS[0];
export const ITEMS = { shield: { price: 10 }, missiles: { price: 10 }, n2o: { price: 10 } };

// Tracks: seed + recipe. env decides the look.
export const TRACKS = [
  { id: 'coral_gorge', env: 'canyon', seed: 11, tier: 1, len: 102000, mix: { roll: 3, dash: 1, flow: 2, trestle: 1, kick: 3, ramp: 2, peak: 1, bowl: 1, cave: 1, stack: 1, drop: 1 } },
  { id: 'hollow_mesa', env: 'canyon', seed: 27, tier: 2, len: 114000, mix: { roll: 2, dash: 1, flow: 2, trestle: 1, mesa: 1, kick: 3, ramp: 1, peak: 1, bowl: 1, wall: 1, cave: 2, stack: 1, drop: 1, pit: 1 } },
  { id: 'widows_drop', env: 'canyon', seed: 38, tier: 3, len: 126000, mix: { roll: 1, dash: 1, flow: 2, trestle: 1, mesa: 1, kick: 3, peak: 2, bowl: 1, wall: 2, cave: 1, stack: 1, islands: 1, drop: 2, pit: 1, bridge: 1 } },
  { id: 'aurora_pass', env: 'frost', seed: 45, tier: 1, len: 102000, mix: { roll: 3, dash: 1, flow: 2, mesa: 1, kick: 3, ramp: 1, peak: 1, bowl: 1, cave: 2, bridge: 1, drop: 1 } },
  { id: 'glass_cavern', env: 'frost', seed: 52, tier: 2, len: 114000, mix: { roll: 1, dash: 1, flow: 2, mesa: 1, kick: 2, peak: 1, bowl: 1, wall: 1, cave: 4, stack: 1, bridge: 1, drop: 1 } },
  { id: 'white_maw', env: 'frost', seed: 63, tier: 3, len: 126000, mix: { roll: 1, dash: 1, flow: 2, mesa: 2, kick: 3, peak: 2, bowl: 1, wall: 2, cave: 2, islands: 1, bridge: 2, drop: 2, pit: 1 } },
  { id: 'sump_city', env: 'city', seed: 74, tier: 1, len: 102000, mix: { roll: 2, dash: 1, flow: 2, trestle: 1, kick: 3, ramp: 2, bowl: 1, cave: 1, stack: 2, islands: 1, drop: 1 } },
  { id: 'overpass_13', env: 'city', seed: 81, tier: 2, len: 114000, mix: { roll: 1, dash: 1, flow: 2, trestle: 2, kick: 3, ramp: 1, peak: 1, bowl: 1, wall: 1, cave: 1, stack: 2, islands: 1, drop: 1, pit: 1 } },
  { id: 'blackout_row', env: 'city', seed: 97, tier: 3, len: 126000, mix: { roll: 1, dash: 1, flow: 2, trestle: 1, mesa: 1, kick: 3, ramp: 1, peak: 1, bowl: 1, wall: 2, cave: 2, stack: 1, islands: 1, drop: 1, pit: 1, bridge: 1 } },
  { id: 'lilac_dunes', env: 'dunes', seed: 104, tier: 1, len: 102000, mix: { roll: 3, dash: 1, flow: 2, trestle: 1, kick: 3, ramp: 2, peak: 1, bowl: 2, stack: 1, drop: 2 } },
  { id: 'rib_valley', env: 'dunes', seed: 118, tier: 2, len: 114000, mix: { roll: 3, dash: 1, flow: 3, trestle: 1, kick: 3, ramp: 1, peak: 1, bowl: 2, wall: 1, cave: 1, stack: 1, drop: 1, pit: 1 } },
  { id: 'last_mirage', env: 'dunes', seed: 126, tier: 3, len: 126000, mix: { roll: 2, dash: 1, flow: 3, mesa: 1, kick: 3, peak: 2, bowl: 2, wall: 1, cave: 1, islands: 1, drop: 2, pit: 1, bridge: 1 } },
];
export const trackById = id => TRACKS.find(t => t.id === id) || null;

// Special events (red cards)
export const MODES = {
  race:    { pay: 1 },
  jackpot: { pay: 2.4, special: true },            // only first place pays
  burn:    { pay: 1.35, special: true, nitro: true }, // everyone boosts all race
  heavy:   { pay: 1.6, special: true, cars: ['monolith', 'centipede', 'drayman'] },
  bare:    { pay: 1.45, special: true, bare: true },   // no weapons at all
  sprint:  { pay: 1.5, special: true, cars: ['velour', 'comet'] },
};
export const PLACE_PAY = [5000, 3000, 2000, 1200, 800, 500, 300, 200];
export const TIER_PAY = [0, .55, .85, 1.25];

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
  car: CARS[Math.min(CARS.length - 1, 1 + ci + i)].id, weapon: WEAPONS[Math.min(5, ci + i)].id,
})));
export const RIVALS = ['Moxie', 'Grub', 'Tinker', 'Vex', 'Dollop', 'Hatch', 'Sorrel', 'Pike', 'Jinx', 'Bramble', 'Odd Job', 'Cricket', 'Fennel', 'Knuckles', 'Rook', 'Tallow'];
