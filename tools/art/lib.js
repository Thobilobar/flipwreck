export * from '../../docs/js/ink.js';
import { T, mix, cl, ss, hex, m3, css, lit, cv, tex } from '../../docs/js/ink.js';
export const ramp = (stops, t) => { for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) { const a = stops[i - 1], b = stops[i]; return m3(a[1], b[1], cl((t - a[0]) / (b[0] - a[0]))); } return stops[stops.length - 1][1]; };
export function rnd(s) { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const h2 = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const mod = (a, n) => ((a % n) + n) % n;
// value noise, periodic px,py cells
export function vn(x, y, px, py, s) { const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const X = mod(xi, px), X1 = mod(xi + 1, px), Y = mod(yi, py), Y1 = mod(yi + 1, py); return mix(mix(h2(X, Y, s), h2(X1, Y, s), u), mix(h2(X, Y1, s), h2(X1, Y1, s), u), v); }
export function fbm(x, y, px, py, s, o = 5) { let a = .5, r = 0, n = 0; for (let i = 0; i < o; i++) { r += a * vn(x, y, px, py, s + i * 17); n += a; x *= 2; y *= 2; px *= 2; py *= 2; a *= .5; } return r / n; }
export function worley(x, y, p, s, sy = 1) { const xi = Math.floor(x), yi = Math.floor(y); let d1 = 9, d2 = 9, id = 0, cx = 0, cy = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = mod(xi + i, p), Y = mod(yi + j, p * sy); const fx = xi + i + .15 + .7 * h2(X, Y, s), fy = yi + j + .15 + .7 * h2(X, Y, s + 1); const d = Math.hypot(fx - x, fy - y); if (d < d1) { d2 = d1; d1 = d; id = X * 131 + Y; cx = x - fx; cy = y - fy; } else if (d < d2) d2 = d; } return { d1, d2, id, cx, cy }; }
export function pix(w, h, f) { const [c, g] = cv(w, h), im = g.createImageData(w, h), d = im.data; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const p = f(x, y); if (!p) continue; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p.length > 3 ? p[3] * 255 : 255; } g.putImageData(im, 0, 0); return c; }
let _gr; export function grime() { if (_gr) return _gr; return tex.grime = _gr = pix(512, 512, (x, y) => { const n = fbm(x / 64, y / 64, 8, 8, 5, 6), f = fbm(x / 8, y / 40, 64, 13, 9, 2); const k = ss(.48, .75, n) * .55 + ss(.62, .8, f) * .25; return [18, 8, 26, k]; }); }
let _wr; export function wear() { if (_wr) return _wr; return tex.wear = _wr = pix(512, 512, (x, y) => { const n = fbm(x / 40 + 3, y / 40, 13, 13, 71, 6), m = fbm(x / 6, y / 6, 85, 85, 31, 2); return [255, 236, 214, ss(.62, .7, n * .8 + m * .25) * .45]; }); }

grime(); wear();
