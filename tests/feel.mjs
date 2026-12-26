// Compares the driving with numbers measured frame by frame in recordings of the genre classic it is modelled on.
import { buildTrack } from '../docs/js/track.js'; import { createRace, carStats, DT } from '../docs/js/sim.js'; import { makeCar, stepCar, G } from '../docs/js/car.js'; import { carById, TRACKS } from '../docs/js/data.js'; import { makeCam, follow, zoomAt } from '../docs/js/cam.js';
const L = 130, up = { gun: 9, engine: 9, nitro: 9, armor: 9 };
export function measure(id = 'jackal') {
  const flat = buildTrack({ ...TRACKS[0], id: 'flat', len: 60000, mix: { dash: 1 } }); flat.g.forEach(p => { p[1] = 0; }); flat.decks.length = 0; const t = { ...flat, bins: new Map(), segs: [{ ax: -1e5, ay: 0, bx: 1e6, by: 0, dx: 1, dy: 0, l: 1.1e6, nx: 0, ny: -1, k: 0, o: null }], slope: () => 0, gy: () => 0, floor: () => 0 }; t.bins.get = () => [0];
  const go = (st, boost) => { const c = makeCar(carById(id), st); c.y = -c.spec.h - c.spec.r; c.boost = boost; const v = []; for (let i = 0; i < 360; i++) { stepCar(c, t, DT, () => { }); v.push(c.vx); } return { c, v }; }, st = carStats(id, up);
  const a = go(st, 0), n = go(st, 9), out = {}; out.v50 = a.v[59]; out.v100 = a.v[119]; out.cruise = a.v[359]; out.nitro = n.v[179];
  const c = a.c; c.y -= 3000; c.vy = 0; c.inTurn = 1; let k = 0; const y0 = c.y; while (Math.abs(c.spin) < 2 * Math.PI && k++ < 400) stepCar(c, t, DT, () => { }); out.turn = k * DT; out.g = 2 * (c.y - y0) / (k * DT) ** 2;
  const f = go(st, 0).c; f.vx = 2700; let j = 0; while (f.vx > 2000 && j++ < 600) stepCar(f, t, DT, () => { }); out.fade = 700 / (j * DT);
  const cam = makeCam(); cam.y = -100; let s = 0; for (const v of a.v) { if (s++ % 2) follow(cam, 0, -40, v, () => 0, DT * 2, 1.778); if (s === 144) out.off12 = cam.off; } out.off = cam.off; out.zoom = zoomAt(out.cruise); return out; }
export const TARGET = { v50: [1280, 1100, 1450], v100: [1834, 1550, 1950], cruise: [1700, 1500, 1950], nitro: [2640, 2300, 2850], turn: [.95, .78, 1.08], g: [600, 530, 680], fade: [1050, 800, 1300], off12: [.23, .19, .33], off: [.19, .17, .22], zoom: [.088, .08, .1] };
if (process.argv[1].endsWith('feel.mjs')) { const m = measure(); console.table(Object.fromEntries(Object.entries(TARGET).map(([k, v]) => [k, { measured: v[0], ours: +m[k].toFixed(3), ok: m[k] >= v[1] && m[k] <= v[2] }]))); }
