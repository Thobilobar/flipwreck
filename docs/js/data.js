// Game content. Pure data: no DOM, no Telegram.
export const CARS = [
  { id: 'mudlark',  price: 0,      spd: 860,  acc: 1500, arm: 1.00, wb: 40, h: 17, r: 17, axles: [-40, 40] },
  { id: 'jackal',   price: 9000,   spd: 900,  acc: 1650, arm: 0.92, wb: 41, h: 16, r: 19, axles: [-41, 41] },
  { id: 'drayman',  price: 22000,  spd: 900,  acc: 1560, arm: 1.35, wb: 42, h: 19, r: 19, axles: [-42, 42] },
  { id: 'velour',   price: 45000,  spd: 990,  acc: 1700, arm: 0.90, wb: 44, h: 11, r: 15, axles: [-44, 42] },
  { id: 'nightcab', price: 80000,  spd: 970,  acc: 1780, arm: 1.20, wb: 42, h: 15, r: 19, axles: [-42, 44] },
  { id: 'centipede',price: 130000, spd: 975,  acc: 1740, arm: 1.65, wb: 44, h: 18, r: 16, axles: [-44, -3, 44] },
  { id: 'comet',    price: 190000, spd: 1060, acc: 1900, arm: 1.05, wb: 46, h: 13, r: 16, axles: [-46, 44] },
  { id: 'monolith', price: 280000, spd: 1040, acc: 1880, arm: 1.90, wb: 45, h: 20, r: 20, axles: [-45, 45] },
];
export const carById = id => CARS.find(c => c.id === id) || CARS[0];
// Upgrade lanes. Each level costs base * (level+1) * car factor.
export const UPGRADES = { gun: { max: 5, base: 500 }, engine: { max: 7, base: 600 }, nitro: { max: 6, base: 500 }, armor: { max: 6, base: 550 } };
export const upgradeCost = (car, lane, lvl) => Math.round(UPGRADES[lane].base * (lvl + 1) * (1 + car.price / 40000) / 50) * 50;

export const WEAPONS = [
  { id: 'rivet',   price: 0,     dmg: 20, cd: .26, n: 1, spd: 2300, range: 1300, spread: .02 },
  { id: 'scatter', price: 12000, dmg: 11, cd: .55, n: 5, spd: 2000, range: 900,  spread: .13 },
  { id: 'lance',   price: 25000, dmg: 62, cd: .85, n: 1, spd: 3600, range: 2100, spread: 0 },
  { id: 'slag',    price: 42000, dmg: 14, cd: .30, n: 1, spd: 1700, range: 1000, spread: .05, burn: 34 },
  { id: 'thumper', price: 68000, dmg: 70, cd: 1.0, n: 1, spd: 1500, range: 1500, spread: 0, splash: 190 },
  { id: 'arc',     price: 98000, dmg: 34, cd: .50, n: 1, spd: 4200, range: 1200, spread: 0, chain: 2 },
];
export const weaponById = id => WEAPONS.find(w => w.id === id) || WEAPONS[0];
export const WHEELS = [
  { id: 'stock',  price: 0 },
  { id: 'knobby', price: 6000,  acc: 1.06 },
  { id: 'spiked', price: 18000, acc: 1.10, arm: 1.05 },
  { id: 'slick',  price: 36000, spd: 1.035 },
  { id: 'turbine',price: 75000, spd: 1.04, acc: 1.10, arm: 1.05 },
];
export const wheelById = id => WHEELS.find(w => w.id === id) || WHEELS[0];
export const ITEMS = { shield: { price: 10 }, missiles: { price: 10 }, n2o: { price: 10 } };

// Tracks: seed + recipe. env decides the look.
export const TRACKS = [
  { id: 'coral_gorge',   env: 'canyon', seed: 11, tier: 1, len: 46000, mix: { roll: 4, kick: 4, bowl: 2, wall: 1, cave: 1, deck: 2, drop: 2 } },
  { id: 'hollow_mesa',   env: 'canyon', seed: 27, tier: 2, len: 54000, mix: { roll: 3, kick: 4, bowl: 3, wall: 2, cave: 3, deck: 1, drop: 2, pit: 1 } },
  { id: 'widows_drop',   env: 'canyon', seed: 38, tier: 3, len: 60000, mix: { roll: 2, kick: 4, bowl: 3, wall: 3, cave: 1, deck: 1, drop: 4, pit: 2 } },
  { id: 'aurora_pass',   env: 'frost',  seed: 45, tier: 1, len: 48000, mix: { roll: 4, kick: 3, bowl: 2, wall: 1, cave: 2, deck: 1, drop: 2 } },
  { id: 'glass_cavern',  env: 'frost',  seed: 52, tier: 2, len: 54000, mix: { roll: 2, kick: 3, bowl: 3, wall: 2, cave: 5, deck: 1, drop: 1 } },
  { id: 'white_maw',     env: 'frost',  seed: 63, tier: 3, len: 60000, mix: { roll: 2, kick: 4, bowl: 4, wall: 3, cave: 2, drop: 3, pit: 2 } },
  { id: 'sump_city',     env: 'city',   seed: 74, tier: 1, len: 48000, mix: { roll: 3, kick: 4, bowl: 1, wall: 1, cave: 1, deck: 5, drop: 1 } },
  { id: 'overpass_13',   env: 'city',   seed: 81, tier: 2, len: 56000, mix: { roll: 2, kick: 4, bowl: 2, wall: 2, cave: 1, deck: 5, drop: 2, pit: 1 } },
  { id: 'blackout_row',  env: 'city',   seed: 97, tier: 3, len: 62000, mix: { roll: 2, kick: 4, bowl: 3, wall: 3, cave: 2, deck: 3, drop: 2, pit: 2 } },
  { id: 'lilac_dunes',   env: 'dunes',  seed: 104, tier: 1, len: 48000, mix: { roll: 6, kick: 3, bowl: 3, wall: 0, cave: 0, deck: 1, drop: 1 } },
  { id: 'rib_valley',    env: 'dunes',  seed: 118, tier: 2, len: 56000, mix: { roll: 5, kick: 4, bowl: 4, wall: 1, cave: 1, deck: 1, drop: 2, pit: 1 } },
  { id: 'last_mirage',   env: 'dunes',  seed: 126, tier: 3, len: 62000, mix: { roll: 3, kick: 5, bowl: 4, wall: 3, cave: 1, drop: 3, pit: 2 } },
];
export const trackById = id => TRACKS.find(t => t.id === id) || null;

// Special events (red cards)
export const MODES = {
  race:    { pay: 1 },
  jackpot: { pay: 2.4, special: true },            // only first place pays
  burn:    { pay: 1.35, special: true, nitro: true }, // everyone boosts all race
  heavy:   { pay: 1.6, special: true, cars: ['monolith', 'centipede', 'drayman'] },
  sprint:  { pay: 1.5, special: true, cars: ['velour', 'comet'] },
};
export const PLACE_PAY = [4000, 2400, 1500, 900, 600, 400, 250, 150];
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
