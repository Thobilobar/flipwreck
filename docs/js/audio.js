// The sounds and the menu song are synthesised here. The race songs are recordings (docs/music, made with tools/music): each has a second track, the fight, that is turned up when it gets dangerous.
import { SONGS } from './songs.js';
let C = null, out, mus, sfxOn = true, musOn = true, noise, eng = null, wnd = null, vol = 1, pit = 1, mode = 'menu', deck = null; const LOUD = .42;
// Phones keep sound asleep until a finger has touched the screen, each in its own way: some let it start at once, some (iPhone) hand out a sleeping one that has to be woken, and only by a finished tap.
// So it is made as soon as the game opens and tries to play; and from then on every tap, wherever it lands, wakes it when it sleeps. `quiet`: an ad is playing or the game is not on the screen, then nothing wakes it.
let tone = null, dipG = null; const OPEN = 19000;
let quiet = false, seenT = -1, stuck = 0;
function make() {
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { C = new A(); out = C.createDynamicsCompressor(); out.connect(C.destination); mus = C.createGain(); mus.gain.value = musOn ? LOUD : 0; mus.connect(out); dipG = C.createGain(); dipG.connect(mus); tone = C.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = OPEN; tone.Q.value = .4; tone.connect(dipG); noise = C.createBuffer(1, C.sampleRate, C.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch { C = null; }
}
export function unlock() {
  if (quiet || !sfxOn && !musOn) return; if (!C) make(); if (!C) return;
  if (C.state === 'closed') return again(); if (C.state !== 'running') { stuck = 0; C.resume().catch(() => { }); } play();
}
// Some phones come back from the background with a sound that says it runs and does not. Then a new one is made; the songs are kept.
function again() { try { C.onstatechange = null; C.close().catch(() => { }); } catch { } C = deck = want = eng = wnd = null; seenT = -1; stuck = 0; make(); if (C) { C.resume().catch(() => { }); play(); } }
function look() { if (quiet || !C || document.hidden) { seenT = -1; stuck = 0; return; } if (C.state !== 'running') { seenT = -1; return; } if (C.currentTime === seenT) { if (++stuck >= 2) again(); } else { stuck = 0; seenT = C.currentTime; } }
export function listen() { for (const k of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(k, unlock, { capture: true, passive: true }); setInterval(look, 1500); quiet = quiet || document.hidden; unlock(); }
export function setAudio(s, m) { sfxOn = s; musOn = m; if (C) { mus.gain.setTargetAtTime(m ? LOUD : 0, C.currentTime, .1); if (m) play(); } if (s || m) unlock(); if (!s) { engine(false); if (wnd) wnd.g.gain.setTargetAtTime(0, C.currentTime, .05); } }
// Air rushing past: louder with speed, brighter when falling, almost gone on the ground.
export function wind(v, air) { if (!C || !sfxOn) return; if (!wnd) { const s = C.createBufferSource(), l = C.createBiquadFilter(), g = C.createGain(); s.buffer = noise; s.loop = true; l.type = 'bandpass'; l.Q.value = .7; g.gain.value = 0; s.connect(l); l.connect(g); g.connect(out); s.start(); wnd = { s, l, g }; } wnd.v = v; const t = C.currentTime; wnd.g.gain.setTargetAtTime(v <= 0 ? 0 : Math.min(.085, v / 2600 * (air ? .085 : .018)), t, air ? .22 : .07); wnd.l.frequency.setTargetAtTime(340 + Math.min(1400, v * .55), t, .15); }
export function hush(on) { quiet = on; seenT = -1; if (C) on ? C.suspend().catch(() => { }) : unlock(); }
export const sound = () => ({ mode, deck: deck?.name || '', on: !!deck?.s, hot: deck?.hg?.gain.value || 0, up: deck?.r > 1, tone: tone?.frequency.value || 0, pos: SONGS[deck?.name] ? pos() : -1, engine: !!eng, wind: !!wnd && wnd.v > 0, state: C?.state || '' });
export const setMusic = m => { mode = m; play(); };
const env = (g, t, a, v, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
function osc(type, f, f2, v, d, o = {}) { const t = o.t || C.currentTime, q = C.createOscillator(), g = C.createGain(); if (!o.to) { v *= vol; f *= pit; f2 = f2 && f2 * pit; } q.type = type; q.frequency.setValueAtTime(f, t); if (f2) q.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, o.a || .004, v, d); let n = q; if (o.lp) { const l = C.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(o.lp, t); l.Q.value = o.q || 1; n.connect(l); n = l; } n.connect(g); g.connect(o.to || out); q.start(t); q.stop(t + d + .05); }
function nz(f, f2, v, d, o = {}) { const t = o.t || C.currentTime, s = C.createBufferSource(), l = C.createBiquadFilter(), g = C.createGain(); if (!o.to) { v *= vol; f *= pit; f2 = f2 && f2 * pit; } s.buffer = noise; s.loop = true; l.type = o.type || 'lowpass'; l.frequency.setValueAtTime(f, t); if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, o.a || .003, v, d); s.connect(l); l.connect(g); g.connect(o.to || out); s.start(t, Math.random() * .5); s.stop(t + d + .05); }
const FX = {
  charge: () => { osc('sawtooth', 120, 1500, .85, .11); osc('sine', 300, 2400, .85, .1); },
  // These play along: their notes are taken from the chord that sounds at that moment, and they wait a blink for the beat. The tenth flip in the air climbs higher than the first.
  spin: k => { const f = key(k) / 2; osc('triangle', f, 0, .17, .1); osc('sawtooth', f, 0, .03, .07); nz(700, 2200, .09, .16, { type: 'bandpass' }); }, chain: () => { nz(3200, 1200, .2, .09, { type: 'bandpass' }); osc('square', 620, 410, .07, .12); },
  tap: () => osc('square', 520, 760, .06, .05), no: () => osc('square', 200, 130, .09, .14), buy: () => { osc('triangle', key(2), 0, .16, .12); osc('triangle', key(4), 0, .16, .2, { t: C.currentTime + .08 }); nz(4000, 900, .08, .2, { type: 'bandpass' }); },
  rivet: () => { nz(3800, 500, .22, .08); osc('square', 320, 90, .12, .07); }, scatter: () => { osc('sine', 150, 46, .3, .16); nz(2600, 200, .4, .22); osc('sawtooth', 180, 50, .2, .16); }, lance: () => { osc('sawtooth', 1500, 120, .2, .22); nz(5000, 400, .24, .2); }, slag: () => { nz(1400, 500, .22, .22, { type: 'bandpass' }); osc('sine', 260, 520, .1, .16); }, thumper: () => { osc('sine', 190, 40, .4, .24); nz(5000, 1500, .14, .05, { type: 'highpass' }); nz(900, 200, .24, .3); }, arc: () => { osc('sawtooth', 2100, 300, .13, .16); osc('square', 90, 60, .12, .2); }, missile: () => { nz(500, 2800, .26, .5, { a: .05 }); osc('sawtooth', 120, 380, .1, .4); },
  boom: () => { nz(1800, 60, .7, .75); osc('sine', 130, 28, .6, .5); nz(6000, 900, .34, .07, { type: 'highpass' }); osc('triangle', 74, 24, .45, .9, { a: .02 }); const t = C.currentTime; for (let i = 0; i < 6; i++) nz(2400 + Math.random() * 3000, 700, .1 - i * .012, .05, { type: 'bandpass', t: t + .16 + i * .07 + Math.random() * .05 }); }, hurt: () => { nz(1100, 180, .24, .13); osc('square', 150, 70, .1, .1); }, shield: () => { osc('sine', 900, 1500, .14, .26); osc('triangle', 1350, 2000, .08, .3); }, land: () => { nz(320, 80, .3, .13); osc('sine', 105, 46, .3, .14); nz(2600, 1200, .05, .06, { type: 'bandpass' }); }, roof: () => { nz(1500, 200, .32, .2); osc('square', 90, 50, .18, .15); }, flip: k => { const t = beat(), n = Math.min(5, Math.max(1, Math.round(k))); f = key([0, 2, 3, 5, 6][n - 1]) / 2; /* one hard hit of a bare fifth, no jingle */ osc('sawtooth', f, 0, .11, .2, { t, lp: 2600 }); osc('sawtooth', f * 1.4983, 0, .07, .18, { t, lp: 2600 }); osc('triangle', f, 0, .2, .26, { t }); osc('sine', f / 2, f / 3, .2, .16, { t }); nz(500, 2600, .17, .22, { type: 'bandpass' }); },
  kill: () => { const t = beat(); for (const i of [0, 2, 3]) osc('sawtooth', key(i) / 2, 0, .14, .34, { t, lp: 2800 }); osc('triangle', key(0) / 2, 0, .22, .4, { t }); osc('square', key(0) / 4, 0, .1, .3, { t }); nz(2600, 300, .16, .22, { t }); }, pass: () => { const t = beat(); for (const [k, o, d] of [[0, 0, .07], [2, .06, .15]]) { osc('sawtooth', key(k) / 2, 0, .05, d, { t: t + o }); osc('triangle', key(k) / 2, 0, .14, d, { t: t + o }); } nz(1400, 400, .06, .16, { type: 'bandpass' }); }, crate: () => { const t = beat(); for (const [k, o, d] of [[2, 0, .06], [3, .06, .16]]) { osc('square', key(k) / 2, 0, .06, d, { t: t + o }); osc('triangle', key(k) / 2, 0, .16, d, { t: t + o }); } nz(3000, 900, .1, .07, { type: 'bandpass' }); }, empty: () => osc('square', 140, 120, .06, .04), count: () => { osc('square', key(0) / 2, 0, .12, .16); osc('triangle', key(0), 0, .1, .12); }, go: () => { for (const i of [0, 2, 3]) osc('square', key(i), 0, .075, .42); osc('sawtooth', key(0) / 2, 0, .09, .4); }, nitro: () => nz(300, 2400, .3, .7, { a: .06, type: 'bandpass' }), win: () => [0, 1, 2, 3, 5].forEach((k, i) => { const f = key(k); osc('triangle', f, 0, .2, .35, { t: C.currentTime + i * .1 }); osc('square', f, 0, .035, .2, { t: C.currentTime + i * .1 }); }), lose: () => [2, 1, 0].forEach((k, i) => osc('triangle', key(k) / 2, 0, .18, .3, { t: C.currentTime + i * .14 })),
};
// near = 0..1 loudness, tone = pitch. Small random changes keep repeated sounds from feeling like a machine.
const STEADY = /^(tap|no)$/, TUNED = /^(buy|count|go|win|lose|crate|spin|flip|kill|pass)$/; // TUNED: `tone` is a step on the ladder of the chord, not a pitch
const lastT = {}; export function sfx(k, near = 1, up = 1) { if (!C || !sfxOn || C.state !== 'running' || !FX[k]) return; const n = C.currentTime; if (n - (lastT[k] || 0) < .045) return; if (near < .04) return; lastT[k] = n; vol = near; pit = TUNED.test(k) ? 1 : up * (STEADY.test(k) ? 1 : .94 + Math.random() * .12); try { FX[k](up); if (k === 'boom' && near > .45) dip(.32 * near, .22); } catch { } vol = pit = 1; }
// The engine: two oscillators driven hard for the growl, a rough layer of noise that rises with the revs, and a roar of its own while the nitro burns.
let voice = 1, grit = null; export const setEngine = (weight = 1) => { voice = weight; };
export function engine(on, rpm = 0, boost = false) {
  if (!C || (on && !sfxOn)) return; if (!on) { if (eng) { try { eng.g.gain.setTargetAtTime(0, C.currentTime, .05); eng.r.gain.setTargetAtTime(0, C.currentTime, .05); eng.j.gain.setTargetAtTime(0, C.currentTime, .05); for (const n of eng.run) n.stop(C.currentTime + .4); } catch { } eng = null; } return; }
  if (!eng) { const mk = (n, f, q, src) => { const l = C.createBiquadFilter(), g = C.createGain(); l.type = n; l.frequency.value = f; l.Q.value = q; g.gain.value = 0; src.connect(l); l.connect(g); g.connect(out); return [l, g]; }, a = C.createOscillator(), b = C.createOscillator(), n = C.createBufferSource(), sh = C.createWaveShaper(), pre = C.createGain(); a.type = 'sawtooth'; b.type = 'square'; n.buffer = noise; n.loop = true; sh.curve = grit = grit || bend(2.6); pre.gain.value = .8; a.connect(pre); b.connect(pre); pre.connect(sh); const [l, g] = mk('lowpass', 300, 3, sh), [rl, r] = mk('bandpass', 240, 1.4, n), [jl, j] = mk('lowpass', 700, .8, n); a.start(); b.start(); n.start(); eng = { a, b, l, g, rl, r, jl, j, run: [a, b, n] }; }
  const t = C.currentTime, f = (42 + rpm * 96) * voice, set = (p, v, k) => p.setTargetAtTime(v, t, k); set(eng.a.frequency, f, .06); set(eng.b.frequency, f * .502, .06); set(eng.l.frequency, 240 + rpm * 760 + (boost ? 700 : 0), .08); set(eng.g.gain, .034 + rpm * .026 + (boost ? .012 : 0), .08); set(eng.rl.frequency, 180 + rpm * 900, .08); set(eng.r.gain, .012 + rpm * .03, .1); set(eng.jl.frequency, boost ? 1500 : 500, .12); set(eng.j.gain, boost ? .085 : 0, boost ? .05 : .16);
}
const bend = k => { const c = new Float32Array(257); for (let i = 0; i < 257; i++) c[i] = Math.tanh((i / 128 - 1) * k) / Math.tanh(k); return c; };
// ---------- the songs ----------
// The menu song is put together from the browser's own oscillators. 
// prog: the chord of each of 8 bars. The rest is written in sixteenths, one letter a note (0-9, a = 10, b = 11 ...), a dot is silence.
const MENU = { bpm: 92, prog: [0, 0, -4, -2, 0, 0, 3, -2], bass: '0.....0.3...0...', kick: 'x.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx', lead: 'c.....f...h.....f.....c.a.......c.....f...h...j.h.f.....c.......' };
const BARS = 16, made = {}, kits = {};
// The drums are worked out by hand, a few short sounds that are then simply added into the song.
function kit(rate) {
  if (kits[rate]) return kits[rate]; let seed = 7; const N = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1, mk = (l, f) => { const a = new Float32Array(Math.round(l * rate)); let ph = 0; const st = { lo: 0, hi: 0, x: 0 }; for (let i = 0; i < a.length; i++) a[i] = f(i / rate, (hz) => ph += 6.2832 * hz / rate, st); return a; }, hp = (st, x, k) => { st.lo += k * (x - st.lo); return x - st.lo; }, K = f => 1 - Math.exp(-6.2832 * f / rate);
  const k5 = K(5200), k9 = K(900), k33 = K(3300);
  return kits[rate] = {
    kick: mk(.2, (t, ph) => Math.tanh(1.7 * Math.sin(ph(46 + 150 * Math.exp(-t * 34)))) * Math.exp(-t * 17) + (t < .006 ? N() * .5 * (1 - t / .006) : 0)),
    snare: mk(.2, (t, ph, st) => { const n = hp(st, N(), k9); st.hi += k33 * (n - st.hi); return st.hi * 1.5 * Math.exp(-t * 21) + Math.sin(ph(190 + 60 * Math.exp(-t * 40))) * .55 * Math.exp(-t * 28); }),
    hat: mk(.045, (t, ph, st) => hp(st, N(), k5) * Math.exp(-t * 95)), open: mk(.13, (t, ph, st) => hp(st, N(), k5) * Math.exp(-t * 26)), crash: mk(1.5, (t, ph, st) => hp(st, N(), k5) * Math.exp(-t * 3.2)),
  };
}
// The menu song, 16 bars: drums and bass, then the tune, then the chords, a pause to breathe, and the run back to the start. What still rings at the end is laid over the beginning, so the loop has no gap.
export function compose(name) {
  if (made[name]) return made[name]; if (SONGS[name]) return C ? made[name] = bring(name) : Promise.resolve(null); const q = MENU, O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!q || !O) return Promise.resolve(null);
  let A, rate = 24000; const d = 60 / q.bpm / 4, len = d * 16 * BARS, tail = 1.2; try { A = new O(1, Math.ceil((len + tail) * rate), rate); } catch { rate = 44100; try { A = new O(1, Math.ceil((len + tail) * rate), rate); } catch { return Promise.resolve(null); } }
  const hz = m => 55 * Math.pow(2, m / 12), node = (n, v) => { const x = A[`create${n}`](); if (v) for (const k in v) x[k].value = v[k]; return x; };
  const mix = node('Gain'), dirt = node('WaveShaper'), cab = node('BiquadFilter', { frequency: 1800 }), cut = node('BiquadFilter', { frequency: 260 }), gd = node('Gain', { gain: .17 }), echo = node('Delay', { delayTime: d * 3 }), fb = node('Gain', { gain: .32 }), wet = node('Gain', { gain: .34 }); dirt.curve = bend(6); cut.type = 'highpass'; mix.connect(A.destination); dirt.connect(cut); cut.connect(cab); cab.connect(gd); gd.connect(mix); echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(mix);
  // the bass is one voice with one filter for the whole song
  const bs = node('Oscillator'), bf = node('BiquadFilter', { Q: 6 }), bg = node('Gain', { gain: 0 }), sub = node('Oscillator'), sg = node('Gain', { gain: .42 }); bs.type = 'sawtooth'; bs.connect(bf); bf.connect(bg); sub.connect(sg); sg.connect(bg); bg.connect(mix); bs.start(); sub.start();
  const bass = (f, t, l) => { bs.frequency.setValueAtTime(f, t); sub.frequency.setValueAtTime(f, t); bf.frequency.setValueAtTime(1100, t); bf.frequency.exponentialRampToValueAtTime(320, t + l); bg.gain.setValueAtTime(.0001, t); bg.gain.exponentialRampToValueAtTime(.225, t + .005); bg.gain.exponentialRampToValueAtTime(.001, t + l); };
  const tone = (type, f, t, l, v, to, a = .004, det = 0, hold = 0) => { const n = node('Oscillator', { detune: det }), g = node('Gain', { gain: 0 }); n.type = type; n.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); if (hold) g.gain.setValueAtTime(v, t + l * .7); g.gain.exponentialRampToValueAtTime(.0001, t + l); n.connect(g); g.connect(to); n.start(t); n.stop(t + l + .02); };
  const lead = node('BiquadFilter', { frequency: 3600 }), num = c => c === '.' || c === undefined ? null : parseInt(c, 36), hits = []; lead.connect(mix); lead.connect(echo);
  for (let bar = 0; bar < BARS; bar++) { const ch = q.prog[bar % 8], rest = bar === 12 || bar === 13, chords = bar >= 4, tune = bar >= 2, last = bar === 7 || bar === 15;
    if (chords) for (const n of [12, 19, 24]) tone('sawtooth', hz(ch + n), bar * 16 * d, d * 16, .13, dirt, .03, n % 5, 1);
    for (let i = 0; i < 16; i++) { const t = (bar * 16 + i) * d, b = num(q.bass[i]), fill = last && i > 9;
      if (b !== null && !(rest && i % 8)) bass(hz(ch + b), t, d * (q.bass[i + 1] === '.' ? 1.7 : .92));
      if (q.kick[i] === 'x' && !rest) hits.push(['kick', t, .62]); if (fill || q.snare[i] === 'x' && !rest) hits.push(['snare', t, fill ? .3 + (i - 9) * .05 : .56]); if (q.hat[i] === 'x' && bar) hits.push([i % 4 === 2 ? 'open' : 'hat', t, i % 4 === 2 ? .24 : .3]);
      const m = num(q.lead[(bar % 4) * 16 + i]); if (tune && m !== null) { const f = hz(m + 12); tone('triangle', f, t, d * 5, .36, lead, .002); tone('sine', f * 2, t, d * 2.5, .1, lead, .002); }
    }
    if (bar === 0 || bar === 8) hits.push(['crash', bar * 16 * d, .34]);
  }
  return made[name] = A.startRendering().then(r => { const x = r.getChannelData(0), n = Math.round(len * rate), B = A.createBuffer(1, n, rate), y = B.getChannelData(0), D = kit(rate); let top = 0; y.set(x.subarray(0, n)); for (let i = 0; i < x.length - n; i++) y[i] += x[n + i]; for (const [k, t, v] of hits) { const a = D[k], o = Math.round(t * rate); for (let i = 0; i < a.length; i++) y[(o + i) % n] += a[i] * v; } for (let i = 0; i < n; i++) { const a = Math.abs(y[i] = Math.tanh(y[i] * 1.2)); if (a > top) top = a; } const k = .8 / (top || 1); for (let i = 0; i < n; i++) y[i] *= k; return B; }).catch(() => { delete made[name]; return null; });
}
// A race song comes as two files, the song and its fight. Kept at 32 kHz in memory: that is all a phone can play, and a third less to carry.
const file = async f => { const r = await fetch(`music/${f}.mp3`); if (!r.ok) throw new Error(f); return r.arrayBuffer(); };
const decode = b => new Promise((ok, no) => { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; let c = C; try { c = new O(2, 1, 32000); } catch { } const p = c.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); });
const bring = async name => { const hot = file(name + '-hot').then(decode).catch(() => null); try { const a = await file(name).then(decode); return { a, hot: await hot }; } catch { delete made[name]; return null; } };
// The loading screen asks for the song of the race ahead; the menu song goes on until the race begins. `warm`: only brings the files onto the phone, long before they are needed.
export const prepare = name => C && musOn && SONGS[name] ? compose(name) : Promise.resolve(null);
const warmed = new Set(); export const warm = name => { if (!musOn || !SONGS[name] || warmed.has(name) || navigator.connection?.saveData) return; warmed.add(name); for (const f of [name, name + '-hot']) fetch(`music/${f}.mp3`).then(r => r.ok ? r.arrayBuffer() : 0).catch(() => warmed.delete(name)); };
// Puts the wanted song on. The old one goes on until the new one is there, so there is never a hole; songs of other worlds are forgotten, so memory stays small.
let want = null, goAt = 0;
const fade = (d, s = .16) => { if (!d || !d.g) return; d.g.gain.cancelScheduledValues(C.currentTime); d.g.gain.setTargetAtTime(0, C.currentTime, s); setTimeout(() => { for (const q of [d.s, d.h]) try { q && q.stop(); } catch { } try { d.g.disconnect(); } catch { } }, s * 7000); };
function play() {
  if (!C || !musOn) return; if (deck && deck.name === mode) { want = null; return; } if (want && want.name === mode) return; const me = want = { name: mode }, name = SONGS[mode] ? mode : 'menu';
  compose(name).then(b => { if (want !== me) return; want = null; if (!b) return; /* it did not work out: what plays goes on, the next chance tries again */ for (const k in made) if (k !== name && k !== 'menu') delete made[k]; fade(deck, name === 'menu' ? .22 : .1); deck = me; me.b = b; name === 'menu' ? menu(me) : road(me); });
}
const from = (b, g, t, p, A, Z) => { const s = C.createBufferSource(); s.buffer = b; s.loop = true; if (Z) { s.loopStart = A; s.loopEnd = Z; } s.connect(g); s.start(t, p); return s; };
function menu(me) { tone.frequency.cancelScheduledValues(C.currentTime); tone.frequency.setTargetAtTime(OPEN, C.currentTime, .1); const g = me.g = C.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, C.currentTime, .12); g.connect(tone); me.t0 = C.currentTime; me.s = from(me.b, g, 0, 0); }
// A race song: four bars that build up while the cars stand on the grid, and the hook lands exactly on GO. `goAt` says when that is; a song that arrives late joins in at the right place.
function road(me) {
  const q = SONGS[me.name], A = q.from * q.bar, Z = A + q.loop * q.bar, g = me.g = C.createGain(), hg = me.hg = C.createGain(); let t = C.currentTime + .04, p = q.intro * q.bar - (goAt - performance.now()) / 1000 + .04; if (p < 0) { t -= p; p = 0; } while (p >= Z) p -= q.loop * q.bar;
  tone.frequency.cancelScheduledValues(C.currentTime); tone.frequency.setValueAtTime(OPEN, C.currentTime); g.gain.value = 0; g.gain.setTargetAtTime(.8, C.currentTime, .03); hg.gain.value = 0; hg.connect(g); g.connect(tone); Object.assign(me, { t0: t, p0: p, r: 1, s: from(me.b.a, g, t, p, A, Z), h: me.b.hot && from(me.b.hot, hg, t, p, A, Z) });
}
// where the song is, in seconds of its file
const pos = () => { const q = SONGS[deck.name], Z = (q.from + q.loop) * q.bar; let p = deck.p0 + (C.currentTime - deck.t0) * deck.r; while (p >= Z) p -= q.loop * q.bar; return p; };
const onRoad = () => C && deck && deck.s && SONGS[deck.name];
export function raceMusic(name, secs) { mode = name; goAt = performance.now() + secs * 1000; if (onRoad() && deck.name === name) again2(); else play(); }
const again2 = () => { const b = deck.b, name = deck.name; fade(deck, .03); deck = { name, b }; road(deck); };
// GO: when somebody paused on the grid the song is no longer on time, then it jumps to the hook
export function drop() { goAt = performance.now(); if (onRoad() && Math.abs(pos() - SONGS[deck.name].intro * SONGS[deck.name].bar) > .08) again2(); }
// How it stands in the race. heat 0-1: the fight is turned up. dead: everything sounds as if under water until the car is back.
let thump = 0; export function mood(heat, dead, hurt) {
  if (!onRoad()) return; const t = C.currentTime, d = deck; if (Math.abs((d.heat || 0) - heat) > .04) { d.heat = heat; d.hg.gain.setTargetAtTime(heat * .95, t, heat > d.hg.gain.value ? .18 : .9); } if (!!d.dead !== !!dead) { d.dead = dead; tone.frequency.cancelScheduledValues(t); tone.frequency.setTargetAtTime(dead ? 420 : OPEN, t, dead ? .05 : .16); }
  if (hurt && !dead && sfxOn && t > thump) { const b = SONGS[d.name].bar / 4 / d.r, p = pos() / d.r, w = b - p % b; thump = t + w + b * 1.5; for (const [o, v] of [[0, .34], [b / 4, .22]]) { osc('sine', 118, 62, v, .13, { t: t + w + o, to: mus }); osc('triangle', 236, 118, v * .25, .07, { t: t + w + o, to: mus }); } } // a heart that beats in time
}
// The last stretch: at the next half bar the whole song steps up a half tone and runs that much faster.
export function lastStretch() { if (!onRoad() || deck.r > 1) return; const h = SONGS[deck.name].bar / 2, p = pos(), w = Math.ceil((p + .05) / h) * h - p, t = C.currentTime + w, d = deck; for (const q of [d.s, d.h]) if (q) q.playbackRate.setValueAtTime(UPRATE, t); d.p0 = p + w; d.t0 = t; d.r = UPRATE; }
const UPRATE = 2 ** (1 / 12);
// The song makes room for something loud, for a moment.
export function dip(much, secs) { if (!C || !dipG) return; const t = C.currentTime, g = dipG.gain; g.cancelScheduledValues(t); g.setTargetAtTime(1 - much, t, .012); g.setTargetAtTime(1, t + secs, .14); }
// The ladder of notes of the chord that sounds now: 0 root, 1 third, 2 fifth, 3 the root above, and so on.
function key(k) {
  k = Math.max(0, Math.min(9, Math.round(k))); let r = 9, th = 3, up = 1; if (onRoad()) { const q = SONGS[deck.name], b = Math.floor(pos() / q.bar + .02), c = q.ch[b < q.intro ? Math.max(0, b) : q.intro + (b - q.intro) % q.loop]; r = c[0]; th = c[1]; up = deck.r; }
  const m = 67 + (r - 7 + 12) % 12 + [0, th, 7][k % 3] + 12 * Math.floor(k / 3); return 440 * 2 ** ((m - 69) / 12) * up;
}
// the next sixteenth of the song, when it is only a blink away
function beat() { const t = C.currentTime; if (!onRoad()) return t; const s = SONGS[deck.name].bar / 16, w = (s - pos() % s) / deck.r; return w < .075 ? t + w : t; }
