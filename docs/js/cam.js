// The race camera. Pure: tests compare it with measurements of real play.
import { clamp, lerp } from './rng.js';
export const LEN = 130; // one car length
// share of the screen width taken by the car, by speed
const ZOOM = [[0, .158], [700, .120], [1300, .098], [1800, .086], [2600, .069]];
export const zoomAt = v => { for (let i = 1; i < ZOOM.length; i++) if (v <= ZOOM[i][0]) { const [a, p] = ZOOM[i - 1], [b, q] = ZOOM[i]; return lerp(p, q, (v - a) / (b - a)); } return ZOOM[ZOOM.length - 1][1]; };
export const viewW = (share, asp) => LEN / share * Math.sqrt(asp / 1.778);
export const makeCam = () => ({ x: 0, y: 0, vh: 600, share: .125, off: .5, cy: 0 });
// off = where the car sits across the screen: centre when stopped, far left at speed, right of centre while a ring carries it backwards.
// Up and down it is loose: the car may climb to 15% from the top as long as the road stays in view.
export function follow(cam, x, y, v, floor, dt, asp, vx = v) {
  const h = clamp((floor(x) - y) / 1200, 0, 1), want = zoomAt(v) * (1 - .16 * h);
  cam.share += (want - cam.share) * (1 - Math.exp(-dt * (want < cam.share ? 1.9 : 1.1)));
  cam.off += (.5 - .31 * clamp(vx / 1300, -.7, 1) - cam.off) * (1 - Math.exp(-dt * 2.8));
  const vw = viewW(cam.share, asp), vh = cam.vh = vw / asp; cam.x = x + vw * (.5 - cam.off);
  const road = Math.max(floor(x + vw * .06), Math.min(floor(x + vw * .3), floor(x + vw * .06) + vh * .3));
  const ty = clamp(road - vh * .36, y - vh * .06, y + vh * .33);
  cam.y += (ty - cam.y) * (1 - Math.exp(-dt * 4.6)); cam.y = clamp(cam.y, y - vh * .27, y + vh * .37);
}
